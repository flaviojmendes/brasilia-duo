import {drawCharacter} from './characters.js?v=8';
import {createCharacter} from './physics.js?v=12';
import {drawPostcard} from './brasilia.js?v=12';

const scenes = [
  ['Rio de Janeiro · 1960s', 'Ane is moving to Brasília. Her red tricycle is coming too.'],
  ['Ireland · Years later', 'José was born here in 2019. One evening, a clock starts ticking backwards…'],
  ['Through time', 'José holds tight to his axolotl as the years fly past.'],
  ['Brasília · 1960s', 'José meets his grandmother as a girl. “Call me Ane,” she laughs. “Race you!”'],
  ['Brasília · Two generations', 'Dust devils are sweeping through the city. Together, Ane and José can stop them.'],
];
const tau = Math.PI * 2;
function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t*t*(3-2*t);
}

export function installIntro() {
  const dialog = document.querySelector('#intro');
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const replay = document.querySelector('#replay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const girl = createCharacter('girl',0,0), boy = createCharacter('boy',0,0);
  let frame, time, previous, current;
  function actor(c,x,y,scale,action,dir=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    Object.assign(c,{x:-c.w/2,y:-c.h,onGround:action!=='fly',facing:dir,
      tricycleTimer:action==='ride'?1:0,vx:action==='run'?200:0,runCycle:reduced.matches?0:time*12});
    drawCharacter(ctx,c,false,reduced.matches?0:time);
    ctx.restore();
  }

  function paint(now) {
    if (!dialog.open) return;
    if (!document.hidden) time += Math.max(0,Math.min(.1,(now-previous)/1000));
    previous=now;
    const i=Math.floor(time/4.5);
    if(i>=scenes.length) return dialog.close();
    if(current!==i){
      current=i;
      dialog.querySelector('h2').textContent=scenes[i][0];
      dialog.querySelector('p').textContent=scenes[i][1];
    }
    const p=reduced.matches ? .52 : time/4.5-i;
    const t=reduced.matches?0:time;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const d=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    const scale=Math.min(w/440,h/360);
    const W=w/scale,H=h/scale;
    ctx.setTransform(scale*d,0,0,scale*d,0,0);
    const ground=H*.84;
    if(i<2){
      coast(ctx,W,H,ground,i===0,t);
      if(!i) actor(girl,W/2-165+340*p,ground,1.94,'ride');
      else {
        const enter=ease((p-.52)*2.1);
        clock(ctx,W/2+96,ground-98,36+enter*122,t);
        actor(boy,W/2-94+190*enter,ground-enter*90,1.9*(1-enter),enter?'fly':'idle');
      }
    } else if(i===2){
      ctx.fillStyle='#101737';ctx.fillRect(0,0,W,H);
      for(let j=0;j<9;j++){
        const f=(j+((t*.96)%1))/9;
        clock(ctx,W/2,H/2,16+f*f*W*.85,t+j*.25);
      }
      ctx.fillStyle='#fff5ca';ctx.textAlign='center';ctx.font='900 48px Nunito, sans-serif';
      ctx.fillText(p>.83?'1960s':Math.round(2019-59*ease(p)),W/2,H/2-72);
      actor(boy,W/2+Math.sin(t*3)*38,H/2+106,1.65+.25*Math.sin(t*4),'fly');
    } else {
      drawPostcard(ctx,W,H,{theme:'morning',time:t});
      const land=i===3?ease(p*3):1;
      const run=i===4?ease(p):0;
      if(land<1) clock(ctx,W/2+93,H*.52,148*(1-land),t);
      actor(girl,W/2-96+run*W,H-16,1.8,run?'ride':'idle');
      actor(boy,W/2+94+run*W*.65,H-16-(1-land)*H*.47,1.8*land,land<1?'fly':run?'run':'idle',run?1:-1);
    }
    if(!reduced.matches){
      ctx.fillStyle='rgba(255,244,209,'+(1-ease(Math.min(p,1-p)*14))+')';
      ctx.fillRect(0,0,W,H);
    }
    dialog.querySelector('progress').value=time;
    frame=requestAnimationFrame(paint);
  }
  function play(){
    time=0;previous=performance.now();current=-1;
    dialog.showModal();
    paint(previous);
  }
  replay.onclick=play;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{cancelAnimationFrame(frame);replay.focus({preventScroll:true});};
  if(!reduced.matches) play();
}

function clock(c,x,y,r,t){
  c.save();c.translate(x,y);
  const halo=c.createRadialGradient(0,0,0,0,0,r);
  halo.addColorStop(0,'#15194688');halo.addColorStop(.8,'#2766c053');halo.addColorStop(1,'#58ffe792');
  c.fillStyle=halo;c.strokeStyle='#b8fff6';c.lineWidth=2;
  c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();
  c.rotate(-t);
  c.fillStyle='#ffde88';
  for(let k=0;k<60;k++){
    c.rotate(tau/60);
    c.fillRect(-1,-r,k%5?1:3,r*(k%5 ? .038 : .12));
  }
  c.rotate(-t*3);c.fillRect(-1,-r*.78,3,r*.78);
  c.rotate(t*2);c.fillRect(-2,-r*.51,4,r*.51);
  c.restore();
}

function coast(c,w,h,g,rio,t){
  const sky=c.createLinearGradient(0,0,0,g);
  sky.addColorStop(0,rio?'#2495d9':'#33366b');sky.addColorStop(1,rio?'#ffe9b7':'#ffc490');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  function oval(x,y,a,b,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();
  }
  const glow=c.createRadialGradient(w*.28,g*.3,32,w*.28,g*.3,132);
  glow.addColorStop(0,'#fff8c876');glow.addColorStop(1,'#ffeeaf00');
  oval(w*.28,g*.3,132,132,glow);
  oval(w*.28,g*.3,40,40,'#fff2bb');
  for(let i=0;i<6;i++){
    const x=(i*127+t*6)%(w+200)-100, y=g*(.12+(i%3)*.1);
    oval(x,y,55,7,'#fffaf548');oval(x+20,y-5,24,10,'#fffaf543');
  }
  c.save();c.translate(w/2,0);
  if(rio){
    for(const [x,r,b] of [[85,99,188],[190,124,98],[-255,135,90]]){
      oval(x,g-45,r,b,'#387885');oval(x-24,g-35,r*.85,b,'#54938e');
    }
    c.strokeStyle='#234960';c.beginPath();c.moveTo(-380,g-130);c.lineTo(72,g-233);c.stroke();
    const car=-180+t*25, wire=g-130-(car+380)*103/452;
    c.fillRect(car-1,wire,2,12);
    c.fillStyle='#c13e30';c.fillRect(car-16,wire+10,32,18);
    c.fillStyle='#ffecb8';
    for(let i=-13;i<13;i+=9)c.fillRect(car+i,wire+13,7,8);
    c.fillStyle='#158bac';c.fillRect(-w/2,g-66,w,70);
    for(let j=0;j<55;j++){
      c.fillStyle='#fffcde88';c.fillRect((j*111+t*14)%w-w/2,g-62+j%12*5,24,2);
    }
  } else {
    for(let j=-3;j<=3;j++) oval(j*210,g,290,108+44*Math.sin(j*5),'#527c77');
    oval(-130,g,w,67,'#36655b');
    c.fillStyle='#ffdfb6';c.fillRect(-301,g-116,142,88);
    c.fillStyle='#343756';c.fillRect(-272,g-188,17,75);
    c.beginPath();c.moveTo(-320,g-114);c.lineTo(-230,g-181);c.lineTo(-140,g-114);c.fill();
    c.fillRect(-247,g-88,28,60);
    c.fillStyle='#f89c51';c.fillRect(-204,g-99,24,29);
  }
  c.fillStyle=rio?'#fff1c8':'#22483f';c.fillRect(-w/2,g-28,w,h);
  if(rio)for(let j=0;j<5;j++){
    c.strokeStyle='#31475a';c.lineWidth=6;c.beginPath();
    for(let x=-w/2;x<=w/2;x+=3)c.lineTo(x,g-19+j*15+7*Math.sin(x/17+j*.6));
    c.stroke();
  }
  c.restore();
}
