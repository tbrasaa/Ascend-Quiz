drop function if exists public.join_quiz(text,text,text);

create function public.join_quiz(p_code text,p_display_name text,p_class_name text)
returns table(participant_id uuid,access_token text,session_id uuid,session_title text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.quiz_sessions%rowtype;
  v_token text;
  v_id uuid;
begin
  if char_length(trim(coalesce(p_display_name,''))) not between 2 and 40 then
    raise exception 'Nama harus terdiri dari 2 sampai 40 karakter.';
  end if;

  if char_length(trim(coalesce(p_class_name,''))) not between 1 and 40 then
    raise exception 'Kelas wajib diisi.';
  end if;

  select *
  into v_session
  from public.quiz_sessions
  where code = upper(trim(p_code));

  if not found then
    raise exception 'Kode permainan tidak ditemukan.';
  end if;

  if exists (
    select 1
    from public.participants p
    where p.session_id = v_session.id
      and lower(trim(p.display_name)) = lower(trim(p_display_name))
      and lower(trim(p.class_name)) = lower(trim(p_class_name))
  ) then
    raise exception 'Nama dan kelas ini sudah terdaftar pada sesi tersebut. Buka Riwayat Permainan untuk melihat sesi yang pernah kamu ikuti.';
  end if;

  if v_session.status not in ('waiting','active') then
    raise exception 'Sesi permainan ini sudah berakhir.';
  end if;

  v_token := encode(extensions.gen_random_bytes(32),'hex');

  insert into public.participants(
    session_id,display_name,class_name,access_token_hash,current_position,question_started_at
  )
  values(
    v_session.id,
    trim(p_display_name),
    trim(p_class_name),
    extensions.digest(v_token,'sha256'),
    case when v_session.status='active' then 1 else 0 end,
    case when v_session.status='active' then clock_timestamp() else null end
  )
  returning id into v_id;

  return query
  select v_id,v_token,v_session.id,v_session.title;
end;
$$;

revoke execute on function public.join_quiz(text,text,text) from public;
grant execute on function public.join_quiz(text,text,text) to anon,authenticated;
