# MZTV · BIT FIELD 022 · WATER STUDIES · GALWAY BAY

Galway Bay off Inverin, at water level. The only subject is light on moving water, and the bay's live conditions drive it.

- **Sun and moon** are computed for Inverin (53.23°N 9.48°W) from the real time: their true height and bearing, and the moon's real phase. The clock in the info box is Irish time. The camera starts facing south across the bay and turns once every 45 minutes.
- **The bay's conditions** come from Open-Meteo: the marine model's nearest open-water cell in the bay (tried from 53.19N 9.48W outward) and the weather at Inverin. They refresh every 15 minutes and ease in over about a minute.
  - swell height, period, direction → the three long wave trains: their height, their length (L = 1.56·T²) and the direction they travel
  - wind-wave height and wind → the four short trains of chop, which run with the wind
  - wind speed → whitecaps above about 5 m/s, how fast the surface texture moves, cloud drift, flare drift, and a wind hiss in the sound
  - cloud cover, rain, visibility → cloud layer, dimmed sun, haze in the sky
  - sea surface temperature → water colour (colder is greener and darker)
- **Flares.** At night, parachute flares go up in ones and volleys: red, white, magenta, green. Each one rises, ignites, drifts downwind on the real wind and burns out. It throws its own glitter path across the swell and lights the cloud base above it, and the camera eases round to frame it.
- **Lens.** Bright sources catch dust on the glass, with no ghost streaks.
- **Sound (v4).** Everything you can see has a voice. The water at the boat's hull comes from the drawn wave sum: it swashes up and drains off the hull continuously, drifting toward the side the waves come from (v5). The open-sea wash is weighted by swell and wind-sea height and swells as each swell passes under. Whitecaps break out on the bay, the wind gusts, rain patters, and a drone follows the sun and darkens with cloud. Each flare gets a thump, a hiss, a low boom and a soft burn, heard where it sits in the frame.

The marine values are a model's nearest-cell estimate for the bay, not a buoy reading. The info box shows which cell was used and when it last updated. If a request fails, the piece keeps the last reading (cached up to 3 h) or falls back to typical bay values, and says so.

- **Stream (latest):** https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/

## Versions
Each iteration lives in its own folder and is never overwritten. The root URL serves v7. v8 is a parallel branch, not a replacement.
- **v1** · open water, no data: the sun and moon on the Baltimore clock, sea state drifting on its own, night flares. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v1/
- **v2** · Galway Bay off Inverin: the real sun and moon over Inverin, with the bay's swell, wind, cloud and sea temperature from Open-Meteo. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v2/
- **v3** · wider and higher: same Galway Bay data, with a 54° lens (was 34°), the camera 5–7.5 m above the water (was 1.6–3.8 m) and tilted slightly up so the horizon sits below centre. There is more sky and more of its reflection on the water. Short waves fade with distance so the wide view doesn't alias into a dashed grid. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v3/
- **v4** · the sound follows what you see: the listening point is the deck of a boat riding the swell. The water level at the hull is computed from the same wave sum the screen draws, so each wave that reaches the boat is heard: bigger ones slap the planks with a thunk through the hull and a run-off, and small chop laps at the waterline. The open-sea wash is weighted by the real swell and wind-sea height and rises as each swell lifts the boat, whitecaps break out on the bay as often as they appear, wind gusts, rain patters when it's raining, cloud darkens the drone, and flares are heard where they are in the frame and follow it as they drift. Calm to storm now spans about 12 dB. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v4/
- **v5** · the hull without the drum kit: v4's wave hits (noise bursts, a pitched thunk, a rising blup, hard random panning) read as a ping-pong snare and tom. In v5 the hull is continuous: a dark swash that rises as the water climbs the hull and a low drain as it falls away, driven every 20 ms by the drawn waves felt through the boat's inertia. It sits near centre and drifts slowly toward the side the waves come from. Only the biggest waves add a dull, unpitched body of water. No tones, no bright transients. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v5/
- **v6** · v3's picture and sound, with flares on a steady clock: one launch every 1.5 to 5 minutes (about 3 on average, sometimes a volley) at any hour, not only at night. The sound now runs on its own timer instead of the animation loop, so flares are still heard when the browser tab is in the background. Before this, a hidden tab stopped the flares while the drone and sea bed kept playing. `?flares=N` sets the average per hour (default 20). https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v6/
- **v7** · the water rebuilt on measured physics. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v7/
  - **Waves:** v6's seven sine waves and scrolling ripple photo are gone. Swell and wind sea are two directional JONSWAP/TMA spectra, scaled to the live significant wave height and moved by the full dispersion relation (gravity, depth, surface tension). Four 256² inverse FFTs per frame carry waves from about 1 km to 3 cm.
  - **Surface:** ripple slope variance follows Cox & Munk (1954) for the live wind. Whitecaps form where the surface folds, with cover set to Monahan & O'Muircheartaigh (1980) and a 3.85 s decay. Gust patches roughen the bay as they cross it.
  - **Light:** exact Fresnel reflection averaged over facets too small to draw, coastal-water absorption and scattering, cloud shadows, a curved horizon, and a scattering atmosphere (Rayleigh, aerosol from live visibility, ozone, multiple scattering after Hillaire 2020). Sun, moon and flares share one light scale; a flare is 30,000 cd.
  - **Boat:** the camera rides a 10 m hull that answers the drawn waves through heave, pitch and roll. The wash in the sound follows the same motion.
  - **Assumed or approximate:** 30 m water depth, typical coastal water colour, open water with no land or refraction near shore, linear waves with no plunging breakers or spray, clouds as a single lit layer, foam texture, and the exposure.
  - **New params:** `?depth=M` `?sway=0..1` `?ev=N` (exposure) `?flarex=N` (flare power). `?q=1` or `?q=0` for slower machines; below about 22 fps it lowers its own resolution.
- **v8 · BREAKING** · a fork of v7 with the same sea, where crests break. https://www.matchzimmerman.com/MZTV/sources/bit-field-022-water-studies/v8/
  - **Rollers:** where the surface folds, the crest runs ahead of its wave and carries a tumbling roller of white water with real height.
  - **Spray:** up to about 37,000 particles, each a small cloud of droplets, leave breaking crests at close to the wave's own speed. Each is then carried by the wind (slower near the surface) and falls at its own terminal velocity. Tearing builds from about 7 m/s of wind to 17. Spray scatters light forward, so it glows against the sun, and flares light it.
  - **Foam rows:** above about 9 m/s old foam lines up along the wind.
  - **Sound:** a continuous dark roar swells with crests breaking within about 26 m of the boat. No hits.
  - **Approximate:** the roller's shape, the threads and the ejection speeds are tuned by eye; crests spill and tumble but do not curl over into a barrel.
  - **Params:** `?spray=0..2` `?break=0..2` (0 turns each off, for comparing with v7).

Params: `?info=0` `?audio=0` `?seed=N` `?rate=N` (clock speed) `?hour=H` (Inverin start hour, today) `?utc=ISO` `?data={json}` (override readings) `?sea=0..1` (ignore data, fix sea state) `?cover=0..1` `?flares=N` (per hour at night) `?face=sun|moon` `?yaw=RAD` `?q=0..2` `?capture=1` · v3: `?fov=DEG` `?height=M` `?pitch=RAD`
Info card (v7, v8): tap it to close, tap the same corner to bring it back. On phones it shows live readings only, the lens widens in portrait, and the grid is lighter (`?q=2` for full quality).
Keys: `i` info · `f` fire a flare now
