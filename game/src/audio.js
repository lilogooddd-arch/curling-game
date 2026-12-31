// Synthesised rink sounds with WebAudio: stone rumble, granite clack, brush
// swish and a small crowd swell. No audio files, nothing loaded.
let audioCtx = null, rumble = null, rumbleGain = null, muted = false;

export function initAudio() {
  if (audioCtx) { audioCtx.resume(); return; }
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioCtx = null; }
}
export function toggleMute() { muted = !muted; if (rumbleGain) rumbleGain.gain.value = 0; return muted; }

function noiseBuffer(seconds) {
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * seconds, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export function setRumble(level) {
  if (!audioCtx || muted) return;
  if (!rumble) {
    rumble = audioCtx.createBufferSource(); rumble.buffer = noiseBuffer(2); rumble.loop = true;
    const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
    rumbleGain = audioCtx.createGain(); rumbleGain.gain.value = 0;
    rumble.connect(f).connect(rumbleGain).connect(audioCtx.destination); rumble.start();
  }
  rumbleGain.gain.setTargetAtTime(Math.min(0.16, level * 0.16), audioCtx.currentTime, 0.08);
}

export function clack(power) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(1900 + power * 900, t);
  o.frequency.exponentialRampToValueAtTime(620, t + 0.09);
  g.gain.setValueAtTime(0.12 + power * 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + 0.18);
}

export function swish() {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime, src = audioCtx.createBufferSource(); src.buffer = noiseBuffer(0.3);
  const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.07);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  src.connect(f).connect(g).connect(audioCtx.destination); src.start(t);
}

export function chime(good) {
  if (!audioCtx || muted) return;
  const notes = good ? [523, 659, 784] : [392, 330];
  notes.forEach((fq, i) => {
    const t = audioCtx.currentTime + i * 0.13, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = fq;
    g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + 0.55);
  });
}

// Short UI click for menu buttons.
export function click() {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(880, t);
  o.frequency.exponentialRampToValueAtTime(660, t + 0.06);
  g.gain.setValueAtTime(0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + 0.1);
}

// Delivery whoosh as the stone leaves the hack.
export function whoosh() {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime, src = audioCtx.createBufferSource(); src.buffer = noiseBuffer(0.5);
  const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
  f.frequency.setValueAtTime(500, t);
  f.frequency.exponentialRampToValueAtTime(1800, t + 0.28);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.1, t + 0.12);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  src.connect(f).connect(g).connect(audioCtx.destination); src.start(t);
}

// Crowd swell when a team scores (bigger for the human's team).
export function cheer(big) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime, src = audioCtx.createBufferSource(); src.buffer = noiseBuffer(1.6);
  const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.45;
  const g = audioCtx.createGain();
  const peak = big ? 0.16 : 0.07;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
  src.connect(f).connect(g).connect(audioCtx.destination); src.start(t);
}
