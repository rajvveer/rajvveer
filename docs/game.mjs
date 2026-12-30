import {createScene,showcase} from './scene.mjs';
import {newRun, advance, steer} from './race.mjs';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d',{alpha:false});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let render, run=newRun(), mode='loading', last=0, t=0, best=0;
let audio, sound=false;
try {best=Number(localStorage.getItem('nexus-drive.best'))||0;} catch {}
const padded=n=>String(n).padStart(6,'0');
function updateHud(){
  $('score').textContent=padded(run.score);
  $('best').textContent=padded(Math.max(best,run.score));
  [...$('health').children].forEach((heart,i)=>heart.classList.toggle('lost',i>=3-run.hits));
  $('health').setAttribute('aria-label',(3-run.hits)+' lives');
  [...$('cells').children].forEach((gem,i)=>gem.classList.toggle('on',i<run.gems));
  $('cells').hidden=run.boost>0;
  $('shield').hidden=!run.boost;
  $('shield').textContent='SHIELD '+Math.ceil(run.boost)+'s';
}

function effect(type) {
  if(!sound || !audio) return;
  const data={start:[170,710,.27],gem:[700,1380,.12],boost:[280,1540,.36],
    smash:[360,78,.18],crash:[135,31,.32],end:[255,37,.63]}[type];
  const osc=audio.createOscillator(), volume=audio.createGain(),now=audio.currentTime;
  osc.type=['end','crash','smash'].includes(type)?'sawtooth':'sine';
  osc.frequency.setValueAtTime(data[0],now);
  osc.frequency.exponentialRampToValueAtTime(data[1],now+data[2]);
  volume.gain.setValueAtTime(.0001,now);
  volume.gain.exponentialRampToValueAtTime(.062,now+.009);
  volume.gain.exponentialRampToValueAtTime(.0001,now+data[2]);
  osc.connect(volume);volume.connect(audio.destination);
  osc.start(now);osc.stop(now+data[2]);
}
function toggleSound() {
  try {
    audio ||= new AudioContext();
    audio.resume();
    sound=!sound;
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound');
    if(sound) effect('gem');
  } catch { $('sound').disabled=true; }
}
function changeMode(next) {
  mode=next;
  $('pause').disabled=!['race','pause'].includes(mode);
  $('pause').setAttribute('aria-label',mode==='pause'?'Resume':'Pause');
  $('overlay').hidden=mode==='race';
  $('overlay').classList.toggle('dim',mode==='pause'||mode==='end');
  $('play').disabled=false;
  $('play').querySelector('span').textContent={ready:'START RUN',pause:'RESUME',end:'PLAY AGAIN'}[mode]||'START RUN';
  $('message').textContent=mode==='pause'?'Paused':mode==='end'?'Run over':'';
  if(mode==='end') {
    const record=run.score>best;
    best=Math.max(run.score,best);
    try{localStorage.setItem('nexus-drive.best',String(best));}catch{}
    const line=document.createElement('small');
    line.textContent=(record?'NEW BEST  ·  ':'SCORE  ·  ')+padded(run.score);
    $('message').append(line);
  }
  updateHud();
  last=performance.now();
  paint();
}
function start(){
  if(mode==='loading'||mode==='race')return;
  if(mode!=='pause'){run=newRun();effect('start');}
  changeMode('race');
}
function pause(){
  if(mode==='race')changeMode('pause');
  else if(mode==='pause')start();
}
function move(dir) {
  if(mode==='ready')start();
  if(mode==='race')steer(run,dir);
}
function paint(){
  if(!render)return;
  render(ctx,canvas.width,mode==='ready'?showcase(t):run);
}
function frame(now) {
  let remaining=Math.max(0,Math.min(.12,(now-last)*.001));
  last=now;
  if(mode==='ready'&&!reduced.matches){t+=remaining;paint();}
  if(mode==='race') {
    while(remaining>0&&!run.over) {
      const step=Math.min(remaining,1/90);
      advance(run,step,effect);
      remaining-=step;
    }
    if(run.over)changeMode('end');
    else {paint();updateHud();}
  }
  requestAnimationFrame(frame);
}
function fit(){
  const {width,height}=$('screen').getBoundingClientRect();
  canvas.width=2*Math.round(180*width/height);
  paint();
}
new ResizeObserver(fit).observe($('screen'));
$('play').addEventListener('click',start);
$('sound').addEventListener('click',toggleSound);
$('pause').addEventListener('click',pause);
for(const [id,direction] of [['left',-1],['right',1]]){
  $(id).addEventListener('pointerdown',e=>{if(e.button===0)move(direction);});
  $(id).addEventListener('click',e=>{if(!e.detail)move(direction);});
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const bounds=canvas.getBoundingClientRect();
  move(e.clientX<bounds.x+bounds.width/2?-1:1);
});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.key.toLowerCase();
  if(!['arrowleft','arrowright','a','d','p','escape',' ','enter','m'].includes(key))return;
  if((key==='enter'||key===' ')&&e.target.closest('a,button')&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  if(e.repeat)return;
  if(key==='arrowleft'||key==='a')move(-1);
  if(key==='arrowright'||key==='d')move(1);
  if(key==='p'||key==='escape')pause();
  if(key==='m')toggleSound();
  if(key===' '||key==='enter')mode==='race'?pause():start();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='race')pause();});
window.addEventListener('blur',()=>{if(mode==='race')pause();});
async function load(name){
  const img=new Image();
  img.src='./'+name+'.png';
  await img.decode();
  return img;
}
try{
  const [car,...others]=await Promise.all(['car','ice','iris','gold'].map(load));
  render=createScene((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),car,others);
  fit();changeMode('ready');
  requestAnimationFrame(frame);
}catch(error){
  $('message').textContent='Could not load game';
  $('play').querySelector('span').textContent='RELOAD';
  $('play').disabled=false;
  $('play').addEventListener('click',()=>location.reload());
  console.error(error);
}
