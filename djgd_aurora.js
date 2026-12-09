import tcp from "@SignalRGB/tcp";
import udp from "@SignalRGB/udp";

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
let beaconSocket = null;
let serviceRef = null;
let lastRenderBeacon = 0;

function beacon(tag) {
  try {
    if (!beaconSocket) {
      beaconSocket = udp.createSocket();
    }
    const data = [0x44, tag & 0xff];
    try {
      beaconSocket.send(data);
    } catch (error) {
      beaconSocket.write(data, "127.0.0.1", 17889);
    }
  } catch (error) {
    // ignore
  }
}

function tcpBeacon(tag) {
  try {
    const s = tcp.createSocket();
    s.on("connection", function () {
      try { s.send([0x44, tag & 0xff]); } catch (error) { /* ignore */ }
      try { s.close(); } catch (error) { /* ignore */ }
    });
    s.on("error", function () { /* ignore */ });
    s.connect("127.0.0.1", 17890);
  } catch (error) {
    // ignore
  }
}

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

function registerController() {
  if (controllerRegistered) return;
  const svc = serviceRef || (typeof service !== "undefined" ? service : null);
  if (!svc) {
    log("service not ready for controller registration");
    return;
  }
  try {
    const controller = {
      id: "djgd-aurora",
      deviceId: "djgd-aurora",
      name: "电竞国度 Aurora",
      type: 19,
      zones: [{ name: "Aurora", type: 1, ledsCount: TOTAL }],
      leds: [],
      ledCount: TOTAL,
      updateWithValue: function () {},
    };
    svc.addController(controller);
    svc.announceController(controller);
    controllerRegistered = true;
    beacon(5);
    tcpBeacon(6);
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
      beacon(2);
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
      beacon(3);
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
    beacon(4);
    log("connect error: " + error);
  }
}

// Top-level probe: proves the addon module runs and whether raw TCP can reach
// the broker, independently of the DiscoveryService lifecycle.
try {
  beacon(9);
  const probe = tcp.createSocket();
  probe.on("connection", function () {
    beacon(10);
    try { probe.close(); } catch (error) { /* ignore */ }
  });
  probe.on("error", function () {
    beacon(11);
  });
  probe.connect("127.0.0.1", BROKER_PORT);
} catch (error) {
  beacon(12);
}

// Second top-level TCP probe to a plain listener, so a connection is visible
// even if the broker closes immediately.
try {
  const plain = tcp.createSocket();
  plain.on("connection", function () {
    try { plain.send([0x44, 0x09]); } catch (error) { /* ignore */ }
    try { plain.close(); } catch (error) { /* ignore */ }
  });
  plain.on("error", function () { /* ignore */ });
  plain.connect("127.0.0.1", 17890);
} catch (error) {
  // ignore
}

export function DiscoveryService() {
  serviceRef = this;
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
    beacon(1);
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
  const nowBeacon = Date.now();
  if (nowBeacon - lastRenderBeacon >= 1000) {
    lastRenderBeacon = nowBeacon;
    tcpBeacon(7);
  }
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
