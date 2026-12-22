# Live leaderboard

Implemented files:
- `src/features/leaderboard/leaderboardService.js`: fetches participants ordered by score and subscribes to participant changes.
- `src/features/leaderboard/LiveLeaderboard.jsx`: displays live ranking updates.

Use `LiveLeaderboard` for `/leaderboard`. Participant score updates must be written by a trusted server-side function or database trigger; do not expose privileged score updates to anonymous clients.