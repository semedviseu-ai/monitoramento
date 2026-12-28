/* ═════════════ RELATÓRIOS PELO COMPUTADOR E DADOS GUARDADOS (2.55) ═════════════
   1. O relatório (rede, polo, escola, turma) sai dos dados guardados neste navegador, com as MESMAS contas da central.
      A central só é usada para buscar o que mudou, ou se a pessoa pedir.
   2. Cartão "Neste computador" na aba Sincronizar, com o botão de guardar tudo.
   3. Mesma escola aberta em duas janelas do mesmo navegador: a primeira salva e pausa (uma não apaga o que a outra fez).
   4. Troca de usuário: envia as pendências antes de sair e avisa quem entra depois.
   6. Busca ativa montada com os dados guardados (2.70): ver a seção 6.
   5. Menos consultas à central: o Painel da Rede reaproveita a consulta por 10 minutos. */
(function(){
'use strict';
var DEZ=600000;
function num(v){return v===''||v==null||isNaN(+v)?null:+v}
/* usa as funções de cálculo do sistema com os dados de outra escola, sem abri-la (tudo de uma vez, sem espera no meio) */
function com(X,e,faz){var s=S,o=ESC;S=X;ESC=e;try{return faz()}finally{S=s;ESC=o}}
function linhas(X,e){return com(X,e,function(){var ok={};X.turmas.forEach(function(t){if(anoDe(t)===ANO_LETIVO)ok[t.id]=1});
  return X.alunos.filter(function(a){return ok[a.turma]}).map(function(a){var o=planoAluno(a),m=/EJA/i.test(o.ano)&&o.ano.match(/([1-4])/);o.anoNum=m?10+ +m[1]:parseInt(o.ano,10)||0;return o})
    .sort(function(a,b){return (a.turma+a.anoNum+a.nome).localeCompare(b.turma+b.anoNum+b.nome)})})}

/* ---------- mesmas contas de acaoRelatorio (Código.gs) ---------- */
function conta(q){
  var niv=q.nivel,bim=q.bim||0,CK=CKF.slice(0,8).concat(['EF','AM','LI']).filter(function(k,i,l){return l.indexOf(k)===i}),NC={},esc={};
  CKF.forEach(function(k,i){NC[k]=COMPF[i]});
  var R={comp:{},anoComp:{},grp:{},freqAno:{},ne:{},mov:{T:0,D:0,F:0},ativos:0,anos:{},est:[],limAno:{},temInf:false,nInf:0};
  var soma=function(o,k,v,lim){var d=o[k]||(o[k]={s:0,n:0,b:0,a:0});d.s+=v;d.n++;if(v<lim)d.b++;else if(lim===5&&v<=6)d.a++};
  var inf_=function(o){return /^(BER[CÇ]|CRECHE|PR[EÉ]\s|PR[EÉ]-|EDUCA[CÇ][AÃ]O INFANTIL|CBP|CP\s?(IV|V)\b)/i.test(String(o.ano||'').trim())||(!String(o.ano||'').trim()&&/BER[CÇ]|CRECHE|PR[EÉ]\s?I|INFANTIL/i.test(String(o.turma||'')))};
  function escola(e){var c=e.codigo;return esc[c]||(esc[c]={c:c,n:String(e.nome),p:normPolo(e.polo)||'(sem polo)',at:0,nt:{s:0,n:0,b:0,a:0},fr:{s:0,n:0,b:0,a:0},ne:{ok:0,ab:0,x:0}})}
  function soma1(E,L){var e=escola(E);L.forEach(function(o){
    if(niv==='turma'&&String(o.turma)!==String(q.turma))return;
    var si=String(o.situacao||'');if(/^A DEFINIR|^SAÍDA/.test(si))return;
    var mv=/TRANSFER/.test(si)?'T':/DESIST/.test(si)?'D':/FALEC/.test(si)?'F':'';
    if(mv){R.mov[mv]++;if(niv==='turma')R.est.push({n:String(o.nome),ano:String(o.ano||''),si:si,mv:mv});return}
    var ano=String(o.ano||'SEM ANO'),an=parseInt(ano,10),k0=niv==='rede'?e.p:niv==='polo'?e.c:String(o.turma||'(sem turma)');
    R.ativos++;e.at++;R.anos[ano]=(R.anos[ano]||0)+1;
    var g=R.grp[k0]||(R.grp[k0]={l:niv==='rede'?e.p:niv==='polo'?e.n:k0,p:e.p,s:0,n:0,b:0,a:0,at:0,ni:0,esc:{},f:{s:0,n:0,b:0},ne:{ok:0,ab:0,x:0}});
    g.esc[e.c]=1;g.at++;var inf=inf_(o),lim=inf?60:75;if(inf){g.ni++;e.ni=(e.ni||0)+1;R.temInf=true;R.nInf++}R.limAno[ano]=lim;
    var notas={},nb=[],sm=0,nn=0;
    CK.forEach(function(k){var v=bim?num(o['nota_b'+bim+'_'+k]):num(o['mediap_'+k]);if(v==null&&!bim)v=num(o['media_'+k]);if(v==null)return;
      notas[k]=v;sm+=v;nn++;if(v<5)nb.push(k);soma(R.comp,k,v,5);soma(R.anoComp,ano+'|'+k,v,5);
      [g,e.nt].forEach(function(z){z.s+=v;z.n++;if(v<5)z.b++;else if(v<=6)z.a++})});
    var f=bim?num(o['freq_b'+bim]):num(o.freq_geral_pct);
    if(f!=null){soma(R.freqAno,ano,f,lim);g.f.s+=f;g.f.n++;if(f<lim)g.f.b++;e.fr.s+=f;e.fr.n++;if(f<lim)e.fr.b++}
    var nv=null,esp='';
    if(an>=1&&an<=3&&!/EJA|ETAPA/.test(ano)){
      if(bim){nv=num(o['nivel_escrita_b'+bim]);esp=esperado(an,bim-1)}
      else for(var i=4;i>=1;i--)if(num(o['nivel_escrita_b'+i])!=null){nv=num(o['nivel_escrita_b'+i]);esp=esperado(an,i-1);break}
      var w=R.ne[an]||(R.ne[an]={1:0,2:0,3:0,4:0,x:0,ok:0,ab:0});
      if(nv==null){w.x++;g.ne.x++;e.ne.x++}else{w[nv]=(w[nv]||0)+1;var z=esp&&nv<esp?'ab':'ok';w[z]++;g.ne[z]++;e.ne[z]++}}
    var ab=nv!=null&&esp&&nv<esp;
    if(niv==='turma'||(niv==='escola'&&(nb.length||(f!=null&&f<lim)||ab)&&R.est.length<600))R.est.push({n:String(o.nome),t:String(o.turma||''),ano:ano,nt:notas,m:nn?sm/nn:null,nb:nb,f:f,lim:lim,nv:nv,esp:esp,ab:!!ab,si:si})})}
  function fim(){Object.keys(R.grp).forEach(function(k){var g=R.grp[k];g.esc=Object.keys(g.esc).length;g.lim=g.at&&g.ni===g.at?60:75});
    var l=Object.keys(esc).map(function(c){var e=esc[c];e.lim=e.at&&(e.ni||0)===e.at?60:75;return e}),com_=l.filter(function(e){return e.at>0}),e0=l[0];R.limGeral=R.ativos&&R.nInf===R.ativos?60:75;
    return {ok:true,nivel:niv,ano:ANO_LETIVO,bim:bim,gerado:Date.now(),alvo:niv==='rede'?'REDE MUNICIPAL':niv==='polo'?normPolo(q.polo):(e0?e0.n:'')+(niv==='turma'?' · turma '+q.turma:''),turma:q.turma||'',escola:e0?{n:e0.n,p:e0.p}:null,R:R,escolas:com_,semDados:l.length-com_.length,comps:CK,nomesComp:CK.map(function(k){return NC[k]}),espelho:null}}
  return {soma:soma1,fim:fim}}

/* ---------- de onde vêm os dados ---------- */
function minha(){return SESS.perfil==='escola'}
function alvoEsc(q){if(minha())return ESC?[ESC]:[];var l=SESS.escolas||[];if(q.nivel==='escola'||q.nivel==='turma')return l.filter(function(e){return e.codigo===q.escola});
  if(q.nivel==='polo')return l.filter(function(e){return (normPolo(e.polo)||'(sem polo)')===normPolo(q.polo)});return l}
function aberta(e){return S&&ESC&&ESC.codigo===e.codigo}
function faltam(l){var x=idxLer();return l.filter(function(e){return !aberta(e)&&!x[e.codigo]})}
/* data mais antiga entre as escolas do relatório */
function desde(l){var x=idxLer(),m=0;l.forEach(function(e){var t=aberta(e)?S.sync.ult:(x[e.codigo]||[])[2]||0;if(t&&(!m||t<m))m=t});return m}
async function dados(e){return aberta(e)?S:BD.ler(e.codigo)}
async function local(q,prog){var l=alvoEsc(q).slice().sort(function(a,b){return (normPolo(a.polo)+a.nome).localeCompare(normPolo(b.polo)+b.nome)}),C=conta(q),t=desde(l);
  for(var i=0;i<l.length;i++){var X=await dados(l[i]);C.soma(l[i],X&&X.turmas?linhas(X,l[i]):[]);if(prog&&i%8===7){prog(i+1,l.length);await new Promise(function(r){setTimeout(r,0)})}}
  var r=C.fim();r.dadosDe=t;return r}
async function baixa(l,prog){for(var i=0;i<120&&GD.busy;i++)await new Promise(function(r){setTimeout(r,500)});await guardarEscolas(l,prog)}

/* ---------- janela dos relatórios ---------- */
var p=document.createElement('p');p.className='note';p.id='rl-loc';p.style.cssText='margin:10px 0 0;padding:8px 10px;border-radius:8px;background:#eef7ee;color:#14381c';
$('#rl-ok').parentNode.parentNode.insertBefore(p,$('#rl-ok').parentNode);
function pedido(){var q={nivel:$('#dr-niv').value,bim:+$('#dr-bim').value};if(q.nivel==='polo')q.polo=SESS.perfil==='polo'?SESS.polo:$('#dr-polo').value;
  if(q.nivel==='escola'||q.nivel==='turma')q.escola=minha()?ESC&&ESC.codigo:$('#dr-esc').value;if(q.nivel==='turma')q.turma=$('#dr-tur').value;return q}
function info(){var q=pedido(),l=alvoEsc(q);if((q.nivel==='polo'&&!q.polo)||((q.nivel==='escola'||q.nivel==='turma')&&!q.escola)||!l.length){p.innerHTML='💻 O relatório é montado neste computador.';return}
  var f=faltam(l).length,t=desde(l);
  p.innerHTML=f?'💻 '+(l.length===1?'Esta escola ainda não está guardada':'<b>'+f+'</b> de '+l.length+' escolas ainda não estão guardadas')+' neste computador. '+(podeRede()?'Ao gerar, '+(f===1?'ela será baixada':'elas serão baixadas')+' uma vez; depois sai na hora.':'Conecte à internet para baixar.'):
    '💻 Sai deste computador, sem esperar a central. Dados de <b>'+(t?fmtDT(t):'este computador')+'</b>.'+((minha()?podeSync():podeRede())?' <button class="btn sm" id="rl-atu">⟳ Buscar novidades</button>':'')}
p.onclick=async function(ev){if(ev.target.id!=='rl-atu')return;var b=ev.target;b.disabled=true;b.textContent='Buscando…';
  try{if(minha())await sincronizar(false);else{var l=alvoEsc(pedido());if(l.some(aberta))await sincronizar(false);await baixa(l,function(a,t){b.textContent=a+' de '+t+'…'})}}catch(e){aviso('Não foi possível buscar: '+(e.message||e))}info()};
/* lista de turmas também sai do computador */
relTurmas=async function(){var sel=$('#dr-tur'),c=minha()?ESC&&ESC.codigo:$('#dr-esc').value;if(!c){sel.innerHTML='<option value="">— escolha antes a escola —</option>';return}
  var e=alvoEsc({nivel:'escola',escola:c})[0],poe=function(X){var m={};linhas(X,e).forEach(function(o){if(o.turma)m[o.turma]=(m[o.turma]||0)+1});var k=Object.keys(m).sort(function(a,b){return a.localeCompare(b,'pt-BR')});
    sel.innerHTML=k.length?k.map(function(t){return '<option value="'+esc(t)+'">'+esc(t)+' ('+m[t]+')</option>'}).join(''):'<option value="">nenhuma turma encontrada</option>'};
  try{if(faltam([e]).length){if(!podeRede()){sel.innerHTML='<option value="">escola não guardada e sem internet</option>';return}sel.innerHTML='<option value="">baixando a escola…</option>';await baixa([e])}
    var X=await dados(e);if((minha()?c:$('#dr-esc').value)===c&&X)poe(X)}catch(x){sel.innerHTML='<option value="">erro: '+esc(x.message)+'</option>'}info()};
var om=relMostra;relMostra=function(){om.apply(this,arguments);info()};
$('#dr-niv').onchange=function(){relMostra()};$('#dr-polo').onchange=function(){relMostra()};$('#dr-esc').onchange=function(){if($('#dr-niv').value==='turma')relTurmas();info()};
$('#rl-ok').onclick=async function(){var q=pedido();
  if(q.nivel==='polo'&&!q.polo)return toast('Escolha o polo.');if((q.nivel==='escola'||q.nivel==='turma')&&!q.escola)return toast('Escolha a escola.');if(q.nivel==='turma'&&!q.turma)return toast('Escolha a turma.');
  var l=alvoEsc(q),f=faltam(l);if(f.length&&!podeRede())return aviso((f.length===1?'A escola ainda não está guardada':f.length+' escolas ainda não estão guardadas')+' neste computador. Conecte à internet e gere de novo.');
  $('#dlg-rel').close();var w=window.open('','_blank');if(!w){toast('O navegador bloqueou a janela do relatório. Permita pop-ups para este arquivo e tente de novo.');return}
  var st=function(t){try{w.document.body.innerHTML='<p style="font:18px Arial,sans-serif;padding:48px;color:#1F6B3A">'+t+'</p>'}catch(e){}};
  w.document.write('<body></body>');st('Montando o relatório ('+esc(REL_PER[q.bim])+')…');
  try{if(f.length)await baixa(f,function(a,t){st('Guardando as escolas neste computador: '+a+' de '+t+'…')});
    var ainda=faltam(l);if(ainda.length)throw new Error(ainda.length+' escola(s) não puderam ser baixadas. Tente de novo.');
    var r=await local(q,function(a,t){st('Montando o relatório: '+a+' de '+t+' escolas…')});w.document.open();w.document.write(htmlRelatorio(r));w.document.close()}
  catch(x){st('<span style="color:#B42318">Não foi possível gerar o relatório: '+esc(x.message)+'</span>')}gdInfo()};
/* a escola também tem o botão (na aba Resultados) */
var br=document.createElement('button');br.className='btn';br.id='re-rel';br.textContent='📊 Relatório com gráficos';br.onclick=function(){if(!S)return;relAbrir('escola');if(!minha()&&ESC){$('#dr-esc').value=ESC.codigo;info()}};
$('#re-print').parentNode.insertBefore(br,$('#re-print'));

/* ---------- menos consultas à central ---------- */
var AUTO=false,RDT=0,oc=carregaRede,orr=renderRede;
carregaRede=async function(){if(AUTO&&RD&&Date.now()-RDT<DEZ){desenhaRede();return}var a=RD;await oc();if(RD&&RD!==a)RDT=Date.now()};
renderRede=function(){AUTO=true;try{return orr.apply(this,arguments)}finally{AUTO=false}};
setInterval(function(){if(!document.hidden&&podeRede()&&!GD.busy)gdFundo()},30*60000);

/* ---------- cartão "Neste computador" ---------- */
var c=document.createElement('div');c.className='card';c.id='pc-card';c.innerHTML='<h2>💾 Neste computador</h2><div class="note" id="pc-st"></div><div class="bar" style="margin-top:10px"><button class="btn pri" id="pc-ok">💾 Guardar tudo neste computador</button></div><p class="note" style="margin-bottom:0">O sistema já guarda sozinho cada alteração. O botão grava na hora, troca as novidades com a central e pede ao navegador para não apagar estes dados quando faltar espaço.<br><b>Mais de uma pessoa neste computador:</b> cada uma entra com o próprio usuário e clica em <b>Sair</b> no fim do turno. No mesmo navegador, os dados da escola são os mesmos para todos, mesmo sem internet. Não limpe os "dados de navegação" com alterações pendentes.</p>';
$('#p-sync').insertBefore(c,$('#p-sync').children[1]||null);
var FIXO=null;try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(function(v){FIXO=v})}catch(e){}
function pcTela(){var el=$('#pc-st');if(!el||!S||!ESC)return;var x=(idxLer()[ESC.codigo]||[])[2],off=lerOff(),us=Object.keys(off).filter(function(k){var s=(off[k]||{}).sess||{};return s.perfil==='escola'&&s.escola&&s.escola.codigo===ESC.codigo}).map(function(k){return (off[k].sess.pessoa||'acesso principal')+' ('+k+')'});
  el.innerHTML='<b>'+esc(ESC.nome)+'</b>: '+S.turmas.length+' turma(s) e '+S.alunos.length+' estudante(s) guardados'+(x?' · última gravação '+fmtDT(x):'')+(FIXO?' · 🔒 protegidos contra limpeza automática':'')+(us.length?'<br>Já podem entrar aqui sem internet: '+esc(us.join(', '))+'.':'')}
var ors=renderSync;renderSync=function(){ors.apply(this,arguments);pcTela()};
$('#pc-ok').onclick=async function(){if(!S||!ESC)return;var b=this,cod=ESC.codigo;b.disabled=true;b.textContent='Guardando…';
  try{var ok=await BD.gravar(cod,S);if(!ok)throw new Error('o espaço do navegador está cheio');
    try{if(navigator.storage&&navigator.storage.persist)FIXO=await navigator.storage.persist()}catch(e){}
    var rede=podeSync();if(rede){await sincronizar(false);if(window.DOCS_CICLO&&DOCS_CICLO.cadBusca)await DOCS_CICLO.cadBusca()}
    if(S&&ESC&&ESC.codigo===cod)await BD.gravar(cod,S);toast('💾 Guardado neste computador'+(!rede?'. Sem internet: as novidades vão depois.':SY.erro?', mas a central não respondeu: '+SY.erro:' e atualizado com a central.'),5000)}
  catch(e){aviso('Não foi possível guardar: '+(e.message||e))}finally{b.disabled=false;b.textContent='💾 Guardar tudo neste computador';if(S)renderSync()}};

/* ---------- troca de usuário no mesmo computador ---------- */
var KP='semed_pend_de',osr=sair,SAINDO=false;
function espera(ms){return new Promise(function(r){setTimeout(r,ms)})}
sair=async function(){if(SAINDO)return;if(S&&ESC&&nPend()&&podeSync()){SAINDO=true;toast('Enviando as últimas alterações antes de sair…',4000);try{salvarJa();for(var i=0;i<60&&SY.busy;i++)await espera(250);if(S)await Promise.race([sincronizar(false),espera(15000)])}catch(e){}SAINDO=false}
  var g=S&&ESC&&!SESS.local?{c:ESC.codigo,q:quem(),l:SESS.login,n:nPend()}:null;osr();
  if(!SESS&&g)try{if(g.n)localStorage.setItem(KP,JSON.stringify(g));else{var v=lerJSON(KP,null);if(v&&v.c===g.c)localStorage.removeItem(KP)}}catch(e){}};
$('#ch-sair').onclick=function(){sair()};
function herdou(){var g=lerJSON(KP,null);if(!g||!S||!ESC||g.c!==ESC.codigo||!SESS)return;try{localStorage.removeItem(KP)}catch(e){}var n=nPend();if(!n||g.l===SESS.login)return;
  if(podeSync())toast('Enviando '+n+' alteração(ões) que '+g.q+' deixou neste computador…',7000);
  else setTimeout(function(){aviso('Este computador tem '+n+' alteração(ões) de '+g.q+' que ainda não foram para a central.\n\nNada se perdeu: elas já aparecem para você e serão enviadas quando você entrar com internet, registradas com o seu usuário.')},900)}

/* ---------- mesma escola em duas janelas do mesmo navegador ---------- */
var BC=null,EU=Math.random().toString(36).slice(2),ESP={},BAR={};try{BC=new BroadcastChannel('semed_monitoramento')}catch(e){}
function cobre(t,bt){if(document.querySelector('#jn-cob'))return;document.querySelectorAll('dialog[open]').forEach(function(d){d.close()});var d=document.createElement('div');d.id='jn-cob';d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(20,56,28,.88);display:flex;align-items:center;justify-content:center;padding:20px';
  d.innerHTML='<div style="background:#fff;border-radius:14px;padding:26px;max-width:460px;text-align:center"><h2 style="margin:0 0 8px">'+t[0]+'</h2><p style="margin:0 0 16px">'+t[1]+'</p><button class="btn pri" id="jn-ok">'+bt+'</button></div>';document.body.appendChild(d);d.querySelector('#jn-ok').onclick=function(){location.reload()}}
function ocupada(){return !!((window.loteRoda&&loteRoda())||(typeof MIG_RODA!=='undefined'&&MIG_RODA))}
if(BC)BC.onmessage=async function(ev){var m=ev.data||{};if(m.de===EU)return;
  if(m.t==='pede'){if(!S||!ESC||!SESS||ESC.codigo!==m.c||ehTec())return;
    if(ocupada()){BC.postMessage({t:'ocupada',c:m.c,para:m.de,de:EU});return}
    BC.postMessage({t:'tenho',c:m.c,para:m.de,de:EU});try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
    var X=S;clearTimeout(saveT);try{await BD.gravar(m.c,X)}catch(e){}delete BD.mem[m.c];S=null;
    BC.postMessage({t:'pronto',c:m.c,para:m.de,de:EU});cobre(['Sistema aberto em outra janela','Esta escola foi aberta em outra janela ou aba. O que você fez aqui já foi salvo.<br>Para não haver confusão, só uma janela fica ativa por vez.'],'Continuar nesta janela')}
  else if(m.para===EU&&ESP[m.c])ESP[m.c](m.t)};
function pede(cod){return new Promise(function(fim){var tm=setTimeout(function(){f('')},300),f=function(x){clearTimeout(tm);delete ESP[cod];fim(x)};
  ESP[cod]=function(t){if(t==='tenho'){clearTimeout(tm);tm=setTimeout(function(){f('')},8000)}else f(t)};BC.postMessage({t:'pede',c:cod,de:EU})})}
var ol=BD.ler;BD.ler=function(cod){var w=BAR[cod];if(!w)return ol.call(BD,cod);delete BAR[cod];return w.then(function(t){if(t)delete BD.mem[cod];return ol.call(BD,cod)})};
var oa=abrirEscola;abrirEscola=function(e){var w=null,mesma=S&&ESC&&ESC.codigo===e.codigo;if(BC&&!mesma&&!ehTec())w=BAR[e.codigo]=pede(e.codigo);
  return Promise.resolve(oa.apply(this,arguments)).then(function(r){if(w)w.then(function(t){if(t==='ocupada'){S=null;cobre(['Importação em andamento','Outra janela está importando dados para esta escola. Espere terminar para abrir aqui.'],'Tentar de novo')}});herdou();return r})};
/* a página pode ter começado a abrir a escola antes deste arquivo: abre de novo, já combinando com as outras janelas */
if(BC&&SESS&&ESC&&!ehTec()){S=null;abrirEscola(ESC)}else setTimeout(herdou,1500);
/* ---------- 6. busca ativa (transferidos e desistentes) pelos dados guardados neste computador (2.70) ----------
   A consulta na central lê a rede inteira e pode passar do limite de espera. Aqui a lista sai do que já está guardado;
   a central só entra se a pessoa pedir ou se ainda não houver nenhuma escola guardada. */
(function(){
var go=$('#mv-go'),res=$('#mv-res');if(!go||!res)return;
var ft=document.createElement('div');ft.id='mv-fonte';ft.className='note';ft.style.cssText='margin:4px 0 6px';res.parentNode.insertBefore(ft,res);
var OC=false,NM={T:1,D:1,F:1};
function bimSaida(a){var s=mvSaida(a),b=0;for(var i=3;i>=0;i--){var v=String(a.sit[i]||'').toUpperCase();if(!v)continue;if(v===s)b=i+1;else break}return b||''}
async function monta(ano,l,prog){
  var itens=[],ativos={},anos={};anos[ANO_LETIVO]=1;
  for(var i=0;i<l.length;i++){var e=l[i],X=await dados(e);
    if(X&&X.turmas)com(X,e,function(){var tm={},po=normPolo(e.polo)||'(sem polo)';X.turmas.forEach(function(t){tm[t.id]=t;anos[anoDe(t)]=1});
      X.alunos.forEach(function(a){var t=tm[a.turma];if(!t)return;var al=anoDe(t);if(al!==ano&&al!==ano+1)return;var s=mvSaida(a);
        if(!NM[s]){var k=norm(a.nome);if(k)(ativos[k]=ativos[k]||[]).push({c:e.codigo,e:e.nome,t:t.nome,al:al,na:a.nasc||''});return}
        if(al!==ano)return;var o=planoAluno(a);
        itens.push({p:po,c:e.codigo,e:e.nome,t:t.nome,a:o.ano||'',tn:o.turno||t.turno||'',n:a.nome,na:o.nasc||'',s:s,d:(a.mv&&a.mv.d)||(a.sm&&a.sm.d)||'',b:bimSaida(a),
          dt:o.mov_destino||'',de:o.mov_escola||'',dm:o.mov_municipio||'',mo:o.mov_motivo||'',bu:o.mov_busca||'',ct:o.mov_contato||'',ob:o.mov_obs||''})})});
    if(i%8===7){if(prog)prog(i+1,l.length);await new Promise(function(r){setTimeout(r,0)})}}
  /* mesmo nome em turma ativa de OUTRA escola; se as duas fichas têm nascimento, ele precisa ser igual */
  itens.forEach(function(x){x.r=(ativos[norm(x.n)]||[]).filter(function(z){return z.c!==x.c&&!(x.na&&z.na&&x.na!==z.na)}).map(function(z){return {e:z.e,t:z.t,al:z.al,n:!!(x.na&&z.na)}})});
  itens.sort(function(a,b){return (a.p+a.e+a.t+a.n).localeCompare(b.p+b.e+b.t+b.n,'pt-BR')});
  return {ok:true,ano:ano,anos:Object.keys(anos).map(Number).sort(),itens:itens,pc:1}}
function lista(){return (SESS&&SESS.escolas)||[]}
function fonte(){var l=lista(),f=faltam(l),tem=l.filter(function(e){return f.indexOf(e)<0}),t=tem.length?desde(tem):0;
  if(!MV){ft.innerHTML='';return}
  if(!MV.pc){ft.innerHTML='☁ Lista consultada na central.';return}
  ft.innerHTML='💻 Lista montada neste computador, com dados de <b>'+(t?fmtDT(t):'—')+'</b> · '+tem.length+' de '+l.length+' escolas'+(f.length?' <span class="chip a">faltam '+f.length+' escola(s) nesta lista</span>':'')+
    (podeRede()?' <button class="btn sm" data-mvb="atu">'+(f.length?'⬇ Baixar as que faltam e atualizar':'⟳ Buscar novidades')+'</button>'+(f.length?' <button class="btn sm" data-mvb="cen">☁ Consultar na central (pode demorar)</button>':''):'')}
function guarda(){try{localStorage.setItem('semed_mv_rede',JSON.stringify(MV))}catch(e){}mvDesenha();fonte()}
function erro(m){res.innerHTML='<span style="color:var(--perigo)">'+esc(m)+'</span>'}
async function ocupado(faz){if(OC)return;OC=true;go.disabled=true;var bs=ft.querySelectorAll('button');[].forEach.call(bs,function(b){b.disabled=true});
  try{await faz()}catch(e){erro(e.message||String(e))}finally{OC=false;go.disabled=false;[].forEach.call(ft.querySelectorAll('button'),function(b){b.disabled=false})}}
function anoSel(){return +$('#mv-ano').value||ANO_LETIVO}
async function doPc(){var l=lista(),f=faltam(l),tem=l.filter(function(e){return f.indexOf(e)<0});
  res.textContent='Montando a lista neste computador…';MV=await monta(anoSel(),tem,function(a,t){res.textContent='Montando a lista neste computador: '+a+' de '+t+' escolas…'});guarda()}
async function daCentral(){if(!podeChamar()){erro('Sem conexão com a central.');return}
  var t0=Date.now(),tic=function(){res.textContent='Consultando a central, que confere a rede inteira… '+Math.round((Date.now()-t0)/1000)+' s (pode levar até 2 minutos; não precisa clicar de novo)'},tm=setInterval(tic,1000);tic();
  try{var r=await chamar({acao:'movimentacao',ano:anoSel()});clearInterval(tm);MV=r;guarda()}finally{clearInterval(tm)}}
async function consulta(){var l=lista();if(!l.length){erro('Nenhuma escola neste acesso.');return}
  if(faltam(l).length===l.length)await daCentral();else await doPc()}
go.onclick=function(){ocupado(consulta)};$('#mv-ano').onchange=function(){ocupado(consulta)};
ft.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-mvb]');if(!b)return;
  if(b.dataset.mvb==='cen')ocupado(daCentral);
  else ocupado(async function(){await baixa(lista(),function(a,t){res.textContent='Buscando novidades na central: '+a+' de '+t+' escolas…'});await doPc()})};
fonte();
window.MVPC={monta:monta,consulta:consulta};
})();
window.RELPC={local:local,pcTela:pcTela};
})();
