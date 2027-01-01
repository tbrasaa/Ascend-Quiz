alter table public.quiz_sessions
add column if not exists question_limit integer not null default 15;

alter table public.quiz_sessions
drop constraint if exists quiz_sessions_question_limit_check;

alter table public.quiz_sessions
add constraint quiz_sessions_question_limit_check
check (question_limit between 1 and 100);

create or replace function public.host_update_session_question_limit(
  p_session_id uuid,
  p_question_limit integer
) returns void
language plpgsql
security definer
set search_path = '' as $$
declare
  v_count integer;
begin
  if not public.is_session_host(p_session_id) then
    raise exception 'Akses host ditolak.';
  end if;

  if p_question_limit not between 1 and 100 then
    raise exception 'Jumlah soal harus antara 1 sampai 100.';
  end if;

  if not exists (
    select 1 from public.quiz_sessions
    where id = p_session_id and status = 'waiting'
  ) then
    raise exception 'Jumlah soal hanya dapat diubah saat sesi masih draft.';
  end if;

  select count(*) into v_count
  from public.questions
  where session_id = p_session_id;

  if p_question_limit < v_count then
    raise exception 'Jumlah soal tidak boleh lebih sedikit dari soal yang sudah dibuat.';
  end if;

  update public.quiz_sessions
  set question_limit = p_question_limit
  where id = p_session_id;
end;
$$;

create or replace function public.host_start_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = '' as $$
declare
  v_count integer;
  v_limit integer;
  v_started timestamptz := clock_timestamp();
begin
  if not public.is_session_host(p_session_id) then
    raise exception 'Akses host ditolak.';
  end if;

  select question_limit into v_limit
  from public.quiz_sessions
  where id = p_session_id and status = 'waiting';

  if not found then
    raise exception 'Sesi tidak berada dalam status menunggu.';
  end if;

  select count(*) into v_count
  from public.questions
  where session_id = p_session_id;

  if v_count <> v_limit then
    raise exception 'Jumlah pertanyaan belum sesuai target. Target: % soal; tersimpan: % soal.', v_limit, v_count;
  end if;

  update public.quiz_sessions
  set status = 'active',
      current_question = 1,
      question_started_at = v_started,
      started_at = v_started
  where id = p_session_id and status = 'waiting';

  update public.participants
  set current_position = 1,
      question_started_at = v_started
  where session_id = p_session_id and current_position = 0;
end;
$$;

revoke execute on function public.host_update_session_question_limit(uuid,integer) from public, anon;
grant execute on function public.host_update_session_question_limit(uuid,integer) to authenticated;
