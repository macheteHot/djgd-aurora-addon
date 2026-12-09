import tcp from "@SignalRGB/tcp";

export function Name() { return "电竞国度 Aurora"; }
export function Publisher() { return "djgd"; }
export function Type() { return "network"; }
export function DeviceType() { return "lightingcontroller"; }
export function Size() { return [TOTAL, 1]; }
export function SubdeviceController() { return true; }

const CHANNELS = 7;
const LEDS = 60;
const TOTAL = CHANNELS * LEDS;
const BROKER_HOST = "127.0.0.1";
const BROKER_PORT = 17779;
const RETRY_MS = 2000;

let socket = null;
let connected = false;
let controllerRegistered = false;
let lastAttempt = 0;
let frames = 0;
let lastLog = 0;

function log(message) {
  try {
    if (typeof service !== "undefined" && service.log) service.log(message);
  } catch (error) {
    // ignore
  }
}

function brokerFrame(kind, payload) {
  const len = payload.length;
  const out = [kind & 0xff, len & 0xff, (len >> 8) & 0xff];
  for (let i = 0; i < payload.length; i++) out.push(payload[i] & 0xff);
  return out;
}

function makeController() {
  return {
    id: "djgd-aurora",
    deviceId: "djgd-aurora",
    name: "电竞国度 Aurora",
    vendor: "djgd",
    description: "7 channel ARGB hub",
    version: "0.0.1",
    serial: "",
    location: "",
    type: 19,
    activeMode: 0,
    modes: [],
    zones: [{ name: "Aurora", type: 1, ledsCount: TOTAL }],
    leds: [],
    colors: [],
    ledCount: TOTAL,
    zoneCount: 1,
    icon: "",
    image: "",
    bridgeDeleted: false,
    updateWithValue: function () {},
  };
}

function registerController() {
  if (controllerRegistered) return;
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
    controllerRegistered = true;
    log("controller registered");
  } catch (error) {
    log("controller register error: " + error);
  }
}

function connect() {
  if (connected) return;
  const now = Date.now();
  if (now - lastAttempt < RETRY_MS) return;
  lastAttempt = now;

  try {
    if (socket) {
      try { socket.close(); } catch (error) { /* ignore */ }
      socket = null;
    }
    socket = tcp.createSocket();
    socket.on("connection", function () {
      connected = true;
      log("broker connected");
      registerController();
    });
    socket.on("close", function () {
      connected = false;
      socket = null;
      log("broker closed");
    });
    socket.on("error", function (error) {
      connected = false;
      socket = null;
      log("broker error: " + error);
    });
    socket.on("message", function (data) {
      // Broker replies are not needed for streaming.
    });
    socket.connect(BROKER_HOST, BROKER_PORT);
    log("connecting " + BROKER_HOST + ":" + BROKER_PORT);
  } catch (error) {
    connected = false;
    socket = null;
    log("connect error: " + error);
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
    connect();
  };
  this.Update = function () {
    connect();
  };
}

export function Initialize() {
  try {
    device.setName("电竞国度 Aurora");
    device.setSize([TOTAL, 1]);
    const names = [];
    const xs = [];
    const ys = [];
    for (let i = 0; i < TOTAL; i++) {
      names.push(`LED ${i + 1}`);
      xs.push(i);
      ys.push(0);
    }
    device.setControllableLeds(names, xs, ys);
  } catch (error) {
    // ignore
  }
  lastLog = Date.now();
}

export function Render() {
  connect();
  if (!connected || !socket) return;

  const payload = [0, CHANNELS, LEDS & 0xff, (LEDS >> 8) & 0xff];
  for (let i = 0; i < TOTAL; i++) {
    let color = [0, 0, 0];
    try {
      color = device.color(i, 0) || color;
    } catch (error) {
      color = [0, 0, 0];
    }
    payload.push(color[1] & 0xff, color[0] & 0xff, color[2] & 0xff);
  }

  try {
    socket.send(brokerFrame(0x01, payload));
    frames++;
  } catch (error) {
    connected = false;
    socket = null;
  }

  const now = Date.now();
  if (now - lastLog >= 2000) {
    log(`addon: ${frames} frames/sent, connected=${connected}`);
    frames = 0;
    lastLog = now;
  }
}

export function Shutdown() {
  if (socket) {
    try { socket.close(); } catch (error) { /* ignore */ }
  }
  socket = null;
  connected = false;
}
