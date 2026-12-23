const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const planner=require('../public/planner.js');
function context() {
  const elements=new Map();
  const element=()=>({innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},append(){},prepend(){},setAttribute(){},addEventListener(){}});
  const document={documentElement:element(),addEventListener(){},querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s);},querySelectorAll(){return [];},createElement:element};
  const storage=new Map();
  const ctx=vm.createContext({document,FocusPlanner:planner,crypto:require('node:crypto').webcrypto,Intl,Date,Math,console,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){}},location:{hash:''},history:{pushState(){}},setTimeout,clearTimeout});
  const source=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8').replace(/\ninit\(\);[\s\S]*$/,'\nglobalThis.testApi={normalize,importLegacy,todayPage,planPage,focusPage,insightsPage,toggleTask,getSpace:()=>space,setSpace:s=>space=s};');
  vm.runInContext(source,ctx);
  return ctx.testApi;
}
test('las vistas iniciales se renderizan y escapan texto',()=>{
  const app=context();
  assert.match(app.todayPage(),/Tu día, en/);
  assert.match(app.planPage(),/Planificación/);
  assert.match(app.focusPage(),/Espacio de enfoque/);
  assert.match(app.insightsPage(),/Análisis de tiempo/);
  const s=app.getSpace();s.tasks[0].title='<script>alert(1)</script>';
  assert.match(app.todayPage(),/&lt;script&gt;/);
  assert.doesNotMatch(app.todayPage(),/<script>alert/);
});
test('normaliza fechas inválidas y conserva pasos al importar',()=>{
  const app=context();
  const s=app.normalize({version:1,tasks:[{id:'a',title:'Tarea',dueDate:'fecha inválida',subtasks:[{id:'b',title:'Paso',completed:true}]}]});
  assert.equal(s.tasks[0].dueDate,'');assert.equal(s.tasks[0].subtasks[0].completed,true);
  const legacy=app.importLegacy({data:{tasks:[{id:'t',title:'Leer',recurrence:{freq:'weekly'},subtasks:[{id:'s',title:'Notas'}]}],events:[{id:'e',type:'meeting',startDate:'2030-01-07'}]}});
  assert.equal(legacy.tasks[0].repeat,'weekly');assert.equal(legacy.events.length,0);
});
test('completar una tarea recurrente crea una sola instancia siguiente',()=>{
  const app=context(), s=app.getSpace();
  s.tasks=[{id:'a',title:'Leer',dueDate:'2030-01-07',repeat:'weekly',completed:false,subtasks:[{id:'s',title:'Notas',completed:true}]}];
  app.toggleTask('a');assert.equal(s.tasks.length,2);assert.equal(s.tasks[1].dueDate,'2030-01-14');assert.equal(s.tasks[1].subtasks[0].completed,false);
  app.toggleTask('a');app.toggleTask('a');assert.equal(s.tasks.length,2);
});
