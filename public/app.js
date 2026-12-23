/* Focus AI: espacio personal. Sin módulos de empresas ni de RR. HH. */
'use strict';
const $ = s => document.querySelector(s);
const paths = {
  home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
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
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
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
function emptySpace() { return {version:3, tasks:[], events:[], projects:[], habits:[], habitLogs:[], goals:[], logs:[], reviews:[], notes:[], routines:[], weeklyReviews:[], preferences:{dailyFocusMin:90,workStart:'09:00',workEnd:'18:00',showAgenda:true,showPulse:true,showPriorities:true}, demo:false, theme:'dark', reminders:false}; }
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
  if (!raw || ![1,2,3].includes(raw.version) || typeof raw!=='object') throw new Error('El archivo no es un espacio válido de Focus AI.');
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
    status:FocusWorkspace.taskState(t),completedAt:validDay(t.completedAt)?t.completedAt:'',tags:(Array.isArray(t.tags)?t.tags:[]).filter(x=>typeof x==='string').slice(0,12).map(x=>x.slice(0,40)),
    goalId:str(t.goalId),subtasks:(Array.isArray(t.subtasks)?t.subtasks:[]).filter(s=>s&&typeof s.id==='string').map(s=>({id:s.id,title:str(s.title),completed:!!s.completed}))}));
  out.events=out.events.filter(e=>validDay(e.date)&&Number.isFinite(FocusPlanner.toMinutes(e.time))).map(e=>({id:e.id,title:str(e.title),date:e.date,time:e.time,
    duration:number(e.duration,1440)||30,projectId:str(e.projectId),taskId:str(e.taskId),seriesId:str(e.seriesId)}));
  out.projects=out.projects.map(x=>({id:x.id,title:str(x.title),description:str(x.description),status:['active','paused','completed'].includes(x.status)?x.status:'active'}));
  out.habits=out.habits.map(x=>({id:x.id,title:str(x.title),frequency:FocusWorkspace.habitDays(x)}));
  out.goals=out.goals.map(g=>({id:g.id,title:str(g.title),targetDate:validDay(g.targetDate)?g.targetDate:'',progress:number(g.progress,100),
    milestones:(Array.isArray(g.milestones)?g.milestones:[]).filter(x=>x&&typeof x.id==='string').map(x=>({id:x.id,title:str(x.title),completed:!!x.completed}))}));
  out.habitLogs=out.habitLogs.filter(l=>validDay(l.date)).map(l=>({id:l.id,habitId:str(l.habitId),date:l.date}));
  out.logs=out.logs.filter(l=>validDay(l.date)).map(l=>({id:l.id,date:l.date,durationMin:number(l.durationMin,1440),taskId:str(l.taskId),projectId:str(l.projectId),mode:str(l.mode),note:str(l.note)}));
  out.reviews=(Array.isArray(raw.reviews)?raw.reviews:[]).filter(r=>r&&validDay(r.date)).map(r=>({date:r.date,win:str(r.win),friction:str(r.friction),next:str(r.next),energy:number(r.energy,5)}));
  const prefs=raw.preferences||{};
  out.preferences={dailyFocusMin:number(prefs.dailyFocusMin||90,1440),workStart:Number.isFinite(FocusPlanner.toMinutes(prefs.workStart))?prefs.workStart:'09:00',
    workEnd:Number.isFinite(FocusPlanner.toMinutes(prefs.workEnd))?prefs.workEnd:'18:00',showAgenda:prefs.showAgenda!==false,showPulse:prefs.showPulse!==false,showPriorities:prefs.showPriorities!==false};
  out.notes=(Array.isArray(raw.notes)?raw.notes:[]).filter(n=>n&&typeof n.id==='string').map(n=>({id:n.id,title:str(n.title),body:str(n.body),taskId:str(n.taskId),projectId:str(n.projectId),updatedAt:str(n.updatedAt)}));
  out.routines=(Array.isArray(raw.routines)?raw.routines:[]).filter(r=>r&&typeof r.id==='string').map(r=>({id:r.id,title:str(r.title),steps:(Array.isArray(r.steps)?r.steps:[]).filter(s=>typeof s==='string').slice(0,30).map(str)}));
  out.weeklyReviews=(Array.isArray(raw.weeklyReviews)?raw.weeklyReviews:[]).filter(r=>r&&validDay(r.week)).map(r=>({week:r.week,win:str(r.win),friction:str(r.friction),next:str(r.next)}));
  out.demo=!!raw.demo; out.theme=raw.theme==='light'?'light':'dark';out.reminders=!!raw.reminders;return out;
}
function readLocal(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
let space;
try { space=readLocal(storeKey) ? normalize(readLocal(storeKey)) : sample(); } catch { space=sample(); }
let timer=readLocal(timerKey)||{mode:'focus',duration:25,elapsed:0,startedAt:null,taskId:''};
let page='today', tab='tasks', selected=today(), week=monday(today()), filter='all', status={cloud:false,ai:false,user:null}, revision=0;
let taskView='list', taskQuery='', taskProject='', taskOrder='priority', calendarView='week', projectDetail='', insightPeriod=7, habitDate=today();
let saveQueue=Promise.resolve(), syncConflict=false, syncReason='', pendingSaves=0, toastTimeout, chat=[], useConnected=false, offline=false;
let authReady=false, guestMode=false, authMode='login';
const accountCacheKey='focus-ai-account-cache-v1', instanceId=uid();
let editGeneration=0, recoveredDraftKey='', refreshing=false, memoryDraft=null;
function readAccount() {return readLocal(accountCacheKey);}
function cacheAccount(document,rev) {
  if(!status.user)return;
  try {localStorage.setItem(accountCacheKey,JSON.stringify({user:status.user,document,revision:rev}));} catch {}
}
function currentDraftKey() {return status.user?FocusSync.draftPrefix(status.user.id)+instanceId:'';}
function draftsFor(userId) {
  const list=[];
  if(!userId)return list;
  try {
    const prefix=FocusSync.draftPrefix(userId);
    for(let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i);if(!key?.startsWith(prefix))continue;
      const value=readLocal(key);if(value?.document&&Number.isInteger(value.revision))list.push({key,...value});
    }
  } catch {}
  return list.sort((a,b)=>b.updatedAt-a.updatedAt);
}
function writeDraft(document,rev) {
  const key=currentDraftKey();if(!key)return;
  try {localStorage.setItem(key,JSON.stringify({document,revision:rev,updatedAt:Date.now()}));}
  catch {toast('No se pudo guardar una copia en el dispositivo.');}
}
function removeDraft(key) {try {if(key)localStorage.removeItem(key);} catch {}}
let recoveredStamp=0;
function discardCurrentDraft() {
  memoryDraft=null;
  removeDraft(currentDraftKey());
  if(recoveredDraftKey&&readLocal(recoveredDraftKey)?.updatedAt===recoveredStamp)removeDraft(recoveredDraftKey);
  recoveredDraftKey='';recoveredStamp=0;
}
function cloudDocument(r) {return r.document?normalize(r.document):null;}
function restoreAccount(r) {
  const remote=cloudDocument(r),draft=(memoryDraft?.userId===status.user?.id?memoryDraft:null)||draftsFor(status.user?.id)[0];
  revision=r.revision;syncConflict=false;syncReason='';offline=false;
  cacheAccount(remote||emptySpace(),revision);
  if(!draft)return remote;
  const local=normalize(draft.document);
  const decision=FocusSync.reconcile({document:remote,revision:r.revision},{document:local,revision:draft.revision});
  if(decision==='equal') {discardCurrentDraft();if(draft.key&&readLocal(draft.key)?.updatedAt===draft.updatedAt)removeDraft(draft.key);return remote;}
  recoveredDraftKey=draft.key||'';recoveredStamp=draft.updatedAt;
  if(decision==='conflict') {revision=draft.revision;syncConflict=true;syncReason='conflict';return local;}
  space=local;save();return local;
}
async function refreshCloud(force=false) {
  if(!status.user||refreshing||pendingSaves||(!force&&(document.hidden||dialog.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))))return;
  if(syncConflict&&syncReason==='conflict'&&!force)return;
  const userId=status.user.id,generation=editGeneration;
  refreshing=true;
  try {
    const session=await api('status');
    if(!session.user||session.user.id!==userId) {syncConflict=true;syncReason='auth';offline=false;return;}
    const r=await api('space');
    if(pendingSaves||generation!==editGeneration||status.user?.id!==userId)return;
    const remote=cloudDocument(r),key=currentDraftKey(),draft=memoryDraft||readLocal(key)|| (recoveredDraftKey?readLocal(recoveredDraftKey):null);
    offline=false;
    if(draft) {
      const local=normalize(space);
      const decision=FocusSync.reconcile({document:remote,revision:r.revision},{document:local,revision:draft.revision});
      if(decision==='conflict') {syncConflict=true;syncReason='conflict';return;}
      revision=r.revision;syncConflict=false;syncReason='';
      if(decision==='equal') {discardCurrentDraft();cacheAccount(remote||emptySpace(),revision);}
      else save();
    } else {
      const previousRevision=revision,changed=r.revision!==revision;
      revision=r.revision;syncConflict=false;syncReason='';cacheAccount(remote||emptySpace(),revision);
      if(changed&&remote) {
        if(!force&&(dialog.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||$('#capture-form input')?.value)) {revision=previousRevision;return;}
        space=remote;render();if(!force)toast('Espacio actualizado desde otro dispositivo.');
      }
    }
  } catch(e) {
    offline=true;
    if(e.status===401){syncConflict=true;syncReason='auth';}
  } finally {refreshing=false;updateSyncBadge();}
}
try { guestMode=sessionStorage.getItem('focus-time-guest')==='1'; } catch {}
const routes={today:'hoy',plan:'planificacion',focus:'enfoque',insights:'analisis'};
function readRoute() {
  const [route,section]=location.hash.slice(1).split('/');
  page=Object.keys(routes).find(k=>routes[k]===route)||'today';
  if(page==='plan'&&Object.hasOwn(tabLabels,section)) tab=section;
}
function navigate(next,section) {
  page=next;if(section&&Object.hasOwn(tabLabels,section)) tab=section;
  const hash='#'+routes[page]+(page==='plan'?'/'+tab:'');
  if(location.hash!==hash) history.pushState(null,'',hash);
  render();window.scrollTo(0,0);
}
function toast(message) { const t=$('#toast'); t.textContent=message;t.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.remove('show'),3600); }
async function api(path,method='GET',data) {
  const headers=method==='GET'?{}:{'Content-Type':'application/json'};
  if(status.user&&['space','logout'].includes(path))headers['X-Focus-Account']=status.user.id;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try {
    const r=await fetch('/api/'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:controller.signal});
    const result=await r.json(); if (!r.ok) throw Object.assign(new Error(result.error||'Error de conexión.'),{status:r.status}); return result;
  } finally {clearTimeout(timeout);}
}
function save() {
  if (!status.user) {
    try { localStorage.setItem(storeKey,JSON.stringify(space)); } catch { toast('No se pudo guardar en este navegador. Exporta una copia.'); }
    return;
  }
  const snapshot=JSON.parse(JSON.stringify(space));
  const generation=++editGeneration;
  memoryDraft={userId:status.user.id,document:snapshot,revision,updatedAt:Date.now()};
  writeDraft(snapshot,revision);
  if (syncConflict) { toast('Cambio guardado en este dispositivo. Revisa la sincronización en Ajustes.'); return; }
  pendingSaves++;updateSyncBadge();
  saveQueue=saveQueue.then(async()=>{
    try {
      if(syncConflict)return;
      const r=await api('space','PUT',{document:snapshot,revision});revision=r.revision;
      cacheAccount(snapshot,revision);
      if(generation===editGeneration) {discardCurrentDraft();offline=false;}
      else {if(memoryDraft)memoryDraft.revision=revision;const draft=readLocal(currentDraftKey());if(draft)writeDraft(draft.document,revision);}
    } catch(e) {
      syncConflict=true;syncReason=e.status===409?'conflict':e.status===401?'auth':'network';
      if(syncReason==='network')offline=true;
      toast(syncReason==='conflict'?'Hay cambios en otro dispositivo. Revisa Ajustes.':'No se pudo sincronizar. Revisa la conexión y tus copias pendientes.');
    }
    finally {pendingSaves--;updateSyncBadge();}
  });
}
function syncLabel() {return !status.user?'Local':syncConflict?'Sin sincronizar':offline?'Sin conexión':pendingSaves?'Guardando…':'Sincronizado';}
function updateSyncBadge() {
  const badge=$('#sync-badge');if(!badge)return;
  badge.textContent=syncLabel();badge.classList.toggle('sync-error',syncConflict);
  if(!offline)$('#offline-notice')?.remove();
}
let installPrompt=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updateInstallUI() {document.documentElement.classList.toggle('is-installed',standalone());}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
window.addEventListener('appinstalled',()=>{installPrompt=null;updateInstallUI();toast('Focus AI instalado.');});
async function installApp() {
  if(standalone()){toast('Focus AI ya está instalado.');return;}
  if(installPrompt) {
    const prompt=installPrompt;installPrompt=null;
    await prompt.prompt();await prompt.userChoice;return;
  }
  openDialog('Instalar Focus AI',`<p class="muted">Abre este enlace desde el navegador del dispositivo.</p>
    <div class="tool-entry"><strong>iPhone o iPad</strong><p>En Safari, toca Compartir y luego Añadir a pantalla de inicio.</p></div>
    <div class="tool-entry"><strong>Android</strong><p>En Chrome, abre el menú ⋮ y elige Instalar aplicación o Añadir a pantalla de inicio.</p></div>
    <div class="tool-entry"><strong>Computadora</strong><p>Busca la opción de instalar en la barra de direcciones de un navegador compatible.</p></div>
    <p class="muted">La instalación requiere HTTPS o localhost.</p>`);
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
  else {timer.startedAt=Date.now();if(!timer.sessionStartedAt)timer.sessionStartedAt=timer.startedAt;}
  persistTimer();render();
}
function finishTimer(complete=false) {
  const seconds=complete?timer.duration*60:elapsed();
  if (seconds>0&&!isBreak()) {
    space.logs.push({id:uid(),date:dateKey(new Date(timer.sessionStartedAt||Date.now())),durationMin:Math.max(1,Math.round(seconds/60)),
      taskId:timer.taskId||'',projectId:space.tasks.find(t=>t.id===timer.taskId)?.projectId||timer.projectId||'',mode:timer.mode,note:timer.sessionNote||timer.sessionLabel||''});
    save();toast('Sesión de enfoque guardada.');
  } else toast(isBreak()?'Descanso finalizado.':'Sesión reiniciada.');
  if(complete&&space.reminders) notifyUser(isBreak()?'Descanso finalizado':'Sesión de enfoque finalizada','Abre Focus AI para continuar.');
  timer={mode:isBreak()?'focus':timer.mode,duration:isBreak()?25:timer.duration,elapsed:0,startedAt:null,taskId:timer.taskId||''};persistTimer();
  if(dialog.classList.contains('focus-mode'))closeDialog();render();
}
function head(title,sub,action='') { return `<div class="panel-head"><div><h2>${title}</h2><p>${sub}</p></div>${action}</div>`; }
function crumb(label) { return `<div class="breadcrumb"><div class="crumb-left">Mi espacio ${icon('chevron')} <strong>${label}</strong>${space.demo?'<span class="pill demo-pill">Ejemplo</span>':''}</div><div class="date-label"><button id="sync-badge" class="sync-badge ${syncConflict?'sync-error':''}" data-action="settings">${syncLabel()}</button>${icon('calendar')}${esc(fmtDate(today(),{weekday:'long',day:'numeric',month:'long'}))}</div></div>`; }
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
      <div class="item-title">${esc(t.title)}</div><div class="item-meta">${esc(t.projectId?project(t.projectId):'Sin proyecto')}${t.dueDate?' · '+esc(fmtDate(t.dueDate,{day:'numeric',month:'short'})):' · Sin fecha'}${t.estimatedMin?' · '+Number(t.estimatedMin)+' min':''}${sub.length?' · '+sub.filter(s=>s.completed).length+'/'+sub.length+' pasos':''}
      ${FocusWorkspace.taskState(t)==='in_progress'?' · En curso':FocusWorkspace.taskState(t)==='blocked'?' · En espera':''}</div>
      ${(t.tags||[]).length?`<div class="tag-list">${t.tags.map(tag=>`<span class="pill">${esc(tag)}</span>`).join('')}</div>`:''}</div>
    <span class="pill ${['high','medium','low'].includes(t.priority)?t.priority:''}">${esc(priorityLabel[t.priority]||'Sin prioridad')}</span></div>`;
}
function todayPage() {
  const d=today(), tasks=space.tasks.filter(t=>t.dueDate===d&&!t.archived), done=tasks.filter(t=>t.completed).length;
  const logs=space.logs.filter(l=>l.date===d), events=space.events.filter(e=>e.date===d);
  const priorities=FocusWorkspace.sortTasks(space.tasks.filter(t=>!t.archived&&((t.dueDate&&t.dueDate<=d)||t.status==='in_progress')),'priority')
    .sort((a,b)=>Number(a.completed)-Number(b.completed)).slice(0,5);
  const next=FocusWorkspace.sortTasks(space.tasks.filter(t=>!t.completed&&!t.archived&&FocusWorkspace.taskState(t)!=='blocked'&&(!t.dueDate||t.dueDate<=d)),'priority')[0];
  return crumb('Hoy')+`<section class="hero">
    <div class="hero-copy"><span class="hero-tag"><i class="status-dot"></i> CENTRO DE ENFOQUE</span>
    <h1>Tu día, en <span>foco.</span></h1>
    <p>Organiza tus bloques de tiempo, prioriza lo importante y entra en sesión con claridad.</p>
    <div class="hero-actions">${timerButton()}<button class="btn secondary" data-action="smart-plan">${icon('spark')} Planificar mi día</button></div></div>
    ${orbit()}</section>
    <section class="metrics" aria-label="Resumen de hoy">
    ${metric('Tiempo enfocado',minutes(sumLogs(logs)),'clock','cyan','Meta '+minutes(space.preferences.dailyFocusMin))}
    ${metric('Tareas completadas',done+' / '+tasks.length,'check','green','Hoy')}
    ${metric('Bloques previstos',String(events.length),'calendar','','Hoy')}</section>
    ${space.reviews.find(r=>r.date===shift(d,-1)&&r.next)?`<div class="notice">Tu prioridad de ayer para hoy · ${esc(space.reviews.find(r=>r.date===shift(d,-1)).next)}</div>`:''}
    <div class="capture-bar"><div class="capture-icon">${icon('plus')}</div><form id="capture-form"><input name="title" aria-label="Captura rápida de tarea" placeholder="Captura una tarea sin salir de aquí…" required maxlength="160"><button class="btn small" type="submit">Guardar</button></form>
      <button class="btn small ghost" data-action="inbox">Bandeja</button></div>
    <div class="today-tools"><button class="btn small ghost" data-action="daily-review">Cerrar el día</button>
      <button class="btn small ghost" data-action="weekly-review">Revisión semanal</button>
      <button class="btn small ghost" data-action="preferences">Personalizar vista</button></div>
    <div class="section-grid"><div class="stack">${space.preferences.showAgenda!==false?`<section class="panel">
    ${head('Agenda de hoy','Tus bloques de tiempo programados.',`<button class="btn small ghost" data-action="new" data-kind="events">${icon('plus')} Bloque</button>`)}
    ${dayMap(events)}${timeline(events)}</section>`:''}</div>
    <div class="stack">${next?`<section class="next-card"><span class="eyebrow">SIGUIENTE ENFOQUE</span><div class="next-title">${esc(next.title)}</div>
      <div class="item-meta">${esc(next.projectId?project(next.projectId):'Sin proyecto')} · ${Number(next.estimatedMin)||25} min estimados</div>
      <button class="btn small primary" data-action="focus-task" data-id="${esc(next.id)}">${icon('play')} Preparar sesión</button></section>`:''}${space.preferences.showPriorities!==false?`<section class="panel">
    ${head('Prioridades','Lo que tienes para hoy.',`<button class="btn small ghost" data-action="new" data-kind="tasks">${icon('plus')} Tarea</button>`)}
    ${priorities.length?priorities.map(taskRow).join(''):'<div class="empty">No tienes tareas para hoy.</div>'}</section>`:''}
    ${space.preferences.showPulse!==false?`<section class="panel">${head('Pulso semanal','Minutos de enfoque · últimos 7 días',`<button class="btn small ghost" data-page="insights" aria-label="Ver análisis">${icon('arrow')}</button>`)}
    ${weekChart()}</section>`:''}</div></div>`;
}
const kinds={tasks:'tarea',events:'bloque',projects:'proyecto',habits:'hábito',goals:'meta'};
const tabLabels={tasks:'Tareas',events:'Agenda',projects:'Proyectos',habits:'Hábitos',goals:'Metas',tools:'Herramientas'};
let toolTab='notes';
function pageHead(kicker,title,subtitle,action='') {
  return `<div class="page-head"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1><p class="muted">${subtitle}</p></div>${action}</div>`;
}
function newButton(kind) { return `<button class="btn primary" data-action="new" data-kind="${kind}">${icon('plus')} Crear ${kinds[kind]}</button>`; }
function editButton(kind,id) { return `<button class="btn small ghost" data-action="edit" data-kind="${kind}" data-id="${esc(id)}">Editar</button>`; }
function filteredTasks() {
  return FocusWorkspace.filterTasks(space.tasks,{filter,query:taskQuery,projectId:taskProject,order:taskOrder,date:today()});
}
function taskResults() {
  const tasks=filteredTasks();
  if(taskView==='board') return `<div class="board">${FocusWorkspace.states.map(state=>{
    const items=tasks.filter(t=>FocusWorkspace.taskState(t)===state);
    return `<section class="board-column" data-state="${state}"><div class="board-heading"><span class="state-dot ${state}"></span>${FocusWorkspace.labels[state]} <b>${items.length}</b></div>
      ${items.map(t=>`<article class="board-card" draggable="true" data-task-id="${esc(t.id)}">${taskRow(t)}
        <label class="board-move">Mover a <select data-action-select="task-state" data-id="${esc(t.id)}" aria-label="Estado de ${esc(t.title)}">
        ${FocusWorkspace.states.map(s=>`<option value="${s}" ${state===s?'selected':''}>${FocusWorkspace.labels[s]}</option>`).join('')}</select></label></article>`).join('')||'<div class="empty">Sin tareas</div>'}</section>`;
  }).join('')}</div>`;
  return `<section class="panel">${tasks.length?tasks.map(taskRow).join(''):'<div class="empty">No hay tareas que coincidan con estos filtros.</div>'}</section>`;
}
function taskWorkspace() {
  return `<div class="task-tools"><div class="filter-row">${[['all','Todas'],['pending','Pendientes'],['today','Hoy'],['overdue','Vencidas'],['inbox','Sin fecha'],['done','Hechas']].map(([k,l])=>`<button class="tab ${filter===k?'active':''}" data-action="filter" data-value="${k}">${l}</button>`).join('')}</div>
    <div class="tool-line"><input id="task-query" placeholder="Buscar tareas…" aria-label="Buscar tareas" value="${esc(taskQuery)}">
    <select id="task-project" aria-label="Filtrar por proyecto"><option value="">Todos los proyectos</option>${space.projects.map(p=>`<option value="${esc(p.id)}" ${taskProject===p.id?'selected':''}>${esc(p.title)}</option>`).join('')}</select>
    <select id="task-order" aria-label="Ordenar tareas">${[['priority','Prioridad'],['date','Fecha'],['name','Nombre']].map(([k,l])=>`<option value="${k}" ${taskOrder===k?'selected':''}>${l}</option>`).join('')}</select>
    <div class="segmented">${[['list','Lista'],['board','Tablero']].map(([k,l])=>`<button class="${taskView===k?'active':''}" data-action="task-view" data-value="${k}">${l}</button>`).join('')}</div></div></div>
    <div id="task-results">${taskResults()}</div>`;
}
function calendarGrid(days) {
  const layout=FocusWorkspace.calendarLayout(space.events,days,FocusPlanner.toMinutes);
  const start=Math.max(0,Math.floor(Math.min(480,...layout.map(x=>x.start))/60)*60);
  const end=Math.min(1440,Math.ceil(Math.max(1200,...layout.map(x=>x.end))/60)*60);
  const hours=Array.from({length:(end-start)/60},(_,i)=>start+i*60), height=hours.length*56;
  return `<div class="calendar-scroll"><div class="calendar-grid" style="--hours:${hours.length};--grid-height:${height}px">
    <div class="calendar-corner"></div>${days.map(d=>`<div class="calendar-day ${d===today()?'today':''}"><span>${esc(fmtDate(d,{weekday:'short'}))}</span><strong>${dayDate(d).getDate()}</strong></div>`).join('')}
    <div class="calendar-hours">${hours.map(m=>`<div>${FocusPlanner.toTime(m)}</div>`).join('')}</div>
    ${days.map((d,di)=>`<div class="calendar-column">${hours.map((m,hi)=>`<button class="calendar-slot" tabindex="${di===0&&hi===0?0:-1}" data-action="calendar-slot" data-date="${d}" data-time="${FocusPlanner.toTime(m)}" aria-label="Crear bloque ${d} a las ${FocusPlanner.toTime(m)}"></button>`).join('')}
      ${layout.filter(x=>x.day===d).map(x=>`<button class="calendar-event ${Number(x.event.duration)<45?'compact':''}" title="${esc(x.event.title+' · '+x.event.time)}" data-action="edit" data-kind="events" data-id="${esc(x.event.id)}"
        style="top:${(x.start-start)/60*56}px;height:${Math.max(20,(Math.min(end,x.end)-x.start)/60*56-2)}px;left:${x.lane/x.columns*100}%;width:calc(${100/x.columns}% - 3px)">
        <strong>${esc(x.event.title)}</strong><span>${esc(x.event.time)} · ${Number(x.event.duration)||30}m</span></button>`).join('')}</div>`).join('')}
    </div></div>`;
}
function planPage() {
  let content='';
  if (tab==='tools') {
    content=toolsPage();
  } else if (tab==='tasks') {
    content=taskWorkspace();
  } else if (tab==='events') {
    const days=Array.from({length:7},(_,i)=>shift(week,i));
    content=`<section class="panel calendar-panel">${head('Agenda semanal',fmtDate(week,{day:'numeric',month:'long'})+' – '+fmtDate(shift(week,6),{day:'numeric',month:'long'}),
      `<div class="button-row"><button class="btn small" data-action="week-prev" aria-label="Semana anterior">‹</button><button class="btn small" data-action="week-today">Hoy</button><button class="btn small" data-action="week-next" aria-label="Semana siguiente">›</button></div>`)}
      <div class="segmented calendar-switch">${[['week','Semana'],['day','Día']].map(([v,l])=>`<button class="${calendarView===v?'active':''}" data-action="calendar-view" data-value="${v}">${l}</button>`).join('')}</div>
      ${calendarView==='week'?calendarGrid(days):`<div class="week-strip">${days.map(d=>`<button class="day-btn ${selected===d?'active':''}" data-action="select-day" data-value="${d}"><span>${esc(fmtDate(d,{weekday:'short'}))}</span><strong>${dayDate(d).getDate()}</strong></button>`).join('')}</div>
      ${dayMap(space.events.filter(e=>e.date===selected))}${timeline(space.events.filter(e=>e.date===selected))}`}</section>`;
  } else if (tab==='projects') {
    const detail=space.projects.find(p=>p.id===projectDetail);
    if(detail) {
      const tasks=FocusWorkspace.sortTasks(space.tasks.filter(t=>t.projectId===detail.id),'priority');
      const done=tasks.filter(t=>t.completed).length;
      content=`<section class="panel"><button class="btn small ghost" data-action="project-back">‹ Todos los proyectos</button>
        ${head(esc(detail.title),esc(detail.description||'Tareas y progreso del proyecto.'),editButton('projects',detail.id))}
        <div class="progress"><span style="width:${tasks.length?done/tasks.length*100:0}%"></span></div><p class="muted">${done} de ${tasks.length} tareas completadas</p>
        ${tasks.map(taskRow).join('')||'<div class="empty">Este proyecto aún no tiene tareas.</div>'}
        <button class="btn small ghost" data-action="project-task" data-id="${esc(detail.id)}">+ Añadir tarea al proyecto</button></section>`;
    } else content=`<section class="panel">${space.projects.length?space.projects.map(p=>{
      const tasks=space.tasks.filter(t=>t.projectId===p.id),done=tasks.filter(t=>t.completed).length;
      return `<div class="list-line"><div class="item-icon">${icon('folder')}</div><div class="grow"><button class="text-link" data-action="project-open" data-id="${esc(p.id)}">${esc(p.title)}</button><div class="item-meta">${done} de ${tasks.length} tareas · ${esc({active:'Activo',paused:'En pausa',completed:'Finalizado'}[p.status]||'Activo')}</div>
        <div class="progress"><span style="width:${tasks.length?done/tasks.length*100:0}%"></span></div></div>${editButton('projects',p.id)}</div>`;
    }).join(''):'<div class="empty">Crea un proyecto para agrupar tus tareas.</div>'}</section>`;
  } else if (tab==='habits') {
    const days=Array.from({length:7},(_,i)=>shift(habitDate,i-6));
    content=`<section class="panel">${head('Seguimiento de hábitos','Marca los días completados y observa tu racha.',
      `<div class="button-row"><button class="btn small" data-action="habit-week-prev">‹</button><button class="btn small" data-action="habit-today">Hoy</button><button class="btn small" data-action="habit-week-next">›</button></div>`)}
      <div class="habit-days">${days.map(d=>`<span>${esc(fmtDate(d,{weekday:'short'}))}<b>${dayDate(d).getDate()}</b></span>`).join('')}</div>
      ${space.habits.length?space.habits.map(h=>{
        const streak=FocusWorkspace.habitStreak(h,space.habitLogs,today());
        return `<div class="habit-row"><div class="grow"><div class="item-title">${esc(h.title)}</div><div class="item-meta">Racha: ${streak} días previstos · ${esc({daily:'Diario',weekdays:'Laborables',weekends:'Fin de semana'}[FocusWorkspace.habitDays(h)])}</div></div>
          <div class="habit-cells">${days.map(d=>{
            const checked=space.habitLogs.some(l=>l.habitId===h.id&&l.date===d),due=FocusWorkspace.habitDue(h,d);
            return `<button class="habit-cell ${checked?'checked':''}" data-action="habit-toggle" data-id="${esc(h.id)}" data-date="${d}" ${!due||d>today()?'disabled':''} aria-label="${esc(h.title)} ${d}">${checked?icon('check'):''}</button>`;
          }).join('')}</div>${editButton('habits',h.id)}</div>`;
      }).join(''):'<div class="empty">Todavía no tienes hábitos.</div>'}</section>`;
  } else {
    content=`<section class="panel">${space.goals.length?space.goals.map(g=>`<div class="list-line"><div class="item-icon">${icon('target')}</div><div class="grow"><div class="item-title">${esc(g.title)}</div>
      <div class="item-meta">${FocusWorkspace.goalProgress(g)}% · ${g.targetDate?esc(fmtDate(g.targetDate,{day:'numeric',month:'short'})):'Sin fecha'}</div>
      <div class="progress"><span style="width:${FocusWorkspace.goalProgress(g)}%"></span></div>
      ${(g.milestones||[]).map(m=>`<label class="milestone"><input type="checkbox" data-goal="${esc(g.id)}" data-milestone="${esc(m.id)}" ${m.completed?'checked':''}> ${esc(m.title)}</label>`).join('')}</div>${editButton('goals',g.id)}</div>`).join(''):'<div class="empty">Todavía no tienes metas.</div>'}</section>`;
  }
  return crumb('Planificación')+pageHead('ORGANIZAR','Planificación','Distribuye tu tiempo y da seguimiento a tus compromisos.',tab==='tools'?'':newButton(tab))+
    `<div class="tabs" aria-label="Secciones de planificación">${Object.entries(tabLabels).map(([k,l])=>`<button class="tab ${tab===k?'active':''}" data-action="tab" data-value="${k}">${l}</button>`).join('')}</div>`+content;
}
function toolsPage() {
  const tabs=[['notes','Notas'],['routines','Rutinas'],['weekly','Revisión semanal']];
  let content='';
  if(toolTab==='notes') {
    content=`<section class="panel">${head('Notas rápidas','Apuntes personales vinculables a tareas y proyectos.',
      '<button class="btn small primary" data-action="note-edit">+ Nota</button>')}
      ${[...space.notes].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(n=>`<article class="tool-entry">
      <button class="text-link" data-action="note-edit" data-id="${esc(n.id)}">${esc(n.title)}</button>
      <p class="note-preview">${esc(n.body)}</p><div class="item-meta">${esc(space.tasks.find(t=>t.id===n.taskId)?.title||space.projects.find(p=>p.id===n.projectId)?.title||'Nota personal')}</div>
      </article>`).join('')||'<div class="empty">Todavía no tienes notas. Guarda una idea o un apunte.</div>'}</section>`;
  } else if(toolTab==='routines') {
    content=`<section class="panel">${head('Rutinas reutilizables','Convierte una secuencia habitual en una tarea con pasos.',
      '<button class="btn small primary" data-action="routine-edit">+ Rutina</button>')}
      ${space.routines.map(r=>`<article class="tool-entry"><div class="panel-head"><strong>${esc(r.title)}</strong>
      <div class="button-row"><button class="btn small ghost" data-action="routine-edit" data-id="${esc(r.id)}">Editar</button>
      <button class="btn small" data-action="routine-use" data-id="${esc(r.id)}">Crear tarea</button></div></div>
      <ol>${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></article>`).join('')||'<div class="empty">Crea una rutina de estudio, planificación o cierre.</div>'}</section>`;
  } else {
    const weekStart=monday(today()),r=space.weeklyReviews.find(x=>x.week===weekStart);
    content=`<section class="panel">${head('Revisión semanal','Revisa la semana y define el siguiente paso.',
      '<button class="btn small primary" data-action="weekly-review">Revisar semana</button>')}
      <div class="notice">Semana del ${esc(weekStart)} · ${minutes(sumLogs(space.logs.filter(l=>l.date>=weekStart&&l.date<=today())))} de enfoque</div>
      ${[...space.weeklyReviews].sort((a,b)=>b.week.localeCompare(a.week)).map(x=>`<article class="tool-entry"><strong>Semana del ${esc(x.week)}</strong>
        ${[['Avances',x.win],['Dificultades',x.friction],['Próximos pasos',x.next]].filter(([,v])=>v).map(([k,v])=>`<p><b>${k}</b> · ${esc(v)}</p>`).join('')}</article>`).join('')||
      '<div class="empty">Tu primera revisión aparecerá aquí.</div>'}</section>`;
  }
  return `<div class="segmented tool-switch">${tabs.map(([k,l])=>`<button class="${toolTab===k?'active':''}" data-action="tool-tab" data-value="${k}">${l}</button>`).join('')}</div>`+content;
}
function noteEditor(id='') {
  const n=space.notes.find(x=>x.id===id)||{};
  openDialog(id?'Editar nota':'Nueva nota',`<form id="note-form" data-id="${esc(id)}">
    ${field('Título','title',n.title||'','text','required maxlength="160"')}
    <div class="field"><label for="note-body">Contenido</label><textarea id="note-body" name="body" maxlength="2000">${esc(n.body||'')}</textarea></div>
    ${projectField(n.projectId)}${selectField('Tarea vinculada','taskId',[['','Sin tarea'],...space.tasks.map(t=>[t.id,t.title])],n.taskId||'')}
    <div class="dialog-actions">${id?`<button type="button" class="btn danger" data-action="note-delete" data-id="${esc(id)}">Eliminar</button>`:''}
    <button class="btn primary" type="submit">Guardar nota</button></div></form>`);
}
function routineEditor(id='') {
  const r=space.routines.find(x=>x.id===id)||{};
  openDialog(id?'Editar rutina':'Nueva rutina',`<form id="routine-form" data-id="${esc(id)}">
    ${field('Nombre','title',r.title||'','text','required maxlength="160"')}
    <div class="field"><label for="routine-steps">Pasos, uno por línea</label><textarea id="routine-steps" name="steps" required maxlength="2000">${esc((r.steps||[]).join('\n'))}</textarea></div>
    <div class="dialog-actions">${id?`<button type="button" class="btn danger" data-action="routine-delete" data-id="${esc(id)}">Eliminar</button>`:''}
    <button class="btn primary" type="submit">Guardar rutina</button></div></form>`);
}
function weeklyReview() {
  const week=monday(today()),r=space.weeklyReviews.find(x=>x.week===week)||{};
  const logs=space.logs.filter(l=>l.date>=week&&l.date<=today());
  const done=space.tasks.filter(t=>t.completedAt>=week&&t.completedAt<=today()).length;
  openDialog('Revisión semanal',`<div class="notice">Desde ${esc(week)} · ${minutes(sumLogs(logs))} de enfoque · ${done} tareas completadas</div>
    <form id="weekly-form">${[['win','¿Qué avanzó esta semana?'],['friction','¿Qué te frenó?'],['next','¿Qué priorizarás después?']].map(([k,l])=>`<div class="field">
      <label for="weekly-${k}">${l}</label><textarea id="weekly-${k}" name="${k}" maxlength="2000">${esc(r[k]||'')}</textarea></div>`).join('')}
    <div class="dialog-actions"><button class="btn primary" type="submit">Guardar revisión</button></div></form>`);
}
function focusMode() {
  const task=space.tasks.find(t=>t.id===timer.taskId);
  openDialog('Modo concentración',`<div class="focus-only">
    <div class="focus-only-top"><span class="eyebrow">MODO CONCENTRACIÓN</span><button class="btn small ghost" data-action="close">Salir</button></div>
    <h2>${esc(task?.title||timer.sessionLabel||'Enfoque libre')}</h2>
    ${orbit()}<div id="focus-mode-actions" class="button-row">${timerButton()}
    <button class="btn" data-action="focus-finish" ${timer.startedAt||timer.elapsed?'':'disabled'}>Finalizar y guardar</button></div>
    <div class="field"><label for="session-note">Nota de la sesión</label><textarea id="session-note" maxlength="500" placeholder="Apunta algo sin salir del enfoque…">${esc(timer.sessionNote||'')}</textarea></div>
  </div>`);
  dialog.classList.add('focus-mode');updateTimer();
}
function focusPage() {
  const opts=space.tasks.filter(t=>!t.completed&&!t.archived).map(t=>`<option value="${esc(t.id)}" ${timer.taskId===t.id?'selected':''}>${esc(t.title)}</option>`).join('');
  const logs=[...space.logs].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,8);
  return crumb('Enfoque')+pageHead('CONCENTRACIÓN','Espacio de enfoque','Dedica una sesión a una sola actividad y registra tu tiempo.')+
    `<div class="focus-layout"><section class="panel focus-stage">
      <div class="tabs">${[['focus','25 min'],['deep','50 min'],['stopwatch','Cronómetro'],['break5','Pausa 5 min'],['break15','Pausa 15 min']].map(([m,l])=>`<button class="tab ${timer.mode===m||(timer.mode==='break'&&m==='break'+timer.duration)?'active':''}" data-action="timer-mode" data-value="${m}" ${timer.startedAt||timer.elapsed?'disabled':''}>${l}</button>`).join('')}
        <button class="tab ${timer.mode==='custom'?'active':''}" data-action="custom-timer" ${timer.startedAt||timer.elapsed?'disabled':''}>Personalizar</button></div>
      ${orbit()}<div class="field" style="width:min(100%,380px)"><label for="timer-task">Tarea de la sesión</label>
      <select id="timer-task" ${timer.startedAt||timer.elapsed||isBreak()?'disabled':''}><option value="">Sin tarea vinculada</option>${opts}</select></div>
      ${timer.sessionLabel?`<p class="notice">Bloque: ${esc(timer.sessionLabel)}</p>`:''}
      <div class="button-row">${timerButton()}<button class="btn" data-action="timer-finish" ${timer.startedAt||timer.elapsed?'':'disabled'}>${icon('stop')} Finalizar y guardar</button>
      <button class="btn ghost" data-action="focus-mode">Modo concentración</button></div>
    </section><section class="panel">${head('Sesiones recientes','Historial de tiempo registrado.')}
      ${logs.length?logs.map(l=>`<div class="list-line"><div class="item-icon cyan">${icon('clock')}</div><div class="grow"><div class="item-title">${minutes(l.durationMin)}</div>
      <div class="item-meta">${esc(l.date)} · ${esc(space.tasks.find(t=>t.id===l.taskId)?.title||'Enfoque general')}</div></div><button class="btn small ghost" data-action="log-edit" data-id="${esc(l.id)}">Editar</button></div>`).join(''):'<div class="empty">Las sesiones guardadas aparecerán aquí.</div>'}
      <div class="button-row"><button class="btn small ghost" data-action="manual-log">${icon('plus')} Registrar tiempo manual</button>
      <button class="btn small ghost" data-action="log-history">Historial completo</button></div>
    </section></div>`;
}
function periodChart(logs,start,count) {
  const bucket=count===7?1:count===30?5:10;
  const groups=Array.from({length:Math.ceil(count/bucket)},(_,i)=>{
    const a=shift(start,i*bucket),b=shift(start,Math.min(count-1,(i+1)*bucket-1));
    return {a,b,value:sumLogs(logs.filter(l=>l.date>=a&&l.date<=b))};
  });
  const max=Math.max(1,...groups.map(g=>g.value));
  return `<div class="weekly-bars" role="img" aria-label="Tiempo de enfoque por período">${groups.map(g=>`<div class="bar-column" title="${g.a} – ${g.b}: ${minutes(g.value)}"><div class="bar current" style="height:${Math.max(3,g.value/max*90)}%"></div></div>`).join('')}</div>
    <div class="bar-labels">${groups.map(g=>`<span>${count===7?esc(fmtDate(g.a,{weekday:'short'})):dayDate(g.a).getDate()+'/'+(dayDate(g.a).getMonth()+1)}</span>`).join('')}</div>`;
}
function insightsPage() {
  const start=shift(today(),1-insightPeriod),previous=shift(start,-insightPeriod);
  const summary=FocusWorkspace.summarize(space.logs,start,today()),prev=FocusWorkspace.summarize(space.logs,previous,shift(start,-1));
  const {logs,total,sessions}=summary;
  const byProject=space.projects.map(p=>({title:p.title,mins:sumLogs(logs.filter(l=>(l.projectId||space.tasks.find(t=>t.id===l.taskId)?.projectId)===p.id))})).filter(p=>p.mins>0).sort((a,b)=>b.mins-a.mins);
  const completed=space.tasks.filter(t=>t.completedAt&&t.completedAt>=start&&t.completedAt<=today()).length;
  const delta=prev.total?Math.round((total-prev.total)/prev.total*100):null;
  const reviews=space.reviews.filter(r=>r.date>=start&&r.date<=today()).sort((a,b)=>b.date.localeCompare(a.date));
  const goal=space.preferences.dailyFocusMin*insightPeriod;
  const streak=FocusWorkspace.focusStreak(space.logs,today()),allMinutes=sumLogs(space.logs);
  const achievements=[['Primera sesión',space.logs.length>=1],['10 sesiones',space.logs.length>=10],['7 días de enfoque',FocusWorkspace.longestFocusStreak(space.logs)>=7],['1.000 min',allMinutes>=1000]];
  return crumb('Análisis')+pageHead('SEGUIMIENTO','Análisis de tiempo','Revisa tu enfoque, la distribución por proyecto y tus avances.',
    `<button class="btn" data-action="export-report">Exportar CSV</button>`)+
    `<div class="tabs">${[7,30,90].map(n=>`<button class="tab ${insightPeriod===n?'active':''}" data-action="insight-period" data-value="${n}">${n} días</button>`).join('')}</div>
    <section class="metrics">${metric('Tiempo de enfoque',minutes(total),'clock','cyan',delta===null?'Sin período previo':(delta>0?'+':'')+delta+'% vs. anterior')}
      ${metric('Sesiones',String(sessions),'target','',sessions?minutes(total/sessions)+' promedio':'Sin sesiones')}
      ${metric('Tareas completadas',String(completed),'check','green','Con fecha de cierre')}</section>
      <div class="section-grid"><section class="panel">${head('Actividad de enfoque','Minutos registrados en el período.')}${periodChart(logs,start,insightPeriod)}
      <div class="goal-summary"><div class="item-title">Meta de enfoque acumulada</div><div class="item-meta">${minutes(total)} de ${minutes(goal)} · ${Math.round(total/Math.max(1,goal)*100)}%</div>
      <div class="progress"><span style="width:${Math.min(100,total/Math.max(1,goal)*100)}%"></span></div></div></section>
      <section class="panel">${head('Tiempo por proyecto','Distribución de sesiones vinculadas.')}
      ${byProject.length?byProject.map(p=>`<div class="list-line"><div class="grow"><div class="item-title">${esc(p.title)}</div><div class="progress"><span style="width:${p.mins/Math.max(1,total)*100}%"></span></div></div><strong>${minutes(p.mins)}</strong></div>`).join(''):'<div class="empty">Vincula sesiones a tareas de un proyecto para ver su distribución.</div>'}
      ${total>sumLogs(logs.filter(l=>space.projects.some(p=>p.id===(l.projectId||space.tasks.find(t=>t.id===l.taskId)?.projectId))))?`<div class="list-line"><span class="grow muted">Sin proyecto</span><strong>${minutes(total-byProject.reduce((a,p)=>a+p.mins,0))}</strong></div>`:''}</section></div>
      <section class="panel review-panel">${head('Constancia','Hitos de toda tu actividad.')}
        <p class="item-title">${streak} día(s) de enfoque consecutivos</p>
        <div class="achievement-grid">${achievements.map(([name,earned])=>`<div class="achievement ${earned?'earned':''}">${icon('target')}<strong>${name}</strong><span>${earned?'Alcanzado':'Pendiente'}</span></div>`).join('')}</div></section>
      <section class="panel review-panel">${head('Revisiones del día','Notas guardadas durante el período.',`<button class="btn small ghost" data-action="daily-review">Revisar hoy</button>`)}
      ${reviews.map(r=>`<div class="review-entry"><strong>${esc(r.date)}${r.energy?' · Energía '+r.energy+'/5':''}</strong>
        ${[['Avances',r.win],['Dificultades',r.friction],['Siguiente prioridad',r.next]].filter(([,v])=>v).map(([k,v])=>`<p><b>${k}</b> ${esc(v)}</p>`).join('')}</div>`).join('')||'<div class="empty">Todavía no hay revisiones en este período.</div>'}</section>`;
}
function loginPage() {
  const register=authMode==='register';
  return `<div class="auth-layout">
    <section class="auth-intro">
      <div class="auth-brand"><img src="/assets/icon.svg" width="48" height="48" alt=""><span>Focus <b>AI</b></span></div>
      <span class="hero-tag"><i class="status-dot"></i> ESPACIO PERSONAL</span>
      <h1>Tu tiempo, <span>bajo control.</span></h1>
      <p>Organiza tus prioridades, protege tus sesiones de enfoque y sigue tu progreso desde cualquier dispositivo.</p>
      <div class="auth-benefits"><span>${icon('calendar')} Planificación</span><span>${icon('target')} Enfoque</span><span>${icon('chart')} Progreso</span></div>
    </section>
    <section class="auth-card" aria-labelledby="auth-heading">
      <span class="eyebrow">FOCUS AI</span>
      <h2 id="auth-heading">${register?'Crea tu cuenta':'Bienvenido de nuevo'}</h2>
      <p class="muted">${register?'Crea un espacio personal sincronizado.':'Inicia sesión para acceder a tu espacio.'}</p>
      <form id="auth-form">
        <input type="hidden" name="mode" value="${authMode}">
        ${field('Correo electrónico','email','','email','required autocomplete="email" maxlength="254"')}
        ${field('Contraseña','password','','password',`required minlength="10" maxlength="128" autocomplete="${register?'new-password':'current-password'}"`)}
        ${register?'<p class="muted">Usa una contraseña de al menos 10 caracteres.</p>':''}
        <p id="auth-error" class="notice error" role="alert" hidden></p>
        <button class="btn primary auth-submit" type="submit">${register?'Crear cuenta':'Iniciar sesión'} ${icon('arrow')}</button>
      </form>
      <div class="auth-links"><button class="btn ghost" data-action="auth-switch">${register?'Ya tengo una cuenta':'Crear una cuenta'}</button>
      <button class="btn ghost" data-action="guest">Continuar en local</button></div>
      <p class="muted auth-foot">El modo local guarda los datos en este navegador.</p>
    </section></div>`;
}
function render() {
  document.documentElement.dataset.theme=space.theme;
  const showAuth=authReady&&status.cloud&&!status.user&&!guestMode;
  document.body.classList.toggle('auth-active',showAuth);
  if (!authReady) {$('#main').innerHTML='<p class="muted">Cargando Focus AI…</p>';return;}
  if (showAuth) {$('#main').innerHTML=loginPage();return;}
  $('#top-login').hidden=!(status.cloud&&!status.user&&guestMode);
  document.querySelectorAll('.nav-item').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false');});
  $('.avatar').textContent=status.user?status.user.email[0].toUpperCase():'F';
  $('#main').innerHTML=({today:todayPage,plan:planPage,focus:focusPage,insights:insightsPage}[page]||todayPage)();
  if (offline) {
    const note=document.createElement('div');note.className='notice';
    note.id='offline-notice';
    note.textContent=status.user?'Sin conexión. Tus cambios pendientes se guardan en este dispositivo. Se intentará sincronizar al volver.':'Servidor sin conexión. El espacio local de este navegador sigue disponible.';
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
function editor(kind,id='',defaults={}) {
  if (!Object.hasOwn(kinds,kind)) return;
  const item={...defaults,...(space[kind].find(x=>x.id===id)||{})};
  let fields=field('Nombre','title',item.title||'','text','required maxlength="160"');
  if (kind==='tasks') fields+=`
    <div class="fields-two">${field('Fecha límite','dueDate',item.dueDate??today(),'date')}${selectField('Prioridad','priority',[['high','Alta'],['medium','Media'],['low','Baja'],['none','Sin prioridad']],item.priority||'medium')}</div>
    ${projectField(item.projectId)}${field('Duración estimada (min)','estimatedMin',item.estimatedMin||'','number','min="1" max="1440"')}
    ${selectField('Estado','status',FocusWorkspace.states.map(s=>[s,FocusWorkspace.labels[s]]),FocusWorkspace.taskState(item))}
    ${selectField('Meta vinculada','goalId',[['','Sin meta'],...space.goals.map(g=>[g.id,g.title])],item.goalId||'')}
    ${field('Etiquetas separadas por comas','tags',(item.tags||[]).join(', '),'text','maxlength="240"')}
    ${selectField('Repetición','repeat',[['none','Sin repetición'],['daily','Cada día'],['weekdays','Días laborables'],['weekly','Cada semana']],item.repeat||'none')}`;
  if (kind==='events') fields+=`
    <div class="fields-two">${field('Fecha','date',item.date||(page==='today'?today():selected),'date','required')}${field('Hora','time',item.time||'09:00','time','required')}</div>
    ${field('Duración (min)','duration',item.duration||30,'number','required min="1" max="1440"')}${projectField(item.projectId)}
    ${selectField('Tarea vinculada','taskId',[['','Sin tarea'],...space.tasks.map(t=>[t.id,t.title])],item.taskId||'')}
    ${!id?`<div class="fields-two">${selectField('Repetir','repeatMode',[['none','Una vez'],['daily','Cada día'],['weekdays','Laborables'],['weekly','Cada semana']],'none')}
      ${field('Número de bloques','repeatCount',1,'number','required min="1" max="52"')}</div>`:
      item.seriesId?'<p class="muted">Los cambios se aplican a este bloque de la serie.</p>':''}`;
  if (kind==='projects') fields+=selectField('Estado','status',[['active','Activo'],['paused','En pausa'],['completed','Finalizado']],item.status||'active')+
    `<div class="field"><label for="project-description">Descripción</label><textarea id="project-description" name="description" maxlength="2000">${esc(item.description||'')}</textarea></div>`;
  if (kind==='habits') fields+=selectField('Frecuencia','frequency',[['daily','Diaria'],['weekdays','Días laborables'],['weekends','Fin de semana']],FocusWorkspace.habitDays(item));
  if (kind==='goals') fields+=field('Fecha objetivo','targetDate',item.targetDate||'','date')+field('Progreso manual (%)','progress',item.progress||0,'number','required min="0" max="100"')+
    `<div class="field"><span>Hitos</span>${(item.milestones||[]).map(m=>`<div class="milestone-edit list-line" data-id="${esc(m.id)}"><label class="grow"><input type="checkbox" style="width:auto" ${m.completed?'checked':''}> <span>${esc(m.title)}</span></label><button type="button" class="btn small ghost" data-action="remove-milestone">Quitar</button></div>`).join('')}
      <label for="new-milestones">Añadir hitos, uno por línea</label><textarea id="new-milestones" name="newMilestones" maxlength="2000"></textarea>
      <p class="muted">Con hitos, el progreso se calcula a partir de los completados.</p></div>`;
  if (kind==='tasks') fields+=`<div class="field"><label for="f-description">Notas</label><textarea id="f-description" name="description" maxlength="2000">${esc(item.description||'')}</textarea></div>
    <div class="field"><span>Pasos de la tarea</span>
    ${(Array.isArray(item.subtasks)?item.subtasks:[]).map(s=>`<div class="sub-row list-line" data-id="${esc(s.id)}"><label class="grow"><input type="checkbox" class="sub-done" style="width:auto" ${s.completed?'checked':''}> <span>${esc(s.title)}</span></label><button type="button" class="btn small ghost" data-action="remove-subtask">Quitar</button></div>`).join('')}
    <label for="f-newsteps">Añadir pasos, uno por línea</label><textarea id="f-newsteps" name="newsteps" maxlength="2000"></textarea></div>`;
  openDialog((id?'Editar ':'Crear ')+kinds[kind],`<form id="editor-form" data-kind="${kind}" data-id="${esc(id)}">${fields}
    <div class="dialog-actions">${id&&kind==='tasks'?`<button type="button" class="btn" data-action="focus-task" data-id="${esc(id)}">${icon('play')} Enfocar</button>`:''}
    ${id&&kind==='events'?`<button type="button" class="btn" data-action="focus-block" data-id="${esc(id)}">${icon('play')} Enfocar bloque</button>`:''}
    ${id&&kind==='events'&&item.seriesId?`<button type="button" class="btn danger" data-action="delete-series" data-id="${esc(id)}">Eliminar serie</button>`:''}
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
    const dates=id?[values.date]:FocusWorkspace.repeatedDates(values.date,values.repeatMode,values.repeatCount);
    const overlap=space.events.some(e=>e.id!==id&&dates.includes(e.date)&&FocusPlanner.toMinutes(e.time)<end&&FocusPlanner.toMinutes(e.time)+(Number(e.duration)||30)>start);
    if (overlap&&!confirm('Este bloque se superpone con otro. ¿Quieres guardarlo igualmente?')) return;
    delete values.repeatMode;delete values.repeatCount;
    if(!id&&dates.length>1){
      const seriesId=uid();space.events.push(...dates.map(date=>({...values,id:uid(),date,seriesId})));
      save();closeDialog();render();toast('Serie de bloques creada.');return;
    }
  }
  const index=space[kind].findIndex(x=>x.id===id);
  if (kind==='tasks') {
    values.tags=String(values.tags||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,12).map(s=>s.slice(0,40));
    values.subtasks=[...form.querySelectorAll('.sub-row')].map(row=>({id:row.dataset.id,title:row.querySelector('span').textContent,completed:row.querySelector('input').checked}));
    values.subtasks.push(...String(values.newsteps||'').split('\n').map(s=>s.trim()).filter(Boolean).map(title=>({id:uid(),title,completed:false})));
    delete values.newsteps;
  }
  if(kind==='goals'){
    values.milestones=[...form.querySelectorAll('.milestone-edit')].map(row=>({id:row.dataset.id,title:row.querySelector('span').textContent,completed:row.querySelector('input').checked}));
    values.milestones.push(...String(values.newMilestones||'').split('\n').map(s=>s.trim()).filter(Boolean).map(title=>({id:uid(),title,completed:false})));
    delete values.newMilestones;
  }
  let item;
  if (index>=0) {item=space[kind][index];Object.assign(item,values);}
  else {item={id:uid(),...values};space[kind].push(item);}
  if(kind==='tasks') applyTaskState(item,values.status||'todo');
  save();closeDialog();render();toast('Cambios guardados.');
}
function applyTaskState(t,state) {
  if(!FocusWorkspace.setState(t,state)) return;
  t.completedAt=t.completed?today():'';
  const id=t.id;
  if (t.completed&&t.dueDate&&['daily','weekdays','weekly'].includes(t.repeat)&&!space.tasks.some(x=>x.parentId===id)) {
    let next=shift(t.dueDate,t.repeat==='weekly'?7:1);
    if(t.repeat==='weekdays') while([0,6].includes(dayDate(next).getDay())) next=shift(next,1);
    space.tasks.push({...t,id:uid(),parentId:id,dueDate:next,completed:false,
      status:'todo',subtasks:(t.subtasks||[]).map(s=>({...s,id:uid(),completed:false}))});
  }
}
function toggleTask(id) {
  const t=space.tasks.find(x=>x.id===id);if (!t) return;
  applyTaskState(t,t.completed?'todo':'done');
  save();render();toast(t.completed?'Tarea completada.':'Tarea pendiente.');
}
function removeItem(kind,id) {
  if (!Object.hasOwn(kinds,kind)) return;
  const removed=space[kind].find(x=>x.id===id);
  space[kind]=space[kind].filter(x=>x.id!==id);
  if (kind==='projects') {
    for (const x of [...space.tasks,...space.events]) if (x.projectId===id) x.projectId='';
  }
  if (kind==='habits') space.habitLogs=space.habitLogs.filter(l=>l.habitId!==id);
  if (kind==='goals') for(const t of space.tasks) if(t.goalId===id)t.goalId='';
  if (kind==='tasks') {
    if(timer.taskId===id) {timer.taskId='';persistTimer();}
    for(const e of space.events) if(e.taskId===id)e.taskId='';
    for(const l of space.logs) if(l.taskId===id){l.projectId=removed?.projectId||l.projectId||'';l.taskId='';}
  }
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
    ${field('Nota','note','','text','maxlength="500"')}
    <div class="dialog-actions"><button class="btn primary" type="submit">Guardar registro</button></div></form>`);
}
function customTimer() {
  openDialog('Duración de enfoque',`<form id="custom-timer-form">${field('Minutos','duration',timer.mode==='custom'?timer.duration:35,'number','required min="1" max="180"')}
    <div class="dialog-actions"><button class="btn primary" type="submit">Aplicar duración</button></div></form>`);
}
function logHistory() {
  openDialog('Historial de enfoque',`<div class="fields-two">${field('Desde','logFrom',shift(today(),-30),'date','required')}${field('Hasta','logTo',today(),'date','required')}</div>
    <div id="log-results"></div>`);
  drawLogHistory();
}
function drawLogHistory() {
  const from=$('#f-logFrom')?.value,to=$('#f-logTo')?.value,target=$('#log-results');if(!target)return;
  const logs=space.logs.filter(l=>(!from||l.date>=from)&&(!to||l.date<=to)).sort((a,b)=>b.date.localeCompare(a.date));
  target.innerHTML=`<p class="notice">${logs.length} sesiones · ${minutes(sumLogs(logs))}</p>`+(logs.map(l=>`<div class="list-line"><div class="grow"><div class="item-title">${minutes(l.durationMin)} · ${esc(l.date)}</div>
    <div class="item-meta">${esc(space.tasks.find(t=>t.id===l.taskId)?.title||l.note||'Enfoque general')}</div></div>
    <button class="btn small ghost" data-action="log-edit" data-id="${esc(l.id)}">Editar</button></div>`).join('')||'<div class="empty">Sin registros en este período.</div>');
}
function logEditor(id) {
  const l=space.logs.find(x=>x.id===id);if(!l)return;
  openDialog('Editar registro',`<form id="log-form" data-id="${esc(id)}">${field('Fecha','date',l.date,'date','required')}
    ${field('Minutos','durationMin',l.durationMin,'number','required min="1" max="1440"')}
    ${selectField('Tarea','taskId',[['','Sin tarea'],...space.tasks.map(t=>[t.id,t.title])],l.taskId||'')}
    ${field('Nota','note',l.note||'','text','maxlength="500"')}
    <div class="dialog-actions"><button type="button" class="btn danger" data-action="delete-log" data-id="${esc(id)}">Eliminar</button>
      <button type="submit" class="btn primary">Guardar</button></div></form>`);
}
function dailyReview() {
  const d=today(),r=space.reviews.find(x=>x.date===d)||{},logs=space.logs.filter(l=>l.date===d);
  const done=space.tasks.filter(t=>t.completed&&t.dueDate===d).length;
  openDialog('Cierre del día',`<div class="notice">${minutes(sumLogs(logs))} de enfoque · ${done} tareas del día completadas</div>
    <form id="review-form">
    ${selectField('Energía del día','energy',[['0','Sin registrar'],['1','1 · Muy baja'],['2','2 · Baja'],['3','3 · Media'],['4','4 · Alta'],['5','5 · Muy alta']],r.energy||0)}
    ${[['win','¿Qué avanzó hoy?'],['friction','¿Qué te frenó?'],['next','¿Cuál es la prioridad de mañana?']].map(([k,l])=>`<div class="field"><label for="review-${k}">${l}</label>
      <textarea id="review-${k}" name="${k}" maxlength="2000">${esc(r[k]||'')}</textarea></div>`).join('')}
    <div class="dialog-actions"><button class="btn primary" type="submit">Guardar revisión</button></div></form>`);
}
function preferencesDialog() {
  const p=space.preferences;
  openDialog('Preferencias de planificación',`<form id="preferences-form">
    ${field('Meta diaria de enfoque (min)','dailyFocusMin',p.dailyFocusMin,'number','required min="5" max="1440"')}
    <div class="fields-two">${field('Inicio habitual','workStart',p.workStart,'time','required')}${field('Fin habitual','workEnd',p.workEnd,'time','required')}</div>
    <fieldset class="dashboard-options"><legend>Secciones visibles en Hoy</legend>
      ${[['showAgenda','Agenda'],['showPriorities','Prioridades'],['showPulse','Pulso semanal']].map(([k,l])=>`<label><input type="checkbox" name="${k}" ${p[k]!==false?'checked':''}> ${l}</label>`).join('')}</fieldset>
    <div class="dialog-actions"><button class="btn primary" type="submit">Guardar</button></div></form>`);
}
function smartPlan() {
  openDialog('Planificar bloques',`<p class="muted">Focus propone bloques para tus tareas pendientes en los espacios libres de la agenda.</p>
    <form id="smart-form">${field('Día','date',today(),'date',`required min="${today()}"`)}
    <div class="fields-two">${field('Desde','start',space.preferences.workStart,'time','required')}${field('Hasta','end',space.preferences.workEnd,'time','required')}</div>
    <div class="fields-two">${selectField('Bloques largos','split',[['yes','Dividir en sesiones'],['no','Mantener completos']],'yes')}
      ${field('Pausa entre bloques (min)','buffer',5,'number','required min="0" max="30"')}</div>
    ${field('Máximo por sesión (min)','maxBlock',50,'number','required min="15" max="180"')}
    <div class="dialog-actions"><button class="btn primary" type="submit">${icon('spark')} Generar propuesta</button></div></form>`);
}
let proposedBlocks=[];
function showProposal(form) {
  const v=Object.fromEntries(new FormData(form));
  const result=FocusPlanner.propose({tasks:space.tasks,events:space.events,date:v.date,start:v.start,end:v.end,
    split:v.split==='yes',buffer:Number(v.buffer),maxBlock:Number(v.maxBlock)});
  proposedBlocks=result.blocks;
  openDialog('Propuesta de bloques',`<p class="muted">${esc(fmtDate(v.date,{weekday:'long',day:'numeric',month:'long'}))} · Selecciona los bloques que deseas añadir.</p>
    ${result.blocks.length?result.blocks.map((b,i)=>`<label class="list-line"><input type="checkbox" name="block" value="${i}" checked style="width:auto">
      <div class="grow"><div class="item-title">${esc(b.title)}${b.part?' · sesión '+b.part:''}</div><div class="item-meta">${b.time} · ${b.duration} min</div></div></label>`).join(''):'<div class="empty">No hay tareas que encajen en el horario disponible.</div>'}
    ${result.remaining?`<p class="notice">${result.remaining} tarea(s) tienen ${minutes(result.unscheduledMinutes)} sin espacio.</p>`:''}
    <div class="dialog-actions"><button class="btn" data-action="close">Cancelar</button><button class="btn primary" data-action="apply-plan" ${result.blocks.length?'':'disabled'}>Añadir seleccionados</button></div>`);
}
function searchDialog() {
  openDialog('Buscar en tu espacio',`<div class="field"><label for="search-input">Escribe para buscar</label><input id="search-input" placeholder="Tareas, bloques, notas…" autocomplete="off"></div><div id="search-results"></div>`);
  $('#search-input').focus();searchResults('');
}
function searchResults(q) {
  const matches=[...Object.keys(kinds),'notes','routines'].flatMap(kind=>space[kind].filter(x=>(String(x.title)+' '+String(x.body||'')).toLocaleLowerCase('es').includes(q.toLocaleLowerCase('es'))).map(x=>({kind,...x}))).slice(0,12);
  $('#search-results').innerHTML=matches.length?matches.map(x=>`<div class="list-line"><div class="grow"><div class="item-title">${esc(x.title)}</div><div class="item-meta">${kinds[x.kind]||({notes:'nota',routines:'rutina'}[x.kind])}</div></div>
    ${x.kind==='notes'||x.kind==='routines'?`<button class="btn small ghost" data-action="${x.kind==='notes'?'note-edit':'routine-edit'}" data-id="${esc(x.id)}">Editar</button>`:editButton(x.kind,x.id)}</div>`).join(''):'<div class="empty">Sin resultados.</div>';
}
function download(name,value) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportReport() {
  const start=shift(today(),1-insightPeriod);
  const safe=v=>{
    let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const rows=[['Fecha','Minutos','Tarea','Proyecto','Nota'],...space.logs.filter(l=>l.date>=start&&l.date<=today()).map(l=>{
    const t=space.tasks.find(t=>t.id===l.taskId),p=space.projects.find(p=>p.id===(l.projectId||t?.projectId));
    return [l.date,l.durationMin,t?.title||'',p?.title||'',l.note||''];
  })];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='focus-ai-informe-'+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function settings() {
  openDialog('Ajustes del espacio',`<div class="notice">${status.user?'Sesión conectada: '+esc(status.user.email):'Datos guardados en este navegador.'}
    ${status.cloud?' Sincronización disponible.':' Para sincronizar dispositivos, configura PostgreSQL en el servidor.'}</div>
    ${syncConflict?`<div class="notice error">${syncReason==='auth'?'Tu sesión necesita volver a iniciarse.':syncReason==='conflict'?'Hay cambios distintos en otro dispositivo. Exporta una copia antes de elegir qué versión conservar.':'Hay cambios pendientes en este dispositivo.'}
      <div class="button-row">${syncReason==='auth'?'<button class="btn small" data-action="auth">Volver a iniciar sesión</button>':`<button class="btn small" data-action="retry-sync">Revisar conexión</button>`}
      ${syncReason==='conflict'?'<button class="btn small" data-action="keep-local">Conservar mi versión</button>':''}</div></div>`:''}
    ${status.cloud?`<div class="button-row"><button class="btn" data-action="${status.user?'logout':'auth'}">${status.user?'Cerrar sesión':'Iniciar sesión o crear cuenta'}</button>
      ${status.user?'<button class="btn" data-action="reload-cloud">Recargar espacio</button>':''}</div>`:''}
    <div class="field" style="margin-top:18px"><label for="theme-select">Tema visual</label>
      <select id="theme-select"><option value="dark" ${space.theme==='dark'?'selected':''}>Oscuro</option><option value="light" ${space.theme==='light'?'selected':''}>Claro</option></select></div>
    <button class="btn" data-action="preferences">Preferencias de planificación</button>
    <div class="field"><span>Aplicación</span><button class="btn" data-action="install-app">${icon('download')} Instalar Focus AI</button></div>
    ${status.user&&draftsFor(status.user.id).length?`<div class="field"><span>Copias pendientes en este dispositivo</span>
      ${draftsFor(status.user.id).map(d=>`<button class="btn small" data-action="export-draft" data-key="${esc(d.key)}">Exportar copia · ${esc(new Date(d.updatedAt).toLocaleString('es'))}</button>`).join('')}</div>`:''}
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
  revision=r.revision;syncConflict=false;syncReason='';
  const doc=cloudDocument(r);cacheAccount(doc||emptySpace(),revision);return doc;
}
async function authenticate(form) {
  const v=Object.fromEntries(new FormData(form));
  const localCopy=status.user?emptySpace():JSON.parse(JSON.stringify(space));
  const previousUser=status.user?.id;
  await saveQueue;
  const result=await api(v.mode,'POST',{email:v.email,password:v.password});
  if(previousUser&&previousUser!==result.user.id) {memoryDraft=null;recoveredDraftKey='';recoveredStamp=0;syncConflict=false;syncReason='';}
  status.user=result.user;guestMode=false;try {sessionStorage.removeItem('focus-time-guest');} catch {}
  let cloud;
  try {cloud=restoreAccount(await api('space'));status.ai=(await api('status')).ai;}
  catch(e) {await api('logout','POST',{}).catch(()=>{});status.user=null;throw e;}
  chat=[];loadTimer();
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
  if ((syncConflict||draftsFor(status.user?.id).length) && !confirm('Hay copias pendientes en este dispositivo. Exporta lo necesario antes de cerrar sesión. ¿Quieres descartarlas y cerrar sesión?')) return;
  try {await api('logout','POST',{});} catch(e) {
    toast('Conéctate para cerrar la sesión de forma segura.');return;
  }
  const userId=status.user?.id;
  discardCurrentDraft();
  for(const draft of draftsFor(userId))removeDraft(draft.key);
  try {localStorage.removeItem(accountCacheKey);} catch {}
  status.user=null;status.ai=false;revision=0;syncConflict=false;syncReason='';pendingCopy=null;chat=[];guestMode=false;authMode='login';
  try {sessionStorage.removeItem('focus-time-guest');} catch {}
  try {space=readLocal(storeKey)?normalize(readLocal(storeKey)):sample();} catch {space=sample();}
  loadTimer();closeDialog();render();toast('Sesión cerrada.');
}
function importLegacy(raw) {
  if ([1,2,3].includes(raw?.version) && Array.isArray(raw.tasks)) return normalize(raw);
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
    <div class="button-row assistant-shortcuts"><button class="btn small" data-action="assistant-tip" data-value="¿Qué debo priorizar?">Prioridades</button>
    <button class="btn small" data-action="assistant-tip" data-value="¿Cómo va mi tiempo de enfoque?">Tiempo</button>
    <button class="btn small" data-action="assistant-tip" data-value="¿Cómo van mis hábitos?">Hábitos</button>
    <button class="btn small" data-action="assistant-plan">Planificar bloques</button>
    <button class="btn small" data-action="assistant-next">Preparar enfoque</button></div>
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
  if(/hábito|habito|racha/i.test(message)){
    if(!space.habits.length)return 'Todavía no tienes hábitos registrados. Puedes añadirlos en Planificación.';
    return space.habits.map(h=>h.title+': '+FocusWorkspace.habitStreak(h,space.habitLogs,today())+' días previstos de racha'+
      (FocusWorkspace.habitDue(h,today())&&!space.habitLogs.some(l=>l.habitId===h.id&&l.date===today())?' · pendiente hoy':'')).join('\n');
  }
  if(/meta|objetivo/i.test(message)){
    return space.goals.length?space.goals.map(g=>g.title+' · '+FocusWorkspace.goalProgress(g)+'%').join('\n'):'No tienes metas registradas todavía.';
  }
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
      case 'remove-milestone': el.closest('.milestone-edit')?.remove();break;
      case 'task-view': taskView=value;render();break;
      case 'calendar-view': calendarView=value;render();break;
      case 'calendar-slot': editor('events','',{date:el.dataset.date,time:el.dataset.time});break;
      case 'project-open': projectDetail=id;render();break;
      case 'project-back': projectDetail='';render();break;
      case 'project-task': editor('tasks','',{projectId:id});break;
      case 'habit-week-prev': habitDate=shift(habitDate,-7);render();break;
      case 'habit-week-next': habitDate=shift(habitDate,7);render();break;
      case 'habit-today': habitDate=today();render();break;
      case 'daily-review': dailyReview();break;
      case 'insight-period': insightPeriod=Number(value);render();break;
      case 'export-report': exportReport();break;
      case 'assistant-tip': {
        chat.push({role:'user',text:value},{role:'assistant',text:localAdvice(value)});drawChat();break;
      }
      case 'assistant-plan': closeDialog();smartPlan();break;
      case 'assistant-next': {
        const next=FocusWorkspace.sortTasks(space.tasks.filter(t=>!t.completed&&!t.archived&&t.status!=='blocked'&&(!t.dueDate||t.dueDate<=today())))[0];
        if(!next){dialogError('No hay tareas disponibles para enfocar hoy.');break;}
        if(timer.startedAt||timer.elapsed){dialogError('Finaliza la sesión actual antes de cambiar de tarea.');break;}
        if(isBreak()){timer.mode='focus';timer.duration=25;}timer.taskId=next.id;persistTimer();closeDialog();navigate('focus');break;
      }
      case 'preferences': preferencesDialog();break;
      case 'log-edit': logEditor(id);break;
      case 'log-history': logHistory();break;
      case 'custom-timer': customTimer();break;
      case 'delete-log': confirmAction('Eliminar registro','Se eliminará este registro de tiempo.','confirm-delete-log',`data-id="${esc(id)}"`);break;
      case 'delete-series': {
        const e=space.events.find(x=>x.id===id);
        if(e?.seriesId)confirmAction('Eliminar serie','Se eliminarán todos los bloques de esta serie.','confirm-delete-series',`data-id="${esc(e.seriesId)}"`);break;
      }
      case 'confirm-delete-series': space.events=space.events.filter(e=>e.seriesId!==id);save();closeDialog();render();toast('Serie eliminada.');break;
      case 'confirm-delete-log': space.logs=space.logs.filter(l=>l.id!==id);save();closeDialog();render();toast('Registro eliminado.');break;
      case 'habit-toggle': {
        const date=el.dataset.date||today(),found=space.habitLogs.find(l=>l.habitId===id&&l.date===date);
        if(found) space.habitLogs=space.habitLogs.filter(l=>l.id!==found.id);
        else space.habitLogs.push({id:uid(),habitId:id,date});
        save();render();break;
      }
      case 'tab': if(value==='events'){selected=today();week=monday(selected);}if(value==='projects')projectDetail='';navigate('plan',value);break;
      case 'inbox': filter='inbox';taskQuery='';taskProject='';navigate('plan','tasks');break;
      case 'tool-tab': toolTab=value;render();break;
      case 'note-edit': noteEditor(id);break;
      case 'routine-edit': routineEditor(id);break;
      case 'weekly-review': weeklyReview();break;
      case 'note-delete': case 'routine-delete':
        confirmAction('Eliminar elemento','Se eliminará este elemento de tu espacio.','tool-delete',`data-kind="${a==='note-delete'?'notes':'routines'}" data-id="${esc(id)}"`);break;
      case 'tool-delete':
        if(['notes','routines'].includes(kind)){space[kind]=space[kind].filter(x=>x.id!==id);save();closeDialog();render();toast('Elemento eliminado.');}break;
      case 'routine-use': {
        const r=space.routines.find(x=>x.id===id);if(r)editor('tasks','',{title:r.title,dueDate:'',subtasks:r.steps.map(title=>({id:uid(),title,completed:false}))});break;
      }
      case 'focus-mode': focusMode();break;
      case 'focus-finish': finishTimer();break;
      case 'filter': filter=value;render();break;
      case 'select-day': selected=value;render();break;
      case 'week-prev': week=shift(week,-7);selected=week;render();break;
      case 'week-next': week=shift(week,7);selected=week;render();break;
      case 'week-today': selected=today();week=monday(selected);render();break;
      case 'timer-toggle':
        toggleTimer();
        if(dialog.classList.contains('focus-mode')) $('#focus-mode-actions').innerHTML=timerButton()+`<button class="btn" data-action="focus-finish" ${timer.startedAt||timer.elapsed?'':'disabled'}>Finalizar y guardar</button>`;
        break;
      case 'focus-task':
        if(timer.startedAt||timer.elapsed){if(dialog.open)dialogError('Finaliza la sesión actual antes de cambiar de tarea.');else toast('Finaliza la sesión actual antes de cambiar de tarea.');break;}
        if(isBreak()){timer.mode='focus';timer.duration=25;}
        timer.taskId=id;timer.sessionLabel='';timer.projectId='';persistTimer();closeDialog();navigate('focus');break;
      case 'focus-block': {
        const b=space.events.find(e=>e.id===id);if(!b)break;
        if(timer.startedAt||timer.elapsed){dialogError('Finaliza la sesión actual antes de cambiar de bloque.');break;}
        timer={mode:'custom',duration:Math.min(1440,Math.max(1,Number(b.duration)||25)),elapsed:0,startedAt:null,taskId:b.taskId||'',sessionLabel:b.title,projectId:b.projectId||''};
        persistTimer();closeDialog();navigate('focus');break;
      }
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
      case 'install-app': await installApp();break;
      case 'enable-notifications':
        if('Notification' in window){const permission=await Notification.requestPermission();toast(permission==='granted'?'Notificaciones habilitadas.':'El navegador no concedió permiso.');settings();}break;
      case 'auth': authDialog();break;
      case 'auth-switch': authMode=authMode==='login'?'register':'login';render();break;
      case 'guest':
        guestMode=true;try {sessionStorage.setItem('focus-time-guest','1');} catch {} render();break;
      case 'logout': await logout();break;
      case 'reload-cloud':
        if(!confirm('¿Recargar la versión del servidor? Los cambios sin sincronizar se perderán.')) break;
        await saveQueue; {const c=await loadCloud();discardCurrentDraft();offline=false;space=c||emptySpace();closeDialog();render();toast('Espacio recargado.');}break;
      case 'retry-sync':
        await saveQueue;await refreshCloud(true);closeDialog();render();toast(syncConflict?'Revisa la sincronización en Ajustes.':'Conexión revisada.');break;
      case 'keep-local':
        if(!confirm('Tu versión reemplazará el espacio del servidor. Exporta ambas copias antes de continuar. ¿Conservar tu versión?'))break;
        await saveQueue;{
          const r=await api('space');revision=r.revision;syncConflict=false;syncReason='';
          save();closeDialog();render();
        }break;
      case 'export-draft': {
        const draft=readLocal(el.dataset.key);if(draft?.document&&draftsFor(status.user?.id).some(d=>d.key===el.dataset.key))
          download('focus-ai-copia-pendiente-'+today()+'.json',draft.document);
        break;
      }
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
    if(form.id==='capture-form') {
      const title=String(new FormData(form).get('title')||'').trim();if(!title)return;
      space.tasks.push({id:uid(),title,priority:'none',dueDate:'',status:'todo',completed:false,tags:[]});
      save();render();toast('Tarea guardada en Sin fecha.');
    }
    if(form.id==='review-form') {
      const v=Object.fromEntries(new FormData(form)),date=today();
      space.reviews=space.reviews.filter(r=>r.date!==date);space.reviews.push({date,...v});
      save();closeDialog();render();toast('Revisión guardada.');
    }
    if(form.id==='note-form'||form.id==='routine-form') {
      const v=Object.fromEntries(new FormData(form)),id=form.dataset.id;
      v.title=v.title.trim();if(!v.title)return;
      const kind=form.id==='note-form'?'notes':'routines';
      if(kind==='notes')v.updatedAt=new Date().toISOString();
      else {v.steps=String(v.steps||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,30);if(!v.steps.length){dialogError('Añade al menos un paso.');return;}}
      const item=space[kind].find(x=>x.id===id);
      if(item)Object.assign(item,v);else space[kind].push({id:uid(),...v});
      save();closeDialog();render();toast('Guardado.');
    }
    if(form.id==='weekly-form') {
      const v=Object.fromEntries(new FormData(form)),week=monday(today());
      space.weeklyReviews=space.weeklyReviews.filter(r=>r.week!==week);space.weeklyReviews.push({week,...v});
      save();closeDialog();render();toast('Revisión semanal guardada.');
    }
    if(form.id==='preferences-form') {
      const v=Object.fromEntries(new FormData(form));
      if(FocusPlanner.toMinutes(v.workStart)>=FocusPlanner.toMinutes(v.workEnd)){dialogError('El fin debe ser posterior al inicio.');return;}
      space.preferences={dailyFocusMin:Number(v.dailyFocusMin),workStart:v.workStart,workEnd:v.workEnd,
        showAgenda:!!v.showAgenda,showPriorities:!!v.showPriorities,showPulse:!!v.showPulse};
      save();closeDialog();render();toast('Preferencias guardadas.');
    }
    if(form.id==='log-form') {
      const l=space.logs.find(x=>x.id===form.dataset.id);if(!l)return;
      const v=Object.fromEntries(new FormData(form));Object.assign(l,v,{durationMin:Number(v.durationMin),projectId:space.tasks.find(t=>t.id===v.taskId)?.projectId||''});
      save();closeDialog();render();toast('Registro actualizado.');
    }
    if(form.id==='smart-form') showProposal(form);
    if(form.id==='manual-form') {
      const v=Object.fromEntries(new FormData(form));
      space.logs.push({id:uid(),date:v.date,durationMin:Number(v.durationMin),taskId:v.taskId,projectId:space.tasks.find(t=>t.id===v.taskId)?.projectId||'',note:v.note||'',mode:'manual'});
      save();closeDialog();render();toast('Tiempo registrado.');
    }
    if(form.id==='custom-timer-form') {
      timer.mode='custom';timer.duration=Number(new FormData(form).get('duration'));persistTimer();closeDialog();render();
    }
    if(form.id==='auth-form') {
      const b=form.querySelector('button[type=submit]');b.disabled=true;
      try {await authenticate(form);} finally {b.disabled=false;}
    }
    if(form.id==='assistant-form') await askAssistant(form);
  } catch(e) {
    if(dialog.open) dialogError(e.message||'No se pudo guardar.');
    else if(form.id==='auth-form'&&$('#auth-error')) {const error=$('#auth-error');error.textContent=e.message||'No se pudo iniciar sesión.';error.hidden=false;}
    else toast(e.message||'No se pudo guardar.');
  }
});
document.addEventListener('input',event=>{
  if(event.target.id==='session-note') {timer.sessionNote=event.target.value;persistTimer();}
  if(event.target.id==='search-input') searchResults(event.target.value);
  if(event.target.id==='task-query') {taskQuery=event.target.value;$('#task-results').innerHTML=taskResults();}
});
document.addEventListener('change',event=>{
  if(['f-logFrom','f-logTo'].includes(event.target.id)) drawLogHistory();
  if(event.target.id==='theme-select') {space.theme=event.target.value==='light'?'light':'dark';save();render();}
  if(event.target.id==='reminder-toggle') {space.reminders=event.target.checked;save();}
  if(event.target.id==='timer-task') {timer.taskId=event.target.value;timer.sessionLabel='';timer.projectId='';persistTimer();}
  if(event.target.id==='connected') useConnected=event.target.checked;
  if(event.target.id==='task-project') {taskProject=event.target.value;$('#task-results').innerHTML=taskResults();}
  if(event.target.id==='task-order') {taskOrder=event.target.value;$('#task-results').innerHTML=taskResults();}
  if(event.target.dataset.actionSelect==='task-state') {
    const t=space.tasks.find(x=>x.id===event.target.dataset.id);
    if(t){applyTaskState(t,event.target.value);save();render();}
  }
  if(event.target.dataset.milestone) {
    const g=space.goals.find(x=>x.id===event.target.dataset.goal),m=g?.milestones?.find(x=>x.id===event.target.dataset.milestone);
    if(m){m.completed=event.target.checked;save();render();}
  }
});
let draggedTask='';
document.addEventListener('dragstart',event=>{
  const card=event.target.closest('[data-task-id]');if(!card)return;
  draggedTask=card.dataset.taskId;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',draggedTask);
});
document.addEventListener('dragover',event=>{if(draggedTask&&event.target.closest('.board-column')){event.preventDefault();event.dataTransfer.dropEffect='move';}});
document.addEventListener('drop',event=>{
  const col=event.target.closest('.board-column');if(!col||!draggedTask)return;
  event.preventDefault();const t=space.tasks.find(x=>x.id===draggedTask);
  if(t){applyTaskState(t,col.dataset.state);save();render();}draggedTask='';
});
document.addEventListener('dragend',()=>{draggedTask='';});
document.addEventListener('keydown',event=>{
  if(event.target.matches('.calendar-slot')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();const d=event.target.dataset;
    const day=shift(d.date,event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0);
    const minute=FocusPlanner.toMinutes(d.time)+(event.key==='ArrowUp'?-60:event.key==='ArrowDown'?60:0);
    const next=[...document.querySelectorAll('.calendar-slot')].find(e=>e.dataset.date===day&&FocusPlanner.toMinutes(e.dataset.time)===minute);
    if(next){event.target.tabIndex=-1;next.tabIndex=0;next.focus();}return;
  }
  if ((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k') {
    event.preventDefault();if(!dialog.open) searchDialog();
  }
  if ((event.key==='Enter'||event.key===' ')&&event.target.matches('[role=button][data-action]')) {
    event.preventDefault();event.target.click();
  }
});
dialog.addEventListener('close',()=>{useConnected=false;dialog.classList.remove('focus-mode');});
$('.top-actions [data-action=search]').innerHTML=icon('search');
$('.sparkle-icon').innerHTML=icon('spark');
async function notifyUser(title,body) {
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  try {
    const registration='serviceWorker' in navigator?await navigator.serviceWorker.getRegistration():null;
    if(registration) {await registration.showNotification(title,{body,icon:'/assets/icon-192.png'});return;}
    new Notification(title,{body,icon:'/assets/icon-192.png'});
  } catch {}
}
function checkReminders() {
  if(!space.reminders) return;
  const now=new Date(), minute=now.getHours()*60+now.getMinutes();
  for(const e of space.events.filter(e=>e.date===today()&&minute-FocusPlanner.toMinutes(e.time)>=0&&minute-FocusPlanner.toMinutes(e.time)<=2)) {
    const key='focus-time-alert:'+String(status.user?.id||'local')+':'+today()+':'+e.id;
    try {if(localStorage.getItem(key)) continue;localStorage.setItem(key,'1');} catch {continue;}
    toast('Comienza el bloque: '+e.title);
    notifyUser('Focus AI','Comienza el bloque: '+e.title);
  }
}
async function init() {
  readRoute();
  render();
  let gotStatus=false;
  try {
    status=await api('status');gotStatus=true;
    if(status.user) {
      const c=restoreAccount(await api('space'));
      space=c||emptySpace();
      if(!c) save();
    }
    authReady=true;loadTimer();render();updateTimer();
  } catch {
    const cached=readAccount();offline=true;
    if(cached?.user&&cached.document&&(!gotStatus||status.user?.id===cached.user.id)) {
      status={cloud:true,user:cached.user,ai:false};
      const draft=draftsFor(cached.user.id)[0];
      try {space=normalize(draft?.document||cached.document);} catch {space=emptySpace();}
      revision=draft?.revision??cached.revision;
      if(draft){recoveredDraftKey=draft.key;recoveredStamp=draft.updatedAt;syncConflict=true;syncReason='network';}
    } else {
      status.user=null;status.ai=false;
      try {space=readLocal(storeKey)?normalize(readLocal(storeKey)):sample();}catch {space=sample();}
    }
    authReady=true;loadTimer();render();toast('Servidor sin conexión.');
  }
  setInterval(updateTimer,1000);
  checkReminders();setInterval(checkReminders,15000);
  setInterval(()=>refreshCloud(),30000);
}
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
$('.install-mobile').innerHTML=icon('download');
updateInstallUI();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCloud();});
window.addEventListener('online',()=>refreshCloud());
window.addEventListener('focus',()=>refreshCloud());
init();
window.addEventListener('popstate',()=>{readRoute();render();});
window.addEventListener('hashchange',()=>{readRoute();render();});
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
