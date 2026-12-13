import {drawMap} from './map.js';
import * as T from './vendor/three.js';
import {group,box,oval,rock,ring,column,explorer,axolotl} from './art.js';
import {courses,buildPark} from './routes.js';
import {Mission} from './mission.js';
import {SoundEngine} from './audio.js';

const $=id=>document.getElementById(id);
const canvas=$('world'),audio=new SoundEngine();
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(!gl){
  $('menu').innerHTML='<div class="select">This browser needs WebGL 2 for the 3D adventure. <a href="./classic.html">Play the 2.5D version</a></div>';
  throw Error('WebGL 2 unavailable');
}
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
const camera=new T.PerspectiveCamera(54,1,.08,155);
const scene=new T.Scene(),sun=new T.DirectionalLight(0xffefd2,2.13);
scene.add(new T.HemisphereLight(0xfffaff,0xb6ccf1,1.96),sun);
sun.position.set(6,13,7);
const player=group(scene),ane=explorer(player,true),jose=explorer(player,false);
const buddy=axolotl(scene);
const shadow=oval(scene,0x325943,0,0,0,.7,.01,.48);
shadow.material=new T.MeshBasicMaterial({color:0x142636,transparent:true,opacity:.27,depthWrite:false});
const stage=group(scene);
const sparks=Array.from({length:18},(_,i)=>rock(scene,i%2?0xffd23c:0xfff9ea,0,0,0,.065,.065,.065));
let flash=-1;
const map=$('map').getContext('2d');
let session,index=0,mode='menu',clock=0,angle=0,pitch=.48,tipUntil=0,marker,targets,stick={x:0,z:0};
const held=new Set();
const TAU=Math.PI*2;
const seconds=t=>t.toFixed(1)+'s';
const portrait=()=>innerHeight>innerWidth;
const recordKey=()=> 'brasilia-3d-best-'+index;
function best(){try{return Number(localStorage.getItem(recordKey()))||0}catch{return 0}}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=mode==='menu'?54:portrait()?68:54;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(2350000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
}
resize();
window.addEventListener('resize',resize);

function star(p){
  const g=group(p);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    const tip=column(g,0xffc42c,Math.sin(a)*.33,Math.cos(a)*.33,0,.26,.55,.01);
    tip.rotation.z=-a;
  }
  oval(g,0xffdd39,0,0,0,.37,.37,.193);
  return g;
}

const gold=new T.MeshLambertMaterial({color:0xffb521,emissive:0x9b4700});
const inactive=new T.MeshLambertMaterial({color:0xc2ecf6});
function makeTarget(t,i){
  const g=group(stage,t.x,0,t.z);
  if(t.type==='gate'){
    const prev=session.targets[i-1]||{x:0,z:10};
    g.rotation.y=Math.atan2(prev.x-t.x,prev.z-t.z);
    ring(g,0xffb521,0,1.69,0,2.05,.155);
    ring(g,0xffed87,0,1.69,0,1.895,.042);
    for(const d of [-1,1]){
      column(g,0xe65734,d*1.9,.26,0,.28,.52,.76);
      for(let j=0;j<3;j++)box(g,0xffffff,d*2,1.63+j*.234,0,.32,.11,.32);
    }
    for(let n=0;n<3;n++)for(const d of [-1,1]){
      const stripe=box(g,0xff9233,d*.27,.045,.58+n*.53,.66,.036,.16);
      stripe.rotation.y=-d*.52;
    }
  }else if(t.type==='star'){
    const prize=star(g);prize.position.y=1.18;
    ring(g,0xaeffff,0,.145,0,.98,.048).rotation.x=Math.PI/2;
  }
  return g;
}

function reset(){
  // Only release per-stage instance buffers. Shared mesh geometry stays cached.
  stage.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose()});
  stage.clear();
  resize();
  session=new Mission(index,event);
  const c=session.course;
  const [zenith,haze]=c.sky;
  canvas.style.background='linear-gradient('+zenith+','+haze+' 55%, '+haze+')';
  scene.fog=new T.Fog(haze,20,78);
  sun.color.set(index===4?0xffba86:index===3?0xffddad:0xfff3db);
  sun.position.set(index%2?-8:7,index>=3?7:13,6);
  buildPark(stage,index,session.targets);
  targets=session.targets.map(makeTarget);
  marker=group(stage);
  column(marker,0xfff6ca,0,0,0,.005,.63,65);
  column(marker,0xff8634,0,.08,0,.005,.63,65);
  flash=-1;clock=0;angle=0;pitch=.48;clearInput();
  $('tip').textContent='';
}

function showMenu(i){
  mode='menu';index=i;reset();
  $('menu').hidden=false;$('hud').hidden=true;$('dialog').hidden=true;
  const c=courses[i];
  $('role').textContent=c.relay?'Ane + José · Relay':session.ane?'Ane · Red tricycle':'José · Blue axolotl';
  $('course').textContent=c.name;$('brief').textContent=c.brief;
  $('portrait').src=session.ane?'./assets/girl_avatar.png':'./assets/boy_avatar.png';
  $('start').textContent='Play  →';
  $('record').textContent=best()?'Best time · '+seconds(best()):'Stage '+(index+1)+' of 5';
  [...$('routes').children].forEach((el,k)=>el.setAttribute('aria-current',String(k===i)));
}
courses.forEach((c,i)=>{
  const el=document.createElement('button');
  el.innerHTML='<b>0'+(i+1)+'</b>'+c.short;
  el.onclick=()=>showMenu(i);$('routes').appendChild(el);
});
function tip(text,life=2.1){
  $('tip').textContent=text;tipUntil=clock+life;
}
function start(i){
  audio.unlock();index=i;mode='play';reset();
  $('menu').hidden=true;$('hud').hidden=false;$('dialog').hidden=true;
  tip(session.ane?'Boost as you pass through each gold gate':'Approach a star, then send your axolotl',3.3);
}
function modal(title,message,action){
  clearInput();
  $('dialog').hidden=false;$('hud').hidden=true;
  $('caption').textContent='0'+(index+1)+' · '+session.course.name;
  $('headline').textContent=title;$('detail').textContent=message;
  $('continue').textContent=action;
}
function pause(){
  if(mode==='play'){
    mode='pause';modal('Paused',session.course.brief,'Resume');
  }else if(mode==='pause'){
    mode='play';$('dialog').hidden=true;$('hud').hidden=false;
  }
}
function event(name){
  if(name==='point'||name==='relay')flash=clock;
  if(name==='win'){
    mode='win';audio.playStageClear();
    const previous=best(),record=!previous||previous>session.elapsed;
    if(record)try{localStorage.setItem(recordKey(),session.elapsed)}catch{}
    modal(index===4?'Relay complete!':'Stage complete!',
      seconds(session.elapsed)+(record?' · New best time!':' · Best '+seconds(previous)),
      index===4?'Play again':'Next stage →');
  }else if(name==='boost')audio.playDash();
  else if(name==='send')audio.playAxolotlSummon();
  else if(name==='miss')tip('Turn back and boost through the gold gate',2.4);
  else if(name==='far')tip('Move closer to the star');
  else if(name==='relay'){
    audio.playSwapCharacter(false);tip('José takes over! Send the axolotl to both stars.',3.4);
  }else if(name==='point'){
    audio.playCollectBlossom(session.count);
    if(session.target.type==='finish')tip('Head through the checkered arch!');
    else tip(session.ane?'Gate cleared!':'Star rescued!',.9);
  }
}
$('start').onclick=()=>start(index);
$('pause').onclick=pause;
$('continue').onclick=()=>mode==='pause'?pause():start((index+1)%5);
$('back').onclick=()=>showMenu(index);
$('retry').onclick=()=>start(index);
$('sound').onclick=()=>{
  audio.unlock();const muted=audio.toggleMute();
  $('sound').setAttribute('aria-pressed',String(muted));
  $('sound').textContent=muted?'×':'♫';
};

let drag=null,joystick=null;
function clearInput(){
  held.clear();drag=joystick=null;
  stick={x:0,z:0};$('stick').style.transform='';
}
function center(){
  const t=session.target;
  angle=Math.atan2(session.x-t.x,session.z-t.z);pitch=.48;
}
$('center').onclick=center;
$('power').onpointerdown=e=>{e.preventDefault();session.power()};
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat)pause();
  if(mode!=='play')return;
  if(['Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='Space'&&!e.repeat)session.power();
  if(e.code==='KeyC')center();
  held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{clearInput();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
const pad=$('pad');
function moveStick(e){
  if(e.pointerId!==joystick)return;
  const r=pad.getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
  const cap=r.width*.32;
  const scale=Math.max(cap,Math.hypot(x,z));
  stick={x:x/scale,z:z/scale};
  $('stick').style.transform='translate('+stick.x*cap+'px,'+stick.z*cap+'px)';
}
pad.onpointerdown=e=>{
  joystick=e.pointerId;pad.setPointerCapture(joystick);moveStick(e);
};
pad.onpointermove=moveStick;
pad.onlostpointercapture=e=>{
  if(joystick===e.pointerId){
    joystick=null;stick={x:0,z:0};$('stick').style.transform='';
  }
};
canvas.onpointerdown=e=>{
  if(mode!=='play')return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
};
canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  angle-=(e.clientX-drag.x)*.007;
  pitch=Math.max(.22,Math.min(.94,pitch+(e.clientY-drag.y)*.005));
  drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onlostpointercapture=()=>drag=null;
const key=(a,b)=>Number(held.has(a)||held.has(b));
function control(dt){
  angle+=(key('KeyQ')-key('KeyE'))*dt*2.35;
  let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stick.x;
  let z=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')+stick.z;
  const length=Math.max(1,Math.hypot(x,z));
  const c=Math.cos(angle),s=Math.sin(angle);
  session.step(dt,(x*c+z*s)/length,(z*c-x*s)/length);
}

function hud(){
  const {ane,count,targets,target,distance,cooldown,flight,burst,elapsed}=session;
  const goal=target.type==='finish';
  $('actor').textContent=(ane?'Ane':'José')+' · '+courses[index].short;
  const offset=session.course.relay&&!ane?session.course.gates.length:0;
  const total=ane?session.course.gates.length:session.course.ponds.length;
  $('task').textContent=goal?'Cross the finish line':(ane?'Boost through gate ':'Rescue star ')+(count+1-offset)+' / '+total;
  drawMap(map,session,angle);
  $('timer').textContent=seconds(elapsed);
  const label=ane?(burst?'Go!':cooldown?seconds(cooldown):'Boost'):(flight?'…':'Send');
  $('power').hidden=!ane&&goal;
  $('power').textContent=label;
  $('power').style.background=ane?'#ffbf27':'#79e5f6';
  $('arrow').style.transform='rotate('+(Math.atan2(target.x-session.x,session.z-target.z)+angle)+'rad)';
  $('distance').textContent=Math.ceil(distance)+' m';
  if(clock>tipUntil){
    const touch=innerWidth<=850||matchMedia('(pointer:coarse)').matches;
    $('tip').textContent=target.type==='gate'&&distance<5&&!burst?
      (touch?'Tap Boost':'Space · Boost now'):target.type==='star'&&session.reachable&&!flight?
      (touch?'Tap Send':'Space · Send axolotl'):'';
  }
}
function draw(){
  const menu=mode==='menu';
  const {x,z,ane:isAne,speed,yaw,stride,flight,target,targets:goals,count}=session;
  ane.root.visible=isAne;jose.root.visible=!isAne;
  const character=isAne?ane:jose;
  character.animate(clock,stride,Math.min(1,speed/5),session.burst>0);
  player.position.set(x,.04,z);
  player.rotation.y=menu?-.56+Math.sin(clock*.7)*.12:yaw;
  shadow.position.set(x-.12,.04,z+.07);
  shadow.rotation.y=player.rotation.y;
  const age=clock-flash;
  sparks.forEach((s,i)=>{
    const a=2.4*i;
    const k=(i/18+clock*2)%1;
    s.visible=false;
    if(age<.64){
      s.visible=true;
      s.position.set(x+Math.sin(a)*age*3,1+age*(4+i%4-8*age),z+Math.cos(a)*age*3);
      s.scale.setScalar((.64-age)*.17);
    }else if(session.burst>0 && speed>1){
      s.visible=true;
      s.position.set(x-Math.sin(yaw)*2*k+Math.cos(a)*.5,.18+k*.56,z-Math.cos(yaw)*2*k+Math.sin(a)*.5);
      s.scale.setScalar(.095*(1-k));
    }
  });
  buddy.visible=flight>0;
  jose.toy.visible=!buddy.visible;
  if(buddy.visible){
    const k=Math.sin(flight*Math.PI);
    buddy.position.set(x+(target.x-x)*k,1+1.5*Math.abs(Math.sin(flight*TAU)),z+(target.z-z)*k);
    buddy.rotation.y=Math.atan2(target.x-x,target.z-z)+(flight>.5?Math.PI:0);
    buddy.rotation.z=.2*Math.sin(clock*20);
  }
  targets.forEach((g,i)=>{
    const goal=goals[i];
    g.visible=i>=count && (!menu||goal.type!=='gate');
    if(goal.type==='gate'){
      const active=i===count;
      g.children[0].material=active?gold:inactive;
      g.children[1].visible=active;
    }
    if(goal.type==='star'){
      g.position.set(goal.x,0,goal.z);
      const prize=g.children[0];
      prize.rotation.y=clock*2;
      if(flight>.5&&i===count){
        prize.position.copy(buddy.position).sub(g.position);prize.position.y+=.62;
      }else prize.position.set(0,1.18+Math.sin(clock*3+i)*.15,0);
    }
  });
  marker.visible=!menu&&!flight;
  marker.rotation.y=clock*2;
  marker.position.set(target.x,(target.type==='star'?2.54:4.6)+Math.sin(clock*4)*.17,target.z);
  if(menu){
    const fraction=Math.min(.56,document.querySelector('.select').offsetHeight/innerHeight);
    const dist=2.96/(.87-fraction);
    camera.position.set(-dist*.22,1.58+dist*.09,z+dist*.976);
    camera.lookAt(0,1.1,z);
    camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(fraction-.14)*.5,innerWidth,innerHeight);
  }else{
    if(camera.view?.enabled)camera.clearViewOffset();
    const radius=portrait()?8.4:7.3;
    const c=Math.cos(angle),s=Math.sin(angle);
    const d=radius*Math.cos(pitch);
    camera.position.set(x+s*d,1.25+radius*Math.sin(pitch),z+c*d);
    camera.lookAt(x-s*2.65,.9,z-c*2.65);
    if(mode==='play')hud();
  }
  renderer.render(scene,camera);
}
let last=performance.now();
function frame(now){
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));
  last=now;
  if(mode==='play'||mode==='menu'){
    clock+=dt;
    if(mode==='play'){
      for(let remaining=dt;remaining>0;remaining-=1/90)control(Math.min(remaining,1/90));
    }
    draw();
  }
  requestAnimationFrame(frame);
}
showMenu(0);
requestAnimationFrame(frame);
