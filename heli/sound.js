// Helicopter engine sound, synthesised with Web Audio (no sound files).
// Rotor: filtered noise, its loudness beaten by a sawtooth at the blade-pass rate ("wop wop").
// Engine: turbine = quiet high whine; piston (radial / boxer) = rough low pulse train with a chug.
// Low hum underneath. Each helicopter brings its own profile (helis.js). Sound starts after a click or key press.
export function makeSound() {
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  let ac = null, nodes = null, on = store('nebelcheck:ton') !== '0';
  let prof = { blade: [8.5, 11.5], band: [140, 260], slap: .32, hum: [52, 62, .12], whine: [2000, 2500, .012] };
  function build() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2500; tone.connect(master);   // muffled in the cockpit / far away
    // noise source (brownish)
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = .97 * b + .03 * (Math.random() * 2 - 1); d[i] = b * 6 + (Math.random() * 2 - 1) * .15; }
    const noise = ac.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 160; nf.Q.value = .7;
    const slap = ac.createGain(); slap.gain.value = .35;
    noise.connect(nf); nf.connect(slap); slap.connect(tone);
    // blade pass: falling sawtooth on the noise gain = thump, then decay
    const lfo = ac.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 9;
    const depth = ac.createGain(); depth.gain.value = -.32; lfo.connect(depth); depth.connect(slap.gain);
    // low hum
    const hum = ac.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 55;
    const humF = ac.createBiquadFilter(); humF.type = 'lowpass'; humF.frequency.value = 180;
    const humG = ac.createGain(); humG.gain.value = .12; hum.connect(humF); humF.connect(humG); humG.connect(tone);
    // turbine whine
    const whine = ac.createOscillator(); whine.type = 'triangle'; whine.frequency.value = 2100;
    const whineG = ac.createGain(); whineG.gain.value = 0; whine.connect(whineG); whineG.connect(tone);
    // piston engine: two detuned square waves at the firing rate, low-passed, with a slow uneven chug
    const p1 = ac.createOscillator(), p2 = ac.createOscillator(); p1.type = p2.type = 'square'; p1.frequency.value = 100; p2.frequency.value = 101.3;
    const pF = ac.createBiquadFilter(); pF.type = 'lowpass'; pF.frequency.value = 420; pF.Q.value = 2;
    const pG = ac.createGain(); pG.gain.value = 0; p1.connect(pF); p2.connect(pF); pF.connect(pG); pG.connect(tone);
    const chug = ac.createOscillator(); chug.type = 'triangle'; chug.frequency.value = 11;
    const chugD = ac.createGain(); chugD.gain.value = 0; chug.connect(chugD); chugD.connect(pG.gain);
    noise.start(); lfo.start(); hum.start(); whine.start(); p1.start(); p2.start(); chug.start();
    nodes = { master, tone, lfo, depth, nf, hum, humG, whine, whineG, p1, p2, pG, chug, chugD };
    applyProfile();
  }
  function applyProfile() {
    if (!nodes) return; const t = ac.currentTime, p = prof;
    nodes.depth.gain.setTargetAtTime(-p.slap, t, .1);
    nodes.humG.gain.setTargetAtTime(p.hum ? p.hum[2] : 0, t, .1);
    nodes.whineG.gain.setTargetAtTime(p.whine ? p.whine[2] : 0, t, .1);
    nodes.pG.gain.setTargetAtTime(p.piston ? p.piston[2] : 0, t, .1);
    nodes.chugD.gain.setTargetAtTime(p.piston ? p.piston[2] * .45 : 0, t, .1);
  }
  function start() { if (!on) return; if (!ac) build(); if (ac.state === 'suspended') ac.resume(); }
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, start, { capture: true });
  const mix = (r, L) => r[0] + (r[1] - r[0]) * L;
  return {
    get on() { return on; },
    toggle() { on = !on; store('nebelcheck:ton', on ? '1' : '0'); if (on) start(); else if (nodes) nodes.master.gain.setTargetAtTime(0, ac.currentTime, .05); return on; },
    setProfile(p) { prof = p; applyProfile(); },
    // load 0..1 (speed and climb), view: chase | cockpit | top, hidden: page in background
    update(load, view, hidden) {
      if (!nodes || !on) return;
      const t = ac.currentTime, L = Math.max(0, Math.min(1, load)), p = prof;
      nodes.lfo.frequency.setTargetAtTime(mix(p.blade, L), t, .4);
      nodes.nf.frequency.setTargetAtTime(mix(p.band, L), t, .4);
      if (p.hum) nodes.hum.frequency.setTargetAtTime(mix(p.hum, L), t, .5);
      if (p.whine) nodes.whine.frequency.setTargetAtTime(mix(p.whine, L), t, .6);
      if (p.piston) { const f = mix(p.piston, L); nodes.p1.frequency.setTargetAtTime(f, t, .3); nodes.p2.frequency.setTargetAtTime(f * 1.013, t, .3); nodes.chug.frequency.setTargetAtTime(f / 9, t, .3); }
      nodes.tone.frequency.setTargetAtTime(view === 'cockpit' ? 900 : view === 'top' ? 600 : 2500, t, .2);
      const vol = hidden ? 0 : (view === 'top' ? .18 : view === 'cockpit' ? .55 : .42) * (.75 + .35 * L);
      nodes.master.gain.setTargetAtTime(vol, t, .15);
    },
  };
}
