# LCRain

**A generative eight-voice pluck synth for the browser, played from a Novation Launch Control XL.**

Eight voices, each playing its own plucked melody, laid out like a mixer. You don't write the notes: you set the rules for when each voice plays, what it plays and how it sounds, then ride them while the piece keeps changing. Think music box, kalimba, harp and Berlin-school sequences that never quite repeat.

LCRain is built on [LCDrone](https://github.com/dv8godd/LCDrone) and shares its sets and scenes, morphing, journeys, recorder, library folder, Launch Control support and guide.

## Status

**This is an early build.** Each voice now writes its own melodies. What works now:

- Eight voices, each blending two pluck sounds: **String**, a plucked string, and **Analog**, a synth pluck through a resonant filter. Each voice can ring up to six notes at once
- A generative pattern for every voice:
  - **When it plays**: a Euclidean rhythm (Steps, Hits and Rotate) at a Rate from a whole bar to 1/32, with triplets and a Free mode, plus Chance, Ratchet, Swing and Drift
  - **What it plays**: notes from the shared scale, set by Pitch and Range, chosen by Shape (up, down, up-down, random, wander or chord tones), with Change going from a locked loop to a melody that never repeats
  - **Seeds**: every random choice comes from a seed saved with the scene, so a scene starts and drifts the same way each time
- One shared clock that follows MIDI clock when you choose a clock input. Pressing play in the other program restarts the patterns on its first beat
- Sets of eight scenes, morphing between them, and journeys through a set
- The Launch Control XL mk3 and mk2, a MIDI keyboard and MIDI clock
- Recording a 24-bit WAV, with each voice as its own file
- Saving every set to a library folder, such as one in iCloud Drive or Dropbox
- Installing it as an app that works offline

On the main page the knobs are **Sound** (String to Analog), **Chance** and **Change**. The **Rhythm** page has Steps, Hits and Rate for every voice, and the **Notes** page has Pitch, Range and Shape. Select a voice and open **Voice pattern** for all of its pattern settings. The other sounds, the delay and the reverb come next, and the starter scenes are still LCDrone's.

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
