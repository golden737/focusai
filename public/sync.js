// Decisiones de sincronización compartidas con las pruebas.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.FocusSync=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  function reconcile(remote,draft) {
    if(!draft) return 'remote';
    if(remote.document&&JSON.stringify(remote.document)===JSON.stringify(draft.document)) return 'equal';
    return Number(remote.revision)===Number(draft.revision)?'upload':'conflict';
  }
  function draftPrefix(userId) {return 'focus-ai-draft-v1:'+userId+':';}
  return {reconcile,draftPrefix};
});
