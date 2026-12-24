'use strict';
const { takes, scenes } = archive;
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const viewer = $('screen'), video = $('video');
let group = 'All', shown = [], page = '', current = -1, lastFocus;
const groups = ['All', ...new Set(takes.map(t => t.group)), 'Alternates'];
const material = t => t.refs ? t.refs + ' references' : 'Start and end frames';
const mark = s => s.timecode.slice(3);
const sceneURL = i => '#cut-' + (i+1);
const takeURL = t => '#take-' + t.id;

function node(tag, label, cls) {
  const el = document.createElement(tag);
  if (label) el.textContent = label;
  if (cls) el.className = cls;
  return el;
}
function link(label, href, cls) {
  const el = node('a', label, cls);
  el.href = href;
  return el;
}
function chapter(s, i) {
  const el = link('', sceneURL(i), 'chapter');
  el.append(node('span', mark(s), 'time'), node('span', s.section));
  el.onclick = () => { if (location.hash === el.hash) route(); };
  return el;
}
function draw() {
  const q = $('query').value.toLowerCase().trim();
  shown = takes.filter(t =>
    (group === 'All' || group === t.group || (group === 'Alternates' && !t.sections.length))
    && [t.title,t.id,t.note,t.prompt].join(' ').toLowerCase().includes(q));
  for (const b of $('filters').children) b.setAttribute('aria-pressed', b.textContent === group);
  $('empty').hidden = shown.length > 0;
  $('grid').replaceChildren(...shown.map(t => {
    const el = link('', takeURL(t), 'card');
    const box = node('div', '', 'frame'), img = node('img');
    img.src = 'stills/' + t.id + '.jpg';
    img.loading = 'lazy';
    img.alt = '';
    box.append(img, node('span', 'T' + pad(takes.indexOf(t)+1), 'stamp id'),
      node('span','▶','play'), node('span', t.seconds + ' s', 'stamp length'));
    const sub = node('p', t.group + '  ·  ' + material(t));
    if (!t.sections.length) sub.append(node('span','  ·  Alternate','alt'));
    el.append(box, node('h3',t.title), sub);
    return el;
  }));
}
for (const g of groups) {
  const button = node('button', g);
  button.onclick = () => { group = g; draw(); };
  $('filters').append(button);
}
$('chapters').append(...scenes.map(chapter));
$('query').oninput = draw;
$('reset').onclick = () => { group = 'All'; $('query').value = ''; draw(); };
draw();

function copy(button, getText) {
  const normal = button.textContent;
  button.onclick = async () => {
    const value = getText();
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = normal; }, 1300);
    } catch { window.prompt('Select and copy', value); }
  };
}
copy($('copy'), () => $('text').textContent);
copy($('share'), () => location.href);

function go(step) {
  if (page === 'cut') location.hash = sceneURL((current + step + scenes.length) % scenes.length);
  else {
    const list = shown.length > 1 && shown.includes(takes[current]) ? shown : takes;
    const index = list.indexOf(takes[current]);
    location.hash = takeURL(list[(index+step+list.length) % list.length]);
  }
}
function closeViewer() {
  if (viewer.open) viewer.close();
  video.pause();
  video.removeAttribute('src');
  video.load();
  page = '';
  if (lastFocus) lastFocus.focus({preventScroll:true});
  lastFocus = null;
}
function dismiss() {
  history.replaceState(null, '', location.pathname + location.search);
  closeViewer();
}
$('prev').onclick = () => go(-1);
$('next').onclick = () => go(1);
$('close').onclick = dismiss;
viewer.oncancel = e => { e.preventDefault(); dismiss(); };
viewer.onclick = e => {
  const r = viewer.getBoundingClientRect();
  if (e.target === viewer && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dismiss();
};
viewer.onkeydown = e => {
  if (e.target === video || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
};

function route() {
  const hash = location.hash;
  const isCut = /^#cut-\d+$/.test(hash);
  const i = isCut ? Number(hash.slice(5)) - 1 : takes.findIndex(t => takeURL(t) === hash);
  if (i < 0 || i >= (isCut ? scenes : takes).length) return closeViewer();
  if (!viewer.open) { lastFocus = document.activeElement; viewer.showModal(); }
  video.pause();
  const t = isCut ? scenes[i] : takes[i];
  const key = isCut ? 'edit' : t.id;
  const url = 'media/' + key + '.mp4';
  if (video.getAttribute('src') !== url) {
    video.poster = 'stills/' + key + '.jpg';
    video.src = url;
  }
  video.currentTime = isCut ? t.start/24 : 0;
  page = isCut ? 'cut' : 'take';
  current = i;
  $('prompt').hidden = isCut;
  $('sectionList').hidden = !isCut;
  $('counter').textContent = (isCut ? 'Cut ' : 'Take ') + pad(i+1) + ' / ' + (isCut ? scenes : takes).length;
  $('name').textContent = isCut ? t.section : t.title;
  $('related').replaceChildren();
  if (isCut) {
    $('caption').textContent = mark(t) + ' · ' + t.frames + ' frames · Plays through the edit';
    $('note').textContent = 'Open a source take under the player or jump to another section below.';
    $('related').append(...t.takes.map(id => {
      const item = takes.find(v => v.id === id);
      return link('Take ' + pad(takes.indexOf(item)+1) + ' · ' + item.title, takeURL(item));
    }));
    $('sectionList').replaceChildren(...scenes.map(chapter));
    $('sectionList').children[i].classList.add('active');
  } else {
    $('caption').textContent = material(t) + ' · ' + t.frames + ' frames · 24 fps';
    $('note').textContent = t.note;
    $('text').textContent = t.prompt;
    $('raw').href = 'prompts/' + t.id + '.txt';
    $('related').append(...t.sections.map(j => link('Edit · ' + mark(scenes[j]) + ' ' + scenes[j].section, sceneURL(j))));
    if (!t.sections.length) $('related').append(node('p','Alternate · omitted from the final cut'));
  }
  viewer.scrollTop = 0;
  document.querySelector('.copy').scrollTop = 0;
}
window.addEventListener('hashchange', route);
route();
