/* ═════════════ TELAS NO PADRÃO NOVO (2.76): Início, Lançamentos e títulos sem figurinhas ═════════════
   Só apresentação: usa as mesmas contas (calc, progresso, resumoAlertas, recLista, FALTAS, TRANSF). As cores ficam em visual.css. */
(function(){
'use strict';
function pct(v){return Math.round(v*100)+'%'}
function plural(n,s){return n+' '+s+(n===1?'':'s')}
/* bimestre em andamento = o último que já tem lançamento */
function semMod(ts){var l=ts.filter(function(t){return !modVale(t)});return l.length?l:ts} /* turma do módulo dá os 4 bimestres de uma vez: não mede o andamento da escola */
function bimAgora(ts){ts=semMod(ts);for(var b=3;b>0;b--){var s=0,n=0;ts.forEach(function(t){var p=progresso(t,'b'+(b+1));if(p!=null){s+=p;n++}});if(n&&s/n>=.03)return b}return 0}
function media(ts,b){ts=semMod(ts);var s=0,n=0;ts.forEach(function(t){var p=progresso(t,'b'+(b+1)),q;if(p==null)return;q=alunosDa(t.id).filter(function(a){return !inativo(a,b)}).length;s+=p*q;n+=q});return n?s/n:0}
function vaiPara(id){return function(){irTab('alertas');setTimeout(function(){var e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth'})},200)}}
function verAlertas(tipo,turma){return function(){irTab('alertas');$('#al-turma').innerHTML=opTurmas('',true);$('#al-turma').value=turma||'';$('#al-tipo').value=tipo||'';renderAlertas()}}

/* ---------- lista única do que resolver: vale para o Início e para o aviso de entrada ---------- */
function pendencias(R){
  var l=[],p=function(n,t,s,b,f,v){if(n)l.push({n:n,t:t,s:s,b:b,f:f,v:v})},est=function(x){return Object.keys(x.reduce(function(o,y){o[y.a.id]=1;return o},{})).length},pf=podeFichas();
  if(pf&&window.TRANSF&&TRANSF.conta){var c=TRANSF.conta(),mt=function(){irTab('matric');setTimeout(function(){var e=$('#tr-card');if(e)e.scrollIntoView({behavior:'smooth'})},200)};
    p(c.c,'Estudantes para receber','transferência vinda de outra escola da rede','Receber',mt);p(c.p,'Pedidos de transferência','outra escola espera a sua resposta','Responder',mt)}
  if(window.MODULO){var mo=MODULO.atrasos();p(mo.length,mo.length===1?'Módulo terminado sem lançamento':'Módulos terminados sem lançamento',mo.slice(0,3).map(function(x){return esc(COMPF[x.c])+' ('+esc(x.t.nome)+')'}).join(', ')+(mo.length>3?' e mais '+(mo.length-3):''),'Lançar',function(){MODULO.vai(mo[0])})}
  var na=window.FECHA?FECHA.semNota():[];p(na.length,'Sem nota de bimestre anterior','use a ficha individual ou aplique avaliação para recompor','Ver lista',FECHA.abreSemNota);
  p(R.q.risco,'Em risco de reprovação','por nota ou por faltas, em '+plural(R.pt.filter(function(x){return x.r}).length,'turma'),'Ver lista',verAlertas('risco'),1);
  if(pf&&window.FALTAS&&FALTAS.semContato)p(FALTAS.semContato(),'Muitas faltas, sem contato com a família','falta registrar a conversa com o responsável','Registrar',FALTAS.ir,1);
  else p(R.q.freq,'Frequência baixa','abaixo do mínimo em algum bimestre','Ver lista',verAlertas('freq'),1);
  [1,2].forEach(function(s){var x=recLista(s,'','',false);p(est(x),'Em recuperação do '+s+'º semestre',plural(x.length,'nota')+' de componente abaixo de 25 pontos','Ver relação',vaiPara('rc-card'))});
  p(R.q.escrita,'Abaixo do nível de escrita esperado','1º ao 3º ano','Ver lista',verAlertas('escrita'));
  p(mvLista().filter(function(x){return mvPendente(x.a)}).length,'Transferidos ou desistentes sem informação','falta o destino ou o motivo da saída','Informar',vaiPara('mv-card'));
  return l}
function lista(el,l,fecha){
  el.innerHTML=l.length?l.map(function(x,i){return '<div class="it"><b'+(x.v?' class="vm"':'')+'>'+x.n+'</b><div><b>'+x.t+'</b><span>'+x.s+'</span></div><button class="btn'+(i?'':' pri')+'" data-pd="'+i+'" aria-label="'+x.b+': '+x.t+'">'+x.b+'</button></div>'}).join(''):
    '<div class="nada"><b>Nenhuma pendência no momento.</b><br><span class="note">Aparece aqui quem ficar com nota abaixo de 5,0, frequência baixa, risco de reprovação ou defasagem na escrita.</span></div>';
  el.onclick=function(ev){var b=ev.target.closest('[data-pd]');if(!b)return;if(fecha)fecha();l[+b.dataset.pd].f()}}

renderAlertasInicio=function(){var el=$('#in-alertas');if(!turmasOrd().length){el.innerHTML='';return}
  var R=resumoAlertas(),tb=$('.tab[data-tab="alertas"]');lista(el,pendencias(R));
  if(tb)tb.textContent='Alertas'+(R.l.length?' ('+R.l.length+')':'');setTimeout(avisoAlertasEntrada,300);return R};
avisoAlertasEntrada=function(){if(!SESS||SESS.perfil!=='escola'||!ESC||AVISOU_AL[ESC.codigo]||!S||!turmasOrd().length)return;
  if(document.querySelector('dialog[open]'))return; /* não abre por cima de outra janela */
  AVISOU_AL[ESC.codigo]=1;var l=pendencias(resumoAlertas());if(!l.length)return;
  var d=$('#dlg-alr'),fecha=function(){d.close()};$('#dal-corpo').className='pend';lista($('#dal-corpo'),l,fecha);
  $('#dal-x').onclick=fecha;$('#dal-ver').onclick=function(){fecha();irTab('alertas')};d.showModal()};

/* ---------- gráficos leves ---------- */
function grafFreq(v,lim){ /* v: frequência média de cada bimestre (null = sem lançamento) */
  var pts=v.map(function(x,i){return x==null?null:[i,x]}).filter(Boolean);if(!pts.length)return '<p class="note">Aparece quando houver presença lançada.</p>';
  var mn=Math.floor(Math.min.apply(null,pts.map(function(p){return p[1]}).concat(lim))/5)*5-5,X=function(i){return 60+i*120},Y=function(y){return 150-(y-mn)/(100-mn)*115},tx=function(x,y,s,o){return '<text x="'+x+'" y="'+y+'" '+(o||'text-anchor="middle" font-size="15" fill="#566359"')+'>'+s+'</text>'};
  return '<svg viewBox="0 0 480 192" role="img" aria-label="Frequência média por bimestre: '+pts.map(function(p){return (p[0]+1)+'º, '+f1(p[1])+'%'}).join('; ')+'. Mínimo de '+lim+'%."><line x1="24" x2="456" y1="'+Y(lim)+'" y2="'+Y(lim)+'" stroke="#b42318" stroke-width="1.5"/>'+tx(456,Y(lim)+18,'mínimo de '+lim+'%','text-anchor="end" font-size="15" fill="#b42318"')+
    '<polyline points="'+pts.map(function(p){return X(p[0])+','+Y(p[1])}).join(' ')+'" fill="none" stroke="#1d6b3a" stroke-width="3"/>'+pts.map(function(p){return '<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="5" fill="#1d6b3a"/>'+tx(X(p[0]),Y(p[1])-12,f1(p[1])+'%','text-anchor="middle" font-size="17" font-weight="700" fill="#14502b"')}).join('')+
    [0,1,2,3].map(function(i){return tx(X(i),187,(i+1)+'º bim')}).join('')+'</svg>'}
function grafNiveis(){
  var ci=S.alunos.filter(function(a){var t=turmaDe(a.turma);return t&&!t.esp&&anoDe(t)===anoVer()&&ehEscrita(a)}),b=-1;
  for(var i=3;i>=0&&b<0;i--)if(ci.some(function(a){return a.ne[i]&&!inativo(a,i)}))b=i;
  $('#in-gnc').hidden=b<0;if(b<0)return;$('#in-gnt').textContent='Níveis de escrita no '+(b+1)+'º bimestre';
  $('#in-gn').innerHTML=[1,2,3].map(function(an){var l=ci.filter(function(a){return anoNum(a)===an&&!inativo(a,b)&&a.ne[b]});if(!l.length)return '';var c=[0,0,0,0],ab=0;l.forEach(function(a){c[a.ne[b]-1]++;if(a.ne[b]<esperado(an,b))ab++});
    return '<div class="bar" style="margin:0;justify-content:space-between"><b>'+an+'º ano</b><span class="note">'+(ab?'<b style="color:var(--verm)">'+ab+'</b> abaixo do esperado':'todos no nível esperado')+' · '+l.length+' avaliados</span></div><div class="niv">'+c.map(function(n,i){return n?'<i class="n'+(i+1)+'" style="flex:'+n+' 1 0" title="'+NIVEIS[i].l+': '+n+'">'+n+'</i>':''}).join('')+'</div>'}).join('')+
    '<div class="leg">'+NIVEIS.map(function(n,i){return '<span><i class="n'+(i+1)+'"></i>'+n.l+'</span>'}).join('')+'</div>'}

/* ---------- Início ---------- */
var CONT=null;
desenhaInicio=function(ts,q){ /* chamada pelo renderInicio, com os totais que ele já calculou */
  var tem=!!ts.length,b=tem?bimAgora(ts):0,m=tem?media(ts,b):0,soInf=q.qI&&!q.qE&&!q.qN,lim=soInf?FREQ_ALERTA_CICLO:FREQ_MIN;
  ['in-lin1','in-lin2','in-andc'].forEach(function(i){$('#'+i).hidden=!tem});$('#in-cont').hidden=!tem;if(!tem)return;
  $('#in-cont').textContent=soLeitura()?'Ver lançamentos':'Continuar lançamentos';CONT=b;
  $('#in-sit').innerHTML='<h2 style="margin:0 0 4px">Situação da escola</h2><div><span>Lançamento do '+(b+1)+'º bimestre</span><b>'+pct(m)+'</b><div class="barra"><i style="width:'+pct(m)+'"></i></div></div>'+
    '<div><span>Frequência média</span><b'+(q.fm!=null&&q.fm<lim?' class="vm"':'')+'>'+(q.fm==null?'—':f1(q.fm)+'%')+'</b><span>mínimo de '+lim+'%'+(q.qI&&!soInf?' (60% na Educação Infantil)':'')+'</span></div>'+
    (q.qN?'<div><span>Com nota abaixo de 5,0</span><b'+(q.nb?' class="vm"':'')+'>'+q.nb+'</b><span>estudantes do 4º ao 9º ano e EJA · <button class="lk" data-in="nota">ver lista</button></span></div>':'')+
    (q.qI&&!q.qN?'<div><span>Crianças com frequência abaixo de 60%</span><b'+(q.fbI?' class="vm"':'')+'>'+q.fbI+'</b><span>Educação Infantil</span></div>':'');
  $('#in-gf').innerHTML=grafFreq([0,1,2,3].map(function(i){var s=0,n=0;ts.forEach(function(t){alunosDa(t.id).forEach(function(a){if(inativo(a,i))return;var f=freqBim(a,i);if(f!=null){s+=f;n++}})});return n?s/n:null}),lim);
  grafNiveis()};
$('#in-sit').addEventListener('click',function(ev){if(ev.target.closest('[data-in=nota]'))verAlertas('nota')()});
$('#in-cont').onclick=function(){var ts=semMod(turmasOrd()),k='b'+((CONT||0)+1),t=ts.filter(function(x){var p=progresso(x,k);return p!=null&&p<1})[0]||ts[0];if(!t)return;S.ui.turma=t.id;S.ui.etapa=k;salvar(true);irTab('lanc')};
/* clique no número de alertas da turma abre a lista dela; no resto da linha, os lançamentos */
$('#in-tab').addEventListener('click',function(ev){var b=ev.target.closest('[data-alt]');if(b){ev.stopImmediatePropagation();verAlertas(b.dataset.alt,b.closest('tr').dataset.t)()}},true);

/* ---------- Lançamentos: quanto falta e troca de turma ---------- */
function andamento(){if(window.MODULO)MODULO.aviso();var e=S&&etapa(),t=S&&turmaDe(S.ui.turma),box=$('#la-prog');if(!t||!e||e.r||!alunosDa(t.id).length){box.hidden=true;return}
  var i=e.b,at=alunosDa(t.id).filter(function(a){return !inativo(a,i)}),ok=at.filter(function(a){
    var f=ehFinais(a)?a.pc[i].some(function(v){return v!=null}):a.p[i]!=null,n=ehInfA(a)?true:ehCiclo(a)?a.ne[i]!=null:a.n[e.k].some(function(v){return v!=null});return f&&n}).length;
  box.hidden=!at.length;box.innerHTML='<p><b>'+ok+' de '+at.length+' estudantes lançados</b><span class="note">'+(ok<at.length?'falta'+(at.length-ok>1?'m ':' ')+(at.length-ok):'completo')+'</span></p><div class="barra"><i style="width:'+(at.length?ok/at.length*100:0)+'%"></i></div>'}
function vizinha(d){var ts=turmasOrd(),i=ts.map(function(t){return t.id}).indexOf(S.ui.turma)+d;return ts[i]}
var rl=renderLanc;renderLanc=function(){rl.apply(this,arguments);try{andamento();$('#la-ant').disabled=!vizinha(-1);$('#la-prox').disabled=!vizinha(1)}catch(e){console.error(e)}};
$('#la-tab').addEventListener('change',function(){setTimeout(andamento,0)});
[['la-ant',-1],['la-prox',1]].forEach(function(x){$('#'+x[0]).onclick=function(){var t=S&&vizinha(x[1]);if(!t)return;if(document.activeElement)document.activeElement.blur();S.ui.turma=t.id;salvar(true);renderLanc()}});

/* ---------- títulos e botões sem figurinhas (só quando sobra texto) ---------- */
var FIG=/^(?:[\p{Extended_Pictographic}\uFE0F\u200D⟳✓]\s*)+/u,mn=document.querySelector('main'),marcado=0;
function limpa(){marcado=0;[].forEach.call(mn.querySelectorAll('h2,h3,summary,.btn,.card>b:first-child'),function(e){if(e.closest('.fd,.folha'))return;var t=e.firstChild;if(!t||t.nodeType!==3||!FIG.test(t.data))return;var r=t.data.replace(FIG,'');if(r.trim()||e.children.length)t.data=r})}
new MutationObserver(function(){if(!marcado)marcado=requestAnimationFrame(limpa)}).observe(mn,{childList:true,subtree:true,characterData:true});limpa();
window.VISUAL={pendencias:pendencias,bimAgora:bimAgora,andamento:andamento};
})();
