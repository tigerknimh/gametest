import { CONFIG } from '../core/config.js';
import { defaults, grades, limits, persist, rebuild, regions, times, weather } from './settings.js';

const el = id => document.getElementById(id);
const icons = {
  day: '<circle cx="12" cy="12" r="4.7"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  dusk: '<path d="M2 16h20m-17 4h14M6 16a6 6 0 0 1 12 0M12 3v3M2 7l2 2m18-2-2 2"/>',
  night: '<path d="M20.8 14A9.2 9.2 0 0 1 10 3.2 9.25 9.25 0 1 0 20.8 14ZM18 2v6m-3-3h6"/>',
  music: '<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  quiet: '<path d="M9 17V9m0-4 12-2v12M3 2l19 20"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/>',
  map: '<path d="m2.5 5 6.3-2 6.4 2 6.3-2v16l-6.3 2-6.4-2-6.3 2zm6.3-2v16m6.4-14v16"/>',
  sliders: '<path d="M2 5h3m5 0h12M2 12h12m5 0h3M2 19h5m5 0h10"/><circle cx="7.5" cy="5" r="2.3"/><circle cx="16.5" cy="12" r="2.3"/><circle cx="9.5" cy="19" r="2.3"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  pine: '<path d="M10 22v-4H3l4-5H4l4-5H6l4-6 4 6h-2l4 5h-3l4 5h-7M17 9l3 4h-2l4 5h-3v4"/>',
  snow: '<path d="M12 1v22M2.5 6.5l19 11m-19 0 19-11M9 3l3 3 3-3M9 21l3-3 3 3M2.5 10l4-1-1-4m16 9-4 1 1 4M2.5 14l4 1-1 4m16-9-4-1 1-4"/>',
};
function icon(id) {
  return `<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
}
function options(key, title, choices) {
  return `<div class="field"><h3>${title}</h3><div class="choice" role="group" aria-label="${title}">${Object.entries(choices).map(([v, text]) =>
    `<button data-key="${key}" data-val="${v}">${text}</button>`).join('')}</div></div>`;
}
function range(key, title) {
  const [min,max,step] = limits[key];
  return `<label class="field"><span>${title}<b id="value-${key}"></b></span>
    <input type="range" id="${key}" min="${min}" max="${max}" step="${step}"></label>`;
}
function check(key, title) {
  return `<label class="check">${title}<input id="${key}" type="checkbox" role="switch"></label>`;
}

export function createPanel({ settings: s, views, daynight, world, traveller, seed, travel, music, game, life, resume }) {
  const base = { ...s };
  const hud = el('hud'), panel = el('panel'), hint = el('hint');
  const sections = panel.querySelectorAll('section');
  const tabs = panel.querySelectorAll('[data-page]');
  const checks = ['fpsToggle', 'safe'];
  el('tune').innerHTML = icon('sliders') + '设置';
  el('map').innerHTML = icon('map');
  el('close').innerHTML = icon('close');
  panel.querySelector('.leaf').innerHTML = icon('pine');
  sections[0].innerHTML =
    options('time', '时段', times) +
    (life ? options('weather', '天气', weather) : '<p>当前链接已关闭天气粒子。</p>') +
    `<div class="field"><h3>前往区域</h3><div class="choice" aria-label="前往区域">${Object.entries(regions)
       .map(([v, t]) => `<button data-go="${v}">${t}</button>`).join('')}</div></div>
     <button class="snow" data-go="winter">${icon('snow')} 雪原夜游<span>→</span></button>
     <p>切换天气只改变降水。前往雪原可以看到积雪。</p>`;
  sections[1].innerHTML =
    range('distance', '镜头距离') + range('pitch', '俯视角度') + range('dof', '景深强度') +
    range('brightness', '环境亮度') + range('shadow', '阴影强度') +
    '<p>按 V 轮换原版视角。调整距离或角度会切回自定义镜头。</p>';
  sections[2].innerHTML =
    options('quality', '画质', grades) + range('trees', '树木密度') + range('shrubs', '灌木与草丛密度') +
    check('fpsToggle', '显示实时帧率') + check('safe', '兼容地面') +
    '<p>地面发黑时请开启兼容地面。画质、密度与地面模式在保存后重新载入。</p>';

  const message = el('toast');
  let toastTimer;
  function toast(text) {
    message.textContent = text;
    message.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => message.classList.remove('on'), 2200);
  }
  function open(show) {
    if (show) { game.atlasmap.show(false); hint?.classList.remove('on'); }
    panel.hidden = !show;
    el('tune').setAttribute('aria-expanded', String(show));
    if (!show) el('atlas').focus({ preventScroll: true });
  }
  function tab(index) {
    tabs.forEach((b,i) => b.setAttribute('aria-pressed', String(index === i)));
    sections.forEach((section,i) => { section.hidden = index !== i; });
    el('pages').scrollTop = 0;
  }
  const pending = () => rebuild.some(k => s[k] !== base[k]);
  function changeText() {
    el('save').textContent = pending() ? '保存并重载' : '保存设置';
    el('change').textContent = pending() ? '重载后将尝试回到当前位置' : '调整时可以直接观察场景';
  }
  function showRange(k) {
    const input = el(k), [min,max] = limits[k];
    input.value = s[k];
    input.style.setProperty('--amount', (s[k] - min) * 100 / (max-min) + '%');
    el('value-' + k).textContent = k === 'distance' ? s[k].toFixed(1) : s[k] + (k === 'pitch' ? '°' : '%');
  }
  function effects() {
    Object.assign(CONFIG.lab, { weather: s.weather, dof: s.dof / 100, brightness: s.brightness / 100, shadow: s.shadow / 100 });
  }
  function apply(snap = false) {
    effects();
    daynight.set({ day: 0, dusk: 0.5, night: 1 }[s.time], snap);
    if (s.music !== music.on) music.toggle();
    el('time').innerHTML = icon(s.time);
    el('time').setAttribute('aria-label', times[s.time] + '，切换昼夜');
    el('sound').innerHTML = icon(s.music ? 'music' : 'quiet');
    el('sound').setAttribute('aria-pressed', String(s.music));
    el('fps').hidden = !s.fps;
    el('fpsToggle').checked = s.fps;
    el('safe').checked = s.safe;
    for (const b of panel.querySelectorAll('[data-key]')) {
      b.setAttribute('aria-pressed', String(s[b.dataset.key] === b.dataset.val));
    }
    for (const k of Object.keys(limits)) showRange(k);
    changeText();
  }
  const adjust = () => views.adjust(s.distance, s.pitch);
  for (const k of Object.keys(limits)) {
    el(k).oninput = e => {
      s[k] = Number(e.target.value);
      if (k === 'distance' || k === 'pitch') adjust();
      effects(); showRange(k); changeText();
    };
  }
  for (const id of checks) el(id).onchange = e => {
    s[id === 'safe' ? 'safe' : 'fps'] = e.target.checked;
    apply();
  };
  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { key, val, page, go } = b.dataset;
    if (page !== undefined) tab(+page);
    if (key) { s[key] = val; apply(); }
    if (go) {
      const winter = go === 'winter';
      if (!travel(winter ? 'snow' : go)) return toast('未找到合适的落脚点');
      if (winter) { s.time = 'night'; s.weather = 'snow'; apply(); }
      open(false);
      toast(winter ? '雪原夜游' : '已抵达' + regions[go]);
    }
  });
  el('save').onclick = () => {
    const reload = pending();
    if (!persist(s, seed, traveller.position, reload)) return toast('浏览器未允许本地保存');
    if (!reload) { open(false); toast('设置已保存在此浏览器'); }
  };
  el('reset').onclick = () => {
    Object.assign(s, defaults); adjust(); apply();
    el('change').textContent = '已恢复默认值，点击保存以保留';
  };
  const cycle = () => { s.time = s.time === 'night' ? 'day' : 'night'; apply(); };
  const sound = () => { s.music = !s.music; apply(); toast(s.music ? '背景音乐已开启' : '背景音乐已关闭'); };
  el('time').onclick = cycle;
  el('sound').onclick = sound;
  el('map').onclick = () => { open(false); game.atlasmap.toggle(); };
  el('tune').onclick = () => open(panel.hidden);
  el('close').onclick = () => open(false);
  el('atlas').addEventListener('pointerdown', () => { if (!panel.hidden) open(false); });
  window.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyH') open(panel.hidden);
    else if (e.code === 'Escape' && !panel.hidden) open(false);
    else if (e.code === 'KeyN') cycle();
    else if (e.code === 'KeyM') sound();
    else if (e.code === 'KeyV' && !game.modal()) {
      views.next();
      toast(['自定义镜头', '近景', '远景', '低机位', '侧视'][views.index]);
    }
  });
  tab(0); adjust(); apply(true);
  let stamp = 0, frames = 0, region = '';
  function updateRegion() {
    const id = world.biomeAt(traveller.position.x, traveller.position.z);
    if (region === id) return;
    el('region').textContent = regions[id];
    region = id;
    for (const b of panel.querySelectorAll('[data-go]')) b.classList.toggle('here', b.dataset.go === id);
  }
  document.addEventListener('visibilitychange', () => { stamp = frames = 0; });
  return {
    ready() {
      hud.hidden = false;
      document.body.dataset.ready = '1';
      el('cover').hidden = true;
      if (resume) toast('已应用新设置');
      updateRegion();
      setTimeout(() => hint?.classList.remove('on'), 8000);
    },
    frame() {
      if (game.modal() && !panel.hidden) open(false);
      const now = performance.now();
      if (hud.hidden) return;
      if (!stamp) { stamp = now; return; }
      frames++;
      if (now - stamp < 650 || document.hidden) return;
      const fps = frames * 1000 / (now - stamp);
      el('fps').textContent = (fps < 1 ? '<1' : Math.round(fps)) + ' FPS';
      stamp = now; frames = 0;
      updateRegion();
    },
  };
}

