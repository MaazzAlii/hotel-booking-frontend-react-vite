# Hotel Booking Frontend

A React (Vite) frontend for the [Hotel Booking API](../hotel-booking-api) — search hotels, check real-time room availability, book rooms, manage bookings, and (for hotel owners) run a full dashboard for hotels, rooms, and incoming bookings.

## Features

- **Auth**: register as a guest or hotel owner, login, JWT persisted in `localStorage`
- **Search**: browse hotels, filter by city or name
- **Booking**: pick dates, check live room availability against existing bookings, book instantly
- **My Bookings**: view and cancel your bookings
- **Reviews**: leave a rating + comment on a hotel
- **Owner Dashboard**: create/delete hotels, add/delete rooms, view all bookings across your hotels with revenue total, update booking status

## Setup

```bash
npm install
cp .env.example .env   # point VITE_API_URL at your deployed backend
npm run dev
```

Runs on `http://localhost:5173`.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the Hotel Booking API |

## Becoming a Hotel Owner

Pick "I'm a hotel owner" on the register page. (The backend also supports promoting an existing account via `PUT /api/v1/me` with `{ "role": "hotelOwner" }`, if you'd rather add a settings page for that later.)

## Deployment (Vercel)

1. Push to GitHub.
2. Import into Vercel — framework preset: Vite.
3. Add environment variable `VITE_API_URL` = your deployed backend URL.
4. Deploy. `vercel.json` handles SPA routing.

## Push to GitHub

```bash
git init
git add .
git commit -m "Hotel booking frontend: React + Vite"
git branch -M main
git remote add origin https://github.com/<your-username>/hotel-booking-frontend.git
git push -u origin main
```
