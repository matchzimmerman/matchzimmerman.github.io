# MZTV · BIT FIELD 023 · BOG STUDIES · INVERIN

Standing in the bog above Inverin, a sister piece to WATER STUDIES. The only subject is wind moving through grass: purple moor grass (molinia) tussocks, heather, short sedge, scattered rhododendrons, granite erratics and black bog pools. The live weather at Inverin drives it.

- **The wind is one field.** Gusts are frozen turbulence carried across the bog at the real wind speed, in two sizes: patches of about 64 m and puffs of about 13 m, moving at slightly different speeds so the pattern keeps changing shape. Every blade, leaf, pool surface and sound reads that same field, so a gust you see running toward you is the gust you hear arrive. Each blade bends by how hard the wind blows where it stands, and taller blades answer a moment later. Far off, bent grass shows paler, so gusts run across the bog as light patches.
- **Live weather** from Open-Meteo for Inverin (53.25N 9.47W), refreshed every 15 minutes and eased in over about a minute:
  - wind speed + gusts → how far everything bends, how gusty the field is, and the loudness of the grass
  - wind direction → which way everything leans, runs and drifts, clouds and rain included
  - cloud cover → the cloud layer and the cloud shadows moving over the bog. The shadows come from the same clouds you see in the sky.
  - rain → streaks slanted by the wind, darker wet grass, glossier leaves and rocks, pools stippled, patter in the sound
  - humidity + dew point in still air → mist lying in the hollows
  - visibility → haze
- **Sun and moon** are computed for Inverin from the real time. Low sun backlights the grass. The clock in the info box is Irish time. The moon's phase, height and the cloud over it set how bright the night is.
- **MZ.CAM directs** (`mzcam.js` v1.0.0, the shared MZTV engine, unmodified). Four viewpoints and a director, never objects: nothing is drawn for them, they cast no shadow and part no grass. Fifteen kinds of shot: limestone, the bags, at the turf bank, footed turf, the drying ground, the turf stack, in the grass, one tussock, following a gust in, at the water, the erratic, rhododendron, into the light, above the gusts, the bog. What the bog is doing decides which one wins: a gust front coming, low sun or moon, still water. Shots hold for about 12 to 55 seconds and the cut waits for a gust to reach the lens. Lenses are real focal lengths and apertures, so depth of field follows from them. The sound glides to each new place, so a cut is never heard.
- **The turf.** A working bank with its cutting, two older channels going back to bog, and every stage of saving the turf laid out side by side. See "The turf, and where it comes from" below. By default all stages show at once, whatever the date. `?turf=season` shows only what would be out on the day.
- **The date** sets the bog's colour through the year: bleached straw in winter, new green in spring, heather in flower in late summer, molinia going russet in autumn.
- **Memory: the lay of the grass.** Molinia stays combed the way the wind has pushed it. The piece keeps a slow average of the last ~6 hours of wind and leans the tall grass that way, even after the wind drops. It is saved in the browser every minute, so an OBS reload picks up where it was. `?fresh=1` starts over.
- **Sound.** Everything you can see has a voice, all read from the wind field:
  - the grass on your left and on your right, each hearing the gusts on its own side, so a gust front crosses the stereo field as it crosses the frame
  - a low roar of the whole bog that follows the mean wind
  - a sub-bass buffet when a gust reaches you
  - the stems singing: six narrow resonances in D Phrygian (D2 F2 A2 D3 E♭3 A3). Each wakes in its own band of wind speed at your feet, so a rising gust walks up the scale.
  - a leathery rustle for the two nearest rhododendrons, heard where they stand
  - the nearest pool, a slow soft swash at its edge
  - rain, and a drone that follows the sun. The drone opens and adds a minor third when the sun breaks through the cloud. At night the fifth rises to the flat sixth.
  - The whole mix is dark: nearly everything sits below 1 kHz, with a true ceiling at -3 dBFS and an auto-trim, so it never clips.

If the weather request fails, the piece keeps the last reading (cached up to 3 h) or falls back to typical values, and the info box says so.

- **Stream (latest):** https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/

## Versions
Each iteration lives in its own folder and is never overwritten. The root URL always serves the latest version.
- **v1** · the bog above Inverin, from a photo of tussocks, heather, a rhododendron and a pale erratic under an overcast sky. Live Inverin wind, gusts, cloud, rain, humidity and visibility; real sun and moon; seasonal colour; the lay of the grass as memory. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v1/
- **v2** · the rhododendron in the front right is gone, and the other rhododendrons lose the dark block at their centre. Each whorl of leaves now sits on a thin woody stem rising from the ground and bending stiffly in the wind, so the bushes stay rooted in the bog. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v2/
- **v3** · fixes the clipping and crackling in the sound. The noise now comes from a long buffer, as in WATER STUDIES, instead of an AudioWorklet, whose thread a heavy render could starve. The audio runs with larger playback buffers. The compressor, which added hidden make-up gain, and the full-scale soft clip are replaced by a true ceiling at -3 dBFS: linear up to -9 dBFS, a soft knee above that, and room for about 12 dB over before anything clamps. Each voice's level is capped for extreme wind, and an auto-trim turns the whole mix down quickly if it ever nears the ceiling. A 25 m/s storm with 40 m/s gusts now peaks at about -6 dBFS. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v3/
- **v4** · photoreal pass and MZ.CAM. The sun, or the moon at night, now casts the shadow of every near blade, leaf and stone. Blades have midribs, wear, burnt tips and stands of russet and bleached straw; there are flower stems and last year's fallen grass. The ground is dead grass over peat with sphagnum in the wet, drawn strand by strand at start with no image files. Pools lie level with fine ripples, and two sit close by. New cloud lighting, moonlit nights, film-like tone and thin-lens focus. MZ.CAM replaces the slow turn; `?cam=stand` brings the old view back. The rhododendrons now stand on separate thin stems with no dark centre. If the machine cannot keep up, the piece eases its own quality. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v4/
- **v5** · the turf. Channels where turf has been cut: this year's bank, three bars deep, with water at its foot and earlier years' ground grown over in front, plus two old slumped channels. On top of the bank: sods spread, footed, footed again, clamped, and a rush-thatched stack by the path. Four new kinds of shot. The bank shelters the ear when the lens is down in the cutting. Also fixes the tiny black and white specks far off in v4's high shot. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v5/
- **v6** · the footings corrected from Match's own knowledge: three or four sods leaning to a point like a pyramid, nothing laid across the top, first and second time round. Fresh turf now lies flat in the even grid the cutter leaves. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v6/
- **v7** · more of Match's own knowledge of the work. No two sods are cut alike; they dry darker, each to its own curve, with old brown grass standing out of them. The big mound sits on the highest ground of the plot under a tarp and sheets of worn lino, in place of the rush thatch. Filled potato bags, woven nylon and thick plastic, wait beside it. Low, gnarled evergreens grow around it. One new kind of shot: the bags. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v7/
- **v8** · murky water and limestone, both from Match's knowledge of the place. The pools are brown and thick with peat, with weed and dead stalks lying in them, and they have no shoreline: water fills the holes between moss hummocks first, rush and sedge wade in, and wet ground turns to swamp over a metre or more. A few pale limestone boulders jut out of built-up ground, bedded and cracked, with grass on their ledges, heather, hart's-tongue and small spleenworts in the cracks, white, black and orange lichen, and evergreens around them. One new kind of shot: limestone. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v8/
- **v9** · phones. The piece fills a phone screen upright or sideways, with a short info box that clears the notch and home bar, a wider lens when held upright, and lighter settings (30 frames a second, fewer blades, lower resolution, stepping down further if the phone struggles). Tap or click anywhere to hide the info box, again to bring it back; `i` still works. On a computer or in OBS the picture is unchanged. `?phone=1` or `?phone=0` forces the layout. https://www.matchzimmerman.com/MZTV/sources/bit-field-023-bog-studies/v9/

## The turf, and where it comes from
The laying out, the footing, the look of the dried sods, the covered mound, the bags and the evergreens follow how Match knows it to be done. The rest is built from published accounts, Connemara ones first. Where they disagree the piece takes the middle or shows a range.

| In the piece | Accounts |
|---|---|
| Cut straight down from the top of the bank | Adams catalogue note on Gerard Dillon: vertical cutting ("underfooting") was normal in Connemara; horizontal "breasting" belonged to deeper bogs and teams. Athenry Parish Heritage says the same of blanket bog |
| Bank in bars, one slane deep; 0.4 m a bar, three bars | The Funstons (Connemara): a bar is 12 to 18 inches, a good bank as much as six bars. Three is our choice |
| Water at the foot of the face | The Funstons: trenches fill quickly |
| Brown above, black below | raisedbogs.ie (Killyconny, a raised bog) |
| Sod 0.44 m long, square in section, shrinking as it dries | cc-cottages.com (Connemara): about 18 inches, square; Achill: 14 to 18 inches. Shrinks to about half: Our Irish Heritage |
| Laid flat in a grid, as the cutter leaves it; one to three weeks | The grid: Match. The time: one week (the Funstons), two (cc-cottages), two to three (Claregalway) |
| Footed (gróigeadh): three or four sods leaning in as a pyramid, nothing across the top | Match. Published accounts vary from 4 to 12 sods, and some lay one across the top (v5 did) |
| Footed again (ath-ghróigeadh): the same lean, drier and further apart | Named as its own stage in Connemara song commentary (Leann Teanga: An Reiviú) |
| Clamp (dúchán) on the bog | Several accounts; the shape here is ours |
| Big mound on the highest ground, under a tarp and old lino | Match. Rush thatch, in v5 and v6, came from cc-cottages (Connemara). The stones and rope holding the cover, the tarp's blue and the lino patterns are our choices |
| Potato bags, woven nylon and thick plastic, filled after the mound | Match. The colours are ours, and they carry no printing |
| Sods uneven, darker and curled when dry, brown grass sticking out | Match |
| Low gnarled evergreens by the mound | Match. Drawn as a general small-leaved evergreen; the species is not settled |
| Old channels with moss, purple moor grass and heather | Galway County Council and NPWS habitat descriptions of cutover bog |

Limestone: Match. Published geology gives the bedrock on this side of the bay as granite, with limestone across the water in the Burren and on Aran, so the piece keeps its older granite erratics as well. The plants in the cracks are our choice of species common in Irish limestone.

Not settled: no source found gives bank sizes for Inverin or Cois Fharraige itself, and accounts differ on whether the top scraw was stripped first. The dates behind `?turf=season` (cutting from early May, bags going home from mid-August to mid-November) are an approximation from these accounts.

Params: `?info=0` `?audio=0` `?seed=N` `?rate=N` (clock speed) `?hour=H` (Inverin start hour, today) `?utc=ISO` `?data={json}` (override readings: wind, gust, windDir, cloud, precip, vis, temp, rh, dew) `?wind=M/S` `?gust=M/S` `?dir=DEG` `?rain=MM` `?cover=0..1` `?turf=season` `?shot=bank|footings|drying|stack|bags|limestone|knee|tussock|gust|pool|stone|leaves|light|high|wide` (keep to one kind of shot) `?cam=stand` (the v1-v3 view) `?face=wind|across` `?yaw=RAD` `?pitch=RAD` `?fov=DEG` `?height=M` `?q=0..2` (quality; 1 or 0 for slower machines) `?fresh=1` `?capture=1`
Keys: `i` info
