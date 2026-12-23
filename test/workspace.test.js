const test=require('node:test'),assert=require('node:assert/strict');
const w=require('../public/workspace.js'),p=require('../public/planner.js');
test('tablero y filtros combinan estado, proyecto y búsqueda',()=>{
  const tasks=[{id:'a',title:'Diseñar',tags:['web'],projectId:'p',status:'in_progress'},{id:'b',title:'Leer',completed:true}];
  assert.equal(w.taskState(tasks[0]),'in_progress');assert.equal(w.taskState(tasks[1]),'done');
  assert.deepEqual(w.filterTasks(tasks,{query:'WEB',projectId:'p',filter:'pending'}).map(t=>t.id),['a']);
  w.setState(tasks[0],'done');assert.equal(tasks[0].completed,true);
  w.setState(tasks[0],'blocked');assert.equal(tasks[0].completed,false);
});
test('hábitos respetan días previstos y rachas',()=>{
  const h={id:'h',frequency:'weekdays'},logs=['2026-12-18','2026-12-21','2026-12-22'].map(date=>({habitId:'h',date}));
  assert.equal(w.habitDue(h,'2026-12-20'),false);
  assert.equal(w.habitStreak(h,logs,'2026-12-23'),3);
  assert.equal(w.habitStreak(h,logs,'2026-12-24'),0);
});
test('metas con hitos calculan el progreso',()=>{
  assert.equal(w.goalProgress({progress:17}),17);
  assert.equal(w.goalProgress({milestones:[{completed:true},{completed:false}]}),50);
});
test('agenda ubica bloques solapados en carriles separados',()=>{
  const day='2030-01-07',events=[{id:'a',date:day,time:'09:00',duration:60},{id:'b',date:day,time:'09:30',duration:30},{id:'c',date:day,time:'10:00',duration:30}];
  const layout=w.calendarLayout(events,[day],p.toMinutes);
  assert.deepEqual(layout.map(x=>[x.event.id,x.lane,x.columns]),[['a',0,2],['b',1,2],['c',0,1]]);
});
test('resumen limita las fechas del período',()=>{
  const r=w.summarize([{date:'2026-12-20',durationMin:30},{date:'2026-12-21',durationMin:45}], '2026-12-21','2026-12-23');
  assert.equal(r.total,45);assert.equal(r.sessions,1);
});
test('constancia distingue racha actual y máxima',()=>{
  const logs=['2026-12-18','2026-12-19','2026-12-20','2026-12-23'].map(date=>({date,durationMin:10}));
  assert.equal(w.focusStreak(logs,'2026-12-24'),1);
  assert.equal(w.longestFocusStreak(logs),3);
});
test('series laborables saltan el fin de semana',()=>{
  assert.deepEqual(w.repeatedDates('2026-12-18','weekdays',3),['2026-12-18','2026-12-21','2026-12-22']);
  assert.deepEqual(w.repeatedDates('2026-12-18','weekly',2),['2026-12-18','2026-12-25']);
});
