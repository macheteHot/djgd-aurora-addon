import udp from "@SignalRGB/udp";

export function Name() { return "电竞国度 Aurora"; }
export function Publisher() { return "djgd"; }
export function Type() { return "network"; }
export function DeviceType() { return "lightingcontroller"; }
export function Size() { return [1, 1]; }
export function SubdeviceController() { return true; }
export function SupportsFanControl() { return true; }

const CHANNELS = 7;
const MAX_LEDS = 256;
const DEFAULT_LEDS = 60;
const HOST = "127.0.0.1";
const PORT = 17780;
const LOCAL_PORT = 17781;

const NAMES = [];
for (let c = 1; c <= CHANNELS; c++) NAMES.push(`Channel ${c}`);
const FAN_NAMES = [];
for (let f = 1; f <= CHANNELS; f++) FAN_NAMES.push(`Fan${f}`);

let layout = [60, 60, 60, 60, 60, 60, 60];
let layoutReady = false;
let socket = null;
let registered = false;
let lastQuery = 0;
let frames = 0;
let tachTick = 0;
let lastLog = 0;
let lastTachLog = 0;
let lastRpmLog = 0;
let seenMessages = 0;

function asciiBytes(text) {
  const out = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    out.push(code < 128 && code > 0 ? code : 63);
  }
  return out;
}

function log(message) {
  try {
    if (typeof device !== "undefined" && device && device.log) {
      device.log(message);
    }
  } catch (error) {
    // ignore
  }
  try {
    if (socket) socket.send([0x06].concat(asciiBytes(message)));
  } catch (error) {
    // ignore
  }
}

function clampLeds(value) {
  const n = Math.round(Number(value) || 0);
  return Math.max(1, Math.min(MAX_LEDS, n));
}

function makeController() {
  const zones = [];
  let total = 0;
  for (let c = 0; c < CHANNELS; c++) {
    const count = clampLeds(layout[c]);
    total += count;
    zones.push({ name: NAMES[c], type: 1, ledsCount: count });
  }
  return {
    id: "djgd-aurora",
    deviceId: "djgd-aurora",
    name: "电竞国度 Aurora",
    vendor: "djgd",
    description: "7 channel ARGB/fan hub",
    version: "0.0.1",
    serial: "",
    location: "",
    type: 19,
    activeMode: 0,
    modes: [],
    zones,
    leds: [],
    colors: [],
    ledCount: total,
    zoneCount: CHANNELS,
    icon: "",
    image: "",
    bridgeDeleted: false,
  };
}

function registerController() {
  if (registered) return;
  if (typeof service === "undefined" || !service || typeof service.addController !== "function") {
    log("addController unavailable on global service");
    return;
  }
  try {
    const controller = makeController();
    service.addController(controller);
    if (typeof service.announceController === "function") {
      service.announceController(controller);
    }
    registered = true;
    log("controller registered, layout " + layout.join(","));
  } catch (error) {
    log("controller register error: " + error);
  }
}

function bytesToText(bytes) {
  if (!bytes) return null;
  if (typeof bytes === "string") return bytes;
  let out = "";
  const length = bytes.length;
  if (typeof length !== "number") return null;
  for (let i = 0; i < length; i++) {
    const code = bytes[i] & 0xff;
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out;
}

function parseMessage(value) {
  try {
    let text = null;
    if (typeof value === "string") {
      text = value;
    } else if (value && typeof value === "object") {
      if (typeof value.response === "string") text = value.response;
      else if (value.data !== undefined) text = bytesToText(value.data);
      else if (value.buffer !== undefined) text = bytesToText(value.buffer);
      else if (typeof value.toString === "function") text = bytesToText(value);
    }
    if (typeof text !== "string" || text.length === 0) return null;
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

function onMessage(value) {
  seenMessages++;
  if (seenMessages === 1) {
    let shape = "?";
    try {
      shape = typeof value + " keys=" + (value && typeof value === "object" ? Object.keys(value).join("|") : "");
    } catch (error) {
      shape = "?";
    }
    log("first message shape: " + shape);
  }
  const msg = parseMessage(value);
  if (!msg) {
    if (seenMessages <= 3) {
      let preview = "?";
      try {
        const raw = typeof value === "object" && value ? (value.data || value.buffer || value.response) : value;
        preview = String(bytesToText(raw) || raw).slice(0, 80);
      } catch (error) {
        preview = "?";
      }
      log("unparsed message: " + preview);
    }
    return;
  }
  if (Array.isArray(msg.leds) && msg.leds.length === CHANNELS) {
    layout = msg.leds.map(clampLeds);
    layoutReady = true;
    log("layout from host: " + layout.join(","));
    registerController();
  }
  if (typeof msg.present === "number" && Array.isArray(msg.hz)) {
    applyTach(msg);
  }
}

function applyTach(msg) {
  const now = Date.now();
  if (now - lastTachLog >= 1000) {
    lastTachLog = now;
    log("tach: present=" + msg.present + " hz=" + msg.hz.join(","));
  }
  for (let f = 0; f < CHANNELS; f++) {
    if ((msg.present & (1 << f)) === 0) continue;
    const hz = Number(msg.hz[f]) || 0;
    const rpm = hz * 30;
    try {
      device.setRPM(FAN_NAMES[f], rpm);
    } catch (error) {
      if (now - lastRpmLog >= 2000) {
        lastRpmLog = now;
        log("setRPM error: " + error);
      }
    }
  }
}

function ensureSocket() {
  if (socket) return true;
  try {
    socket = udp.createSocket();
    const has = function (name) { return typeof socket[name] === "function" ? "y" : "n"; };
    log("socket api bind=" + has("bind") + " send=" + has("send") + " connect=" + has("connect") + " on=" + has("on"));
    socket.on("connection", function () {});
    socket.on("error", function (error) {
      log("udp error: " + error);
    });
    socket.on("message", onMessage);
    try {
      if (typeof socket.bind === "function") {
        socket.bind(LOCAL_PORT);
        log("bound local port " + LOCAL_PORT);
      }
    } catch (error) {
      log("bind error: " + error);
    }
    socket.connect(HOST, PORT);
    log("connected to " + HOST + ":" + PORT);
    return true;
  } catch (error) {
    socket = null;
    log("udp create error: " + error);
    return false;
  }
}

function queryLayout(force) {
  if (!ensureSocket()) return;
  const now = Date.now();
  if (!force && now - lastQuery < 500) return;
  lastQuery = now;
  try {
    socket.send([0x10]);
  } catch (error) {
    socket = null;
  }
}

export function DiscoveryService() {
  this.IconUrl = "";
  this.status = "电竞国度 Aurora";
  this.availableDevices = [];
  this.selectedDevices = [];
  this.controllers = [];
  this.deviceCatalogJson = "[]";
  this.uiStateRevision = 0;
  this.busy = false;
  this.refreshId = 0;
  this.needsScan = true;
  this.lastAutoAttemptAt = 0;
  this.controllersDirty = true;
  this.pendingControllerRemovals = [];
  this.Initialize = function () {
    log("service init");
    queryLayout(true);
    registerController();
  };
  this.Update = function () {
    if (!layoutReady) queryLayout(false);
    if (!registered) registerController();
  };
}

function defaultZones() {
  const zones = [];
  for (let c = 0; c < CHANNELS; c++) {
    zones.push({ name: NAMES[c], ledsCount: DEFAULT_LEDS });
  }
  return zones;
}

function zonesFromController() {
  try {
    if (typeof controller !== "undefined" && controller && controller.zones && controller.zones.length === CHANNELS) {
      return controller.zones;
    }
  } catch (error) {
    // ignore
  }
  return defaultZones();
}

function channelLeds(channel) {
  let count = 0;
  if (typeof channel.ledCount === "number") count = channel.ledCount;
  else if (typeof channel.LedCount === "function") count = channel.LedCount();
  return clampLeds(count);
}

function channelColors(name, channel, leds) {
  try {
    if (channel.shouldPulseColors && channel.shouldPulseColors()) {
      return device.createColorArray(device.getChannelPulseColor(name), leds, "Inline", "GRB");
    }
  } catch (error) {
    // ignore
  }
  try {
    return channel.getColors("Inline", "GRB");
  } catch (error) {
    return [];
  }
}

export function Initialize() {
  const zones = zonesFromController();
  try {
    device.setName("电竞国度 Aurora");
    device.setSize([1, 1]);
    device.SetIsSubdeviceController(false);
    for (let c = 0; c < CHANNELS; c++) {
      const count = clampLeds(zones[c] ? zones[c].ledsCount : DEFAULT_LEDS);
      device.addChannel(NAMES[c], MAX_LEDS, count);
    }
    for (let f = 0; f < CHANNELS; f++) {
      device.createFanControl(FAN_NAMES[f]);
    }
  } catch (error) {
    log("initialize error: " + error);
  }
  log(
    "api setRPM=" + (typeof device.setRPM) +
    " getFanlevel=" + (typeof device.getFanlevel) +
    " fanControlDisabled=" + (typeof device.fanControlDisabled)
  );
  ensureSocket();
  lastLog = Date.now();
}

export function Render() {
  if (!ensureSocket()) return;

  for (let c = 0; c < CHANNELS; c++) {
    let channel;
    try {
      channel = device.channel(NAMES[c]);
    } catch (error) {
      continue;
    }
    if (!channel) continue;
    const leds = channelLeds(channel);
    if (leds <= 0) continue;
    const colors = channelColors(NAMES[c], channel, leds);
    const payload = [0x01, c, 1, leds & 0xff, (leds >> 8) & 0xff];
    for (let i = 0; i < leds * 3; i++) {
      payload.push(colors && i < colors.length ? colors[i] & 0xff : 0);
    }
    try {
      socket.send(payload);
    } catch (error) {
      socket = null;
      return;
    }
  }

  const duties = [];
  for (let f = 0; f < CHANNELS; f++) {
    let level = 0;
    try {
      level = Math.round(Number(device.getFanlevel(FAN_NAMES[f])) || 0);
    } catch (error) {
      level = 0;
    }
    duties.push(Math.max(0, Math.min(100, level)) & 0xff);
  }
  try {
    socket.send([0x02].concat(duties));
  } catch (error) {
    socket = null;
    return;
  }

  tachTick++;
  if (tachTick >= 30) {
    tachTick = 0;
    try {
      socket.send([0x04]);
    } catch (error) {
      socket = null;
    }
  }

  frames++;
  const now = Date.now();
  if (now - lastLog >= 2000) {
    log(
      "addon: " + frames + " frames, msgs=" + seenMessages +
      " duties=" + duties.join(",")
    );
    frames = 0;
    lastLog = now;
  }
}

export function Shutdown() {
  if (socket) {
    try { socket.close(); } catch (error) { /* ignore */ }
  }
  socket = null;
}
