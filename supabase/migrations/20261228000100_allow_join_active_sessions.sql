create or replace function public.join_quiz(p_code text, p_display_name text)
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

  select *
  into v_session
  from public.quiz_sessions
  where code = upper(trim(p_code))
    and status in ('waiting', 'active')
  for share;

  if not found then
    raise exception 'Kode tidak ditemukan atau sesi sudah selesai.';
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');

  insert into public.participants(session_id, display_name, access_token_hash)
  values (v_session.id, trim(p_display_name), extensions.digest(v_token, 'sha256'))
  returning id into v_participant;

  return query
  select v_participant, v_token, v_session.id, v_session.title;
end;
$$;
