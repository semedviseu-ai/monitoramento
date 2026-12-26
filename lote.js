/* ═════════════ IMPORTAR MATRÍCULAS DE VÁRIAS ESCOLAS (2.50) — administrador, aba Escolas e acessos ═════════════
   Usa o que o sistema já tem: a leitura de Excel/Word (mtLerArquivos), o backup do HTML da Matrícula, a janela de
   revisão (mtImportar) e a sincronização normal. O lote só descobre a escola de cada arquivo e faz a fila:
   abre a escola → espera sincronizar → revisão → grava → envia → próxima. Uma escola por vez, nada é apagado. */
(function(){
'use strict';
var IT=[],LEND=false,ROD=false,PARAR=false,FEITO='semed_lote_mat';window.loteRoda=function(){return ROD};var _x;
var bar=$('#es-mig');if(!bar)return;
bar.insertAdjacentHTML('afterend','<button class="btn sm" id="es-lote" title="Escolha de uma vez os arquivos de matrícula de várias escolas (Excel, Word ou backup do HTML)">📥 Importar matrículas de várias escolas</button>');
var d=document.createElement('dialog');d.id='dlg-lote';d.className='wide';d.style.cssText='max-width:min(1080px,96vw)';
d.innerHTML='<h3>📥 Importar matrículas de várias escolas</h3>'+
  '<p class="note" style="margin:0 0 8px">Escolha os arquivos como as escolas mandaram: <b>Excel</b> (.xlsx, .xls, .csv), <b>Word</b> (.docx) ou o <b>backup do HTML da Matrícula</b> (.json). O sistema sugere a escola de cada um pelo nome escrito no arquivo ou pelo nome do arquivo. Confira a coluna <b>Escola no sistema</b> antes de começar.</p>'+
  '<div class="bar" style="gap:8px;flex-wrap:wrap"><button class="btn pri sm" id="lo-arq">+ Escolher arquivos</button><label class="note">Ano letivo <select id="lo-ano"></select></label><label class="note"><input type="checkbox" id="lo-auto"> Importar direto as que não têm dúvida (as outras abrem para revisão)</label><span class="sp"></span><button class="btn sm" id="lo-limpa">Limpar lista</button></div>'+
  '<input type="file" id="lo-f" accept=".xlsx,.xls,.csv,.docx,.json,.txt" multiple hidden><div id="lo-msg" class="note" style="margin:8px 0"></div><div class="tw" id="lo-tab" style="max-height:52vh;overflow:auto"></div>'+
  '<div class="row"><button class="btn" id="lo-x">Fechar</button><button class="btn pri" id="lo-ok" disabled>Começar</button></div>';
document.body.appendChild(d);
function escolas(){return (SESS.escolas||[]).slice().sort(function(a,b){return a.nome.localeCompare(b.nome,'pt-BR')})}
function feitos(){try{return JSON.parse(localStorage.getItem(FEITO)||'{}')}catch(e){return {}}}
/* melhor escola para um nome; só sugere quando há uma claramente melhor */
function acha(n){var r=escolas().map(function(e){return {e:e,s:mtParecido(n,e.nome)}}).sort(function(a,b){return b.s-a.s});if(!r.length||r[0].s<.5)return null;if(r[1]&&r[1].s===r[0].s)return {dup:1};return {c:r[0].e.codigo,s:r[0].s}}
function limpaArq(n){return n.replace(/\.[a-z]+$/i,'').replace(/[_\-.]+/g,' ').replace(/\b(MATR[IÍ]CULAS?|INICIAL|ESTAT[IÍ]STICA|TURMAS?|FICHAS?|LISTA|ALUNOS|ESTUDANTES|BACKUP|SEMED|VISEU|20\d\d|C[OÓ]PIA|FINAL)\b/gi,' ').replace(/\(\d+\)/g,' ').replace(/\s+/g,' ').trim()}
/* separa o arquivo por escola escrita nele e refaz as chaves de professor e multisseriada */
function separa(arq,o){var g={},ord=[];(o.alunos||[]).forEach(function(a){if(!a||!String(a.nome||'').trim())return;var n=String(a.escola||'').trim(),k=norm(n);if(!g[k]){g[k]={arq:arq,no:n,k:k,alunos:[],prof:{},multi:{}};ord.push(k)}g[k].alunos.push(a)});
  ord.forEach(function(k){Object.keys(o.prof||{}).forEach(function(p){var m=p.slice(0,2)==='M|',q=m?p.slice(2):p;if(q.indexOf(k+'|')===0)g[k].prof[(m?'M|':'')+'|'+q.slice(k.length+1)]=o.prof[p]});
    Object.keys(o.multi||{}).forEach(function(p){if(p.indexOf(k+'|')===0)g[k].multi['|'+p.slice(k.length+1)]=o.multi[p]})});
  return ord.map(function(k){var x=g[k],a=x.no&&acha(x.no),b=acha(limpaArq(arq)),t={};x.alunos.forEach(function(y){t[norm(y.ano)+'|'+norm(y.turma)+'|'+norm(y.turno)]=1});x.nt=Object.keys(t).length;x.na=x.alunos.length;
    if(a&&a.c){x.cod=a.c;x.por=a.s===1?'nome igual':'nome parecido'}else if(b&&b.c&&!(a&&a.dup)){x.cod=b.c;x.por='pelo nome do arquivo'}else{x.cod='';x.por=a&&a.dup?'mais de uma escola parecida':'não identificada'}
    x.on=true;x.st='';return x})}
function lerJson(f){return f.text().then(function(t){var o;try{o=JSON.parse(t)}catch(e){throw new Error('arquivo inválido')}
  if(o&&o.cifrado){var s=prompt('O backup "'+f.name+'" é protegido por senha. Digite a senha (ou cancele para pular):');if(!s)throw new Error('protegido por senha');return mtDecifra(o,s).then(function(x){return JSON.parse(x)},function(){throw new Error('senha incorreta ou arquivo danificado')})}return o}).then(function(o){
  if(o&&o.formato==='monit45-backup')throw new Error('é um backup do Monitoramento, não da Matrícula');if(!o||!Array.isArray(o.alunos))throw new Error('não é um backup da Matrícula');return o})}
function lerUm(f){if(/\.(json|txt)$/i.test(f.name))return lerJson(f);if(/\.doc$/i.test(f.name))return Promise.reject(new Error('Word antigo: abra e salve como .docx'));if(!/\.(xlsx|xls|csv|docx)$/i.test(f.name))return Promise.reject(new Error('tipo de arquivo não aceito'));
  return new Promise(function(ok,er){mtLerArquivos([f],function(o){if(o.falhas&&o.falhas.length&&!o.alunos.length)er(new Error(o.falhas[0].replace(f.name+': ','')));else ok(o)},true)})}
async function ler(fs){LEND=true;var er=[],n=0;for(var i=0;i<fs.length;i++){var f=fs[i];$('#lo-msg').textContent='Lendo '+(i+1)+' de '+fs.length+': '+f.name;
    if(IT.some(function(x){return x.arq===f.name&&x.tam===f.size})){er.push(f.name+': já está na lista');continue}
    try{var l=separa(f.name,await lerUm(f));if(!l.length)throw new Error('nenhum estudante encontrado (falta a coluna NOME DO ESTUDANTE ou a tabela com os nomes)');l.forEach(function(x){x.tam=f.size;IT.push(x)});n++}catch(e){er.push(f.name+': '+(e.message||e))}}
  LEND=false;$('#lo-msg').innerHTML=(n?n+' arquivo(s) lido(s). ':'')+(er.length?'<div class="warnbox">Não entraram:<br>'+er.map(esc).join('<br>')+'</div>':'');tab()}
function grupos(){var g={},o=[];IT.forEach(function(x){if(!x.on||!x.cod||x.st==='ok')return;if(!g[x.cod]){g[x.cod]=[];o.push(x.cod)}g[x.cod].push(x)});return o.map(function(c){return {c:c,l:g[c]}})}
function tab(){var F=feitos()[$('#lo-ano').value]||{},E=escolas(),sem=IT.filter(function(x){return x.on&&!x.cod}).length,G=grupos();
  $('#lo-tab').innerHTML=IT.length?'<table class="t"><thead><tr><th></th><th class="l">Arquivo</th><th class="l">Escola escrita no arquivo</th><th>Turmas</th><th>Estudantes</th><th class="l">Escola no sistema</th><th class="l">Situação</th></tr></thead><tbody>'+IT.map(function(x,i){var fe=x.cod&&F[x.cod];
    return '<tr><td class="c"><input type="checkbox" data-lo="'+i+'"'+(x.on?' checked':'')+(ROD||x.st==='ok'?' disabled':'')+' style="min-width:0"></td><td class="l" style="white-space:normal;max-width:220px;overflow-wrap:anywhere">'+esc(x.arq)+'</td><td class="l" style="white-space:normal">'+(esc(x.no)||'<i>sem nome</i>')+'</td><td class="c">'+x.nt+'</td><td class="c">'+x.na+'</td>'+
      '<td class="l"><select data-le="'+i+'"'+(ROD||x.st==='ok'?' disabled':'')+' style="max-width:290px;'+(x.cod?'':'border:2px solid #c62828')+'"><option value="">— escolha a escola —</option>'+E.map(function(e){return '<option value="'+esc(e.codigo)+'"'+(e.codigo===x.cod?' selected':'')+'>'+esc(e.nome)+'</option>'}).join('')+'</select><div class="note"'+(x.por==='nome igual'||x.por==='escolhida por você'?'':' style="color:#b26a00"')+'>'+esc(x.por)+(x.por==='nome igual'||x.por==='escolhida por você'?'':': confira')+'</div></td>'+
      '<td class="l" style="white-space:normal">'+(x.st==='ok'?'<span class="chip g">✔ '+esc(x.tx)+'</span>':x.st==='er'?'<span class="chip r">'+esc(x.tx)+'</span>':x.st?'<span class="chip a">'+esc(x.tx)+'</span>':fe?'<span class="note">já importada em '+fmtNasc(fe)+' por este computador</span>':'')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="note">Nenhum arquivo escolhido.</p>';
  $('#lo-ok').disabled=ROD||LEND||!G.length;$('#lo-ok').textContent=ROD?'Importando…':G.length?'Começar ('+G.length+' escola'+(G.length>1?'s':'')+')':'Começar';$('#lo-x').textContent=ROD?'Parar depois desta escola':'Fechar';['lo-arq','lo-limpa','lo-ano','lo-auto'].forEach(function(k){$('#'+k).disabled=ROD||LEND});
  if(!ROD&&sem)$('#lo-tab').insertAdjacentHTML('beforeend','<p class="note" style="color:#c62828">'+sem+' item(ns) sem escola escolhida não entram.</p>')}
function dorme(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* espera a escola aberta ficar parada e em dia com a central */
async function emDia(cod,max){var t=Date.now(),p=0;while(Date.now()-t<(max||180000)){await dorme(250);if(!ESC||ESC.codigo!==cod)throw new Error('outra escola foi aberta no meio da importação');if(!podeSync())throw new Error('sem conexão com a central: entre de novo');
    if(!S||SY.busy||SY.depois){p=0;continue}if(SY.erro)throw new Error(SY.erro);if(S.sync.ult&&!nPend()&&S.sync.ult>=t-600000&&++p>=3)return;if(p===0||p>8){p=0;sincronizar(false)}}
  throw new Error('a central demorou demais para responder')}
async function uma(q,ano,auto){var e=escolas().filter(function(x){return x.codigo===q.c})[0];if(!e)throw new Error('escola não encontrada');
  SY.erro='';await abrirEscola(e,'matric');await sincronizarJa(e.codigo);await emDia(e.codigo);S.ui.mano=ano;irTab('matric');
  var o={alunos:[],prof:{},multi:{}},K=norm(ESC.nome);q.l.forEach(function(x){x.alunos.forEach(function(a){o.alunos.push(Object.assign({},a,{escola:ESC.nome}))});
    Object.keys(x.prof).forEach(function(p){var k=p.slice(0,2)==='M|'?'M|'+K+p.slice(2):K+p;if(!o.prof[k])o.prof[k]=x.prof[p]});Object.keys(x.multi).forEach(function(p){o.multi[K+p]=x.multi[p]})});
  var r=await new Promise(function(ok,er){try{mtImportar(o,{auto:auto,fim:ok})}catch(x){er(x)}});if(!r)return null;
  SY.erro='';salvarJa();await sincronizarJa(e.codigo);await emDia(e.codigo);return r}
async function sincronizarJa(cod){for(var i=0;i<240&&(SY.busy||!S);i++)await dorme(250);if(S&&ESC&&ESC.codigo===cod){S.sync.fult=0;for(var k=0;k<12;k++){await sincronizar(false);for(i=0;i<240&&SY.busy;i++)await dorme(250);if(!S||!ESC||ESC.codigo!==cod||SY.erro||!nPend())break}}}
async function roda(){var ano=+$('#lo-ano').value,auto=$('#lo-auto').checked,G=grupos(),ok=0,er=0,pu=0,tot=0;ROD=true;PARAR=false;
  for(var i=0;i<G.length;i++){if(PARAR)break;var q=G[i],nome=(escolas().filter(function(x){return x.codigo===q.c})[0]||{}).nome||q.c;$('#lo-msg').innerHTML='<b>'+(i+1)+' de '+G.length+'</b> · '+esc(nome)+'…';q.l.forEach(function(x){x.st='rod';x.tx='abrindo e sincronizando…'});tab();
    try{d.close();faixa(i+1,G.length,nome);var r=await uma(q,ano,auto);
      if(r){ok++;tot+=r.novos;q.l.forEach(function(x){x.st='ok';x.tx=q.l.length>1?'importada com '+q.l.length+' arquivos':r.turmas+' turma(s): '+r.novos+' novo(s), '+r.ja+' já matriculado(s)'+(r.mant?' ('+r.mant+' mantido(s) na turma em que a escola deixou)':'')});var F=feitos();F[ano]=F[ano]||{};F[ano][q.c]=hojeISO();try{localStorage.setItem(FEITO,JSON.stringify(F))}catch(e){}}
      else{pu++;q.l.forEach(function(x){x.st='pu';x.tx='pulada'})}
    }catch(e){er++;q.l.forEach(function(x){x.st='er';x.tx=(e.message||String(e))+(/gravad|pend/.test(e.message)?'':'')})}
    if(er&&!podeSync())break}
  ROD=false;faixa();irTab('escolas');$('#lo-msg').innerHTML='<b>'+(PARAR?'Parado. ':'Terminado. ')+ok+' escola(s) importada(s), '+tot+' estudante(s) novo(s)'+(pu?' · '+pu+' pulada(s)':'')+(er?' · '+er+' com erro':'')+'.</b> Quem ainda falta aparece no Painel da Rede, em "Matrícula e Censo da rede".';tab();if(!d.open)d.showModal()}
function faixa(i,n,nome){var f=$('#lo-faixa');if(!i){if(f)f.remove();return}if(!f){f=document.createElement('div');f.id='lo-faixa';f.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:50;background:#14502b;color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;font-weight:600';document.body.appendChild(f)}
  f.innerHTML='<span style="flex:1">📥 Importando '+i+' de '+n+': '+esc(nome)+'. Não feche esta janela nem troque de escola.</span><button class="btn sm">Parar depois desta</button>';f.querySelector('button').onclick=function(){PARAR=true;this.disabled=true;this.textContent='Vai parar'}}
$('#es-lote').onclick=async function(){if(!ehAdmin())return;if(!SESS.token||SESS.offline){aviso('Precisa de internet e de uma entrada com internet para importar várias escolas.');return}
  if(!(SESS.escolas||[]).length)await renderEscolas(true);var a=$('#lo-ano'),v=a.value||String(ANO_LETIVO+1);a.innerHTML=matAnos().map(function(n){return '<option>'+n+'</option>'}).join('');a.value=v;tab();d.showModal()};
$('#lo-arq').onclick=function(){$('#lo-f').value='';$('#lo-f').click()};$('#lo-f').onchange=function(){var f=[].slice.call(this.files);if(f.length)ler(f)};
$('#lo-limpa').onclick=function(){IT=[];$('#lo-msg').textContent='';tab()};$('#lo-ano').onchange=tab;
$('#lo-x').onclick=function(){if(ROD){PARAR=true;return}d.close()};d.addEventListener('cancel',function(ev){if(ROD)ev.preventDefault()});
$('#lo-tab').addEventListener('change',function(ev){var x=ev.target.dataset;if(x.lo!=null)IT[+x.lo].on=ev.target.checked;else if(x.le!=null){IT[+x.le].cod=ev.target.value;IT[+x.le].por=ev.target.value?'escolhida por você':'não identificada'}else return;tab()});
$('#lo-ok').onclick=function(){var G=grupos();if(!G.length||!confirm('Importar as matrículas de '+$('#lo-ano').value+' de '+G.length+' escola(s)?\n\nNada é apagado: turma e estudante com o mesmo nome são completados, e o que não existe é criado.'))return;roda()};
addEventListener('beforeunload',function(ev){if(ROD){ev.preventDefault();ev.returnValue=''}});
window.LOTE={itens:function(){return IT},acha:acha,limpaArq:limpaArq};
})();
