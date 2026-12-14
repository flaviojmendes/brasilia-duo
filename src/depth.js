// Camera looks down the Z axis. At z=0 the projection is exactly the physics
// coordinate system, including during jumps, camera easing and screen shake.
const tau = Math.PI * 2;
const mix = (a,b,t) => a+(b-a)*t;
const noise = i => Math.sin(i*173.75)*.5+.5;

const farEdge = 1150;
const focalLength = width => Math.max(830, width*.92);
export function skylineOffset(width) {
  const f = focalLength(width);
  return f*.365*farEdge/(f+farEdge);
}

export function makeCamera(ctx, ground, theme, focus) {
  const m = ctx.getTransform();
  const width = ctx.canvas.width/m.a;
  const left = -m.e/m.a;
  const focal = focalLength(width);
  const cx = focus ?? left + width*.57;
  const cy = ground - focal*.365;
  const project = (x,y,z) => {
    const k = focal/(focal+z);
    return [cx+(x-cx)*k, cy+(y-cy)*k];
  };
  function face(color, ...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...project(...p));
    ctx.closePath();
    ctx.fill();
  }
  function beam(color, size, a, b) {
    ctx.beginPath();
    ctx.moveTo(...project(...a));
    ctx.lineTo(...project(...b));
    ctx.strokeStyle = color;
    ctx.lineWidth = size*focal/(focal+(a[2]+b[2])/2);
    ctx.stroke();
  }
  function plane(z,paint) {
    const k = focal/(focal+z);
    ctx.save();
    ctx.translate(cx*(1-k),cy*(1-k));
    ctx.scale(k,k);
    paint();
    ctx.restore();
  }
  function box(x,y,z,w,h,d,top,front,side) {
    const edge = x>cx ? x : x+w;
    face(side,[edge,y,z],[edge,y,z+d],[edge,y+h,z+d],[edge,y+h,z]);
    if (y>cy) face(top,[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]);
    ctx.fillStyle = front;
    const [u,v] = project(x,y,z);
    const k = focal/(focal+z);
    ctx.fillRect(u,v,w*k,h*k);
  }
  return {ctx,ground,theme,project,face,beam,plane,box,cx,cy,left,right:left+width,focal};
}

function gradient(ctx,y0,y1,...colors) {
  const g=ctx.createLinearGradient(0,y0,0,y1);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}

// Several hundred world units separate the skyline, lakeshore, promenade
// and playable lane. Their relative motion comes from the same camera.
export function promenade(cam,time,tree) {
  const {ctx,ground:y,theme,project,face,plane,box,focal}=cam;
  const sunset = theme==='sunset', warm=sunset||theme==='golden';
  const far=farEdge, top=project(0,y,far)[1];
  const margin=(cam.right-cam.left)*far/focal+180;
  const a=cam.left-margin,b=cam.right+margin;
  face(gradient(ctx,top,y,...(sunset ? ['#ffb48d','#b56180','#4a467d'] :
    warm ? ['#efbc76','#ab9760','#466964'] : ['#b2d887','#79bc67','#218576'])),
    [a,y,far],[b,y,far],[b,y,0],[a,y,0]);
  if (sunset) {
    for(let i=0;i<110;i++){
      const depth=130+noise(i*3)*1000;
      const x=cam.left+((i*149+Math.sin(time+i)*13)%(cam.right-cam.left+300))-150;
      ctx.fillStyle=i%4?'#ffe6ca61':'#fff4bfbd';
      ctx.fillRect(x,project(x,y,depth)[1],8+noise(i)*48,1.4);
    }
    return;
  }
  ctx.save();
  for(const z of [960,675]){
    ctx.globalAlpha=1;
    const start=Math.floor(a/320)*320;
    for(let x=start;x<b;x+=320){
      const u=project(x,y,z)[0];
      if(u<cam.left-140 || u>cam.right+140) continue;
      const h=65+noise(x)*99;
      if(theme==='morning' && z===960){
        box(x,y-h,z,152,h,115,'#fff6df',warm?'#b68376':'#89b7c8','#587699');
        for(let i=9;i<h-8;i+=18) box(x+3,y-h+i,z-4,145,7,5,'#cbdadc','#437893','#60859b');
      }
      if(z===675 || theme==="midday") plane(z,()=>{ctx.fillStyle="#23596155";ctx.beginPath();ctx.ellipse(x+27,y,65,10,0,0,tau);ctx.fill();});
      if(z===675 || theme==='midday') plane(z,()=>tree(x+40,y,.52+noise(x+z)*.48));
    }
  }
  ctx.restore();
  const haze=warm?'255,202,157':'197,234,244';
  ctx.fillStyle=gradient(ctx,top-125,top+93,'rgba('+haze+',0)','rgba('+haze+',.67)','rgba('+haze+',.54)');
  ctx.fillRect(cam.left,top-125,cam.right-cam.left,218);
  // A quiet park strip separates the city from the playable lane.
  face(warm?'#efd092':'#bcd890',[a,y,325],[b,y,325],[b,y,385],[a,y,385]);
}

function flowers(cam,x,y,z,seed) {
  const {ctx,project}=cam;
  const [u,v]=project(x,y,z);
  for(let j=-2;j<=2;j++){
    const dx=j*(3+noise(seed+j)*3);
    const h=4+noise(seed*13+j)*9;
    ctx.fillStyle=['#347958','#619d3f','#b7da54'][Math.abs(j)];
    ctx.beginPath();
    ctx.moveTo(u-3,v);ctx.quadraticCurveTo(u+dx*.5,v-h*.9,u+dx,v-h);
    ctx.lineTo(u+3,v);ctx.fill();
    if(j===1&&seed%3!==0){
      ctx.fillStyle=seed%2?'#fff5cd':'#ffb534';
      ctx.beginPath();ctx.arc(u+dx,v-h,2.4,0,tau);ctx.fill();
    }
  }
}

// Extrude the actual collider, including its slope. The lip sits slightly
// nearer the viewer than the running lane to leave room for contact shadows.
export function deck(cam,s,bottom,kind='solid') {
  const {ctx,face,beam,project,cx,cy}=cam;
  const solid=kind==='solid',grass=s.style==='grass',wood=kind==='raft';
  const start=s.x===0 && solid ? -240 : s.x,end=s.x+s.w;
  const y0=s.y+(s.slope==='up'?s.h:0), y1=s.y+(s.slope==='down'?s.h:0);
  const near=solid?-47:-15,far=solid?144:50;
  const at=(x,z,dy=0)=>[x,mix(y0,y1,(x-start)/s.w)+dy,z];
  const top=(color,x1,x2,z1,z2)=>face(color,at(x1,z1),at(x2,z1),at(x2,z2),at(x1,z2));
  const edge=(color,dy,h)=>face(color,at(start,near,dy),at(end,near,dy),at(end,near,dy+h),at(start,near,dy+h));
  const [u,v]=project(...at(start,near)), [r,t]=project(...at(end,near));
  const h=solid?Math.max(1,bottom-Math.min(y0,y1)):s.h||14;
  const side=start>cx?start:end;
  const low=(x,z)=>[x,solid?bottom:s.y+h,z];
  if(!s.slope && !(side===start ? s.joinLeft : s.joinRight))face(grass?'#723647':wood?'#793a26':'#536783',at(side,near),at(side,far),low(side,far),low(side,near));
  const surface=grass?['#91453c','#bf613b','#6c3541','#382b45']:wood?['#c4773e','#804124']:['#7c95aa','#bcc9cd','#7694ac','#455779'];
  face(gradient(ctx,Math.min(v,t),Math.min(v,t)+Math.min(h,320),...surface),
    at(start,near),at(end,near),low(end,near),low(start,near));
  if(grass){
    ctx.save();
    ctx.beginPath();ctx.rect(u,v,r-u,bottom-v+50);ctx.clip();
    ctx.globalAlpha=.4;
    for(let row=0;row<5;row++){
      for(let x=u-38+row%2*34;x<r;x+=66){
        const k=Math.round((x-u)*3)+row*8;
        const yy=v+row*54;
        ctx.fillStyle=['#58243838','#ffab6138','#78274645'][Math.abs(k)%3];
        ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+66,yy);
        ctx.lineTo(x+48,yy+40);ctx.lineTo(x+12,yy+55);ctx.fill();
        ctx.fillStyle='#ffbf7545';
        ctx.beginPath();ctx.ellipse(x+25,yy+28,3+noise(k)*8,3,-.25,0,tau);ctx.fill();
      }
    }
    ctx.restore();
    edge('#552d3b',0,24);edge('#257657',0,17);edge('#80bd3f',0,9);
  } else {
    if(s.style==='azulejo'){
      ctx.save();
      ctx.beginPath();ctx.rect(u,v,r-u,Math.min(h,165));ctx.clip();
      for(let i=0;i<(r-u)/28;i++)for(let j=0;j<6;j++){
        const x=u+28*i,y=v+28*j;
        ctx.fillStyle='#fff9e6';ctx.fillRect(x,y,28,28);
        ctx.fillStyle=['#186398','#2a989b','#ffbe38'][(i+j*2)%3];
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+28,y+28);
        ctx.lineTo(x+(j%2)*28,y+((j+1)%2)*28);ctx.fill();
      }
      ctx.restore();
    } else if(solid&&!s.slope){
      for(let x=start+54;x<end;x+=54){
        beam('#25395744',1.4,at(x,near),low(x,near));
        beam('#ffffff55',1,at(x+1.6,near),low(x+1.6,near));
      }
    }
    edge('#26355255',0,solid?18:12);edge(wood?'#c06a30':'#f5f3df',0,solid?10:7);
    if(!solid)edge(s.accent|| (wood?'#87442f':'#27a9ae'),5,4);
  }
  if(Math.max(y0,y1)<cy)return;
  const colors=grass?['#4a954f','#92ce48','#cced73']:wood?['#a15e36','#ffbd6f']:['#92b8c5','#f1f3df','#fff9de'];
  top(gradient(ctx,project(...at(start,far))[1],v,...colors),start,end,near,far);
  if(grass){
    top('#e6df8755',start,end,-20,47);
    for(let x=start+9,i=0;x<end-8;x+=58,i++){
      const z=60+noise(i*2)*65;
      flowers(cam,x,y0,z,i);

      const [px,py]=project(x,y0,noise(i*7)*38);
      ctx.fillStyle=i%3?'#ffffa982':'#589b4788';
      ctx.beginPath();ctx.ellipse(px,py,3+noise(i)*7,1.3,0,0,tau);ctx.fill();
    }
  } else {
    for(let x=start;x<=end;x+=wood?16:54)beam(wood?'#824229':'#54748366',1.2,at(x,near),at(x,far));
    top(wood?'#fbd596':'#ffffffae',start,end,far-5,far);
    if(solid)top('#ffffff80',start,end,64,67);
  }
  beam(grass?'#dcff83':'#fffbe6',2,at(start,near),at(end,near));
}

// A surface of revolution, tessellated into quads. Each ring is [height,
// radius]. Sort the strips by depth and shade them with the same sun.
function lathe(cam,x,y,z,rings,glass=false) {
  const strips=[];
  for(let i=0;i<32;i++){
    const a=tau*i/32, b=tau*(i+1)/32;
    const point=([h,r],angle)=>[x+r*Math.cos(angle),y-h,z+r*Math.sin(angle)];
    for(let j=1;j<rings.length;j++){
      const lo=rings[j-1],hi=rings[j];
      const mid=(a+b)*.5;
      const light=Math.max(0,Math.cos(mid+.65)*.7+(lo[1]-hi[1])/Math.hypot(hi[0]-lo[0],hi[1]-lo[1])*.7);
      const color=glass?'hsl(199 57% '+(32+light*31)+'%)':'hsl(207 39% '+Math.min(99,76+light*23)+'%)';
      strips.push({z:Math.sin(mid)*(lo[1]+hi[1]),color,pts:[point(lo,a),point(lo,b),point(hi,b),point(hi,a)]});
    }
  }
  strips.sort((a,b)=>b.z-a.z);
  for(const strip of strips){
    cam.face(strip.color,...strip.pts);
    cam.ctx.strokeStyle=strip.color;cam.ctx.lineWidth=.85;cam.ctx.stroke();
  }
}

export function monument(cam,dec) {
  const {box,beam,face}=cam;
  const {x,y,kind}=dec;
  const z=320;
  if(kind==='itamaraty'){
    // Recessed glazing and a deep arcade above the reflecting pool.
    const {ctx,plane}=cam;
    box(x-360,y,z-168,720,8,312,'#62b4be','#e2eee4','#6193a3');
    box(x-286,y-161,z+55,572,161,135,'#fff0cc','#31566b','#254454');
    for(let i=-276;i<280;i+=19)
      beam('#93c7ca',2,[x+i,y-150,z+52],[x+i,y,z+52]);
    box(x-305,y-172,z,610,14,206,'#ffefcc','#bb8f69','#926c55');
    plane(z,()=>{
      for(let i=-300;i<300;i+=50){
        const u=x+i;
        ctx.fillStyle='#edc693';
        ctx.beginPath();ctx.moveTo(u,y);ctx.lineTo(u,y-167);
        ctx.lineTo(u+50,y-167);ctx.lineTo(u+50,y);ctx.lineTo(u+47,y);
        ctx.bezierCurveTo(u+47,y-205,u+3,y-205,u+3,y);
        ctx.fill();
      }
    });
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      const u=x-150+Math.cos(a)*20,v=y-30+Math.sin(a)*20;
      box(u-14,v-13,z-98+i*4,28,26,13,'#fff','#f6f0dc','#9ab1bd');
    }
    return true;
  }
  if(!['museu','catedral','congresso','superquadra','alvorada'].includes(kind))return false;
  const radius=kind==='museu'?207:kind==='alvorada'?320:246;
  box(x-radius,y,z-173,2*radius,Math.max(28,cam.ground-y+12),337,'#d7e6e3','#a0b7bc','#648599');
  if(kind==='museu'){
    const rings=Array.from({length:11},(_,i)=>[162*Math.sin(i*tau/40),176*Math.cos(i*tau/40)]);
    lathe(cam,x,y,z,rings);
    box(x-51,y-36,z-176,96,36,14,'#adc7d7','#1b4967','#12374a');
    for(let pass=0;pass<2;pass++)for(let i=0;i<26;i++){
      const p=t=>[x-226+451*t,y-6-88*t,z-57-179*Math.sin(Math.PI*t)];
      if(!pass){beam('#8ca6c0',14,p(i/26),p((i+1)/26));continue;}
      const q=t=>{const v=p(t);v[1]-=5;return v;};
      beam('#fffdf3',10,q(i/26),q((i+1)/26));
    }
  } else if(kind==='catedral'){
    const rings=[[0,183],[55,119],[105,76],[155,58],[191,62],[231,79],[270,105]];
    lathe(cam,x,y,z,rings.slice(0,5),true);
    for(let pass=0;pass<2;pass++)for(let i=0;i<16;i++){
      const a=i*tau/16;
      const point=([h,r])=>[x+Math.cos(a)*r,y-h,z+Math.sin(a)*r];
      for(let j=1;j<rings.length;j++){
        const p=point(rings[j-1]),q=point(rings[j]);
        if(Math.sin(a)>.1&&j<5)continue;
        if(!pass){beam('#7f9bb2',15,p,q);continue;}
        p[0]+=3;q[0]+=3;
        beam('#fffdf6',10,p,q);
      }
    }
    // Freestanding campanile with four suspended bronze bells.
    box(x-250,y-166,z,12,166,19,'#fff','#fff9ed','#9ab0ba');
    for(let i=0;i<4;i++){
      const h=161-i*30;
      box(x-250,y-h,z-4,56,6,18,'#fff','#fff9ed','#9ab0ba');
      lathe(cam,x-216,y-h+26,z,[[0,14],[6,10],[17,8],[21,2]]);
      beam('#88633e',4,[x-216,y-h+23,z-13],[x-216,y-h+31,z-13]);
    }
    beam('#fff',5,[x,y-207,z],[x,y-316,z]);
    beam('#fff',5,[x-19,y-294,z],[x+19,y-294,z]);
  } else if(kind==='congresso'||kind==='superquadra'){
    const tall=kind==='congresso';
    for(const offset of tall?[-60,12]:[-212]){
      const w=tall?48:424,h=tall?344:162;
      if(!tall){
        for(let k=12;k<w;k+=52)box(x+offset+k,y-33,z+12,9,33,12,'#fff','#f1f0df','#789299');
        box(x+offset,y-h-5,z-12,w,6,112,'#fff','#ffffef','#8b9b9e');
      }
      box(x+offset,y-h,z,w,tall?h:h-32,96,'#ffffff','#edeae1','#7993a6');
      for(let j=10;j<h-30;j+=tall?10:21)
        box(x+offset+5,y-h+j,z-2,w-10,tall?7:14,3,'#bde6ea','#376684','#506878');
      if(!tall)for(let k=0;k<422;k+=30)box(x+offset+k,y-h,z-4,5,h-32,7,'#fff','#fffeea','#a5b5c3');
    }
    if(tall){
      box(x-232,y-42,z-130,464,42,183,'#fff','#e8ece6','#7091a6');
      lathe(cam,x-128,y-42,z-72,[[0,82],[14,76],[27,58],[34,36],[37,0]]);
      lathe(cam,x+129,y-42,z-72,[[0,18],[10,51],[24,72],[47,93],[50,93],[49,0]]);
    }
  } else if(kind==='alvorada'){
    box(x-280,y-120,z,560,120,100,'#e1faff','#42748b','#2d506b');
    for(let j=0;j<3;j++)
      box(x-280,y-95+j*35,z-3,560,4,8,'#a8e3f2','#97bfca','#538793');
    cam.plane(z-28,()=>{
      const c=cam.ctx;
      c.fillStyle='#fffbea';
      for(let i=-280;i<280;i+=80){
        const u=x+i+40;
        c.beginPath();c.moveTo(u,y-122);
        c.bezierCurveTo(u+2,y-87,u+16,y-30,u+40,y-24);
        c.quadraticCurveTo(u+4,y-22,u,y+6);
        c.quadraticCurveTo(u-4,y-22,u-40,y-24);
        c.bezierCurveTo(u-16,y-30,u-2,y-87,u,y-122);
        c.fill();
      }
    });
    box(x-300,y-129,z-50,600,10,160,'#fff','#fffae7','#658291');
  }
  return true;
}

export function shadow(cam,x,y,width,length) {
  const {ctx,project}=cam;
  const [u,v]=project(x-width*.34,y,length);
  ctx.save();
  ctx.translate(u,v);
  ctx.scale(width,Math.max(3,length*.24));
  const g=ctx.createRadialGradient(0,0,.12,0,0,1);
  g.addColorStop(0,'#1e254568');g.addColorStop(1,'#21384800');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

// Front row of plants passes the lens faster than the ground. Keep a clear
// band under the players even when the camera tracks a high jump.
export function foreground(ctx,camX,ground,width,height,time,theme) {
  const edge=Math.max(ground+146,height+16);
  if(edge>height+100)return;
  const offset=camX*1.38;
  const colors=theme==='sunset'?['#322947','#5a3f67','#99506e']:['#113948','#195859','#368268'];
  ctx.save();
  for(let i=Math.floor(offset/360);i*360<offset+width+140;i++){
    const x=i*360-offset+noise(i)*57;
    const h=51+noise(i*8)*67;
    for(let j=0;j<9;j++){
      ctx.save();
      ctx.translate(x,edge);
      ctx.rotate((j-4)*.31+.075*Math.sin(time*1.7+i+j*.4));
      const l=h*(.55+noise(i*4+j)*.5);
      ctx.fillStyle=colors[j%2];
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.quadraticCurveTo(-l*.38,-l*.56,0,-l);
      ctx.quadraticCurveTo(.44*l,-.6*l,0,0);ctx.fill();
      ctx.fillStyle=colors[1+j%2];
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-l);
      ctx.quadraticCurveTo(.44*l,-.6*l,0,0);ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// Cast onto the nearest surface under the character, including a moving lift.
export function actorShadow(cam,level,char){
  const x=char.x+char.w/2,y=char.y+char.h;
  let floor=Infinity;
  for(const list of [level.solids,level.oneways,level.crates,level.buoys,level.movingPlatforms]){
    for(const s of list){
      if(x<s.x||x>s.x+s.w) continue;
      const t=(x-s.x)/s.w;
      const top=s.slope?s.y+s.h*(s.slope==='up'?1-t:t):s.y;
      if(top>=y-3)floor=Math.min(floor,top);
    }
  }
  if(floor-y>240)return;
  const alpha=Math.max(0,1-(floor-y)/250);
  cam.ctx.save();
  cam.ctx.globalAlpha=.78*alpha;
  shadow(cam,x,floor,17+alpha*22,18+alpha*13);
  cam.ctx.restore();
}

// Three offset steel arches cross the roadway from opposite banks.
export function bridge(cam, x, y, z, width) {
  const {box,beam,ctx}=cam;
  ctx.save();
  ctx.lineCap='round';
  const span=width/3;
  const pitch=span*.44;
  const arch=(i,t)=>[x+span*(i+t),y-13-Math.sin(t*Math.PI)*pitch,
    z+((i%2)?1:-1)*Math.cos(t*Math.PI)*106];
  for(let i=0;i<3;i++){
    for(let k=0;k<24;k++){
      const a=arch(i,k/24),b=arch(i,(k+1)/24);
      a[1]=y+(y-a[1])*.48;b[1]=y+(y-b[1])*.48;
      beam('#ffdccc36',7,a,b);
    }
  }
  for(let i=0;i<4;i++){
    box(x+span*i-12,y,z-15,24,44,32,'#fff','#e6cece','#b48ea9');
  }
  box(x-80,y-13,z-40,width+160,16,80,'#fbedca','#e5cacf','#b694a8');
  for(let i=0;i<3;i++){
    for(let k=1;k<16;k++){
      const p=arch(i,k/16);
      beam('#fff4de9c',1.8,p,[p[0],y-14,z-30]);
    }
    for(let pass=0;pass<2;pass++){
      for(let k=0;k<28;k++){
        const a=arch(i,k/28),b=arch(i,(k+1)/28);
        a[1]-=pass*4;b[1]-=pass*4;
        beam(pass?'#fff5db':'#ae7c93',pass?10:16,a,b);
      }
    }
  }
  ctx.restore();
}
