alter table public.participants
add column if not exists class_name text not null default 'Belum diisi'
check (char_length(trim(class_name)) between 1 and 40);

drop function if exists public.join_quiz(text, text);
create function public.join_quiz(p_code text, p_display_name text, p_class_name text)
returns table(participant_id uuid, access_token text, session_id uuid, session_title text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.quiz_sessions%rowtype;
  v_token text;
  v_participant uuid;
begin
  if char_length(trim(coalesce(p_display_name,''))) not between 2 and 40 then
    raise exception 'Nama harus terdiri dari 2 sampai 40 karakter.';
  end if;
  if char_length(trim(coalesce(p_class_name,''))) not between 1 and 40 then
    raise exception 'Kelas harus terdiri dari 1 sampai 40 karakter.';
  end if;
  select * into v_session
  from public.quiz_sessions
  where code = upper(trim(p_code)) and status = 'waiting';
  if not found then
    raise exception 'Kode tidak ditemukan atau sesi sudah dimulai.';
  end if;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.participants(session_id, display_name, class_name, access_token_hash)
  values (v_session.id, trim(p_display_name), trim(p_class_name), extensions.digest(v_token, 'sha256'))
  returning id into v_participant;
  return query select v_participant, v_token, v_session.id, v_session.title;
end;
$$;

revoke execute on function public.join_quiz(text, text, text) from public;
grant execute on function public.join_quiz(text, text, text) to anon, authenticated;

drop function if exists public.get_session_leaderboard(text);
create function public.get_session_leaderboard(p_code text)
returns table(rank bigint, display_name text, class_name text, score integer, correct_answers integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    row_number() over (order by p.score desc, p.correct_answers desc, p.joined_at asc),
    p.display_name,
    p.class_name,
    p.score,
    p.correct_answers
  from public.participants p
  join public.quiz_sessions s on s.id = p.session_id
  where s.code = upper(trim(p_code))
  order by p.score desc, p.correct_answers desc, p.joined_at asc;
$$;

revoke execute on function public.get_session_leaderboard(text) from public;
grant execute on function public.get_session_leaderboard(text) to anon, authenticated;
