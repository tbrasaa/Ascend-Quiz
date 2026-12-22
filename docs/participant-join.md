# Participant join

Implemented files:
- `src/features/participant/participantService.js`: validates a waiting session by game code and registers a participant.
- `src/features/participant/ParticipantJoin.jsx`: Indonesian join form with validation, loading, and error states.

Use `ParticipantJoin` for `/join`. A valid `quiz_sessions` row must exist in Supabase.