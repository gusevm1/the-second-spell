'use strict';
const {takes, scenes} = archive;
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const byId = id => takes.find(t => t.id === id);
const number = id => pad(takes.indexOf(byId(id)) + 1);
const takeURL = (id, frame) => '#take-' + id + (frame == null ? '' : '-' + frame);
const cutURL = (index, offset = 0) => '#cut-' + (index+1) + (offset ? '-' + offset : '');
const clock = f => [Math.floor(f/1440), Math.floor(f/24)%60, f%24].map(pad).join(':');
const path = id => 'media/' + id + '.mp4';
const mode = t => t.refs ? t.refs+' references' : 'Start and end frames';
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function link(label, href, cls) {
  const a = node('a',label,cls);
  a.href = href;
  a.onclick = () => { if (location.hash === a.hash) route(); };
  return a;
}

// Equal-length excerpts, aligned by action. All positions are zero-based frames.
const examples = [
  {label:'Spell origin', old:'finale', start:324, cut:15, offset:24, length:48, still:25, take:'staff',
   problem:'The beam came from the red clasp on Frieren’s collar.',
   solution:'We cut to the staff before it fired. The whole crescent stays in view.'},
  {label:'Fight pacing', old:'finale', start:192, cut:14, offset:0, length:86, still:70, take:'gravity',
   problem:'The shields kept breaking, but Frieren just kept walking.',
   solution:'Ainz pulls two blocks together. Frieren has to dive through the gap.'},
  {label:'Black hole', old:'duel', start:397, cut:4, offset:0, length:73, still:41, take:'chase',
   problem:'After the pull, the camera held on a nearly empty room.',
   solution:'We followed Frieren around the rim and back toward Ainz.'},
  {label:'Hand movement', old:'silverwalk', start:39, cut:26, offset:0, length:80, still:39, take:'naillift',
   problem:'The fingers blurred as Frieren turned her wrist.',
   solution:'We raised the hand from the elbow, then cut three frames with a doubled finger.'}
];
const pair = [$('before'), $('after')];
let example, starts, running = false, animation, slow = false, session = 0;
function renderPosition(f) {
  $('scrub').value = f;
  $('position').textContent = (f+1)+' / '+example.length;
}
function seek(f) {
  renderPosition(f);
  pair.forEach((v,i) => { v.currentTime = (starts[i]+f+.1)/24; });
}
function pause() {
  running = false;
  session++;
  cancelAnimationFrame(animation);
  pair.forEach(v => v.pause());
  $('play').textContent = '▶ Play both';
}
function tick() {
  if (!running) return;
  const f = Math.floor(pair[0].currentTime*24 + .001)-starts[0];
  if (f >= example.length-1 || pair[0].ended) {
    pause();
    seek(example.length-1);
    return;
  }
  const target = pair[0].currentTime+(starts[1]-starts[0])/24;
  if (!pair[1].seeking && Math.abs(target-pair[1].currentTime)>.07) pair[1].currentTime=target;
  renderPosition(Math.max(f,0));
  animation = requestAnimationFrame(tick);
}
$('play').onclick = async () => {
  if (running) return pause();
  $('error').hidden = true;
  const token = ++session;
  running = true;
  const pos = +$('scrub').value;
  seek(pos===example.length-1 || pos===example.still ? 0 : pos);
  $('play').textContent = 'Ⅱ Pause';
  try {
    await Promise.all(pair.map(v=>v.play()));
    if (token === session) tick();
  } catch {
    if (token === session) { pause(); $('error').hidden = false; }
  }
};
$('scrub').oninput = () => { pause(); seek(+$('scrub').value); };
$('speed').onclick = () => {
  slow = !slow;
  $('speed').setAttribute('aria-pressed',slow);
  pair.forEach(v=>v.playbackRate=slow ? 0.5 : 1);
};
function choose(e) {
  pause();
  example=e;
  $('error').hidden = true;
  for (const b of $('topics').children) b.setAttribute('aria-pressed',b.textContent===e.label);
  starts=[e.start,scenes[e.cut].start+e.offset];
  $('scrub').max=e.length-1;
  $('problem').textContent=e.problem;
  $('solution').textContent=e.solution;
  for (const [el,id,frame] of [[$('oldTake'),e.old,e.start],[$('newTake'),e.take,scenes[e.cut].parts.find(p=>p.id===e.take).first]]) {
    el.textContent='Take '+number(id)+' & prompt';
    el.href=takeURL(id,frame);
  }
  $('toEdit').href=cutURL(e.cut);
  $('toEdit').textContent='Final clip ↗';
  pair.forEach((v,i)=>{
    const src=path(i?'edit':e.old);
    if (v.getAttribute('src')!==src) v.src=src;
    v.playbackRate=slow ? 0.5 : 1;
    v.setAttribute('aria-label', (i?'Final cut of ':'Original take of ')+e.label);
  });
  seek(e.still);
}
examples.forEach(e=>{
  const b=node('button',e.label);
  b.onclick=()=>choose(e);
  $('topics').append(b);
});
choose(examples[0]);
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });

let shown=[], filter='All', current, lastFocus;
const viewer=$('viewer'), video=$('video');
function draw() {
  const q=$('query').value.trim().toLowerCase(), group=$('group').value;
  shown=takes.filter(t=>
    (!group || group===t.group) &&
    (filter==='All' || Boolean(t.sections.length)===(filter==='Used')) &&
    [number(t.id),t.title,t.note,t.prompt,t.id].join(' ').toLowerCase().includes(q));
  for (const b of $('filters').children) b.setAttribute('aria-pressed',filter===b.textContent);
  $('count').textContent=shown.length;
  $('empty').hidden=shown.length>0;
  $('grid').replaceChildren(...shown.map(t=>{
    const card=link('',takeURL(t.id),'card'), box=node('div','','frame');
    const img=node('img');
    img.loading='lazy'; img.src='stills/'+t.id+'.jpg'; img.alt='';
    box.append(img,node('span',t.seconds+'s','stamp'));
    const meta=node('p','TAKE '+number(t.id)+'  ·  '+mode(t)+'  ·  ','tag');
    meta.append(t.sections.length ? node('span','Used','kept') : 'Cut');
    card.append(box,meta,node('h3',t.title),node('p',t.note));
    return card;
  }));
}
for (const label of ['All','Used','Cut']) {
  const b=node('button',label);
  b.onclick=()=>{ filter=label; draw(); };
  $('filters').append(b);
}
for (const group of new Set(takes.map(t=>t.group))) $('group').add(new Option(group,group));
$('query').oninput=draw;
$('group').onchange=draw;
$('reset').onclick=()=>{ filter='All'; $('query').value=$('group').value=''; draw(); };
draw();
$('chapters').append(...scenes.map((s,i)=>{
  const a=link('',cutURL(i),'chapter');
  a.append(node('span',clock(s.start),'time'),s.section);
  return a;
}));

function copy(b,get) {
  const label=b.textContent;
  b.onclick=async()=>{
    const text=get();
    try {
      await navigator.clipboard.writeText(text);
      b.textContent='Copied';
      setTimeout(()=>{b.textContent=label;},1200);
    } catch { window.prompt('Select and copy',text); }
  };
}
copy($('share'),()=>location.href);
copy($('copy'),()=>$('text').textContent);
function go(step) {
  if (!current) return;
  const {cut,i}=current;
  const list=shown.length>1 && shown.includes(takes[i]) ? shown : takes;
  location.hash=cut ? cutURL((i+step+scenes.length)%scenes.length)
    : takeURL(list[(list.indexOf(takes[i])+step+list.length)%list.length].id);
}
function closeViewer() {
  if (!viewer.open) return;
  viewer.close();
  video.pause();
  video.removeAttribute('src');
  video.load();
  current=null;
  lastFocus?.focus({preventScroll:true});
}
function dismiss() {
  history.replaceState(null,'',location.pathname+location.search);
  closeViewer();
}
$('close').onclick=dismiss;
$('prev').onclick=()=>go(-1);
$('next').onclick=()=>go(1);
viewer.oncancel=e=>{e.preventDefault();dismiss();};
viewer.onclick=e=>{
  const r=viewer.getBoundingClientRect();
  if (e.target===viewer && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dismiss();
};
viewer.onkeydown=e=>{
  if(e.target===video || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key==='ArrowRight') go(1);
  if(e.key==='ArrowLeft') go(-1);
};
function inputs(t) {
  $('unavailable').hidden=t.inputs.every(f=>f.endsWith('.png'));
  $('inputs').replaceChildren(...t.inputs.map((f,i)=>{
    const label=t.refs ? 'Image '+(i+1) : ['Start frame','End frame'][i];
    if(!f.endsWith('.png')) return node('div',label+' · '+f);
    const a=link(label+' ↗','inputs/'+f), img=node('img');
    img.src=a.href; img.alt=label+' for '+t.title;
    a.target='_blank'; a.rel='noopener';
    a.prepend(img);
    return a;
  }));
}
function route(){
  const match=location.hash.match(/^#(take|cut)-([a-z]+|\d+)(?:-(\d+))?$/);
  if (!match) return closeViewer();
  const cut=match[1]==='cut';
  const i=cut ? Number(match[2])-1 : takes.findIndex(t=>t.id===match[2]);
  const t=(cut?scenes:takes)[i];
  if(!t) return closeViewer();
  pause();
  current={cut,i};
  if(!viewer.open) { lastFocus=document.activeElement; viewer.showModal(); }
  video.pause();
  const frame=(cut?t.start:0)+Math.min(Number(match[3]||0),t.frames-1);
  const src=path(cut?'edit':t.id);
  if(video.getAttribute('src')!==src) video.src=src;
  video.currentTime=(frame+.1)/24;
  $('movie').href=src;
  $('movie').textContent=cut?'Full edit MP4 ↗':'Take MP4 ↗';
  $('counter').textContent=(cut?'Section ':'Take ')+pad(i+1)+' / '+(cut?scenes:takes).length;
  $('name').textContent=cut?t.section:t.title;
  $('caption').textContent=(cut?'Final cut':mode(t))+' · '+t.frames+' frames · 24 fps · Silent';
  $('sound').href='https://www.youtube.com/watch?v=cMmZNEe65b8'+(cut?'&t='+Math.floor(frame/24)+'s':'');
  $('materials').hidden=cut;
  $('prompt').open=!cut && match[3] !== undefined;
  $('relatedTitle').textContent=cut?'Source takes · frame ranges':'Used in the final cut';
  $('note').textContent=cut ? clock(t.start)+' – '+clock(t.start+t.frames)+' · Playback continues into the next section.' : t.note;
  $('related').replaceChildren();
  if(cut) {
    for(const p of t.parts) {
      const a=link(number(p.id)+' · '+byId(p.id).title,takeURL(p.id,p.first),'source');
      a.append(node('span',p.first+'–'+p.last,'time'));
      $('related').append(a);
    }
  } else {
    for(const j of t.sections) {
      const s=scenes[j], p=s.parts.find(part=>part.id===t.id);
      const a=link(s.section,cutURL(j,p.offset),'source');
      a.append(node('span',clock(s.start+p.offset),'time'));
      $('related').append(a);
    }
    if(!t.sections.length) $('relatedTitle').textContent='Cut from the film';
    inputs(t);
    $('text').textContent=t.prompt;
    $('raw').href='prompts/'+t.id+'.txt';
  }
  viewer.scrollTop=document.querySelector('.copy').scrollTop=0;
}
window.addEventListener('hashchange',route);
route();
