import { tcp } from "@SignalRGB/tcp";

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

let socket = null;
let connected = false;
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

export function DiscoveryService() {
  this.IconUrl = "";
  this.Initialize = function () {
    log("djgd addon init");
    try {
      socket = tcp.createSocket();
      socket.on("connection", function () {
        connected = true;
        log("djgd addon connected to broker");
      });
      socket.on("close", function () {
        connected = false;
        log("djgd addon broker closed");
      });
      socket.on("error", function (error) {
        connected = false;
        log("djgd addon broker error: " + error);
      });
      socket.on("message", function (data) {
        log("djgd addon broker reply: " + data);
      });
      socket.connect(BROKER_HOST, BROKER_PORT);
    } catch (error) {
      log("djgd addon tcp error: " + error);
    }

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
    service.addController(controller);
    service.announceController(controller);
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
    // ignore: layout is best-effort in the first test
  }
  lastLog = Date.now();
}

export function Render() {
  if (!connected || !socket) return;

  const payload = [0, CHANNELS, LEDS & 0xff, (LEDS >> 8) & 0xff];
  for (let i = 0; i < TOTAL; i++) {
    let color = [0, 0, 0];
    try {
      color = device.color(i, 0) || color;
    } catch (error) {
      color = [0, 0, 0];
    }
    // GRB for the Aurora strips.
    payload.push(color[1] & 0xff, color[0] & 0xff, color[2] & 0xff);
  }

  try {
    socket.send(brokerFrame(0x01, payload));
    frames++;
  } catch (error) {
    connected = false;
  }

  const now = Date.now();
  if (now - lastLog >= 2000) {
    log(`djgd addon: ${frames} frames/sent`);
    frames = 0;
    lastLog = now;
  }
}

export function Shutdown() {
  if (socket) {
    try {
      socket.close();
    } catch (error) {
      // ignore
    }
  }
  connected = false;
}
