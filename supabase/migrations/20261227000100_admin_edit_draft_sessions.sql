create or replace function public.host_update_session_title(p_session_id uuid, p_title text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  if char_length(trim(coalesce(p_title, ''))) not between 1 and 80 then raise exception 'Judul sesi harus terdiri dari 1 sampai 80 karakter.'; end if;
  update public.quiz_sessions set title = trim(p_title)
  where id = p_session_id and status = 'waiting';
  if not found then raise exception 'Judul hanya dapat diubah sebelum sesi dimulai.'; end if;
end;
$$;

create or replace function public.host_update_question(
  p_session_id uuid, p_question_id uuid, p_prompt text, p_options jsonb,
  p_correct_option integer, p_duration_seconds integer default 20
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  if not exists (select 1 from public.quiz_sessions where id = p_session_id and status = 'waiting') then
    raise exception 'Soal hanya dapat diubah sebelum sesi dimulai.';
  end if;
  update public.questions
  set prompt = p_prompt, options = p_options, correct_option = p_correct_option,
      duration_seconds = coalesce(p_duration_seconds, 20)
  where id = p_question_id and session_id = p_session_id;
  if not found then raise exception 'Pertanyaan tidak ditemukan.'; end if;
end;
$$;

create or replace function public.host_delete_question(p_session_id uuid, p_question_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_position integer;
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  if not exists (select 1 from public.quiz_sessions where id = p_session_id and status = 'waiting') then
    raise exception 'Soal hanya dapat dihapus sebelum sesi dimulai.';
  end if;
  delete from public.questions where id = p_question_id and session_id = p_session_id
  returning position into v_position;
  if not found then raise exception 'Pertanyaan tidak ditemukan.'; end if;
  update public.questions set position = -position
  where session_id = p_session_id and position > v_position;
  update public.questions set position = -position - 1
  where session_id = p_session_id and position < 0;
end;
$$;

revoke execute on function public.host_update_session_title(uuid, text) from public, anon;
revoke execute on function public.host_update_question(uuid, uuid, text, jsonb, integer, integer) from public, anon;
revoke execute on function public.host_delete_question(uuid, uuid) from public, anon;
grant execute on function public.host_update_session_title(uuid, text) to authenticated;
grant execute on function public.host_update_question(uuid, uuid, text, jsonb, integer, integer) to authenticated;
grant execute on function public.host_delete_question(uuid, uuid) to authenticated;

create or replace function public.host_get_questions(p_session_id uuid)
returns table(id uuid, "position" integer, prompt text, options jsonb, correct_option integer, duration_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
  return query
  select q.id, q."position", q.prompt, q.options, q.correct_option, q.duration_seconds
  from public.questions q
  where q.session_id = p_session_id
  order by q."position";
end;
$$;

revoke execute on function public.host_get_questions(uuid) from public, anon;
grant execute on function public.host_get_questions(uuid) to authenticated;
