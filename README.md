# Hotel Booking Frontend (React + Vite)

[![React](https://img.shields.io/badge/React-18-blue.svg?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Axios](https://img.shields.io/badge/Axios-HTTP%20Client-purple.svg?logo=axios)](https://axios-http.com/)
[![React Router](https://img.shields.io/badge/React_Router-v6-CA4245.svg?logo=react-router)](https://reactrouter.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A modern, responsive React (Vite) frontend for the **Hotel Booking System** — search hotels, check real-time room availability across booked date ranges, reserve rooms instantly, manage guest bookings, and provide hotel owners with a full management dashboard.

Connects to the [Hotel Booking API](https://github.com/MaazzAlii/hotel-booking-api) backend powered by Node.js, Express, MongoDB, and JWT authentication.

---

## 📸 Screenshots Preview

### 1. Home Page & Search
Search hotels by destination city or keyword with interactive filter grid.

![Home Page](screenshots/01-home.png)

---

### 2. Hotel Details & Live Availability Booking
Explore room categories, amenities, real-time date-based availability checker, and guest reviews.

![Hotel Details & Booking](screenshots/02-hotel-details.png)

---

### 3. User & Owner Authentication
Secure JWT authentication with role-based navigation.

| Sign In | Sign Up (Guest / Hotel Owner) |
|---|---|
| ![Login](screenshots/03-login.png) | ![Register](screenshots/04-register.png) |

---

### 4. Guest Bookings Management
Track confirmed/pending stays with real-time status badges and instant cancellation.

![My Bookings](screenshots/05-my-bookings.png)

---

### 5. Hotel Owner Dashboard
Full administrative dashboard to add hotels, configure room inventories, view revenue analytics, and manage incoming guest reservations.

| Hotel & Room Inventory | Bookings & Revenue Analytics |
|---|---|
| ![Owner Hotels](screenshots/06-owner-dashboard-hotels.png) | ![Owner Bookings](screenshots/07-owner-dashboard-bookings.png) |

---

## ✨ Features

- **Authentication & Roles**:
  - Guest and Hotel Owner registration.
  - JWT tokens stored in `localStorage` with automatic `Authorization: Bearer <token>` request interceptor.
  - Protected client-side routes (`/bookings`, `/dashboard`).
- **Hotel Discovery & Filtering**:
  - Search by city (e.g. Islamabad, Karachi, Lahore) or hotel name.
  - Responsive card grid displaying hotel thumbnails and location.
- **Real-Time Booking Flow**:
  - Date pickers for check-in and check-out dates.
  - Live room availability verification against existing bookings.
  - Instant booking confirmation.
- **Reviews & Ratings**:
  - Star rating and feedback submission for authenticated guests.
  - Average rating calculation and display.
- **Hotel Owner Dashboard**:
  - Create and manage hotel listings.
  - Add room types with dynamic pricing and custom amenities.
  - Track total booking volume and total revenue in PKR.
  - Update booking status (`pending`, `confirmed`, `completed`, `cancelled`).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/MaazzAlii/hotel-booking-frontend-react-vite.git
cd hotel-booking-frontend-react-vite

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
```

### Environment Variables

Configure `.env`:
```env
VITE_API_URL=http://localhost:5000
```

### Run Locally

```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🏗️ Project Architecture

```
hotel-booking-frontend/
├── screenshots/               # Application UI preview screenshots
│   ├── 01-home.png
│   ├── 02-hotel-details.png
│   ├── 03-login.png
│   ├── 04-register.png
│   ├── 05-my-bookings.png
│   ├── 06-owner-dashboard-hotels.png
│   └── 07-owner-dashboard-bookings.png
├── src/
│   ├── api/
│   │   └── client.js          # Axios client with JWT interceptor
│   ├── components/
│   │   ├── Navbar.jsx         # Responsive navigation header
│   │   └── ProtectedRoute.jsx # Route authorization wrapper
│   ├── context/
│   │   └── AuthContext.jsx    # Global authentication provider
│   ├── pages/
│   │   ├── Home.jsx           # Search & hotel listing
│   │   ├── HotelDetails.jsx   # Details, rooms, reviews & booking
│   │   ├── Login.jsx          # User & Owner login
│   │   ├── Register.jsx       # Registration with role toggle
│   │   ├── MyBookings.jsx     # Guest reservations
│   │   └── Dashboard.jsx      # Owner hotel/room/booking management
│   ├── App.jsx                # Router configuration
│   ├── index.css              # Design system & responsive styles
│   └── main.jsx               # React DOM root entry
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── index.html                 # Single page application entry
├── package.json
├── vercel.json                # Vercel SPA routing rewrite rules
└── vite.config.js             # Vite configuration
```

---

## 🌐 Deployment (Vercel)

1. Push your repository to GitHub.
2. Import the repo into [Vercel](https://vercel.com).
3. Set Framework Preset to **Vite**.
4. Add the `VITE_API_URL` environment variable pointing to your backend API.
5. Deploy. `vercel.json` ensures all client-side routes rewrite properly to `index.html`.

---

## 📄 License

This project is licensed under the MIT License.
