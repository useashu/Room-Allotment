# Room Allotment — Hotel Reservation (React)

This is a small React app that implements the Hotel Room Reservation assignment.

Features
- Enter number of rooms (1–5) and click "Book Rooms" to assign optimal rooms following the rules:
  - Prefer same-floor assignments when possible.
  - Otherwise select the set of rooms that minimize travel time between first and last rooms (diameter under the travel metric).
- Visual floor map for 10 floors (floors 1–9 with 10 rooms; floor 10 with 7 rooms).
- Buttons: Random Occupancy, Reset, Confirm Booked → Occupied.

How to run

1. Install dependencies:

```bash
cd "Room Allotment"
npm install
```

2. Start dev server:

```bash
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173) to view the app.

Notes for interview
- The booking algorithm is implemented in `src/BookingAlgorithm.js`.
  - Same-floor selection: sliding-window on sorted room positions per floor (exact, cheap).
  - Global optimal selection: binary-search on diameter D and a rectangle decision test in transformed (u=x+y, v=x-y) coordinates — exact and fast for this problem.
- The React UI is intentionally minimal for clarity and easy explanation.
