# Apex Run — asset & code licenses
| Item | Source | License |
|---|---|---|
| Three.js r186 (bundled into game.js) | https://threejs.org, npm `three@0.186.1` | MIT © three.js authors |
| `assets/logo.png` | Ripple Gear (owner's brand) | Ripple Gear |
| World, the Apex theropod, the survivor, Vesper Station ruins, foliage, fog and lighting rigs | Procedural geometry in `src/main.js` (original designs) | Original, Ripple Gear |
| Gameplay SFX (rain, roars, footsteps, thunder, whoosh, heartbeat, tense pulse score) | Synthesized live with Web Audio | Original, Ripple Gear |
| Spoken intro lines in `assets/voice/` (`am_onyx`, speed 0.92) | Pre-recorded with Kokoro TTS (hexgrad/Kokoro-82M) via `tools/kokoro_lines.py` | Voice audio: original Ripple Gear lines. Engine: Apache 2.0 — https://github.com/hexgrad/kokoro |
| `haptics.js` | Ripple Haptics v2, copied from Spinrush / Frostfall | Ripple Gear |
No names, art, models or audio from any film or other game are used. Theme only (a night jungle chase from a large theropod) was inspired by genre feel, not any existing property. The game does not use the browser `speechSynthesis` API; all spoken lines are shipped files.
