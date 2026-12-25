/* Send-flow audio, ported 1:1 from the iOS app's FaxFeedbackFX.swift (FXTone):
   DTMF per ITU Q.23, ringback 440+480 and busy 480+620 from the NA precise tone
   plan, and the T.30 fax handshake (CNG 1100 -> CED 2100 -> V.21-band warble).
   Everything is synthesized at runtime into cached buffers: no audio assets.
   Web differences: the AudioContext is created on the Send click (autoplay
   policy) and a SOUND chip on the transmit screen stands in for the silent
   switch; desktop has no haptics, so that half of the iOS choreography is out. */
(function () {
  "use strict";

  const RATE = 44100;
  let ctx = null, master = null;
  const buffers = {};
  let muted = false;
  try { muted = localStorage.getItem("faxly.sound") === "off"; } catch { /* storage off */ }

  const TAU = Math.PI * 2;
  const sine = (f, t) => Math.sin(TAU * f * t);

  function ramp(t, duration, attack, release) {
    if (t < 0 || t >= duration) return 0;
    const a = attack > 0 ? Math.min(1, t / attack) : 1;
    const r = release > 0 ? Math.min(1, (duration - t) / release) : 1;
    return Math.min(a, r);
  }

  // The iOS build's 64-bit LCG, via BigInt so the noise is bit-identical.
  const M64 = (1n << 64n) - 1n;
  function makeWhite(seed) {
    let s = BigInt(seed);
    return () => {
      s = (s * 6364136223846793005n + 1442695040888963407n) & M64;
      return Number((s >> 33n) % 2000001n) / 1000000 - 1;
    };
  }

  // iOS FXNoise.value(a, b): deterministic hash in [0, 1).
  function fxNoise(a, b) {
    let h = BigInt.asUintN(64, BigInt(a) * 374761393n + BigInt(b) * 668265263n);
    h = BigInt.asUintN(64, (h ^ (h >> 13n)) * 1274126177n);
    return Number((h ^ (h >> 16n)) % 10000n) / 10000;
  }

  function make(duration, sample) {
    const frames = Math.floor(duration * RATE);
    const buf = ctx.createBuffer(1, frames, RATE);
    const d = buf.getChannelData(0);
    for (let n = 0; n < frames; n++) d[n] = sample(n / RATE);
    return buf;
  }

  // ITU Q.23 keypad grid.
  const DTMF_ROW = { 1: 697, 2: 697, 3: 697, 4: 770, 5: 770, 6: 770, 7: 852, 8: 852, 9: 852, "*": 941, 0: 941, "#": 941 };
  const DTMF_COL = { 1: 1209, 4: 1209, 7: 1209, "*": 1209, 2: 1336, 5: 1336, 8: 1336, 0: 1336, 3: 1477, 6: 1477, 9: 1477, "#": 1477 };

  function build(name) {
    if (name.startsWith("dtmf")) {
      const digit = name.slice(4);
      const low = DTMF_ROW[digit] ?? 941, high = DTMF_COL[digit] ?? 1336;
      return make(0.085, t =>
        (sine(low, t) + sine(high, t)) * 0.5 * ramp(t, 0.085, 0.005, 0.015) * 0.17);
    }
    switch (name) {
      case "ringback":
        // 440+480, the NA ringing pair; one short swell of the 2 s burst.
        return make(0.8, t =>
          (sine(440, t) + sine(480, t)) * 0.5 * ramp(t, 0.8, 0.03, 0.12) * 0.1);
      case "handshake":
        // T.30 in miniature: our CNG beep, the remote's fainter CED answer,
        // then a V.21-band warble as the modems agree.
        return make(0.75, t => {
          let s = 0;
          if (t < 0.18) s += sine(1100, t) * ramp(t, 0.18, 0.01, 0.03) * 0.1;
          if (t >= 0.24 && t < 0.46) s += sine(2100, t) * ramp(t - 0.24, 0.22, 0.02, 0.04) * 0.06;
          if (t >= 0.5) {
            const f = Math.floor(t * 55) % 2 === 0 ? 1650 : 1850;
            s += sine(f, t) * ramp(t - 0.5, 0.25, 0.01, 0.05) * 0.07;
          }
          return s;
        });
      case "pageFeed": {
        // Paper is band-limited noise; the motor is a low hum with a 6 Hz wow.
        let lp = 0;
        const white = makeWhite(11);
        return make(0.55, t => {
          lp += (white() - lp) * 0.12;
          const motor = sine(112, t) * (0.55 + 0.2 * sine(6.3, t));
          return (motor * 0.5 + lp * 1.3) * ramp(t, 0.55, 0.1, 0.15) * 0.1;
        });
      }
      case "dataBurst": {
        // Pseudo-random FSK hops, the sound every fax owner knows.
        const white = makeWhite(29);
        return make(0.35, t => {
          const hop = fxNoise(Math.floor(t * 66), 9) < 0.5 ? 1700 : 2100;
          return (sine(hop, t) + white() * 0.15) * ramp(t, 0.35, 0.01, 0.06) * 0.055;
        });
      }
      case "pageOut": {
        // A closing filter: the swish darkens as the sheet clears.
        let lp = 0;
        const white = makeWhite(47);
        return make(0.3, t => {
          lp += (white() - lp) * (0.25 * (1 - t / 0.3) + 0.03);
          return lp * 1.5 * ramp(t, 0.3, 0.02, 0.12) * 0.085;
        });
      }
      case "pageLand": {
        const white = makeWhite(71);
        return make(0.14, t => {
          const thump = sine(130 * (1 - 0.3 * t), t) * Math.exp(-28 * t) * 0.5;
          const click = t < 0.008 ? white() * 0.2 : 0;
          return (thump + click) * 0.9;
        });
      }
      case "waitPing":
        return make(0.22, t =>
          (sine(1175, t) * Math.exp(-18 * t) + sine(2350, t) * 0.3 * Math.exp(-24 * t)) * 0.075);
      case "success": {
        const white = makeWhite(101);
        const notes = [[0, 523.25], [0.09, 659.25], [0.18, 783.99], [0.27, 1046.5]];
        return make(1.2, t => {
          let s = 0;
          for (const [at, f] of notes) {
            if (t < at) continue;
            const dt = t - at;
            // Bell voice: fundamental with fading upper partials.
            s += (sine(f, dt) + sine(f * 2, dt) * 0.4 * Math.exp(-3 * dt) + sine(f * 3, dt) * 0.15 * Math.exp(-5 * dt)) * Math.exp(-5.5 * dt) * 0.1;
          }
          for (const at of [0, 0.15]) {
            if (t < at) continue;
            const dt = t - at;
            // Cannon pops in step with the confetti's two bursts.
            s += white() * Math.exp(-60 * dt) * 0.3 + sine(170, dt) * Math.exp(-30 * dt) * 0.3;
          }
          return Math.max(-1, Math.min(1, s));
        });
      }
      case "failure":
        return make(1.15, t => {
          let s = sine(85, t) * Math.exp(-20 * t) * 0.3;
          for (const [w0, w1] of [[0, 0.4], [0.65, 1.05]]) {
            // 480+620: the busy signal, the phone network's own "no".
            if (t >= w0 && t < w1) s += (sine(480, t) + sine(620, t)) * 0.5 * ramp(t - w0, w1 - w0, 0.01, 0.03) * 0.12;
          }
          return s;
        });
      default:
        return null;
    }
  }

  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function stop() {
    if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
  }

  function play(name) {
    if (!ctx || muted) return;
    // A tab interruption suspends the context; restart instead of going silent.
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (!buffers[name]) buffers[name] = build(name);
    if (!buffers[name]) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    src.connect(master);
    src.start();
  }

  window.FX = {
    start, stop,
    muted: () => muted,
    setMuted(m) {
      muted = m;
      try { localStorage.setItem("faxly.sound", m ? "off" : "on"); } catch { /* storage off */ }
    },
    keyTap: d => play("dtmf" + d),
    ringback: () => play("ringback"),
    handshake: () => play("handshake"),
    pageFeed: () => play("pageFeed"),
    dataBurst: () => play("dataBurst"),
    pageOut: () => play("pageOut"),
    pageLand: () => play("pageLand"),
    waitPing: () => play("waitPing"),
    success: () => play("success"),
    failure: () => play("failure"),
  };
})();
