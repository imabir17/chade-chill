# Audio Asset Generation Prompts

The current application uses procedural generation (Web Audio API) for instant functionality. However, to achieve the specific "Dhaka" aesthetic, you may want to replace the `AudioEngine.ts` oscillators with real samples.

Here are the prompts to use with an AI Audio Generator (like ElevenLabs, AudioLDM, or similar):

### 1. Channel 1: "DJ Polash"
**Prompt:** "Distorted, high-tempo Bengali EDM remix, heavy bass kick, Bollywood samples, played through a blown-out loudspeaker from a distance, lo-fi quality, muffled."
**Effect needed:** Low Pass Filter (Cutoff: 600Hz), Bitcrush.

### 2. Channel 2: "Fannush" (Lanterns)
**Prompt:** "Continuous low frequency roaring sound of a gas burner for a hot air balloon or sky lantern, wind rumble, deep whoosh noise."
**Effect needed:** Loopable.

### 3. Channel 3: "DMP Patrol"
**Prompt:** "Dhaka police siren wail, layered with indistinguishable megaphone shouting in Bengali, chaotic city traffic background, doppler effect."
**Effect needed:** Loopable.

### 4. Channel 4: "The Aunty"
**Prompt 1:** "Middle-aged Bengali woman shouting 'O Allah fire fire!' in panic."
**Prompt 2:** "Bengali woman scolding 'Ei chele! Get down from the roof now!'"
**Prompt 3:** "Bengali woman screaming 'Police ashche! (Police is coming)'"
**Note:** These should be dry recordings. The app handles the reverb/distance.

### 5. Channel 5: "Potka" (Firecrackers)
**Prompt (Bang):** "Sharp, loud chocolate bomb explosion, realistic firecracker bang with urban echo."
**Prompt (Fizz):** "Firecracker fuse burning fizzle sound followed by a disappointing pop or dud sound."
