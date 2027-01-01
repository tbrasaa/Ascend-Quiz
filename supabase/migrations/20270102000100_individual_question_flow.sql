alter table public.participants add column if not exists class_name text not null default '';
alter table public.participants add column if not exists current_position integer not null default 0;
alter table public.participants add column if not exists question_started_at timestamptz;
alter table public.participants add column if not exists completed_at timestamptz;
alter table public.questions add column if not exists base_points integer not null default 500;
alter table public.questions drop constraint if exists questions_base_points_check;
alter table public.questions add constraint questions_base_points_check check (base_points between 1 and 1000);
alter table public.answers drop constraint if exists answers_points_check;
alter table public.answers add constraint answers_points_check check (points between 0 and 1500);

drop function if exists public.join_quiz(text,text);
drop function if exists public.join_quiz(text,text,text);
create or replace function public.join_quiz(p_code text,p_display_name text,p_class_name text)
returns table(participant_id uuid,access_token text,session_id uuid,session_title text)
language plpgsql security definer set search_path = '' as $$
declare v_session public.quiz_sessions%rowtype; v_token text; v_id uuid;
begin
 if char_length(trim(coalesce(p_display_name,''))) not between 2 and 40 then raise exception 'Nama harus terdiri dari 2 sampai 40 karakter.'; end if;
 if char_length(trim(coalesce(p_class_name,''))) not between 1 and 40 then raise exception 'Kelas wajib diisi.'; end if;
 select * into v_session from public.quiz_sessions where code=upper(trim(p_code)) and status in ('waiting','active') for share;
 if not found then raise exception 'Kode tidak ditemukan atau sesi sudah selesai.'; end if;
 v_token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.participants(session_id,display_name,class_name,access_token_hash,current_position,question_started_at)
 values(v_session.id,trim(p_display_name),trim(p_class_name),extensions.digest(v_token,'sha256'),
   case when v_session.status='active' then 1 else 0 end,
   case when v_session.status='active' then clock_timestamp() else null end)
 returning id into v_id;
 return query select v_id,v_token,v_session.id,v_session.title;
end; $$;

create or replace function public.host_add_question(
 p_session_id uuid,p_position integer,p_prompt text,p_options jsonb,p_correct_option integer,
 p_duration_seconds integer default 20,p_base_points integer default 500
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
 if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
 if not exists(select 1 from public.quiz_sessions where id=p_session_id and status='waiting') then raise exception 'Soal hanya dapat diubah saat sesi menunggu.'; end if;
 if p_base_points not between 1 and 1000 then raise exception 'Nilai dasar harus 1 sampai 1000.'; end if;
 insert into public.questions(session_id,position,prompt,options,correct_option,duration_seconds,base_points)
 values(p_session_id,p_position,p_prompt,p_options,p_correct_option,coalesce(p_duration_seconds,20),p_base_points) returning id into v_id;
 return v_id;
end; $$;

create or replace function public.host_update_question(
 p_session_id uuid,p_question_id uuid,p_prompt text,p_options jsonb,p_correct_option integer,
 p_duration_seconds integer default 20,p_base_points integer default 500
) returns void language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
 if not exists(select 1 from public.quiz_sessions where id=p_session_id and status='waiting') then raise exception 'Soal hanya dapat diubah saat sesi menunggu.'; end if;
 if p_base_points not between 1 and 1000 then raise exception 'Nilai dasar harus 1 sampai 1000.'; end if;
 update public.questions set prompt=p_prompt,options=p_options,correct_option=p_correct_option,
 duration_seconds=p_duration_seconds,base_points=p_base_points
 where id=p_question_id and session_id=p_session_id;
 if not found then raise exception 'Pertanyaan tidak ditemukan.'; end if;
end; $$;

drop function if exists public.host_get_questions(uuid);
create function public.host_get_questions(p_session_id uuid)
returns table(id uuid,"position" integer,prompt text,options jsonb,correct_option integer,duration_seconds integer,base_points integer)
language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
 return query select q.id,q.position,q.prompt,q.options,q.correct_option,q.duration_seconds,q.base_points
 from public.questions q where q.session_id=p_session_id order by q.position;
end; $$;

create or replace function public.host_start_session(p_session_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_count integer; v_started timestamptz:=clock_timestamp();
begin
 if not public.is_session_host(p_session_id) then raise exception 'Akses host ditolak.'; end if;
 select count(*) into v_count from public.questions where session_id=p_session_id;
 if v_count=0 then raise exception 'Tambahkan minimal satu pertanyaan sebelum memulai.'; end if;
 update public.quiz_sessions set status='active',current_question=1,question_started_at=v_started,started_at=v_started
 where id=p_session_id and status='waiting';
 if not found then raise exception 'Sesi tidak berada dalam status menunggu.'; end if;
 update public.participants set current_position=1,question_started_at=v_started where session_id=p_session_id and current_position=0;
end; $$;

create or replace function public.participant_get_current_question(p_participant_id uuid,p_access_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.participants%rowtype; s public.quiz_sessions%rowtype; q public.questions%rowtype; v_answer public.answers%rowtype; v_total integer;
begin
 select * into p from public.participants where id=p_participant_id and access_token_hash=extensions.digest(p_access_token,'sha256');
 if not found then raise exception 'Sesi peserta tidak valid.'; end if;
 select * into s from public.quiz_sessions where id=p.session_id;
 if s.status='finished' or p.completed_at is not null then return jsonb_build_object('status','finished'); end if;
 if s.status='waiting' then return jsonb_build_object('status','waiting'); end if;
 select count(*) into v_total from public.questions where session_id=s.id;
 if p.current_position=0 then
   update public.participants set current_position=1,question_started_at=clock_timestamp() where id=p.id returning * into p;
 end if;
 select * into q from public.questions where session_id=s.id and position=p.current_position;
 if not found then
   update public.participants set completed_at=coalesce(completed_at,clock_timestamp()) where id=p.id;
   return jsonb_build_object('status','finished');
 end if;
 select * into v_answer from public.answers where participant_id=p.id and question_id=q.id;
 return jsonb_build_object('status','active','position',q.position,'total_questions',v_total,'prompt',q.prompt,
 'options',q.options,'duration_seconds',q.duration_seconds,'base_points',q.base_points,
 'question_started_at',p.question_started_at,'has_answered',v_answer.id is not null,
 'answer_points',coalesce(v_answer.points,0),'answer_correct',coalesce(v_answer.is_correct,false));
end; $$;

create or replace function public.participant_submit_answer(p_participant_id uuid,p_access_token text,p_selected_option integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.participants%rowtype; s public.quiz_sessions%rowtype; q public.questions%rowtype;
 v_elapsed integer; v_correct boolean; v_points integer; v_bonus integer;
begin
 select * into p from public.participants where id=p_participant_id and access_token_hash=extensions.digest(p_access_token,'sha256') for update;
 if not found then raise exception 'Sesi peserta tidak valid.'; end if;
 select * into s from public.quiz_sessions where id=p.session_id;
 if s.status<>'active' or p.completed_at is not null then raise exception 'Kuis tidak sedang berlangsung.'; end if;
 select * into q from public.questions where session_id=s.id and position=p.current_position;
 if not found then raise exception 'Pertanyaan aktif tidak ditemukan.'; end if;
 if p_selected_option<0 or p_selected_option>=jsonb_array_length(q.options) then raise exception 'Pilihan jawaban tidak valid.'; end if;
 if exists(select 1 from public.answers where participant_id=p.id and question_id=q.id) then raise exception 'Jawaban untuk pertanyaan ini sudah dikirim.'; end if;
 v_elapsed:=greatest(0,floor(extract(epoch from(clock_timestamp()-p.question_started_at))*1000)::integer);
 if v_elapsed>q.duration_seconds*1000 then raise exception 'Waktu menjawab telah habis.'; end if;
 v_correct:=p_selected_option=q.correct_option;
 v_bonus:=case when v_correct then floor((q.base_points*0.5)*(1-v_elapsed::numeric/(q.duration_seconds*1000)))::integer else 0 end;
 v_points:=case when v_correct then q.base_points+greatest(0,v_bonus) else 0 end;
 insert into public.answers(participant_id,question_id,selected_option,is_correct,response_ms,points)
 values(p.id,q.id,p_selected_option,v_correct,v_elapsed,v_points);
 update public.participants set score=score+v_points,correct_answers=correct_answers+case when v_correct then 1 else 0 end where id=p.id;
 return jsonb_build_object('accepted',true,'is_correct',v_correct,'points',v_points);
end; $$;

create or replace function public.participant_advance_question(p_participant_id uuid,p_access_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.participants%rowtype; s public.quiz_sessions%rowtype; q public.questions%rowtype; v_total integer;
begin
 select * into p from public.participants where id=p_participant_id and access_token_hash=extensions.digest(p_access_token,'sha256') for update;
 if not found then raise exception 'Sesi peserta tidak valid.'; end if;
 select * into s from public.quiz_sessions where id=p.session_id;
 if s.status<>'active' then raise exception 'Kuis tidak sedang berlangsung.'; end if;
 select count(*) into v_total from public.questions where session_id=s.id;
 select * into q from public.questions where session_id=s.id and position=p.current_position;
 if not found then raise exception 'Pertanyaan aktif tidak ditemukan.'; end if;
 if not exists(select 1 from public.answers where participant_id=p.id and question_id=q.id)
    and clock_timestamp()<p.question_started_at+make_interval(secs=>q.duration_seconds) then
   raise exception 'Kunci jawaban terlebih dahulu atau tunggu waktu habis.';
 end if;
 if p.current_position>=v_total then
   update public.participants set completed_at=clock_timestamp() where id=p.id;
   return jsonb_build_object('status','finished');
 end if;
 update public.participants set current_position=current_position+1,question_started_at=clock_timestamp() where id=p.id;
 return jsonb_build_object('status','advanced');
end; $$;

drop function if exists public.get_session_leaderboard(text);
create function public.get_session_leaderboard(p_code text)
returns table(rank bigint,display_name text,class_name text,score integer,correct_answers integer)
language sql stable security definer set search_path = '' as $$
 select row_number() over(order by p.score desc,p.correct_answers desc,p.joined_at asc),
 p.display_name,p.class_name,p.score,p.correct_answers
 from public.participants p join public.quiz_sessions s on s.id=p.session_id
 where s.code=upper(trim(p_code))
 order by p.score desc,p.correct_answers desc,p.joined_at asc;
$$;

revoke execute on function public.join_quiz(text,text,text) from public;
grant execute on function public.join_quiz(text,text,text) to anon,authenticated;
revoke execute on function public.participant_advance_question(uuid,text) from public;
grant execute on function public.participant_advance_question(uuid,text) to anon,authenticated;
revoke execute on function public.participant_get_current_question(uuid,text) from public;
grant execute on function public.participant_get_current_question(uuid,text) to anon,authenticated;
revoke execute on function public.participant_submit_answer(uuid,text,integer) from public;
grant execute on function public.participant_submit_answer(uuid,text,integer) to anon,authenticated;
revoke execute on function public.get_session_leaderboard(text) from public;
grant execute on function public.get_session_leaderboard(text) to anon,authenticated;
revoke execute on function public.host_add_question(uuid,integer,text,jsonb,integer,integer) from public,anon;
revoke execute on function public.host_add_question(uuid,integer,text,jsonb,integer,integer,integer) from public,anon;
grant execute on function public.host_add_question(uuid,integer,text,jsonb,integer,integer,integer) to authenticated;
revoke execute on function public.host_update_question(uuid,uuid,text,jsonb,integer,integer) from public,anon;
revoke execute on function public.host_update_question(uuid,uuid,text,jsonb,integer,integer,integer) from public,anon;
grant execute on function public.host_update_question(uuid,uuid,text,jsonb,integer,integer,integer) to authenticated;
revoke execute on function public.host_get_questions(uuid) from public,anon;
grant execute on function public.host_get_questions(uuid) to authenticated;
