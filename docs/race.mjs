// Lanes are -1, 0 and 1. Distance is measured from the player's rear axle.
export function newRun() {
  return {time:0,travel:0,player:{x:0,target:0},speed:35,curve:0,
    score:0,hits:0,gems:0,boost:0,invulnerable:0,flash:0,sparks:[],
    objects:[], row:0, next:39, bonus:0,over:false};
}

export function steer(run, direction) {
  if(!run.over)run.player.target=Math.max(-1,Math.min(1,run.player.target+direction));
}

const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
function spawn(s,random) {
  while(s.next<=s.travel+178){
    const row=s.row++, lanes=[-1,0,1];
    const pick=()=>lanes.splice(Math.floor(random()*lanes.length),1)[0];
    const z=s.next-s.travel;
    if(row>0){
      const count=row>=7 && random()<.47?2:1;
      for(let j=0;j<count;j++) s.objects.push({kind:'car',lane:pick(),color:Math.floor(random()*3),z});
    }
    if(row===0 || random()<.84) s.objects.push({kind:'gem',lane:row===0?0:pick(),z});
    // Keep enough time to cross the entire road between two traffic rows.
    s.next+=row===0?44:Math.max(40, s.speed*.85) + random()*8;
  }
}

export function advance(s,dt,onEvent=()=>{},random=Math.random) {
  if (s.over) return;
  s.time+=dt;
  s.speed=35+Math.min(29,s.time*.62);
  s.curve=Math.sin(s.time*.43)*.76+Math.sin(s.time*1.14)*.16;
  for (const key of ['boost','invulnerable','flash'])s[key]=Math.max(0,s[key]-dt);
  s.sparks=s.sparks.filter(f=>(f.life-=dt)>0);
  s.player.x+=clamp(s.player.target-s.player.x,-dt*6,dt*6);
  spawn(s,random);
  s.travel+=dt*s.speed;
  for(const o of s.objects){
    if(s.over)break;
    o.z-=dt*s.speed;
    if(o.checked||o.z>2.5) continue;
    o.checked=true;
    const overlap=Math.abs(s.player.x-o.lane);
    if(o.kind==='gem'){
      if(overlap>.5) continue;
      o.done=true;
      s.gems++;s.bonus+=100;
      s.sparks.push({x:o.lane,life:.52});
      if(s.gems===5) {
        s.boost=4;s.gems=0;
        onEvent('boost');
      }else onEvent('gem');
    }else if(overlap<.64){
      o.done=true;
      s.sparks.push({x:o.lane,life:.52,hit:true});
      if(s.boost>0){
        s.bonus+=200;
        onEvent('smash');
      }else if(!s.invulnerable){
        s.hits++;s.invulnerable=1.45;s.flash=.23;
        s.over=s.hits>=3;
        onEvent(s.over?'end':'crash');
      }
    }
  }
  s.objects=s.objects.filter(o=>o.z> -6 && !o.done);
  s.score=Math.floor(s.travel)+s.bonus;
}
