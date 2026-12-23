// Web Audio API synthesized typing sounds — single shared AudioContext, zero audio files.

let audioCtx = null;
let noiseBuffer = null;
let resumePromise = null;
let lastErrorSoundAt = 0;

const ERROR_THROTTLE_MS = 80;
const ERROR_REPEAT_THROTTLE_MS = 250;
const VOICE_PROFILES = new Set(['voice-prompt', 'voice-feedback']);

function getNowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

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
  if (ctx.state === 'suspended' && typeof ctx.resume === 'function' && !resumePromise) {
    try {
      const result = ctx.resume();
      if (result && typeof result.then === 'function') {
        resumePromise = result
          .catch(() => {})
          .finally(() => {
            resumePromise = null;
          });
      }
    } catch {
      resumePromise = null;
    }
  }
  return ctx;
}

function runWhenReady(ctx, renderFn) {
  if (!ctx) return;

  const invoke = () => {
    try {
      if (ctx.state === 'running') {
        renderFn(ctx, ctx.currentTime);
      }
    } catch {
      // Ignore blocked or unsupported audio errors so typing is never interrupted
    }
  };

  if (ctx.state === 'running') {
    invoke();
    return;
  }

  if (ctx.state === 'suspended') {
    unlockAudio();
    if (resumePromise) {
      resumePromise.then(invoke);
    }
  }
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

function renderErrorBuzz(ctx, now) {
  // Short, crisp ~85ms dual-tone buzz clearly distinct from key clicks
  const duration = 0.085;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(820, now);
  filter.Q.setValueAtTime(1.4, now);

  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.linearRampToValueAtTime(1, now + 0.004);
  envelope.gain.exponentialRampToValueAtTime(0.45, now + 0.058);
  envelope.gain.linearRampToValueAtTime(0, now + duration);

  filter.connect(envelope);
  envelope.connect(ctx.destination);

  const primary = ctx.createOscillator();
  primary.type = 'sawtooth';
  primary.frequency.setValueAtTime(175, now);
  primary.frequency.exponentialRampToValueAtTime(130, now + duration);

  const pGain = ctx.createGain();
  pGain.gain.setValueAtTime(0.055, now);
  primary.connect(pGain);
  pGain.connect(filter);

  const secondary = ctx.createOscillator();
  secondary.type = 'square';
  secondary.frequency.setValueAtTime(124, now);
  secondary.frequency.exponentialRampToValueAtTime(95, now + duration);

  const sGain = ctx.createGain();
  sGain.gain.setValueAtTime(0.032, now);
  secondary.connect(sGain);
  sGain.connect(filter);

  primary.start(now);
  secondary.start(now);
  primary.stop(now + duration + 0.003);
  secondary.stop(now + duration + 0.003);
}

export function playErrorSound(profile, { repeat = false } = {}) {
  if (profile === 'mute') return false;

  const ctx = unlockAudio();
  if (!ctx) return false;

  const nowMs = getNowMs();
  const minInterval = repeat ? ERROR_REPEAT_THROTTLE_MS : ERROR_THROTTLE_MS;
  if (lastErrorSoundAt > 0 && nowMs - lastErrorSoundAt < minInterval) {
    return false;
  }
  lastErrorSoundAt = nowMs;

  runWhenReady(ctx, renderErrorBuzz);
  return true;
}

export function playKeySound(profile, { isError = false, repeat = false } = {}) {
  if (isError) {
    return playErrorSound(profile, { repeat });
  }
  if (profile === 'mute' || VOICE_PROFILES.has(profile)) {
    return false;
  }

  const ctx = unlockAudio();
  if (!ctx) return false;

  runWhenReady(ctx, (readyCtx, now) => {
    if (profile === 'membrane') {
      playMembrane(readyCtx, now);
    } else if (profile === 'typewriter') {
      playTypewriter(readyCtx, now);
    } else {
      playMech(readyCtx, now);
    }
  });
  return true;
}
