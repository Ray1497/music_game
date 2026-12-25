export const FIREBASE_URL = 'https://gun-game-ff6a6-default-rtdb.firebaseio.com';
export const GAME_URLS = {
  gun: 'https://ray1497.github.io/gun-game/',
  drift: 'https://ray1497.github.io/Drift/',
  rhythm: 'https://ray1497.github.io/music-game/'
};

export const LANE_KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
export const LANE_LABELS = ['D', 'F', 'J', 'K'];
export const MAX_PLAYERS = 4;

export const NOTE_SKINS = [
  { id: 'bar', name: '經典霓虹條', cost: 0 },
  { id: 'diamond', name: '菱形水晶', cost: 120 },
  { id: 'ring', name: '光環圓盤', cost: 200 },
  { id: 'capsule', name: '膠囊光束', cost: 300 }
];

export const THEME_SKINS = [
  { id: 'cyber', name: '賽博青紫', cost: 0, col: '#00ffff' },
  { id: 'sunset', name: '落日金橙', cost: 150, col: '#ff9f43' },
  { id: 'sakura', name: '櫻花粉紅', cost: 220, col: '#ff6b9d' },
  { id: 'emerald', name: '翡翠矩陣', cost: 280, col: '#00e676' }
];

export const SONGS = [
  { id: 'neon_dawn', title: 'Neon Dawn', diff: 'EASY', diffCls: '', bpm: 108, duration: 46, pattern: 'easy', notes: [261.6, 329.6, 392.0, 493.9] },
  { id: 'starlight_cruise', title: 'Starlight Cruise', diff: 'EASY', diffCls: '', bpm: 116, duration: 48, pattern: 'easy', notes: [293.7, 370.0, 440.0, 587.3] },
  { id: 'pixel_breeze', title: 'Pixel Breeze', diff: 'EASY', diffCls: '', bpm: 122, duration: 50, pattern: 'easy', notes: [329.6, 415.3, 493.9, 659.3] },
  { id: 'cyber_pulse', title: 'Cyber Pulse', diff: 'NORMAL', diffCls: 'normal', bpm: 132, duration: 52, pattern: 'normal', notes: [293.7, 349.2, 440.0, 523.3] },
  { id: 'midnight_drift', title: 'Midnight Drift', diff: 'NORMAL', diffCls: 'normal', bpm: 138, duration: 54, pattern: 'normal', notes: [246.9, 311.1, 370.0, 493.9] },
  { id: 'aurora_wave', title: 'Aurora Wave', diff: 'NORMAL', diffCls: 'normal', bpm: 142, duration: 56, pattern: 'normal', notes: [349.2, 440.0, 523.3, 698.5] },
  { id: 'sekai_overdrive', title: 'SEKAI Overdrive', diff: 'HARD', diffCls: 'hard', bpm: 152, duration: 56, pattern: 'hard', notes: [329.6, 392.0, 493.9, 659.3] },
  { id: 'hyper_nova', title: 'Hyper Nova', diff: 'HARD', diffCls: 'hard', bpm: 162, duration: 58, pattern: 'hard', notes: [277.2, 349.2, 415.3, 554.4] },
  { id: 'crimson_protocol', title: 'Crimson Protocol', diff: 'HARD', diffCls: 'hard', bpm: 170, duration: 58, pattern: 'hard', notes: [311.1, 370.0, 466.2, 622.3] },
  { id: 'zero_singularity', title: 'Zero Singularity', diff: 'MASTER', diffCls: 'master', bpm: 184, duration: 60, pattern: 'master', notes: [392.0, 466.2, 587.3, 784.0] },
  { id: 'nggyu_easy', title: 'Never Gonna Give You Up', diff: 'EASY', diffCls: '', bpm: 113, duration: 212, pattern: 'easy', notes: [233.1, 293.7, 349.2, 466.2], audio: 'audio/nggyu.mp3' },
  { id: 'nggyu_normal', title: 'Never Gonna Give You Up', diff: 'NORMAL', diffCls: 'normal', bpm: 113, duration: 212, pattern: 'normal', notes: [233.1, 293.7, 349.2, 466.2], audio: 'audio/nggyu.mp3' },
  { id: 'nggyu_hard', title: 'Never Gonna Give You Up', diff: 'HARD', diffCls: 'hard', bpm: 113, duration: 212, pattern: 'hard', notes: [233.1, 293.7, 349.2, 466.2], audio: 'audio/nggyu.mp3' },
  { id: 'nggyu_master', title: 'Never Gonna Give You Up', diff: 'MASTER', diffCls: 'master', bpm: 113, duration: 212, pattern: 'master', notes: [233.1, 293.7, 349.2, 466.2], audio: 'audio/nggyu.mp3' },
  { id: 'gurenge_easy', title: '紅蓮華 (LiSA)', diff: 'EASY', diffCls: '', bpm: 135, duration: 89, pattern: 'easy', notes: [293.7, 349.2, 440.0, 523.3], audio: 'audio/gurenge.mp3' },
  { id: 'gurenge_normal', title: '紅蓮華 (LiSA)', diff: 'NORMAL', diffCls: 'normal', bpm: 135, duration: 89, pattern: 'normal', notes: [293.7, 349.2, 440.0, 523.3], audio: 'audio/gurenge.mp3' },
  { id: 'gurenge_hard', title: '紅蓮華 (LiSA)', diff: 'HARD', diffCls: 'hard', bpm: 135, duration: 89, pattern: 'hard', notes: [293.7, 349.2, 440.0, 523.3], audio: 'audio/gurenge.mp3' },
  { id: 'gurenge_master', title: '紅蓮華 (LiSA)', diff: 'MASTER', diffCls: 'master', bpm: 135, duration: 89, pattern: 'master', notes: [293.7, 349.2, 440.0, 523.3], audio: 'audio/gurenge.mp3' }
];