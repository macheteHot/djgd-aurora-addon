# 电竞国度 Aurora — SignalRGB addon

Bridges SignalRGB to the Aurora broker (`aurora serve`), the only process that
owns the device's USB CDC port. See `docs/broker.md` in the Aurora repository
for the full protocol.

## Requirements

The broker must be running before SignalRGB starts:

```sh
aurora serve --port COM53 --leds 60,60,60,60,60,60,60
```

- UDP `127.0.0.1:17780`: binary requests, JSON replies. The addon binds local
  port `17781` so it can receive them.
- 7 channels. LED counts come from the broker's layout query; pick a fan, strip
  or block per channel in SignalRGB. Consecutive channels with the same count
  share one `0x30` frame (up to 1364 LEDs per frame), so equal rigs cost one
  datagram instead of seven.
- 7 fan controls `Fan1`..`Fan7`: duties are sent every frame, RPM is read back
  from the tach reply.
- Device image is embedded as base64, no network fetch.

## Install

Settings -> Add-ons -> Add, paste:

```
signalrgb://addon/install?url=https://github.com/macheteHot/djgd-aurora-addon.git
```

Confirm, then restart SignalRGB. Updates are pulled on every start.

## Protocol

Requests are one datagram per message, `[kind u8][payload]`. Replies are JSON
text sent back to the source address.

| kind | name | payload | reply |
|---|---|---|---|
| `0x01` | push | `start(1) channels(1) leds(2)`, pixels `G R B` | — |
| `0x02` | fan set | 7 duties, percent | — |
| `0x03` | fan auto | — | — |
| `0x04` | fan tach | — | `{"present":N,"hz":[7]}` |
| `0x05` | ping | — | `{"ok":0}` |
| `0x06` | log | ASCII diagnostics | — |
| `0x10` | layout get | — | `{"leds":[7]}` |

`rpm = hz x 30` (two pulses per revolution).

## Files

| file | role |
|---|---|
| `djgd_aurora.js` | addon: discovery, channels, fans, render, image |
| `djgd_aurora.qml` | addon settings page |
| `logo.png` | addon/device icon served to SignalRGB |
