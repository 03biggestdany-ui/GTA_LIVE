# GTAV Coastal — WebSocket Multiplayer Server

General, lightweight Node.js + `ws` server (`1 unit = 1 meter`) with exact room-code search, auto-join rooms, solid human-vs-human collision resolution, speed-gated carjacking, and driver-approved ride requests. All game-specific models and 3D physics stay in your `index.html`.

## Files
- `server.js` — Node.js WebSocket server + `/health` HTTP endpoint
- `package.json` — single dependency (`ws`)
- `multiplayer.js` — drop-in ES module for your `index.html`

## 1. Run locally
```bash
npm install
npm start
```
Test the health endpoint at `http://localhost:3000/health`.

## 2. Push to GitHub
Create a new empty repository on GitHub, then run inside this folder:
```bash
git init
git add .
git commit -m "Initial WebSocket multiplayer server"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## 3. Deploy on Render (free tier, auto HTTPS/`wss://`)
1. Go to [render.com](https://www.google.com/search?q=https%3A%2F%2Frender.com) → **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Use these settings:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
4. Click **Deploy Web Service**.
5. Copy your live URL and swap `https://` for `wss://`:
   - Example: `wss://your-service-name.onrender.com`

*(iOS Safari blocks plain `ws://` on HTTPS pages, so always use `wss://` when your `index.html` is hosted online.)*

## 4. Connect from `index.html`
- **Auto-join**: `wss://your-service.onrender.com?room=` (joins an open room `< 5`, or creates one)
- **Search code**: `wss://your-service.onrender.com?room=bruhsgng23` (case-insensitive, trimmed; returns `{ t: "err", msg: "..." }` if missing or full)
- **Create private**: `wss://your-service.onrender.com?create=1` (optional `&room=mycode`)

### Message Protocol
| Direction | `t` | Purpose |
| :--- | :--- | :--- |
| Server → Client | `init` | `{ id, roomId, maxPerRoom, rules, players, vehicles }` |
| Server → Client | `err` | `{ msg }` (`"Room not found"`, `"Room is full (5/5)"`, etc.) |
| Server → Client | `join` / `leave` | Player entered/left room |
| Server → Client | `b` | 10 Hz batched `{ p: [...], v: [...] }` |
| Client → Server | `u` | `{ x, y, z, vx, vy, vz, yaw, r, h, c, a, v, dead, vs? }` |
| Client → Server | `v_enter` | Claim an empty driver seat (`{ v, ms? }`) |
| Client → Server | `v_jack` | Pull driver out & take wheel (must be within `3.8 m`, vertical `2.5 m`, speed `<= 3.5 m/s`) |
| Server → Client | `v_ejected` | Sent to pulled-out driver or dropped-off passenger with door `pos` |
| Client ↔ Server | `ride_req` / `ride_res` | Ask nearby driver (`<= 6 m`) to carry you along; driver replies `ok: true/false` |
| Client → Server | `v_kick` | Driver drops off a passenger when speed `<= 3.5 m/s` |
| Client → Server | `v_exit` | Exit driver or passenger seat |
| Both | `ev` | General event relay (`{ k, d }`) |

## Realistic Physics Rules
- **Units**: `1 unit = 1 meter` (`r = 0.38 m` human radius, `h = 1.83 m` height by default; override per character from `CHAR_SPECS` in your HTML).
- **Humans don't pass through humans**: Both `server.js` (10 Hz authoritative separation + inward velocity impulse) and `multiplayer.js` (60 FPS `resolveHumanCollisions`) check horizontal radius and vertical overlap so players block each other sideways while still being able to jump over one another.
- **No permanent vehicle ownership**: If a player approaches someone else's slow/stopped vehicle (`<= 3.5 m/s` ≈ `12.6 km/h`), they can pull the driver out (`v_jack`). Faster vehicles deny the jack just like real life.
- **Speed sanity caps**: Server clamps extreme horizontal jumps (`16 m/s` on foot, `65 m/s` driving/flying) to prevent lag teleports.
