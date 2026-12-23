// Reglas del espacio de trabajo, compartidas con las pruebas de Node.
(function(root){
  'use strict';
  const states=['todo','in_progress','blocked','done'];
  const labels={todo:'Por hacer',in_progress:'En curso',blocked:'En espera',done:'Hechas'};
  const ranks={high:0,medium:1,low:2,none:3};
  function taskState(t){return t.completed?'done':states.includes(t.status)&&t.status!=='done'?t.status:'todo';}
  function setState(t,state){
    if(!states.includes(state)) return false;
    t.status=state;t.completed=state==='done';return true;
  }
  function sortTasks(tasks,order='priority'){
    return [...tasks].sort((a,b)=>{
      if(order==='date') return String(a.dueDate||'9999').localeCompare(String(b.dueDate||'9999'))||(ranks[a.priority]??3)-(ranks[b.priority]??3);
      if(order==='name') return String(a.title).localeCompare(String(b.title),'es');
      return (ranks[a.priority]??3)-(ranks[b.priority]??3)||String(a.dueDate||'9999').localeCompare(String(b.dueDate||'9999'));
    });
  }
  function filterTasks(tasks,{filter='all',query='',projectId='',order='priority',date=''}={}){
    const q=query.trim().toLocaleLowerCase('es');
    return sortTasks(tasks.filter(t=>!t.archived&&(!projectId||t.projectId===projectId)&&
      (!q||[t.title,t.description,...(Array.isArray(t.tags)?t.tags:[])].join(' ').toLocaleLowerCase('es').includes(q))&&
      (filter==='all'||filter==='done'&&t.completed||filter==='pending'&&!t.completed||
       filter==='inbox'&&!t.completed&&!t.dueDate||filter==='overdue'&&!t.completed&&t.dueDate&&t.dueDate<date||
       filter==='today'&&!t.completed&&t.dueDate===date)),order);
  }
  function habitDays(h){return ['daily','weekdays','weekends'].includes(h.frequency)?h.frequency:'daily';}
  function habitDue(h,date){
    const day=new Date(date+'T12:00:00').getDay(),freq=habitDays(h);
    return freq==='daily'||freq==='weekdays'&&day>=1&&day<=5||freq==='weekends'&&(day===0||day===6);
  }
  function habitStreak(h,logs,date){
    const done=new Set(logs.filter(l=>l.habitId===h.id).map(l=>l.date));
    const d=new Date(date+'T12:00:00');
    const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    if(habitDue(h,key(d))&&!done.has(key(d))) d.setDate(d.getDate()-1);
    let n=0;
    for(let i=0;i<3660;i++,d.setDate(d.getDate()-1)){
      const k=key(d);if(!habitDue(h,k)) continue;
      if(!done.has(k)) break;n++;
    }
    return n;
  }
  function goalProgress(g){
    const m=Array.isArray(g.milestones)?g.milestones:[];
    return m.length?Math.round(m.filter(x=>x.completed).length/m.length*100):Math.min(100,Math.max(0,Number(g.progress)||0));
  }
  function calendarLayout(events,days,toMinutes){
    const result=[];
    for(const day of days){
      const items=events.filter(e=>e.date===day).map(e=>({event:e,start:toMinutes(e.time),end:toMinutes(e.time)+(Number(e.duration)||30)}))
        .filter(x=>Number.isFinite(x.start)).sort((a,b)=>a.start-b.start||b.end-a.end);
      let group=[],ends=[],groupEnd=-1;
      const flush=()=>{for(const item of group) result.push({...item,columns:ends.length});group=[];ends=[];groupEnd=-1;};
      for(const item of items){
        if(group.length&&item.start>=groupEnd) flush();
        let lane=ends.findIndex(end=>end<=item.start);if(lane<0)lane=ends.length;
        ends[lane]=item.end;group.push({...item,day,lane});groupEnd=Math.max(groupEnd,item.end);
      }
      flush();
    }
    return result;
  }
  function summarize(logs,start,end){
    const selected=logs.filter(l=>l.date>=start&&l.date<=end);
    return {logs:selected,total:selected.reduce((n,l)=>n+(Number(l.durationMin)||0),0),sessions:selected.length};
  }
  function focusStreak(logs,date){
    const days=new Set(logs.filter(l=>Number(l.durationMin)>0).map(l=>l.date));
    const d=new Date(date+'T12:00:00');
    const key=()=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    if(!days.has(key()))d.setDate(d.getDate()-1);
    let n=0;while(n<3660&&days.has(key())){n++;d.setDate(d.getDate()-1);}return n;
  }
  function longestFocusStreak(logs){
    const days=[...new Set(logs.filter(l=>Number(l.durationMin)>0&&/^\d{4}-\d{2}-\d{2}$/.test(l.date||'')).map(l=>l.date))].sort();
    let best=0,n=0,prev=0;
    for(const day of days){
      const time=Date.parse(day+'T12:00:00Z');if(!Number.isFinite(time))continue;
      n=time-prev===86400000?n+1:1;best=Math.max(best,n);prev=time;
    }
    return best;
  }
  function repeatedDates(date,frequency,count){
    const d=new Date(date+'T12:00:00'),out=[date];
    const key=()=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    if(!['daily','weekdays','weekly'].includes(frequency))return out;
    for(let i=1;i<Math.min(52,Math.max(1,Number(count)||1));i++){
      d.setDate(d.getDate()+(frequency==='weekly'?7:1));
      if(frequency==='weekdays')while([0,6].includes(d.getDay()))d.setDate(d.getDate()+1);
      out.push(key());
    }
    return out;
  }
  const api={states,labels,taskState,setState,sortTasks,filterTasks,habitDays,habitDue,habitStreak,goalProgress,calendarLayout,summarize,focusStreak,longestFocusStreak,repeatedDates};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;else root.FocusWorkspace=api;
})(typeof globalThis!=='undefined'?globalThis:this);
