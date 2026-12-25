import { FIREBASE_URL, GAME_URLS, LANE_KEYS, LANE_LABELS, MAX_PLAYERS, NOTE_SKINS, THEME_SKINS, SONGS } from './config.js?v=2';
import { getAudio, stopCustomAudio, setCustomAudioSource, stopTrackAudio, playTrackAudio, playBeatSound, playHitSfx } from './audio.js?v=2';

const manifestData = { name: "霓虹節拍 SEKAI V6", short_name: "SEKAI V6", start_url: ".", display: "standalone", background_color: "#060913", theme_color: "#00ffff" };
document.getElementById('pwaManifest').setAttribute('href', URL.createObjectURL(new Blob([JSON.stringify(manifestData)], { type: 'application/json' })));

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'shopTab') renderShop();
  });
});

const params = new URLSearchParams(window.location.search);
const cloudUser = (params.get('user') || localStorage.getItem('hub_user') || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
const myDisplayName = cloudUser || ('玩家' + Math.floor(100 + Math.random() * 900));
let myCloudXp = Number(localStorage.getItem('rhythm_local_xp') || 150);
if (cloudUser) {
  localStorage.setItem('hub_user', cloudUser);
  document.getElementById('cloudBadge').textContent = `☁ 雲端帳號：${cloudUser}`;
  fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/xp.json`).then(r => r.json()).then(x => {
    if (typeof x === 'number') { myCloudXp = x; document.getElementById('shopXpTxt').textContent = myCloudXp; }
  }).catch(() => {});
} else {
  document.getElementById('cloudBadge').textContent = `訪客：${myDisplayName}（本機 XP 可用於商店）`;
}

let ownedNotes = JSON.parse(localStorage.getItem('rhythm_owned_notes') || '["bar"]');
let ownedThemes = JSON.parse(localStorage.getItem('rhythm_owned_themes') || '["cyber"]');
let activeNoteSkin = localStorage.getItem('rhythm_note_skin') || 'bar';
let activeThemeSkin = localStorage.getItem('rhythm_theme_skin') || 'cyber';

function renderShop() {
  document.getElementById('shopXpTxt').textContent = myCloudXp;
  document.getElementById('shopNotesGrid').innerHTML = NOTE_SKINS.map(s => {
    const owned = ownedNotes.includes(s.id), eq = activeNoteSkin === s.id;
    return `<div class="shop-card ${eq ? 'equipped' : ''}">
      <b>${s.name}</b><span style="color:#ffeb3b;">${owned ? '已擁有' : `${s.cost} XP`}</span>
      <button class="${eq ? 'eq' : (owned ? 'owned' : '')}" onclick="window.__buyNote('${s.id}',${s.cost})">${eq ? '使用中' : (owned ? '裝備' : '兌換')}</button>
    </div>`;
  }).join('');
  document.getElementById('shopThemesGrid').innerHTML = THEME_SKINS.map(s => {
    const owned = ownedThemes.includes(s.id), eq = activeThemeSkin === s.id;
    return `<div class="shop-card ${eq ? 'equipped' : ''}">
      <b style="color:${s.col};">${s.name}</b><span style="color:#ffeb3b;">${owned ? '已擁有' : `${s.cost} XP`}</span>
      <button class="${eq ? 'eq' : (owned ? 'owned' : '')}" onclick="window.__buyTheme('${s.id}',${s.cost})">${eq ? '使用中' : (owned ? '裝備' : '兌換')}</button>
    </div>`;
  }).join('');
}

window.__buyNote = (id, cost) => {
  if (ownedNotes.includes(id)) { activeNoteSkin = id; localStorage.setItem('rhythm_note_skin', id); renderShop(); return; }
  if (myCloudXp < cost) return;
  myCloudXp -= cost; ownedNotes.push(id); activeNoteSkin = id;
  localStorage.setItem('rhythm_owned_notes', JSON.stringify(ownedNotes));
  localStorage.setItem('rhythm_note_skin', id);
  localStorage.setItem('rhythm_local_xp', myCloudXp);
  if (cloudUser) fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/xp.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(myCloudXp) }).catch(() => {});
  renderShop();
};

window.__buyTheme = (id, cost) => {
  if (ownedThemes.includes(id)) { activeThemeSkin = id; localStorage.setItem('rhythm_theme_skin', id); renderShop(); return; }
  if (myCloudXp < cost) return;
  myCloudXp -= cost; ownedThemes.push(id); activeThemeSkin = id;
  localStorage.setItem('rhythm_owned_themes', JSON.stringify(ownedThemes));
  localStorage.setItem('rhythm_theme_skin', id);
  localStorage.setItem('rhythm_local_xp', myCloudXp);
  if (cloudUser) fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/xp.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(myCloudXp) }).catch(() => {});
  renderShop();
};

let modHp = false, modSudden = false, modHidden = false;
function bindMod(id, getter, setter) {
  const el = document.getElementById(id);
  el.addEventListener('click', () => { const nv = !getter(); setter(nv); el.classList.toggle('active', nv); });
}
bindMod('modHp', () => modHp, v => modHp = v);
bindMod('modSudden', () => modSudden, v => modSudden = v);
bindMod('modHidden', () => modHidden, v => modHidden = v);

let noteSpeed = Number(localStorage.getItem('rhythm_speed') || 1.0);
let judgeOffsetMs = Number(localStorage.getItem('rhythm_offset') || 0);
const speedSlider = document.getElementById('speedSlider'), offsetSlider = document.getElementById('offsetSlider');
speedSlider.value = noteSpeed; offsetSlider.value = judgeOffsetMs;
document.getElementById('speedVal').textContent = `${noteSpeed.toFixed(1)}×`;
document.getElementById('offsetVal').textContent = `${judgeOffsetMs}ms`;
speedSlider.addEventListener('input', () => { noteSpeed = Number(speedSlider.value); document.getElementById('speedVal').textContent = `${noteSpeed.toFixed(1)}×`; localStorage.setItem('rhythm_speed', noteSpeed); });
offsetSlider.addEventListener('input', () => { judgeOffsetMs = Number(offsetSlider.value); document.getElementById('offsetVal').textContent = `${judgeOffsetMs}ms`; localStorage.setItem('rhythm_offset', judgeOffsetMs); });

let selectedSong = SONGS[0];
let customAudioBuffer = null;

function upsertCustomSong(meta) {
  if (!meta || !meta.id || !meta.isCustom) return null;
  let s = SONGS.find(x => x.id === meta.id);
  if (!s) {
    s = { id: meta.id, title: meta.title || 'Custom', diff: 'CUSTOM', diffCls: 'custom', bpm: meta.bpm || 128, duration: meta.duration || 50, pattern: 'custom', notes: [261.6, 329.6, 392.0, 493.9], isCustom: true, customChart: meta.customChart || [] };
    SONGS.push(s);
    renderSongList();
  } else if (meta.customChart && meta.customChart.length > 0 && (!s.customChart || s.customChart.length === 0)) {
    s.customChart = meta.customChart;
  }
  return s;
}

function getSongTitleById(id) {
  const s = SONGS.find(x => x.id === id);
  return s ? `${s.title} (${s.diff})` : id;
}

function renderSongList() {
  document.getElementById('songList').innerHTML = SONGS.map(s => `
    <div class="song-card ${s.id === selectedSong.id ? 'active' : ''}" data-id="${s.id}">
      <div>
        <div class="song-title">${s.title}${s.audio ? ' 🎵' : ''}</div>
        <div class="song-meta">BPM ${s.bpm} · 約 ${Math.round(s.duration)} 秒</div>
      </div>
      <span class="diff-badge ${s.diffCls}">${s.diff}</span>
    </div>
  `).join('');
  document.querySelectorAll('.song-card').forEach(el => {
    el.addEventListener('click', () => {
      selectedSong = SONGS.find(x => x.id === el.dataset.id);
      renderSongList();
      loadHubLeaderboard(selectedSong);
      if (activeRoom) {
        const meta = selectedSong.isCustom ? { id: selectedSong.id, title: selectedSong.title, bpm: selectedSong.bpm, duration: selectedSong.duration, isCustom: true, customChart: selectedSong.customChart } : null;
        if (playersState[myPlayerId]) {
          playersState[myPlayerId].pickedSongId = selectedSong.id;
          playersState[myPlayerId].pickedSongMeta = meta;
          playersState[myPlayerId].ready = false;
          syncReadyBtn();
        }
        sendToAll({ type: 'pick', id: myPlayerId, songId: selectedSong.id, songMeta: meta, ready: false });
        renderRoomPlayers();
      }
    });
  });
  document.getElementById('hrSongName').textContent = selectedSong.title;
}
renderSongList();

document.getElementById('audioFileInput').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  const st = document.getElementById('customSongStatus'); st.textContent = '解析音檔中...';
  try {
    const decoded = await getAudio().decodeAudioData(await file.arrayBuffer());
    customAudioBuffer = decoded;
    const data = decoded.getChannelData(0), sr = decoded.sampleRate;
    const win = Math.floor(sr * 0.04);
    const energies = [];
    for (let i = 0; i < data.length - win; i += win) {
      let sum = 0;
      for (let j = 0; j < win; j += 4) { const v = data[i + j]; sum += v * v; }
      energies.push(Math.sqrt(sum / (win / 4)));
    }
    const avgEnergy = energies.reduce((a, b) => a + b, 0) / (energies.length || 1);
    const density = document.getElementById('autoDensitySel')?.value || 'normal';
    const mult = density === 'easy' ? 1.28 : (density === 'hard' ? 0.92 : 1.08);
    const minGap = density === 'easy' ? 0.34 : (density === 'hard' ? 0.17 : 0.23);
    const threshold = Math.max(0.03, avgEnergy * mult);

    const customChart = [];
    let lastT = 1.2, lastLane = -1;
    for (let i = 1; i < energies.length - 1; i++) {
      const t = (i * win) / sr;
      if (t < 1.2 || t > decoded.duration - 1.8) continue;
      const eCur = energies[i];
      const isLocalPeak = eCur >= energies[i - 1] && eCur >= energies[i + 1];
      if (eCur > threshold && isLocalPeak && (t - lastT >= minGap)) {
        let lane = (customChart.length + Math.floor(eCur * 17)) % 4;
        if (lane === lastLane) lane = (lane + 1) % 4;
        lastLane = lane;
        const isStrong = eCur > avgEnergy * (mult + 0.35);
        const type = (isStrong && customChart.length % 3 === 0) ? 'flick' : 'tap';
        customChart.push({ time: Number(t.toFixed(3)), lane, type, dur: 0 });
        if (density === 'hard' && isStrong && customChart.length % 5 === 0) {
          customChart.push({ time: Number(t.toFixed(3)), lane: (lane + 2) % 4, type: 'tap', dur: 0 });
        }
        lastT = t;
      }
    }
    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 18);
    const songObj = { id: 'custom_' + Date.now(), title: cleanName, diff: 'CUSTOM', diffCls: 'custom', bpm: 128, duration: decoded.duration, pattern: 'custom', notes: [261.6, 329.6, 392.0, 493.9], isCustom: true, customChart };
    const idx = SONGS.findIndex(s => s.isCustom);
    if (idx >= 0) SONGS[idx] = songObj; else SONGS.push(songObj);
    selectedSong = songObj;
    st.textContent = `✅ 已匯入：${cleanName}（${customChart.length} 顆 / ${density}）`;
    renderSongList();
    if (activeRoom) {
      const meta = { id: songObj.id, title: songObj.title, bpm: songObj.bpm, duration: songObj.duration, isCustom: true, customChart: songObj.customChart };
      if (playersState[myPlayerId]) {
        playersState[myPlayerId].pickedSongId = songObj.id;
        playersState[myPlayerId].pickedSongMeta = meta;
        playersState[myPlayerId].ready = false;
        syncReadyBtn();
      }
      sendToAll({ type: 'pick', id: myPlayerId, songId: songObj.id, songMeta: meta, ready: false });
      renderRoomPlayers();
    }
  } catch { st.textContent = '⚠ 音檔解析失敗'; }
});

document.getElementById('copyChartBtn').addEventListener('click', () => {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify({ t: selectedSong.title, b: selectedSong.bpm, d: selectedSong.duration, c: selectedSong.customChart || generateChart(selectedSong).map(n => ({ time: Number(n.time.toFixed(2)), lane: n.lane, type: n.type, dur: n.dur })) }))));
  document.getElementById('shareCodeInput').value = code;
  navigator.clipboard?.writeText(code).catch(() => {});
  document.getElementById('customSongStatus').textContent = '📋 已複製譜面分享碼！';
});

document.getElementById('importChartBtn').addEventListener('click', () => {
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('shareCodeInput').value.trim()))));
    const songObj = { id: 'share_' + Date.now(), title: (obj.t || 'Shared').slice(0, 18), diff: 'CUSTOM', diffCls: 'custom', bpm: obj.b || 120, duration: obj.d || 50, pattern: 'custom', notes: [261.6, 329.6, 392.0, 493.9], isCustom: true, customChart: obj.c || [] };
    SONGS.push(songObj); selectedSong = songObj;
    document.getElementById('customSongStatus').textContent = `✅ 已匯入分享譜面：${songObj.title}`;
    renderSongList();
  } catch { document.getElementById('customSongStatus').textContent = '⚠ 分享碼格式錯誤'; }
});

async function loadHubLeaderboard(song) {
  const box = document.getElementById('hrRows');
  if (song.isCustom) { box.innerHTML = '自訂/分享曲目不計入雲端總榜'; return; }
  try {
    const all = await (await fetch(`${FIREBASE_URL}/hub_users.json`)).json();
    if (!all) { box.innerHTML = '尚無紀錄'; return; }
    const list = Object.entries(all).map(([u, d]) => ({ user: u, score: (d && d.rhythm && d.rhythm.bestScores && d.rhythm.bestScores[song.id]) || 0 })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);
    box.innerHTML = list.length ? list.map((x, i) => `<div class="hr-row"><span>#${i + 1} ${x.user}</span><b style="color:#00ffff;">${x.score}</b></div>`).join('') : '尚無紀錄，快來當第一名！';
  } catch { box.innerHTML = '讀取失敗'; }
}
loadHubLeaderboard(selectedSong);

function generateChart(song) {
  let raw = [];
  if (song.isCustom && song.customChart && song.customChart.length > 0) {
    raw = song.customChart.map(n => ({ ...n }));
  } else {
    const beat = 60 / song.bpm;
    function pickHoldBeats(pattern, pos, step) {
      const beatInBar = pos % 4;
      if (pattern === 'easy') return beatInBar === 2 ? 2.0 : 1.0;
      if (pattern === 'normal') return (step % 16 === 6) ? 1.5 : (beatInBar === 3 ? 0.5 : 1.0);
      if (pattern === 'hard') return (step % 16 === 4) ? 1.0 : 0.5;
      return (step % 12 === 4) ? 0.5 : 0.25;
    }
    let beatPos = 4, step = 0;
    const maxBeat = Math.floor((song.duration - 2.0) / beat);
    while (beatPos < maxBeat) {
      const t = beatPos * beat;
      const lane = (step * 3 + Math.floor(Math.sin(step * 1.3) * 2 + 2)) % 4;
      if (song.pattern === 'easy') {
        if (step % 8 === 7) { const hBeats = pickHoldBeats('easy', beatPos, step); raw.push({ time: t, lane, type: 'hold', dur: beat * hBeats }); beatPos += hBeats + 0.5; }
        else { raw.push({ time: t, lane, type: step % 4 === 3 ? 'flick' : 'tap', dur: 0 }); beatPos += 1; }
      } else if (song.pattern === 'normal') {
        if (step % 8 === 6) { const hBeats = pickHoldBeats('normal', beatPos, step); raw.push({ time: t, lane, type: 'hold', dur: beat * hBeats }); beatPos += hBeats + 0.5; }
        else { raw.push({ time: t, lane, type: step % 4 === 3 ? 'flick' : 'tap', dur: 0 }); if (step % 6 === 0) raw.push({ time: t, lane: (lane + 2) % 4, type: 'tap', dur: 0 }); beatPos += (step % 4 === 1 || step % 4 === 2) ? 0.5 : 1; }
      } else if (song.pattern === 'hard') {
        if (step % 8 === 0) { raw.push({ time: t, lane, type: 'tap', dur: 0 }); raw.push({ time: t, lane: (lane + 2) % 4, type: 'flick', dur: 0 }); beatPos += 0.5; }
        else if (step % 8 === 4) { const hBeats = pickHoldBeats('hard', beatPos, step); raw.push({ time: t, lane, type: 'hold', dur: beat * hBeats }); beatPos += hBeats + 0.5; }
        else { raw.push({ time: t, lane, type: step % 4 === 3 ? 'flick' : 'tap', dur: 0 }); beatPos += 0.5; }
      } else {
        if (step % 8 === 0) { raw.push({ time: t, lane, type: 'flick', dur: 0 }); raw.push({ time: t, lane: (lane + 1) % 4, type: 'tap', dur: 0 }); beatPos += 0.5; }
        else if (step % 8 === 4) { const hBeats = pickHoldBeats('master', beatPos, step); raw.push({ time: t, lane, type: 'hold', dur: beat * hBeats }); beatPos += hBeats + 0.25; }
        else { raw.push({ time: t, lane, type: step % 4 === 3 ? 'flick' : 'tap', dur: 0 }); beatPos += (step % 4 === 2 || step % 4 === 3) ? 0.25 : 0.5; }
      }
      step++;
    }
  }
  const holds = raw.filter(n => n.type === 'hold');
  raw = raw.filter(n => {
    if (n.type === 'hold') return true;
    return !holds.some(h => h.lane === n.lane && n.time >= h.time - 0.05 && n.time <= h.time + h.dur + 0.12);
  });
  return raw.map((n, i) => ({ ...n, id: i, hit: false, missed: false, holding: false, holdTickAcc: 0 }));
}

const canvas = document.getElementById('gameCanvas'), ctx = canvas.getContext('2d');
let W = canvas.width = window.innerWidth, H = canvas.height = window.innerHeight;
window.addEventListener('resize', () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; });
const bgStars = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.6, s: 0.02 + Math.random() * 0.04 }));
const visBars = Array.from({ length: 16 }, () => 0.1);
const particles = [], ripples = [];
let beatPulse = 0, shakeAmt = 0;

function spawnHitFx(x, y, color, isPerfect) {
  ripples.push({ x, y, r: 10, maxR: isPerfect ? 64 : 46, alpha: 0.85, color });
  const n = isPerfect ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const ang = (Math.PI * 2 * i) / n + Math.random() * 0.35, spd = 120 + Math.random() * 160;
    particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40, life: 0.34 + Math.random() * 0.14, maxLife: 0.48, color, size: 2.2 + Math.random() * 2.5 });
  }
}

function getThemeColor() {
  if (feverActive) return '#ffeb3b';
  const t = THEME_SKINS.find(x => x.id === activeThemeSkin);
  return t ? t.col : '#00ffff';
}

let isPlaying = false, isMp = false, startAudioT = 0, lastBeatIdx = -1;
let chart = [], score = 0, combo = 0, maxCombo = 0, hp = 100;
let counts = { perfect: 0, great: 0, good: 0, bad: 0, miss: 0 };
const laneDown = [false, false, false, false], laneFlash = [0, 0, 0, 0];
let judgeTimer = 0, lastFrameTime = performance.now(), lastStateSyncMs = 0;
let feverActive = false, feverTimer = 0;

function getTrackGeom() {
  const topY = H * 0.14, judgeY = H * 0.84;
  const bottomW = Math.min(W * 0.88, 540), topW = bottomW * 0.32, cx = W / 2;
  return { topY, judgeY, bottomW, topW, cx };
}
function project(lane, prog) {
  const { topY, judgeY, bottomW, topW, cx } = getTrackGeom();
  const clamped = Math.max(0, prog), p = Math.pow(clamped, 1.65);
  const y = topY + (judgeY - topY) * p, w = topW + (bottomW - topW) * p;
  const laneW = w / 4, x = cx - w / 2 + laneW * (lane + 0.5);
  return { x, y, laneW, scale: 0.32 + 0.68 * p };
}

function updateComboUI(pop = true) {
  const cb = document.getElementById('comboBox');
  if (combo > 0) {
    cb.style.opacity = '1'; document.getElementById('comboNum').textContent = combo;
    if (pop) { cb.classList.add('pop'); setTimeout(() => cb.classList.remove('pop'), 65); }
  } else cb.style.opacity = '0';
  document.getElementById('scoreTxt').textContent = String(score).padStart(6, '0');
}

function showJudge(text, color, popCombo = true, timingDiff = null) {
  const wrap = document.getElementById('judgeWrap'), el = document.getElementById('judgeTxt'), elSub = document.getElementById('earlyLateTxt');
  el.textContent = text; el.style.color = color;
  if (timingDiff !== null && text !== 'PERFECT' && text !== 'MISS') {
    elSub.textContent = timingDiff < 0 ? 'FAST' : 'SLOW';
    elSub.style.color = timingDiff < 0 ? '#38bdf8' : '#fb7185';
  } else elSub.textContent = '';
  wrap.style.opacity = '1';
  wrap.style.transform = 'translateX(-50%) scale(1.08)';
  setTimeout(() => { wrap.style.transform = 'translateX(-50%) scale(1)'; }, 60);
  judgeTimer = 0.48;
  updateComboUI(popCombo);
}

function triggerLane(lane, isFlickGesture = false) {
  if (!isPlaying) return;
  laneDown[lane] = true; laneFlash[lane] = 1.0;
  const nowT = getAudio().currentTime - startAudioT - (judgeOffsetMs / 1000);
  let best = null, bestDiff = Infinity, signedDiff = 0;
  for (const n of chart) {
    if (n.hit || n.missed || n.lane !== lane) continue;
    const diff = Math.abs(n.time - nowT);
    if (diff < 0.23 && diff < bestDiff) { best = n; bestDiff = diff; signedDiff = nowT - n.time; }
  }
  if (!best) return;
  best.hit = true;

  let judge = 'BAD', pts = 60, col = '#ff9f43', keepCombo = false;
  if (bestDiff <= 0.065) { judge = 'PERFECT'; pts = 350; col = '#ffeb3b'; counts.perfect++; keepCombo = true; hp = Math.min(100, hp + 2); }
  else if (bestDiff <= 0.12) { judge = 'GREAT'; pts = 260; col = '#00ffff'; counts.great++; keepCombo = true; hp = Math.min(100, hp + 1); }
  else if (bestDiff <= 0.175) { judge = 'NICE'; pts = 160; col = '#00e676'; counts.good++; keepCombo = true; }
  else { judge = 'BAD'; pts = 60; col = '#ff9f43'; counts.bad++; keepCombo = false; if (modHp) hp -= 8; }

  if (best.type === 'flick' && isFlickGesture) pts += 60;
  if (best.type === 'flick' && navigator.vibrate) try { navigator.vibrate(15); } catch {}
  if (best.type === 'hold' && keepCombo) { best.holding = true; best.holdTickAcc = 0; }
  if (keepCombo) { combo++; if (combo > maxCombo) maxCombo = combo; } else combo = 0;

  score += Math.round((pts + Math.min(200, combo * 4)) * (feverActive ? 1.5 : 1.0));
  const pj = project(lane, 1);
  spawnHitFx(pj.x, pj.y, col, judge === 'PERFECT');
  shakeAmt = best.type === 'flick' ? 5.5 : (judge === 'PERFECT' ? 2.6 : 1.2);
  playHitSfx(best.type, judge);
  showJudge(judge, col, keepCombo, signedDiff);
  if (modHp) {
    document.getElementById('hpBarFill').style.width = `${Math.max(0, hp)}%`;
    if (hp <= 0) { finishSong(true); return; }
  }
  if (isMp) broadcastState();
}

function releaseLane(lane) {
  laneDown[lane] = false;
  const nowT = getAudio().currentTime - startAudioT - (judgeOffsetMs / 1000);
  for (const n of chart) {
    if (n.lane === lane && n.holding) {
      n.holding = false;
      const endDiff = nowT - (n.time + n.dur);
      if (endDiff < -0.22) {
        n.missed = true; combo = 0; counts.miss++;
        if (modHp) { hp -= 10; document.getElementById('hpBarFill').style.width = `${Math.max(0, hp)}%`; if (hp <= 0) finishSong(true); }
        showJudge('MISS', '#ff5252', false);
        if (isMp) broadcastState();
      } else if (endDiff <= 0.22) {
        score += Math.round(150 * (feverActive ? 1.5 : 1.0));
        const pj = project(lane, 1);
        spawnHitFx(pj.x, pj.y, '#00e676', true);
        playHitSfx('tap', 'PERFECT');
        showJudge('PERFECT', '#ffeb3b', true);
        if (isMp) broadcastState();
      }
    }
  }
}

window.addEventListener('keydown', e => { if (e.repeat) return; const idx = LANE_KEYS.indexOf(e.code); if (idx !== -1) triggerLane(idx, false); });
window.addEventListener('keyup', e => { const idx = LANE_KEYS.indexOf(e.code); if (idx !== -1) releaseLane(idx); });
function laneFromX(x) { const { bottomW, cx } = getTrackGeom(); const rel = (x - (cx - bottomW / 2)) / bottomW; return (rel < 0 || rel >= 1) ? -1 : Math.floor(rel * 4); }
let mouseLane = -1;
canvas.addEventListener('mousedown', e => { if (!isPlaying) return; const l = laneFromX(e.clientX); if (l !== -1) { mouseLane = l; triggerLane(l, false); } });
window.addEventListener('mouseup', () => { if (mouseLane !== -1) { releaseLane(mouseLane); mouseLane = -1; } });
const activeTouches = new Map();
canvas.addEventListener('touchstart', e => { if (!isPlaying) return; e.preventDefault(); for (const t of e.changedTouches) { const l = laneFromX(t.clientX); if (l !== -1) { activeTouches.set(t.identifier, { lane: l, startY: t.clientY, flicked: false }); triggerLane(l, false); } } }, { passive: false });
canvas.addEventListener('touchmove', e => { if (!isPlaying) return; for (const t of e.changedTouches) { const info = activeTouches.get(t.identifier); if (info && !info.flicked && info.startY - t.clientY > 28) { info.flicked = true; triggerLane(info.lane, true); } } }, { passive: true });
function endTouches(e) { for (const t of e.changedTouches) { const info = activeTouches.get(t.identifier); if (info) { releaseLane(info.lane); activeTouches.delete(t.identifier); } } }
canvas.addEventListener('touchend', endTouches); canvas.addEventListener('touchcancel', endTouches);

function startSong(mp = false) {
  isMp = mp; stopCustomAudio(); stopTrackAudio(); getAudio();
  chart = generateChart(selectedSong);
  score = 0; combo = 0; maxCombo = 0; hp = 100; lastBeatIdx = -1;
  feverActive = false; feverTimer = 0; particles.length = 0; ripples.length = 0;
  counts = { perfect: 0, great: 0, good: 0, bad: 0, miss: 0 };
  Object.values(playersState).forEach(p => { p.score = 0; p.combo = 0; p.maxCombo = 0; p.acc = '0.0'; p.rank = '-'; p.finished = false; });

  document.getElementById('lobby').style.display = 'none';
  document.getElementById('rouletteModal').style.display = 'none';
  document.getElementById('resultModal').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('hpBarWrap').style.display = modHp ? 'block' : 'none';
  document.getElementById('hpBarFill').style.width = '100%';
  document.getElementById('rivalListBox').style.display = mp ? 'flex' : 'none';
  document.getElementById('feverBarBox').style.display = mp ? 'block' : 'none';
  document.getElementById('feverBadge').style.display = 'none';
  document.getElementById('songHudName').textContent = `${selectedSong.title} [${selectedSong.diff}]`;
  document.getElementById('scoreTxt').textContent = '000000';
  document.getElementById('progressBar').style.width = '0%';
  document.getElementById('comboBox').style.opacity = '0';
  renderRivalCombos();

  startAudioT = getAudio().currentTime;
  if (selectedSong.isCustom && customAudioBuffer) {
    const src = getAudio().createBufferSource(); src.buffer = customAudioBuffer; src.connect(getAudio().destination); src.start(startAudioT);
    setCustomAudioSource(src);
  } else if (selectedSong.audio) {
    playTrackAudio(selectedSong.audio);
  }
  lastFrameTime = performance.now(); isPlaying = true;
}

function renderLeaderboard() {
  const box = document.getElementById('mpLeaderboard');
  if (!isMp) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  const list = Object.entries(playersState).map(([id, p]) => ({ id, ...p })).sort((a, b) => (b.score || 0) - (a.score || 0));
  document.getElementById('lbRows').innerHTML = list.map((p, idx) => `
    <div class="lb-row ${p.id === myPlayerId ? 'me' : ''}">
      <span class="lb-rank">#${idx + 1}</span>
      <span class="lb-name">${p.name}${p.id === myPlayerId ? ' (你)' : ''}${p.offline ? ' [離線]' : ''}</span>
      <span class="lb-score">${p.score || 0} <span style="color:#ffeb3b;">(${p.rank || '演奏中'})</span>
      <div class="lb-sub">Max Combo ${p.maxCombo || 0} · ${p.acc || '0.0'}%</div></span>
    </div>`).join('');
}

async function finishSong(failed = false) {
  isPlaying = false; stopCustomAudio(); stopTrackAudio();
  document.getElementById('hud').style.display = 'none';
  const total = chart.length || 1;
  const acc = Math.min(100, (((counts.perfect + counts.great * 0.78 + counts.good * 0.55 + counts.bad * 0.25) / total) * 100)).toFixed(1);
  const isFc = !failed && counts.miss === 0 && counts.bad === 0;
  const isAp = isFc && counts.great === 0 && counts.good === 0;
  let rank = failed ? 'F' : (acc >= 95 ? 'S' : acc >= 86 ? 'A' : acc >= 72 ? 'B' : 'C');
  const myRankStr = isAp ? 'S (AP!)' : (isFc ? `${rank} (FC!)` : rank);

  document.getElementById('resTitle').textContent = failed ? '💔 挑戰失敗 (HP歸零)' : '演奏結算';
  document.getElementById('resRank').textContent = myRankStr;
  if (playersState[myPlayerId]) Object.assign(playersState[myPlayerId], { score, combo, maxCombo, acc, rank: myRankStr, finished: true });
  if (isMp) broadcastResult({ score, maxCombo, acc, rank: myRankStr });

  const badges = [];
  if (isAp) badges.push('<span class="badge-pill gold">👑 ALL PERFECT</span>');
  else if (isFc) badges.push('<span class="badge-pill">✨ FULL COMBO</span>');
  if (modHp && !failed) badges.push('<span class="badge-pill pink">❤️ 存活通關</span>');
  if ((modSudden || modHidden) && !failed) badges.push('<span class="badge-pill gold">👁 盲打大師</span>');
  document.getElementById('resBadges').innerHTML = badges.join('');

  document.getElementById('resStats').innerHTML =
    `曲目：<b>${selectedSong.title}</b> (${selectedSong.diff})<br>` +
    `總分：<b>${score}</b>　準確度：<b>${acc}%</b>　最大連擊：<b>${maxCombo}</b><br>` +
    `PERFECT ${counts.perfect} / GREAT ${counts.great} / NICE ${counts.good} / BAD ${counts.bad} / MISS ${counts.miss}`;
  renderLeaderboard();
  document.getElementById('resultModal').style.display = 'flex';

  let earnedXp = failed ? 5 : (20 + (rank === 'S' ? 25 : rank === 'A' ? 15 : 8) + (isFc ? 20 : 0));
  if (!failed && modHp) earnedXp = Math.round(earnedXp * 1.2);
  if (!failed && (modSudden || modHidden)) earnedXp = Math.round(earnedXp * 1.25);
  myCloudXp += earnedXp; localStorage.setItem('rhythm_local_xp', myCloudXp);
  const noteEl = document.getElementById('resSyncNote');
  if (cloudUser && !selectedSong.isCustom) {
    try {
      const cur = (await (await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}.json`)).json()) || {};
      const rCur = cur.rhythm || { plays: 0, fcCount: 0, bestScores: {} };
      const bestScores = { ...(rCur.bestScores || {}) };
      if (!bestScores[selectedSong.id] || score > bestScores[selectedSong.id]) bestScores[selectedSong.id] = score;
      await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/xp.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(myCloudXp) });
      await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/rhythm.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plays: (rCur.plays || 0) + 1, fcCount: (rCur.fcCount || 0) + (isFc ? 1 : 0), bestScores, updatedAt: Date.now() }) });
      noteEl.textContent = `☁ 已同步至總站！+${earnedXp} XP（總計 ${myCloudXp}）`;
      loadHubLeaderboard(selectedSong);
    } catch { noteEl.textContent = `⚠ 雲端同步失敗（本機已獲得 +${earnedXp} XP）`; }
  } else noteEl.textContent = `獲得 +${earnedXp} XP（可用於外觀商店）`;
}

document.getElementById('startSoloBtn').addEventListener('click', () => startSong(false));
document.getElementById('retryBtn').addEventListener('click', () => { document.getElementById('resultModal').style.display = 'none'; if (isMp) { Object.values(playersState).forEach(p => { p.ready = false; }); syncReadyBtn(); renderRoomPlayers(); document.getElementById('lobby').style.display = 'flex'; } else startSong(false); });
document.getElementById('backLobbyBtn').addEventListener('click', () => { document.getElementById('resultModal').style.display = 'none'; if (isMp) { Object.values(playersState).forEach(p => { p.ready = false; }); syncReadyBtn(); renderRoomPlayers(); } document.getElementById('lobby').style.display = 'flex'; });
document.getElementById('exitPlayBtn').addEventListener('click', () => { isPlaying = false; stopCustomAudio(); stopTrackAudio(); document.getElementById('hud').style.display = 'none'; document.getElementById('lobby').style.display = 'flex'; });

function spinRoulette(candidates, winnerIdx, onDone) {
  const modal = document.getElementById('rouletteModal'), rCanvas = document.getElementById('rouletteCanvas'), rCtx = rCanvas.getContext('2d');
  const statusEl = document.getElementById('rouletteStatus'), resEl = document.getElementById('rouletteResult');
  modal.style.display = 'flex'; statusEl.textContent = '🎲 全員準備完成！加權輪盤抽選中...'; resEl.textContent = '';

  const totalW = candidates.reduce((s, c) => s + (c.weight || 1), 0);
  const colors = ['#00d2ff', '#ff2e63', '#00e676', '#a855f7'];
  let accAng = 0, winStart = 0, winSlice = 0;
  const segs = candidates.map((c, i) => {
    const sl = ((c.weight || 1) / totalW) * Math.PI * 2;
    if (i === winnerIdx) { winStart = accAng; winSlice = sl; }
    const s = { ...c, start: accAng, end: accAng + sl, slice: sl, col: colors[i % colors.length] };
    accAng += sl; return s;
  });
  const totalRot = (Math.PI * 1.5) - (winStart + winSlice / 2) + Math.PI * 2 * 6;
  const startMs = performance.now(), durationMs = 3600;
  function frame(now) {
    const t = Math.min(1, (now - startMs) / durationMs), ease = 1 - Math.pow(1 - t, 3.5);
    rCtx.clearRect(0, 0, 310, 310); rCtx.save(); rCtx.translate(155, 155); rCtx.rotate(totalRot * ease);
    for (const s of segs) {
      rCtx.beginPath(); rCtx.moveTo(0, 0); rCtx.arc(0, 0, 144, s.start, s.end); rCtx.closePath();
      rCtx.fillStyle = s.col; rCtx.fill(); rCtx.strokeStyle = '#060913'; rCtx.lineWidth = 3; rCtx.stroke();
      rCtx.save(); rCtx.rotate(s.start + s.slice / 2); rCtx.fillStyle = '#070a14'; rCtx.font = 'bold 11.5px sans-serif'; rCtx.textAlign = 'right';
      rCtx.fillText(s.name.slice(0, 7) + (s.weight > 1 ? ` (×${s.weight})` : ''), 130, -4);
      rCtx.font = 'bold 10.5px sans-serif'; rCtx.fillText(getSongTitleById(s.songId).slice(0, 11), 130, 11);
      rCtx.restore();
    }
    rCtx.beginPath(); rCtx.arc(0, 0, 24, 0, Math.PI * 2); rCtx.fillStyle = '#060913'; rCtx.fill(); rCtx.strokeStyle = '#ffeb3b'; rCtx.lineWidth = 3; rCtx.stroke();
    rCtx.restore();
    if (t < 1) requestAnimationFrame(frame);
    else { const w = candidates[winnerIdx]; statusEl.textContent = '🎉 抽選結果！'; resEl.textContent = `${w.name} 選的「${getSongTitleById(w.songId)}」`; setTimeout(onDone, 1400); }
  }
  requestAnimationFrame(frame);
}

let peer = null, isHost = false, activeRoom = '', hostConn = null;
const guestConns = {}, myPlayerId = 'p_' + Math.random().toString(36).slice(2, 8);
let playersState = {};
const statusMsg = document.getElementById('statusMsg'), readyBtn = document.getElementById('readyBtn');

function initSelfState(hostFlag) {
  playersState = {};
  playersState[myPlayerId] = { name: myDisplayName, isHost: hostFlag, pickedSongId: selectedSong.id, pickedSongMeta: null, ready: false, offline: false, loseStreak: 0, score: 0, combo: 0, maxCombo: 0, acc: '0.0', rank: '-', finished: false };
}
function syncReadyBtn() {
  const me = playersState[myPlayerId];
  if (!activeRoom || !me) { readyBtn.style.display = 'none'; return; }
  readyBtn.style.display = 'block';
  readyBtn.classList.toggle('active', !!me.ready);
  readyBtn.textContent = me.ready ? '✅ 已準備（點擊取消）' : `✔ 鎖定「${selectedSong.title}」並準備`;
}
function resetPeer() { if (peer) { try { peer.destroy(); } catch {} peer = null; } hostConn = null; Object.keys(guestConns).forEach(k => delete guestConns[k]); }
function sendToAll(data) { if (isHost) Object.values(guestConns).forEach(c => { if (c && c.open) c.send(data); }); else if (hostConn && hostConn.open) hostConn.send(data); }
function broadcastState() {
  if (playersState[myPlayerId]) { playersState[myPlayerId].score = score; playersState[myPlayerId].combo = combo; playersState[myPlayerId].maxCombo = maxCombo; }
  sendToAll({ type: 'state', id: myPlayerId, score, combo, maxCombo }); updateTeamFever(); renderRivalCombos();
}
function broadcastResult(res) { sendToAll({ type: 'result', id: myPlayerId, ...res }); }

function updateTeamFever() {
  if (!isMp) return;
  const totalCombo = Object.values(playersState).filter(p => !p.offline).reduce((sum, p) => sum + (p.combo || 0), 0);
  document.getElementById('feverFill').style.width = `${feverActive ? 100 : Math.min(100, (totalCombo / 60) * 100)}%`;
  document.getElementById('feverLbl').textContent = feverActive ? '🔥 FEVER 1.5× 啟動中！' : `TEAM FEVER (${totalCombo}/60 Combo)`;
  if (!feverActive && totalCombo >= 60) { feverActive = true; feverTimer = 10; document.getElementById('feverBadge').style.display = 'inline-block'; }
}

function renderRoomPlayers() {
  const box = document.getElementById('roomPlayersBox'), grid = document.getElementById('roomPlayersGrid'), list = Object.values(playersState);
  if (!activeRoom || list.length === 0) { box.style.display = 'none'; return; }
  box.style.display = 'block'; document.getElementById('roomCountTxt').textContent = `${list.length} / ${MAX_PLAYERS}`;
  let html = list.map(p => `<div class="rp-slot ${p.isHost ? 'host' : ''} ${p.ready ? 'ready' : ''}">
    <div class="rp-name">${p.isHost ? '👑' : '🎵'} ${p.name} ${p.ready ? '✅' : ''}${(p.loseStreak || 0) >= 2 ? ' 🎲保底' : ''}</div>
    <div class="rp-song">${getSongTitleById(p.pickedSongId)}</div></div>`).join('');
  for (let i = list.length; i < MAX_PLAYERS; i++) html += `<div class="rp-slot empty">＋ 等待加入...</div>`;
  grid.innerHTML = html; syncReadyBtn();
}

function renderRivalCombos() {
  const box = document.getElementById('rivalListBox');
  if (!isMp) { box.style.display = 'none'; return; }
  box.innerHTML = Object.entries(playersState).filter(([id]) => id !== myPlayerId).map(([, p]) => `
    <div class="rv-card ${p.offline ? 'offline' : ''}"><div class="rv-name">${p.name}${p.offline ? ' (離線)' : ''}</div>
    <div class="rv-combo">${p.combo || 0} <span style="font-size:9px; color:#fff;">COMBO</span></div><div class="rv-score">${p.score || 0} 分</div></div>`).join('');
}
function syncPlayersRosterToGuests() { if (isHost) sendToAll({ type: 'roster', players: playersState }); }

document.querySelectorAll('.emote-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = `${myDisplayName}：${btn.dataset.msg}`;
    document.getElementById('roomChatLog').textContent = text;
    sendToAll({ type: 'chat', text });
  });
});

function checkAllReadyAndSpin() {
  if (!isHost) return;
  const online = Object.entries(playersState).filter(([, p]) => !p.offline);
  if (online.length < 2 || !online.every(([, p]) => p.ready)) return;
  const candidates = online.map(([id, p]) => ({ id, name: p.name, songId: p.pickedSongId, weight: 1 + Math.min(2, p.loseStreak || 0) }));
  const totalW = candidates.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * totalW, winnerIdx = 0;
  for (let i = 0; i < candidates.length; i++) { r -= candidates[i].weight; if (r <= 0) { winnerIdx = i; break; } }
  online.forEach(([id, p], i) => { p.loseStreak = (i === winnerIdx) ? 0 : (p.loseStreak || 0) + 1; });
  const winnerPlayer = online[winnerIdx][1];
  const winnerSongId = candidates[winnerIdx].songId;
  const winnerSongMeta = winnerPlayer.pickedSongMeta || null;
  sendToAll({ type: 'roulette', candidates, winnerIdx, songId: winnerSongId, songMeta: winnerSongMeta });
  syncPlayersRosterToGuests();
  spinRoulette(candidates, winnerIdx, () => {
    if (winnerSongMeta) upsertCustomSong(winnerSongMeta);
    selectedSong = SONGS.find(s => s.id === winnerSongId) || SONGS[0];
    startSong(true);
  });
}

readyBtn.addEventListener('click', () => {
  const me = playersState[myPlayerId]; if (!me) return;
  const meta = selectedSong.isCustom ? { id: selectedSong.id, title: selectedSong.title, bpm: selectedSong.bpm, duration: selectedSong.duration, isCustom: true, customChart: selectedSong.customChart } : null;
  me.ready = !me.ready; me.pickedSongId = selectedSong.id; me.pickedSongMeta = meta; syncReadyBtn(); renderRoomPlayers();
  sendToAll({ type: 'pick', id: myPlayerId, songId: selectedSong.id, songMeta: meta, ready: me.ready });
  if (isHost) { syncPlayersRosterToGuests(); checkAllReadyAndSpin(); }
});

function handleIncoming(msg, fromConn) {
  if (msg.type === 'join' && isHost) {
    const onlineCount = Object.values(playersState).filter(p => !p.offline).length;
    if (onlineCount >= MAX_PLAYERS) { fromConn.send({ type: 'full' }); setTimeout(() => fromConn.close(), 200); return; }
    playersState[msg.id] = { name: msg.name, isHost: false, pickedSongId: msg.songId || selectedSong.id, pickedSongMeta: null, ready: false, offline: false, loseStreak: 0, score: 0, combo: 0, maxCombo: 0, acc: '0.0', rank: '-', finished: false };
    guestConns[msg.id] = fromConn; syncPlayersRosterToGuests(); renderRoomPlayers();
    statusMsg.innerHTML = `房號 <b style="color:#00ffff;">${activeRoom}</b> — 目前 ${onlineCount + 1}/${MAX_PLAYERS} 人`;
  } else if (msg.type === 'roster' && !isHost) { playersState = msg.players || {}; renderRoomPlayers(); renderRivalCombos(); }
  else if (msg.type === 'pick') { if (msg.songMeta) upsertCustomSong(msg.songMeta); if (playersState[msg.id]) { playersState[msg.id].pickedSongId = msg.songId; playersState[msg.id].pickedSongMeta = msg.songMeta || null; playersState[msg.id].ready = msg.ready; } if (isHost) { syncPlayersRosterToGuests(); checkAllReadyAndSpin(); } renderRoomPlayers(); }
  else if (msg.type === 'chat') { document.getElementById('roomChatLog').textContent = msg.text; if (isHost) sendToAll(msg); }
  else if (msg.type === 'roulette') { if (msg.songMeta) upsertCustomSong(msg.songMeta); spinRoulette(msg.candidates, msg.winnerIdx, () => { if (msg.songMeta) upsertCustomSong(msg.songMeta); selectedSong = SONGS.find(s => s.id === msg.songId) || SONGS[0]; startSong(true); }); }
  else if (msg.type === 'full') { statusMsg.textContent = '房間已滿（最多 4 人）！'; resetPeer(); }
  else if (msg.type === 'state') { if (playersState[msg.id]) { playersState[msg.id].score = msg.score; playersState[msg.id].combo = msg.combo; playersState[msg.id].maxCombo = msg.maxCombo; } if (isHost) sendToAll(msg); updateTeamFever(); renderRivalCombos(); }
  else if (msg.type === 'result') { if (playersState[msg.id]) Object.assign(playersState[msg.id], { score: msg.score, maxCombo: msg.maxCombo, acc: msg.acc, rank: msg.rank, finished: true }); if (isHost) sendToAll(msg); if (document.getElementById('resultModal').style.display === 'flex') renderLeaderboard(); }
}

document.getElementById('hostBtn').addEventListener('click', () => {
  resetPeer(); isHost = true; activeRoom = Math.floor(1000 + Math.random() * 9000).toString();
  initSelfState(true); renderRoomPlayers();
  peer = new Peer('sekai-' + activeRoom);
  peer.on('open', () => { statusMsg.innerHTML = `房號：<b style="color:#00ffff; font-size:14px;">${activeRoom}</b>（全員準備啟動加權輪盤）`; });
  peer.on('error', () => { statusMsg.textContent = '建立房間失敗，請重試'; });
  peer.on('connection', c => {
    let joinedId = '';
    c.on('data', d => { if (d.type === 'join') joinedId = d.id; handleIncoming(d, c); });
    c.on('close', () => { if (joinedId && playersState[joinedId]) { if (isPlaying) playersState[joinedId].offline = true; else delete playersState[joinedId]; delete guestConns[joinedId]; syncPlayersRosterToGuests(); renderRoomPlayers(); renderRivalCombos(); } });
  });
});

document.getElementById('joinBtn').addEventListener('click', () => {
  const code = document.getElementById('joinId').value.trim();
  if (!/^\d{4}$/.test(code)) { statusMsg.textContent = '請輸入 4 位數房號'; return; }
  resetPeer(); isHost = false; activeRoom = code; initSelfState(false);
  peer = new Peer(); statusMsg.textContent = `連線至 #${code}...`;
  peer.on('open', () => {
    const c = peer.connect('sekai-' + code); hostConn = c;
    c.on('open', () => { c.send({ type: 'join', id: myPlayerId, name: myDisplayName, songId: selectedSong.id }); statusMsg.textContent = `已加入 #${code}，請選曲並按準備！`; });
    c.on('data', d => handleIncoming(d, c));
    c.on('close', () => { statusMsg.textContent = '與房主的連線已中斷'; });
  });
});

const autoRoom = (params.get('room') || '').trim();
if (/^\d{4}$/.test(autoRoom)) window.addEventListener('load', () => { document.getElementById('joinId').value = autoRoom; setTimeout(() => document.getElementById('joinBtn').click(), 800); });

const invBtn = document.getElementById('hubInvBtn'), invPanel = document.getElementById('hubInvPanel'), toastBox = document.getElementById('hubInvToastBox');
if (cloudUser) {
  invBtn.style.display = 'inline-block';
  invBtn.addEventListener('click', async () => {
    const show = invPanel.style.display !== 'block'; invPanel.style.display = show ? 'block' : 'none'; if (!show) return;
    if (!activeRoom) { invPanel.innerHTML = '<div style="color:#ffeb3b;">請先建立對戰房！</div>'; return; }
    invPanel.innerHTML = '<div style="color:#94a3b8;">讀取中...</div>';
    try {
      const fObj = await (await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/friends.json`)).json();
      const names = fObj ? Object.keys(fObj) : [];
      invPanel.innerHTML = names.length ? `<div style="color:#00ffff; font-weight:bold; margin-bottom:6px;">邀請加入 #${activeRoom}</div>` + names.map(n => `<div class="hi-row"><span>${n}</span><button onclick="window.__inv('${n}',this)">邀請</button></div>`).join('') : '<div style="color:#94a3b8;">請先回總站新增好友。</div>';
    } catch { invPanel.innerHTML = '<div style="color:#ff5252;">讀取失敗</div>'; }
  });
  window.__inv = async (target, btn) => { try { await fetch(`${FIREBASE_URL}/hub_users/${target}/invites/rhythm_${Date.now()}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from: cloudUser, game: 'rhythm', room: activeRoom, at: Date.now() }) }); btn.textContent = '已邀請'; btn.disabled = true; } catch { btn.textContent = '失敗'; } };
  window.__dismiss = async id => { try { await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/invites/${id}.json`, { method: 'DELETE' }); pollInv(); } catch {} };
  async function pollInv() {
    try {
      await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/lastSeen.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Date.now()) });
      const invs = await (await fetch(`${FIREBASE_URL}/hub_users/${cloudUser}/invites.json`)).json();
      if (!invs) { toastBox.innerHTML = ''; return; }
      toastBox.innerHTML = Object.entries(invs).filter(([, v]) => v && (Date.now() - (v.at || 0) < 120000)).map(([id, v]) => `<div class="hit-card"><div>🎮 <b>${v.from}</b> 邀請加入 #${v.room}</div><div class="hit-actions"><a class="hit-join" href="${GAME_URLS[v.game] || GAME_URLS.rhythm}?user=${encodeURIComponent(cloudUser)}&room=${encodeURIComponent(v.room)}" onclick="window.__dismiss('${id}')">加入</a><button class="hit-dismiss" onclick="window.__dismiss('${id}')">忽略</button></div></div>`).join('');
    } catch {}
  }
  pollInv(); setInterval(pollInv, 6000);
}

function draw(nowMs) {
  requestAnimationFrame(draw);
  const dtFrame = Math.min(0.08, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
  lastFrameTime = nowMs;
  beatPulse = Math.max(0, beatPulse - dtFrame * 3.5);

  ctx.save();
  if (shakeAmt > 0.2) {
    ctx.translate((Math.random() - 0.5) * shakeAmt, (Math.random() - 0.5) * shakeAmt);
    shakeAmt *= Math.pow(0.05, dtFrame);
  } else shakeAmt = 0;

  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.25, 20, W / 2, H * 0.5, Math.max(W, H) * 0.8);
  bgGrad.addColorStop(0, '#131633'); bgGrad.addColorStop(1, '#050711');
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);

  const themeCol = getThemeColor();
  ctx.fillStyle = themeCol; ctx.globalAlpha = 0.35;
  for (const st of bgStars) { st.y += st.s * dtFrame * (isPlaying ? 1.5 : 0.6); if (st.y > 1) { st.y = 0; st.x = Math.random(); } ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;

  if (!isPlaying) { ctx.restore(); return; }

  ctx.fillStyle = themeCol; ctx.globalAlpha = 0.2;
  for (let i = 0; i < visBars.length; i++) {
    const target = beatPulse * (0.25 + 0.6 * Math.abs(Math.sin(nowMs * 0.005 + i)));
    visBars[i] += (target - visBars[i]) * dtFrame * 8;
    const bh = visBars[i] * H * 0.35, y = H * 0.5 - bh / 2;
    ctx.fillRect(8 + i * 8, y, 5, bh);
    ctx.fillRect(W - 13 - i * 8, y, 5, bh);
  }
  ctx.globalAlpha = 1;

  if (feverActive) { feverTimer -= dtFrame; if (feverTimer <= 0) { feverActive = false; document.getElementById('feverBadge').style.display = 'none'; } }

  const songT = getAudio().currentTime - startAudioT;
  const nowT = songT - (judgeOffsetMs / 1000);
  document.getElementById('progressBar').style.width = `${Math.min(100, (Math.max(0, songT) / selectedSong.duration) * 100)}%`;

  const beatDur = 60 / selectedSong.bpm;
  const beatIdx = Math.floor((songT + 0.015) / beatDur);
  if (beatIdx >= 0 && beatIdx !== lastBeatIdx) {
    lastBeatIdx = beatIdx;
    beatPulse = 1.0;
    const hasExt = (selectedSong.isCustom && !!customAudioBuffer) || !!selectedSong.audio;
    playBeatSound(beatIdx % 2 === 0, selectedSong.notes[beatIdx % 4], hasExt);
  }

  const { topY, judgeY, bottomW, topW, cx } = getTrackGeom();
  const grad = ctx.createLinearGradient(0, topY, 0, judgeY + 30);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.28)'); grad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(cx - topW / 2, topY); ctx.lineTo(cx + topW / 2, topY); ctx.lineTo(cx + bottomW / 2, judgeY + 36); ctx.lineTo(cx - bottomW / 2, judgeY + 36); ctx.closePath(); ctx.fill();

  for (let i = 0; i < 4; i++) {
    if (laneFlash[i] > 0) laneFlash[i] = Math.max(0, laneFlash[i] - dtFrame * 5.0);
    if (laneDown[i] || laneFlash[i] > 0.04) {
      const pT = project(i, 0), pB = project(i, 1);
      const lg = ctx.createLinearGradient(0, topY, 0, judgeY);
      lg.addColorStop(0, 'rgba(0,255,255,0)'); lg.addColorStop(1, `rgba(0,255,255,${laneDown[i] ? 0.34 : laneFlash[i] * 0.28})`);
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(pT.x - pT.laneW / 2, pT.y); ctx.lineTo(pT.x + pT.laneW / 2, pT.y); ctx.lineTo(pB.x + pB.laneW / 2, pB.y + 36); ctx.lineTo(pB.x - pB.laneW / 2, pB.y + 36); ctx.closePath(); ctx.fill();
    }
  }
  ctx.strokeStyle = themeCol; ctx.globalAlpha = 0.36; ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const tx = cx - topW / 2 + (topW / 4) * i, bx = cx - bottomW / 2 + (bottomW / 4) * i; ctx.beginPath(); ctx.moveTo(tx, topY); ctx.lineTo(bx, judgeY + 36); ctx.stroke(); }
  ctx.globalAlpha = 1;

  ctx.save(); ctx.shadowColor = themeCol; ctx.shadowBlur = 12; ctx.strokeStyle = themeCol; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - bottomW / 2, judgeY); ctx.lineTo(cx + bottomW / 2, judgeY); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) { const pb = project(i, 1); ctx.fillText(LANE_LABELS[i], pb.x, judgeY + 26); }

  const approach = 1.45 / noteSpeed;
  const visibleNotes = [];
  for (const n of chart) {
    if ((n.hit && !n.holding) || n.missed) continue;
    const dt = n.time - nowT;
    if (n.holding) {
      if (nowT > n.time + n.dur + 0.22) {
        n.holding = false; n.missed = true; combo = 0; counts.miss++;
        if (modHp) { hp -= 10; document.getElementById('hpBarFill').style.width = `${Math.max(0, hp)}%`; if (hp <= 0) { finishSong(true); ctx.restore(); return; } }
        showJudge('MISS', '#ff5252', false);
        if (isMp) broadcastState();
        continue;
      }
      if (nowT <= n.time + n.dur) {
        score += Math.round(dtFrame * 300 * (feverActive ? 1.5 : 1.0)); n.holdTickAcc += dtFrame;
        if (n.holdTickAcc >= 0.14) { n.holdTickAcc -= 0.14; combo++; if (combo > maxCombo) maxCombo = combo; updateComboUI(true); const pj = project(n.lane, 1); spawnHitFx(pj.x, pj.y, '#00e676', false); }
        else document.getElementById('scoreTxt').textContent = String(score).padStart(6, '0');
        if (isMp && nowMs - lastStateSyncMs > 180) { lastStateSyncMs = nowMs; broadcastState(); }
      }
    } else if (dt < -0.23) {
      n.missed = true; combo = 0; counts.miss++;
      if (modHp) { hp -= 10; document.getElementById('hpBarFill').style.width = `${Math.max(0, hp)}%`; if (hp <= 0) { finishSong(true); ctx.restore(); return; } }
      showJudge('MISS', '#ff5252', false); if (isMp) broadcastState(); continue;
    }
    const prog = 1 - dt / approach;
    if (n.holding || (prog >= 0 && prog <= 1.12)) visibleNotes.push({ n, prog });
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < visibleNotes.length; i++) {
    for (let j = i + 1; j < visibleNotes.length; j++) {
      if (Math.abs(visibleNotes[i].n.time - visibleNotes[j].n.time) < 0.01) {
        const p1 = project(visibleNotes[i].n.lane, visibleNotes[i].prog), p2 = project(visibleNotes[j].n.lane, visibleNotes[j].prog);
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
    }
  }

  for (const { n, prog } of visibleNotes) {
    if (modSudden && prog < 0.45) continue;
    if (modHidden && prog > 0.62) continue;
    if (n.type === 'hold') {
      const rawTail = 1 - (n.time + n.dur - nowT) / approach;
      const clampedHead = n.holding ? 1 : Math.min(1, Math.max(0, prog));
      const clampedTail = Math.min(1, Math.max(0, rawTail));

      if (clampedHead > clampedTail) {
        const pH = project(n.lane, clampedHead), pT = project(n.lane, clampedTail);
        ctx.fillStyle = n.holding ? 'rgba(0,255,170,0.8)' : 'rgba(0,230,118,0.52)';
        ctx.beginPath();
        ctx.moveTo(pT.x - pT.laneW * 0.34, pT.y);
        ctx.lineTo(pT.x + pT.laneW * 0.34, pT.y);
        ctx.lineTo(pH.x + pH.laneW * 0.34, pH.y);
        ctx.lineTo(pH.x - pH.laneW * 0.34, pH.y);
        ctx.closePath();
        ctx.fill();
      }

      if (rawTail >= 0 && rawTail <= 1.15) {
        const tailDrawProg = Math.min(1, rawTail);
        const pT = project(n.lane, tailDrawProg);
        const tailH = 14 * pT.scale, tailW = pT.laneW * 0.88;
        ctx.save();
        ctx.shadowColor = n.holding ? '#ffeb3b' : '#00ffaa';
        ctx.shadowBlur = 12 * pT.scale;
        ctx.fillStyle = n.holding ? '#ffeb3b' : '#00ffaa';
        ctx.beginPath();
        ctx.roundRect(pT.x - tailW / 2, pT.y - tailH / 2, tailW, tailH, 5 * pT.scale);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pT.x - pT.laneW * 0.28, pT.y - tailH * 0.2, pT.laneW * 0.56, tailH * 0.4);
        ctx.restore();
      }
    }
    if (!n.holding) {
      const p = project(n.lane, prog), h = 16 * p.scale, w = p.laneW * 0.88;
      const color = n.type === 'flick' ? '#ffeb3b' : (n.type === 'hold' ? '#00e676' : themeCol);
      ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 10 * p.scale; ctx.fillStyle = color;
      if (activeNoteSkin === 'diamond') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x + w * 0.48, p.y); ctx.lineTo(p.x, p.y + h); ctx.lineTo(p.x - w * 0.48, p.y); ctx.closePath(); ctx.fill();
      } else if (activeNoteSkin === 'ring') {
        ctx.strokeStyle = color; ctx.lineWidth = 5 * p.scale;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.38, h * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (activeNoteSkin === 'capsule') {
        ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, h / 2); ctx.fill();
      } else {
        ctx.fillRect(p.x - w / 2, p.y - h / 2, w, h);
        ctx.fillStyle = '#fff'; ctx.fillRect(p.x - p.laneW * 0.32, p.y - h * 0.18, p.laneW * 0.64, h * 0.36);
      }
      // Flick 上滑鍵向上發光箭頭
      if (n.type === 'flick') {
        const ah = 14 * p.scale, aw = 14 * p.scale;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - h - ah);
        ctx.lineTo(p.x + aw, p.y - h * 0.45);
        ctx.lineTo(p.x - aw, p.y - h * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  for (let i = ripples.length - 1; i >= 0; i--) { const rp = ripples[i]; rp.r += dtFrame * 220; rp.alpha -= dtFrame * 2.6; if (rp.alpha <= 0) { ripples.splice(i, 1); continue; } ctx.strokeStyle = rp.color; ctx.globalAlpha = Math.max(0, rp.alpha); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  for (let i = particles.length - 1; i >= 0; i--) { const pt = particles[i]; pt.life -= dtFrame; if (pt.life <= 0) { particles.splice(i, 1); continue; } pt.x += pt.vx * dtFrame; pt.y += pt.vy * dtFrame; pt.vy += 260 * dtFrame; ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }

  if (judgeTimer > 0) { judgeTimer -= dtFrame; if (judgeTimer <= 0) document.getElementById('judgeWrap').style.opacity = '0'; }
  if (nowT >= selectedSong.duration) finishSong(false);
  ctx.restore();
}
requestAnimationFrame(draw);