"use strict";
const $=id=>document.getElementById(id);
const shapes={
play:'<path fill="currentColor" stroke="none" d="M7 4.7q0-1.6 1.5-.8l12 7.1q1.5 1 0 2l-12 7.1q-1.5.8-1.5-.8Z"/>',
pause:'<path stroke-width="4" d="M8 5.5v13M16 5.5v13"/>',
back:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
reset:'<path d="M4 10a8 8 0 1 1 1.6 7M4 4v6h6"/>',
loop:'<path d="M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3m4 5v2a4 4 0 0 1-4 4H4l3 3m-3-3 3-3"/>',
save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
door:'<path d="M3 21h18M5 21V3h13v18M5 3l9 3v15m-3-8v1"/>',
kettle:'<path d="M6 10h12l2 9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Zm1 0a5 5 0 0 1 10 0m2 5 3-6h-3l-1 2M4 6Q2 5 4 3M8 4Q6 3 8 1"/>',
crowd:'<circle cx="12" cy="9" r="3"/><path d="M6 20v-1a6 5 0 0 1 12 0v1M5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 19v-1a4 4 0 0 1 3-4m17 5v-1a4 4 0 0 0-3-4"/>',
cricket:'<ellipse cx="12" cy="13" rx="4" ry="7"/><path d="m10 6-3-3m7 3 3-3M8 11 4 8l-2 7m14-4 4-3 2 7M8 15l-3 3v3m11-6 3 3v3M8 11h8m-4 1v7"/>',
tools:'<rect x="2" y="7" width="20" height="13" rx="2"/><path d="M8 7V4h8v3M2 12h20M8 11v3m8-3v3"/>',
rain:'<path d="M5 14a4 4 0 1 1 1-8 6 6 0 0 1 11 1 4 4 0 0 1 2 7M8 14l-2 5m7-5-3 8m8-8-2 5"/>',
bell:'<path d="M5 10a7 7 0 0 1 14 0c0 5 2 6 2 7H3c0-1 2-2 2-7ZM10 20q2 3 4 0M12 3V2"/>',

bird:'<path d="M3 18c8-1 5-15 13-14 2 .1 3 2 3 3l3 2-3 1c-2 8-7 10-16 8Zm0 0-1 3 6-2m.5-6 5-1-4 4"/><circle cx="16" cy="7.5" r=".6"/>',

drum:'<ellipse cx="12" cy="10" rx="9" ry="3"/><path d="M3 10v8a9 3 0 0 0 18 0v-8M3 11l4 9 5-7 5 7 4-9M5 2l5 7M20 2l-6 7"/>',
ball:'<circle cx="12" cy="12" r="9"/><path d="m6 5 12 14M3 14l18-4M12 3c1 4 4 6 8 5M4 16c5-1 8 2 8 5"/>',

book:'<path d="M12 6C9 4 6 4 2 4v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+shapes[k]+'</svg>';
const tracks=[
 ['mixture','Mixture','#657c92','#eef3f8'],['reference','Target reference','#368468','#eaf7f0'],
 ['audiosep32','AudioSep','#a67529','#fff6e5'],['clapsep','CLAPSep','#b26937','#fff3ea'],
 ['omnisep','OmniSep','#b66064','#fff1f2'],['marssep','MARS-Sep','#a65884','#fff0f7'],
 ['flowsep','FlowSep','#7963a2','#f2f0fa'],['sam_audio','SAM Audio','#636eaa','#edf0fc'],
 ['full_cfg5','RAESep (ours)','#167caf','#e6f4fc']
];
const cacheKey='?v=cc0-1';
if(location.protocol.startsWith('http')){
  for(const item of window.examples){
    for(const track of Object.values(item.tracks)) track.src+=cacheKey;
  }
}
const sceneIcons=['ball','book','drum','bird','clock','door','kettle','crowd','cricket','tools','rain','bell'];
let scene=0,selected=0,position=0,playing=false,version=0;
const players=tracks.map(()=>new Audio());
const rows=[],tabs=[];
const e=()=>window.examples[scene];
for(const k of ['back','next','reset','loop','save']) $(k).innerHTML=icon(k);
function setPosition(x){
  position=Math.min(10,Math.max(0,x));
  document.documentElement.style.setProperty('--m',position*10+'%');
  $('seek').value=position;
  $('now').textContent='0:'+position.toFixed(1).padStart(4,'0');
}
function update(){
  $('play').innerHTML=icon(playing?'pause':'play');
  $('play').setAttribute('aria-label',(playing?'Pause ':'Play ')+tracks[selected][1]);
  const activeTrack=e().tracks[tracks[selected][0]];
  $('save').href=activeTrack.src;
  $('rate').textContent=activeTrack.rate/1000+' kHz';
  rows.forEach(({row,pick},k)=>{
    const active=k===selected,paused=!active||!playing;
    row.classList.toggle('active',active);
    pick.setAttribute('aria-label',(paused?'Play ':'Pause ')+tracks[k][1]);
    pick.setAttribute('aria-pressed',String(!paused));
    pick.firstElementChild.innerHTML=icon(paused?'play':'pause');
  });
}
function pause(){
  version++;
  const a=players[selected];
  if(playing&&!a.seeking)setPosition(a.currentTime);
  a.pause(); playing=false; update();
}
async function start(k=selected,x=null){
  const ticket=++version,prev=players[selected];
  if(x===null)x=playing?prev.currentTime:position;
  prev.pause();
  selected=k;
  const a=players[k];
  setPosition(x>=9.999?0:x);
  $('error').textContent='';
  a.currentTime=position;
  playing=true; update();
  try{ await a.play() }catch(err){
    if(ticket===version){playing=false;update();$('error').textContent='Could not load this recording. Try the WAV download or reload the page.'}
  }
}
function toggle(k){if(playing&&k===selected)pause();else start(k)}
function draw(){
  rows.forEach(({canvas,row},k)=>{
    if(row.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=window.devicePixelRatio||1;
    canvas.width=w*scale;canvas.height=h*scale;
    const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
    const vals=e().tracks[tracks[k][0]].peaks;
    const n=Math.max(1,Math.floor(w/3)),peak=Math.max(...vals,1);
    ctx.strokeStyle=tracks[k][2];ctx.lineWidth=1.7;ctx.lineCap='round';
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const v=Math.max(...vals.slice(Math.floor(i*vals.length/n),Math.ceil((i+1)*vals.length/n)));
      const r=Math.max(.25,Math.pow(v/peak,.64)*h*.45),x=(i+.5)*w/n;
      ctx.moveTo(x,h/2-r);ctx.lineTo(x,h/2+r)
    }
    ctx.stroke()
  })
}
function show(n,link=true){
  pause();scene=(n+tabs.length)%tabs.length;selected=0;
  if(link&&location.protocol.startsWith('http'))history.replaceState(null,'','?scene='+e().index);
  setPosition(0);$('error').textContent='';
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===scene)));
  $('query').textContent=e().query;
  $('count').textContent=(e().tracks.reference?'Target query':'Live recording')+'   /   '+String(scene+1).padStart(2,'0')+' of '+String(tabs.length).padStart(2,'0');
  players.forEach((a,k)=>{
    const track=e().tracks[tracks[k][0]];
    rows[k].row.hidden=!track;
    if(!track){a.removeAttribute('src');a.load();return}
    a.preload='metadata';a.src=track.src;
  });
  update();draw()
}
window.examples.forEach((item,n)=>{
  const b=document.createElement('button');
  b.innerHTML=icon(sceneIcons[n]);b.append(item.title);b.onclick=()=>show(n);
  tabs.push(b);$('scenes').append(b);
});
tracks.forEach(([key,label,tone,bg],k)=>{
  const row=document.createElement('div');row.className='row';
  row.style.setProperty('--tone',tone);row.style.setProperty('--bg',bg);
  const pick=document.createElement('button');pick.className='pick';pick.innerHTML='<i></i>';pick.append(label);
  pick.onclick=()=>toggle(k);
  const bar=document.createElement('button');bar.className='bar';
  bar.setAttribute('aria-label','Play '+label+' from waveform');
  const canvas=document.createElement('canvas');bar.append(canvas);
  bar.onclick=ev=>{const b=bar.getBoundingClientRect();start(k,ev.detail?(ev.clientX-b.left)*10/b.width:position)};
  row.append(pick,bar);$('tracklist').append(row);rows.push({row,pick,canvas});
  players[k].onended=()=>{if(k===selected){playing=false;setPosition(0);update()}};
});
$('play').onclick=()=>toggle(selected);
$('loop').onclick=()=>{
  const on=!players[0].loop;
  players.forEach(a=>a.loop=on);$('loop').setAttribute('aria-pressed',String(on))
};
$('seek').oninput=ev=>{setPosition(Number(ev.target.value));players[selected].currentTime=position};
$('reset').onclick=()=>{players[selected].currentTime=0;setPosition(0)};
$('back').onclick=()=>show(scene-1);$('next').onclick=()=>show(scene+1);
document.addEventListener('keydown',ev=>{
  if(ev.key===' '&&!ev.repeat&&!ev.target.closest('button,input,a,summary')){ev.preventDefault();toggle(selected)}
});
function tick(){if(playing&&!players[selected].seeking)setPosition(players[selected].currentTime);requestAnimationFrame(tick)}
const requestedScene=Number(new URLSearchParams(location.search).get('scene'));
show(Math.max(0,window.examples.findIndex(item=>item.index===requestedScene)),false);
requestAnimationFrame(tick);new ResizeObserver(draw).observe($('tracklist'));

