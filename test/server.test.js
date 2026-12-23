const test=require('node:test');
const assert=require('node:assert/strict');
delete process.env.DATABASE_URL;
delete process.env.GROQ_API_KEY;
process.env.NODE_ENV='test';
const {server,passwordHash,verifyPassword}=require('../server.js');
test('contraseñas con sal y verificación',async()=>{
  const hash=await passwordHash('una contraseña larga');
  assert.equal(await verifyPassword('una contraseña larga',hash),true);
  assert.equal(await verifyPassword('otra contraseña',hash),false);
});
test('servidor estático y límites de API',async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    const home=await fetch(base);
    assert.equal(home.status,200);
    assert.match(await home.text(),/Focus AI/);
    assert.match(home.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    const status=await (await fetch(base+'/api/status')).json();
    assert.equal(status.cloud,false);assert.equal(status.user,null);
    assert.equal((await fetch(base+'/api/space')).status,401);
    assert.equal((await fetch(base+'/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,401);
    assert.equal((await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.org'},body:'{}'})).status,403);
    assert.equal((await fetch(base+'/api/login',{method:'POST',body:'x'})).status,415);
    assert.equal((await fetch(base+'/missing.js')).status,404);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
