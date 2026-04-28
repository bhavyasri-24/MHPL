# Cricket Player Auction System

Production-style MERN monorepo for a real-time cricket player auction room with:

- React + Vite + Tailwind CSS frontend
- Node.js + Express backend
- MongoDB with Mongoose
- Socket.IO real-time bidding
- JWT role-based authentication
- Auctioneer and manager workflows

## Project Structure

```text
client/   React frontend
server/   Express + MongoDB + Socket.IO backend
```

## Features

- Pre-seeded players, teams, and auction state
- Role-based login for `AUCTIONEER` and `MANAGER`
- Live bidding with Socket.IO
- Bid timer with auto-reset on every new valid bid
- Auto-sell when the timer expires and a valid leading bid exists
- Budget-aware bidding with instant UI updates
- Auctioneer-only controls to start, accept, and reject auctions
- New-bid sound feedback and pulse animation
- Winning highlight animation with confetti
- Team dashboard with squad and budget tracking

## Environment Variables

### Server

Copy `server/.env.example` to `server/.env`.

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

### Client

Copy `client/.env.example` to `client/.env`.

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Configure environment files:

   - `server/.env`
   - `client/.env`

3. Start MongoDB locally.

4. Seed teams, players, and auction state:

   ```bash
   npm run seed
   ```

5. Seed users from the provided example file:

   ```bash
   npm run seed:users -- --file src/scripts/sample-users.json
   ```

   Run this command from the `server/` folder directly, or from the repo root as:

   ```bash
   npm run seed:users --prefix server -- --file src/scripts/sample-users.json
   ```

6. Start both apps:

   ```bash
   npm run dev
   ```

7. Open:

   - Client: [http://localhost:5173](http://localhost:5173)
   - Server: [http://localhost:5000](http://localhost:5000)

## Demo Users

The sample file `server/src/scripts/sample-users.json` includes:

- `auctioneer / auction123`
- `warriors_manager / manager123`
- `titans_manager / manager123`
- `royals_manager / manager123`
- `strikers_manager / manager123`

You can replace that file or provide your own JSON file with the same structure:

```json
[
  {
    "username": "auctioneer",
    "password": "auction123",
    "role": "AUCTIONEER"
  },
  {
    "username": "warriors_manager",
    "password": "manager123",
    "role": "MANAGER",
    "teamName": "Warriors"
  }
]
```

## Main API Routes

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/players`
- `GET /api/teams`
- `GET /api/auction`
- `POST /api/auction/start`
- `POST /api/auction/accept`
- `POST /api/auction/reject`

## Socket Events

### Client -> Server

- `startAuction({ playerId })`
- `placeBid({ amount })`
- `acceptBid()`
- `rejectBid()`

### Server -> Client

- `stateSync`
- `auctionStarted`
- `bidUpdated`
- `playerSold`
- `auctionReset`
- `error`

## Testing

Backend tests cover:

- successful auction close and sold-player update
- budget rejection for invalid oversized bids

Run tests:

```bash
npm test --prefix server
```

## Build

Client production build:

```bash
npm run build --prefix client
```

## Docker

1. Create:
   - `server/.env`
   - `client/.env`
2. Start:

```bash
docker compose up --build
```

## Deployment Notes

### Render

- Deploy `server/` as a Node service
- Add MongoDB Atlas connection string as `MONGO_URI`
- Set `CLIENT_ORIGIN` to the frontend URL

### Vercel

- Deploy `client/` as the frontend app
- Set `VITE_API_URL` and `VITE_SOCKET_URL` to the backend URL

## Notes

- The backend uses a centralized auction service plus an in-process mutation queue to serialize critical auction actions and reduce race conditions on a single server instance.
- For horizontal scaling, add a distributed lock/message layer such as Redis and a shared Socket.IO adapter.
