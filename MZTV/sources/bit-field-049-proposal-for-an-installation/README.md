# MZTV · BIT FIELD 049 · PROPOSAL FOR AN INSTALLATION

**Authored by Match Zimmerman.** An endless broadcast of the installation proposal. A round parachute canopy based on the WWII American T-5 floats in a white studio, held up by eight fans. The fans follow the live wind at Sainte-Mère-Église (Météo-France model data via Open-Meteo). The canopy's 28 lines run to a 68 kg stone, the weight of a soldier, and the stone moves only when the lines pull hard enough to beat friction. Nothing is scripted. Built from haril-studio issue #97 (branch `mzc/proposal-for-an-installation-001`, source in `docs/handoffs/proposal-for-an-installation/studio/`).

**Stream:** `index.html` (OBS broadcast URL, autonomous) · **Play:** `play.html` (identical, mixer-linked, separate memory) · **Mixer:** `mixer.html`

## What changes, and on what clock
- **Seconds:** live wind (polled every 15 min, smoothed over 60 s) → per-fan command → motor lag → jets → canopy breathing and lean → line tension → the stone holds, slips or rocks.
- **Minutes:** camera cuts within an era; gust texture.
- **Tens of minutes:** eras mutate under *pressure*, which is built from real gusts and the stone's own events and decays over ~40 min. WATCH (long fixed takes, the home era), CREW (the MZ CAM drone crew), STORM (stone close-ups that cut on movement; a gale over 15 m/s cuts straight to it), TRACE (a plan from above with the stone's path), LONG TAKE (one 20-minute orbit).
- **Day:** the skylight follows the sun over Sainte-Mère-Église. At night one work light stays on.
- **Days:** memory unlocks, kept forever. GHOST: after the first event, a dotted outline of the stone where it first came to rest. TWO-TONE: after an event in gusts over 15 m/s, STORM and TRACE print in hard black and white. TRACE: after 10 events. LONG TAKE: after 24 h on air. On the captured month (7 Nov – 8 Dec 2026) these unlocked at 24 h, 66 h, 134 h and 203 h.

## Memory (what makes it never reset)
The complete physical state (every cloth and line particle, the stone's pose, velocities, contact anchors, fan motors, random streams) and the memory (eras, pressure, unlocks, an event ledger, and the stone's path since its first rest) are saved to localStorage every 60 s and on unload. A reload resumes the same world: tested, same stone pose to 0.002 mm. `?fresh=1` starts over (re-rigs: fans pre-spun, the canopy rises in view; no splash). Stream and play keep separate memories (`mztv-pfai-v1`, `mztv-pfai-play-v1`).

## Info box
Bottom left, JetBrains Mono, in the piece's own paper/charcoal (inverted at night). It shows the source line (LIVE / STALE / OFFLINE with model valid time), era and pressure, the sun, fan speeds → riser tension → stone, and the stone's record. `i` or `?info=0` hides it.

## Params
`?info=0 ?fresh=1 ?audio=0 ?seed=N ?rate=N` (sim speed, 0.1–8) `?lines=N` (raster height, default 270, integer-scaled) `?ff=H` (fast-forward H hours with **real physics**, in chunks: about 3× real time on a slow core, so 1 h takes ~20 min) `?capture=1` (no loop; drive with `MZ.advance/shoot`) `?live=0` (no network: fans at rest level, labelled) `?era=STORM` (force an era; `MZ.force(name)` bypasses gates).

## Sound (hardened)
One AudioContext. The synth is an AudioWorklet loaded from a `data:` URL (blob fallback, then a ScriptProcessor running the same continuous synth; never a looped buffer). Voices: fan motors and blade-pass, airflow noise lowpassed under ~330 Hz, cloth rustle from canopy activity, stone scrape from slip speed, a knock when a rocked stone lands. The master fades in and out over 4 s on every graph build. A watchdog runs each second: resume if suspended; recreate if closed or `currentTime` stalls > 6 s; rebuild with a 4 s crossfade on NaN, on 20 s of silence while fans run, and every 3 h. Parameters cross to the worklet at 10 Hz. Sound starts on the first click or key; OBS autoplays.

## Self-heal
Every step checks the world. If anything goes non-finite it regrows from the last saved state (memory), or re-rigs if none exists. WebGL context loss and restore rebuild the renderer without touching the simulation.

## Mixer (play.html only)
OBS: browser source `play.html` in its own scene + Docks → Custom Browser Docks → `mixer.html` (same browser; a phone can't reach it, there is no server). Groups: AUDIO (master, fans, cloth, stone with meters and mutes), INFLUENCE (wind gain, direction shift, gust texture), CAMERA (hold a station), LOOK (print grey/two-tone, daylight). Touching a control puts its group in MANUAL. AUTOPILOT hands everything back, and era buttons force a transition. The stream ignores all of it. No DUB mode: this piece has no echo voice.

## Tested (headless Chrome + SwiftShader, 1920×1080)
Moving at 1 s (no splash), screenshots at 1/3/8 s; every era forced. Save → reload resumes. NaN poison → self-heal (1 heal, healthy). WebGL loss/restore. Master recorded 18 s with a forced suspend: the watchdog resumed it, 0 high-frequency transients. Mixer connects to and steers play.html while index.html ignores it. 0 console errors. Physics soak: 1 h with real physics through the storm (see haril-studio `evidence/mztv-soak-1h.json`). Era scheduler: 32 days of captured weather (`evidence/mztv-eras-month.json`; scheduler only, stone events synthesised at measured rates). **Not tested:** a real GPU, OBS itself, a multi-day browser run, phones.

## Limits
Reduced-order air (no CFD). The convex stone, its friction and the jets are models, not measurements (see the haril-studio README for the evidence register and calibration). Open-Meteo's free tier is for non-commercial use. No original parachute is held or used; the physical installation is not built.
