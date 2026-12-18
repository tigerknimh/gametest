import { CONFIG, QUALITY } from '../core/config.js';

const KEY = 'papertrails-lab:settings:1';
const RETURN = KEY + ':return';
export const defaults = Object.freeze({
  quality: CONFIG.DEFAULT_QUALITY, safe: false, fps: true, music: true,
  time: 'day', weather: 'auto',
  distance: CONFIG.camera.distance, pitch: CONFIG.camera.pitchDeg,
  dof: 100, brightness: 100, shadow: 100, trees: 100, shrubs: 100,
});
export const limits = {
  distance: [6, 15, 0.1], pitch: [25, 60, 1], dof: [0, 160, 5],
  brightness: [60, 150, 5], shadow: [0, 100, 5],
  trees: [0, 100, 5], shrubs: [0, 100, 5],
};
export const times = { day: '白天', dusk: '黄昏', night: '夜晚' };
export const weather = { auto: '随区域', clear: '晴天', rain: '下雨', snow: '飘雪' };
export const grades = { low: '流畅', med: '均衡', high: '精细' };
export const regions = { heartland: '原野', pinewood: '松林', snow: '雪原', blossom: '花林', desert: '沙漠' };
export const rebuild = ['quality', 'safe', 'trees', 'shrubs'];

export function validate(input) {
  const s = { ...defaults };
  if (!input || typeof input !== 'object') return s;
  for (const key of ['safe', 'fps', 'music']) {
    if (typeof input[key] === 'boolean') s[key] = input[key];
  }
  for (const [key, choices] of Object.entries({ quality: QUALITY, time: times, weather })) {
    if (typeof input[key] === 'string' && Object.hasOwn(choices, input[key])) s[key] = input[key];
  }
  for (const [key, [min, max, step]] of Object.entries(limits)) {
    if (Number.isFinite(input[key])) s[key] = Math.min(max, Math.max(min, Math.round(input[key] / step) * step));
  }
  return s;
}

export function initSettings(params, seed) {
  let s = { ...defaults }, resume;
  try { s = validate(JSON.parse(localStorage.getItem(KEY))); } catch { /* private browsing */ }
  try {
    const data = JSON.parse(sessionStorage.getItem(RETURN));
    sessionStorage.removeItem(RETURN);
    if (data?.seed === seed && Number.isFinite(data.x) && Number.isFinite(data.z)) resume = data;
  } catch { /* start at origin */ }
  if (Object.hasOwn(grades, params.get('quality'))) s.quality = params.get('quality');
  if (params.has('night')) s.time = params.get('night') === '1' ? 'night' : 'day';
  if (params.has('safe')) {
    s.safe = params.get('safe') === '1';
    if (s.safe) s.quality = 'low';
  }
  if (params.get('scene') === 'snow') {
    s.weather = 'snow'; s.time = 'night';
  }
  CONFIG.lab.safe = s.safe;
  CONFIG.world.cards.treeThin = 1 - s.trees / 100;
  CONFIG.world.cards.thin = 1 - s.shrubs / 100;
  return { settings: s, resume };
}

export function persist(settings, seed, position, reload) {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); }
  catch { return false; }
  const url = new URL(location.href);
  for (const name of ['night', 'safe', 'quality', 'scene']) url.searchParams.delete(name);
  if (location.href !== url.href) {
    try { history.replaceState(null, '', url); }
    catch { /* local file may forbid changing the query string */ }
  }
  if (reload) {
    try { sessionStorage.setItem(RETURN, JSON.stringify({ x: position.x, z: position.z, seed })); }
    catch { /* storage restricted */ }
    location.reload();
  }
  return true;
}
