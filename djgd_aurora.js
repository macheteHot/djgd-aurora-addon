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
const HOST = "127.0.0.1";
const PORT = 17780;
const LOCAL_PORT = 17781;

const LOGO_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAAB/lBMVEXUADsAAAD/AADQADn/AH7LATjLATjPADmREi6qAFS7ATx+AADhAD7lAECqCjLNATn+AFSxCDS4BTSvCDPRADb8AD3OAjqvCjSqAACLEitzFyf/AP+SDCyXDS1zFSaUCS2PFS8BOQO7BTUA/wBUGxtSJSUAfwCMESx/AH8AVQAuKBFVAACQES13JyetFDYJKQdJJxg6Gxt4DicAZgBtGRvRFDjYAEwASQSMJCwAqgA3NwCdDjB1OjZ3AjZYGir//wCOEiz/VVUXHBGlEDNtSCSREi6qKipaOx3iHDiaHh4nJyeZMzMzZjMAMzMkSAAASCT/MzNVVQB/fz/fAB+/Pz84HDgAKir/fwCiETFVVVUqVSqqVVV/fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlSDbpAAAAgHRSTlP+AAHPAnKwjv4DCAL+/mdSAy+RTxEEL/4DMRcBL0gqFBIHrAEQDwKPAgQNA0gJEgkTCyIFEAwGCAwDBP4HCRMBqgMO/wd9BggJDAYFBQUHBwUDBAgECQYCSAMGAwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADGWZVIAABSQSURBVHja5V0Jd9tGku4DaASHCOIgTIo6KEqWZfmOnThOnEySndk59t459vz/v2MbIGkTV3c10A1A3n4veX4SKbI/VFVXV31VhfAEFsHrued5/hifjRRee/v8fKZ5Jcn56dEnWK7rEzJRAJY4QQbWo59//vnJNo7DMLy4OuDguRMEwMJOYACAr/j6OxSc5P+mzJmde+l18XEW8ScFgIsjEwLwQw5A+Ud0G4fJThjm5u0CGACLmNCAR/n+H1V+GAS5MMRn6YfcQBLLn4gRZAPt/wADQlvbvtjZxvEB8PEZNWMAvmr/dW5zmBN5hQCODMDchAkUCcDxcnKTYEgTEFQANnS0/eeGcRZhMxgg6BmQmNn/V+CXs/N7Loj+SAAQHA9tAOoGgc3OimcxAgAEn9IRFeDIGqyu85NxcAA8bBvZ/w/q74uT69wkDy0Bf89GVoBjY5C80XgsIpgGREb2/6jjm2nySpstQLB70GwKBqB0LL7Ov9ZgKnDPRj0Bm6XgSosUIJAJDKekAMcQ9L8yI5AJ0OwG/6Bj/4U57G8NEcQN9ianAJ/9gr6mAEFMYDLV/fM1O80fkVEA7p6yYHIGoGIKTALg4mxSJ2CDKVj1EAIE0AA7mKwCHLyC+87eMZIfAR7Vvv9HSPNi57ijHsgBIOcTNgBH58GbbgigYdMBj3ZpAAMrYFGnezKS7j/TqAHbJ/na0s+L0aMAaN8T8QNPX+kGYK7TDQ73f9NND2vB/4uiyLYdSvujwM7UhQDJLIDF9AlprqX+s5YT6zLLQof1EreA/qeyLZQBgC/0HVaZZe1RLS/fd113f4xtuDTQHqIQv1G8IiKZF6QtFkYj8cMhruXtXnCThd0lYXuqhoDMBnzUpgEO6NZCfNfagcAFIejmGitpAZKYQG2xMIeA7ROx3Pylf8y4aewCwkzFM0aySIAuBfhO0Tr5hVHY2KwDBLM38PNQogL3VNsJqBy+IlYR7Ig6YOCcguFGwyTEwo7XNZJnhv9Z2SYGdAVFQAgAeepo8gA2bucrO7EKMVCEgCOw7A2Ai19qMgBer6BNoT2Xttp5RM9hMoCEJlBTOsDGffM4hGPwImSKx+GyrwpcU00egNvkAO4XFAJ+KnhKEMAcAmSeGMj+tnTFJmDuuRYoQYW/D9mJCgJuHwAsPU5AsLsDWn7atBbpwUHkIMnEIf+9p2AOOQLz7gAQ/EKPBjz53ZMnv2OsTXr5b2w7yw5cWV9qDz1HpwwIANBEDNwFQYWuzElODHTsKP22oIj6RGILIqYPAZEEsKGj4JQ62csdT1Z4OOF3IdQ5lPoDqD0hthohCs63xezosiAGEhEEkQP3iEgnAOZ6IgEdsgABonb2CgspYQTfQo0hvcB3nVTgL2zMKDiXgxe5G0zaD4QIioAv8kNROzV23DRYIQe52SetrIXUBt5EHq+JMgCuDiegdxqMRe/4V/HbnhE0Yj27XaoCQMhPdAJpIE6ODLlFnJM2Nchgj0lwLUAGWTGaiCC21w4B/isUAVfVCMaTyYMHNIeg2Ry6+BkIAXraZgiRMWqs1jx4DgFpcQkSyFdlf1KSAB1OgFYewAkL3zVTwqDn4azlXtQMgNWfFaOdCELD6zYhgCDQFiFCzQKQTY8Ikx+KzXoAROCy8c3IDDXWBBGG78H+faMguyAE4rdNTlWzClzRiRJBaLMQLEEIJE3JOdQIaDhBBTgEGD82CQEIAdqULkEmKsQM7h8FzmXTkQ5CwPkfCwKA1TsjasQAHB0HTWoAsoQNcWJkgBprdv+5W3TV4NtDvjY9rYVZkP5YmEkFOMiyV0eAuAu5VxxjOQB9Y2ED7L+ZbsJ/IEdgVTUgSLsbbFwBPiFQhcAn30sRYB+IBIC+1NgfhhCAvUdQ/+4vqaozgPSawKBQAHTyaQWQQHBHtzCtyQDAg2FX5XchvayYHRU0dvJlFyuUrZh2Pw7X9W8fKsZG6jbgpocGOLcdUt83i7OZ04Ub2JD+Je4L2T2WvhNKgNdHA2iGUzcnPS72i2c/Pcma71Ty6izcUg0I+HJ/aFZ6E6qK0B96OAHnnQqYOFV01yPj8tyhvU9DS6oE9PHxm5C+ItnAxmkPGkwR97yPYiVqYB0BQlxHKgJuKwB9IgHspZUu4Kse6CUFN/AmYWoy4Ks+Q+4Q+60ScNVZA+hT3H+RPGbxFp7+zglolq96Ehz7Aqh6qewRrlFcFwJOWOQoMLCqAFipBED2qk0FyC89nIATtcVOSXvTJnwdgfmhYdX0ypXgyBdAFTcYDbX4kWkJSRCweH++oupfktU5BezKagEgGQyATMJd4Q7r1QwGAave8l1poVP06dNLAKyv2VD7T7AH4IeumAoRsVTsCY0LHAPwTA8rBvXI01RZwtcJUAlI5WIsudLSmyYVIL+ZDbR/Zz4nsAZWMEYYzfwyDWYtE4FPzhA6tgDf0mH2z+B0/iV+FXdgI1skFe+F/XddAvSwYiDP6yeFO8MS3846nARSK3B4AzLeM7O+/zMl8ji38IADkXnlk4BIrEAwqwHg4++G0YBQfgCUEVji5xTwV6tKIBYBdksqAMyvk4EOgDv1vsMrKk/+lgG4k/kCK37qVU6BQZyAuEvxxBKAgF2xArLeN/buJD4C4OtBDoD7TtUjS3wuQ4Cm5K6sA5GYefTb4psgzdRY+Q2AdCwbSuTxGKtynRCL9K6QCX16+eshNCDq3P1Keq7VKCCyyv/dOYDM9k2uBQ27V0+R21jtXixL8bAiqo60F8kK7Y6HeyxZSzdWKc+V1Pzw4Kh/ZAPuzTsBbLHuVz0YSRVsqRIYSfCPnwDQ3zCu8QH5PccQJBLySPkDZKnCwmruAVh/cAa4AfXsfUesW4kSeFUdEBrO7b9/sgHWALGwpH8rVEIuqEqNui/WAZrjhfQWyYq+m4ZWsJKOHgFL1yod4c85REhnhZj00O0vAhIGYyVNws+BE6Fb7u4AcI0HQ+NbPd2QJewF7g26Cpxfxv8e2rvBZiMBzFtr6gPs/yMTb4mUjYDwHKCvMEHFy76hI+YAtB6FWfmyLfGFuGdeAKC3YVzfEJDECvwTU7C1Es4Mj80gfWXiRm4AiiJwwn5D4M5gHhdD+YvOqNkbgIV1rl+Fap1W0RYITLAtbIDhSAD7Re98EAmFoRIeFkd6uSuUq8C/mnQCeCpa73wUC18qhEX4JUcGgNl0AC9d1j0fxrp2hHlCotAT94wD4BqYnqHZA1aJjtHfV2zmRyq0z1wFTtmD2r+Mylg3AkIPHRmNBMwwMTKekMGJB+L7k4PRmsQGbwCWgf1zoUqEVnAB9xs4APjU3AGQro1MhxJ6N0HlOiB7MTIXCahT+LQh8EFACKbflhAgWJAoD+h7dMMewA2gRmh2wL6gEABE71GGjIXAlob2zw3bOTgowvPkokd8gWJDkQB77hFzU2pP4YQhTxgVipACtdMxXTkAB0Ak1hUO/QLbAgAylbG7Cncm9is2OijzehsIbp8uHIAQecCVLl4wlYaWRqcHWzg+gQKQSgCAex/R2B4wMPHLyh8uBsBWUAFH4QCwjO5fmMkLaBkAoa8fzJCeG8gANwDwpqjChRgOgAv3GJ1/meNRAfiA9QPAI+dQE0jnxgVAAsDr0hcQAxAj3YO36demDYAUgE3pCNYDgAUNG5k+ACF0Bs8AAPhHOggLRgsAkX4VAA9ddYZ4/jIAyjEhLUYQOnQ1viZfJADQetKONNDpAwCtJ410j4VuWwthPr8MQCp8LdAVhrWXTIbaP/d1BZehSgmrhssQMHI+3P45xVMQx6HXWOU6DEnJ/9t2EjeAoyXgy/HLkFXpi9UTAB9vEKCI+cV6MACE5V0NAASikBjEDQZchOk3ZkNAFQAuKbSMUhIUXUFswGMKuQEMt39Jr6dyREgSFn+N+iWiBr0BAO/mZYYAwX8WJ0YAhy4D3ADcAfefqzX4KsAlQEirAwxd/RpQCDXHg663DHwZFPKFA0cOwFzuBcZvyaDbFxd5VwIyz4ROjBwAQi5lGsAek2EBEMaEgwpRTsgP4HlEDTNHs2ENQK6VAj/wpMIP6AsAwVvVBhYDLAqvGbCwKJWeymeOfk2N10EoewFncMa8uCKa/oMMgLm8EcHgz1/8nZhCVuAkxmvJxEki8QLZYk7w0BZA+J0cFaJkiBf9Zo6yGzz0/mUR+kpajrMqhaETT2YEmYQG6g5uAIkwQk89BbJ0XjopAeBUqXnLMEs0+yFgi4pTsqFie4F6mEB78ANAnqSs1Q8nkv5DYgn4LRMeAP7w+ydkw8Re2TM4T/RcIgHiJuPx0zHkX1IzxCo9/SxhTvdSAoCwCQXvVT/G/skbplCdYgnJ8jyLKpk5KuBEaCwEw/rqBquFk2KebJw3EECiaHiiu39qby+YbMQ9Eb5dV7xmJ5D08xENXHzJBPtfjqEBviQ4URvwLXQaL0oNFBoAOGsPpNx6Y+z/TtLurtpFRNxid9dKCXXhRDB3jAMgHwXOVBooSPyYuNREpcHetnpc7PUYHgDgahqRZVlhUiopnheO3AzbbwCj7N+VFXiySrt5SY9cTwwA/g+mqRmaNgMoaRFYM4FCPyZg1+tuIzdnI9wAi3nD7yV949nj6ns2VN7UTnnk5gyPZACl4flqQz1JPHevyEjRBMZX4+xfnqBj1fQsEXYIPYTOkNrn1eMNU9l/rcG0hNhU7yhZfnNzQpAXQo1iADw5S4vV+uyL+wkebg0tAJDVlDxgyBitanrCF7YTDNj3pMPIzWSMEBAsQe/8112tv7hqX2HpkeuMdAOEEBQ2FQ2Q9Imn7zARjtxsOkC41Phj+D8QkqKt2GB+29hbHH9mobHGG8AIB8ACpwCeOr2pMLQ4MwhI6UNQTgRdjXAD4J8IafBSH7XiigXgaPYkgnIiwhEMoIufgkYM2LhmATNoc/vGeYN/pN364esOgOJTUKUa+7E2c0w8epBz2ogAgKYeHbPBHQA+XAA6ZKN6CeDfNQNXNSBQ8o15Fhn67IOOl6gPWcFYUuQaHYlz08TJ2j2IEyn8Ya++PAMILFI6cWrKKZu2xd7cqU2cNNgKodH08UDF2QxapknTKkfZFxJpqxn0hnmDNfkZ8gZAcl3b2OAqVerVhJMsxaaTvsLiiZPReDTQ/OHjKO41bk7qOZfrGpC0SQ/XsUEUwPdzwdwkTGHaHI1qwklkcwXojXjkZtUEskFooH4Rn3ufzKhip77a8yfXkkEhM/HIzaoXaJoFRCy+Ci1Oz2Km3KnQxarzFqvDp1HVglZCQVUaqF9dy2eurPkEn7y5HzGYL6tYa74+/9VXqzDu1KmxPm8y6zd2l5CzYW8A77MsmTHarVPlvG4AZZ3hOLEZCwEox1Fm1bZUpxef12q1ep6vRNp9ZrdYwyoGrQZdO3XW9y8dPV0b04qq6RAqqAPo2IE7OB4zGFQW6rbygbM14zT3JAYwYK98IQBlL5CllWmWwuYtg66m0eOQaYGRbPr8L0zkZE0FgKBp+DwkdtxQ3I5a29HzJLCFpwkAa0rPLAGx84aoFmpNCDY0Q5sIAPam4XLiAvbfRG1H5RLRz3/DXnh4mgCEuFH+M/k0rscNPt0xAMfTxhys2sFqoOU0mT/AlNG2Ft9lI7g9SgL7kwTA+a5pF0vI/p3/bXLqmgcu0uaRkGMDEHB6ZlNsCvT86eNGVxQ1ZtNaCsHGBoBbv6YKPUjutLXBGWqKBbY1QxsXACfDjXIJsX+cF3vlSiTgMw23lQUzJgAsvG5+/LDnX+VQNqkA2XuBztM5nhoALPypUfvzXYWQ/bcOeUCfI/EXh0Kw1krYsQCg9mWz9OetFBzY1fFHLAHg0CyKZ859PCkAqJ3iRunPf3gJiiJt26ld6JMJ3A3nE9JAxwCAhpcYN+elfJj4F/SJOxkALknkNNDhAWBJmofhGqXfxfd2/x7PqBwNt4U5kIEBoHaG255+flBHTEOLT1QKBUlm4g4HAA/sMNvbJ4qatf+jTWHhJOdaRG1Cx6Gg+D3BkwCAsjDbp8hbmBM4Aza5zSfQ3UkB4AlBWsSZ3NEB4E/VsSPc/vCLx/8NeCwG88WZbXQUTZM2gxsAAOaEEW7X/L1YhExhyo2Y23c0b/BcmgQ1CQB/8pQ/elLYd0FTEu6lpo5Kj28JswF96swEYMH0ACBoXSeHJ5+d7sgRIjvEBcOD584hDZ4O8waRk8pZMBIARL0qWPtywjC63P1915dwZvFVSJWSB9LEFtq322J/AAxEEQIQ2GmWti4ALUbyAHLd/6iy/Xz/cmbDbt5gApuJKwSA96+R0d7IepcZLZKk88V+ee5c/tk5eeAqZKrJIwwCgDeOhzVDkwBAeNVWy+o5cTl/+pchVU2eQZgtqOAFhuWq+64SYKaajOT7UDF9h/2DmE3FwMUFkAQxAgAkL1J9GjlUPXkKS+wjbZMtTABQ0IZehkw5g87PPyCzDe3jStMDYOcKb0KnA3sCvn+9EjDXuPsCzIhrvjqDIGAKUx6nBwBxd75gmtkdp4CxdwrErgkBkJ+WrltcXazLTpK/j3/8SaW2aRoAENf1Dm+OstBhvWacKTG7dQKQO3kufFmH/5NDlYMX2YXY9xh/xiKs1t9SqwR0XpdZZjtMw/jn+LGqGOoDgN9oORWOghc70Of4vwsAdURRr5SJ7RoBGH2xFVbn9X5BAMw60Zq/GAC49YPd6L5MAKj9Bner6/oyAGBnuGtZy5cAAJ3d4s6tnR48AAFyNrhHXf+DB4AluFdbgwcOAE3e4n4BxwcNAJ39ivuWND1gAOhsg/s39XiwAFD7FOvoafIgAQi46fMw1jLX4UECwMK3WFc968MDgPI0lqan/xABYMnpLk2M//8BEOwf/lxrM4eHAwCNk5zxb2nuZfFAAKBOcqP94T8MAHLGIEs2RezcRCOTyQOwtVdX/KPXprpYTBaAnDXG4nNvlyk018RmqgDQrZ28Lj50braDjyoAgenHnhs859x7uc+QG+9fNCEJoHQbz8Lo9X5IxNwdpHkTUpxv4ZhZz5+vztJ0Py+XZwuHm1+H8JTWeu65A3ct/D84nWz9PzDMKgAAAABJRU5ErkJggg==";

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
