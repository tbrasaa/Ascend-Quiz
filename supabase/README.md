# Supabase Backend — ASCEND QUIZ

This folder contains the first secure database foundation for ASCEND QUIZ.

## Included
- Admin profiles linked to Supabase Auth.
- Quiz sessions, questions, participants, and answers.
- Server-side join flow that issues a random participant access token (store it only in the participant's browser session storage).
- Host RPCs for creating sessions, adding questions, starting, advancing, and finishing.
- Participant RPCs for reading the active question without exposing the answer key and submitting an answer.
- Server-side scoring: correct answers receive 500 base points plus up to 500 speed points; incorrect answers receive zero.
- Leaderboard RPC with deterministic tie-breaking.
- RLS enabled and direct public table access revoked.

## Apply the database migration

1. Create a Supabase project.
2. Open **SQL Editor → New query**.
3. Paste and run the contents of `migrations/20261223000100_ascend_quiz_core.sql`.
4. Create an admin account in **Authentication → Users**.
5. Promote that account by running the SQL below, replacing the email:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

New Auth users are created with the `participant` role. Never expose the Supabase service-role key in the browser or repository.

## Frontend environment

Create a local `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Restart Vite after changing environment variables. Do not commit `.env.local`.

## Important implementation notes

- Participant access tokens are returned once by `join_quiz`. Keep them in `sessionStorage`; do not put them in URLs or logs.
- Do not expose `questions.correct_option` to participant clients. Read questions through `participant_get_current_question`.
- The browser must not submit a score or elapsed time. The database calculates elapsed time using the server clock and calculates points itself.
- The current database layer is a foundation. Realtime subscriptions and production load testing still need to be configured and verified.
