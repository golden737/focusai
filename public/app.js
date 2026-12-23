/* Focus AI: espacio personal. Sin módulos de empresas ni de RR. HH. */
'use strict';
const $ = s => document.querySelector(s);
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  spark:'<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12m-6-12 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2"/>',
  play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  chart:'<path d="M4 20h17M7 16v-5m5 5V5m5 11V8"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/>',
  settings:'<circle cx="12" cy="12" r="4"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3z"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
function dateKey(d = new Date()) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
function dayDate(key) { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d,12); }
function shift(key,n) { const d=dayDate(key); d.setDate(d.getDate()+n); return dateKey(d); }
function monday(key) { return shift(key,-((dayDate(key).getDay()+6)%7)); }
const fmtDate = (key,options) => new Intl.DateTimeFormat('es',options).format(dayDate(key));
const today = () => dateKey();
const minutes = n => { n=Math.max(0,Math.round(n||0)); return n>=60 ? `${Math.floor(n/60)} h${n%60?' '+n%60+' min':''}` : `${n} min`; };
const storeKey='focus-ai-time-v1', timerKey='focus-ai-time-timer-v1';
function emptySpace() { return {version:1, tasks:[], events:[], projects:[], habits:[], habitLogs:[], goals:[], logs:[], demo:false, theme:'dark', reminders:false}; }
function sample() {
  const d=today(), s=emptySpace(); s.demo=true;
  s.projects=[{id:'p1',title:'Proyecto personal'},{id:'p2',title:'Aprendizaje'}];
  s.tasks=[
    {id:'t1',title:'Definir prioridades del día',priority:'high',dueDate:d,projectId:'p1',completed:false,estimatedMin:25},
    {id:'t2',title:'Revisar avances del proyecto',priority:'high',dueDate:d,projectId:'p1',completed:false,estimatedMin:50},
    {id:'t3',title:'Leer y tomar notas',priority:'medium',dueDate:d,projectId:'p2',completed:false,estimatedMin:30},
    {id:'t4',title:'Organizar el espacio de trabajo',priority:'low',dueDate:d,projectId:'',completed:true,estimatedMin:15}
  ];
  s.events=[
    {id:'e1',title:'Planificación del día',date:d,time:'09:00',duration:30,projectId:'p1'},
    {id:'e2',title:'Trabajo profundo',date:d,time:'10:00',duration:50,projectId:'p1'},
    {id:'e3',title:'Lectura y aprendizaje',date:d,time:'16:00',duration:30,projectId:'p2'}
  ];
  s.habits=[{id:'h1',title:'Planificar la mañana'},{id:'h2',title:'Pausa activa'}];
  s.goals=[{id:'g1',title:'Completar un proyecto personal',targetDate:shift(d,30),progress:35}];
  s.logs=Array.from({length:6},(_,i)=>({id:'l'+i,date:shift(d,i-5),durationMin:[45,70,40,95,55,50][i],mode:'focus'}));
  return s;
}
function normalize(raw) {
  if (!raw || raw.version!==1 || typeof raw!=='object') throw new Error('El archivo no es un espacio válido de Focus AI.');
  const out=emptySpace();
  for (const k of ['tasks','events','projects','habits','habitLogs','goals','logs']) {
    if (raw[k] !== undefined && !Array.isArray(raw[k])) throw new Error('Formato inválido: '+k);
    out[k]=(raw[k]||[]).filter(x=>x && typeof x==='object' && typeof x.id==='string' && x.id.length<=128);
  }
  const str=x=>typeof x==='string'?x.slice(0,2000):'';
  const validDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&dateKey(dayDate(x))===x;
  const number=(x,max)=>Math.min(max,Math.max(0,Number(x)||0));
  out.tasks=out.tasks.map(t=>({id:t.id,title:str(t.title),description:str(t.description),priority:['high','medium','low','none'].includes(t.priority)?t.priority:'none',
    dueDate:validDay(t.dueDate)?t.dueDate:'',projectId:str(t.projectId),completed:!!t.completed,archived:!!t.archived,
    estimatedMin:number(t.estimatedMin,1440),repeat:['daily','weekdays','weekly'].includes(t.repeat)?t.repeat:'none',parentId:str(t.parentId),
    subtasks:(Array.isArray(t.subtasks)?t.subtasks:[]).filter(s=>s&&typeof s.id==='string').map(s=>({id:s.id,title:str(s.title),completed:!!s.completed}))}));
  out.events=out.events.filter(e=>validDay(e.date)&&Number.isFinite(FocusPlanner.toMinutes(e.time))).map(e=>({id:e.id,title:str(e.title),date:e.date,time:e.time,
    duration:number(e.duration,1440)||30,projectId:str(e.projectId),taskId:str(e.taskId)}));
  for (const k of ['projects','habits']) out[k]=out[k].map(x=>({id:x.id,title:str(x.title)}));
  out.goals=out.goals.map(g=>({id:g.id,title:str(g.title),targetDate:validDay(g.targetDate)?g.targetDate:'',progress:number(g.progress,100)}));
  out.habitLogs=out.habitLogs.filter(l=>validDay(l.date)).map(l=>({id:l.id,habitId:str(l.habitId),date:l.date}));
  out.logs=out.logs.filter(l=>validDay(l.date)).map(l=>({id:l.id,date:l.date,durationMin:number(l.durationMin,1440),taskId:str(l.taskId),projectId:str(l.projectId),mode:str(l.mode)}));
  out.demo=!!raw.demo; out.theme=raw.theme==='light'?'light':'dark';out.reminders=!!raw.reminders;return out;
}
function readLocal(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
let space;
try { space=readLocal(storeKey) ? normalize(readLocal(storeKey)) : sample(); } catch { space=sample(); }
let timer=readLocal(timerKey)||{mode:'focus',duration:25,elapsed:0,startedAt:null,taskId:''};
let page='today', tab='tasks', selected=today(), week=monday(today()), filter='all', status={cloud:false,ai:false,user:null}, revision=0;
let saveQueue=Promise.resolve(), syncConflict=false, toastTimeout, chat=[], useConnected=false, offline=false;
const routes={today:'hoy',plan:'planificacion',focus:'enfoque',insights:'analisis'};
function readRoute() {
  const [route,section]=location.hash.slice(1).split('/');
  page=Object.keys(routes).find(k=>routes[k]===route)||'today';
  if(page==='plan'&&Object.hasOwn(kinds,section)) tab=section;
}
function navigate(next,section) {
  page=next;if(section&&Object.hasOwn(kinds,section)) tab=section;
  const hash='#'+routes[page]+(page==='plan'?'/'+tab:'');
  if(location.hash!==hash) history.pushState(null,'',hash);
  render();window.scrollTo(0,0);
}
function toast(message) { const t=$('#toast'); t.textContent=message;t.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.remove('show'),3600); }
async function api(path,method='GET',data) {
  const r=await fetch('/api/'+path,{method,headers:method==='GET'?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
  const result=await r.json(); if (!r.ok) throw Object.assign(new Error(result.error||'Error de conexión.'),{status:r.status}); return result;
}
function save() {
  if (!status.user) {
    try { localStorage.setItem(storeKey,JSON.stringify(space)); } catch { toast('No se pudo guardar en este navegador. Exporta una copia.'); }
    return;
  }
  if (syncConflict) { toast('Sin sincronizar. Recarga el espacio desde Ajustes.'); return; }
  const snapshot=JSON.parse(JSON.stringify(space));
  saveQueue=saveQueue.then(async()=>{
    if (syncConflict) return;
    try { const r=await api('space','PUT',{document:snapshot,revision});revision=r.revision; }
    catch(e) { syncConflict=true;toast(e.status===409?e.message:'No se pudo sincronizar. Exporta tus cambios antes de recargar.'); }
  });
}
const scopedTimerKey = () => timerKey+(status.user?':'+status.user.id:'');
function persistTimer() { try { localStorage.setItem(scopedTimerKey(),JSON.stringify(timer)); } catch {} }
function loadTimer() { timer=readLocal(scopedTimerKey())||{mode:'focus',duration:25,elapsed:0,startedAt:null,taskId:''}; }
const project = id => space.projects.find(p=>p.id===id)?.title || 'Sin proyecto';
const elapsed = () => Math.max(0,Number(timer.elapsed||0)+(timer.startedAt?Math.floor((Date.now()-timer.startedAt)/1000):0));
const isBreak = () => timer.mode==='break';
function timerDisplay() {
  const n=timer.mode==='stopwatch'?elapsed():Math.max(0,timer.duration*60-elapsed());
  return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
}
function orbit() {
  const ticks=Array.from({length:72},(_,i)=>{
    const a=i*Math.PI/36, r1=i%6===0?123:128, r2=133;
    return `<line x1="${140+Math.sin(a)*r1}" y1="${140-Math.cos(a)*r1}" x2="${140+Math.sin(a)*r2}" y2="${140-Math.cos(a)*r2}" stroke="${i%6===0?'#aaa2ff':'#756ec0'}" stroke-width="${i%6===0?1.6:1}" opacity="${i%6===0?.9:.45}"/>`;
  }).join('');
  return `<div class="orbit" aria-label="Temporizador de enfoque">
    <svg viewBox="0 0 280 280" aria-hidden="true"><defs>
      <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c4aaff"/><stop offset=".5" stop-color="#8582ff"/><stop offset="1" stop-color="#5ed5e5"/></linearGradient>
      <radialGradient id="ringGlow"><stop stop-color="#7468ff" stop-opacity=".22"/><stop offset="1" stop-color="#7468ff" stop-opacity="0"/></radialGradient>
    </defs><circle cx="140" cy="140" r="140" fill="url(#ringGlow)"/>
    ${ticks}<circle cx="140" cy="140" r="119" fill="none" stroke="#a69aff" stroke-opacity=".22" stroke-dasharray="12 6 2 6"/>
    <circle cx="140" cy="140" r="115" fill="#15142e" fill-opacity=".5" stroke="#8580dd" stroke-opacity=".24"/>
    <circle cx="140" cy="140" r="107" fill="none" stroke="#817aff" stroke-opacity=".2" stroke-width="5"/>
    <circle class="timer-ring" cx="140" cy="140" r="107" fill="none" stroke="url(#ringGradient)" stroke-width="5" stroke-linecap="round" stroke-dasharray="672.3" stroke-dashoffset="95" transform="rotate(-90 140 140)"/>
    <circle cx="140" cy="140" r="96" fill="none" stroke="#9a91ff" stroke-opacity=".18" stroke-dasharray="2 5"/>
    <path d="M58 105 A90 90 0 0 1 117 53 M223 175 A90 90 0 0 1 165 227" fill="none" stroke="#9c90ff" stroke-opacity=".35" stroke-width="1.4"/>
    <path d="M44 140h8m176 0h8M140 44v8m0 176v8" stroke="#b0a7ff" stroke-opacity=".55" stroke-width="1.4"/>
    <circle cx="140" cy="33" r="4" fill="#c6baff"/></svg>
    <div class="orbit-center"><div class="time" data-timer>${timerDisplay()}</div><small data-timer-label>${timer.startedAt?'En curso':timer.elapsed?'En pausa':isBreak()?'Descanso':'Enfoque'}</small></div></div>`;
}
function timerButton() { return `<button class="btn primary" data-action="timer-toggle">${icon(timer.startedAt?'pause':'play')}${timer.startedAt?'Pausar sesión':timer.elapsed?'Reanudar sesión':isBreak()?'Iniciar descanso':'Iniciar enfoque'}</button>`; }
function updateTimer() {
  document.querySelectorAll('[data-timer]').forEach(e=>e.textContent=timerDisplay());
  document.querySelectorAll('[data-timer-label]').forEach(e=>e.textContent=timer.startedAt?'En curso':timer.elapsed?'En pausa':isBreak()?'Descanso':'Enfoque');
  const progress=timer.mode==='stopwatch'?Math.min(1,elapsed()/1500):Math.min(1,elapsed()/(timer.duration*60));
  document.querySelectorAll('.timer-ring').forEach(e=>e.setAttribute('stroke-dashoffset',String(95+577*progress)));
  if (timer.startedAt && timer.mode!=='stopwatch' && elapsed()>=timer.duration*60) finishTimer(true);
}
function toggleTimer() {
  if (timer.startedAt) { timer.elapsed=elapsed();timer.startedAt=null; }
  else timer.startedAt=Date.now();
  persistTimer();render();
}
function finishTimer(complete=false) {
  const seconds=complete?timer.duration*60:elapsed();
  if (seconds>0&&!isBreak()) {
    space.logs.push({id:uid(),date:today(),durationMin:Math.max(1,Math.round(seconds/60)),taskId:timer.taskId||'',mode:timer.mode});
    save();toast('Sesión de enfoque guardada.');
  } else toast(isBreak()?'Descanso finalizado.':'Sesión reiniciada.');
  timer={mode:isBreak()?'focus':timer.mode,duration:isBreak()?25:timer.duration,elapsed:0,startedAt:null,taskId:timer.taskId||''};persistTimer();render();
}
function head(title,sub,action='') { return `<div class="panel-head"><div><h2>${title}</h2><p>${sub}</p></div>${action}</div>`; }
function crumb(label) { return `<div class="breadcrumb"><div class="crumb-left">Mi espacio ${icon('chevron')} <strong>${label}</strong>${space.demo?'<span class="pill demo-pill">Ejemplo</span>':''}</div><div class="date-label">${icon('calendar')}${esc(fmtDate(today(),{weekday:'long',day:'numeric',month:'long'}))}</div></div>`; }
function metric(name,value,ico,color,note) { return `<div class="metric"><div class="metric-icon ${color}">${icon(ico)}</div><div><div class="metric-value">${value}</div><div class="metric-label">${name}</div></div><span class="metric-note">${note}</span></div>`; }
const sumLogs = logs => logs.reduce((a,l)=>a+(Number(l.durationMin)||0),0);
function weekChart(end=today()) {
  const days=Array.from({length:7},(_,i)=>shift(end,i-6));
  const values=days.map(d=>sumLogs(space.logs.filter(l=>l.date===d)));
  const max=Math.max(60,...values);
  return `<div class="weekly-bars" role="img" aria-label="Minutos de enfoque de los últimos siete días">${values.map((v,i)=>`<div class="bar-column" title="${esc(days[i])}: ${v} min"><div class="bar ${i===6?'current':''}" style="height:${Math.max(3,v/max*88)}%"></div></div>`).join('')}</div>
  <div class="bar-labels">${days.map(d=>`<span>${esc(fmtDate(d,{weekday:'short'}).replace('.',''))}</span>`).join('')}</div>`;
}
function timeline(events) {
  if (!events.length) return '<div class="empty">No hay bloques programados para este día.</div>';
  return `<div class="timeline">${[...events].sort((a,b)=>String(a.time).localeCompare(String(b.time))).map((e,i)=>`
    <div class="timeline-row"><div class="timeline-time">${esc(e.time||'—')}</div><div class="track"></div>
    <button class="time-block ${['','cyan','amber'][i%3]}" data-action="edit" data-kind="events" data-id="${esc(e.id)}">
      <div class="grow"><div class="block-title">${esc(e.title)}</div><div class="block-meta">${esc(project(e.projectId))}</div></div>
      <span class="block-duration">${Number(e.duration)||0} min</span></button></div>`).join('')}</div>`;
}
function dayMap(events) {
  const slots=events.map(e=>({e,start:FocusPlanner.toMinutes(e.time),length:Number(e.duration)||30})).filter(s=>Number.isFinite(s.start)).sort((a,b)=>a.start-b.start);
  const start=Math.max(0,Math.floor(Math.min(480,...slots.map(s=>s.start))/60)*60);
  const end=Math.min(1440,Math.ceil(Math.max(1200,...slots.map(s=>s.start+s.length))/60)*60);
  const span=end-start, now=new Date(), minute=now.getHours()*60+now.getMinutes();
  const labels=Array.from({length:4},(_,i)=>Math.round((start+(span*i/3))/60)*60);
  return `<div class="day-map"><div class="map-heading"><span>Distribución del día</span><span>${minutes(slots.reduce((n,s)=>n+s.length,0))} previstos</span></div>
    <div class="map-rail">${slots.map((s,i)=>`<button class="map-block map-${i%3}" style="left:${(s.start-start)/span*100}%;width:${Math.min(s.length,end-s.start)/span*100}%" data-action="edit" data-kind="events" data-id="${esc(s.e.id)}" title="${esc(s.e.time+' · '+s.e.title)}" aria-label="Editar ${esc(s.e.title)}"></button>`).join('')}
    ${minute>=start&&minute<=end?`<i class="now-marker" style="left:${(minute-start)/span*100}%" title="Hora actual"></i>`:''}</div>
    <div class="map-labels">${labels.map(n=>`<span>${FocusPlanner.toTime(n)}</span>`).join('')}</div></div>`;
}
const priorityLabel={high:'Alta',medium:'Media',low:'Baja',none:'Sin prioridad'};
function taskRow(t) {
  const sub=Array.isArray(t.subtasks)?t.subtasks:[];
  return `<div class="task-row"><button class="check ${t.completed?'checked':''}" data-action="toggle-task" data-id="${esc(t.id)}" aria-label="${t.completed?'Marcar pendiente':'Completar tarea'}">${t.completed?icon('check'):''}</button>
    <div class="task-content ${t.completed?'done':''} clickable" data-action="edit" data-kind="tasks" data-id="${esc(t.id)}" role="button" tabindex="0">
      <div class="item-title">${esc(t.title)}</div><div class="item-meta">${esc(t.projectId?project(t.projectId):t.dueDate?fmtDate(t.dueDate,{day:'numeric',month:'short'}):'Sin fecha')}${t.estimatedMin?' · '+Number(t.estimatedMin)+' min':''}${sub.length?' · '+sub.filter(s=>s.completed).length+'/'+sub.length+' pasos':''}</div></div>
    <span class="pill ${['high','medium','low'].includes(t.priority)?t.priority:''}">${esc(priorityLabel[t.priority]||'Sin prioridad')}</span></div>`;
}
function todayPage() {
  const d=today(), tasks=space.tasks.filter(t=>t.dueDate===d&&!t.archived), done=tasks.filter(t=>t.completed).length;
  const logs=space.logs.filter(l=>l.date===d), events=space.events.filter(e=>e.date===d);
  const priorities=[...tasks].sort((a,b)=>Number(a.completed)-Number(b.completed)||(['high','medium','low','none'].indexOf(a.priority)-['high','medium','low','none'].indexOf(b.priority))).slice(0,5);
  return crumb('Hoy')+`<section class="hero">
    <div class="hero-copy"><span class="hero-tag"><i class="status-dot"></i> CENTRO DE ENFOQUE</span>
    <h1>Tu día, en <span>foco.</span></h1>
    <p>Organiza tus bloques de tiempo, prioriza lo importante y entra en sesión con claridad.</p>
    <div class="hero-actions">${timerButton()}<button class="btn secondary" data-action="smart-plan">${icon('spark')} Planificar mi día</button></div></div>
    ${orbit()}</section>
    <section class="metrics" aria-label="Resumen de hoy">
    ${metric('Tiempo enfocado',minutes(sumLogs(logs)),'clock','cyan','Hoy')}
    ${metric('Tareas completadas',done+' / '+tasks.length,'check','green','Hoy')}
    ${metric('Bloques previstos',String(events.length),'calendar','','Hoy')}</section>
    <div class="section-grid"><section class="panel">
    ${head('Agenda de hoy','Tus bloques de tiempo programados.',`<button class="btn small ghost" data-action="new" data-kind="events">${icon('plus')} Bloque</button>`)}
    ${dayMap(events)}${timeline(events)}</section>
    <div class="stack"><section class="panel">
    ${head('Prioridades','Lo que tienes para hoy.',`<button class="btn small ghost" data-action="new" data-kind="tasks">${icon('plus')} Tarea</button>`)}
    ${priorities.length?priorities.map(taskRow).join(''):'<div class="empty">No tienes tareas para hoy.</div>'}</section>
    <section class="panel">${head('Pulso semanal','Minutos de enfoque · últimos 7 días',`<button class="btn small ghost" data-page="insights" aria-label="Ver análisis">${icon('arrow')}</button>`)}
    ${weekChart()}</section></div></div>`;
}
const kinds={tasks:'tarea',events:'bloque',projects:'proyecto',habits:'hábito',goals:'meta'};
const tabLabels={tasks:'Tareas',events:'Agenda',projects:'Proyectos',habits:'Hábitos',goals:'Metas'};
function pageHead(kicker,title,subtitle,action='') {
  return `<div class="page-head"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1><p class="muted">${subtitle}</p></div>${action}</div>`;
}
function newButton(kind) { return `<button class="btn primary" data-action="new" data-kind="${kind}">${icon('plus')} Crear ${kinds[kind]}</button>`; }
function editButton(kind,id) { return `<button class="btn small ghost" data-action="edit" data-kind="${kind}" data-id="${esc(id)}">Editar</button>`; }
function planPage() {
  let content='';
  if (tab==='tasks') {
    const tasks=space.tasks.filter(t=>!t.archived&&(filter==='all'||(filter==='done'?t.completed:!t.completed)));
    content=`<div class="filter-row">${[['all','Todas'],['pending','Pendientes'],['done','Completadas']].map(([k,l])=>`<button class="tab ${filter===k?'active':''}" data-action="filter" data-value="${k}">${l}</button>`).join('')}</div>
      <section class="panel">${tasks.length?tasks.map(taskRow).join(''):'<div class="empty">No hay tareas en esta vista.</div>'}</section>`;
  } else if (tab==='events') {
    const days=Array.from({length:7},(_,i)=>shift(week,i));
    content=`<section class="panel">${head('Agenda semanal',fmtDate(week,{day:'numeric',month:'long'})+' – '+fmtDate(shift(week,6),{day:'numeric',month:'long'}),
      `<div class="button-row"><button class="btn small" data-action="week-prev" aria-label="Semana anterior">‹</button><button class="btn small" data-action="week-today">Hoy</button><button class="btn small" data-action="week-next" aria-label="Semana siguiente">›</button></div>`)}
      <div class="week-strip">${days.map(d=>`<button class="day-btn ${selected===d?'active':''}" data-action="select-day" data-value="${d}"><span>${esc(fmtDate(d,{weekday:'short'}))}</span><strong>${dayDate(d).getDate()}</strong></button>`).join('')}</div>
      ${timeline(space.events.filter(e=>e.date===selected))}</section>`;
  } else if (tab==='projects') {
    content=`<section class="panel">${space.projects.length?space.projects.map(p=>{
      const tasks=space.tasks.filter(t=>t.projectId===p.id),done=tasks.filter(t=>t.completed).length;
      return `<div class="list-line"><div class="item-icon">${icon('folder')}</div><div class="grow"><div class="item-title">${esc(p.title)}</div><div class="item-meta">${done} de ${tasks.length} tareas completadas</div></div>${editButton('projects',p.id)}</div>`;
    }).join(''):'<div class="empty">Crea un proyecto para agrupar tus tareas.</div>'}</section>`;
  } else if (tab==='habits') {
    content=`<section class="panel">${head('Hábitos de hoy','Marca cada hábito cuando lo completes.')}
      ${space.habits.length?space.habits.map(h=>{
        const checked=space.habitLogs.some(l=>l.habitId===h.id&&l.date===today());
        return `<div class="list-line"><button class="check ${checked?'checked':''}" data-action="habit-toggle" data-id="${esc(h.id)}" aria-label="Cambiar estado de hábito">${checked?icon('check'):''}</button><div class="grow item-title">${esc(h.title)}</div>${editButton('habits',h.id)}</div>`;
      }).join(''):'<div class="empty">Todavía no tienes hábitos.</div>'}</section>`;
  } else {
    content=`<section class="panel">${space.goals.length?space.goals.map(g=>`<div class="list-line"><div class="item-icon">${icon('target')}</div><div class="grow"><div class="item-title">${esc(g.title)}</div>
      <div class="item-meta">${Number(g.progress)||0}% · ${g.targetDate?esc(fmtDate(g.targetDate,{day:'numeric',month:'short'})):'Sin fecha'}</div>
      <div class="progress"><span style="width:${Math.min(100,Math.max(0,Number(g.progress)||0))}%"></span></div></div>${editButton('goals',g.id)}</div>`).join(''):'<div class="empty">Todavía no tienes metas.</div>'}</section>`;
  }
  return crumb('Planificación')+pageHead('ORGANIZAR','Planificación','Distribuye tu tiempo y da seguimiento a tus compromisos.',newButton(tab))+
    `<div class="tabs" aria-label="Secciones de planificación">${Object.entries(tabLabels).map(([k,l])=>`<button class="tab ${tab===k?'active':''}" data-action="tab" data-value="${k}">${l}</button>`).join('')}</div>`+content;
}
function focusPage() {
  const opts=space.tasks.filter(t=>!t.completed&&!t.archived).map(t=>`<option value="${esc(t.id)}" ${timer.taskId===t.id?'selected':''}>${esc(t.title)}</option>`).join('');
  const logs=[...space.logs].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,8);
  return crumb('Enfoque')+pageHead('CONCENTRACIÓN','Espacio de enfoque','Dedica una sesión a una sola actividad y registra tu tiempo.')+
    `<div class="focus-layout"><section class="panel focus-stage">
      <div class="tabs">${[['focus','25 min'],['deep','50 min'],['stopwatch','Cronómetro'],['break5','Pausa 5 min'],['break15','Pausa 15 min']].map(([m,l])=>`<button class="tab ${timer.mode===m||(timer.mode==='break'&&m==='break'+timer.duration)?'active':''}" data-action="timer-mode" data-value="${m}" ${timer.startedAt||timer.elapsed?'disabled':''}>${l}</button>`).join('')}</div>
      ${orbit()}<div class="field" style="width:min(100%,380px)"><label for="timer-task">Tarea de la sesión</label>
      <select id="timer-task" ${timer.startedAt||timer.elapsed||isBreak()?'disabled':''}><option value="">Sin tarea vinculada</option>${opts}</select></div>
      <div class="button-row">${timerButton()}<button class="btn" data-action="timer-finish" ${timer.startedAt||timer.elapsed?'':'disabled'}>${icon('stop')} Finalizar y guardar</button></div>
    </section><section class="panel">${head('Sesiones recientes','Historial de tiempo registrado.')}
      ${logs.length?logs.map(l=>`<div class="list-line"><div class="item-icon cyan">${icon('clock')}</div><div class="grow"><div class="item-title">${minutes(l.durationMin)}</div>
      <div class="item-meta">${esc(l.date)} · ${esc(space.tasks.find(t=>t.id===l.taskId)?.title||'Enfoque general')}</div></div></div>`).join(''):'<div class="empty">Las sesiones guardadas aparecerán aquí.</div>'}
      <button class="btn small ghost" data-action="manual-log">${icon('plus')} Registrar tiempo manual</button>
    </section></div>`;
}
function insightsPage() {
  const last7=space.logs.filter(l=>l.date>=shift(today(),-6)&&l.date<=today());
  const completed=space.tasks.filter(t=>t.completed).length;
  const byProject=space.projects.map(p=>({title:p.title,mins:sumLogs(last7.filter(l=>space.tasks.find(t=>t.id===l.taskId)?.projectId===p.id||l.projectId===p.id))})).filter(p=>p.mins>0).sort((a,b)=>b.mins-a.mins);
  const total=sumLogs(last7);
  return crumb('Análisis')+pageHead('SEGUIMIENTO','Análisis de tiempo','Observa cómo distribuyes tu atención durante la semana.')+
    `<section class="metrics">${metric('Enfoque semanal',minutes(total),'clock','cyan','7 días')}
      ${metric('Sesiones',String(last7.length),'target','','7 días')}
      ${metric('Tareas completadas',String(completed),'check','green','Total')}</section>
      <div class="section-grid"><section class="panel">${head('Actividad diaria','Minutos de enfoque de los últimos 7 días.')}${weekChart()}</section>
      <section class="panel">${head('Tiempo por proyecto','Sesiones vinculadas · últimos 7 días')}
      ${byProject.length?byProject.map(p=>`<div class="list-line"><div class="grow"><div class="item-title">${esc(p.title)}</div><div class="progress"><span style="width:${p.mins/Math.max(1,total)*100}%"></span></div></div><strong>${minutes(p.mins)}</strong></div>`).join(''):'<div class="empty">Vincula sesiones a tareas de un proyecto para ver su distribución.</div>'}</section></div>`;
}
function render() {
  document.documentElement.dataset.theme=space.theme;
  document.querySelectorAll('.nav-item').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false');});
  $('.avatar').textContent=status.user?status.user.email[0].toUpperCase():'F';
  $('#main').innerHTML=({today:todayPage,plan:planPage,focus:focusPage,insights:insightsPage}[page]||todayPage)();
  if (offline) {
    const note=document.createElement('div');note.className='notice';
    note.textContent='Servidor sin conexión. Estás usando el espacio local de este navegador. Recarga al recuperar la conexión para acceder a tu cuenta.';
    $('#main').prepend(note);
  }
  if (space.demo) {
    const note=document.createElement('div');note.className='demo-note';
    note.innerHTML=`<span><i class="status-dot"></i> Espacio de ejemplo</span><button class="btn small ghost" data-action="clear-demo">Empezar desde cero</button>`;
    $('#main').append(note);
  }
}
const dialog=$('#dialog'), dialogBody=$('#dialog-body');
function openDialog(title,html) { $('#dialog-title').textContent=title;dialogBody.innerHTML=html;if (!dialog.open) dialog.showModal(); }
function closeDialog() { dialog.close(); }
function dialogError(message) {
  const old=dialogBody.querySelector('[role=alert]');if(old) old.remove();
  const p=document.createElement('p');p.className='notice error';p.setAttribute('role','alert');p.textContent=message;dialogBody.prepend(p);
}
function field(label,name,value='',type='text',extra='') {
  return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`;
}
function selectField(label,name,options,value) {
  return `<div class="field"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}">${options.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(value)?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
}
function projectField(id) { return selectField('Proyecto','projectId',[['','Sin proyecto'],...space.projects.map(p=>[p.id,p.title])],id||''); }
function editor(kind,id='') {
  if (!Object.hasOwn(kinds,kind)) return;
  const item=space[kind].find(x=>x.id===id)||{};
  let fields=field('Nombre','title',item.title||'','text','required maxlength="160"');
  if (kind==='tasks') fields+=`
    <div class="fields-two">${field('Fecha límite','dueDate',item.dueDate||today(),'date')}${selectField('Prioridad','priority',[['high','Alta'],['medium','Media'],['low','Baja'],['none','Sin prioridad']],item.priority||'medium')}</div>
    ${projectField(item.projectId)}${field('Duración estimada (min)','estimatedMin',item.estimatedMin||'','number','min="1" max="1440"')}
    ${selectField('Repetición','repeat',[['none','Sin repetición'],['daily','Cada día'],['weekdays','Días laborables'],['weekly','Cada semana']],item.repeat||'none')}`;
  if (kind==='events') fields+=`
    <div class="fields-two">${field('Fecha','date',item.date||(page==='today'?today():selected),'date','required')}${field('Hora','time',item.time||'09:00','time','required')}</div>
    ${field('Duración (min)','duration',item.duration||30,'number','required min="1" max="1440"')}${projectField(item.projectId)}
    ${selectField('Tarea vinculada','taskId',[['','Sin tarea'],...space.tasks.map(t=>[t.id,t.title])],item.taskId||'')}`;
  if (kind==='goals') fields+=field('Fecha objetivo','targetDate',item.targetDate||'','date')+field('Progreso (%)','progress',item.progress||0,'number','required min="0" max="100"');
  if (kind==='tasks') fields+=`<div class="field"><label for="f-description">Notas</label><textarea id="f-description" name="description" maxlength="2000">${esc(item.description||'')}</textarea></div>
    <div class="field"><span>Pasos de la tarea</span>
    ${(Array.isArray(item.subtasks)?item.subtasks:[]).map(s=>`<div class="sub-row list-line" data-id="${esc(s.id)}"><label class="grow"><input type="checkbox" class="sub-done" style="width:auto" ${s.completed?'checked':''}> <span>${esc(s.title)}</span></label><button type="button" class="btn small ghost" data-action="remove-subtask">Quitar</button></div>`).join('')}
    <label for="f-newsteps">Añadir pasos, uno por línea</label><textarea id="f-newsteps" name="newsteps" maxlength="2000"></textarea></div>`;
  openDialog((id?'Editar ':'Crear ')+kinds[kind],`<form id="editor-form" data-kind="${kind}" data-id="${esc(id)}">${fields}
    <div class="dialog-actions">${id&&kind==='tasks'?`<button type="button" class="btn" data-action="focus-task" data-id="${esc(id)}">${icon('play')} Enfocar</button>`:''}
    ${id?`<button type="button" class="btn danger" data-action="delete" data-kind="${kind}" data-id="${esc(id)}">Eliminar</button>`:''}
    <button type="button" class="btn" data-action="close">Cancelar</button><button class="btn primary" type="submit">Guardar</button></div></form>`);
}
function commitEditor(form) {
  const kind=form.dataset.kind,id=form.dataset.id, values=Object.fromEntries(new FormData(form));
  values.title=values.title.trim();if (!values.title) return;
  for (const n of ['estimatedMin','duration','progress']) if (n in values) values[n]=values[n]===''?null:Number(values[n]);
  if (kind==='events') {
    const start=FocusPlanner.toMinutes(values.time), end=start+values.duration;
    if (end>1440) {dialogError('El bloque debe terminar antes de medianoche.');return;}
    const overlap=space.events.some(e=>e.id!==id&&e.date===values.date&&FocusPlanner.toMinutes(e.time)<end&&FocusPlanner.toMinutes(e.time)+(Number(e.duration)||30)>start);
    if (overlap&&!confirm('Este bloque se superpone con otro. ¿Quieres guardarlo igualmente?')) return;
  }
  const index=space[kind].findIndex(x=>x.id===id);
  if (kind==='tasks') {
    values.subtasks=[...form.querySelectorAll('.sub-row')].map(row=>({id:row.dataset.id,title:row.querySelector('span').textContent,completed:row.querySelector('input').checked}));
    values.subtasks.push(...String(values.newsteps||'').split('\n').map(s=>s.trim()).filter(Boolean).map(title=>({id:uid(),title,completed:false})));
    delete values.newsteps;
  }
  if (index>=0) space[kind][index]={...space[kind][index],...values};
  else space[kind].push({id:uid(),...(kind==='tasks'?{completed:false}:{}),...values});
  save();closeDialog();render();toast('Cambios guardados.');
}
function toggleTask(id) {
  const t=space.tasks.find(x=>x.id===id);if (!t) return;
  t.completed=!t.completed;
  if (t.completed&&t.dueDate&&['daily','weekdays','weekly'].includes(t.repeat)&&!space.tasks.some(x=>x.parentId===id)) {
    let next=shift(t.dueDate,t.repeat==='weekly'?7:1);
    if(t.repeat==='weekdays') while([0,6].includes(dayDate(next).getDay())) next=shift(next,1);
    space.tasks.push({...t,id:uid(),parentId:id,dueDate:next,completed:false,
      subtasks:(t.subtasks||[]).map(s=>({...s,id:uid(),completed:false}))});
  }
  save();render();toast(t.completed?'Tarea completada.':'Tarea pendiente.');
}
function removeItem(kind,id) {
  if (!Object.hasOwn(kinds,kind)) return;
  space[kind]=space[kind].filter(x=>x.id!==id);
  if (kind==='projects') {
    for (const x of [...space.tasks,...space.events]) if (x.projectId===id) x.projectId='';
  }
  if (kind==='habits') space.habitLogs=space.habitLogs.filter(l=>l.habitId!==id);
  if (kind==='tasks'&&timer.taskId===id) { timer.taskId='';persistTimer(); }
  save();closeDialog();render();toast('Elemento eliminado.');
}
function confirmAction(title,text,action,attrs='') {
  openDialog(title,`<p class="muted">${text}</p><div class="dialog-actions"><button class="btn" data-action="close">Cancelar</button>
    <button class="btn danger" data-action="${action}" ${attrs}>Confirmar</button></div>`);
}
function manualLog() {
  openDialog('Registrar tiempo',`<form id="manual-form">${field('Fecha','date',today(),'date','required')}
    ${field('Minutos','durationMin',25,'number','required min="1" max="1440"')}
    ${selectField('Tarea','taskId',[['','Sin tarea'],...space.tasks.map(t=>[t.id,t.title])],'')}
    <div class="dialog-actions"><button class="btn primary" type="submit">Guardar registro</button></div></form>`);
}
function smartPlan() {
  openDialog('Planificar bloques',`<p class="muted">Focus propone bloques para tus tareas pendientes en los espacios libres de la agenda.</p>
    <form id="smart-form">${field('Día','date',today(),'date',`required min="${today()}"`)}
    <div class="fields-two">${field('Desde','start','09:00','time','required')}${field('Hasta','end','18:00','time','required')}</div>
    <div class="dialog-actions"><button class="btn primary" type="submit">${icon('spark')} Generar propuesta</button></div></form>`);
}
let proposedBlocks=[];
function showProposal(form) {
  const v=Object.fromEntries(new FormData(form));
  const result=FocusPlanner.propose({tasks:space.tasks,events:space.events,date:v.date,start:v.start,end:v.end});
  proposedBlocks=result.blocks;
  openDialog('Propuesta de bloques',`<p class="muted">${esc(fmtDate(v.date,{weekday:'long',day:'numeric',month:'long'}))} · Selecciona los bloques que deseas añadir.</p>
    ${result.blocks.length?result.blocks.map((b,i)=>`<label class="list-line"><input type="checkbox" name="block" value="${i}" checked style="width:auto">
      <div class="grow"><div class="item-title">${esc(b.title)}</div><div class="item-meta">${b.time} · ${b.duration} min</div></div></label>`).join(''):'<div class="empty">No hay tareas que encajen en el horario disponible.</div>'}
    ${result.remaining?`<p class="notice">${result.remaining} tarea(s) quedaron sin espacio.</p>`:''}
    <div class="dialog-actions"><button class="btn" data-action="close">Cancelar</button><button class="btn primary" data-action="apply-plan" ${result.blocks.length?'':'disabled'}>Añadir seleccionados</button></div>`);
}
function searchDialog() {
  openDialog('Buscar en tu espacio',`<div class="field"><label for="search-input">Escribe para buscar</label><input id="search-input" placeholder="Tareas, bloques, proyectos…" autocomplete="off"></div><div id="search-results"></div>`);
  $('#search-input').focus();searchResults('');
}
function searchResults(q) {
  const matches=Object.keys(kinds).flatMap(kind=>space[kind].filter(x=>String(x.title).toLocaleLowerCase('es').includes(q.toLocaleLowerCase('es'))).map(x=>({kind,...x}))).slice(0,12);
  $('#search-results').innerHTML=matches.length?matches.map(x=>`<div class="list-line"><div class="grow"><div class="item-title">${esc(x.title)}</div><div class="item-meta">${kinds[x.kind]}</div></div>${editButton(x.kind,x.id)}</div>`).join(''):'<div class="empty">Sin resultados.</div>';
}
function download(name,value) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function settings() {
  openDialog('Ajustes del espacio',`<div class="notice">${status.user?'Sesión conectada: '+esc(status.user.email):'Datos guardados en este navegador.'}
    ${status.cloud?' Sincronización disponible.':' Para sincronizar dispositivos, configura PostgreSQL en el servidor.'}</div>
    ${status.cloud?`<div class="button-row"><button class="btn" data-action="${status.user?'logout':'auth'}">${status.user?'Cerrar sesión':'Iniciar sesión o crear cuenta'}</button>
      ${status.user?'<button class="btn" data-action="reload-cloud">Recargar espacio</button>':''}</div>`:''}
    <div class="field" style="margin-top:18px"><label for="theme-select">Tema visual</label>
      <select id="theme-select"><option value="dark" ${space.theme==='dark'?'selected':''}>Oscuro</option><option value="light" ${space.theme==='light'?'selected':''}>Claro</option></select></div>
    <div class="field"><label><input id="reminder-toggle" type="checkbox" style="width:auto" ${space.reminders?'checked':''}> Avisar al comenzar un bloque</label>
      <p class="muted">Los avisos funcionan mientras la aplicación está abierta.</p>
      ${'Notification' in window&&Notification.permission==='default'?'<button class="btn small" data-action="enable-notifications">Permitir notificaciones del navegador</button>':''}</div>
    <div class="field"><span>Datos personales</span><div class="button-row">
      <button class="btn" data-action="export">Exportar JSON</button><button class="btn" data-action="import">Importar JSON</button></div></div>
    <p class="muted">Puedes importar una exportación de FocusAI. Se conservan tareas, proyectos, bloques personales, hábitos, metas y sesiones compatibles.</p>
    <div class="dialog-actions"><button class="btn danger" data-action="clear-demo">Vaciar espacio</button></div>`);
}
function authDialog() {
  openDialog('Conectar tu espacio',`<form id="auth-form">
    ${field('Correo','email','','email','required autocomplete="email"')}
    ${field('Contraseña','password','','password','required minlength="10" maxlength="128" autocomplete="current-password"')}
    ${selectField('Acción','mode',[['login','Iniciar sesión'],['register','Crear cuenta']],'login')}
    <p class="muted">La cuenta sincroniza tu espacio personal con el servidor configurado.</p>
    <div class="dialog-actions"><button class="btn primary" type="submit">Continuar</button></div></form>`);
}
async function loadCloud() {
  const r=await api('space');
  revision=r.revision;syncConflict=false;
  return r.document?normalize(r.document):null;
}
async function authenticate(form) {
  const v=Object.fromEntries(new FormData(form));
  const localCopy=JSON.parse(JSON.stringify(space));
  const result=await api(v.mode,'POST',{email:v.email,password:v.password});
  status.user=result.user;
  let cloud;
  try {cloud=await loadCloud();status.ai=(await api('status')).ai;}
  catch(e) {await api('logout','POST',{}).catch(()=>{});status.user=null;throw e;}
  loadTimer();
  if (cloud) {space=cloud;closeDialog();render();toast('Espacio sincronizado.');}
  else {
    space=emptySpace();
    openDialog('Tu nuevo espacio',`<p class="muted">La cuenta está lista. Elige si quieres copiar el espacio de este navegador.</p>
      <div class="dialog-actions"><button class="btn" data-action="cloud-empty">Empezar vacío</button>
      <button class="btn primary" data-action="cloud-copy">Copiar espacio local</button></div>`);
    pendingCopy=localCopy;render();
  }
}
let pendingCopy=null;
async function logout() {
  await saveQueue;
  if (syncConflict && !confirm('Hay cambios sin sincronizar. ¿Cerrar sesión sin guardarlos en la nube?')) return;
  await api('logout','POST',{});
  status.user=null;status.ai=false;revision=0;syncConflict=false;pendingCopy=null;
  try {space=readLocal(storeKey)?normalize(readLocal(storeKey)):sample();} catch {space=sample();}
  loadTimer();closeDialog();render();toast('Sesión cerrada.');
}
function importLegacy(raw) {
  if (raw?.version===1 && Array.isArray(raw.tasks)) return normalize(raw);
  const d=raw?.data;
  if (!d || !Array.isArray(d.tasks)) throw new Error('Formato de exportación no reconocido.');
  const s=emptySpace();
  const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(dayDate(x).getTime())&&dateKey(dayDate(x))===x;
  const records=k=>Array.isArray(d[k])?d[k].filter(x=>x&&typeof x.id==='string'&&!x.archived):[];
  s.projects=records('projects').map(p=>({id:p.id,title:String(p.name||p.title||'Proyecto')}));
  s.tasks=records('tasks').map(t=>({id:t.id,title:String(t.title||'Tarea'),description:String(t.description||''),priority:['high','medium','low','none'].includes(t.priority)?t.priority:'none',
    dueDate:validDate(t.dueDate?.slice(0,10))?t.dueDate.slice(0,10):'',projectId:t.projectId||'',completed:!!t.completed,estimatedMin:Number(t.estimatedMin)||0,
    repeat:['daily','weekdays','weekly'].includes(t.recurrence?.freq)?t.recurrence.freq:'none',
    subtasks:(Array.isArray(t.subtasks)?t.subtasks:[]).filter(s=>s&&typeof s.title==='string').map(s=>({id:String(s.id||uid()),title:s.title,completed:!!s.completed}))}));
  // Se excluyen reuniones, entrevistas y campos de organización.
  s.events=records('events').filter(e=>['block','event'].includes(e.type||'event')&&!e.interviewId&&!e.allDay&&validDate(e.startDate)).map(e=>{
    const toMin=t=>/^\d\d:\d\d$/.test(t||'')?Number(t.slice(0,2))*60+Number(t.slice(3,5)):0;
    return {id:e.id,title:String(e.title||'Bloque'),date:e.startDate,time:e.startTime||'09:00',duration:Math.max(1,toMin(e.endTime)-toMin(e.startTime))||30,projectId:e.projectId||''};
  });
  s.habits=records('habits').map(h=>({id:h.id,title:String(h.name||h.title||'Hábito')}));
  s.habitLogs=records('habit_logs').filter(l=>validDate(l.date)).map(l=>({id:l.id,habitId:l.habitId,date:l.date}));
  s.goals=records('goals').map(g=>({id:g.id,title:String(g.title||'Meta'),targetDate:validDate(g.targetDate)?g.targetDate:'',progress:Math.min(100,Math.max(0,Number(g.progress)||0))}));
  s.logs=records('time_logs').filter(l=>validDate(l.date)).map(l=>({id:l.id,date:l.date,durationMin:Math.max(0,Number(l.durationMin)||0),taskId:l.taskId||'',projectId:l.projectId||'',mode:'focus'}));
  return s;
}
function importPicker() {
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.addEventListener('change',async()=>{
    if (!input.files[0]) return;
    try {
      if (input.files[0].size>2_000_000) throw new Error('El archivo supera 2 MB.');
      const imported=importLegacy(JSON.parse(await input.files[0].text()));
      pendingImport=imported;
      confirmAction('Importar espacio','La importación reemplazará el espacio actual. Exporta una copia antes si deseas conservarlo.','confirm-import');
    } catch(e) {toast(e.message||'Archivo inválido.');}
  });input.click();
}
let pendingImport=null;
function assistantDialog() {
  openDialog('Asistente de enfoque',`<p class="muted">Consulta tus prioridades y organiza el día a partir de tus tareas y bloques.</p>
    <div id="chat-log" class="chat-log"></div>
    <form id="assistant-form"><div class="field"><label for="assistant-input">Tu consulta</label><input id="assistant-input" name="message" required maxlength="1500" placeholder="¿Cómo organizo mi día?"></div>
    ${status.ai?`<label class="muted"><input id="connected" type="checkbox" style="width:auto"> Usar IA conectada y enviar títulos de tareas y bloques a Groq</label>`:'<div class="notice">Modo local · sugerencias calculadas con tus datos. Puedes conectar un modelo desde el servidor.</div>'}
    <div class="dialog-actions"><button class="btn primary" type="submit">Consultar</button></div></form>`);
  drawChat();
}
function drawChat() {
  const el=$('#chat-log');if (!el) return;
  el.innerHTML=chat.map(m=>`<div class="chat-message ${m.role==='user'?'user':''}">${esc(m.text)}</div>`).join('');
  el.scrollTop=el.scrollHeight;
}
function localAdvice(message) {
  const due=space.tasks.filter(t=>!t.completed&&!t.archived&&t.dueDate&&t.dueDate<=today());
  const rank={high:0,medium:1,low:2,none:3};
  due.sort((a,b)=>(rank[a.priority]??3)-(rank[b.priority]??3)||a.dueDate.localeCompare(b.dueDate));
  const blocks=space.events.filter(e=>e.date===today()).sort((a,b)=>String(a.time).localeCompare(String(b.time)));
  if (/tiempo|sesion|sesión|enfoque|cuánto|cuanto/i.test(message)) {
    const total=sumLogs(space.logs.filter(l=>l.date===today()));
    return `Hoy registraste ${minutes(total)} de enfoque. ${due[0]?'Tu siguiente prioridad es «'+due[0].title+'».':'Puedes crear una tarea y vincularla a una sesión.'}`;
  }
  return (due.length?`Tienes ${due.length} tarea(s) pendientes para hoy o anteriores. Empieza por «${due[0].title}»${due[0].estimatedMin?' ('+due[0].estimatedMin+' min)':''}.`:'No hay tareas pendientes con fecha de hoy o anterior. Define una prioridad antes de iniciar una sesión.')+
    (blocks.length?` Tu primer bloque previsto es «${blocks[0].title}» a las ${blocks[0].time}.`:' Reserva un bloque en Planificación para proteger ese tiempo.');
}
async function askAssistant(form) {
  const message=String(new FormData(form).get('message')||'').trim();if (!message) return;
  chat.push({role:'user',text:message});form.querySelector('[name=message]').value='';drawChat();
  const submit=form.querySelector('button[type=submit]');submit.disabled=true;
  try {
    let reply;
    if (useConnected) {
      const context=JSON.stringify({date:today(),tasks:space.tasks.filter(t=>!t.completed&&!t.archived).slice(0,30).map(t=>({title:t.title,priority:t.priority,dueDate:t.dueDate,estimatedMin:t.estimatedMin})),
        blocks:space.events.filter(e=>e.date===today()).map(e=>({title:e.title,time:e.time,duration:e.duration}))});
      reply=(await api('assistant','POST',{message,context})).reply;
    } else reply=localAdvice(message);
    chat.push({role:'assistant',text:reply});
  } catch(e) {chat.push({role:'assistant',text:e.message});}
  finally {submit.disabled=false;drawChat();}
}
document.addEventListener('click',async event=>{
  const el=event.target.closest('[data-page],[data-action]');if (!el||el.disabled) return;
  if (el.dataset.page) {navigate(el.dataset.page);return;}
  const {action:a,kind,id,value}=el.dataset;
  try {
    switch(a) {
      case 'close': closeDialog();break;
      case 'new': editor(kind);break;
      case 'edit': editor(kind,id);break;
      case 'delete': confirmAction('Eliminar '+kinds[kind], 'Esta acción eliminará el elemento de tu espacio.','confirm-delete',`data-kind="${esc(kind)}" data-id="${esc(id)}"`);break;
      case 'confirm-delete': removeItem(kind,id);break;
      case 'toggle-task': {
        toggleTask(id);break;
      }
      case 'remove-subtask': el.closest('.sub-row')?.remove();break;
      case 'habit-toggle': {
        const found=space.habitLogs.find(l=>l.habitId===id&&l.date===today());
        if(found) space.habitLogs=space.habitLogs.filter(l=>l.id!==found.id);
        else space.habitLogs.push({id:uid(),habitId:id,date:today()});
        save();render();break;
      }
      case 'tab': if(value==='events'){selected=today();week=monday(selected);}navigate('plan',value);break;
      case 'filter': filter=value;render();break;
      case 'select-day': selected=value;render();break;
      case 'week-prev': week=shift(week,-7);selected=week;render();break;
      case 'week-next': week=shift(week,7);selected=week;render();break;
      case 'week-today': selected=today();week=monday(selected);render();break;
      case 'timer-toggle': toggleTimer();break;
      case 'focus-task':
        if(timer.startedAt||timer.elapsed){toast('Finaliza la sesión actual antes de cambiar de tarea.');break;}
        if(isBreak()){timer.mode='focus';timer.duration=25;}
        timer.taskId=id;persistTimer();closeDialog();navigate('focus');break;
      case 'smart-plan': smartPlan();break;
      case 'apply-plan': {
        const choices=[...dialogBody.querySelectorAll('input[name=block]:checked')].map(e=>proposedBlocks[Number(e.value)]).filter(Boolean);
        if(!choices.length){toast('Selecciona al menos un bloque.');break;}
        space.events.push(...choices.map(b=>({...b,id:uid()})));proposedBlocks=[];save();closeDialog();render();toast('Bloques añadidos a la agenda.');break;
      }
      case 'timer-finish': finishTimer();break;
      case 'timer-mode':
        if(!timer.startedAt&&!timer.elapsed){
          timer.mode=value.startsWith('break')?'break':value;
          timer.duration=value==='deep'?50:value==='break5'?5:value==='break15'?15:25;
          persistTimer();render();
        }break;
      case 'manual-log': manualLog();break;
      case 'search': searchDialog();break;
      case 'settings': settings();break;
      case 'enable-notifications':
        if('Notification' in window){const permission=await Notification.requestPermission();toast(permission==='granted'?'Notificaciones habilitadas.':'El navegador no concedió permiso.');settings();}break;
      case 'auth': authDialog();break;
      case 'logout': await logout();break;
      case 'reload-cloud':
        if(!confirm('¿Recargar la versión del servidor? Los cambios sin sincronizar se perderán.')) break;
        await saveQueue; {const c=await loadCloud();space=c||emptySpace();closeDialog();render();toast('Espacio recargado.');}break;
      case 'cloud-empty':
      case 'cloud-copy':
        space=a==='cloud-copy'&&pendingCopy?pendingCopy:emptySpace();pendingCopy=null;save();closeDialog();render();break;
      case 'export': download('focus-ai-espacio-'+today()+'.json',space);toast('Copia preparada.');break;
      case 'import': importPicker();break;
      case 'confirm-import':
        if(pendingImport){space=pendingImport;pendingImport=null;save();closeDialog();render();toast('Espacio importado.');}break;
      case 'clear-demo':
        confirmAction('Vaciar espacio','Se eliminarán las tareas, bloques, proyectos, hábitos, metas y sesiones de este espacio. Exporta una copia si deseas conservarlos.','confirm-clear');break;
      case 'confirm-clear':
        {const theme=space.theme;space=emptySpace();space.theme=theme;timer={mode:'focus',duration:25,elapsed:0,startedAt:null,taskId:''};persistTimer();save();closeDialog();render();toast('Espacio vacío.');}break;
      case 'assistant': assistantDialog();break;
    }
  } catch(e) {toast(e.message||'No se pudo completar la acción.');}
});
document.addEventListener('submit',async event=>{
  const form=event.target;event.preventDefault();
  try {
    if(form.id==='editor-form') commitEditor(form);
    if(form.id==='smart-form') showProposal(form);
    if(form.id==='manual-form') {
      const v=Object.fromEntries(new FormData(form));
      space.logs.push({id:uid(),date:v.date,durationMin:Number(v.durationMin),taskId:v.taskId,mode:'manual'});
      save();closeDialog();render();toast('Tiempo registrado.');
    }
    if(form.id==='auth-form') {
      const b=form.querySelector('button[type=submit]');b.disabled=true;
      try {await authenticate(form);} finally {b.disabled=false;}
    }
    if(form.id==='assistant-form') await askAssistant(form);
  } catch(e) {if(dialog.open) dialogError(e.message||'No se pudo guardar.');else toast(e.message||'No se pudo guardar.');}
});
document.addEventListener('input',event=>{
  if(event.target.id==='search-input') searchResults(event.target.value);
});
document.addEventListener('change',event=>{
  if(event.target.id==='theme-select') {space.theme=event.target.value==='light'?'light':'dark';save();render();}
  if(event.target.id==='reminder-toggle') {space.reminders=event.target.checked;save();}
  if(event.target.id==='timer-task') {timer.taskId=event.target.value;persistTimer();}
  if(event.target.id==='connected') useConnected=event.target.checked;
});
document.addEventListener('keydown',event=>{
  if ((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k') {
    event.preventDefault();if(!dialog.open) searchDialog();
  }
  if ((event.key==='Enter'||event.key===' ')&&event.target.matches('[role=button][data-action]')) {
    event.preventDefault();event.target.click();
  }
});
dialog.addEventListener('close',()=>{useConnected=false;});
$('.top-actions [data-action=search]').innerHTML=icon('search');
$('.sparkle-icon').innerHTML=icon('spark');
function checkReminders() {
  if(!space.reminders) return;
  const now=new Date(), minute=now.getHours()*60+now.getMinutes();
  for(const e of space.events.filter(e=>e.date===today()&&FocusPlanner.toMinutes(e.time)===minute)) {
    const key='focus-time-alert:'+String(status.user?.id||'local')+':'+today()+':'+e.id;
    try {if(localStorage.getItem(key)) continue;localStorage.setItem(key,'1');} catch {continue;}
    toast('Comienza el bloque: '+e.title);
    if('Notification' in window&&Notification.permission==='granted') {
      try {new Notification('Focus AI',{body:'Comienza el bloque: '+e.title,icon:'/assets/icon-192.png'});} catch {}
    }
  }
}
async function init() {
  readRoute();
  render();
  try {
    status=await api('status');
    if(status.user) {
      const c=await loadCloud();
      space=c||emptySpace();
      if(!c) save();
    }
    loadTimer();render();updateTimer();
  } catch {offline=true;render();toast('Servidor no disponible. El espacio local sigue disponible.');}
  setInterval(updateTimer,1000);
  checkReminders();setInterval(checkReminders,15000);
}
init();
window.addEventListener('popstate',()=>{readRoute();render();});
window.addEventListener('hashchange',()=>{readRoute();render();});
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
