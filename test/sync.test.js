const test=require('node:test');
const assert=require('node:assert/strict');
const {reconcile,draftPrefix}=require('../public/sync.js');
test('sin cambios pendientes conserva el servidor',()=>{
  assert.equal(reconcile({revision:4,document:{a:1}},null),'remote');
});
test('sube cambios pendientes sobre la misma revisión',()=>{
  assert.equal(reconcile({revision:4,document:{a:1}},{revision:4,document:{a:2}}),'upload');
});
test('detecta ediciones simultáneas',()=>{
  assert.equal(reconcile({revision:5,document:{a:3}},{revision:4,document:{a:2}}),'conflict');
});
test('reconoce una escritura confirmada cuyo recibo se perdió',()=>{
  assert.equal(reconcile({revision:5,document:{a:2}},{revision:4,document:{a:2}}),'equal');
});
test('separa las copias por cuenta',()=>{
  assert.notEqual(draftPrefix('a'),draftPrefix('b'));
  assert.equal(reconcile({revision:0,document:null},{revision:0,document:{a:1}}),'upload');
});
