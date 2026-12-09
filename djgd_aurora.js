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
const HOST = "127.0.0.1";
const PORT = 17780;

let udpSocket = null;
let controllerRegistered = false;
let frames = 0;
let lastLog = 0;

function log(message) {
  try {
    if (typeof service !== "undefined" && service.log) service.log(message);
  } catch (error) {
    // ignore
  }
}

function ensureUdp() {
  if (udpSocket) return true;
  try {
    udpSocket = udp.createSocket();
    udpSocket.connect(HOST, PORT);
    log("udp connected to " + HOST + ":" + PORT);
    return true;
  } catch (error) {
    udpSocket = null;
    log("udp connect error: " + error);
    return false;
  }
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
    registerController();
  };
  this.Update = function () {};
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
  ensureUdp();
  lastLog = Date.now();
}

export function Render() {
  if (!ensureUdp()) return;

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
    udpSocket.send([0x01].concat(payload));
    frames++;
  } catch (error) {
    udpSocket = null;
  }

  const now = Date.now();
  if (now - lastLog >= 2000) {
    log(`addon: ${frames} frames/sent, udp`);
    frames = 0;
    lastLog = now;
  }
}

export function Shutdown() {
  if (udpSocket) {
    try { udpSocket.close(); } catch (error) { /* ignore */ }
  }
  udpSocket = null;
}
