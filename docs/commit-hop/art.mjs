// Scenery is drawn in pixel coordinates, cached in layers and scrolled at
// different speeds. No external artwork, tracking or network calls.
const {sin,cos,PI,round,floor,sqrt,max,min,abs}=Math;
const clamp=v=>min(1,max(0,v));
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function block(g,c,x,y,w=1,h=1){
  g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));
}
function ramp(g,y1,y2,colors){
  const r=g.createLinearGradient(0,y1,0,y2);
  colors.forEach((c,i)=>r.addColorStop(i/(colors.length-1),c));
  return r;
}
function glow(g,x,y,r,rgb,a=1){
  const c=g.createRadialGradient(x,y,0,x,y,r);
  c.addColorStop(0,'rgba('+rgb+','+a+')');
  c.addColorStop(.4,'rgba('+rgb+','+(a*.44)+')');
  c.addColorStop(1,'rgba('+rgb+',0)');
  block(g,c,x-r,y-r,r*2,r*2);
}
function disc(g,c,x,y,r){
  for(let j=-r;j<=r;j++){
    const d=round(sqrt(r*r-j*j));block(g,c,x-d,y+j,2*d+1);
  }
}
function sky(g,w,h,night){
  const rand=random(371),sunX=round(w*.67),sunY=round(h*.30),r=round(h*.129);
  block(g,ramp(g,0,h*.75,night?['#101137','#292065','#5d448e','#c07496','#eda37d']:['#298cca','#65d2e6','#ffeaab','#ffb785','#ff986f']),0,0,w,h);
  if(night){
    for(let j=0;j<w*.36;j++){
      const x=rand()*w,y=rand()*h*.55;
      block(g,rand()>.4?'#f9dcfc':'#8d9bd5',x,y);
      if(j%17===0){glow(g,x,y,6,'126,200,255',.7);block(g,'#ffe6fc',x-1,y,3);block(g,'#ffffff',x,y-1,1,3);}
    }
  }
  glow(g,sunX,sunY,r*4.7,night?'81,211,255':'255,179,81',.6);
  glow(g,sunX,sunY,r*2.45,night?'146,235,255':'255,227,96',.84);
  glow(g,sunX,sunY,r*1.29,night?'219,255,255':'255,249,162',1);
  disc(g,night?'#ebfffb':'#fffde0',sunX,sunY,r);
  if(night)for(let j=0;j<11;j++){
    const a=rand()*PI*2,d=rand()*r*.83;
    disc(g,'#d4f2e9',sunX+cos(a)*d,sunY+sin(a)*d,1+floor(rand()*r*.115));
  }
  // Banked, stepped clouds with a sunlit rim.
  for(let i=0;i<26;i++){
    const x=round(rand()*(w+60))-30,y=floor((.09+rand()*.38)*h);
    if(abs(x-sunX)<r*1.5 && abs(y-sunY)<r*.95)continue;
    const s=rand()*.8+.3, cw=round((36+45*rand())*s),ch=round((5+rand()*13)*s);
    const alpha=.35+rand()*.39;
    g.globalAlpha=alpha;
    for(let j=0;j<cw;j+=2){
      const t=j/cw,b=round((sin(t*PI)**2*(.72+.25*sin(t*16)+.13*cos(t*29)))*ch/2)*2;
      block(g,night?'#9773bf':'#ffefc2',x+j,y-b,2,b+1);
      if(b>2)block(g,night?'#b593d5':'#fffada',x+j,y-b,2,2);
      if(b>4)block(g,night?'#665893':'#ffca91',x+j,y-2,2,3);
    }
    block(g,night?'#ba91c9':'#fff4bd',x+cw*.24,y+3,cw*.8,1);
    g.globalAlpha=1;
  }
}
const period=1152;
function mountain(g,h,night){
  const rng=random(823);
  const ridge=(x,offset)=>{
    const t=2*PI*x/period;
    return h*(.49+.073*sin(t*5+offset)+.038*cos(t*12+offset*3)+.018*sin(t*24)+.009*sin(t*37)+.005*cos(t*73));
  };
  for(let j=0;j<2;j++){
    const color=ramp(g,h*.33,h*.76,night?(j?['#382f6e','#7668af']:['#5e539b','#dd9fb2']):(j?['#548c9b','#91c9ba']:['#aca6a2','#ffe0ae']));
    for(let x=0;x<period;x++){
      const y=round(ridge(x,1.54*j+.21)+j*h*.11+rng()*2);
      block(g,color,x,y,1,h-y);
      const light=ridge(x-3,1.54*j+.21)-y+j*h*.11;
      if(light>0) block(g,night?'#dacffc41':'#ffe8bc6e',x,y+1,1,light*5+rng()*5);
      if(y<h*.425 && j===0){
        const snow=round((h*.432-y)*(.44+.19*sin(x*.18)+.18*rng()));
        block(g,night?'#c2c0ec':'#fff3db',x,y,1,max(0,snow));
      }
    }
  }
}
function pine(g,x,y,h,c,tip,rand){
  const base=round(h*.022)+1;
  block(g,c,x-floor(base/2),y-h,base,h);
  const lobes=5;
  for(let i=0;i<lobes;i++){
    const top=y-h+h*.141*i, size=round(h*(.218+.021*i)), reach=h*(.046+i*.024);
    for(let j=0;j<size;j++){
      const a=j/size;
      const tw=max(0,round(reach*(a**1.42)*(.81+rand()*.32)));
      block(g,c,x-tw,top+j,tw*2+1,1);
      if(tw>1&&rand()>.32)block(g,tip,x-tw,top+j,max(1,tw*.22),1);
    }
  }
}
function woods(g,h,night,front){
  const rand=random(front?681:22),hi=front?.785:.72;
  const edge=x=>round(h*(hi+.042*sin(x*PI*8/period)+.026*cos(x*PI*18/period)+.012*sin(x*PI*34/period)));
  const dark=night?(front?'#101b3e':'#254272'):(front?'#115059':'#3b9191');
  const tip=night?(front?'#233363':'#406990'):(front?'#208078':'#73b99a');
  for(let x=0;x<period;x++)block(g,dark,x,edge(x),1,h);
  for(let x=0;x<period;x+=round(3+rand()*(front?13:6))){
    const ht=round(h*(front?.06+.22*rand():.04+.15*rand()));
    pine(g,x,edge(x)+5,ht,dark,tip,rand);
  }
  block(g,ramp(g,h*.55,h,night?['#26468600','#1d386432','#0d1f32b0']:['#ffe18900','#91deab31','#0c4c4eba']),0,h*.5,period,h);
  if(front){
    for(let i=0;i<23;i++){
      let x=round(rand()*period);
      const ht=h*(.18+rand()*.34);
      pine(g,x,h+4,ht,night?'#09172e':'#0b3946',night?'#18274f':'#13565a',rand);
    }
  }
}
function terrain(surface,w,h,night){
  return [sky,mountain,woods,woods].map((fn,i)=>{
    const c=surface(i?period:w,h),g=c.getContext('2d');
    if(!i)fn(g,w,h,night);
    else fn(g,h,night,i===3);
    return c;
  });
}
function paintLayers(g,layers,w,x){
  layers.forEach((l,i)=>{
    if(!i)g.drawImage(l,0,0);
    else{
      const shift=((round(x*[0,.054,.14,.28][i])%period)+period)%period;
      for(let a=-shift;a<w;a+=period)g.drawImage(l,a,0);
    }
  });
}
const faces=['#143131','#075139','#0c7e44','#18ae50','#50d863'];
const edges=['#254245','#146946','#269856','#42c75b','#92ef80'];
function flower(g,x,y,c){
  block(g,'#236d42',x,y-6,1,6);block(g,'#49ce64',x-2,y-3,2);
  block(g,c,x-1,y-7,3,4);block(g,c,x-2,y-6,5,2);
  block(g,'#ffbe3a',x,y-6,1,2);
}
function island(g,x,y,p,h,finish){
  const rng=random(3343+p.i),w=p.width,T=14;
  // A row of grass crowns the contribution squares. Recessed darker squares
  // keep their grid legible even where the tops of adjacent tiles touch.
  block(g,'#071e2d',x-1,y-1,w+2,h-y+2);
  for(let i=0;i<w/T;i++){
    const xx=x+i*T;
    for(let j=0;y+j*T<h;j++){
      const yy=y+j*T;
      const level=Number(p.levels[(i+3*j)%p.levels.length]);
      const tone=clamp((3-j+min(2,level)+floor(rng()*2)-1)/4);
      const k=round(tone*4);
      block(g,faces[k],xx+1,yy+1,12,12);
      block(g,edges[k],xx+2,yy+1,10,2);
      block(g,'#062e2d4f',xx+1,yy+11,12,2);
      if(j>1&&rng()>.54)block(g,edges[k],xx+2,yy+3,2,2);
    }
    block(g,'#6ce45c',xx,y,T-1,5);
    block(g,'#c6ff80',xx,y,T-1,2);
    for(let j=0;j<4;j++){
      let a=xx+floor(rng()*11);
      block(g,'#4bc253',a,y+5,2+rng(),1+rng()*3);
      if(rng()>.55)block(g,'#8deb62',a,y-1,2,1+floor(rng()*3));
    }
    if(i!==0&&i!==w/T-1&&rng()>.74)flower(g,xx+5,y,rng()>.55?'#fff8f5':'#ff9097');
  }
  for(let i of [-1,1]){
    const x0=i===-1?x:x+w-2;
    const len=round(9+rng()*26);
    block(g,'#075d40',x0,y+2,2,len);
    for(let j=3;j<len;j+=3){
      block(g,j%2?'#28924b':'#63d24d',x0-1+i*(j%2?2:-1),y+j,4,3);
    }
  }
  if(finish){
    const ax=x+w*.61;
    block(g,'#142a35',ax-1,y-60,4,60);
    block(g,'#e5ffcc',ax,y-60,2,60);
    for(let r=0;r<4;r++)for(let k=0;k<6;k++)block(g,(r+k)%2?'#112535':'#feffdf',ax+2+k*5,y-60+r*5,5,5);
  }
}
function star(g,x,y,t){
  y=round(y+sin(t*4)*1.4);x=round(x);
  glow(g,x,y,19,'255,185,28',.74);
  const rows=[1,2,2,3,3,9,8,7,6,5,5,6,6,6,3];
  for(let j=0;j<rows.length;j++){
    const l=rows[j];
    for(let i=-l;i<=l;i++){
      if(j>10&&abs(i)<j-10)continue;
      if(j===14&&abs(i)<5)continue;
      const border=abs(i)===l||j===0||j===5&&abs(i)>2||j>=12&&abs(i)<=j-9;
      block(g,border?'#ad5317':j-i*.4>9?'#ffa721':j-i*.4>5?'#ffda33':'#fff99b',x+i,y+j-7);
    }
  }
  block(g,'#ffffed',x-2,y-3,2,4);block(g,'#ffffed',x-3,y-2,4,1);
  const pulse=round(1.4+sin(t*7));
  block(g,'#fffde3',x+8-pulse,y-7,pulse*2+1);block(g,'#fffde3',x+8,y-7-pulse,1,pulse*2+1);
}
function sparkle(g,x,y,c,k){
  block(g,c,x-k,y,k*2+1);block(g,c,x,y-k,1,k*2+1);
}
export function painter(surface,bunny) {
  let layers,buffer,cached;
  const platforms=new Map();
  return function draw(g,w,h,f){
    const {view,x,y,clock,frame,land,night,fx=[],alpha=1}=f;
    if(cached!==w+h*2000){
      layers=[false,true].map(n=>terrain(surface,w,h,n));
      platforms.clear();buffer=surface(w,h);cached=w+h*2000;
    }
    g.imageSmoothingEnabled=false;
    if(night<1)paintLayers(g,layers[0],w,view);
    if(night===1)paintLayers(g,layers[1],w,view);
    if(night>0&&night<1){
      paintLayers(buffer.getContext('2d'),layers[1],w,view);
      g.globalAlpha=night;g.drawImage(buffer,0,0);g.globalAlpha=1;
      g.globalAlpha=night*(1-night)*.86;
      block(g,ramp(g,0,h*.73,['#ce7af500','#ff7347','#fb852500']),0,0,w,h);
      g.globalAlpha=1;
    }
    // Tiny high gulls cross the sky. At night the fireflies are brighter.
    if(night<.88){
      g.globalAlpha=(1-night)*.8;
      for(let i=0;i<5;i++){
        const bx=w*.48+sin(i*7)*37-((view*.035)%w),by=h*.276+cos(i*4)*11+sin(clock*2+i)*2;
        const xx=(bx+w)%w;
        block(g,'#254a67',xx-1,by,3);
        const dy=sin(i+clock*5)>.2?-1:1;
        block(g,'#254a67',xx-3,by+dy,2);block(g,'#254a67',xx+2,by+dy,2);
      }
      g.globalAlpha=1;
    }
    for(let i=0;i<round(w/16);i++){
      let px=((i*59.7-view*.41+w*25)%w)+sin(i+clock*1.3)*4;
      const py=h*(.36+.46*abs(cos(i*7)))+sin(i*3+clock*1.6)*5;
      const light=.5+.5*cos(i*77+clock*2);
      g.globalAlpha=.25+light*.7;
      if(night>.2)glow(g,px,py,6,'145,255,174',light*.76);
      block(g,'#fcffb4',px,py,light> .87?2:1);
    }
    g.globalAlpha=1;
    for(const p of land) {
      const sx=round(p.x-view);
      if(sx>w+16||sx+p.width+p.gap< -20)continue;
      if(!platforms.has(p)){
        const tile=surface(p.width+16,max(1,h-p.y+68));
        island(tile.getContext('2d'),8,68,p,tile.height,p.finish);
        platforms.set(p,tile);
      }
      g.drawImage(platforms.get(p),sx-8,p.y-68);
      if(!p.finish&&!f.taken?.has(p.i)&&p.starX-view>x-view-12) star(g,p.starX-view,p.starY,clock+p.i);
    }
    for(const e of fx) {
      const age=clock-e.time,u=age/.55;
      if(u<0||u>=1)continue;
      for(let j=0;j<9;j++){
        const isStar=e.kind==='star',a=PI*2*j/9;
        const px=e.x-view+cos(a)*u*32,py=e.y+sin(a)*u*(isStar?26:8)-sin(u*PI)*17;
        const shade=isStar?(j%2?'#fffeca':'#ffd23b'):(j%2?'#c1fa7e':'#fffbcc');
        g.globalAlpha=1-u;
        if(isStar)sparkle(g,px,py,shade,round(2*(1-u)));
        else block(g,shade,px,py,3,2);
      }
    }
    g.globalAlpha=alpha;
    const px=round(x-view);
    if(frame!==5&&frame!==6)block(g,'#06242285',px-10,y,20,2);
    g.drawImage(bunny,frame*36,0,36,36,px-18,round(y)-36,36,36);
    g.globalAlpha=1;
  };
}
