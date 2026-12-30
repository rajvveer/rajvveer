import {weeks,startDate} from './calendar.mjs';
import {islands,last,fresh,advance,hop,HEIGHT} from './engine.mjs';
import {painter} from './art.mjs';

const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false});
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const anchor=Date.parse(startDate+'T00:00:00Z');
const dayName=n=>new Date(anchor+n*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const caption=i=>{
  const a=i*7,b=a+weeks[i].counts.length-1;
  return dayName(a)+(b===a?'':' – '+dayName(b));
};
const totalText=n=>n.toLocaleString('en-US')+' contribution'+(n===1?'':'s');
const palette=['#22303b','#125538','#238946','#3dbd57','#92ed77'];
const columns=weeks.map((week,i)=>{
  const column=document.createElement('div');
  column.className='column';
  for(const [d,n] of week.counts.entries()){
    const square=document.createElement('div');
    square.style.setProperty('--cell',palette[Number(week.levels[d])]);
    square.title=dayName(i*7+d)+' · '+totalText(n);
    column.append(square);
  }
  $('graph').append(column);
  return column;
});
islands[last].finish=true;
$('count').textContent='/ '+weeks.length;
$('graph').setAttribute('aria-label',totalText(islands.reduce((n,p)=>n+p.total,0))+' since '+startDate+'. The outlined column is the current week.');
$('lives').innerHTML='<svg viewBox="0 0 13 12"><path d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1z"/><path fill="#ffd0d7" d="M2 2h2v1H3v1H2z"/></svg>'.repeat(3);

let s=fresh(),draw,best=0,sound=false,audio,previous=0,lockUntil=0,idle=0,shown='';
try{best=Math.max(0,Number(localStorage.getItem('commit-hop:best'))||0);}catch{}
function soundEffect(event){
  if(!sound||!audio)return;
  const spec={hop:[290,600,.1],star:[970,1540,.13],land:[170,70,.06],fall:[260,65,.34],win:[400,1650,.43]}[event];
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.type=event==='star'?'sine':'triangle';
  osc.frequency.setValueAtTime(spec[0],t);
  osc.frequency.exponentialRampToValueAtTime(spec[1],t+spec[2]);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.085,t+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,t+spec[2]);
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+spec[2]+.01);
}
function toggleSound(){
  try{audio ||= new AudioContext();audio.resume();sound=!sound;
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound');
    if(sound)soundEffect('hop');
  }catch{$('sound').disabled=true;}
}
function update(){
  const signature=[s.i,s.streak,s.hearts,s.stars,s.mode].join('/');
  if(shown===signature)return;
  shown=signature;
  if(s.peak>best){
    best=s.peak;
    try{localStorage.setItem('commit-hop:best',String(best));}catch{}
  }
  $('streak').textContent=s.streak;$('stars').textContent=s.stars;$('best').textContent=best;
  $('number').textContent=String(s.i+1).padStart(2,'0');
  $('dates').textContent=caption(s.i);
  $('total').textContent=totalText(islands[s.i].total);
  columns.forEach((c,i)=>c.className=i===s.i?'column here':i<s.i?'column done':'column');
  $('lives').setAttribute('aria-label',s.hearts+(s.hearts===1?' life':' lives'));
  [...$('lives').children].forEach((heart,i)=>heart.classList.toggle('empty',i>=s.hearts));
  $('pause').disabled=!['run','pause'].includes(s.mode);
  $('pause').setAttribute('aria-label',s.mode==='pause'?'Resume':'Pause');
  $('prompt').hidden=s.mode==='run';
  $('prompt').classList.toggle('modal',s.mode!=='ready');
  if(s.mode!=='run'){
    const final='Best streak '+s.peak+' · '+s.stars+' / '+last+' stars';
    const [message,detail,button]={
      ready:['','','Start hopping'],
      pause:['Paused','Week '+(s.i+1)+' of '+weeks.length,'Resume'],
      retry:['Missed the gap!',s.hearts+(s.hearts===1?' life':' lives')+' left · Week '+(s.i+1),'Try again'],
      end:['Out of lives',final,'Play again'],
      win:['All '+weeks.length+' weeks cleared!',final,'Play again']
    }[s.mode];
    $('message').textContent=message;$('detail').textContent=detail;
    $('action').querySelector('span').textContent=button;
  }
}
function paint(){
  if(!draw)return;
  const w=canvas.width,clock=s.time+idle;
  const xScreen=Math.round(w*.245);
  const pose=s.mode==='ready'||s.mode==='win'||s.mode==='retry'||s.mode==='end'?0:s.grounded?(s.landing>0?7:1+Math.floor(s.step/9)%4):s.vy<0?5:6;
  const dusk=Math.max(0,Math.min(1,(.24-Math.cos(s.time*Math.PI/15))*1.27));
  draw(g,w,HEIGHT,{view:s.x-xScreen,x:s.x,y:s.y,frame:pose,land:islands,clock,night:dusk,
    taken:s.taken,fx:s.fx.map(f=>({...f,time:f.time+idle}))});
}
function event(name){
  if(name==='fall'||name==='win')lockUntil=performance.now()+325;
  soundEffect(name);
}
function tick(now){
  let dt=Math.max(0,Math.min(.1,(now-previous)/1000));
  previous=now;
  if(s.mode==='run'){
    while(dt>0&&s.mode==='run'){
      const t=Math.min(1/120,dt);
      advance(s,t,event);dt-=t;
    }
    update();paint();
  } else if(s.mode==='ready'&&!reduced.matches){
    idle+=dt;paint();
  }
  requestAnimationFrame(tick);
}
function pause(){
  if(s.mode==='run')s.mode='pause';
  else if(s.mode==='pause')s.mode='run';
  previous=performance.now();update();
}
function act(){
  if(!draw||performance.now()<lockUntil)return;
  if(s.mode==='pause'){pause();return;}
  if(s.mode==='end'||s.mode==='win'){s=fresh();idle=0;}
  if(s.mode!=='run')previous=performance.now();
  hop(s,event);update();paint();
}
$('sound').addEventListener('click',toggleSound);
$('pause').addEventListener('click',pause);
$('action').addEventListener('click',act);
$('screen').addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button'))return;
  if(s.mode==='run'||s.mode==='ready'){e.preventDefault();act();}
});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(!['enter',' ','arrowup','w','p','escape','m'].includes(k))return;
  if((k==='enter'||(k===' '&&s.mode!=='run'))&&e.target.closest('a,button')&&e.target.matches(':focus-visible'))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='p'||k==='escape')pause();
  else if(k==='m')toggleSound();
  else act();
});
window.addEventListener('blur',()=>{if(s.mode==='run')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.mode==='run')pause();});
function resize(){
  const r=$('screen').getBoundingClientRect();
  canvas.width=2*Math.round(HEIGHT*r.width/(2*r.height));paint();
}
new ResizeObserver(resize).observe($('screen'));
async function start(){
  const img=new Image();
  img.src='./bunny.png';await img.decode();
  draw=painter(surface,img);$('action').disabled=false;
  resize();update();requestAnimationFrame(tick);
}
start().catch(()=>{
  $('message').textContent='Could not load Commit Hop';
  $('action').querySelector('span').textContent='Reload';
  $('action').disabled=false;
  $('action').addEventListener('click',()=>location.reload());
});
