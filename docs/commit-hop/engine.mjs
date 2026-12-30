import {weeks} from './calendar.mjs';

export const HEIGHT=300, GRAVITY=1160, JUMP=405;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const AIRTIME=2*JUMP/GRAVITY;

// Each island is one chronological column of the public contribution calendar.
// There are five base tiles, plus one per active day. Activity affects elevation.
export function course(data) {
  const a=data.map((week,i)=>{
    const total=week.counts.reduce((n,v)=>n+v,0);
    const active=week.counts.filter(v=>v>0).length;
    const width=14*(5+active);
    const speed=138+Math.min(i*1.04,50);
    const y=246-Math.min(60,Math.round(Math.sqrt(total)*2.1));
    return {i,total,active,width,y,speed,levels:week.levels,x:0};
  });
  for(const [i,p] of a.entries()){
    if(i)p.x=a[i-1].right+a[i-1].gap;
    p.right=p.x+p.width;
    const delta=clamp((a[i+1]?.y??p.y)-p.y,-55,55);
    const flight=(JUMP+Math.sqrt(JUMP*JUMP+2*GRAVITY*delta))/GRAVITY;
    const margin=clamp(52-i*.52,25,52);
    p.gap=Math.round(p.speed*flight-margin);
    p.takeoff=p.right-Math.round(margin*.48);
    p.starX=p.takeoff+p.speed*JUMP/GRAVITY;
    p.starY=p.y-JUMP*JUMP/(2*GRAVITY)-17;
  }
  return a;
}
export const islands=course(weeks);
export const last=islands.length-1;
export function fresh(){
  return {mode:'ready',i:0,x:islands[0].takeoff,y:islands[0].y,vy:0,
    grounded:true,time:0,step:0,streak:0,peak:0,hearts:3,stars:0,
    missed:false,taken:new Set(),landing:0,fx:[],buffer:0,attempt:0};
}
function jump(s,emit){
  s.grounded=false;s.vy=-JUMP;s.buffer=0;
  s.fx.push({x:s.x,y:s.y,kind:'dust',time:s.time});
  emit('hop');
}
export function hop(s,emit=()=>{}){
  if(s.mode==='ready'||s.mode==='retry'){
    const p=islands[s.i];
    s.x=p.takeoff;s.y=p.y;s.missed=false;s.mode='run';s.grounded=true;
  }
  if(s.mode!=='run'||s.missed)return;
  if(s.grounded)jump(s,emit);
  else if(s.vy>0)s.buffer=.11;
}
export function advance(s,dt,emit=()=>{}){
  if(s.mode!=='run')return;
  const p=islands[s.i],next=islands[s.i+1];
  s.time+=dt;s.step+=dt*p.speed;
  s.x+=dt*p.speed;
  s.fx=s.fx.filter(f=>s.time-f.time<.55);
  s.landing=Math.max(0,s.landing-dt);
  s.buffer=Math.max(0,s.buffer-dt);
  if(s.grounded){
    if(s.buffer)jump(s,emit);
    else if(s.x>p.right+11){s.grounded=false;s.missed=true;s.vy=0;}
  }
  if(!s.grounded){
    const oldY=s.y;
    s.y+=s.vy*dt+GRAVITY*dt*dt/2;s.vy+=GRAVITY*dt;
    if(!s.missed&&!s.taken.has(s.i)&&Math.hypot(s.x-p.starX,s.y-17-p.starY)<13){
      s.taken.add(s.i);s.stars++;
      s.fx.push({x:p.starX,y:p.starY,kind:'star',time:s.time});emit('star');
    }
    if(s.vy>0&&!s.missed){
      if(next&&oldY<=next.y&&s.y>=next.y&&s.x>=next.x-7&&s.x<=next.right+6){
        s.i++;s.streak++;s.peak=Math.max(s.streak,s.peak);
        s.grounded=true;s.y=next.y;s.vy=0;s.landing=.085;
        s.fx.push({x:s.x,y:s.y,kind:'land',time:s.time});
        if(s.i===last){s.mode='win';emit('win');}
        else emit('land');
      }else if(oldY<=p.y&&s.y>=p.y&&s.x<=p.right+4){
        // A very early hop can still land back on the same platform.
        s.grounded=true;s.y=p.y;s.vy=0;s.landing=.06;
      }else if(s.y>Math.max(p.y,next?.y||0)+4)s.missed=true;
    }
    if(s.y>HEIGHT+36){
      s.hearts--;s.attempt++;s.streak=0;s.fx=[];s.buffer=0;
      s.x=p.takeoff;s.y=p.y;s.grounded=true;s.vy=0;s.missed=false;
      s.mode=s.hearts>0?'retry':'end';emit('fall');
    }
  }
}
