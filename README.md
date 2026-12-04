# StagePass — Live Event & Auditorium Seat Reservation System

A full-stack live show, concert, workshop, and tech summit ticketing platform built with React, TypeScript, Express, and PostgreSQL.

## Distinct Highlights

- **Dark Obsidian & Emerald Editorial UI** (`Space Grotesk` + `Plus Jakarta Sans`)
- **Tiered Interactive Auditorium Seat Map** (`A–F` 6-seat rows with Stage deck, **VIP 1.5×**, **Prime 1.2×**, and **Standard 1.0×** pricing)
- **Server-Side Promo Code Engine** (`WELCOME20`, `STAGE100`, `VIP15`) verified inside PostgreSQL transactions
- **Wishlist / Saved Shows** (`Heart` toggle + Saved filter + Sort by Date / Price / Availability)
- **Printable StagePass E-Ticket Modal** with pass code, venue entry gate, seat badges, and QR code
- **Strict G1–G5 Concurrency Guarantees:** `SELECT FOR UPDATE` row locking, 2-min hold TTL + 30s expiry sweep, UUID idempotent confirmation, JWT ownership scoping, and exact live inventory calculation.

## Setup & Run

```powershell
cd D:\Snowsays\stagepass-booking
npm run migrate
npm run seed
npm run dev
```

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:3001`
- Database: `stagepass_booking` (`postgresql://postgres@127.0.0.1:5432/stagepass_booking`)

## Demo Accounts

- **Show Curator (Organizer):** `curator@stagepass.dev` / `Password123!`
- **Attendee (User):** `maya@stagepass.dev` / `Password123!`
- **Attendee (User):** `rohan@stagepass.dev` / `Password123!`

## Tests

```powershell
npm test
```
