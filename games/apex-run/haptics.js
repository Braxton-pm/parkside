/*
 * Ripple Haptics v2 — shared haptic event bus for Ripple Games.
 * Extends graveline/haptics.js (same outputs, same Solo stub) with a named-event
 * table so each game can register its own vocabulary:
 *
 *   Haptics.define("ar_shot", { priority: 2, gap: 60, code: 10, pattern: (s, o) => [16] })
 *   Haptics.play("ar_shot", strength 0..1, { x, y, hit })   -> true if it fired
 *
 * Graveline's original helpers (impact/tick/checkpoint/goal) are still defined.
 * x, y are optional 0..1 screen positions (3x3 pad cell / future multi-Solo direction).
 *
 * Outputs (pluggable, see Haptics.addOutput):
 *   1. PhoneMotorOutput  — navigator.vibrate (Android Chrome). On/off only, so
 *      "intensity" = pulse length, "texture" = pulse spacing.
 *   2. SoloBluetoothOutput — EXPERIMENTAL Web Bluetooth stub. No Solo firmware or
 *      BLE protocol exists yet; UUIDs and packet format below are placeholders.
 *   3. Visual + audio fallback (registered by the game) — always on, so iPhone
 *      (no web vibration, no Web Bluetooth in Safari) still gets feedback.
 *
 * Rules: one pattern at a time; only a strictly higher priority may cut in while a
 * pattern is still playing; per-event minimum gaps stop full-auto from mushing.
 */
(function (global) {
  "use strict";

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();
  const patternLength = (p) => p.reduce((s, v) => s + v, 0);

  // name -> { priority, gap, code, pattern(strength, opts) -> number[] }
  const DEFS = {};
  function define(name, def) {
    DEFS[name] = {
      priority: def.priority == null ? 1 : def.priority,
      gap: def.gap || 0,
      low: !!def.low,        // ambient/low-value pulse: subject to the global low cooldown
      bypass: !!def.bypass,  // exempt from the global low cooldown
      code: def.code == null ? 0 : def.code,
      pattern: typeof def.pattern === "function" ? def.pattern : () => def.pattern.slice(),
    };
  }

  // Graveline vocabulary (kept for compatibility)
  define("tick", { priority: 1, gap: 45, code: 1, pattern: [10] });
  define("impact", { priority: 2, gap: 70, code: 2, pattern: (s, o) => {
    const ms = Math.round(14 + 56 * s);
    return o.kind === "wall" && s > 0.35 ? [ms, 28, Math.round(ms * 0.45)] : [ms];
  } });
  define("checkpoint", { priority: 3, gap: 0, code: 3, pattern: [45, 60, 45] });
  define("goal", { priority: 4, gap: 0, code: 4, pattern: [70, 50, 70, 50, 120, 70, 220] });

  // ---------------------------------------------------------------- outputs

  function PhoneMotorOutput() {
    const supported = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    return {
      name: "phone",
      supported,
      play(evt) {
        if (!supported) return;
        try {
          navigator.vibrate(0); // cancel anything in flight (pattern from the site's BuzzDemo)
          navigator.vibrate(evt.pattern);
        } catch (e) { /* ignore */ }
      },
      stop() { if (supported) try { navigator.vibrate(0); } catch (e) {} },
    };
  }

  /*
   * EXPERIMENTAL — Ripple Solo over Web Bluetooth.
   * TODO(firmware): replace these placeholder UUIDs with the real Solo GATT
   * service/characteristic once the Solo firmware defines them.
   */
  const SOLO_SERVICE_UUID = "0000feed-0000-1000-8000-00805f9b34fb";        // TODO placeholder
  const SOLO_HAPTIC_CHAR_UUID = "0000beef-0000-1000-8000-00805f9b34fb";    // TODO placeholder
  const SOLO_NAME_PREFIX = "Ripple";                                       // TODO confirm advertised name

  function SoloBluetoothOutput() {
    const supported = typeof navigator !== "undefined" && !!navigator.bluetooth;
    let device = null, characteristic = null, writing = false;
    const out = {
      name: "solo",
      supported,
      get connected() { return !!(device && device.gatt && device.gatt.connected && characteristic); },
      onchange: null,
      async connect() {
        if (!supported) throw new Error("Web Bluetooth not available in this browser");
        device = await navigator.bluetooth.requestDevice({
          filters: [{ namePrefix: SOLO_NAME_PREFIX }],
          optionalServices: [SOLO_SERVICE_UUID],
        });
        device.addEventListener("gattserverdisconnected", () => { characteristic = null; out.onchange && out.onchange(); });
        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(SOLO_SERVICE_UUID);
        characteristic = await service.getCharacteristic(SOLO_HAPTIC_CHAR_UUID);
        out.onchange && out.onchange();
      },
      disconnect() {
        if (device && device.gatt && device.gatt.connected) device.gatt.disconnect();
        characteristic = null;
        out.onchange && out.onchange();
      },
      /*
       * TODO(protocol): placeholder packet, 6 bytes:
       *   [0] version=1, [1] event code, [2] intensity 0-255,
       *   [3..4] total duration ms (uint16 LE), [5] 3x3 cell index 0-8 (255 = none)
       * A real Solo might instead want DRV2605 effect IDs or RTP amplitude.
       */
      play(evt) {
        if (!out.connected || writing) return; // drop rather than queue: one pattern at a time
        const dur = clamp(patternLength(evt.pattern), 0, 65535);
        const cell = evt.cell == null ? 255 : evt.cell;
        const pkt = new Uint8Array([1, evt.code & 255, Math.round(evt.strength * 255), dur & 255, dur >> 8, cell]);
        writing = true;
        const w = characteristic.writeValueWithoutResponse
          ? characteristic.writeValueWithoutResponse(pkt)
          : characteristic.writeValue(pkt);
        Promise.resolve(w).catch(() => {}).finally(() => { writing = false; });
      },
      stop() {},
    };
    return out;
  }

  // ---------------------------------------------------------------- bus

  const outputs = [];
  let busyUntil = 0, busyPriority = 0, lowAt = -1e9;
  const LOW_GAP = 1500; // global: low-priority pulses fire at most ~once per 1.5 s
  const lastAt = {};
  const listeners = [];
  const stats = { emitted: 0, dropped: 0, byType: {} };

  function cellFor(x, y) {
    if (x == null || y == null) return null;
    const cx = clamp(Math.floor(x * 3), 0, 2), cy = clamp(Math.floor(y * 3), 0, 2);
    return cy * 3 + cx;
  }

  function play(type, strength, opts) {
    const def = DEFS[type];
    if (!def) return false;
    opts = opts || {};
    strength = clamp(strength == null ? 1 : strength, 0, 1);
    const t = now();
    if (t - (lastAt[type] == null ? -1e9 : lastAt[type]) < def.gap) { stats.dropped++; return false; }
    if (def.low && !def.bypass && !opts.force && t - lowAt < LOW_GAP) { stats.dropped++; return false; }
    // One pattern at a time: only a higher-priority event may cut in.
    if (t < busyUntil && def.priority <= busyPriority && !opts.force) { stats.dropped++; return false; }
    const pattern = def.pattern(strength, opts);
    const evt = { type, code: def.code, strength, kind: opts.kind || null, hit: !!opts.hit, pattern,
                  x: opts.x, y: opts.y, cell: cellFor(opts.x, opts.y), t, data: opts.data };
    lastAt[type] = t; if (def.low) lowAt = t;
    busyUntil = t + patternLength(pattern);
    busyPriority = def.priority;
    stats.emitted++;
    stats.byType[type] = (stats.byType[type] || 0) + 1;
    for (const o of outputs) { try { o.play(evt); } catch (e) { /* never let an output break the game */ } }
    for (const l of listeners) { try { l(evt); } catch (e) {} }
    return true;
  }

  const phone = PhoneMotorOutput();
  const solo = SoloBluetoothOutput();
  outputs.push(phone, solo);

  const Haptics = {
    define, play,
    impact: (strength, opts) => play("impact", strength, opts),
    tick: (opts) => play("tick", 0.15, opts),
    checkpoint: (opts) => play("checkpoint", 1, opts),
    goal: (opts) => play("goal", 1, opts),
    stop() { busyUntil = 0; busyPriority = 0; for (const o of outputs) o.stop && o.stop(); },
    addOutput(o) { outputs.push(o); },
    onEvent(fn) { listeners.push(fn); },
    phone, solo, stats,
    /** "solo" | "phone" | "none" */
    mode() { return solo.connected ? "solo" : phone.supported ? "phone" : "none"; },
    patternFor(type, strength, opts) { return DEFS[type] ? DEFS[type].pattern(strength == null ? 1 : strength, opts || {}) : null; },
    defs: DEFS,
  };

  global.RippleHaptics = Haptics;
})(window);
