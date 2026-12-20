# LCDrone

**An eight-voice drone synth you play from a Novation Launch Control XL.**

Build slow, beating tones, thick analog walls, broken loops and long pieces that evolve by themselves. It runs in your browser, so there's nothing to install before you try it.

### [▶ Open LCDrone](https://dv8godd.github.io/LCDrone/)

Use Chrome or Edge on a Mac or PC. Press **Start**, allow MIDI, and the first scene fades in.

![LCDrone, with eight colored voices laid out like a mixer](images/lcdrone.png)

## It's laid out like a mixer

Every column is a voice: three knobs, a fader, and buttons to bring it in or select it. The Launch Control XL has the same layout, so you can play without looking at the screen. The knob lights follow the sound, and on the mk3 the little display shows the name and value of whatever you turn.

Play a key on any MIDI keyboard and the whole drone glides to a new root. Hold one voice's button while you play to retune just that voice.

## What it sounds like

Each voice blends five sounds, and one knob sweeps through them:

| | |
|---|---|
| **Pure** | Organ-like harmonics that drift in and out |
| **Warm** | Three fat analog-style oscillators |
| **Lush** | Six detuned oscillators, spread wide |
| **Dark** | Low, metallic, resonant |
| **Broken** | An unstable oscillator that cuts out and falls into noise |

There's also a filter, drive, wave folding, FM and ring modulation between voices. Tuning goes from standard to just intonation, for chords that lock into place and stop beating.

It comes with 16 scenes, from still and beautiful to completely wrecked. **Some are harsh, so turn your speakers down the first time through.**

## What you can do with it

- **Turn a drone into a pattern.** Steps can pulse the volume, change the pitch or change the sound. Give each voice its own step length and they drift in and out of phase.
- **Break it.** Stutters, reversed slices, tape stops, crushed audio, and a Wear knob that ages the whole mix like a dying cassette. You can keep some voices steady while others fall apart.
- **Loop a knob move.** Hold Record, move a knob or fader, let go. The movement repeats. Stack several of different lengths for modulation that takes ages to come back around.
- **Mutate.** One button nudges the sound somewhere new. Hold it longer for a bigger jump, and undo it if you don't like where it went.
- **Morph.** Glide from one scene to another over anything from 10 seconds to 10 minutes.
- **Take a journey.** Set how long each scene holds and how slowly the next one arrives, and let LCDrone play through a whole set while you ride the knobs.

![The Scenes window, with hold and morph times for each scene](images/scenes.png)

## Get it into your DAW

Press **Record** and play for as long as you like. You'll get a 24-bit WAV when you stop.

Click the layers icon beside Record and you'll also get **each voice as its own file**, plus one for the delay and reverb. They all start together, so you can drop them into Ableton, Logic or anything else and mix from there.

LCDrone can also follow MIDI clock, so patterns and glitches stay in time with your session.

## What you need

- A Mac or Windows computer with **Chrome or Edge**. Firefox may work too, but it's untested. Safari won't work with MIDI controllers.
- A **Launch Control XL mk3 or mk2**. If you have both, use them together, each on a different page.
- Any **MIDI keyboard**, if you want to play notes from one.

No controller? The mouse and your computer keyboard can do everything, just with less fun.

Close Ableton Live and Novation Components before you start if the Launch Control isn't found. They can hold on to it.

## Learning it

Click the **?** at the top of the page. The guide has a clickable Launch Control: pick any knob or button to see what it does. If yours is plugged in, touch a control on it and the guide shows you that one.

![The guide, with a clickable diagram of the controller](images/guide.png)

## Keep your sounds

Everything you make is saved in your browser as you go. To keep it safe, or to use it on another computer, open **Settings** and choose a **library folder**, such as one in iCloud Drive or Dropbox. Every set is then saved there for you.

Your sounds and recordings stay on your own computer. LCDrone doesn't upload them anywhere.

## Use it like an app

Open **Settings** and choose **Install as an app**. LCDrone gets its own icon and window, and after that first visit it works without an internet connection. New versions arrive by themselves the next time you're online.

---

<sub>LCDrone is an independent project and isn't affiliated with or endorsed by Novation or Focusrite. If you want to look inside, the code is in the [src](src) folder.</sub>
