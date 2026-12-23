const test=require('node:test'),assert=require('node:assert/strict'),Module=require('node:module');
const users=new Map(),sessions=new Map(),spaces=new Map();
class TestPool {
  async query(sql,args=[]) {
    const rows=[];
    if(sql.startsWith('INSERT INTO focus_time_users')) {
      const [id,email,password_hash]=args;
      if(users.has(email))throw Object.assign(new Error('duplicate'),{code:'23505'});
      users.set(email,{id,email,password_hash});rows.push({id,email});
    } else if(sql.startsWith('SELECT * FROM focus_time_users')) {
      if(users.has(args[0]))rows.push(users.get(args[0]));
    } else if(sql.startsWith('INSERT INTO focus_time_sessions')) sessions.set(args[0],args[1]);
    else if(sql.startsWith('SELECT u.id,u.email')) {
      const user=[...users.values()].find(u=>u.id===sessions.get(args[0]));if(user)rows.push({id:user.id,email:user.email});
    } else if(sql.startsWith('SELECT document,revision')) {if(spaces.has(args[0]))rows.push(spaces.get(args[0]));}
    else if(sql.startsWith('INSERT INTO focus_time_spaces')) {
      if(!spaces.has(args[0])){spaces.set(args[0],{document:args[1],revision:1});rows.push({revision:1});}
    } else if(sql.startsWith('UPDATE focus_time_spaces')) {
      const s=spaces.get(args[0]);if(s&&s.revision===args[2]){s.document=args[1];s.revision++;rows.push({revision:s.revision});}
    } else if(sql.startsWith('DELETE FROM focus_time_sessions')) sessions.delete(args[0]);
    return {rows};
  }
}
process.env.NODE_ENV='test';process.env.DATABASE_URL='postgres://test.invalid/test';
const original=Module._load;
Module._load=function(name,...args){return name==='pg'?{Pool:TestPool}:original.call(this,name,...args);};
let server;
try {({server}=require('../server.js'));} finally {Module._load=original;delete process.env.DATABASE_URL;}
test('dos dispositivos comparten espacio y las revisiones evitan sobrescrituras',async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const post=(path,data)=>fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  try {
    const registration=await post('register',{email:'persona@example.test',password:'contraseña de prueba'});
    const {user}=await registration.json(),cookie1=registration.headers.get('set-cookie').split(';')[0];
    const login=await post('login',{email:user.email,password:'contraseña de prueba'});
    const cookie2=login.headers.get('set-cookie').split(';')[0];
    const headers=cookie=>({'Content-Type':'application/json',Cookie:cookie,'X-Focus-Account':user.id});
    const put=(cookie,revision,title)=>fetch(base+'/api/space',{method:'PUT',headers:headers(cookie),body:JSON.stringify({revision,document:{version:3,tasks:[{title}]}})});
    assert.equal((await put(cookie1,0,'Desde móvil')).status,200);
    const read=await fetch(base+'/api/space',{headers:headers(cookie2)});
    assert.equal((await read.json()).document.tasks[0].title,'Desde móvil');
    assert.equal((await put(cookie2,1,'Desde web')).status,200);
    assert.equal((await put(cookie1,1,'Edición antigua')).status,409);
    assert.equal((await fetch(base+'/api/space',{headers:{...headers(cookie1),'X-Focus-Account':'otra-cuenta'}})).status,401);
  } finally {await new Promise(resolve=>server.close(resolve));}
});
