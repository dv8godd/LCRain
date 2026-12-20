# LCRain

**A generative eight-voice pluck synth for the browser, played from a Novation Launch Control XL.**

Eight voices, each playing its own plucked melody, laid out like a mixer. You don't write the notes: you set the rules for when each voice plays, what it plays and how it sounds, then ride them while the piece keeps changing. Think music box, kalimba, harp and Berlin-school sequences that never quite repeat.

LCRain is built on [LCDrone](https://github.com/dv8godd/LCDrone) and shares its sets and scenes, morphing, journeys, recorder, library folder, Launch Control support and guide.

## Status

**This is an early build, and the voices are silent.** It's the shell that the sound engine will go into. Everything around the voices already works:

- Sets of eight scenes, morphing between them, and journeys through a set
- The Launch Control XL mk3 and mk2, a MIDI keyboard and MIDI clock
- Recording a 24-bit WAV, with each voice as its own file
- Saving every set to a library folder, such as one in iCloud Drive or Dropbox
- Installing it as an app that works offline

The knobs and scenes are still LCDrone's for now. They'll be replaced as the pluck voices and the generative patterns arrive.

## What you need

- A Mac or Windows computer with **Chrome or Edge**
- A **Launch Control XL mk3 or mk2**
- Any **MIDI keyboard**, if you want to set chords from one

Your sounds and recordings stay on your own computer. LCRain doesn't upload them anywhere.

## Building

The page is built from the files in [src](src). Run `python3 build.py` from that folder to write `index.html`, `manifest.webmanifest` and `sw.js`. Add a file name, as in `python3 build.py lcrain.html`, to also write a single file that opens straight from disk.

The sound engine is `src/engine.js`. It runs as one AudioWorklet, and each voice writes to its own buffer so the per-voice recordings keep working.

---

<sub>LCRain is an independent project and isn't affiliated with or endorsed by Novation or Focusrite.</sub>
