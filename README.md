# LCRain

**A generative eight-voice pluck synth for the browser, played from a Novation Launch Control XL.**

Eight voices, each playing its own plucked melody, laid out like a mixer. You don't write the notes: you set the rules for when each voice plays, what it plays and how it sounds, then ride them while the piece keeps changing. Think music box, kalimba, harp and Berlin-school sequences that never quite repeat.

LCRain is built on [LCDrone](https://github.com/dv8godd/LCDrone) and shares its sets and scenes, morphing, journeys, recorder, library folder, Launch Control support and guide.

## Status

**This is an early build.** All the sounds and effects are in. What works now:

- Eight voices, each blending five pluck sounds: **String**, a plucked string, **Tine**, struck resonances like a kalimba or music box, **Glass**, bell-like FM, **Analog**, a synth pluck through a resonant filter, and **Broken**, a crushed string that drops out and smears into noise. Each voice can ring up to six notes at once, with **Pick**, **Body** and **Spread** to shape them
- Any voice can be a **Drone** instead: a real LCDrone voice that holds its note under the plucks
- **Sympathetic strings** tuned to the scale that ring along with whatever plays, a **ping-pong delay** in time with the tempo, and LCDrone's reverb, glitch effects and Wear
- A generative pattern for every voice:
  - **When it plays**: a Euclidean rhythm (Steps, Hits and Rotate) at a Rate from a whole bar to 1/32, with triplets and a Free mode, plus Chance, Ratchet, Swing and Drift
  - **What it plays**: notes from the shared scale, set by Pitch and Range, chosen by Shape (up, down, up-down, random, wander or chord tones), with Change going from a locked loop to a melody that never repeats
  - **Seeds**: every random choice comes from a seed saved with the scene, so a scene starts and drifts the same way each time
- One shared clock that follows MIDI clock when you choose a clock input. Pressing play in the other program restarts the patterns on its first beat
- A **chord progression** for each scene, up to eight chords of so many bars each. Voices lean toward the chord's notes, can carry their melodies along with it, and drone voices and the sympathetic strings can follow it
- Sets of eight scenes, morphing between them, and journeys through a set. Settings that can't glide, like a scale, a chord or a step count, change note by note through a morph, so the old ones thin out as the new ones come in. A journey can wait for the bar line before each change
- **Mutate** reshapes the patterns too: new seeds, a hit more or less, and with bigger changes new step counts, rates, shapes or chords
- Sixteen starter scenes in two sets. **Starter** begins with a single music box, adds a second voice, then brings in the rest, and goes on to a kalimba garden, harp over drones, a Berlin-school sequence, glass rain and a broken music box. **Experimental** has phasing loops, 7/4, ratchets, triplets, a koto, night drones, melodies that never repeat, and total collapse
- A **Perform** page of sixteen pads to hold or latch. The top row are pattern pads: **Fill**, **Strum**, **Half time**, **Double time**, **Drop**, **Hold**, **Cascade** and **Octave up**. The bottom row are sound pads: **Stutter**, **Reverse**, **Freeze**, **Tape stop**, **Filter dive**, **Echo throw**, **Wash** and **Crush**
- A **step ring** above each column that shows the voice's rhythm, the step it's on and each note as it plays, so you can watch the patterns phase
- The Launch Control XL mk3 and mk2, a MIDI keyboard and MIDI clock
- Recording a 24-bit WAV, with each voice as its own file
- Saving every set to a library folder, such as one in iCloud Drive or Dropbox
- Installing it as an app that works offline

On the main page the knobs are **Sound** (String to Analog), **Chance** and **Change**. The **Rhythm** page has Steps, Hits and Rate for every voice, and the **Notes** page has Pitch, Range and Shape. Select a voice and open **Voice pattern** for all of its pattern settings. To make a voice a drone, select it, open **Voice sound** and turn **Type** to Drone. The **Harmony** page has the chord progression along its top two rows, and the key, bar length and how the voices follow the chords along the bottom.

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
