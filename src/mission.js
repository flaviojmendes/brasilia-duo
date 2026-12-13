import {courses,objectives,spawn} from './routes.js';
const clamp=(x,low,high)=>Math.max(low,Math.min(x,high));

export class Mission {
  constructor(index,emit){
    this.course=courses[index];
    this.targets=objectives(this.course);
    this.emit=emit;
    this.x=spawn[0];this.z=spawn[1];this.yaw=Math.PI;
    this.count=0;this.elapsed=0;this.stride=0;
    this.ane=!!this.course.gates.length;
    this.speed=0;this.burst=0;this.cooldown=0;this.flight=0;
    this.done=false;
  }
  get target(){return this.targets[this.count]}
  get distance(){return Math.hypot(this.x-this.target.x,this.z-this.target.z)}
  get reachable(){return this.distance<=7.6}
  power(){
    if(this.done||this.flight||this.cooldown>0)return;
    if(this.ane){
      this.burst=1.12;this.cooldown=1.52;
      this.emit('boost');
    }else if(this.target.type==='star'){
      if(!this.reachable){this.emit('far');return}
      this.flight=.001;this.emit('send');
    }
  }
  advance(){
    if(this.target.type==='finish'){
      this.done=true;this.emit('win');return;
    }
    this.count++;
    if(this.course.relay&&this.count===this.course.gates.length){
      this.ane=false;this.burst=0;this.cooldown=0;this.speed=0;
      this.emit('relay');
    }else this.emit('point');
  }
  step(dt,dx,dz){
    if(this.done)return;
    this.elapsed+=dt;
    this.burst=Math.max(0,this.burst-dt);
    this.cooldown=Math.max(0,this.cooldown-dt);
    // A short initial impulse lets a stationary rider launch from the line.
    const input=Math.min(1,Math.hypot(dx,dz));
    const maxSpeed=this.burst?12.4:this.ane?6.6:5.7;
    const goal=Math.max(input,this.burst>.88?.75:0)*maxSpeed;
    this.speed+=(goal-this.speed)*Math.min(1,dt*(this.ane?11:19));
    if(input>.03){
      const offset=Math.atan2(dx,dz)-this.yaw;
      this.yaw+=Math.atan2(Math.sin(offset),Math.cos(offset))*Math.min(1,dt*(this.ane?13:22));
    }
    this.stride+=this.speed*dt*2.35;
    const prevX=this.x,prevZ=this.z;
    let x=this.x+Math.sin(this.yaw)*this.speed*dt;
    let z=this.z+Math.cos(this.yaw)*this.speed*dt;
    // Slide around the shoreline. Only the helper can enter the water.
    for(const [u,v] of this.course.ponds){
      const radius=Math.hypot(x-u,z-v);
      if(radius<3.75){
        x=u+(x-u)*3.75/radius;z=v+(z-v)*3.75/radius;
      }
    }
    this.x=clamp(x,-12.5,12.5);this.z=clamp(z,-37,13.3);
    const t=this.target;
    if(t.type==='star'){
      if(this.course.drift&&!this.flight){
        const [u,v]=this.course.ponds[this.count];
        t.x=u+1.94*Math.cos(this.elapsed*1.38);
        t.z=v+1.94*Math.sin(this.elapsed*1.38);
      }
      if(this.flight){
        this.flight+=dt/1.26;
        if(this.flight>=1){this.flight=0;this.advance()}
      }
    }else{
      // Intersect this movement segment with the arch plane. Riding alongside
      // the gate or boosting near a post should never award a checkpoint.
      const last=this.targets[this.count-1]||{x:spawn[0],z:spawn[1]};
      const nx=t.type==='finish'?0:last.x-t.x;
      const nz=t.type==='finish'?1:last.z-t.z;
      const side=(x,z)=>(x-t.x)*nx+(z-t.z)*nz;
      const a=side(prevX,prevZ),b=side(this.x,this.z);
      if(a!==b && a*b<=0){
        const k=a/(a-b);
        const across=Math.hypot(prevX+(this.x-prevX)*k-t.x,prevZ+(this.z-prevZ)*k-t.z);
        if(t.type==='finish' && across<2.22)this.advance();
        if(t.type==='gate' && across<1.85){
          if(this.burst>0)this.advance();
          else if(a!==0)this.emit('miss');
        }
      }
    }
  }
}
