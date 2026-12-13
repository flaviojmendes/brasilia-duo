import {group,box,oval,rock,ring,column,bar,batch} from './art.js';

export const courses=[
  {short:'Catedral',name:'Esplanada Sprint',sky:['#208fe0','#b3f2ff'],grass:0x84cd68,bloom:0xffba24,
   brief:'Boost through four gold gates, then race to the cathedral.',
   gates:[[0,2],[8,-7],[-5,-16],[2,-25]],ponds:[]},
  {short:'Congresso',name:'Garden Rescue',sky:['#459deb','#ffe7b0'],grass:0x9aca61,bloom:0xff8584,
   brief:'Send the axolotl across three ponds to bring the lost stars home.',
   gates:[],ponds:[[-4,1],[7,-10],[-5,-21]]},
  {short:'Parque',name:'Ipê Slalom',sky:['#098ed9','#c5fcf1'],grass:0x65bd64,bloom:0xc074ff,
   brief:'Weave around the ponds and boost through five gates in order.',
   gates:[[-4,3],[-9,-5],[2,-10],[9,-19],[-5,-26]],ponds:[[2,1],[-6,-15],[2,-28]]},
  {short:'Igrejinha',name:'Lily Lagoon',sky:['#6d78cc','#ffce94'],grass:0x9ec868,bloom:0xff7aaf,
   brief:'Follow the drifting stars. Move closer until the axolotl can reach.',
   gates:[],ponds:[[5,3],[-7,-6],[7,-15],[-5,-24]],drift:true},
  {short:'Ponte JK',name:'Sunset Relay',sky:['#634caa','#ffaf7a'],grass:0x88b471,bloom:0xff6399,
   brief:'Ane races three gates. José takes over to rescue two stars.',
   gates:[[0,3],[-7,-5],[4,-12]],ponds:[[-6,-18],[6,-26]],relay:true}
];

export const finish=[0,-34];
export const spawn=[0,10];
export function objectives(course){
  return [
    ...course.gates.map(([x,z])=>({x,z,type:'gate'})),
    ...(!course.gates.length||course.relay?course.ponds.map(([x,z])=>({x,z,type:'star'})):[]),
    {x:finish[0],z:finish[1],type:'finish'}
  ];
}
const white=0xfffaeb, blue=0x3278a1;
function landmark(p,i){
  const g=group(p,0,0,-49);
  box(g,white,0,.4,0,28,.8,17);
  if(i===0){
    column(g,blue,0,3.8,0,8,7,.28);
    for(let n=0;n<16;n++){
      const a=n*Math.PI/8;
      const path=[[8.9,.65],[4.9,4],[2.98,7],[2.35,9.3],[2.51,11.1],[3.3,13.2],[4.7,15.4]];
      const pt=([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)];
      for(let j=1;j<path.length;j++)bar(g,white,pt(path[j-1]),pt(path[j]),.32);
    }
    bar(g,white,[0,8,0],[0,17.8,0],.14);box(g,white,0,16.3,0,2.4,.28,.28);
  }else if(i===1){
    for(const d of [-1,1]){
      box(g,white,d*2,9,0,3,18,3);
      for(let n=0;n<23;n++)box(g,blue,d*2,n*.66+2,1.51,2.42,.48,.12);
    }
    box(g,white,0,1.4,4,26,2,6);
    oval(g,white,-7,2.4,4,4,2.3,3.1);
    column(g,white,7,3.7,4,1.6,2.7,2.9);
  }else if(i===2){
    for(let j=0;j<3;j++){
      const a=j*2.094;
      bar(g,0x405978,[6*Math.cos(a),0,6*Math.sin(a)],[0,22,0],.26);
    }
    column(g,0xc44737,0,18,0,.17,18);
    for(let j=0;j<7;j++)ring(g,white,0,3+j*2,0,5.3-j*.54,.107).rotation.x=Math.PI/2;
    column(g,white,0,8,0,4,.9);column(g,blue,0,8.7,0,3.5,.65);
    const rocket=group(g,8,0,6);
    column(rocket,0xef5444,0,4,0,1.52,8);column(rocket,white,0,9,0,1.66,2,.01);
    for(let j=0;j<3;j++)column(rocket,0xffd147,0,2+j*2,0,1.58,.27);
  }else if(i===3){
    box(g,0x1e6c9c,0,3,0,13,6,6);
    for(let k=-8;k<=8;k++){
      box(g,white,k,6+.055*k*k,0,1.2,.56,10).rotation.z=k*.1;
      if(k%2===0)bar(g,white,[k,0,4],[k,6+.055*k*k,4],.135);
    }
    box(g,white,0,8,0,.22,4,.26);box(g,white,0,9,0,2.2,.21,.23);
  }else{
    box(g,white,0,3.2,0,76,.6,5);
    for(let i=0;i<3;i++){
      const pos=t=>[(i-1)*23+23*(t-.5),3.5+11*Math.sin(t*Math.PI),(i%2?-1:1)*5*(t-.5)];
      for(let j=0;j<24;j++){
        const a=pos(j/24);bar(g,white,a,pos((j+1)/24),.32);
        if(j%2)bar(g,white,a,[a[0],3.4,1.8],.05);
      }
    }
  }
}

export function buildPark(scene,index,targets){
  const stage=courses[index], p=group(scene);
  let seed=index+1;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const lake=index===4?0x667bc2:0x28b2cf;
  box(p,lake,0,-.55,0,320,.4,320);
  box(p,0xc48655,0,-.48,-12,32,.89,54);
  box(p,stage.grass,0,-.16,-12,32,.32,54);
  landmark(p,index);
  for(let i=0;i<110;i++){
    const x=(rand()-.5)*140,z=(rand()-.5)*132;
    if(Math.abs(x)>17||z< -40||z>16)box(p,0x9de5e7,x,-.336,z,.7+rand()*2,.01,.09);
  }
  for(let i=0;i<46;i++){
    const a=2*Math.PI*i/46;
    rock(p,index===4?0x975e92:0x59abad,Math.cos(a)*72,0,Math.sin(a)*72-10,15,4+rand()*10,14);
    if(i%3===0)for(let k=0;k<4;k++)oval(p,white,Math.cos(a)*60+k*3,14+4*Math.sin(i),Math.sin(a)*60,5,1+rand()*2,4);
  }
  const route=[spawn,...targets.filter(t=>t.type==='gate').map(t=>[t.x,t.z]),finish];
  if(!stage.gates.length)route.splice(1,0,[0,1],[1,-10],[0,-24]);
  if(stage.relay)route.splice(-1,0,[0,-17],[0,-27]);
  let step=0;
  for(let j=1;j<route.length;j++){
    const [x,z]=route[j-1],dx=route[j][0]-x,dz=route[j][1]-z;
    const length=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
    const path=box(p,0xeed6a0,x+dx/2,.007,z+dz/2,4.35,.014,length);
    path.rotation.y=angle;
    column(p,0xeed6a0,x+dx,.007,z+dz,2.175,.014);
    for(let t=.5;t<length;t+=1.3){
      const u=x+dx*t/length,v=z+dz*t/length;
      step++;
      for(const d of [-1,1]){
        const stripe=box(p,step%2?white:0xffad59,u+d*dz/length*2,.021,v-d*dx/length*2,.24,.036,1.17);
        stripe.rotation.y=angle;
      }
    }
  }
  for(const [x,z] of stage.ponds){
    column(p,0xffe6a3,x,.03,z,3.62,.06);
    column(p,0x27adb9,x,.069,z,3.35,.06);
    column(p,0x298ec5,x,.101,z,2.78,.01);
    for(let j=0;j<9;j++){
      const a=rand()*6.28,r=1.6+rand()*1.28;
      const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      column(p,0x85d369,u,.126,v,.32,.035);
      if(j%2===0)rock(p,0xff95b8,u,.213,v,.17,.14,.17);
    }
  }
  for(let i=0;i<28;i++){
    const x=(i%2?1:-1)*(13.5+rand()*1.7),z=12-Math.floor(i/2)*3.83;
    const h=2+rand()*2;
    column(p,0x598d55,x-.49,.025,z,.92,.032);
    if(i%3===1){
      for(let j=0;j<5;j++)rock(p,0x319c63,x+rand(),.43,z+rand(),.86,.75,.9);
      continue;
    }
    column(p,0x75463b,x,h/2,z,.24,h,.52);
    for(let j=0;j<8;j++){
      const a=j*2.4;
      const u=x+Math.cos(a)*1.14,v=z+Math.sin(a)*1.14;
      if(j<3)bar(p,0x75463b,[x,h*.63,z],[u,h,v],.105);
      rock(p,j%3?stage.bloom:0xffdc76,u,h+.38+rand()*.65,v,1.23,1.22,1.21);
    }
    rock(p,stage.bloom,x,h+1.6,z,1.52,1.34,1.55);
  }
  for(let i=0;i<460;i++){
    const x=rand()*29-14.5,z=rand()*50-37;
    if(stage.ponds.some(([u,v])=>Math.hypot(u-x,v-z)<3.8))continue;
    if(route.slice(1).some(([u,v],j)=>{
      const [a,b]=route[j],dx=u-a,dz=v-b;
      const k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      return Math.hypot(x-a-dx*k,z-b-dz*k)<2.45;
    }))continue;
    rock(p,0x50ac58,x,.05,z,.12,.17,.11);
    if(i%3)rock(p,i%2?white:stage.bloom,x,.216,z,.12,.11,.12);
  }
  // Checkered finish arch.
  for(const d of [-1,1]){
    column(p,0x156583,d*2.3,1.77,-34,.142,3.54);
    oval(p,0xffc539,d*2.3,3.69,-34,.243,.243,.243);
  }
  for(let j=0;j<2;j++)for(let i=0;i<14;i++)
    box(p,(i+j)%2?white:0x21446a,(i-6.5)*.33,3.06+j*.33,-34,.33,.33,.17);
  batch(p);
}
