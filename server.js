// server.js — General, lightweight WebSocket multiplayer server (1 unit = 1 meter)
// Keeps game-specific rules/models in index.html while enforcing realistic shared mechanics:
//   - Auto-join (?room= empty), exact Search (?room=code), or Create (?create=1)
//   - Solid human-vs-human collision resolution (radius + vertical overlap + velocity impulse)
//   - Nobody permanently owns a vehicle:
//       * v_enter: claim an empty driver seat
//       * v_jack:  pull a driver out & take the wheel if within door reach AND vehicle is slow
//       * ride_req / ride_res: ask a nearby driver to carry you along as a passenger
//       * v_exit:  exit driver or passenger seat
//   - Speed-sanity caps, 10 Hz batched updates, 25s heartbeat cleanup, empty room deletion

"use strict";

const http = require("http");
const crypto = require("crypto");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 3000;
const MAX_PER_ROOM = 5;
const MAX_ROOMS = 100;
const TICK_MS = 50;  // 20 Hz fixed tick loop for silky-smooth motion
const HEARTBEAT_MS = 25000;
const IDLE_WARN_MS = 120000;       // 2 min with no active actions -> warn players
const IDLE_CLOSE_MS = 60000;       // 60 s countdown after warning -> close room
const IDLE_WARN_STEP_MS = 5000;    // refresh countdown every 5 s

// Real-world default measurements & thresholds (meters, m/s)
const DEFAULT_HUMAN_RADIUS = 0.38; // average shoulder half-width
const DEFAULT_HUMAN_HEIGHT = 1.83;
const MIN_RADIUS = 0.2;
const MAX_RADIUS = 1.5;
const MAX_WORLD_COORD = 5000;
const MAX_HUMAN_SPEED = 16;        // m/s (sprint + jump + lag margin)
const MAX_VEH_SPEED = 65;          // m/s (supercars & helicopters + lag margin)

const JACK_MAX_DIST = 3.8;         // meters: realistic door reach + slight lag margin
const JACK_MAX_VERT = 2.5;         // meters: can't jack a flying helicopter mid-air
const JACK_MAX_SPEED = 3.5;        // m/s (~12.6 km/h): must be stopped or very slow
const RIDE_REQ_MAX_DIST = 6.0;     // meters: close enough to call out to a driver
const DEFAULT_MAX_SEATS = 4;       // client HTML can override per vehicle (e.g. 2 for ATV/JetSki)

// Map<roomId, { players: Map<id, Player>, vehicles: Map<vehId, Vehicle>, dirtyPlayers: Set<id>, dirtyVehicles: Set<vehId> }>
const rooms = new Map();

function sanitizeCode(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
}

function generateRoomId() {
  for (let i = 0; i < 20; i++) {
    const id = Math.random().toString(36).slice(2, 10);
    if (!rooms.has(id)) return id;
  }
  return crypto.randomBytes(4).toString("hex");
}

function makeRoom() {
  return {
    players: new Map(),
    vehicles: new Map(),
    dirtyPlayers: new Set(),
    dirtyVehicles: new Set(),
    lastActionAt: Date.now(),
    idleWarnedAt: 0,
    lastWarnSentAt: 0,
  };
}

function findOrCreateRoom(requestedId, forceCreate = false) {
  const code = sanitizeCode(requestedId);

  if (forceCreate) {
    if (rooms.size >= MAX_ROOMS) return { error: "All servers are full" };
    if (code) {
      if (rooms.has(code)) return { error: "Room code already exists" };
      rooms.set(code, makeRoom());
      return { roomId: code };
    }
    const newId = generateRoomId();
    rooms.set(newId, makeRoom());
    return { roomId: newId };
  }

  // Search mode: exact case-insensitive lookup
  if (code) {
    if (!rooms.has(code)) return { error: "Room not found" };
    if (rooms.get(code).players.size >= MAX_PER_ROOM) {
      return { error: `Room is full (${MAX_PER_ROOM}/${MAX_PER_ROOM})` };
    }
    return { roomId: code };
  }

  // Auto-join mode: find any open room
  for (const [id, room] of rooms) {
    if (room.players.size < MAX_PER_ROOM) return { roomId: id };
  }

  if (rooms.size < MAX_ROOMS) {
    const newId = generateRoomId();
    rooms.set(newId, makeRoom());
    return { roomId: newId };
  }

  return { error: "All servers are full" };
}

function clampNum(n, min, max, fallback = 0) {
  return typeof n === "number" && Number.isFinite(n)
    ? Math.max(min, Math.min(max, n))
    : fallback;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function serializePlayer(p) {
  return {
    id: p.id,
    n: p.name,
    x: round3(p.x),
    y: round3(p.y),
    z: round3(p.z),
    vx: round2(p.vx),
    vy: round2(p.vy),
    vz: round2(p.vz),
    yaw: round3(p.yaw),
    r: round2(p.r),
    h: round2(p.h),
    c: p.charKey,
    a: p.anim,
    v: p.vehId, // -1 if on foot
    s: p.seat,  // -1 on foot, 0 driver, 1+ passenger
    hp: Math.round(p.hp ?? 100),
    dead: p.dead ? 1 : 0,
  };
}

function serializeVehicle(v) {
  return {
    id: v.id,
    d: v.driverId, // null if unoccupied
    ps: v.passengers, // ordered array of passenger player IDs
    ms: v.maxSeats,
    x: round3(v.x),
    y: round3(v.y),
    z: round3(v.z),
    rx: round3(v.rx),
    ry: round3(v.ry),
    rz: round3(v.rz),
    vx: round2(v.vx || 0),
    vy: round2(v.vy || 0),
    vz: round2(v.vz || 0),
    spd: round2(v.spd),
    dead: v.engineDead ? 1 : 0,
    sunk: v.sunk ? 1 : 0,
    rpm: round2(v.rpm),
  };
}

function send(ws, obj) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(obj));
  }
}

function broadcast(room, obj, excludeId = null) {
  const payload = JSON.stringify(obj);
  for (const [id, p] of room.players) {
    if (id === excludeId) continue;
    if (p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(payload);
    }
  }
}

function getOrCreateVehicle(room, vehId, fallbackPlayer, maxSeats) {
  let v = room.vehicles.get(vehId);
  if (!v) {
    v = {
      id: vehId,
      driverId: null,
      passengers: [],
      maxSeats: clampNum(maxSeats, 1, 8, DEFAULT_MAX_SEATS),
      x: fallbackPlayer ? fallbackPlayer.x : 0,
      y: fallbackPlayer ? fallbackPlayer.y : 0,
      z: fallbackPlayer ? fallbackPlayer.z : 0,
      rx: 0,
      ry: fallbackPlayer ? fallbackPlayer.yaw : 0,
      rz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spd: 0,
      engineDead: false,
      sunk: false,
      rpm: 0,
    };
    room.vehicles.set(vehId, v);
  } else if (Number.isInteger(maxSeats) && maxSeats >= 1 && maxSeats <= 8) {
    v.maxSeats = maxSeats;
  }
  return v;
}

// Compute a realistic exit position just beside the vehicle door
function getExitOffset(v, side = -1, dist = 1.8) {
  const cosY = Math.cos(v.ry);
  const sinY = Math.sin(v.ry);
  return {
    x: round3(v.x + cosY * side * dist),
    y: round3(v.y),
    z: round3(v.z - sinY * side * dist),
  };
}

// Remove player from driver or passenger seat of any vehicle
function releasePlayerFromVehicles(room, playerId, promotePassenger = true, emitLock = true) {
  for (const v of room.vehicles.values()) {
    let changed = false;
    if (v.driverId === playerId) {
      v.driverId = null;
      if (!promotePassenger || v.passengers.length === 0) v.spd = 0;
      changed = true;
      // If passengers are inside when the driver leaves, promote the first alive connected passenger!
      if (promotePassenger && v.passengers.length > 0) {
        while (v.passengers.length > 0) {
          const nextId = v.passengers.shift();
          const nextPlayer = room.players.get(nextId);
          if (nextPlayer && !nextPlayer.dead) {
            v.driverId = nextId;
            nextPlayer.vehId = v.id;
            nextPlayer.seat = 0;
            room.dirtyPlayers.add(nextId);
            send(nextPlayer.ws, { t: "v_promoted", v: v.id, ps: v.passengers, spd: round2(v.spd) });
            break;
          }
        }
        if (!v.driverId) v.spd = 0;
      }
    }
    const pIdx = v.passengers.indexOf(playerId);
    if (pIdx !== -1) {
      v.passengers.splice(pIdx, 1);
      changed = true;
    }
    if (changed) {
      room.dirtyVehicles.add(v.id);
      if (emitLock) {
        broadcast(room, { t: "v_lock", v: v.id, d: v.driverId, ps: v.passengers });
      }
    }
  }
}

// Solid human-vs-human collision resolution inside each room
function resolveHumanCollisions(room) {
  const onFoot = [];
  for (const p of room.players.values()) {
    if (p.hasSpawned && p.vehId === -1 && !p.dead) onFoot.push(p);
  }
  if (onFoot.length < 2) return;

  for (let i = 0; i < onFoot.length; i++) {
    for (let j = i + 1; j < onFoot.length; j++) {
      const a = onFoot[i];
      const b = onFoot[j];

      // Vertical overlap check (players can jump over each other)
      const verticalOverlap = a.y < b.y + b.h && b.y < a.y + a.h;
      if (!verticalOverlap) continue;

      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const minDist = a.r + b.r;
      const distSq = dx * dx + dz * dz;

      if (distSq < minDist * minDist) {
        let nx = 1;
        let nz = 0;
        let dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          nx = dx / dist;
          nz = dz / dist;
        } else {
          const angle =
            ((a.id.charCodeAt(0) + b.id.charCodeAt(0)) % 360) * (Math.PI / 180);
          nx = Math.cos(angle);
          nz = Math.sin(angle);
          dist = 0;
        }

        const overlap = (minDist - dist) * 0.5;
        a.x -= nx * overlap;
        a.z -= nz * overlap;
        b.x += nx * overlap;
        b.z += nz * overlap;

        // Damp inward velocity component so humans feel physically solid
        const rvx = b.vx - a.vx;
        const rvz = b.vz - a.vz;
        const velAlongNormal = rvx * nx + rvz * nz;
        if (velAlongNormal < 0) {
          const impulse = -velAlongNormal * 0.5;
          a.vx -= nx * impulse;
          a.vz -= nz * impulse;
          b.vx += nx * impulse;
          b.vz += nz * impulse;
        }

        room.dirtyPlayers.add(a.id);
        room.dirtyPlayers.add(b.id);
      }
    }
  }
}

function markRoomActive(room) {
  room.lastActionAt = Date.now();
  if (room.idleWarnedAt > 0) {
    room.idleWarnedAt = 0;
    room.lastWarnSentAt = 0;
    broadcast(room, { t: "idle_cancel" });
  }
}

function removePlayer(roomId, playerId) {
  const room = rooms.get(roomId);
  if (!room) return;
  if (!room.players.has(playerId)) return;

  releasePlayerFromVehicles(room, playerId);
  room.players.delete(playerId);
  room.dirtyPlayers.delete(playerId);

  if (room.players.size === 0) {
    rooms.delete(roomId);
    return;
  }

  broadcast(room, { t: "leave", id: playerId });
}

// HTTP server with Render-friendly health endpoint
const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.url === "/health" || req.url === "/") {
    let totalPlayers = 0;
    for (const r of rooms.values()) totalPlayers += r.players.size;
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        rooms: rooms.size,
        maxRooms: MAX_ROOMS,
        players: totalPlayers,
        maxPerRoom: MAX_PER_ROOM,
      })
    );
    return;
  }
  res.writeHead(404);
  res.end("Not found");
});

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024, perMessageDeflate: false });

wss.on("connection", (ws, req) => {
  try { if (req.socket && req.socket.setNoDelay) req.socket.setNoDelay(true); } catch {}
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const requestedRoom = url.searchParams.get("room") || "";
  const forceCreate = url.searchParams.get("create") === "1";
  const rawName = (url.searchParams.get("name") || "").trim().slice(0, 18);
  const rawChar = (url.searchParams.get("char") || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20);

  const result = findOrCreateRoom(requestedRoom, forceCreate);
  if (result.error) {
    send(ws, { t: "err", msg: result.error });
    return ws.close(1008, result.error);
  }

  const roomId = result.roomId;
  const room = rooms.get(roomId);
  const id = crypto.randomBytes(4).toString("hex");

  const player = {
    id,
    ws,
    name: rawName || `Player-${id.slice(0, 4)}`,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    r: DEFAULT_HUMAN_RADIUS,
    h: DEFAULT_HUMAN_HEIGHT,
    charKey: rawChar || "franklin",
    anim: "idle",
    vehId: -1,
    seat: -1, // -1 on foot, 0 driver, 1+ passenger
    hp: 100,
    dead: false,
    hasSpawned: false,
    lastUpdateAt: Date.now(),
  };

  ws.isAlive = true;
  ws.on("pong", () => {
    ws.isAlive = true;
  });

  room.players.set(id, player);
  markRoomActive(room);

  send(ws, {
    t: "init",
    id,
    roomId,
    maxPerRoom: MAX_PER_ROOM,
    rules: {
      humanRadius: DEFAULT_HUMAN_RADIUS,
      humanHeight: DEFAULT_HUMAN_HEIGHT,
      jackMaxDist: JACK_MAX_DIST,
      jackMaxVert: JACK_MAX_VERT,
      jackMaxSpeed: JACK_MAX_SPEED,
      rideReqMaxDist: RIDE_REQ_MAX_DIST,
    },
    players: Array.from(room.players.values()).map(serializePlayer),
    vehicles: Array.from(room.vehicles.values()).map(serializeVehicle),
  });

  broadcast(room, { t: "join", p: serializePlayer(player) }, id);

  ws.on("message", (buf) => {
    let m;
    try {
      m = JSON.parse(buf.toString());
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;

    const now = Date.now();

    // 1. State update (+ optional driven vehicle state if seat === 0)
    if (m.t === "u") {
      const prevXForIdle = player.x;
      const prevZForIdle = player.z;
      const dt = Math.max(0.02, Math.min(0.5, (now - player.lastUpdateAt) / 1000));
      player.lastUpdateAt = now;

      // Passengers follow the vehicle transform server-side
      if (player.vehId >= 0 && player.seat > 0) {
        const pv = room.vehicles.get(player.vehId);
        if (pv) {
          player.x = pv.x;
          player.y = pv.y;
          player.z = pv.z;
          player.yaw = pv.ry;
        }
      } else {
        const nx = clampNum(m.x, -MAX_WORLD_COORD, MAX_WORLD_COORD, player.x);
        const ny = clampNum(m.y, -200, MAX_WORLD_COORD, player.y);
        const nz = clampNum(m.z, -MAX_WORLD_COORD, MAX_WORLD_COORD, player.z);

        const isDriving = player.vehId >= 0 && player.seat === 0;
        const maxDist = (isDriving ? MAX_VEH_SPEED : MAX_HUMAN_SPEED) * dt + 2.0;
        const dx = nx - player.x;
        const dz = nz - player.z;
        const dist = Math.hypot(dx, dz);

        if (player.hasSpawned && !m.respawn && dist > maxDist) {
          const scale = maxDist / dist;
          player.x += dx * scale;
          player.z += dz * scale;
        } else {
          player.x = nx;
          player.z = nz;
        }
        player.y = ny;
        player.hasSpawned = true;
      }

      player.vx = clampNum(m.vx, -MAX_VEH_SPEED, MAX_VEH_SPEED, player.vx);
      player.vy = clampNum(m.vy, -MAX_VEH_SPEED, MAX_VEH_SPEED, player.vy);
      player.vz = clampNum(m.vz, -MAX_VEH_SPEED, MAX_VEH_SPEED, player.vz);
      player.yaw = clampNum(m.yaw, -Math.PI * 4, Math.PI * 4, player.yaw);

      if (typeof m.r === "number") player.r = clampNum(m.r, MIN_RADIUS, MAX_RADIUS, player.r);
      if (typeof m.h === "number") player.h = clampNum(m.h, 0.5, 3.0, player.h);
      if (typeof m.c === "string") player.charKey = m.c.slice(0, 16);
      const movedDist = Math.hypot(player.x - prevXForIdle, player.z - prevZForIdle);
      if (movedDist > 0.15 || (typeof m.a === "string" && m.a !== player.anim && m.a !== "idle")) {
        markRoomActive(room);
      }
      if (typeof m.a === "string") player.anim = m.a.slice(0, 20);
      if (typeof m.hp === "number") player.hp = clampNum(m.hp, 0, 100, player.hp);
      if (m.dead !== undefined) player.dead = Boolean(m.dead);

      room.dirtyPlayers.add(id);

      // Only the current driver (seat 0) may update the vehicle's transform
      if (player.vehId >= 0 && player.seat === 0 && m.vs && typeof m.vs === "object") {
        const v = getOrCreateVehicle(room, player.vehId, player, m.vs.ms);
        if (v.driverId === id) {
          v.x = clampNum(m.vs.x, -MAX_WORLD_COORD, MAX_WORLD_COORD, v.x);
          v.y = clampNum(m.vs.y, -200, MAX_WORLD_COORD, v.y);
          v.z = clampNum(m.vs.z, -MAX_WORLD_COORD, MAX_WORLD_COORD, v.z);
          v.rx = clampNum(m.vs.rx, -Math.PI * 2, Math.PI * 2, v.rx);
          v.ry = clampNum(m.vs.ry, -Math.PI * 4, Math.PI * 4, v.ry);
          v.rz = clampNum(m.vs.rz, -Math.PI * 2, Math.PI * 2, v.rz);
          v.vx = clampNum(m.vs.vx, -MAX_VEH_SPEED, MAX_VEH_SPEED, v.vx || 0);
          v.vy = clampNum(m.vs.vy, -MAX_VEH_SPEED, MAX_VEH_SPEED, v.vy || 0);
          v.vz = clampNum(m.vs.vz, -MAX_VEH_SPEED, MAX_VEH_SPEED, v.vz || 0);
          v.spd = clampNum(m.vs.spd, -MAX_VEH_SPEED, MAX_VEH_SPEED, v.spd);
          v.engineDead = Boolean(m.vs.dead);
          v.sunk = Boolean(m.vs.sunk);
          v.rpm = clampNum(m.vs.rpm, 0, 2, v.rpm);
          room.dirtyVehicles.add(v.id);

          // Keep passengers' authoritative positions locked to the moving vehicle
          for (const pid of v.passengers) {
            const pp = room.players.get(pid);
            if (pp) {
              pp.x = v.x;
              pp.y = v.y;
              pp.z = v.z;
              pp.yaw = v.ry;
              room.dirtyPlayers.add(pid);
            }
          }
        }
      }
      return;
    }

    // 2. Enter an unoccupied driver seat
    if (m.t === "v_enter" && Number.isInteger(m.v) && m.v >= 0 && m.v < 256) {
      markRoomActive(room);
      if (player.dead) return;
      const v = getOrCreateVehicle(room, m.v, player, m.ms);

      if (v.driverId && v.driverId !== id) {
        send(ws, {
          t: "v_deny",
          v: m.v,
          reason: "occupied",
          msg: "Vehicle has a driver — pull them out when slow or request a ride",
        });
        return;
      }

      releasePlayerFromVehicles(room, id, false, false);
      v.driverId = id;
      player.vehId = m.v;
      player.seat = 0;
      room.dirtyPlayers.add(id);
      room.dirtyVehicles.add(v.id);
      broadcast(room, { t: "v_lock", v: v.id, d: id, ps: v.passengers });
      return;
    }

    // 3. Real-life pull-out / carjack: allowed ONLY when close to door & vehicle is slow
    if (m.t === "v_jack" && Number.isInteger(m.v) && m.v >= 0 && m.v < 256) {
      markRoomActive(room);
      if (player.dead) return;
      const v = room.vehicles.get(m.v);
      if (!v) {
        send(ws, { t: "v_deny", v: m.v, reason: "missing", msg: "Vehicle not found" });
        return;
      }
      if (!v.driverId) {
        // Nobody inside — just let them enter normally
        releasePlayerFromVehicles(room, id, false, false);
        v.driverId = id;
        player.vehId = v.id;
        player.seat = 0;
        room.dirtyPlayers.add(id);
        room.dirtyVehicles.add(v.id);
        broadcast(room, { t: "v_lock", v: v.id, d: id, ps: v.passengers });
        return;
      }
      if (v.driverId === id) return;

      const distXZ = Math.hypot(player.x - v.x, player.z - v.z);
      const distY = Math.abs(player.y - v.y);
      const absSpd = Math.abs(v.spd);

      if (distXZ > JACK_MAX_DIST || distY > JACK_MAX_VERT) {
        send(ws, { t: "v_deny", v: v.id, reason: "too_far", msg: "Too far from vehicle door" });
        return;
      }
      if (absSpd > JACK_MAX_SPEED) {
        send(ws, { t: "v_deny", v: v.id, reason: "too_fast", msg: "Vehicle is moving too fast" });
        return;
      }

      const oldDriverId = v.driverId;
      const oldDriver = room.players.get(oldDriverId);
      const dropPos = getExitOffset(v, -1, 1.9);

      // Eject old driver cleanly outside the door
      if (oldDriver) {
        oldDriver.vehId = -1;
        oldDriver.seat = -1;
        oldDriver.x = dropPos.x;
        oldDriver.y = dropPos.y;
        oldDriver.z = dropPos.z;
        oldDriver.vx = 0;
        oldDriver.vz = 0;
        room.dirtyPlayers.add(oldDriverId);
        send(oldDriver.ws, {
          t: "v_ejected",
          v: v.id,
          by: id,
          reason: "jacked",
          pos: dropPos,
        });
      }

      // Transfer control to the player who pulled them out
      releasePlayerFromVehicles(room, id, false, false);
      v.driverId = id;
      v.spd = 0;
      player.vehId = v.id;
      player.seat = 0;
      room.dirtyPlayers.add(id);
      room.dirtyVehicles.add(v.id);

      broadcast(room, {
        t: "v_jacked",
        v: v.id,
        oldDriver: oldDriverId,
        newDriver: id,
        dropPos,
      });
      broadcast(room, { t: "v_lock", v: v.id, d: id, ps: v.passengers });
      return;
    }

    // 4. Request a ride from a nearby driver (carry me along!)
    if (m.t === "ride_req" && Number.isInteger(m.v) && m.v >= 0 && m.v < 256) {
      markRoomActive(room);
      if (player.dead || player.vehId >= 0) return;
      const v = room.vehicles.get(m.v);
      if (!v || !v.driverId || v.driverId === id) {
        send(ws, { t: "ride_res", v: m.v, ok: false, msg: "No driver in this vehicle" });
        return;
      }
      if (v.passengers.length >= Math.max(0, v.maxSeats - 1)) {
        send(ws, { t: "ride_res", v: v.id, ok: false, msg: "No passenger seats left" });
        return;
      }
      const distXZ = Math.hypot(player.x - v.x, player.z - v.z);
      if (distXZ > RIDE_REQ_MAX_DIST) {
        send(ws, { t: "ride_res", v: v.id, ok: false, msg: "Move closer to request a ride" });
        return;
      }

      const driver = room.players.get(v.driverId);
      if (!driver) {
        send(ws, { t: "ride_res", v: v.id, ok: false, msg: "Driver unavailable" });
        return;
      }

      send(driver.ws, {
        t: "ride_req",
        v: v.id,
        from: id,
        name: player.name,
      });
      return;
    }

    // 5. Driver responds to a ride request (accept / decline)
    if (m.t === "ride_res" && Number.isInteger(m.v) && typeof m.to === "string") {
      markRoomActive(room);
      const v = room.vehicles.get(m.v);
      if (!v || v.driverId !== id) return;
      const requester = room.players.get(m.to);
      if (!requester) return;

      if (!m.ok) {
        send(requester.ws, { t: "ride_res", v: v.id, ok: false, msg: "Driver declined your ride" });
        return;
      }
      if (requester.dead || requester.vehId >= 0) {
        send(requester.ws, { t: "ride_res", v: v.id, ok: false, msg: "You can't enter a lift right now" });
        return;
      }
      if (v.passengers.length >= Math.max(0, v.maxSeats - 1)) {
        send(requester.ws, { t: "ride_res", v: v.id, ok: false, msg: "No passenger seats left" });
        return;
      }
      const distXZ = Math.hypot(requester.x - v.x, requester.z - v.z);
      if (distXZ > RIDE_REQ_MAX_DIST + 2.5) {
        send(requester.ws, { t: "ride_res", v: v.id, ok: false, msg: "Too far from vehicle now" });
        return;
      }

      releasePlayerFromVehicles(room, requester.id, false, false);
      v.passengers.push(requester.id);
      const seatIdx = v.passengers.length; // 1, 2, 3...
      requester.vehId = v.id;
      requester.seat = seatIdx;
      requester.x = v.x;
      requester.y = v.y;
      requester.z = v.z;
      requester.yaw = v.ry;

      room.dirtyPlayers.add(requester.id);
      room.dirtyVehicles.add(v.id);

      send(requester.ws, { t: "ride_res", v: v.id, ok: true, seat: seatIdx, driver: id });
      broadcast(room, { t: "v_lock", v: v.id, d: v.driverId, ps: v.passengers });
      return;
    }

    // 6. Driver can drop off / eject a passenger when moving slowly
    if (m.t === "v_kick" && Number.isInteger(m.v) && typeof m.to === "string") {
      markRoomActive(room);
      const v = room.vehicles.get(m.v);
      if (!v || v.driverId !== id) return;
      if (Math.abs(v.spd) > JACK_MAX_SPEED) {
        send(ws, { t: "v_deny", v: v.id, reason: "too_fast", msg: "Slow down to let passenger out" });
        return;
      }
      const pIdx = v.passengers.indexOf(m.to);
      if (pIdx === -1) return;
      v.passengers.splice(pIdx, 1);

      const target = room.players.get(m.to);
      const dropPos = getExitOffset(v, 1, 1.8);
      if (target) {
        target.vehId = -1;
        target.seat = -1;
        target.x = dropPos.x;
        target.y = dropPos.y;
        target.z = dropPos.z;
        room.dirtyPlayers.add(target.id);
        send(target.ws, { t: "v_ejected", v: v.id, by: id, reason: "kicked", pos: dropPos });
      }
      room.dirtyVehicles.add(v.id);
      broadcast(room, { t: "v_lock", v: v.id, d: v.driverId, ps: v.passengers });
      return;
    }

    // 7. Exit driver or passenger seat
    if (m.t === "v_exit") {
      markRoomActive(room);
      releasePlayerFromVehicles(room, id, true);
      player.vehId = -1;
      player.seat = -1;
      room.dirtyPlayers.add(id);
      return;
    }

    // 8. General lightweight event relay (punch dmg, PvP race, horn, etc.)
    if (m.t === "ev" && typeof m.k === "string") {
      markRoomActive(room);
      const payload = { t: "ev", from: id, k: m.k.slice(0, 24), d: m.d ?? null };
      if (m.d && typeof m.d === "object" && typeof m.d.to === "string") {
        const target = room.players.get(m.d.to);
        if (target) send(target.ws, payload);
      } else {
        broadcast(room, payload, id);
      }
    }
  });

  ws.on("close", () => removePlayer(roomId, id));
  ws.on("error", () => removePlayer(roomId, id));
});

// 10 Hz physics collision resolution + batched delta broadcast
const tickInterval = setInterval(() => {
  for (const [roomId, room] of rooms) {
    if (room.players.size === 0) {
      rooms.delete(roomId);
      continue;
    }

    // Smart inactivity warning & auto-close so empty/AFK rooms never waste capacity
    const nowTick = Date.now();
    const idleFor = nowTick - room.lastActionAt;
    if (idleFor >= IDLE_WARN_MS) {
      if (room.idleWarnedAt === 0) {
        room.idleWarnedAt = nowTick;
        room.lastWarnSentAt = 0;
      }
      const remainingMs = IDLE_CLOSE_MS - (nowTick - room.idleWarnedAt);
      if (remainingMs <= 0) {
        broadcast(room, { t: "err", msg: "Room closed due to inactivity" });
        for (const p of room.players.values()) {
          try { p.ws.close(1000, "Room closed due to inactivity"); } catch {}
        }
        rooms.delete(roomId);
        continue;
      }
      if (nowTick - room.lastWarnSentAt >= IDLE_WARN_STEP_MS) {
        room.lastWarnSentAt = nowTick;
        broadcast(room, { t: "idle_warn", secsLeft: Math.ceil(remainingMs / 1000) });
      }
    }

    resolveHumanCollisions(room);

    if (room.dirtyPlayers.size === 0 && room.dirtyVehicles.size === 0) continue;

    const pList = [];
    for (const pid of room.dirtyPlayers) {
      const p = room.players.get(pid);
      if (p) pList.push(serializePlayer(p));
    }
    const vList = [];
    for (const vid of room.dirtyVehicles) {
      const v = room.vehicles.get(vid);
      if (v) vList.push(serializeVehicle(v));
    }

    room.dirtyPlayers.clear();
    room.dirtyVehicles.clear();

    if (pList.length > 0 || vList.length > 0) {
      broadcast(room, { t: "b", p: pList, v: vList });
    }
  }
}, TICK_MS);

// Heartbeat cleanup for dropped mobile connections (e.g. iPhone lock/background)
const heartbeatInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_MS);

server.listen(PORT, "0.0.0.0", () => {
  console.log(`WebSocket multiplayer server running on port ${PORT}`);
});

function shutdown() {
  clearInterval(tickInterval);
  clearInterval(heartbeatInterval);
  wss.close(() => server.close(() => process.exit(0)));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);