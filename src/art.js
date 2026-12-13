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
  box(a,0x8999ee,0,0,-.12,.42,.3,.78);
  box(a,0xb5c2ff,0,.07,.29,.64,.48,.45);
  box(a,0xf7a2c2,0,.025,.52,.14,.055,.025);
  for(const side of [-1,1]){
    box(a,0x342849,.205*side,.087,.52,.083,.093,.025);
    for(let i=-1;i<=1;i++){
      const g=group(a,side*.305,.09+i*.15,.22);
      g.rotation.z=side*i*.58;
      box(g,0xff882f,.09*side,0,0,.22,.07,.085);
      box(g,0xffb03e,.2*side,.03,0,.08,.13,.08);
    }
    for(const z of [-.32,.08])box(a,0x8190d5,.19*side,-.18,z,.12,.19,.11);
  }
  box(a,0x7487d6,0,.05,-.65,.15,.23,.44).rotation.x=.32;
  return a;
}

const red=0xe53e39,navy=0x20334f,cream=0xffefb5,teal=0x238a90;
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
  const hair=ane?0x492c26:0xb1743c;
  const wheels=ane?tricycle(root):[];
  const head=group(body,0,.98,0);
  oval(head,skin,0,0,0,.432,.45,.403);
  oval(head,hair,0,.17,-.07,.481,.434,.45);
  oval(head,skin,0,-.067,.388,.048,.042,.042);
  const eyes=[];
  for(const d of [-1,1]){
    oval(head,skin,.42*d,-.05,-.01,.082,.107,.068);
    oval(head,0xe98568,d*.261,-.104,.303,.074,.037,.028).rotation.y=d*.68;
    const eye=group(head,d*.165,.014,.37);
    eye.rotation.y=d*.36;eyes.push(eye);
    oval(eye,0xfff8ea,0,0,0,.078,.09,.019);
    oval(eye,0x382629,0,0,.013,.055,.075,.023);
    oval(eye,0xffffff,-.011,.029,.035,.017,.02,.008);
    oval(eye,hair,0,.133,-.025,.084,.018,.023).rotation.z=-d*.1;
    oval(head,hair,d*.394,.13,.095,.08,.215,.15).rotation.z=d*.18;
  }
  for(let i=0;i<8;i++){
    const a=i/7*3.1;
    const x=Math.cos(a)*.41,z=-Math.sin(a)*.35;
    oval(head,hair,x,ane?-.036:.069,z-.044,.125,ane?.326:.241,.14).rotation.z=x*.68;
  }
  for(let i=-3;i<=3;i++){
    const lock=oval(head,i%3?hair:ane?0x57372a:0xc68945,i*.109,.357-.016*i*i,.328-i*i*.015,
      .1,.148+.034*Math.cos(i*2),.089);
    lock.rotation.z=ane?.14+i*.11:-.71+i*.08;
  }
  for(let i=0;i<3;i++)oval(head,hair,i*.108-.1,.563,0,.076,.155,.066).rotation.z=i*.75-.64;
  for(let i=-3;i<3;i++){
    const pt=t=>[t*.037,-.194+t*t*.005,.367-t*t*.001];
    bar(head,0x712e32,pt(i),pt(i+1),.012);
  }
  column(body,skin,0,.55,0,.133,.26);
  const legs=[];
  if(ane){
    column(body,cream,0,.143,0,.39,.39,.56);
    column(body,0xffd679,0,-.022,0,.391,.038,.97);
    oval(body,cream,0,.348,0,.227,.185,.194);
    for(const d of [-1,1])box(body,cream,d*.135,.48,0,.078,.15,.246);
  }else{
    oval(body,teal,0,.217,0,.295,.319,.219);
    oval(body,navy,0,.417,0,.285,.166,.224);
    column(body,navy,0,.033,0,.256,.063);
    box(body,0xf79c39,0,.289,.218,.026,.46,.021);
    box(body,0xb6a8e9,.142,.416,.201,.106,.067,.022);
    column(body,teal,0,.55,0,.208,.11,1.13);
  }
  for(const d of [-1,1]){
    const shoulder=[d*.225,.452,0],elbow=[d*.34,.238,.16];
    const hand=ane?[d*.39,.372,.525]:[d*.235,.185,.377];
    bar(body,ane?skin:navy,shoulder,elbow,ane?.074:.105);
    bar(body,ane?skin:navy,elbow,hand,ane?.07:.097);
    oval(body,ane?skin:navy,...elbow,.083,.086,.084);
    oval(body,skin,...hand,.087,.086,.084);
    const leg=group(root,d*(ane?.219:.135),ane?.7:.68,ane?-.045:0);
    legs.push(leg);
    const knee=ane?[0,-.14,.36]:[0,-.285,.018];
    const foot=ane?[0,-.39,.51]:[0,-.56,.034];
    for(const [a,b] of [[[0,0,0],knee],[knee,foot]])bar(leg,ane?skin:0x30374a,a,b,ane?.076:.11);
    oval(leg,ane?skin:0x30374a,...knee,.082,.083,.084);
    oval(leg,ane?skin:0x385885,0,foot[1],foot[2]+.057,.115,.084,.183);
    if(!ane){
      oval(leg,0xfff2d3,0,-.624,.091,.119,.037,.185);
      box(leg,0xff8a36,d*.111,-.552,.117,.022,.053,.114);
    }
  }
  if(ane){
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      bar(body,0xffe6a1,[.215*Math.cos(a),.31,.215*Math.sin(a)],[.38*Math.cos(a),0,.38*Math.sin(a)],.013);
    }
  }
  const toy=ane?null:axolotl(body);
  if(toy){toy.position.set(0,.27,.435);toy.rotation.y=.72;toy.scale.setScalar(.52)}
  return {root,toy,animate(time,phase,speed){
    wheels.forEach(w=>w.rotation.x=phase*1.46);
    legs.forEach((leg,i)=>leg.rotation.x=(i?-1:1)*Math.sin(phase)*speed*(ane?.34:.67));
    body.position.y=(ane?.7:.65)+Math.sin(time*3)*.011+Math.abs(Math.sin(phase))*speed*.052;
    body.rotation.x=speed*(ane?.12:.16);
    head.rotation.y=.09*Math.sin(time*1.85);
    for(const e of eyes)e.scale.y=time%3.8<.105?.12:1;
  }};
}
