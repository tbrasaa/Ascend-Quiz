# Host dashboard

Implemented files:
- `src/features/host/hostService.js`: creates a game session, changes its status, and lists participants.
- `src/features/host/HostDashboard.jsx`: creates a session and exposes start/end controls.

Use `HostDashboard` for `/host`. Protect this route with an authenticated admin session and add server-side authorization policies before production.