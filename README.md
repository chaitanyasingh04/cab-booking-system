# Safe Cab Booking
## 🚀 Live Demo

**Try Cab Booking System:** [Open Live Application](https://cab-booking-system-xi.vercel.app/)

**Deployment:** Hosted on Vercel.

A safety-focused cab booking web app built with **React, TypeScript and Material UI**. Riders can request a driver of a preferred gender, keep emergency contacts, and get SOS and location-sharing tools while a ride is in progress.

> This is a front-end project with simulated data (drivers, distance and ride progress). It is not connected to real cabs, maps or emergency services.

## Features

- **Book a cab:** pickup and drop-off, vehicle class (economy, premium, luxury) and a live fare estimate before booking.
- **Driver gender preference:** optionally request a female or male driver. The app assigns the highest-rated matching driver, or explains clearly when none is available.
- **Emergency contacts:** add up to 5 contacts with phone validation. They are saved in the browser (`localStorage`), so they survive a refresh.
- **Ride tracking:** driver and vehicle details, fare, and a progress bar that moves from "driver on the way" to "ride in progress" to "completed". Progress is computed from timestamps, so it continues correctly after a page reload.
- **SOS:** one tap opens options to call 112 (emergency), call 1091 (women helpline), or send an SMS to all emergency contacts with the driver's details, vehicle number and a Google Maps link to your location.
- **Share location:** uses the device share sheet (Web Share API) or copies the ride details and location link to the clipboard.

## Tech stack

React 18 · TypeScript · Material UI (MUI v5) · Browser Geolocation, Web Share and localStorage APIs · Jest (via Create React App)

## Getting started

```bash
git clone https://github.com/chaitanyasingh04/cab-booking-system.git
cd cab-booking-system
npm install
npm start
```

The app opens at http://localhost:3000. Open it on a phone (same Wi-Fi) to try the call, SMS and location features, since they work best on mobile.

```bash
npm test        # run unit tests
npm run build   # production build
```

## How it works

| Area | Approach |
| --- | --- |
| Distance | Simulated: a stable value of 3-25 km derived from the two addresses (no maps API). |
| Fare | `base + per-km x distance` per vehicle class, in INR. |
| Driver matching | Filters a demo driver pool by vehicle class and gender, then picks the highest rating. |
| Ride progress | Pure function of time since booking. Demo speed: 1 second = 1 simulated minute. |
| SOS / sharing | Standard `tel:` and `sms:` links plus the Geolocation API, so there is no backend to run. |

The booking, fare and safety logic lives in `src/utils` as plain functions, covered by unit tests.

## Project structure

```
src/
├── components/
│   ├── CabBookingForm.tsx     # booking form with fare estimate
│   ├── EmergencyContacts.tsx  # add / remove / validate contacts
│   └── RideTracking.tsx       # ride status, SOS dialog, share location
├── data/drivers.ts            # fictional demo drivers
├── hooks/useLocalStorage.ts   # state persisted to localStorage
├── types/types.ts
└── utils/
    ├── booking.ts             # fare, driver matching, ride state (+ tests)
    └── safety.ts              # SOS message, SMS link, validation (+ tests)
```

## Deploy

Import the repository on [Vercel](https://vercel.com) or [Netlify](https://netlify.com). Both detect Create React App automatically (build command `npm run build`, output folder `build`).

## Roadmap

- Replace simulated distance and routing with a maps API (Google Maps or OpenStreetMap).
- Add a backend (Node.js + database) for real accounts, bookings and driver availability.
- Send SOS alerts through a server-side SMS service so they work without opening the SMS app.
- Live driver location on a map.
- Component tests with React Testing Library.

## License

MIT
