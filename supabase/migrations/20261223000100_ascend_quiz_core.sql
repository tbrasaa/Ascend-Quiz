create extension if not exists pgcrypto with schema extensions;

create type public.quiz_session_status as enum ('waiting', 'active', 'finished');
create type public.user_role as enum ('admin', 'participant');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role public.user_role not null default 'participant',
  created_at timestamptz not null default now()
);

create table public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id),
  code text not null unique,
  title text not null default 'ASCEND QUIZ',
  status public.quiz_session_status not null default 'waiting',
  current_question integer not null default 0 check (current_question >= 0),
  question_started_at timestamptz,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  position integer not null check (position between 1 and 100),
  prompt text not null check (char_length(trim(prompt)) between 1 and 1000),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  correct_option integer not null check (correct_option between 0 and 5),
  duration_seconds integer not null default 20 check (duration_seconds between 5 and 180),
  created_at timestamptz not null default now(),
  unique (session_id, position),
  check (correct_option < jsonb_array_length(options))
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 40),
  access_token_hash bytea not null,
  score integer not null default 0 check (score >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  joined_at timestamptz not null default now(),
  unique (id, session_id)
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_option integer not null check (selected_option between 0 and 5),
  is_correct boolean not null,
  response_ms integer not null check (response_ms >= 0),
  points integer not null default 0 check (points between 0 and 1000),
  answered_at timestamptz not null default now(),
  unique (participant_id, question_id)
);

create index participants_session_score_idx on public.participants(session_id, score desc, correct_answers desc);
create index questions_session_position_idx on public.questions(session_id, position);
create index answers_participant_idx on public.answers(participant_id);

create or replace function public.set_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.set_profile_for_new_user();

create or replace function public.is_session_host(p_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.quiz_sessions s
    join public.profiles p on p.id = auth.uid()
    where s.id = p_session_id and s.host_id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.host_create_session(p_title text default 'ASCEND QUIZ')
returns table(session_id uuid, session_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
  v_id uuid;
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'Akses admin diperlukan.';
  end if;
  loop
    v_code := upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 6));
    exit when not exists (select 1 from public.quiz_sessions where code = v_code);
  end loop;
  insert into public.quiz_sessions(host_id, code, title)
  values (auth.uid(), v_code, coalesce(nullif(trim(p_title), ''), 'ASCEND QUIZ'))
  returning id into v_id;
  return query select v_id, v_code;
end;
$$;

create or replace function public.host_add_question(
  p_session_id uuid, p_position integer, p_prompt text, p_options jsonb,
  p_correct_option integer, p_duration_seconds integer default 20
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare v_question_id uuid;
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  if not exists (select 1 from public.quiz_sessions where id = p_session_id and status = 'waiting') then
    raise exception 'Soal hanya dapat diubah saat sesi menunggu.';
  end if;
  insert into public.questions(session_id, position, prompt, options, correct_option, duration_seconds)
  values (p_session_id, p_position, p_prompt, p_options, p_correct_option, coalesce(p_duration_seconds,20))
  returning id into v_question_id;
  return v_question_id;
end;
$$;

create or replace function public.host_start_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_count integer;
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  select count(*) into v_count from public.questions where session_id = p_session_id;
  if v_count = 0 then raise exception 'Tambahkan minimal satu pertanyaan sebelum memulai.'; end if;
  update public.quiz_sessions
  set status = 'active', current_question = 1, question_started_at = now(), started_at = now()
  where id = p_session_id and status = 'waiting';
  if not found then raise exception 'Sesi tidak berada dalam status menunggu.'; end if;
end;
$$;

create or replace function public.host_advance_question(p_session_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare v_current integer; v_total integer;
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  select current_question into v_current from public.quiz_sessions where id = p_session_id and status = 'active' for update;
  if not found then raise exception 'Sesi tidak aktif.'; end if;
  select count(*) into v_total from public.questions where session_id = p_session_id;
  if v_current >= v_total then
    update public.quiz_sessions set status = 'finished', finished_at = now(), question_started_at = null where id = p_session_id;
    return 'finished';
  end if;
  update public.quiz_sessions set current_question = v_current + 1, question_started_at = now() where id = p_session_id;
  return 'advanced';
end;
$$;

create or replace function public.host_finish_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  update public.quiz_sessions set status = 'finished', finished_at = now(), question_started_at = null
  where id = p_session_id and status <> 'finished';
  if not found then raise exception 'Sesi sudah selesai atau tidak ditemukan.'; end if;
end;
$$;

create or replace function public.join_quiz(p_code text, p_display_name text)
returns table(participant_id uuid, access_token text, session_id uuid, session_title text)
language plpgsql
security definer
set search_path = ''
as $$
declare v_session public.quiz_sessions%rowtype; v_token text; v_participant uuid;
begin
  if char_length(trim(coalesce(p_display_name,''))) not between 2 and 40 then raise exception 'Nama harus terdiri dari 2 sampai 40 karakter.'; end if;
  select * into v_session from public.quiz_sessions where code = upper(trim(p_code)) and status = 'waiting';
  if not found then raise exception 'Kode tidak ditemukan atau sesi sudah dimulai.'; end if;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.participants(session_id, display_name, access_token_hash)
  values (v_session.id, trim(p_display_name), extensions.digest(v_token, 'sha256'))
  returning id into v_participant;
  return query select v_participant, v_token, v_session.id, v_session.title;
end;
$$;

create or replace function public.participant_get_current_question(p_participant_id uuid, p_access_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare v_participant public.participants%rowtype; v_session public.quiz_sessions%rowtype; v_question public.questions%rowtype;
begin
  select * into v_participant from public.participants
  where id = p_participant_id and access_token_hash = extensions.digest(p_access_token, 'sha256');
  if not found then raise exception 'Sesi peserta tidak valid.'; end if;
  select * into v_session from public.quiz_sessions where id = v_participant.session_id;
  if v_session.status <> 'active' then
    return jsonb_build_object('status', v_session.status, 'current_question', v_session.current_question);
  end if;
  select * into v_question from public.questions
  where session_id = v_session.id and position = v_session.current_question;
  return jsonb_build_object(
    'status', v_session.status,
    'position', v_question.position,
    'total_questions', (select count(*) from public.questions where session_id = v_session.id),
    'prompt', v_question.prompt,
    'options', v_question.options,
    'duration_seconds', v_question.duration_seconds,
    'question_started_at', v_session.question_started_at
  );
end;
$$;

create or replace function public.participant_submit_answer(
  p_participant_id uuid, p_access_token text, p_selected_option integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_participant public.participants%rowtype;
  v_session public.quiz_sessions%rowtype;
  v_question public.questions%rowtype;
  v_elapsed integer;
  v_correct boolean;
  v_points integer;
begin
  select * into v_participant from public.participants
  where id = p_participant_id and access_token_hash = extensions.digest(p_access_token, 'sha256')
  for update;
  if not found then raise exception 'Sesi peserta tidak valid.'; end if;
  select * into v_session from public.quiz_sessions where id = v_participant.session_id for update;
  if v_session.status <> 'active' then raise exception 'Kuis tidak sedang berlangsung.'; end if;
  select * into v_question from public.questions
  where session_id = v_session.id and position = v_session.current_question;
  if not found then raise exception 'Pertanyaan aktif tidak ditemukan.'; end if;
  if p_selected_option < 0 or p_selected_option >= jsonb_array_length(v_question.options) then
    raise exception 'Pilihan jawaban tidak valid.';
  end if;
  if exists (select 1 from public.answers where participant_id = v_participant.id and question_id = v_question.id) then
    raise exception 'Jawaban untuk pertanyaan ini sudah dikirim.';
  end if;
  v_elapsed := greatest(0, floor(extract(epoch from (clock_timestamp() - v_session.question_started_at)) * 1000)::integer);
  if v_elapsed > v_question.duration_seconds * 1000 then raise exception 'Waktu menjawab telah habis.'; end if;
  v_correct := p_selected_option = v_question.correct_option;
  v_points := case when v_correct then 500 + greatest(0, floor(500 * (1 - v_elapsed::numeric / (v_question.duration_seconds * 1000)))::integer) else 0 end;
  insert into public.answers(participant_id, question_id, selected_option, is_correct, response_ms, points)
  values (v_participant.id, v_question.id, p_selected_option, v_correct, v_elapsed, v_points);
  update public.participants
  set score = score + v_points, correct_answers = correct_answers + case when v_correct then 1 else 0 end
  where id = v_participant.id;
  return jsonb_build_object('accepted', true, 'is_correct', v_correct, 'points', v_points);
end;
$$;

create or replace function public.get_session_leaderboard(p_code text)
returns table(rank bigint, display_name text, score integer, correct_answers integer)
language sql
stable
security definer
set search_path = ''
as $$
  select row_number() over (order by p.score desc, p.correct_answers desc, p.joined_at asc),
         p.display_name, p.score, p.correct_answers
  from public.participants p
  join public.quiz_sessions s on s.id = p.session_id
  where s.code = upper(trim(p_code))
  order by p.score desc, p.correct_answers desc, p.joined_at asc;
$$;

alter table public.profiles enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.questions enable row level security;
alter table public.participants enable row level security;
alter table public.answers enable row level security;

create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = auth.uid());

create policy "Admins can read their sessions" on public.quiz_sessions
for select to authenticated using (host_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

revoke all on public.profiles, public.quiz_sessions, public.questions, public.participants, public.answers from anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.quiz_sessions to authenticated;

revoke execute on function public.is_session_host(uuid) from public, anon, authenticated;
revoke execute on function public.host_create_session(text) from public, anon;
revoke execute on function public.host_add_question(uuid, integer, text, jsonb, integer, integer) from public, anon;
revoke execute on function public.host_start_session(uuid) from public, anon;
revoke execute on function public.host_advance_question(uuid) from public, anon;
revoke execute on function public.host_finish_session(uuid) from public, anon;
revoke execute on function public.join_quiz(text, text) from public;
revoke execute on function public.participant_get_current_question(uuid, text) from public;
revoke execute on function public.participant_submit_answer(uuid, text, integer) from public;
revoke execute on function public.get_session_leaderboard(text) from public;

grant execute on function public.join_quiz(text, text) to anon, authenticated;
grant execute on function public.participant_get_current_question(uuid, text) to anon, authenticated;
grant execute on function public.participant_submit_answer(uuid, text, integer) to anon, authenticated;
grant execute on function public.get_session_leaderboard(text) to anon, authenticated;
grant execute on function public.host_create_session(text) to authenticated;
grant execute on function public.host_add_question(uuid, integer, text, jsonb, integer, integer) to authenticated;
grant execute on function public.host_start_session(uuid) to authenticated;
grant execute on function public.host_advance_question(uuid) to authenticated;
grant execute on function public.host_finish_session(uuid) to authenticated;
