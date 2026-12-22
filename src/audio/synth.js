// Web Audio API synthesized typing sounds — single shared AudioContext, zero audio files.

let audioCtx = null;
let noiseBuffer = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playMech(ctx, now) {
  // Sharp filtered noise click
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1900, now);
  filter.Q.setValueAtTime(1.8, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, now);
  nGain.gain.linearRampToValueAtTime(0.09, now + 0.002);
  nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.026);

  // High crisp tick
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(2400, now);
  osc.frequency.exponentialRampToValueAtTime(820, now + 0.018);

  const oGain = ctx.createGain();
  oGain.gain.setValueAtTime(0.001, now);
  oGain.gain.linearRampToValueAtTime(0.055, now + 0.0015);
  oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.025);
}

function playMembrane(ctx, now) {
  // Soft, low, rounded tap
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(185, now);
  osc.frequency.exponentialRampToValueAtTime(78, now + 0.036);

  const oGain = ctx.createGain();
  oGain.gain.setValueAtTime(0.001, now);
  oGain.gain.linearRampToValueAtTime(0.09, now + 0.006);
  oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.044);

  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.048);

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, now);
  nGain.gain.linearRampToValueAtTime(0.035, now + 0.004);
  nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.034);
}

function playTypewriter(ctx, now) {
  // Bright snap
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(2800, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, now);
  nGain.gain.linearRampToValueAtTime(0.095, now + 0.0015);
  nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.02);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.024);

  // Brief metallic ping
  const ping = ctx.createOscillator();
  ping.type = 'sine';
  ping.frequency.setValueAtTime(1950, now);
  ping.frequency.exponentialRampToValueAtTime(1650, now + 0.055);

  const pGain = ctx.createGain();
  pGain.gain.setValueAtTime(0.001, now);
  pGain.gain.linearRampToValueAtTime(0.038, now + 0.002);
  pGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);

  ping.connect(pGain);
  pGain.connect(ctx.destination);
  ping.start(now);
  ping.stop(now + 0.064);
}

export function playErrorBuzz() {
  const ctx = unlockAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(78, now + 0.065);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(380, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.076);
}

export function playKeySound(profile, { isError = false } = {}) {
  if (
    profile === 'mute' ||
    profile === 'voice-prompt' ||
    profile === 'voice-feedback'
  ) {
    return;
  }

  if (isError) {
    playErrorBuzz();
    return;
  }

  const ctx = unlockAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (profile === 'membrane') {
    playMembrane(ctx, now);
  } else if (profile === 'typewriter') {
    playTypewriter(ctx, now);
  } else {
    playMech(ctx, now);
  }
}
