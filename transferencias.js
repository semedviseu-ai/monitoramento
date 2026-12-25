/* ═════════════ TRANSFERÊNCIA ENTRE ESCOLAS DA REDE (2.46) ═════════════
   Carregado depois do index.html. Quadro "🔁 Transferências" na aba Matrícula (escola e administrador).
   • Marcar T com destino "Outra escola da rede" (escola escolhida na lista) já libera a transferência; sem internet, vai depois.
   • O destino recebe a ficha, as notas, a frequência, os pareceres e o código do estudante, e escolhe a turma.
   • O destino também pode pedir o estudante; a origem libera ou recusa. */
(function(){
'use strict';
var LK='semed_tr_',QK='semed_trq_',TR={off:false,falha:{},ocup:false,em:{}};
function le(k,d){try{return JSON.parse(localStorage.getItem(k+(ESC&&ESC.codigo))||'null')||d}catch(e){return d}}
function poe(k,v){try{localStorage.setItem(k+ESC.codigo,JSON.stringify(v))}catch(e){}}
function fila(){var q=le(QK,{});q.env=q.env||{};q.conf=q.conf||[];return q}
function lista(){return le(LK,[])}
function pode(){return !TR.off&&podeFichas()&&podeChamar()&&!!ESC}
async function chama(o){var c=ESC.codigo;o.acao='transferencias';o.escola=c;try{var r=await chamar(o);if(r.lista&&ESC&&ESC.codigo===c){poe(LK,r.lista);TR.em[c]=Date.now()}return r}catch(e){if(/ação desconhecida/.test(e.message))TR.off=true;throw e}}
async function atualiza(forcar){if(!pode())return;if(!forcar&&Date.now()-(TR.em[ESC.codigo]||0)<300000)return;try{await chama({});redesenha()}catch(e){}}
function redesenha(){if(!S)return;if(TAB==='matric')quadro();else if(TAB==='inicio')renderInicio()}
function br(d){d=String(d||'');return d?dataBR(d.slice(0,10)):''}

/* ---------- origem: T com destino na rede ---------- */
function destinoDe(a){var m=a.mv||{};if(mvSaida(a)!=='T'||m.dt!=='REDE')return null;if(m.ec)return m.ec;var e=mvEscolas().filter(function(x){return norm(x.n)===norm(m.en||'')})[0];return e?e.c:''}
/* manda para a central o que mudou (depois da sincronização normal, quando não há nada pendente) */
async function envia(){if(TR.ocup||!pode()||!S||nPend())return;TR.ocup=true;var c0=ESC.codigo,n=0;
  try{var q=fila(),mud=false,ids={};
    for(var j=q.conf.length-1;j>=0;j--){var k=q.conf[j];if(!alunoDe(k.m)){q.conf.splice(j,1);poe(QK,q);continue}await chama({op:'confirmar',id:k.id,matricula:k.m});if(!ESC||ESC.codigo!==c0)return;q.conf.splice(j,1);poe(QK,q);mud=true}
    var l=S.alunos.filter(function(a){var d=destinoDe(a);if(d)ids[a.id]=1;return d&&q.env[a.id]!==d&&TR.falha[a.id]!==d&&d!==c0});
    for(var i=0;i<l.length&&n<10;i++,n++){var d=destinoDe(l[i]);try{await chama({op:'liberar',matricula:l[i].id,destino:d});if(!ESC||ESC.codigo!==c0)return;q.env[l[i].id]=d;poe(QK,q);mud=true}catch(e){if(e.rede||e.auth)throw e;TR.falha[l[i].id]=d}}
    var fora=Object.keys(q.env).filter(function(id){return !ids[id]});
    for(i=0;i<fora.length;i++){await chama({op:'cancelar',matricula:fora[i]});if(!ESC||ESC.codigo!==c0)return;delete q.env[fora[i]];poe(QK,q);mud=true}
    if(mud)redesenha()
  }catch(e){}finally{TR.ocup=false}}

/* ---------- quadro na aba Matrícula ---------- */
var sec=$('#p-matric'),card=document.createElement('div');card.className='card';card.id='tr-card';card.style.cssText='margin-top:12px;border-left:5px solid #1d6b3a';
var mc=$('#mc-card');if(mc)sec.insertBefore(card,mc);else sec.appendChild(card);
var ST={PEDIDA:['a','aguardando a escola de origem'],LIBERADA:['a','liberada, falta receber'],RECEBIDA:['g','recebida'],RECUSADA:['r','recusada'],CANCELADA:['','cancelada']};
function linhas(l,fn,col){return '<div class="tw"><table class="t mcard"><thead><tr><th class="l">Estudante</th><th class="l">'+col+'</th><th>Data</th><th class="l">Situação</th><th></th></tr></thead><tbody>'+l.map(function(x){var s=ST[x.st]||['',x.st];
  return '<tr><td class="l"><b>'+esc(x.n)+'</b>'+(x.nasc?'<div class="note">nasc. '+br(x.nasc)+'</div>':'')+'</td><td class="l">'+esc(x.papel==='origem'?x.d:x.o)+'<div class="note">'+esc(x.t||'')+(x.al?' · '+x.al:'')+'</div></td><td class="c">'+br(x.em)+'</td><td class="l"><span class="chip '+s[0]+'">'+s[1]+'</span>'+(x.obs?'<div class="note">'+esc(x.obs)+'</div>':'')+'</td><td style="white-space:nowrap">'+(fn?fn(x):'')+'</td></tr>'}).join('')+'</tbody></table></div>'}
function chegando(){return lista().filter(function(x){return x.papel==='destino'&&x.st==='LIBERADA'&&!fila().conf.some(function(c){return c.id===x.id})})}
function pedidos(){return lista().filter(function(x){return x.papel==='origem'&&x.st==='PEDIDA'})}
function quadro(){card.hidden=!podeFichas();if(card.hidden||!S)return;var l=lista(),ch=chegando(),pe=pedidos(),pend=ch.concat(pe).map(function(x){return x.id}),h=l.filter(function(x){return pend.indexOf(x.id)<0}),
  sem=S.alunos.filter(function(a){return destinoDe(a)===''&&turmaDe(a.turma)&&anoDe(turmaDe(a.turma))>=ANO_LETIVO});
  card.innerHTML='<div class="bar" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">🔁 Transferências entre escolas da rede</h2><span class="sp"></span><button class="btn sm" data-tr="atualizar">↻ Atualizar</button><button class="btn sm pri" data-tr="pedir">+ Pedir estudante de outra escola</button></div>'+
  (TR.off?'<div class="warnbox" style="margin-top:8px">A central ainda não foi atualizada para receber transferências (versão 2.45).</div>':!podeChamar()?'<p class="note">'+(SESS.local?'Modo de teste: as transferências precisam da central.':'Sem internet: mostrando a última consulta. O que você marcar vai quando a internet voltar.')+'</p>':'')+
  '<p class="note" style="margin:6px 0">Para enviar: marque o estudante como <b>T</b> e escolha a escola da rede na lista. A ficha, as notas, a frequência e os pareceres vão junto.</p>'+
  (sem.length?'<div class="warnbox">Transferido(s) para a rede sem a escola escolhida na lista: '+sem.map(function(a){return '<button class="btn sm" data-mv="'+esc(a.id)+'" style="margin:2px">'+esc(a.nome)+'</button>'}).join('')+'</div>':'')+
  (ch.length?'<h3 style="margin:10px 0 4px">📥 Para receber ('+ch.length+')</h3>'+linhas(ch,function(x){return '<button class="btn sm pri" data-tr="receber" data-id="'+x.id+'">Receber</button>'},'Vem de'):'')+
  (pe.length?'<h3 style="margin:10px 0 4px">✋ Outras escolas pediram ('+pe.length+')</h3>'+linhas(pe,function(x){return '<button class="btn sm pri" data-tr="liberar" data-id="'+x.id+'">Liberar</button> <button class="btn sm" data-tr="recusar" data-id="'+x.id+'">Recusar</button>'},'Vai para'):'')+
  (h.length?'<details'+(ch.length+pe.length?'':' open')+'><summary style="margin:10px 0 4px;cursor:pointer"><b>Enviadas, pedidas e concluídas ('+h.length+')</b></summary>'+linhas(h.slice(0,60),function(x){return x.papel==='destino'&&x.st==='PEDIDA'?'<button class="btn sm" data-tr="desistir" data-id="'+x.id+'">Retirar pedido</button>':x.papel==='origem'?'<span class="note">saída</span>':'<span class="note">entrada</span>'},'Outra escola')+'</details>':(ch.length+pe.length?'':'<p class="note">Nenhuma transferência registrada.</p>'))}

/* ---------- janelas ---------- */
function janela(id,html){var d=document.createElement('dialog');d.id=id;d.style.cssText='max-width:560px;width:94vw';d.innerHTML=html;document.body.appendChild(d);d.addEventListener('click',function(ev){if(ev.target.dataset&&ev.target.dataset.fecha)d.close()});return d}
var L0='<label class="note" style="display:block;margin:8px 0 2px">';
var dP=janela('dlg-trp','<h3>Pedir estudante de outra escola</h3><p class="note">A escola de origem recebe o pedido e decide se libera. Escreva o nome como está lá.</p>'+L0+'Escola de origem</label><input id="trp-e" list="trp-l" style="width:100%"><datalist id="trp-l"></datalist>'+L0+'Nome completo do estudante</label><input id="trp-n" style="width:100%">'+L0+'Data de nascimento (se souber)</label><input type="date" id="trp-d"><p class="note" id="trp-m" style="color:#b91c1c"></p><div class="row"><button class="btn" data-fecha="1">Fechar</button><button class="btn pri" id="trp-ok">Enviar pedido</button></div>');
var dR=janela('dlg-trr','<h3>Receber transferência</h3><p id="trr-s" style="margin:0 0 6px"></p>'+L0+'Turma</label><select id="trr-t" style="width:100%"></select><div id="trr-ab">'+L0+'Ano de estudo</label><select id="trr-a"></select></div>'+L0+'Data de entrada</label><input type="date" id="trr-d"><div class="note" id="trr-i" style="margin-top:8px"></div><p class="note" id="trr-m" style="color:#b91c1c"></p><div class="row"><button class="btn" data-fecha="1">Fechar</button><button class="btn pri" id="trr-ok">Receber o estudante</button></div>');
var dL=janela('dlg-trl','<h3>Liberar transferência</h3><p id="trl-s" style="margin:0 0 6px"></p><div id="trl-b">'+L0+'Bimestre em que saiu</label><select id="trl-bi"><option value="0">1º bimestre</option><option value="1">2º bimestre</option><option value="2">3º bimestre</option><option value="3">4º bimestre</option></select>'+L0+'Data da saída</label><input type="date" id="trl-d"></div><p class="note" id="trl-i"></p><p class="note" id="trl-m" style="color:#b91c1c"></p><div class="row"><button class="btn" data-fecha="1">Fechar</button><button class="btn pri" id="trl-ok">Liberar</button></div>');
var ATUAL=null;
function item(id){return lista().filter(function(x){return x.id===id})[0]}
function ocupado(b,on,t){b.disabled=on;if(on){b.dataset.t=b.textContent;b.textContent=t}else b.textContent=b.dataset.t||b.textContent}

card.addEventListener('click',async function(ev){var b=ev.target.closest('[data-tr]');if(!b)return;var op=b.dataset.tr,x=item(b.dataset.id);
  if(!pode()){toast(TR.off?'A central ainda não foi atualizada.':SESS.local?'Não funciona no modo de teste.':'Precisa de internet para isso.');return}
  if(op==='atualizar'){ocupado(b,true,'Buscando…');await envia();await atualiza(true);quadro();return}
  if(op==='pedir'){$('#trp-e').value=$('#trp-n').value=$('#trp-d').value=$('#trp-m').textContent='';dP.showModal();var es=await mvCarregaEscolas();$('#trp-l').innerHTML=es.filter(function(e){return e.c!==ESC.codigo}).map(function(e){return '<option value="'+esc(e.n)+'">'}).join('');return}
  if(!x)return;ATUAL=x;
  if(op==='receber'){abreReceber(x);return}
  if(op==='liberar'){var a=alunoDe(x.mo),at=a&&turmaDe(a.turma)&&anoDe(turmaDe(a.turma))>=ANO_LETIVO;$('#trl-s').innerHTML='<b>'+esc(x.n)+'</b> ('+esc(x.t)+' · '+x.al+') vai para <b>'+esc(x.d)+'</b>.';$('#trl-b').hidden=!at;$('#trl-m').textContent='';
    if(at){var u=0;for(var i=0;i<4;i++)if((a.p&&a.p[i]!=null)||(a.pc&&a.pc[i]||[]).some(function(v){return v!=null}))u=i;$('#trl-bi').value=String(u);$('#trl-d').value=hojeISO()}
    $('#trl-i').textContent=at?'O estudante fica como transferido (T) nesta escola. O registro daqui não é apagado.':'A matrícula é de um ano letivo encerrado: nada muda nesta escola.';dL.showModal();return}
  if(op==='recusar'){var m=prompt('Recusar o pedido de '+x.n+'?\n\nEscreva o motivo (a outra escola vai ler):','');if(m==null)return;try{await chama({op:'recusar',id:x.id,obs:m});toast('Pedido recusado.')}catch(e){aviso(e.message)}quadro();return}
  if(op==='desistir'){if(!confirm('Retirar o pedido de '+x.n+'?'))return;try{await chama({op:'desistir',id:x.id})}catch(e){aviso(e.message)}quadro()}});

$('#trp-ok').onclick=async function(){var b=this,m=$('#trp-m'),e=mvEscolas().filter(function(x){return norm(x.n)===norm($('#trp-e').value)})[0];m.textContent='';if(!e){m.textContent='Escolha a escola pela lista.';return}
  ocupado(b,true,'Enviando…');try{await chama({op:'pedir',origem:e.c,nome:$('#trp-n').value,nasc:$('#trp-d').value});dP.close();toast('Pedido enviado para '+e.n+'.');quadro()}catch(er){m.textContent=er.message}finally{ocupado(b,false)}};

$('#trl-ok').onclick=async function(){var b=this,x=ATUAL,a=alunoDe(x.mo);$('#trl-m').textContent='';ocupado(b,true,'Liberando…');
  try{await chama({op:'liberar',matricula:x.mo,destino:x.dc});
    if(a&&!$('#trl-b').hidden){var i=+$('#trl-bi').value;for(var j=i;j<4;j++)a.sit[j]=j===i?'T':'';a.mv=Object.assign({},a.mv,{dt:'REDE',en:x.d,ec:x.dc,d:$('#trl-d').value||hojeISO()});datada(a);toca(a);var q=fila();q.env[a.id]=x.dc;poe(QK,q);salvar()}
    dL.close();toast('Transferência liberada para '+x.d+'.');redesenha();if(TAB==='matric')renderMatric()}catch(e){$('#trl-m').textContent=e.message}finally{ocupado(b,false)}};

/* ---------- destino: receber ---------- */
var PAC=null;
function etapaNum(n){n=+n;return n<0?'inf':n<=3?'ci':n<=5?'45':n<=9?'69':n<=12?'e1':'e3'}
function anoOrig(P){return P.aluno.ano?+P.aluno.ano:P.turma.anos.length===1?+P.turma.anos[0]:null}
async function abreReceber(x){PAC=null;$('#trr-s').innerHTML='<b>'+esc(x.n)+'</b> — vem de '+esc(x.o)+' ('+esc(x.t)+' · '+x.al+')';$('#trr-m').textContent='';$('#trr-i').textContent='Buscando os dados…';$('#trr-ok').disabled=true;$('#trr-d').value=hojeISO();
  var ts=[];matAnos().filter(function(a){return a>=x.al}).forEach(function(a){turmasAno(a).forEach(function(t){ts.push(t)})});
  $('#trr-t').innerHTML='<option value="">— escolha a turma —</option>'+ts.map(function(t){return '<option value="'+esc(t.id)+'">'+anoDe(t)+' · '+esc(t.nome)+(t.turno?' · '+esc(t.turno):'')+'</option>'}).join('');anosTurma();dR.showModal();
  try{var P=await chama({op:'pacote',id:x.id});if(ATUAL!==x)return;PAC=P;$('#trr-ok').disabled=false;
    var n=anoOrig(P),c=ts.filter(function(t){return anoDe(t)===P.turma.al&&n!=null&&t.anos.indexOf(n)>=0});if(c.length===1)$('#trr-t').value=c[0].id;anosTurma()}catch(e){$('#trr-i').textContent='';$('#trr-m').textContent=e.message}}
function anosTurma(){var t=turmaDe($('#trr-t').value);$('#trr-ab').hidden=!t||t.anos.length<2;var n=PAC&&anoOrig(PAC);$('#trr-a').innerHTML=t?t.anos.map(function(a){return '<option value="'+a+'"'+(a===n?' selected':'')+'>'+rotAnoL(a)+'</option>'}).join(''):'';info()}
function info(){if(!PAC)return;var t=turmaDe($('#trr-t').value),n=anoOrig(PAC),i=$('#trr-i');if(!t){i.textContent='Escolha a turma.';return}var na=+$('#trr-a').value||t.anos[0],ja=existente(t),
  tx=leva(t,na)?'Vão junto: ficha, notas, frequência já lançada e pareceres.':anoDe(t)===PAC.turma.al?'Vai junto a ficha. Notas e frequência não vão, porque a etapa é outra.':'Vão junto a ficha e os pareceres do Registro de Síntese. Notas e frequência são de outro ano letivo e ficam na escola de origem.';
  if(n!=null&&anoDe(t)===PAC.turma.al&&na!==n)tx+=' ⚠ Lá ele(a) cursava '+rotAnoL(n)+': confira a turma.';if(ja)tx+=' ⚠ '+ja.nome+' já está em '+(turmaDe(ja.turma)||{}).nome+': o cadastro daqui será completado, sem criar outro.';i.textContent=tx}
$('#trr-t').onchange=anosTurma;$('#trr-a').onchange=info;
function leva(t,na){var n=anoOrig(PAC);return anoDe(t)===PAC.turma.al&&n!=null&&etapaNum(n)===etapaNum(na)}
function existente(t){var k=norm(PAC.aluno.nome),l=S.alunos.filter(function(a){var q=turmaDe(a.turma);return q&&!q.esp&&anoDe(q)===anoDe(t)&&norm(a.nome)===k&&!inativo(a)&&!(a.nasc&&PAC.aluno.nasc&&a.nasc!==PAC.aluno.nasc)});return l.length===1?l[0]:null}
var DC_ANO=/^(pa|(lp|me|oc|ef|mf|sal|stu|sfr)\d|sp|sdt|hobs|hdt|idt|num|turma|turno|anoe|al|idade|escola|idu|[te]_.*)$/,DC_FORA=/^(num|turma|turno|escola|al|idt|hdt|sdt|hobs|idu|[te]_.*)$/;
var CK9=['LP','MT','CN','HI','GE','AR','ER','EA','AM','LI','EF'];
/* junta o que veio da origem. O que a escola já lançou aqui não é trocado. */
function aplica(P,t,na,data){var o=P.aluno,a=existente(t),novo=!a,al=anoDe(t);
  if(novo){a=novoAluno(t.id,o.nome,na);a.ord=proxOrd(t.id);S.alunos.push(a)}
  ['nasc','sexo'].forEach(function(k){if(!a[k]&&o[k])a[k]=o[k]});if(o.ee&&!a.ee)a.ee=JSON.parse(JSON.stringify(o.ee));
  if(leva(t,na)){consertaAluno(o);
    [['p','f',['dei','dej']],['pe','fe',['def','dejf']]].forEach(function(q){for(var i=0;i<4;i++){var p=o[q[0]][i],f=o[q[1]][i];if((p==null&&f==null)||a[q[0]][i]!=null||a[q[1]][i]!=null)continue;a[q[0]][i]=p;a[q[1]][i]=f;
      /* marcador dos diários: o que veio é a base; as aulas dadas aqui somam a ela */
      q[2].forEach(function(mk){a[mk]=a[mk]||{};a[mk]['b'+(i+1)]={p:p,f:f,rp:0,rf:0,bp:p||0,bf:f||0}})}});
    for(var i=0;i<4;i++){if(a.ne[i]==null)a.ne[i]=o.ne[i];for(var c=0;c<NC;c++){var pc=o.pc[i][c],fc=o.fc[i][c];if((pc==null&&fc==null)||a.pc[i][c]!=null||a.fc[i][c]!=null)continue;a.pc[i][c]=pc;a.fc[i][c]=fc;a.d69c=a.d69c||{};a.d69c['b'+(i+1)+'|'+CK9[c]]={p:pc,f:fc,rp:0,rf:0,bp:pc||0,bf:fc||0}}}
    NK.forEach(function(k){for(var c=0;c<NC;c++)if(a.n[k][c]==null&&o.n[k][c]!=null)a.n[k][c]=o.n[k][c]})}
  if(al===ANO_LETIVO&&depoisDoCorte(al,data))a.ent={t:'TR',d:data,o:P.origem,m:'VISEU/PA'};else if(a.ent&&a.ent.t==='TR'&&!a.ent.o)a.ent={t:'MI'};
  if(!a.h26)a.h26='Transferência recebida de '+P.origem+' em '+dataBR(data);a.trd=P.id;toca(a);
  var f=fichaDe(a.id,true),g=P.ficha||{},mesmo=al===P.turma.al;Object.keys(g).forEach(function(k){if(['id','upd','por','dc','dm'].indexOf(k)>=0||(k==='nr'&&!mesmo))return;if(k==='bf'){var o=g.bf||{},n=f.bf=f.bf||{};['resp','tel','pbf'].forEach(function(q){if(o[q]&&!n[q])n[q]=o[q]});return} /* contato da família vai; o registro das conversas fica na escola de origem */
    if(f[k]==null||f[k]==='')f[k]=g[k]});if(!f.dm)f.dm=data;
  f.dc=f.dc||{};Object.keys(g.dc||{}).forEach(function(k){if((mesmo?DC_FORA:DC_ANO).test(k)&&!/^s[ic][1-3]$/.test(k))return;if(!f.dc[k])f.dc[k]=g.dc[k]});tocaF(f);
  if(P.codigo){try{var ck='semed_cad_'+ESC.codigo,C=JSON.parse(localStorage.getItem(ck)||'null')||{codigos:{},resultados:{}};C.codigos[a.id]=P.codigo;localStorage.setItem(ck,JSON.stringify(C))}catch(e){}}
  return {a:a,novo:novo}}
$('#trr-ok').onclick=function(){var t=turmaDe($('#trr-t').value);if(!PAC)return;if(!t){$('#trr-m').textContent='Escolha a turma.';return}var na=t.anos.length>1?+$('#trr-a').value:t.anos[0],r=aplica(PAC,t,na,$('#trr-d').value||hojeISO()),q=fila();
  q.conf.push({id:PAC.id,m:r.a.id});poe(QK,q);salvar();dR.close();MSEL=t.id;PAC=null;renderMatric();toast(r.a.nome+(r.novo?' matriculado(a) em ':' já estava em ')+(turmaDe(r.a.turma)||t).nome+'. Os dados da outra escola vieram junto.',6000);sincronizar(false)};

/* a data da saída vai para o diário da turma: sem ela, o diário considerava a saída desde o começo do bimestre */
function datada(a){var s=mvSaida(a),d=a.mv&&a.mv.d;if(!/^[TDF]$/.test(s)||!isoOk(d)||(a.sm&&a.sm.t===s&&a.sm.d===d))return false;a.sm={t:s,d:d};return true}
$('#mv-ok').addEventListener('click',function(){var id=$('#dlg-mv').dataset.id;setTimeout(function(){var a=alunoDe(id);if(a&&datada(a)){toca(a);salvar()}},0)});

/* ---------- encaixe no app ---------- */
var rm=renderMatric;renderMatric=function(){rm.apply(this,arguments);try{quadro();atualiza()}catch(e){console.error(e)}};
var sc=sincronizar;sincronizar=async function(){var r=await sc.apply(this,arguments);try{await envia()}catch(e){}return r};
var ae=abrirEscola;abrirEscola=function(){var r=ae.apply(this,arguments);setTimeout(function(){if(S&&ESC)atualiza()},4000);return r};
var rh=mvResumoHtml;mvResumoHtml=function(){var h=rh.apply(this,arguments);if(!S||!podeFichas())return h;var c=chegando().length,p=pedidos().length;if(!c&&!p)return h;
  return h+'<div class="card" style="border-left:5px solid #1d6b3a"><b>🔁 Transferências</b> — '+[c?c+' estudante(s) para receber':'',p?p+' pedido(s) de outras escolas para responder':''].filter(Boolean).join(' · ')+'. <button class="btn sm" onclick="irTab(\'matric\');setTimeout(function(){var e=document.getElementById(\'tr-card\');if(e)e.scrollIntoView({behavior:\'smooth\'})},200)">Ver</button></div>'};
if(S&&ESC)setTimeout(function(){atualiza()},4000);
window.TRANSF={envia:envia,atualiza:atualiza,lista:lista,fila:fila};
})();
