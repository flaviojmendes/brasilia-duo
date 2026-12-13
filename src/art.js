import {portrait,skirt,fleece} from './portraits.js';
import * as T from './vendor/three.js';

const cube=new T.BoxGeometry(), globe=new T.SphereGeometry(1,16,12);
const gem=new T.DodecahedronGeometry(1), tube=new T.CylinderGeometry(1,1,1,12);
const cache=new Map(), surfaces=new Map();
export function group(parent,x=0,y=0,z=0){
  const node=new T.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}
function mesh(parent,geometry,color,x,y,z,w,h,d){
  if(!surfaces.has(color))surfaces.set(color,new T.MeshLambertMaterial({color}));
  const m=new T.Mesh(geometry,surfaces.get(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);
  parent.add(m);return m;
}
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,cube,c,x,y,z,w,h,d);
export const oval=(p,c,x,y,z,w,h,d)=>mesh(p,globe,c,x,y,z,w,h,d);
export const rock=(p,c,x,y,z,w,h,d)=>mesh(p,gem,c,x,y,z,w,h,d);
export function column(p,c,x,y,z,r,h,ratio=1){
  if(!cache.has(ratio))cache.set(ratio,new T.CylinderGeometry(ratio,1,1,24));
  return mesh(p,cache.get(ratio),c,x,y,z,r,h,r);
}
export function ring(p,c,x,y,z,r,t){
  const key='ring'+t/r;
  if(!cache.has(key))cache.set(key,new T.TorusGeometry(1,t/r,8,36));
  return mesh(p,cache.get(key),c,x,y,z,r,r,r);
}
export function bar(p,c,a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b);
  const mid=start.clone().lerp(end,.5);
  const m=mesh(p,tube,c,mid.x,mid.y,mid.z,r,end.distanceTo(start)+r*.45,r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
  return m;
}

// Instance fixed scenery by shape. One vertex buffer serves all the trees,
// petals, windows, paving stones and architecture of each type.
export function batch(root){
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(m=>{
    if(!m.isMesh)return;
    if(!batches.has(m.geometry))batches.set(m.geometry,[]);
    batches.get(m.geometry).push(m);
  });
  root.clear();
  if(!surfaces.has('batch'))surfaces.set('batch',new T.MeshLambertMaterial());
  for(const [shape,items] of batches){
    const part=new T.InstancedMesh(shape,surfaces.get('batch'),items.length);
    items.forEach((m,i)=>{
      part.setMatrixAt(i,m.matrixWorld);part.setColorAt(i,m.material.color);
    });
    root.add(part);
  }
}

export function axolotl(p){
  const a=group(p);
  box(a,0x8c9cd8,0,0,-.12,.42,.3,.78);
  box(a,0xb6c4f1,0,.07,.29,.64,.48,.45);
  box(a,0xf7a2c2,0,.025,.52,.14,.055,.025);
  for(const side of [-1,1]){
    box(a,0x342849,.205*side,.087,.52,.083,.093,.025);
    for(let i=-1;i<=1;i++){
      const g=group(a,side*.305,.09+i*.15,.31);
      g.rotation.z=side*i*.72;
      box(g,0xff882f,.09*side,0,0,.22,.07,.085);
      box(g,0xffb03e,.2*side,.03,0,.08,.13,.08);
    }
    for(const z of [-.32,.08])box(a,0x8190d5,.19*side,-.18,z,.12,.19,.11);
  }
  for(let i=0;i<3;i++){
    box(a,0x788eca,0,-.015-i*.084,-.56-i*.167,.145,.264,.217);
    box(a,0xa9b8ec,0,.106-i*.084,-.56-i*.167,.158,.066,.213);
  }
  return a;
}

const red=0xe53e39,navy=0x334667,cream=0xffefc6,teal=0x43888a;
function tricycle(p){
  const wheels=[];
  for(const [x,z,r] of [[-.43,-.44,.26],[.43,-.44,.26],[0,.58,.4]]){
    const wheel=group(p,x,r,z);
    wheels.push(wheel);
    ring(wheel,0x302937,0,0,0,r-.052,.06).rotation.y=Math.PI/2;
    ring(wheel,0xfffaf0,0,0,0,r-.11,.023).rotation.y=Math.PI/2;
    for(let i=0;i<5;i++)box(wheel,0xe1e7eb,0,0,0,.026,.026,r*1.65).rotation.x=i*Math.PI/5;
    column(wheel,red,0,0,0,.067,.2).rotation.z=Math.PI/2;
  }
  bar(p,red,[-.44,.26,-.44],[.44,.26,-.44],.052);
  bar(p,red,[0,.26,-.44],[0,.72,.43],.065);
  bar(p,red,[0,.27,-.28],[0,.68,-.14],.052);
  oval(p,navy,0,.69,-.13,.27,.078,.26);
  for(const d of [-1,1]){
    bar(p,red,[d*.105,.4,.58],[0,.94,.46],.036);
    bar(p,0xc3d7e1,[0,.92,.46],[d*.38,1.08,.38],.032);
    bar(p,navy,[d*.31,1.05,.38],[d*.48,1.09,.38],.046);
  }
  oval(p,red,0,.82,.59,.117,.037,.27);
  return wheels;
}

export function explorer(parent,ane){
  const root=group(parent),body=group(root,0,ane?.7:.65,ane?-.13:0);
  const skin=ane?0xe9a475:0xffc596;

  const wheels=ane?tricycle(root):[];
  const head=group(body,0,ane?.995:.99,0);
  const expression=portrait(head,ane);
  for(const d of [-1,1]){
    const ear=group(head,d*(ane?.315:.304),-.132,.072);
    ear.rotation.y=d*1.18;
    oval(ear,skin,0,0,0,.057,.083,.045);
    oval(ear,ane?0xbd6e4c:0xdb866e,0,.003,.035,.031,.051,.011);
  }
  column(body,skin,0,.59,0,.117,.263);
  const legs=[],cranks=[];
  const crankRadius=.133;
  const hip=new T.Vector3(),up=new T.Vector3(0,1,0),delta=new T.Vector3();
  function segment(m,a,b){
    delta.subVectors(b,a);
    m.position.lerpVectors(a,b,.5);
    m.scale.y=delta.length()+.017;
    m.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  if(ane){
    skirt(body);
    column(body,cream,0,.382,0,.2,.16,1.05).scale.z=.172;
    oval(body,skin,0,.457,0,.261,.086,.146);
    for(const d of [-1,1]){
      const strap=group(body,d*.148,.478,0);
      box(strap,cream,0,.055,0,.054,.041,.19);
      for(const side of [-1,1])box(strap,cream,0,.01,side*.11,.054,.15,.034).rotation.x=-side*.43;
    }
    for(let i=0;i<3;i++)oval(body,0xd4ae69,0,.348+.043*i,-.174,.014,.014,.007);
  }else{
    fleece(body);
    column(body,navy,0,.016,0,.265,.047).scale.z=.196;
    box(body,0xf19548,0,.218,.221,.019,.364,.014);
    for(const d of [-1,1])bar(body,0x244864,[.17*d,.098,.183],[.22*d,.214,.137],.009);
    box(body,0xf5ab51,0,.431,.213,.033,.062,.025);
    box(body,0xaf96c1,.126,.442,.183,.084,.034,.024).rotation.y=.34;
    column(body,navy,0,.567,0,.175,.1,1.15).scale.z=.151;
    column(body,teal,0,.613,0,.193,.018).scale.z=.168;
  }
  for(const d of [-1,1]){
    const shoulder=[d*.225,.452,0],elbow=[d*.34,.238,.16];
    const hand=ane?[d*.39,.372,.525]:[d*.233,.158,.461];
    oval(body,ane?skin:navy,...shoulder,ane?.078:.108,ane?.088:.104,ane?.078:.116);
    bar(body,ane?skin:navy,shoulder,elbow,ane?.074:.105);
    bar(body,ane?skin:navy,elbow,hand,ane?.07:.097);
    oval(body,ane?skin:navy,...elbow,.083,.086,.084);
    if(!ane)bar(body,0x243650,[d*.268,.188,.343],[d*.25,.176,.39],.103);
    oval(body,skin,...hand,.084,.078,.084);
    if(!ane)for(let f=0;f<3;f++)oval(body,skin,d*.213,.13+.022*f,.518,.059,.022,.036);
    oval(body,skin,hand[0]-d*.051,hand[1]+.045,hand[2]+.016,.036,.032,.05);
    const leg=group(root,d*(ane?.219:.135),ane?.7:.68,ane?-.045:0);
    legs.push(leg);
    const knee=ane?[0,-.14,.36]:[0,-.285,.018];
    const foot=ane?[0,-.39,.51]:[0,-.56,.034];
    if(ane){
      const thigh=bar(leg,skin,[0,0,0],knee,.08);
      const shin=bar(leg,skin,knee,foot,.071);
      const joint=oval(leg,skin,...knee,.082,.083,.084);
      const axle=group(root,0,.4,.58);
      bar(axle,0xb4bdc5,[d*.107,0,0],[d*.156,-crankRadius,0],.022);
      bar(axle,0xb4bdc5,[d*.156,-crankRadius,0],[d*.226,-crankRadius,0],.023);
      const pedal=box(axle,0x35323b,d*.225,-crankRadius,0,.179,.047,.107);
      cranks.push({axle,pedal,thigh,shin,joint,toes:[],knee:new T.Vector3(),foot:new T.Vector3()});
    }else{
      // Relaxed joggers, wider at the thigh with a folded ankle cuff.
      column(leg,0x34394b,0,-.116,.01,.111,.341,1.1).rotation.x=-.05;
      oval(leg,0x34394b,...knee,.11,.14,.114);
      column(leg,0x34394b,0,-.373,.024,.099,.149,1.11);
      oval(leg,0x34394b,0,-.418,.025,.113,.054,.108);
    }
    const sole=oval(leg,ane?skin:0x385885,0,foot[1],foot[2]+.057,.115,.084,.183);
    if(!ane){
      oval(leg,0xfff2d3,0,-.624,.091,.119,.037,.185);
      column(leg,0x272d43,0,-.478,.026,.097,.083);
      box(leg,0xf79241,d*.111,-.552,.117,.022,.053,.083).rotation.x=.38;
      for(let i=0;i<2;i++)oval(leg,0x7196c2,0,-.502,.126+i*.044,.09,.024,.021);
    }else{
      const crank=cranks.at(-1);
      crank.sole=sole;
      for(let n=0;n<4;n++)crank.toes.push(oval(leg,skin,(n-1.5)*.043,0,0,.028,.034,.044));
    }
  }
  const toy=ane?null:axolotl(body);
  if(toy){toy.position.set(-.062,.236,.465);toy.rotation.set(-.29,.89,.05);toy.scale.setScalar(.575)}
  return {root,toy,animate(time,phase,speed,boosting){
    wheels.forEach(w=>w.rotation.x=phase*1.46);
    legs.forEach((leg,i)=>{
      if(!ane){
        leg.rotation.x=(i?-1:1)*Math.sin(phase)*speed*.67;
        return;
      }
      // Use the front wheel's rotation for both opposing pedals. Solve
      // the thigh and shin angles to keep the feet on the cranks.
      const angle=phase*1.46+i*Math.PI;
      const {axle,pedal,thigh,shin,joint,sole,toes,knee,foot}=cranks[i];
      axle.rotation.x=angle;pedal.rotation.x=-angle;
      const fy=.4-crankRadius*Math.cos(angle)+.091-leg.position.y;
      const fz=.58-crankRadius*Math.sin(angle)-.092-leg.position.z;
      const length=Math.hypot(fy,fz);
      const bend=Math.sqrt(Math.max(0,.357**2-length**2/4))/length;
      knee.set(0,fy/2+fz*bend,fz/2-fy*bend);
      foot.set(0,fy,fz);
      segment(thigh,hip,knee);segment(shin,knee,foot);
      joint.position.copy(knee);
      sole.position.set(0,fy,fz+.057);
      toes.forEach((toe,n)=>{toe.position.y=fy-.018;toe.position.z=fz+.207-n*.004});
    });
    body.position.y=(ane?.7:.65)+Math.sin(time*3)*.011+Math.abs(Math.sin(phase))*speed*(ane?.008:.052);
    body.rotation.x=speed*(ane?.041:.16);
    head.rotation.y=.065*Math.sin(time*1.85);
    head.rotation.x=-.114;
    expression(boosting);
  }};
}
