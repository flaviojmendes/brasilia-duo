import assert from 'node:assert/strict';
import {Mission} from '../src/mission.js';
import {courses} from '../src/routes.js';

const dt=1/90;
for(let i=0;i<courses.length;i++){
  const events=[];
  const m=new Mission(i,e=>events.push(e));
  if(!m.ane){
    m.power();
    assert.equal(m.flight,0,'Cannot send the axolotl from spawn');
  }
  for(let n=0;n<90*60&&!m.done;n++){
    const t=m.target;
    if(t.type==='star'&&m.reachable&&!m.flight)m.power();
    if(t.type==='gate'&&m.distance<4.2&&!m.cooldown)m.power();
    const speed=m.flight?0:1/Math.max(.5,m.distance);
    m.step(dt,(t.x-m.x)*speed,(t.z-m.z)*speed);
    for(const [x,z] of courses[i].ponds)assert.ok(Math.hypot(m.x-x,m.z-z)>=3.749);
  }
  assert.ok(m.done,'Could not finish '+m.course.name+' at '+m.x+','+m.z);
  assert.equal(events.at(-1),'win');
  assert.equal(events.includes('relay'),!!m.course.relay);
  assert.equal(events.filter(e=>e==='send').length,m.targets.filter(t=>t.type==='star').length);
  assert.equal(m.count,m.targets.length-1);
  console.log(m.course.name,m.elapsed.toFixed(2));
}
const m=new Mission(0,()=>{});
for(let i=0;i<150;i++)m.step(dt,0,-1);
assert.equal(m.count,0,'Ane needs a boost to clear a gate');

const beside=new Mission(0,()=>{});
beside.x=2.3;
for(let i=0;i<100;i++){
  if(i===40)beside.power();
  beside.step(dt,0,-1);
}
assert.ok(beside.z<beside.target.z);
assert.equal(beside.count,0,'Passing a post outside the ring cannot count');
const rescue=new Mission(1,()=>{});
for(let i=0;i<72;i++)rescue.step(dt,0,-1);
assert.ok(rescue.reachable);
rescue.power();
for(let i=0;i<65;i++)rescue.step(dt,0,0);
assert.equal(rescue.count,0,'Wait for the axolotl to bring the star back');
rescue.power();
for(let i=0;i<60;i++)rescue.step(dt,0,0);
assert.equal(rescue.count,1,'A second tap cannot interrupt the return trip');
