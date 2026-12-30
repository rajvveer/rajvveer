// Nexus Drive · original pixel scenery, drawn at a fixed vertical resolution.
const { sin, cos, PI, round, floor, max, min, abs, sqrt } = Math;
const H = 360, horizon = 166, base = 328;
const mod = (x, d) => (x % d + d) % d;

function randomSeed(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}
function gradient(ctx, top, bottom, stops) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  stops.forEach(([p,c]) => g.addColorStop(p,c));
  return g;
}
function halo(ctx, x, y, radius, hue, alpha, aspect=1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,aspect);
  const g=ctx.createRadialGradient(0,0,0,0,0,radius);
  g.addColorStop(0, hue+alpha+')');
  g.addColorStop(.46, hue+(alpha*.39)+')');
  g.addColorStop(1, hue+'0)');
  rect(ctx,g,-radius,-radius,2*radius,2*radius);
  ctx.restore();
}
function polygon(ctx, color, ...v) {
  ctx.beginPath();
  ctx.moveTo(round(v[0]),round(v[1]));
  for (let i=2; i<v.length; i+=2) ctx.lineTo(round(v[i]),round(v[i+1]));
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
function starscape(ctx,w) {
  const rand=randomSeed(41033), center=w/2;
  rect(ctx,gradient(ctx,0,horizon,[[0,'#151038'],[.23,'#3e1a74'],[.54,'#913592'],[.76,'#ff5c89'],[1,'#ffab51']]),0,0,w,horizon+1);
  halo(ctx,center,123,280,'rgba(255,60,105,',.72,.64);
  for (let i=0;i<305;++i) {
    const x=rand()*w,y=rand()*113;
    ctx.globalAlpha=rand()*.7+.24;
    rect(ctx,rand()>.4?'#fff8fe':'#a1cdff',x,y,1,1);
    if (i%24===1) {
      rect(ctx,'#ffeaff',x-1,y,3,1);
      rect(ctx,'#ffeaff',x,y-1,1,3);
      halo(ctx,x,y,6,'rgba(255,165,255,',.72);
    }
  }
  ctx.globalAlpha=1;
  const sy=106, r=69;
  halo(ctx,center,sy,118,'rgba(255,160,63,',.92);
  halo(ctx,center,sy,85,'rgba(255,183,98,',.62);
  const sun=gradient(ctx,sy-r,sy+r,[[0,'#ffffba'],[.2,'#ffe45b'],[.48,'#ff884a'],[.74,'#ff4265'],[1,'#ff228f']]);
  for (let j=-r;j<r;j++) {
    const dx=round(sqrt(r*r-j*j)),y=sy+j;
    if (y>78 && mod(y-79,10)<floor((y-72)/15)+1) continue;
    rect(ctx,sun,center-dx,y,2*dx,1);
  }
  for (let i=0;i<55;i++) {
    const x=rand()*w,y=rand()*84+51;
    if (abs(x-center)<56) continue;
    let width=rand()*50+10, sign=x>center?-1:1;
    for(let j=0;j<5;j++){
      rect(ctx,j===4?'#ffbb8638':'#ff898525',x+sign*rand()*17,y+j*2,width*(1-j/6),j===4?1:2);
    }
  }
  for (let layer=0;layer<3;layer++) {
    for (let x=0;x<w;x++) {
      const dx=x-center, a=x+layer*130.6;
      const yy=155+layer*7-min(abs(dx)*.31,44)+11*sin(a*.039)+4*sin(a*.11)+2*sin(a*.21)+sin(a*.7)+rand()*2;
      rect(ctx,['#b3438c','#742e87','#431e70'][layer],x,yy,1,horizon+2-yy);
    }
  }
}
function skyline(ctx,w) {
  const rand=randomSeed(39106), center=w/2;
  for (let layer=0;layer<3;layer++) {
    let x=-2;
    while (x<w) {
      const bw=floor(4+rand()*10+layer*5),a=abs(x-center)/200;
      const h=floor((8+rand()*min(1.42,a)*69+(layer===0?8:0))*(.86+.1*layer)),y=horizon-h;
      const c=['#583184','#2b1d5d','#140e35'][layer], accent=rand()<.5?'#66dcff':'#fa63da';
      rect(ctx,c,x,y,bw,h+1);
      rect(ctx,c,x+3,y-3,max(bw-6,1),4);
      const edge=x<center?x+bw-2:x+1;
      if (rand()>.5) rect(ctx,['#f871ac','#a44fbd','#482581'][layer],edge,y,1,h);
      if (h>48 && rand()>.4) {
        const ah=round(rand()*19)+5;
        rect(ctx,c,x+bw*.5,y-ah,1,ah);
        rect(ctx,'#ff88bd',x+bw*.5,y-ah,1,2);
        rect(ctx,c,x+5,y-7,max(2,bw-9),5);
      }
      if(layer>0 && rand()>.53){
        rect(ctx,accent,edge,y,1,h*.6);
        rect(ctx,accent,x+1,y,bw-2,1);
      }
      for (let j=y+4;j<horizon-2;j+=4) {
        if(rand()>.31) for(let i=x+3;i<x+bw-2;i+=4) {
          if(rand()<.55) rect(ctx,rand()<.7?['#ee8cb7','#ec60b2','#7e44ae'][layer]:accent,i,j,2,1);
        }
      }
      x+=bw+floor(rand()*4);
    }
  }
  rect(ctx,gradient(ctx,115,horizon,[[0,'#ff72bc00'],[.93,'#f83b9485'],[1,'#ff6478c4']]),0,110,w,60);
  halo(ctx,center,156,115,'rgba(255,130,82,',.81,.52);
}
function palm(ctx,x,y,h,side) {
  const rand=randomSeed(round(h)*41);
  const dark='#120d2a',light='#32144b';
  const xx=x-side*h*.095, yy=y-h*.76;
  polygon(ctx,dark,x-h*.035,y,x+h*.035,y,xx+h*.011,yy,xx-h*.011,yy);
  for(let j=1;j<14;j++) rect(ctx,light, x+(xx-x)*j/14-h*.015, y-h*.76*j/14,h*.025,1);
  for(let k=0;k<10;k++) {
    const sign=k%2===1?1:-1;
    const reach=(.2+rand()*.27)*(k<2?.45:1), lift=.33-k*.027, droop=.26+rand()*.13;
    const len=h*reach;
    for(let j=0;j<len;j++){
      const p=j/len,dx=xx+sign*j,dy=yy+h*(droop*p*p-1.6*lift*p);
      const extent=h*(.018+sin(PI*p)*(.024+rand()*.078));
      rect(ctx,dark,dx,dy,1,1+extent);
      if(j%3===0) rect(ctx,dark,dx,dy+extent,1,h*.023);
    }
  }
}
function backdrop(canvas,w) {
  const sky=canvas(w+132,horizon+2),city=canvas(w+132,horizon+2);
  starscape(sky.getContext('2d'),sky.width);
  skyline(city.getContext('2d'),city.width);
  return {sky,city};
}

export function createScene(canvas, car, rivals) {
  let bg, prev;
  return function frame(ctx,w,state) {
    const {travel,player,objects,time}=state;
    const boost=state.boost||0;
    if(prev!==w){bg=backdrop(canvas,w);prev=w;}
    ctx.imageSmoothingEnabled=false;
    const center=w/2, gap=min(129,w*.303),scale=gap/129;
    const bend=state.curve*min(92,w*.14);
    const mid=p=>center+bend*(1-p)**2;
    const playerLane=player.x;
    ctx.drawImage(bg.sky,round(-66+bend*.15),0);
    ctx.drawImage(bg.city,round(-66+bend*.42),0);
    const grass=gradient(ctx,horizon,H,[[0,'#961768'],[.18,'#3e124f'],[1,'#140d30']]);
    const asphalt=gradient(ctx,horizon,H,[[0,'#b34078'],[.09,'#6a296c'],[.31,'#39205b'],[.68,'#20173e'],[1,'#130f2a']]);
    rect(ctx,grass,0,horizon,w,H-horizon);
    const roadWidth=gap*1.62;
    const depth=24;
    for(let y=horizon;y<H;y++) {
      const p=max(.002,(y-horizon)/(base-horizon)), z=depth*(1/p-1), q=z+travel;
      const m=mid(p),rw=roadWidth*p;
      const bank=mod(q,12)<6;
      if(mod(q,8)<.33 && p>.06) rect(ctx,'#e839b477',0,y,w,1);
      for(let side of [-1,1]){
        const step=gap*.46*p;
        for (let i=1;i<15;i++) {
          const x=m+side*(rw+i*step);
          if(x<0||x>w)break;
          rect(ctx,'#e744ad65',x,y,max(1,p*2),1);
        }
      }
      const x1=round(m-rw),x2=round(m+rw);
      rect(ctx,asphalt,x1,y,x2-x1,1);
      for(const s of [-1,1]) {
        const edge=m+s*rw;
        rect(ctx,bank?'#ff397e':'#5d2a6e',edge-11*p,y,max(1,22*p),1);
        rect(ctx,bank?'#ffdede':'#f35dbc',edge-3*p,y,max(1,6*p),1);
        rect(ctx,'#c36ace40',m+s*gap*p*1.41-2*p,y,4*p,1);
        if (mod(q,12)<5.6 && p>.04) rect(ctx,'#dfcbff',m+s*gap*p*.5-2.6*p,y,max(1,5.2*p),1);
        rect(ctx,'#10062220',m+s*gap*p*.26-4*p,y,8*p,1);
        rect(ctx,'#10062218',m+s*gap*p*.8-3*p,y,6*p,1);
      }
    }
    halo(ctx,center+bend,horizon,102,'rgba(255,138,111,',.57,.17);

    for(let i=15;i>=-1;i--) {
      const z=i*12-mod(travel,12);
      if(z< -5)continue;
      const p=depth/(depth+z),y=horizon+(base-horizon)*p,m=mid(p);
      const id=i+floor(travel/12);
      for(const s of [-1,1]) {
        const x=m+s*roadWidth*1.17*p;
        if(x< -190||x>w+190)continue;
        if(id%4===1 && p>.06) palm(ctx,x+s*92*p,y,round(306*p),s);
        if(id%2===0) {
          const h=round(p*174);
          rect(ctx,'#180c39',x-3*p,y-h,6*p+1,h);
          rect(ctx,'#fe54b6',x-p,y-h,2*p+1,h*.47);
          const e=x-s*h*.22;
          rect(ctx,'#180c39',min(x,e)-p*2,y-h,h*.22+4*p,6*p+1);
          rect(ctx,'#78faff',min(x,e),y-h+3*p,h*.22,3*p+1);
          halo(ctx,(e+x)/2,y-h+4*p,30*p,'rgba(21,218,255,',.63,.5);
        } else {
          const b=p*29;
          rect(ctx,'#180e37',x-p*2,y-b*1.46,4*p,b*1.46);
          rect(ctx,'#29104a',x-b*.52,y-b*1.8,b*1.04,b*1.12);
          for(let j=0;j<2;j++) {
            const x0=x+(j-.5)*b*.42;
            polygon(ctx,'#ffac51',x0+s*b*.23,y-b*1.61,x0,y-b*1.61,x0-s*b*.25,y-b*1.24,x0,y-b*.89,x0+s*b*.23,y-b*.89,x0-s*b*.014,y-b*1.24);
          }
        }
      }
    }
    function vehicle(x,y,img,p,tilt=0,hero=false) {
      const cw=round(89*p*scale),ch=round(cw*img.height/img.width);
      if(cw<3)return;
      ctx.save();
      ctx.translate(round(x),round(y));
      ctx.fillStyle='#0c0325c5';
      ctx.beginPath();ctx.ellipse(0,0,cw*.58,ch*.18,0,0,PI*2);ctx.fill();
      halo(ctx,0,1,cw*.7,hero&&boost?'rgba(0,247,255,':'rgba(255,0,101,',.75,.17);
      ctx.transform(1,0,-tilt*.1,1,0,0);
      ctx.drawImage(img,-round(cw/2),-ch,cw,ch);
      for(const side of [-1,1]){
        halo(ctx,cw*.308*side,-ch*.36,cw*.23,'rgba(255,0,61,',.65,.46);
        if(hero && boost){
          const x=side*cw*.247, len=cw*(.13+.14*cos(time*50+side)**2);
          polygon(ctx,'#07b5ff',x-5,-3,x+5,-3,x,len);
          polygon(ctx,'#cdffff',x-3,-3,x+3,-3,x,len*.76);
        }
      }
      ctx.restore();
    }
    for (const o of [...objects].sort((a,b)=>b.z-a.z)) {
      if(o.done||o.z< -6 || o.z>209)continue;
      const p=depth/(depth+o.z),x=mid(p)+gap*p*o.lane,y=horizon+(base-horizon)*p;
      if (o.kind==='car') vehicle(x,y,rivals[o.color%rivals.length],p);
      else {
        const r=max(2,16*p*scale),cy=y-r*1.8+sin(time*5+o.z*.05)*r*.22;
        halo(ctx,x,cy,r*2.5,'rgba(0,255,254,',.97);
        halo(ctx,x,y,r*1.45,'rgba(42,211,255,',.77,.28);
        for(const [a,c] of [[1.1,'#0c466a'],[.95,'#a8ffff'],[.77,'#00edf9'],[.42,'#167ca8']]){
          polygon(ctx,c,x,cy-r*a*1.24,x+r*a,cy,x,cy+r*a*1.24,x-r*a,cy);
        }
      }
    }
    const px=center+playerLane*gap;
    if(!(state.invulnerable>.25 && floor(state.invulnerable*8)%2)) vehicle(px,base,car,1,player.target-player.x,true);
    if (boost) {
      for(let i=0;i<26;i++){
        let p=mod(i*.373+travel*.012,1);
        let a=center+(i%2?1:-1)*w*(.24+mod(i*.152,1)*.37);
        let y=horizon+p*186;
        rect(ctx,'#61f8ff9a',a,y,1,10*p);
      }
    }
    for(const fx of state.sparks||[]){
      const t=1-fx.life/.52;
      for(let j=0;j<14;j++) {
        const u=j*2*PI/14;
        rect(ctx,fx.hit?(j%2?'#ff387a':'#ffda59'):(j%2?'#54faff':'#fff'),center+fx.x*gap+cos(u)*t*68,base-20+sin(u)*t*48+t*10,4*(1-t),5*(1-t));
      }
    }
    if(state.flash)rect(ctx,'rgba(255,40,79,'+state.flash+')',0,0,w,H);
  };
}

// Short looping attract mode for the title screen and the profile artwork.
export function showcase(t) {
  const phase=mod(t,4.8)/4.8, travel=phase*192, objects=[];
  for (const [lane,z,color] of [[1,20,0],[-1,71,1],[1,130,2],[-1,179,0]]) {
    objects.push({kind:'car',lane,z:mod(z-travel+6,192)-6,color});
  }
  for(let i=0;i<6;i++) objects.push({kind:'gem',lane:0,z:mod(i*32+26-travel,192)});
  return {travel,objects,time:phase*PI*8/5,curve:.28*sin(phase*PI*2-.3),player:{x:0,target:0}};
}
