let audioCtx = null;
let customAudioSource = null;
let trackAudio = null;

export function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function stopCustomAudio() {
  if (customAudioSource) {
    try { customAudioSource.stop(); } catch {}
    customAudioSource = null;
  }
}

export function setCustomAudioSource(src) {
  customAudioSource = src;
}

export function stopTrackAudio() {
  if (trackAudio) {
    trackAudio.pause();
    trackAudio.currentTime = 0;
    trackAudio = null;
  }
}

export function playTrackAudio(url) {
  stopTrackAudio();
  trackAudio = new Audio(url);
  trackAudio.volume = 0.85;
  trackAudio.play().catch(() => {});
  return trackAudio;
}

export function playBeatSound(isKick, freq, hasExternalAudio) {
  if (hasExternalAudio) return;
  const ctx = getAudio(), now = ctx.currentTime;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = isKick ? 'sine' : 'triangle';
  osc.frequency.setValueAtTime(isKick ? 130 : freq, now);
  if (isKick) osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
  gain.gain.setValueAtTime(isKick ? 0.18 : 0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (isKick ? 0.14 : 0.2));
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.21);
}

// 世界計畫 (Project SEKAI) 風格分層打擊音效
export function playHitSfx(type, judge) {
  const ctx = getAudio(), now = ctx.currentTime;

  if (type === 'flick') {
    // 1. Flick 上滑鍵：「唰——叮！」(高頻滑音 + 亮片感)
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(judge === 'PERFECT' ? 1050 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(judge === 'PERFECT' ? 1980 : 1560, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.15);

    const bufSize = Math.floor(ctx.sampleRate * 0.07);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const noise = ctx.createBufferSource(); noise.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 3200;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.11, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    noise.connect(filter); filter.connect(nGain); nGain.connect(ctx.destination);
    noise.start(now);
    return;
  }

  // 2. Tap / Hold：清脆敲擊感 (基頻 + 高頻泛音 + 極短點擊聲)
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  const base = judge === 'PERFECT' ? 980 : (judge === 'GREAT' ? 780 : (judge === 'NICE' ? 580 : 320));
  osc.type = 'sine';
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.exponentialRampToValueAtTime(base * 0.65, now + 0.055);
  gain.gain.setValueAtTime(judge === 'PERFECT' ? 0.19 : 0.13, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.07);

  // PERFECT 額外疊加一層高頻水晶叮聲
  if (judge === 'PERFECT') {
    const chime = ctx.createOscillator(), cGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(1960, now);
    chime.frequency.exponentialRampToValueAtTime(2400, now + 0.04);
    cGain.gain.setValueAtTime(0.07, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    chime.connect(cGain); cGain.connect(ctx.destination);
    chime.start(now); chime.stop(now + 0.07);
  }

  // 極短打擊「喀」聲（Transient Click），提升手感扎實度
  const clickBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.012), ctx.sampleRate);
  const cData = clickBuf.getChannelData(0);
  for (let i = 0; i < cData.length; i++) cData[i] = (Math.random() * 2 - 1) * (1 - i / cData.length);
  const click = ctx.createBufferSource(); click.buffer = clickBuf;
  const cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 2600;
  const cg = ctx.createGain(); cg.gain.setValueAtTime(0.14, now);
  click.connect(cf); cf.connect(cg); cg.connect(ctx.destination);
  click.start(now);
}