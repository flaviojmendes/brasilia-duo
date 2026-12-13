// Fixed north-up plan. The white triangle follows the current camera bearing.
export function drawMap(ctx,session,angle){
  ctx.clearRect(0,0,172,272);
  ctx.save();
  ctx.beginPath();ctx.roundRect(2,2,168,268,22);
  ctx.fillStyle='#153858d9';ctx.fill();
  ctx.lineWidth=4;ctx.strokeStyle='#ffffffbe';ctx.stroke();
  ctx.translate(86,190);ctx.scale(4.5,4.5);
  const dot=(x,z,r,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill();
  };
  for(const [x,z] of session.course.ponds)dot(x,z,3.55,'#37a9d8');
  ctx.beginPath();ctx.moveTo(session.x,session.z);
  for(const t of session.targets.slice(session.count))ctx.lineTo(t.x,t.z);
  ctx.strokeStyle='#fff9';ctx.setLineDash([1.2,1.3]);ctx.lineWidth=.48;ctx.stroke();
  for(let i=session.count+1;i<session.targets.length;i++){
    const t=session.targets[i];dot(t.x,t.z,1.03,'#fff9');
  }
  const {x,z}=session.target;
  dot(x,z,2.3,'#ffb81a');dot(x,z,1.16,'#fff6b8');
  ctx.translate(session.x,session.z);
  ctx.rotate(-angle);
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(2.4,1.9);ctx.lineTo(0,1.15);ctx.lineTo(-2.4,1.9);ctx.closePath();
  ctx.setLineDash([]);ctx.strokeStyle='#123555';ctx.lineWidth=.7;ctx.stroke();ctx.fill();
  ctx.restore();
}
