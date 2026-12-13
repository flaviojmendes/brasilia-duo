import * as T from './vendor/three.js';

// Use the front and back studies as UV references. Coordinates in the
// tables are pixels of the original 2720 x 1530 sheets, measured from top left.
const sheets = new Map();
function material(ane) {
  if (sheets.has(ane)) return sheets.get(ane);
  const surface = new T.MeshLambertMaterial({color:ane?0x704739:0xb88b56});
  sheets.set(ane,surface);
  const image = new Image();
  image.onload=()=>{
    const texture=new T.CanvasTexture(image);
    texture.colorSpace=T.SRGBColorSpace;
    // The illustrations already contain painted light and shadow.
    surface.map=surface.emissiveMap=texture;
    surface.color.set(0xbcbcbc);
    surface.emissive.set(0xc3c3c3);
    surface.needsUpdate=true;
  };
  image.src=ane?'./assets/girl-sheet.jpg':'./assets/boy-sheet.jpg';
  return surface;
}

// Each horizontal cross-section has independent front and rear UVs.
// The two halves meet on the same perimeter at the temples and ears.
function loft(parent,mat,rows,sample,steps=40) {
  const pos=[],uv=[],indices=[];
  for(const back of [false,true]){
    const first=pos.length/3;
    rows.forEach((row,i)=>{
      for(let j=0;j<=steps;j++){
        const angle=(j/steps-.5)*Math.PI;
        const {point,u,v}=sample(row,angle,back);
        pos.push(...point);uv.push(u/2720,1-v/1530);
        if(!i||!j)continue;
        const k=first+i*(steps+1)+j;
        const a=k-steps-2,b=a+1,c=k-1;
        if(back)indices.push(a,b,c,c,b,k);
        else indices.push(a,c,b,c,k,b);
      }
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const part=new T.Mesh(geo,mat);
  parent.add(part);
  return part;
}

// Height on the sheet, half-width, depth, then the back study's
// left edge, right edge and matching height. The jaw tapers below the ears.
const sections=[
  [293, 0, 0,1556,1556,297],
  [297,29,30,1536,1575,300],
  [306,49,49,1519,1594,309],
  [322,66,65,1499,1611,322],
  [340,75,74,1488,1622,340],
  [362,78,79,1483,1627,362],
  [382,77,79,1484,1626,382],
  [398,74,76,1485,1625,398],
  [414,70,70,1489,1620,414],
  [426,63,61,1497,1614,426],
  [437,55,50,1510,1607,435],
  [447,44,39,1525,1592,441],
  [456,30,25,1531,1583,448],
  [462,16,14,1541,1570,451],
  [465,0,0,1557,1557,452]
];
// Left edge, center line and right edge of each face. Unequal halves
// compensate for Ane's smiling three-quarter pose.
const smile=[
  [745,746,747],[722,749,762],[706,750,780],[683,755,803],
  [670,761,812],[665,765,816],[666,768,816],[666,772,812],
  [671,774,811],[678,773,810],[696,772,806],[715,771,796],
  [730,769,785],[745,767,777],[760,764,769]
];
const focused=[
  [331,332,333],[308,331,351],[293,331,367],[275,331,389],
  [264,331,397],[257,331,402],[256,331,402],[256,331,402],
  [256,331,402],[265,331,397],[277,331,386],[295,331,370],
  [307,331,356],[318,331,343],[329,331,333]
];
const jose=[
  [330,331,332],[306,331,351],[291,331,360],[277,331,388],
  [265,331,395],[259,331,397],[260,331,396],[266,331,395],
  [265,331,396],[276,331,386],[284,331,378],[295,331,368],
  [308,331,353],[319,331,343],[329,331,333]
];

// Sweep tapered locks along a curved centerline, including the curled
// tips that extend beyond the silhouette of the turnaround drawings.
function hair(head,ane){
  const mat=new T.MeshLambertMaterial({color:ane?0x51382f:0xb58556,emissive:ane?0x251712:0x50371d});
  const vertices=[],faces=[];
  function lock(start,bend,end,radius){
    const first=vertices.length/3, sides=8;
    const a=new T.Vector3(...start), b=new T.Vector3(...bend), c=new T.Vector3(...end);
    for(let i=0;i<=10;i++){
      const t=i/10;
      const center=a.clone().lerp(b,t).lerp(b.clone().lerp(c,t),t);
      const tangent=b.clone().sub(a).lerp(c.clone().sub(b),t).normalize();
      const across=new T.Vector3(0,0,1).cross(tangent).normalize();
      const normal=tangent.clone().cross(across);
      const r=radius*(1-t*t)*(.68+.5*Math.sin(Math.PI*t));
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides;
        const p=center.clone().addScaledVector(across,r*Math.cos(angle)).addScaledVector(normal,r*Math.sin(angle));
        vertices.push(p.x,p.y,p.z);
        if(i){
          const k=first+i*sides+j, next=first+i*sides+(j+1)%sides;
          faces.push(k-sides,next-sides,k,k,next-sides,next);
        }
      }
    }
  }
  const d=ane?-1:1;
  lock([d*.08,.327,.08],[d*.13,.43,.08],[d*.019,.49,.038],.028);
  lock([d*.093,.33,.06],[d*.17,.414,.01],[d*.234,.351,.02],.023);
  lock([-d*.053,.32,-.06],[-d*.239,.311,-.06],[-d*.302,.359,.007],.044);
  for(const s of [-1,1]){
    const r=ane?.344:.313;
    lock([s*(r-.04),.19,.015],[s*(r+.046),.04,0],[s*(r+.086),ane?-.095:.022,.042],.043);
    lock([s*.206,.23,.09],[s*(r+.069),.16,.101],[s*(r-.006),-.084,.099],.058);
    lock([s*.176,.244,-.044],[s*(r+.18),.053,-.08],[s*.166,-.292,-.019],.08);
    lock([s*.226,.034,-.047],[s*(r+.085),-.17,-.017],[s*.106,-.317,-.018],ane?.079:.056);
    lock([s*.14,.215,-.089],[s*(r+.127),.036,-.007],[s*.227,-.25,.004],.094);
    if(ane){
      for(const z of [-.02,-.115,-.215]){
        const x=s*(r+z*.52);
        lock([x,.082,z],[x+s*.021,-.177,z],[x-s*.048,-.31-z*.1,z+.02],.073);
        lock([x,.007,z],[x+s*.056,-.109,z],[x+s*.024,-.233,z+.012],.041);
      }
    }else{
      lock([s*.263,.205,.065],[s*.346,.13,.021],[s*.374,.188,.021],.041);
      lock([s*.26,.124,-.07],[s*.34,-.075,-.036],[s*.36,-.059,-.035],.051);
    }
    for(let i=0;i<3;i++){
      const x=s*(.036+i*.08),z=-.285+i*.043;
      lock([x,.036,z],[x+s*.026,-.175,z],[x+s*.058,ane?-.31:-.264,z+.093],.067);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  head.add(new T.Mesh(geo,mat));
}

export function portrait(head,ane){
  hair(head,ane);
  function shape(guide){
    const rows=sections.map((r,i)=>[...r,...guide[i]]);
    return loft(head,material(ane),rows,([y,w,depth,l,r,v,left,center,right],a,back)=>{
      const s=Math.sin(a),c=Math.cos(a);
      const x=w*s;
      const nose=6*Math.exp(-((y-413)**2/196+x*x/115));
      const cheek=4*Math.exp(-((y-416)**2/360+(Math.abs(x)-32)**2/360));
      // The chin projects forward of the neck. Shift each jaw ring
      // gradually so a profile retains the round cheeks of the drawing.
      const jaw=Math.max(0,(y-398)/67);
      const z=jaw*jaw*28+(back?-depth*c:depth*c*.94+(nose+cheek)*c);
      const scale=ane?.00472:.00445;
      let u=back?(r+l)/2-s*(r-l)/2:center+s*(s<0?center-left:right-center);
      // Match the near eye's spacing on both sides. Do this only for the
      // oblique study so the nose and temple wrap at equal distances.
      if(!back && guide===smile){
        // Keep the entire front chart on the same side of the source.
        // Switching UV direction mid-face would smear the fringe and lips.
        const mid=y===398?773:y===414?775:y===426?772:y===437?769:center;
        const span=mid-left;
        const extent=Math.abs(s);
        const first=Math.min(span*.54,w*.50);
        u=mid-Math.min(1,extent*2)*first-Math.max(0,extent*2-1)*(span-first);
      }
      return {point:[x*scale,(378-y)*scale,z*scale],u,v:back?v:y};
    });
  }
  const neutral=shape(ane?smile:jose);
  const effort=ane?shape(focused):null;
  if(effort)effort.visible=false;
  return boosting=>{
    if(!effort)return;
    effort.visible=boosting;neutral.visible=!boosting;
  };
}

export function skirt(body){
  // Scalloped hem flares forward over the knees on the tricycle.
  const rows=[[.329,.205,.174,568],[.285,.221,.192,578],[.19,.265,.255,603],
    [.105,.307,.308,645],[.021,.369,.36,687],[-.016,.375,.362,709]];
  loft(body,material(true),rows,([y,w,d,v],a,back)=>{
    const t=(.329-y)/.345;
    const fold=Math.cos(14*a)*t;
    const s=Math.sin(a),c=Math.cos(a);
    // The front turnaround has hands on hips. Sample within the folds
    // above the hem to keep fingers off the fabric at grazing angles.
    const u=back?1558-s*(46+t*35):331+s*(v<645?34:66);
    return {point:[s*(w+.014*fold),y+.009*fold+(back?0:.058*c*t),c*(d+.016*fold)*(back?-.76:1.19)],u,v};
  },64);
}

export function fleece(body){
  const rows=[[.59,.145,.139,467],[.535,.24,.174,485],[.455,.27,.198,514],
    [.382,.266,.206,535],[.382,.266,.206,542],[.364,.264,.206,549],[.275,.274,.221,578],
    [.12,.293,.224,624],[.057,.288,.213,652],[.008,.262,.19,669]];
  loft(body,material(false),rows,([y,w,d,v],a,back)=>{
    const s=Math.sin(a);
    // Below the zipper, use the back's uninterrupted teal fabric on both
    // sides. The toy is a separate moving mesh.
    const u=back||v>535?1553-s*(v<485?36:50):331+s*(v<485?30:52);
    return {point:[w*s,y,d*Math.cos(a)*(back?-1:1)],u,v};
  });
}
