# 电竞国度 Aurora — SignalRGB addon (test)

Minimal SignalRGB network addon that talks to the Aurora host broker over TCP.

- Broker: `127.0.0.1:17779`
- 7 channels x 60 LEDs (linear test layout)
- Protocol: `[kind][len u16 LE][payload]`, `0x01 push` = `start, channels, leds u16, pixels`

Install in SignalRGB: Settings -> Add-ons -> Add, paste this repository URL,
confirm, then restart SignalRGB.
