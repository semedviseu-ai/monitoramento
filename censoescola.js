/* ═════════════ SETOR DE CENSO DENTRO DA ESCOLA (2.86) ═════════════
   1) O Censo abre qualquer escola SÓ PARA VER: matrícula e estatística, iniciais e finais, resultado e mapas, notas e frequência.
   2) Para alterar, a escola gera um código (vale só no dia). Com ele, o Censo trabalha naquela escola com a sessão que a
      central devolve (perfil da escola + nome da pessoa, como a equipe da secretaria). Precisa do Liberacao.gs na central.
   Não desfazer: sem código o Censo não grava nada; quem libera é só o acesso principal da escola. */
(function(){
'use strict';
var KV='semed_censo_volta',ABA='mi',TU='';
function censo(){return !!(SESS&&SESS.perfil==='censo')}
function lib(){return !!(SESS&&SESS.lib)}
function velha(e){return /desconhecida|sem permissão para a escola/.test(e.message||'')?'A central ainda não foi atualizada para esta função (Liberacao.gs).':e.message.charAt(0).toUpperCase()+e.message.slice(1)}
function hora(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function msg(id,t,ok){var e=$(id);e.textContent=t||'';e.hidden=!t;e.style.color=ok?'var(--verde2)':'#B42318'}

/* ---------- consulta: o Censo não grava nem envia nada ---------- */
var et=ehTec;ehTec=function(){return et()||censo()};
var ap=avisoPassado;avisoPassado=function(){return censo()?'<div class="warnbox" style="background:#eef7ff;border-color:#9cc3e6;color:#123"><b>Só consulta.</b> Para alterar, use "Alterar com o código da escola", na aba Prestação de contas.</div>':ap.apply(this,arguments)};
var pe=pendentes;pendentes=function(){return censo()?{t:[],a:[],x:[]}:pe.apply(this,arguments)};
var ma=matAno;matAno=function(){if(censo()&&S){var v=+S.ui.mano;return v&&(anosDados().indexOf(v)>=0||v===ANO_LETIVO)?v:ANO_LETIVO}return ma()};
var mm=window.matMotorSalvar;window.matMotorSalvar=function(){if(!censo())mm.apply(this,arguments)};

/* na consulta do Censo, a Estatística Inicial conta só quem estava na data de corte: bate com a matrícula inicial */
var md=matDados;matDados=function(a){var d=md.apply(this,arguments);if(censo()){var cor=corteDe(a);d.alunos=d.alunos.filter(function(x){var y=alunoDe(x.id);return !(y&&((y.ent&&y.ent.t==='TR')||saiuAntesCorte(y,cor)))})}return d};

/* ---------- a aba ---------- */
var tb=document.createElement('button');tb.className='tab';tb.dataset.tab='conta';tb.id='tab-conta';tb.textContent='Prestação de contas';tb.hidden=true;$('#tab-rede').insertAdjacentElement('afterend',tb);
var P=document.createElement('section');P.className='panel';P.id='p-conta';$('#p-rede').insertAdjacentElement('afterend',P);
tb.onclick=function(){irTab('conta')};
var st=document.createElement('style');st.textContent='#mr-body [data-ce]{cursor:pointer;color:var(--verde2);text-decoration:underline}#mr-body [data-ce]:focus-visible{outline:2px solid var(--verde2)}'+
  '#p-conta .ab{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}#p-conta tr[data-tu]{cursor:pointer}#p-conta tr.sel td{background:#eef6f0}'+
  '#lib-faixa{position:sticky;top:0;z-index:60;background:#F2C200;color:#0C2416;padding:8px 18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:14px}#lib-faixa span{flex:1;min-width:220px}'+
  '#lb-cod{font:800 40px/1.2 ui-monospace,Consolas,monospace;letter-spacing:8px;text-align:center;margin:10px 0}@media print{#lib-faixa{display:none!important}}';document.head.appendChild(st);
function abas(){if(!censo()){tb.hidden=true;return}[].forEach.call(document.querySelectorAll('.tabs .tab'),function(b){b.hidden=!(b.dataset.tab==='rede'||b.dataset.tab==='cal'||(ESC&&['conta','lanc','result'].indexOf(b.dataset.tab)>=0))})}
var pc=perfilCenso;perfilCenso=function(){pc.apply(this,arguments);abas()};
var ir=irTab;irTab=function(t){if(censo()&&['rede','cal','conta','lanc','result'].indexOf(t)<0)t=ESC?'conta':'rede';if(t==='conta'&&(!censo()||!S))t=censo()?'rede':'inicio';ir.call(this,t);if(censo()){abas();if(t==='conta')tela()}};

/* ---------- abrir a escola a partir do Censo da rede ---------- */
var ne=mrNomeEsc;mrNomeEsc=function(e){return censo()&&e.c?'<span data-ce="'+esc(e.c)+'" tabindex="0" role="button" title="Abrir a prestação de contas desta escola">'+ne(e)+'</span>':ne(e)};
function abre(c){var e=MR&&(MR.cadastro.filter(function(x){return x.c===c})[0]||MR.escolas.filter(function(x){return x.c===c})[0]);if(!e)return;ABA='mi';TU='';
  abrirEscola({codigo:c,nome:e.n||e.e,polo:e.p||'',localidade:''},'conta').then(function(){if(!S)return;ano(+MR.ano||ANO_LETIVO);corteCarrega(matAno()).then(inepCarrega).then(function(){if(TAB==='conta')tela()})});window.scrollTo(0,0)}
$('#p-rede').addEventListener('click',function(ev){var b=ev.target.closest('[data-ce]');if(b&&censo())abre(b.dataset.ce)});
$('#p-rede').addEventListener('keydown',function(ev){var b=ev.target.closest('[data-ce]');if(b&&censo()&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();abre(b.dataset.ce)}});
function ano(v){S.ui.mano=v;S.ui.anoVer=v;TU='';salvar(true);rotulosAno()}

/* ---------- contas ---------- */
function conta(t){var cor=corteDe(matAno()),o={mi:0,tr:0,te:0,ab:0,fa:0,fin:0,ap:0,rep:0,ret:0,cur:0,l:[]};
  alunosDa(t.id).forEach(function(a){if(saiuAntesCorte(a,cor))return;var tr=a.ent&&a.ent.t==='TR',s=sitFinal(a);o[tr?'tr':'mi']++;o.l.push({a:a,s:s,tr:tr});
    if(s==='T')o.te++;else if(s==='D')o.ab++;else if(s==='F')o.fa++;else{o.fin++;if(s==='AP'||s==='CONC')o.ap++;else if(s==='RET')o.ret++;else if(s==='RN'||s==='RF')o.rep++;else o.cur++}});return o}
var COL={mi:[['mi','Matrícula inicial']],mf:[['mi','Matrícula<br>inicial'],['tr','Transf.<br>recebidas'],['te','Transf.<br>expedidas'],['ab','Deixaram de<br>frequentar'],['fa','Falecidos'],['fin','Matrícula<br>final'],['ap','Aprovados /<br>Progressão'],['ret','Retidos'],['rep','Reprovados'],['cur','Sem resultado<br>final']]};
function resumo(k,imp){var C=COL[k],T={},ts=turmasAno(matAno());C.forEach(function(c){T[c[0]]=0});
  return '<table class="'+(imp?'':'t mcard')+'"><thead><tr><th class="l">Turma</th><th class="l">Ano/etapa</th><th>Turno</th>'+C.map(function(c){return '<th>'+c[1]+'</th>'}).join('')+'</tr></thead><tbody>'+
    ts.map(function(t){var o=conta(t);return '<tr'+(imp?'':' data-tu="'+esc(t.id)+'" tabindex="0"'+(TU===t.id?' class="sel"':''))+'><td class="l nm"><b>'+esc(t.nome)+'</b></td><td class="l">'+esc(anoTxt(t))+'</td><td class="c">'+esc(t.turno||'')+'</td>'+C.map(function(c){T[c[0]]+=o[c[0]];return '<td class="c'+(c[0]==='cur'&&o.cur?' lim-b':'')+'">'+(c[0]==='fin'?'<b>'+o.fin+'</b>':o[c[0]]||'')+'</td>'}).join('')+'</tr>'}).join('')+
    '<tr class="tt"><td colspan="3" class="l"><b>TOTAL</b></td>'+C.map(function(c){return '<td class="c"><b>'+T[c[0]]+'</b></td>'}).join('')+'</tr></tbody></table>'}
function relacao(t,k,imp){var o=conta(t),l=k==='mi'?o.l.filter(function(x){return !x.tr}):o.l;
  return '<table class="'+(imp?'':'t mcard')+'"><thead><tr><th>Nº</th><th class="l">Estudante</th><th>Nascimento</th><th>Sexo</th><th>Ano</th>'+(k==='mi'?'':'<th>Entrada</th><th>Frequência</th><th class="l">Situação final</th>')+'</tr></thead><tbody>'+
    (l.map(function(x,i){var a=x.a,c=calc(a);return '<tr><td class="c">'+(i+1)+'</td><td class="l nm">'+esc(a.nome)+'</td><td class="c">'+fmtNasc(a.nasc)+'</td><td class="c">'+esc(a.sexo||'')+'</td><td class="c">'+(anoNum(a)!=null?esc(rotAno(anoNum(a))):'')+'</td>'+
      (k==='mi'?'':'<td class="c">'+(x.tr?'recebido':'inicial')+'</td><td class="c">'+(c.fg==null?'':fpct(c.fg))+'</td><td class="l">'+(x.s==='CURS'?'sem resultado':esc(resTxt(a,x.s)||''))+'</td>')+'</tr>'}).join('')||'<tr><td colspan="8">Nenhum estudante.</td></tr>')+'</tbody></table>'}
function folha(tit,h,l2){return '<div class="folha cf">'+cabCenso(tit,l2)+h+assCenso()+'</div>'}
function papel(){var a=matAno(),ts=turmasAno(a),t=TU&&turmaDe(TU);
  if(ABA==='ef')return EF_GR.map(function(G){return efFolha(G,efContar(a).D)}).join('');
  if(ABA==='mapa')return ts.filter(function(x){return mapaModelo(x)&&(!t||x.id===t.id)}).map(mapaFolhas).join('');
  var n=ABA==='mi'?'MATRÍCULA INICIAL':'MATRÍCULA FINAL',l2='<span>Data de corte da matrícula inicial: <b>'+dataBR(corteDe(a))+'</b></span>';
  return folha(n+' '+a+(t?' - RELAÇÃO DE ESTUDANTES':' - POR TURMA'),t?relacao(t,ABA,1):resumo(ABA,1),t?'<span>TURMA: <b>'+esc(t.nome)+'</b></span><span>TURNO: <b>'+esc(t.turno||'')+'</b></span>':l2)}

var NOM=[['mi','Matrícula inicial'],['ei','Estatística inicial'],['mf','Matrícula final'],['ef','Estatística final'],['mapa','Mapas de resultado']];
function tela(){if(!S||!ESC)return;var a=matAno(),ts=turmasAno(a),r=efContar(a).P,x=inepEsc(),anos=anosDados(),h='',pd=[];
  if(r.semSexo.length)pd.push('<b>'+r.semSexo.length+'</b> sem sexo');if(r.semAno.length)pd.push('<b>'+r.semAno.length+'</b> sem o ano');if(r.curs.length)pd.push('<b>'+r.curs.length+'</b> sem resultado final');
  if(ABA==='mapa'||ABA==='ef'){var f=papel();h=f?'<div class="mr-prev tw">'+f+'</div>':'<p class="note">'+(ABA==='mapa'?'Não há turma de 4º/5º, 6º ao 9º ou EJA neste ano. A Educação Infantil e o Ciclo têm progressão: veja em Matrícula final.':'Nenhum estudante com ano e sexo informados.')+'</p>'}
  else{var t=TU&&turmaDe(TU);h='<p class="note" style="margin:0 0 6px">'+(ABA==='mi'?'Quem estava matriculado em <b>'+dataBR(corteDe(a))+'</b>, a data de corte.':'Quem ficou até o fim: matrícula inicial, mais os recebidos, menos transferidos, desistentes e falecidos.')+' Clique na turma para ver os estudantes.</p><div class="tw">'+resumo(ABA)+'</div>'+
    (t?'<h3 style="margin:14px 0 6px" id="ct-rel">'+esc(t.nome)+'</h3><div class="tw">'+relacao(t,ABA)+'</div>':'')}
  P.innerHTML='<div class="cab"><div><h1>'+esc(ESC.nome)+'</h1><div class="note">INEP: '+esc(x.inep||(x.mae?'anexo à '+x.mae:'não informado'))+' · Polo '+esc(ESC.polo||'—')+' · <b>só consulta</b></div></div><div class="ac"><button class="btn" data-ct="volta">Todas as escolas</button><button class="btn pri" data-ct="lib">Alterar com o código da escola</button></div></div>'+
    '<div class="card"><div class="bar" style="flex-wrap:wrap;gap:8px;margin:0"><label class="note">Ano letivo <select id="ct-ano">'+anos.map(function(n){return '<option'+(n===a?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label>'+
    (ABA==='mapa'?'<label class="note">Turma <select id="ct-tu"><option value="">Todas</option>'+ts.filter(mapaModelo).map(function(t){return '<option value="'+esc(t.id)+'"'+(TU===t.id?' selected':'')+'>'+esc(t.nome)+'</option>'}).join('')+'</select></label>':'')+
    '<span class="sp"></span>'+(TU&&ABA!=='mapa'&&ABA!=='ef'?'<button class="btn sm" data-ct="todas">Fechar a turma</button>':'')+'<button class="btn sm" data-ct="pr">Imprimir</button></div>'+
    '<div class="ab">'+NOM.map(function(n){return '<button class="btn sm'+(n[0]===ABA?' pri':'')+'" data-ca="'+n[0]+'" aria-pressed="'+(n[0]===ABA)+'">'+n[1]+'</button>'}).join('')+'</div>'+
    (!ts.length?'<p class="note">'+(S.sync.ult?'Esta escola não tem turmas em '+a+'.':SY.erro?esc(velha({message:SY.erro})):'Buscando os dados da escola na central…')+'</p>':
      (pd.length?'<div class="warnbox" style="margin-bottom:10px">Falta na escola: '+pd.join(' · ')+'.</div>':'<p class="note" style="color:#14502b;margin:0 0 10px">Todos os estudantes têm ano, sexo e resultado final.</p>')+h)+'</div>'}
P.addEventListener('change',function(ev){if(ev.target.id==='ct-ano'){ano(+ev.target.value);corteCarrega(matAno()).then(function(){if(TAB==='conta')tela()});tela()}else if(ev.target.id==='ct-tu'){TU=ev.target.value;tela()}});
P.addEventListener('keydown',function(ev){var r=ev.target.closest('tr[data-tu]');if(r&&ev.key==='Enter')r.click()});
P.addEventListener('click',function(ev){var b=ev.target.closest('[data-ca],[data-ct],tr[data-tu]');if(!b)return;
  if(b.dataset.tu!=null){TU=TU===b.dataset.tu?'':b.dataset.tu;tela();var q=$('#ct-rel');if(q)q.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(b.dataset.ca){if(b.dataset.ca==='ei'){abrirMotor('estat');$('#mt-mot-tit').textContent+=' · só consulta (novos e repetentes vêm da ficha e só aparecem na escola)';soVer();return}ABA=b.dataset.ca;TU='';tela();return}
  var k=b.dataset.ct;if(k==='volta')irTab('rede');else if(k==='todas'){TU='';tela()}else if(k==='lib')pedeCodigo();
  else if(k==='pr'){var h=papel();if(!h||!turmasAno(matAno()).length){toast('Nada para imprimir.');return}$('#print').innerHTML=h;setTimeout(function(){window.print()},150)}});
/* a Estatística Inicial abre na janela dela; aqui, sem campos para digitar */
function soVer(){var n=0,i=setInterval(function(){var d=null;try{d=$('#mt-mot-if').contentDocument}catch(e){}if(d&&d.head&&!d.getElementById('sv')){var s=d.createElement('style');s.id='sv';s.textContent='#es-sheets input,#es-sheets textarea{pointer-events:none}';d.head.appendChild(s)}
  if(d)[].forEach.call(d.querySelectorAll('#es-sheets input,#es-sheets textarea'),function(x){x.readOnly=true;x.tabIndex=-1});if(++n>20)clearInterval(i)},200)}

/* ---------- o Censo entra com o código ---------- */
function dlg(id,h){var d=document.createElement('dialog');d.id=id;d.style.cssText='max-width:460px;width:94vw';d.innerHTML=h;document.body.appendChild(d);d.querySelector('[data-x]').onclick=function(){d.close()};return d}
var C=dlg('dlg-lc','<h3>Alterar com o código da escola</h3><p class="note" style="margin-top:0">Peça o código à direção ou ao responsável da escola. Ele vale só hoje e só para <b id="lc-esc"></b>. O seu nome fica em cada alteração.</p><div class="params" style="flex-direction:column;align-items:stretch"><label>Código da escola<input id="lc-c" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="6 números"></label><label>Seu nome<input id="lc-n" autocomplete="name"></label></div><p id="lc-m" role="alert" hidden style="margin:10px 0 0"></p><div class="row"><button class="btn" data-x>Cancelar</button><button class="btn pri" id="lc-ok">Liberar</button></div>');
function pedeCodigo(){$('#lc-esc').textContent=ESC.nome;$('#lc-c').value='';if(!$('#lc-n').value){try{$('#lc-n').value=localStorage.getItem('semed_censo_nome')||''}catch(e){}}msg('#lc-m','');C.showModal();$('#lc-c').focus()}
C.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#lc-ok').click()}});
$('#lc-ok').onclick=async function(){var b=this,c=$('#lc-c').value.replace(/\D/g,''),n=limpaNome($('#lc-n').value);if(c.length!==6){msg('#lc-m','O código tem 6 números.');return}if(n.length<3){msg('#lc-m','Escreva o seu nome.');return}
  if(!podeChamar()){msg('#lc-m','Precisa de internet para liberar.');return}b.disabled=true;msg('#lc-m','');
  try{var r=await chamar({acao:'liberaCenso',op:'usar',escola:ESC.codigo,codigo:c,nome:n});try{localStorage.setItem('semed_censo_nome',n)}catch(e){}
    var a=anoVer();salvarJa();await salvou();sessionStorage.setItem(KV,JSON.stringify(SESS));
    SESS={login:SESS.login,nome:r.escola.nome,perfil:'escola',polo:r.escola.polo||'',token:r.token,escola:r.escola,escolas:[],pessoa:r.pessoa,funcao:r.funcao,lib:{ate:r.ate,ano:a}};guardaSessao();recarrega()}
  catch(e){msg('#lc-m',velha(e))}finally{b.disabled=false}};
function salvou(){return new Promise(function(f){setTimeout(f,400)})}
function recarrega(){S=null;location.reload()}
/* termina: envia o que falta, apaga a cópia da escola deste computador (tem as fichas) e volta à consulta */
async function termina(b){if(b)b.disabled=true;try{var cod=ESC&&ESC.codigo;
    if(S&&!SESS.expirada){for(var i=0;i<4&&nPend();i++){await sincronizar(false);await salvou()}}
    if(S&&nPend()&&!confirm('Há '+nPend()+' alteração(ões) que ainda não foram para a central.\n\nTerminar mesmo assim? Elas serão perdidas.'))return;
    try{if(!SESS.expirada)await chamar({acao:'liberaCenso',op:'sair'})}catch(e){}
    ESC=null;S=null;if(cod)await BD.apagar(cod);
    var v=null;try{v=JSON.parse(sessionStorage.getItem(KV)||'null')}catch(e){}sessionStorage.removeItem(KV);SESS=v;guardaSessao();recarrega()}
  finally{if(b)b.disabled=false}}
function faixa(){var f=$('#lib-faixa');if(!lib()){if(f)f.remove();return}if(!f){f=document.createElement('div');f.id='lib-faixa';$('#app').insertAdjacentElement('afterbegin',f);f.onclick=function(ev){var b=ev.target.closest('button');if(b)termina(b)}}
  if(SESS.expirada){f.innerHTML='<span><b>A liberação da escola terminou.</b> '+(S&&nPend()?'Há '+nPend()+' alteração(ões) que não chegaram à central. Anote antes de terminar e peça um código novo.':'Tudo o que foi alterado já está na central.')+'</span><button class="btn sm">Terminar</button>';return}
  f.innerHTML='<span><b>Setor de Censo alterando '+esc(SESS.escola.nome)+'</b> · autorizado pela escola até '+hora(SESS.lib.ate)+' de hoje'+(anoVer()===2026?'<br>As notas e frequências de 2026 vêm da planilha da escola: corrija nela, senão a leitura da noite desfaz.':'')+'</span><button class="btn sm">Terminar</button>'}
var ini=iniciar;iniciar=function(){ini.apply(this,arguments);faixa();libAno()};
var ra=rotulosAno;rotulosAno=function(){ra.apply(this,arguments);if(lib())faixa()};
var cs=chipSync;chipSync=function(){cs.apply(this,arguments);if(lib())faixa();if(censo()&&TAB==='conta'&&S&&!S.turmas.length)tela()};
/* abre no mesmo ano que o Censo estava olhando */
function libAno(){if(!lib()||SESS.lib.ano==null)return;var a=SESS.lib.ano,n=0,i=setInterval(function(){if(!lib()||++n>40){clearInterval(i);return}if(!S)return;clearInterval(i);S.ui.anoVer=a;S.ui.mano=a;delete SESS.lib.ano;guardaSessao();salvar(true);rotulosAno();irTab(TAB)},150)}
/* sair no meio da liberação volta ao login do zero, sem deixar as fichas da escola no computador do Censo */
var sa=sair;$('#ch-sair').onclick=sair=function(){if(lib()){termina();return}var c=censo()&&ESC&&ESC.codigo;sa.apply(this,arguments);if(c&&!SESS)BD.apagar(c)};

/* ---------- a escola gera o código ---------- */
var L=dlg('dlg-lb','<h3>Liberar para o Setor de Censo</h3><p class="note" style="margin-top:0">O Censo já consulta os dados da escola. Use o código <b>só se for preciso</b> que ele altere alguma coisa. Vale até as 23:59 de hoje, só para esta escola, e cada alteração fica com o nome de quem fez.</p><div id="lb-c"></div><p id="lb-m" role="alert" hidden style="margin:10px 0 0"></p><div class="row"><button class="btn" data-x>Fechar</button><button class="btn" id="lb-fim" hidden>Encerrar agora</button><button class="btn pri" id="lb-ok">Gerar código</button></div>');
function pinta(r){var u=r.usos||[];$('#lb-fim').hidden=!r.ativa;$('#lb-ok').textContent=r.ativa?'Gerar outro código':'Gerar código';
  $('#lb-c').innerHTML=(r.codigo?'<div id="lb-cod">'+esc(r.codigo)+'</div><p style="text-align:center;margin:0 0 8px"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('Código para o Setor de Censo alterar os dados da escola '+ESC.nome+', somente hoje: '+r.codigo)+'">Mandar pelo WhatsApp</a></p><p class="note">Anote ou mande agora: por segurança, ele não aparece de novo.</p>':
    r.ativa?'<p><b>Há uma liberação valendo</b>, criada às '+hora(r.em)+'. Se perdeu o código, gere outro: o anterior para de valer.</p>':'<p>Nenhuma liberação valendo agora.</p>')+
    (u.length?'<p class="note" style="margin-bottom:0">Quem entrou com o código: '+u.map(function(x){return '<b>'+esc(x.n)+'</b> às '+hora(x.em)}).join(', ')+'</p>':'')}
async function op(k){['#lb-ok','#lb-fim'].forEach(function(s){$(s).disabled=true});msg('#lb-m','');try{pinta(await chamar({acao:'liberaCenso',op:k}))}catch(e){msg('#lb-m',velha(e))}finally{['#lb-ok','#lb-fim'].forEach(function(s){$(s).disabled=false})}}
function podeLib(){return !!(SESS&&SESS.perfil==='escola'&&!SESS.pessoa&&!SESS.local&&ESC)}
function abreLib(){if(!podeChamar()){aviso('Para liberar é preciso ter entrado com internet.');return}$('#lb-c').innerHTML='<p class="note">Conferindo…</p>';$('#lb-fim').hidden=true;L.showModal();op('ver')}
$('#lb-ok').onclick=function(){op('gerar')};$('#lb-fim').onclick=function(){op('encerrar')};
var am=abreMenuConta;abreMenuConta=function(){am.apply(this,arguments);var m=$('#menu-conta');if(m.hidden||!SESS)return;
  if(lib()){['senha','login','email'].forEach(function(k){var x=m.querySelector('[data-m='+k+']');if(x)x.remove()});return}
  if(podeLib()){var b=document.createElement('button');b.dataset.m='libcenso';b.textContent='🔓 Liberar para o Censo';m.insertBefore(b,m.querySelector('.nota')||null)}};
$('#menu-conta').addEventListener('click',function(ev){if(ev.target.closest('[data-m=libcenso]')){this.hidden=true;abreLib()}});
var bt=document.createElement('button');bt.className='btn sm';bt.id='mt-lib';bt.textContent='🔓 Liberar para o Censo';bt.onclick=abreLib;var ref=$('#mt-cf')||$('#mt-est');ref.insertAdjacentElement('afterend',bt);
var rm=renderMatric;renderMatric=function(){rm.apply(this,arguments);bt.hidden=!podeLib()};

/* a página já tinha começado quando este arquivo carregou (volta de uma recarga) */
if(SESS&&!SESS.expirada){if(censo()){perfilCenso();mrRender();if(window.PAINEL)PAINEL.abre('mr-card')}faixa();libAno()}
window.CENSOESC={abre:abre,tela:tela,termina:termina};
})();
