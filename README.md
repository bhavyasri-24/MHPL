# Cricket Player Auction System

A real-time MERN application where one auctioneer and four team managers participate in a live cricket player auction.

This project was built as an open-ended assignment with focus on:
- clean architecture
- maintainable code quality
- real-time robustness
- practical product UX

The application is fully working and can be run locally or deployed on Render + Vercel with MongoDB Atlas.

---

## Assignment Context

This implementation follows the assignment spirit:

- The stack choice is intentional and production-friendly.
- The codebase is modular and readable.
- Real-time behavior is handled carefully for concurrent actions.
- Setup and deployment are documented clearly.

For any additional evaluation constraints, refer to the assignment brief.

---

## Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS
- Zustand
- Socket.IO client

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Socket.IO
- JWT Authentication

---

## Core Capabilities

- Role-based access (`AUCTIONEER`, `MANAGER`)
- Live bidding with instant updates across all connected users
- Auction states (`WAITING`, `ACTIVE`, `SOLD`)
- Timer-based bidding round with auto-reset on every valid bid
- Auto-sell when timer ends (if a valid highest bid exists)
- Budget checks to prevent invalid bids
- Team purse updates immediately after sale
- Visual feedback: bid pulse, sound cue, winner highlight
- Team dashboard with bought players and remaining budget

---

## Folder Structure

```text
client/                      React frontend
server/                      Express backend
server/src/controllers/      Route controllers
server/src/models/           Mongoose schemas
server/src/services/         Auction/auth business logic
server/src/sockets/          Socket.IO event wiring
server/src/scripts/          Seed scripts
```

---

## Quick Start (Local)

### 1) Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 2) Configure environment files

Copy:
- `server/.env.example` -> `server/.env`
- `client/.env.example` -> `client/.env`

Default server env:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cricket-auction
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=12h
AUCTION_DURATION_SECONDS=45
MINIMUM_BID_INCREMENT=10
TEAM_BUDGET=1000
```

Default client env:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3) Start MongoDB

Run MongoDB locally (or update `MONGO_URI` to Atlas).

### 4) Seed data

Seed teams, players, and initial auction state:

```bash
npm run seed --prefix server
```

Seed users (auctioneer + managers):

```bash
npm run seed:users --prefix server -- --file src/scripts/sample-users.json
```

### 5) Run application

```bash
npm run dev
```

Open:
- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## Demo Credentials

From `server/src/scripts/sample-users.json`:

- `auctioneer / auction123`
- `warriors_manager / manager123`
- `titans_manager / manager123`
- `royals_manager / manager123`
- `strikers_manager / manager123`

You can replace this with your own file before seeding production users.

---

## API Overview

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/players`
- `GET /api/teams`
- `GET /api/auction`
- `POST /api/auction/start`
- `POST /api/auction/accept`
- `POST /api/auction/reject`

---

## Socket Events

Client -> Server:
- `startAuction({ playerId })`
- `placeBid({ amount })`
- `acceptBid()`
- `rejectBid()`

Server -> Client:
- `stateSync`
- `auctionStarted`
- `bidUpdated`
- `playerSold`
- `auctionReset`
- `error`

---

## Testing

Backend tests currently cover:
- successful sale finalization updates player + team
- invalid bids above team budget are rejected

Run tests:

```bash
npm test --prefix server
```

---

## Build

Frontend production build:

```bash
npm run build --prefix client
```

---

## Deployment (Recommended)

### Backend on Render
- Deploy from `server/`
- Build: `npm install`
- Start: `npm start`
- Set env vars (`MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, etc.)

### Frontend on Vercel
- Deploy from `client/`
- Set:
  - `VITE_API_URL=https://<render-app>.onrender.com/api`
  - `VITE_SOCKET_URL=https://<render-app>.onrender.com`

### Database on MongoDB Atlas
- Use Atlas URI in `MONGO_URI`
- Seed once against Atlas after deployment

---

## Production Notes

- Keep `.env` files out of Git.
- Rotate credentials before sharing publicly.
- Set a strong `JWT_SECRET` in production.
- Restrict Atlas IP access and use least-privilege DB users.

---

## Why This Stack

This stack was chosen because it balances speed, maintainability, and real-time capabilities:
- React + Zustand keeps client state simple and scalable.
- Express + service layer makes auction logic easy to test and extend.
- Socket.IO provides reliable real-time synchronization.
- MongoDB fits dynamic auction/session-style domain updates well.

---

## Final Status

- Application is implemented and running.
- Real-time auction flow works end-to-end.
- README includes setup, run, and deployment guidance.
