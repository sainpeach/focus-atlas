(() => {
  'use strict';
  const samples = [[3,7],[6,6],[9,7],[12,5],[15,6],[18,4],[21,5],[24,3],[27,4],[30,2],[33,3],[37,1]];
  const ns = 'http://www.w3.org/2000/svg';
  const group = document.getElementById('points');
  samples.forEach(([videos, focus], index) => {
    const point = document.createElementNS(ns, 'circle');
    point.setAttribute('cx', 70 + videos * 15.5);
    point.setAttribute('cy', 300 - focus * 32.5);
    point.setAttribute('r', 9);
    point.setAttribute('class', 'point');
    point.setAttribute('tabindex', '0');
    point.setAttribute('role', 'button');
    point.setAttribute('aria-label', `示例记录 ${index + 1}：观看 ${videos} 个短视频，专注 ${focus} 次`);
    const select = () => {
      document.querySelectorAll('.point').forEach(p => p.classList.remove('selected'));
      point.classList.add('selected');
      document.getElementById('point-title').textContent = `示例记录 ${String(index + 1).padStart(2, '0')}`;
      document.getElementById('point-detail').textContent = `每日观看 ${videos} 个短视频，每日专注 ${focus} 次。`;
      record('chart');
    };
    point.addEventListener('click', select);
    point.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
    group.appendChild(point);
  });

  const key = 'focus-atlas-demo-v1';
  const sessionKey = 'focus-atlas-session-v1';
  let records = [];
  let sessionId;
  let persistent = true;
  try {
    records = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(records)) records = [];
    sessionId = sessionStorage.getItem(sessionKey);
    if (!sessionId) {
      sessionId = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
      sessionStorage.setItem(sessionKey, sessionId);
    }
  } catch (_) { persistent = false; records = []; sessionId = `${Date.now()}-${Math.random()}`; }
  const sourceParam = new URLSearchParams(location.search).get('utm_source');
  const sources = { wechat: '微信', xiaohongshu: '小红书', linkedin: 'LinkedIn', direct: '直接访问 / 其他' };
  const source = Object.hasOwn(sources, sourceParam) ? sourceParam : 'direct';
  let current = records.find(r => r.id === sessionId);
  if (!current) { current = { id: sessionId, source, chart: false, note: false }; records.push(current); }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(records)); } catch (_) { persistent = false; }
    render();
  }
  function record(type) { if (!current[type]) { current[type] = true; save(); } }
  function render() {
    const visits = records.length;
    const charts = records.filter(r => r.chart).length;
    const notes = records.filter(r => r.note).length;
    document.getElementById('visits').textContent = visits;
    document.getElementById('chart-views').textContent = charts;
    document.getElementById('note-opens').textContent = notes;
    document.getElementById('conversion').textContent = visits ? `${Math.round(notes / visits * 100)}%` : '—';
    document.getElementById('channel-stats').textContent = Object.entries(sources).map(([id, label]) => `${label}：${records.filter(r => r.source === id).length}`).join('　 ·　 ');
    if (!persistent) document.querySelector('.privacy').textContent = '浏览器存储不可用；本次演示记录只在当前页面有效，刷新后会丢失。要统计所有访客，需要另行接入分析服务。';
  }
  save();
  const chart = document.getElementById('explore');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { record('chart'); observer.disconnect(); } }, { threshold: 0.25 });
    observer.observe(document.querySelector('.chart-card'));
  } else { chart.addEventListener('click', () => record('chart'), { once: true }); }
  const note = document.getElementById('note-detail');
  const noteButton = document.getElementById('note-button');
  noteButton.addEventListener('click', () => {
    note.hidden = !note.hidden;
    noteButton.setAttribute('aria-expanded', String(!note.hidden));
    noteButton.querySelector('span').textContent = note.hidden ? '+' : '−';
    if (!note.hidden) record('note');
  });
  document.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.hash = '';
    url.search = '';
    url.searchParams.set('utm_source', button.dataset.source);
    url.searchParams.set('utm_medium', 'social');
    url.searchParams.set('utm_campaign', 'focus_atlas');
    const feedback = document.getElementById('feedback');
    try { await navigator.clipboard.writeText(url.href); feedback.textContent = `${sources[button.dataset.source]}推广链接已复制。`; }
    catch (_) { feedback.textContent = `复制此链接：${url.href}`; }
  }));
})();
