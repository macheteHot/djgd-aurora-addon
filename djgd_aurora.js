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

const NAMES = [];
for (let c = 1; c <= CHANNELS; c++) NAMES.push(`Channel ${c}`);
const FAN_NAMES = [];
for (let f = 1; f <= CHANNELS; f++) FAN_NAMES.push(`Fan${f}`);

let layout = [60, 60, 60, 60, 60, 60, 60];
let layoutReady = false;
let serviceSocket = null;
let io = null;
let registered = false;
let startedAt = Date.now();
let lastQuery = 0;
let frames = 0;
let tachTick = 0;
let lastLog = 0;

function log(message) {
  try {
    if (typeof service !== "undefined" && service.log) service.log(message);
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

function parseMessage(value) {
  try {
    const text = typeof value === "string" ? value : (value && value.response);
    if (typeof text !== "string") return null;
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

function onServiceMessage(value) {
  const msg = parseMessage(value);
  if (!msg || !Array.isArray(msg.leds) || msg.leds.length !== CHANNELS) return;
  layout = msg.leds.map(clampLeds);
  layoutReady = true;
  log("layout from host: " + layout.join(","));
  registerController();
}

function ensureServiceSocket() {
  if (serviceSocket) return true;
  try {
    serviceSocket = udp.createSocket();
    serviceSocket.on("connection", function () {});
    serviceSocket.on("error", function (error) {
      log("service udp error: " + error);
    });
    serviceSocket.on("message", onServiceMessage);
    serviceSocket.connect(HOST, PORT);
    return true;
  } catch (error) {
    serviceSocket = null;
    log("service udp connect error: " + error);
    return false;
  }
}

function queryLayout() {
  if (!ensureServiceSocket()) return;
  const now = Date.now();
  if (now - lastQuery < 500) return;
  lastQuery = now;
  try {
    serviceSocket.send([0x10]);
  } catch (error) {
    serviceSocket = null;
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
    queryLayout();
    registerController();
  };
  this.Update = function () {
    if (!layoutReady) queryLayout();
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

let lastTachLog = 0;
function onIoMessage(value) {
  const msg = parseMessage(value);
  if (!msg || typeof msg.present !== "number" || !Array.isArray(msg.hz)) return;
  const now = Date.now();
  if (now - lastTachLog >= 1000) {
    lastTachLog = now;
    log("tach: present=" + msg.present + " hz=" + msg.hz.join(","));
  }
  const present = msg.present;
  for (let f = 0; f < CHANNELS; f++) {
    if ((present & (1 << f)) === 0) continue;
    const hz = Number(msg.hz[f]) || 0;
    try {
      device.setRPM(FAN_NAMES[f], hz * 30);
    } catch (error) {
      // ignore
    }
  }
}

function ensureIo() {
  if (io) return true;
  try {
    io = udp.createSocket();
    io.on("connection", function () {});
    io.on("error", function (error) {
      log("io udp error: " + error);
    });
    io.on("message", onIoMessage);
    io.connect(HOST, PORT);
    return true;
  } catch (error) {
    io = null;
    log("io udp connect error: " + error);
    return false;
  }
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
    device.setFrameRateTarget(60);
  } catch (error) {
    log("initialize error: " + error);
  }
  ensureIo();
  lastLog = Date.now();
}

export function Render() {
  if (!ensureIo()) return;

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
      io.send(payload);
    } catch (error) {
      io = null;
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
    io.send([0x02].concat(duties));
  } catch (error) {
    io = null;
    return;
  }

  tachTick++;
  if (tachTick >= 30) {
    tachTick = 0;
    try {
      io.send([0x04]);
    } catch (error) {
      io = null;
    }
  }

  frames++;
  const now = Date.now();
  if (now - lastLog >= 2000) {
    log(`addon: ${frames} frames/sent, connected`);
    frames = 0;
    lastLog = now;
  }
}

export function Shutdown() {
  if (io) {
    try { io.close(); } catch (error) { /* ignore */ }
  }
  if (serviceSocket) {
    try { serviceSocket.close(); } catch (error) { /* ignore */ }
  }
  io = null;
  serviceSocket = null;
}
