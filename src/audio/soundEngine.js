/**
 * Lightweight Web Audio API sound engine for EMBER BOBBIN.
 * Generates background forge music, winding/stitching, completion, and failure sounds
 * without external audio assets.
 */
export function createSoundEngine() {
  let ctx = null;
  let musicStarted = false;
  let musicGain = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function startMusic() {
    const audio = ensureContext();
    if (!audio || musicStarted) return;
    musicStarted = true;

    musicGain = audio.createGain();
    musicGain.gain.value = 0.045;
    musicGain.connect(audio.destination);

    // Warm low forge drone (two detuned oscillators through a lowpass filter)
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.connect(musicGain);

    const osc1 = audio.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55; // A1
    osc1.connect(filter);
    osc1.start();

    const osc2 = audio.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.41; // E2
    osc2.connect(filter);
    osc2.start();

    // Subtle LFO on filter cutoff for breathing forge ambience
    const lfo = audio.createOscillator();
    const lfoGain = audio.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  }

  function playTone(freq, duration, type = 'triangle', volume = 0.14, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playWinding() {
    playTone(520, 0.09, 'triangle', 0.12, 0);
    playTone(680, 0.11, 'sine', 0.1, 0.04);
  }

  function playCompletion() {
    playTone(440, 0.16, 'triangle', 0.15, 0);
    playTone(554.37, 0.16, 'triangle', 0.15, 0.1);
    playTone(659.25, 0.22, 'triangle', 0.16, 0.2);
    playTone(880, 0.35, 'sine', 0.18, 0.3);
  }

  function playFailure() {
    playTone(220, 0.2, 'sawtooth', 0.12, 0);
    playTone(164.81, 0.24, 'sawtooth', 0.12, 0.14);
    playTone(110, 0.36, 'triangle', 0.14, 0.28);
  }

  return {
    startMusic,
    playWinding,
    playCompletion,
    playFailure,
  };
}
