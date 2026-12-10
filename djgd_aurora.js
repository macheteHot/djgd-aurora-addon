import udp from "@SignalRGB/udp";

export function Name() { return "电竞国度 Aurora"; }
export function Publisher() { return "djgd"; }
export function Type() { return "network"; }
export function DeviceType() { return "lightingcontroller"; }
export function Size() { return [1, 1]; }
export function SubdeviceController() { return true; }
export function SupportsFanControl() { return true; }
export function ImageUrl() {
  return "https://raw.githubusercontent.com/macheteHot/djgd-aurora-addon/main/logo.png";
}

const CHANNELS = 7;
const MAX_LEDS = 256;
const DEFAULT_LEDS = 60;
// The firmware applies one LED count to every channel of a 0x30 frame and
// accepts at most 4096 data bytes, so one frame carries at most 1364 LEDs.
const FRAME_LEDS = 1364;
const HOST = "127.0.0.1";
const PORT = 17780;
const LOCAL_PORT = 17781;

const LOGO_BASE64 =
  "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";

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
  this.IconUrl = "https://raw.githubusercontent.com/macheteHot/djgd-aurora-addon/main/logo.png";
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

// Consecutive channels with the same LED count share one frame.
function planFrames(leds) {
  const groups = [];
  for (let c = 0; c < leds.length; ) {
    const count = leds[c];
    if (count <= 0) {
      c++;
      continue;
    }
    let span = 1;
    while (
      c + span < leds.length &&
      leds[c + span] === count &&
      (span + 1) * count <= FRAME_LEDS
    ) {
      span++;
    }
    groups.push({ start: c, count: span, leds: count });
    c += span;
  }
  return groups;
}

export function Initialize() {
  const zones = zonesFromController();
  try {
    device.setName("电竞国度 Aurora");
    device.setSize([1, 1]);
    device.SetIsSubdeviceController(false);
    try {
      device.setImageFromBase64(LOGO_BASE64);
    } catch (error) {
      log("image error: " + error);
    }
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

  const leds = [];
  const pixels = [];
  for (let c = 0; c < CHANNELS; c++) {
    let channel = null;
    try {
      channel = device.channel(NAMES[c]);
    } catch (error) {
      channel = null;
    }
    const count = channel ? channelLeds(channel) : 0;
    leds.push(count);
    pixels.push(count > 0 ? channelColors(NAMES[c], channel, count) : []);
  }

  for (const group of planFrames(leds)) {
    const payload = [
      0x01,
      group.start,
      group.count,
      group.leds & 0xff,
      (group.leds >> 8) & 0xff,
    ];
    for (let k = 0; k < group.count; k++) {
      const colors = pixels[group.start + k] || [];
      const length = group.leds * 3;
      for (let i = 0; i < length; i++) {
        payload.push(i < colors.length ? colors[i] & 0xff : 0);
      }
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
