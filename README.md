# LCRain

**An eight-voice generative pluck synth you play from a Novation Launch Control XL.**

Music box, kalimba, harp and Berlin-school sequences that never quite repeat. You don't write the notes: you set the rules for when each voice plays, what it plays and how it sounds, then ride them while the piece keeps changing. It runs in your browser, so there's nothing to install before you try it.

### [▶ Open LCRain](https://dv8godd.github.io/LCRain/)

Use Chrome or Edge on a Mac or PC. Press **Start**, allow MIDI, and the first scene fades in.

![LCRain, with eight colored voices laid out like a mixer](images/lcrain.png)

## It's laid out like a mixer

Every column is a voice: three knobs, a fader, and buttons to bring it in or select it. The Launch Control XL has the same layout, so you can play without looking at the screen.

On the main page the knobs are **Sound**, which sweeps the voice from one pluck to the next, **Chance**, which makes it busier or sparser, and **Change**, which goes from a loop that repeats exactly to a melody that never comes back. Above each column a ring of steps shows the voice's rhythm and lights up as each note plays, so you can watch the patterns drift in and out of phase.

## What it sounds like

Each voice blends five pluck sounds, and one knob sweeps through them:

| | |
|---|---|
| **String** | A plucked string: guitar, harp, koto |
| **Tine** | Struck resonances: kalimba, music box, electric piano |
| **Glass** | Bell-like FM: glass, bells, mallets |
| **Analog** | Saws and a square through a filter that snaps shut |
| **Broken** | A crushed, detuned string that drops out and smears into noise |

Any voice can be a **drone** instead, holding its note under the plucks with LCDrone's five sounds. Behind them all are **sympathetic strings** tuned to the scale that ring along with whatever plays, a **ping-pong delay** in time with the tempo, and LCDrone's reverb, glitch effects and Wear.

It comes with 16 scenes in two sets. **Starter** begins with a single music box, adds a second voice, then brings in the rest, and goes on through a kalimba garden, harp over drones, a Berlin-school sequence and glass rain to a broken music box. **Experimental** has phasing loops, 7/4, ratchets, triplets, a koto, night drones, melodies that never repeat, and total collapse.

## How a voice decides what to play

- **When.** A Euclidean rhythm spreads a number of hits as evenly as it can over a number of steps, at any rate from a whole bar to 1/32, with triplets and a free mode. Chance thins it, Ratchet turns hits into quick rolls, and Swing and Drift loosen it.
- **What.** Notes come from the scene's scale, within the voice's range, walked up, down, up and down, at random, wandering, or only on chord tones. Change slowly rewrites the loop.
- **Harmony.** Each scene has a chord progression of up to eight chords. The voices lean toward the chord's notes and can carry their melodies along with it.
- **Seeds.** Every random choice comes from a seed saved with the scene, so a scene starts and drifts the same way every time you play it.

Play a key on any MIDI keyboard and every voice moves to a new root. Play a chord and every voice picks its notes from that chord instead, until you play one key again. The keyboard never plays notes itself.

## What you can do with it

- **Perform.** Sixteen pads to hold or latch: Fill, Strum, Half time, Double time, Drop, Hold, Cascade and Octave up change what the voices play, and Stutter, Reverse, Freeze, Tape stop, Filter dive, Echo throw, Wash and Crush work on the sound.
- **Loop a knob move.** Hold Record, move a knob or fader, let go. The movement repeats.
- **Mutate.** One button nudges the sound and the patterns somewhere new: new seeds, a hit more or less, and with bigger changes new step counts, rates or chords. Undo it if you don't like where it went.
- **Morph.** Glide from one scene to another over anything from 10 seconds to 10 minutes. Settings that can't glide, like a scale or a step count, change note by note, so the old ones thin out as the new ones come in.
- **Take a journey.** Set how long each scene holds and how slowly the next one arrives, and let LCRain play through a whole set. Each change can wait for the bar line, so it never lands mid-phrase.

![The Scenes window, with morph and hold times for each scene](images/scenes.png)

## Get it into your DAW

Press **Record** and play for as long as you like. When you stop you'll get a 24-bit WAV, and a **MIDI file of the notes**, with each voice on its own track at the session's tempo. Drop it into Ableton or Logic to play the same melodies on any instrument, or edit the best phrase by hand.

Click the layers icon beside Record and you'll also get **each voice as its own WAV**, plus one for the delay and reverb. They all start together, so you can mix them yourself.

LCRain follows MIDI clock too. Pressing play in the other program restarts every pattern on its first beat.

## What you need

- A Mac or Windows computer with **Chrome or Edge**. Safari won't work with MIDI controllers.
- A **Launch Control XL mk3 or mk2**. If you have both, use them together, each on a different page.
- Any **MIDI keyboard**, if you want to set the root and chords from one.

No controller? The mouse and your computer keyboard can do everything, just with less fun.

Close Ableton Live and Novation Components before you start if the Launch Control isn't found. They can hold on to it.

## Learning it

Click the **?** at the top of the page. The guide has a clickable Launch Control: pick any knob or button to see what it does. If yours is plugged in, touch a control on it and the guide shows you that one. The guide also has short live demos: press one and hear Chance go from 10% to 90%, or Change turn a locked loop into a wandering melody.

![The guide, with a clickable diagram of the controller](images/guide.png)

## Keep your sounds

Everything you make is saved in your browser as you go. To keep it safe, or to use it on another computer, open **Settings** and choose a **library folder**, such as one in iCloud Drive or Dropbox. Every set is then saved there for you.

Your sounds and recordings stay on your own computer. LCRain doesn't upload them anywhere.

## Use it like an app

Open **Settings** and choose **Install as an app**. LCRain gets its own icon and window, and after that first visit it works without an internet connection. New versions arrive by themselves the next time you're online.

## Building

The page is built from the files in [src](src). Run `python3 build.py` from that folder to write `index.html`, `manifest.webmanifest` and `sw.js`. Add a file name, as in `python3 build.py lcrain.html`, to also write a single file that opens straight from disk. The sound engine is `src/engine.js`, one AudioWorklet in which each voice writes to its own buffer, so the per-voice recordings keep working.

LCRain is built on [LCDrone](https://github.com/dv8godd/LCDrone) and shares its sets and scenes, morphing, journeys, recorder, library folder, Launch Control support and guide.

---

<sub>LCRain is an independent project and isn't affiliated with or endorsed by Novation or Focusrite.</sub>
