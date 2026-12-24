// multiplayer.js — Drop-in client module for your index.html (1 unit = 1 meter)
// Connects to your deployed wss:// Render/Railway server with:
//   - joinAuto()        -> joins any open room (<5) or creates one
//   - searchRoom(code)  -> exact case-insensitive room lookup
//   - createRoom(code?) -> creates a fresh room for friends
//   - Instant local human-vs-human solid collision (no passing through players!)
//   - Realistic vehicle mechanics: pull driver out when slow (requestJack),
//     ask driver to carry you along (requestRide / respondRide), passenger exit/kick

export const HUMAN_DEFAULT_RADIUS = 0.38; // meters (average shoulder half-width)
export const HUMAN_DEFAULT_HEIGHT = 1.83; // meters

export function createMultiplayerClient({
  serverUrl,
  onStatus = () => {},
  onError = (msg) => alert(msg),
  onRoomChange = () => {},
  onPlayerJoin = () => {},
  onPlayerLeave = () => {},
  onVehicleLock = () => {},
  onVehicleDeny = () => {},
  onVehicleJacked = () => {},
  onEjected = () => {},
  onRideRequest = () => {},
  onRideResult = () => {},
  onEvent = () => {},
}) {
  let ws = null;
  let myId = null;
  let roomId = null;
  let sendTimer = null;
  let rules = {
    humanRadius: HUMAN_DEFAULT_RADIUS,
    humanHeight: HUMAN_DEFAULT_HEIGHT,
    jackMaxDist: 3.8,
    jackMaxVert: 2.5,
    jackMaxSpeed: 3.5,
    rideReqMaxDist: 6.0,
  };

  // Map<id, { id, n, x, y, z, vx, vy, vz, yaw, r, h, c, a, v, s, dead, tx, ty, tz, tyaw }>
  const remotePlayers = new Map();
  // Map<vehId, { id, d, ps, ms, x, y, z, rx, ry, rz, spd, dead, sunk, rpm }>
  const remoteVehicles = new Map();

  function buildUrl({ room = "", create = false, name = "" } = {}) {
    const u = new URL(serverUrl);
    if (room.trim()) u.searchParams.set("room", room.trim());
    if (create) u.searchParams.set("create", "1");
    if (name.trim()) u.searchParams.set("name", name.trim().slice(0, 18));
    return u.toString();
  }

  function disconnect() {
    if (sendTimer) {
      clearInterval(sendTimer);
      sendTimer = null;
    }
    if (ws) {
      const old = ws;
      ws = null;
      old.close();
    }
    myId = null;
    roomId = null;
    remotePlayers.clear();
    remoteVehicles.clear();
    onRoomChange({ connected: false, roomId: null, count: 0 });
  }

  function upsertRemotePlayer(p) {
    if (!p || p.id === myId) return;
    let cur = remotePlayers.get(p.id);
    if (!cur) {
      cur = { ...p, tx: p.x, ty: p.y, tz: p.z, tyaw: p.yaw };
      remotePlayers.set(p.id, cur);
      onPlayerJoin(cur);
    } else {
      cur.tx = p.x;
      cur.ty = p.y;
      cur.tz = p.z;
      cur.tyaw = p.yaw;
      cur.vx = p.vx;
      cur.vy = p.vy;
      cur.vz = p.vz;
      cur.r = p.r ?? HUMAN_DEFAULT_RADIUS;
      cur.h = p.h ?? HUMAN_DEFAULT_HEIGHT;
      cur.c = p.c;
      cur.a = p.a;
      cur.v = p.v;
      cur.s = p.s ?? -1;
      cur.dead = p.dead;
      if (p.n) cur.n = p.n;
    }
  }

  function connect(opts = {}, getLocalState = null) {
    disconnect();
    onStatus("connecting");
    const socket = new WebSocket(buildUrl(opts));
    ws = socket;

    socket.onopen = () => {
      onStatus("connected");
      if (getLocalState) {
        sendTimer = setInterval(() => {
          if (ws !== socket || socket.readyState !== WebSocket.OPEN) return;
          const st = getLocalState();
          if (!st) return;
          socket.send(JSON.stringify({ t: "u", ...st }));
        }, 100); // 10 Hz
      }
    };

    socket.onmessage = (evt) => {
      let m;
      try {
        m = JSON.parse(evt.data);
      } catch {
        return;
      }

      if (m.t === "err") {
        onError(m.msg || "Connection error");
        return;
      }

      if (m.t === "init") {
        myId = m.id;
        roomId = m.roomId;
        if (m.rules) rules = { ...rules, ...m.rules };
        remotePlayers.clear();
        remoteVehicles.clear();
        for (const p of m.players || []) upsertRemotePlayer(p);
        for (const v of m.vehicles || []) remoteVehicles.set(v.id, v);
        onRoomChange({
          connected: true,
          roomId,
          count: remotePlayers.size + 1,
          maxPerRoom: m.maxPerRoom || 5,
        });
        return;
      }

      if (m.t === "join" && m.p) {
        upsertRemotePlayer(m.p);
        onRoomChange({ connected: true, roomId, count: remotePlayers.size + 1 });
        return;
      }

      if (m.t === "leave") {
        const gone = remotePlayers.get(m.id);
        if (gone) {
          remotePlayers.delete(m.id);
          onPlayerLeave(m.id, gone);
          onRoomChange({ connected: true, roomId, count: remotePlayers.size + 1 });
        }
        return;
      }

      if (m.t === "b") {
        for (const p of m.p || []) upsertRemotePlayer(p);
        for (const v of m.v || []) remoteVehicles.set(v.id, v);
        return;
      }

      if (m.t === "v_lock") {
        const cur = remoteVehicles.get(m.v) || { id: m.v };
        cur.d = m.d;
        cur.ps = m.ps || [];
        remoteVehicles.set(m.v, cur);
        onVehicleLock(m.v, m.d, cur.ps);
        return;
      }

      if (m.t === "v_deny") {
        onVehicleDeny(m.v, m.msg || "Action denied", m.reason || "");
        return;
      }

      if (m.t === "v_jacked") {
        onVehicleJacked(m);
        return;
      }

      if (m.t === "v_ejected") {
        onEjected(m);
        return;
      }

      if (m.t === "ride_req") {
        onRideRequest(m);
        return;
      }

      if (m.t === "ride_res") {
        onRideResult(m);
        return;
      }

      if (m.t === "ev") {
        onEvent(m);
      }
    };

    socket.onclose = () => {
      if (ws === socket) {
        disconnect();
        onStatus("disconnected");
      }
    };

    socket.onerror = () => onStatus("error");
  }

  function send(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  }

  // Smooth interpolation helper (call every frame in animate(dt))
  function interpolate(dt) {
    const k = Math.min(1, dt * 12);
    for (const p of remotePlayers.values()) {
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      p.z += (p.tz - p.z) * k;
      let diff = p.tyaw - p.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.yaw += diff * k;
    }
  }

  // Solid local human-vs-human collision check (prevents walking through players!)
  function resolveHumanCollisions(
    px,
    pz,
    py,
    myRadius = HUMAN_DEFAULT_RADIUS,
    myHeight = HUMAN_DEFAULT_HEIGHT
  ) {
    let rx = px;
    let rz = pz;
    let hit = false;
    let hnx = 0;
    let hnz = 0;

    for (const p of remotePlayers.values()) {
      if (p.v >= 0 || p.dead) continue;
      const pr = p.r || HUMAN_DEFAULT_RADIUS;
      const ph = p.h || HUMAN_DEFAULT_HEIGHT;
      if (!(py < p.y + ph && p.y < py + myHeight)) continue;

      const dx = rx - p.x;
      const dz = rz - p.z;
      const minDist = myRadius + pr;
      const d2 = dx * dx + dz * dz;

      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.0001;
        const nx = dx / d;
        const nz = dz / d;
        const push = minDist - d;
        rx += nx * push;
        rz += nz * push;
        hnx += nx;
        hnz += nz;
        hit = true;
      }
    }

    if (hit) {
      const l = Math.hypot(hnx, hnz) || 1;
      hnx /= l;
      hnz /= l;
    }
    return [rx, rz, hit, hnx, hnz];
  }

  function isVehicleOccupiedByOther(vehId) {
    const v = remoteVehicles.get(vehId);
    return Boolean(v && v.d && v.d !== myId);
  }

  function canJackVehicle(vehId, myX, myY, myZ) {
    const v = remoteVehicles.get(vehId);
    if (!v || !v.d || v.d === myId) return false;
    const distXZ = Math.hypot(myX - v.x, myZ - v.z);
    const distY = Math.abs(myY - v.y);
    return (
      distXZ <= rules.jackMaxDist &&
      distY <= rules.jackMaxVert &&
      Math.abs(v.spd || 0) <= rules.jackMaxSpeed
    );
  }

  return {
    joinAuto: (name, getLocalState) => connect({ room: "", name }, getLocalState),
    searchRoom: (code, name, getLocalState) => connect({ room: code, name }, getLocalState),
    createRoom: (code, name, getLocalState) => connect({ room: code, create: true, name }, getLocalState),
    disconnect,
    interpolate,
    resolveHumanCollisions,
    isVehicleOccupiedByOther,
    canJackVehicle,
    enterVehicle: (vehId, maxSeats = 4) => send({ t: "v_enter", v: vehId, ms: maxSeats }),
    requestJack: (vehId) => send({ t: "v_jack", v: vehId }),
    requestRide: (vehId) => send({ t: "ride_req", v: vehId }),
    respondRide: (vehId, toId, ok) => send({ t: "ride_res", v: vehId, to: toId, ok: Boolean(ok) }),
    kickPassenger: (vehId, toId) => send({ t: "v_kick", v: vehId, to: toId }),
    exitVehicle: () => send({ t: "v_exit" }),
    sendEvent: (kind, data = null) => send({ t: "ev", k: kind, d: data }),
    get id() { return myId; },
    get roomId() { return roomId; },
    get rules() { return rules; },
    remotePlayers,
    remoteVehicles,
  };
}