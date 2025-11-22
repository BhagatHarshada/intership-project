# Paradise Resort (Local Dev)

This repository contains a small static demo site and a minimal Node.js + Express server with SQLite to persist booking requests locally.

Prerequisites
- Node.js (14+ recommended)

Setup

1. Install dependencies

```powershell
cd "c:\Users\ABC\Documents\RESORT"
npm install
```

2. Start the server

```powershell
npm start
# or for development with nodemon (if installed): npm run dev
```

The server will serve the static files and expose API endpoints on http://localhost:3000

API

- POST /api/bookings
  - Accepts JSON body: { roomType, name, email, checkin, checkout, guests }
  - Returns: { success: true, id }

Example using curl (PowerShell)

```powershell
curl -Method POST -Uri http://localhost:3000/api/bookings -Body (@{
  roomType = 'Deluxe Ocean View';
  name = 'Alice Example';
  email = 'alice@example.com';
  checkin = '2025-11-01';
  checkout = '2025-11-04';
  guests = '2'
} | ConvertTo-Json) -ContentType 'application/json'
```

- GET /api/bookings
  - Returns all bookings (for demo purposes; no auth)

Notes & next steps

- The booking form in `rooms.html` now POSTs to `/api/bookings` and displays a simple confirmation.
- This demo stores data in `bookings.db` in the project root using SQLite. For production use, add authentication, validation, and move to a managed database.
- Accessibility: modal focus-trap and keyboard handling can be improved. I can add that next.
