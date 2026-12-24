# merry.christmas

A lively 3D Christmas village set among the Supertrees of Gardens by the Bay, Singapore. Modelled and lit in Blender, shown with Three.js; the website itself has no build step.

![The village at blue hour](docs/preview.jpg)

## Run it

```sh
python3 -m http.server 8080     # then open http://localhost:8080
```

Opening `index.html` straight from disk won't work, because browsers block JavaScript modules on `file://`. To put it online, turn on GitHub Pages for the `main` branch (root folder).

## What happens on its own

- **Visitors** (40 to 240) pick somewhere to go, walk there, queue, buy, skate, ride, dance, take photos and throw snowballs. Children follow a grown-up.
- **Santa** flies a 52-second loop with nine reindeer. He calls out about every 14 seconds and drops presents by parachute.
- **Rides** run and swap passengers: carousel, Ferris wheel, toy train, ice rink.
- **A family of four** (cartoon figures) wanders as a group: they wait for each other, ride together, and pose in a white sleigh. *Find us* flies to them.
- **A lion dance**, a **Merlion** blowing snow, an **ice cream uncle**, and **otters** that raid the satay stall every 75 seconds.
- **The Supertrees follow the carols**, note by note: low notes light the west side, high notes the east.
- **A countdown** to Christmas Day, then to New Year in Singapore time. Both end in fireworks.
- **Fireworks** go off now and then, with a Supertree light show.

## Greeting cards

*Card* makes a link that greets someone by name. The names and message are inside the link itself (`#card-...`), so nothing is stored or sent to a server. Santa's speech bubble uses the name; his voice does not.

## No sound?

Tap *Scene*, then *Sound check*: it plays Santa and tells you what it finds. On iPhones the page asks for the same audio channel as music and video, so the side silent switch should not mute it.

## Controls

Drag to look, pinch or scroll to zoom, tap a visitor to see what they are up to and follow them, tap Santa to hear him.
Keys: `S` Santa, `T` tour, `F` fireworks, `M` sound, `P` places, `U` find the family, `C` card, `R` reset the view.

## What is real and what is made up

| Real | Source |
|---|---|
| 12 Supertrees in the grove, 18 in all, 25 to 50 m tall; Skyway 128 m long and 22 m up between two 42 m trees | sg101.gov.sg, gardensbythebay.com.sg |
| Grove layout | Read off a top-down aerial photo |
| 20 m Italian light cathedral, red light tunnel, sleigh outlined in lights, snowfall | Photos of Christmas Wonderland 2026 on littledayout.com |

Estimated: heights of the other nine grove trees. Moved closer than in life: the two domes, the Silver and Golden Gardens, Marina Bay Sands. The city skyline is generic. Stalls, rides, visitors and sales are invented; nothing is live data. This is a fan-made scene, not affiliated with Gardens by the Bay.

## Files

| File | Job |
|---|---|
| `js/config.js` | Layout data: trees, stalls, paths, solids, camera views |
| `js/nav.js`, `js/crowd.js`, `js/rides.js` | Path-finding, visitor behaviour, ride motion (no drawing) |
| `js/models.js` | Loads the Blender models and their shared material |
| `js/world.js`, `js/village.js`, `js/people.js`, `js/santa.js`, `js/guests.js`, `js/fx.js` | Drawing |
| `js/song.js`, `js/card.js`, `js/countdown.js` | Carol lights, greeting cards, countdown |
| `tools/blender/` | Every model and the baked lighting, as Blender Python |
| `js/audio.js`, `js/main.js` | Sound playback, camera, interface |
| `tools/make_audio.py` | Makes every sound in `audio/` from Python |

To add a stall, add one line to `STALLS` in `js/config.js`. It gets a sign, a seller and customers; rebuild the models to give it a hut.

## Models

Blender 5.3 runs as a Python package, no app needed. About a minute to build, five to bake on two CPU cores.

```sh
pip install bpy opencv-python-headless
node tools/blender/layout.mjs > /tmp/layout.json          # positions come from js/config.js
python3 tools/blender/build.py /tmp/layout.json /tmp/m    # .glb files, and village.blend to open in Blender
sh tools/blender/pack.sh /tmp/m                           # compress into models/
python3 tools/blender/bake.py /tmp/layout.json /tmp/m/village.blend models bake 1280 28
```

The Merlion is an original cartoon design, not the official statue or symbol.

## Sound

`tools/make_audio.py` uses Kokoro text-to-speech (Apache-2.0) for the words, then the WORLD vocoder to give Santa a bigger chest and the falling "ho ho ho". The carols are traditional (Jingle Bells, Deck the Halls, We Wish You a Merry Christmas), played by synthesised bells. Setup is at the top of the script.

## Tests

```sh
npm install --no-save three@0.170.0   # only the tests need this
npm test                              # ten simulated minutes of crowd, rides and flight path
python3 tests/ui.py /tmp phone        # every control, phone size (needs Playwright)
python3 tests/shot.py /tmp overview market rink
```
