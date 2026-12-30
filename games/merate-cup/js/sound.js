// Engine, tyre squeal and crash sounds, made on the fly with Web Audio:
// no sound files, nothing downloaded, nothing sent anywhere.
// Browsers only allow sound after a tap or a key press, so start() is called from those.

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function createSound() {
  let ctx = null;
  let master = null;
  let engine = null;
  let tyres = null;
  let noise = null;
  let gear = 0;
  let muted = localStorage.getItem('merateCup.sound') === 'off';

  function noiseBuffer() {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function build() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    noise = noiseBuffer();

    // Engine: a low buzz (two detuned waves) through a filter that opens with the revs.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const low = ctx.createOscillator();
    low.type = 'sawtooth';
    const high = ctx.createOscillator();
    high.type = 'square';
    const highLevel = ctx.createGain();
    highLevel.gain.value = 0.35;
    low.connect(filter);
    high.connect(highLevel).connect(filter);
    filter.connect(gain).connect(master);
    low.start();
    high.start();
    engine = { low, high, filter, gain };

    // Tyres: hiss tuned high, loud only while the car slides.
    const hiss = ctx.createBufferSource();
    hiss.buffer = noise;
    hiss.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1500;
    band.Q.value = 3;
    const tyreGain = ctx.createGain();
    tyreGain.gain.value = 0;
    hiss.connect(band).connect(tyreGain).connect(master);
    hiss.start();
    tyres = { band, gain: tyreGain };
  }

  const smooth = (param, value) => param.setTargetAtTime(value, ctx.currentTime, 0.06);

  return {
    start() {
      if (!ctx) build();
      if (ctx?.state === 'suspended') ctx.resume();
    },
    pause() {
      if (ctx?.state === 'running') ctx.suspend();
    },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      localStorage.setItem('merateCup.sound', muted ? 'off' : 'on');
      if (master) smooth(master.gain, muted ? 0 : 0.8);
      return muted;
    },

    // Called every frame. speedRatio 0..1, slide 0..1.
    update({ running, speedRatio, gas, slide }) {
      if (!ctx || ctx.state !== 'running') return;
      // Three gears, each covering 40% of the top speed (the last one ends at top speed): the
      // revs climb, then drop back at the gear change. A gear goes down only when the car has
      // clearly slowed (12% below the change point), so a car hovering around a change point
      // in a bend does not keep shifting up and down.
      const GEAR_SPAN = 0.4;
      const ratio = clamp(speedRatio, 0, 1);
      while (gear < 2 && ratio >= (gear + 1) * GEAR_SPAN) gear += 1;
      while (gear > 0 && ratio < gear * GEAR_SPAN - 0.12) gear -= 1;
      const revs = clamp((ratio - gear * GEAR_SPAN) / GEAR_SPAN, 0, 1);
      const pitch = 48 + gear * 14 + revs * 70;
      smooth(engine.low.frequency, pitch);
      smooth(engine.high.frequency, pitch * 2.01);
      smooth(engine.filter.frequency, 380 + revs * 900 + (gas ? 500 : 0));
      smooth(engine.gain.gain, running ? (gas ? 0.16 : 0.09) : 0);
      smooth(tyres.gain.gain, running ? clamp(slide, 0, 1) * 0.35 : 0);
      smooth(tyres.band.frequency, 1200 + ratio * 900);
    },

    // The crowd at the finish: hundreds of short claps over a few seconds, fading out.
    applause(seconds = 6) {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2200;
      filter.Q.value = 0.8;
      filter.connect(master);
      for (let i = 0; i < seconds * 70; i++) {
        const at = now + Math.random() * seconds;
        const fade = 1 - (at - now) / seconds;
        const clap = ctx.createBufferSource();
        clap.buffer = noise;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25 * fade * (0.4 + Math.random() * 0.6), at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
        clap.connect(gain).connect(filter);
        clap.start(at, Math.random() * 1.2, 0.06);
      }
    },

    // Sleigh bells and a little tune for a new record.
    jingle() {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const notes = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659];   // the opening of a well-known carol
      notes.forEach((frequency, i) => {
        if (!frequency) return;
        const at = now + 0.3 + i * 0.17;
        for (const [ratio, level] of [[1, 0.18], [2.76, 0.05]]) {   // a bell: the note and a bright overtone
          const bell = ctx.createOscillator();
          bell.type = 'sine';
          bell.frequency.value = frequency * ratio;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(level, at);
          gain.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
          bell.connect(gain).connect(master);
          bell.start(at);
          bell.stop(at + 0.55);
        }
      });
    },

    // A one-off knock: a wall (power 0..1) or a pothole (small power).
    hit(power, crunch = true) {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const level = clamp(power, 0.15, 1);
      const thump = ctx.createOscillator();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(110, now);
      thump.frequency.exponentialRampToValueAtTime(40, now + 0.25);
      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(0.7 * level, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      thump.connect(thumpGain).connect(master);
      thump.start(now);
      thump.stop(now + 0.32);
      if (!crunch) return;
      const scrape = ctx.createBufferSource();
      scrape.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5 * level, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      scrape.connect(filter).connect(gain).connect(master);
      scrape.start(now);
      scrape.stop(now + 0.5);
    },
  };
}
