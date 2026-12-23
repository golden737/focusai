const test=require('node:test');
const assert=require('node:assert/strict');
const {propose,toMinutes,toTime}=require('../public/planner.js');
const date='2030-01-07';
const now=new Date(2030,0,6,12,0);
test('valida horas y convierte minutos',()=>{
  assert.equal(toMinutes('09:30'),570);
  assert.ok(Number.isNaN(toMinutes('25:00')));
  assert.equal(toTime(570),'09:30');
});
test('prioriza y evita conflictos con bloques existentes',()=>{
  const result=propose({date,now,start:'09:00',end:'12:00',
    tasks:[{id:'low',title:'Baja',priority:'low',estimatedMin:30},{id:'high',title:'Alta',priority:'high',estimatedMin:50}],
    events:[{id:'e',date,time:'09:30',duration:30}]});
  assert.deepEqual(result.blocks.map(b=>[b.taskId,b.time]),[['high','10:05'],['low','09:00']]);
  assert.equal(result.remaining,0);
});
test('omite tareas completadas, futuras y ya programadas',()=>{
  const result=propose({date,now,start:'09:00',end:'10:00',
    tasks:[{id:'a',completed:true},{id:'b',dueDate:'2030-01-08'},{id:'c'},{id:'d',estimatedMin:90}],
    events:[{id:'e',taskId:'c',date,time:'09:00',duration:20}]});
  assert.equal(result.blocks.length,0);assert.equal(result.remaining,1);
});
test('no programa en el pasado ni acepta horarios invertidos',()=>{
  const input={date,now:new Date(2030,0,7,10,7),start:'09:00',end:'11:00',tasks:[{id:'a',estimatedMin:25}],events:[]};
  assert.equal(propose(input).blocks[0].time,'10:15');
  assert.throws(()=>propose({...input,end:'08:00'}));
});
test('divide sesiones, reserva pausas y omite tareas bloqueadas',()=>{
  const result=propose({date,now,start:'09:00',end:'11:00',split:true,maxBlock:50,buffer:5,
    tasks:[{id:'a',title:'Largo',estimatedMin:100},{id:'b',title:'Bloqueado',status:'blocked'}],events:[]});
  assert.deepEqual(result.blocks.map(b=>[b.taskId,b.time,b.duration]),[['a','09:00',50],['a','09:55',50]]);
  assert.equal(result.remaining,0);
});
test('informa minutos pendientes cuando la tarea solo cabe parcialmente',()=>{
  const result=propose({date,now,start:'09:00',end:'10:00',split:true,maxBlock:50,
    tasks:[{id:'a',title:'Largo',estimatedMin:100}],events:[]});
  assert.equal(result.blocks.length,1);assert.equal(result.remaining,1);assert.equal(result.unscheduledMinutes,50);
});
