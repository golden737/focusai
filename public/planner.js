// Planificación determinista de bloques. También se utiliza en las pruebas de Node.
(function(root) {
  'use strict';
  const toMinutes = time => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time||'')) return NaN;
    const [h,m]=time.split(':').map(Number);return h*60+m;
  };
  const toTime = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const key = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function propose({tasks,events,date,start,end,now=new Date(),split=false,maxBlock=50,buffer=5}) {
    let from=toMinutes(start);const until=toMinutes(end);
    if (!Number.isFinite(from)||!Number.isFinite(until)||from>=until) throw new Error('La hora final debe ser posterior a la inicial.');
    if (date===key(now)) {
      const current=now.getHours()*60+now.getMinutes()+(now.getSeconds()>0?1:0);
      from=Math.max(from,Math.ceil(current/15)*15);
    }
    const occupied=events.filter(e=>e.date===date).map(e=>{
      const s=toMinutes(e.time);return [s,s+Math.max(1,Number(e.duration)||30)];
    }).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)).sort((a,b)=>a[0]-b[0]);
    const rank={high:0,medium:1,low:2,none:3};
    const reserved=t=>events.filter(e=>e.taskId===t.id&&e.date>=date).reduce((n,e)=>n+(Number(e.duration)||0),0);
    const candidates=tasks.filter(t=>!t.completed&&!t.archived&&t.status!=='blocked'&&(!t.dueDate||t.dueDate<=date)&&
      (split?reserved(t)<(Number(t.estimatedMin)||25):!events.some(e=>e.taskId===t.id&&e.date>=date)))
      .sort((a,b)=>(rank[a.priority]??3)-(rank[b.priority]??3)||String(a.dueDate||'9999').localeCompare(String(b.dueDate||'9999')));
    const blocks=[];let remaining=0,unscheduledMinutes=0;
    const gap=Math.min(30,Math.max(0,Number(buffer)||0));
    const cap=Math.min(180,Math.max(15,Number(maxBlock)||50));
    function place(duration){
      let cursor=from;
      for(const [a,b] of occupied){
        if(b<=cursor)continue;
        if(cursor+duration<=a)break;
        cursor=Math.max(cursor,b+gap);
      }
      if(cursor+duration>until)return null;
      occupied.push([cursor,cursor+duration]);occupied.sort((a,b)=>a[0]-b[0]);
      return cursor;
    }
    for (const task of candidates) {
      const duration=Math.max(1,Math.round((Number(task.estimatedMin)||25)-(split?reserved(task):0)));
      let left=duration,part=0;
      while(left>0){
        const length=split?Math.min(left,cap):left;
        const cursor=place(length);if(cursor===null)break;
        blocks.push({taskId:task.id,title:task.title,projectId:task.projectId||'',date,time:toTime(cursor),duration:length,...(split&&duration>cap?{part:++part}:{})});
        left-=length;
      }
      if(left){remaining++;unscheduledMinutes+=left;}
    }
    return {blocks,remaining,unscheduledMinutes};
  }
  const api={propose,toMinutes,toTime};
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.FocusPlanner=api;
})(typeof globalThis!=='undefined'?globalThis:this);
