/* ═════════════ ENSINO MODULAR, 6º AO 9º (2.80) ═════════════
   No módulo o professor fica um tempo na escola e dá os 4 bimestres do componente corridos. Um período pode ter um componente
   ou vários. O período é cadastrado na turma (Editar turma) e guardado nela: t.mod=[{i,f,p,c:[...]}]; t.md=1 marca a turma.
   As regras de resultado (modVale, modComps, modFalta) estão no index.html, iguais às da central. Vale de 2027 em diante. */
(function(){
'use strict';
var ED=null,box=$('#dt-mod');
function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function br(d){var p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]:'—'}
function anosMarc(){return $$('#dt-anos input').filter(function(c){return c.checked}).map(function(c){return +c.dataset.ano})}
function nomes(l){return l.map(function(c){return COMPF[c]}).join(', ')}

/* ---------- cadastro na janela da turma ---------- */
function abre(t){ED={al:t?anoDe(t):(TAB==='matric'?matAno():anoVer()),md:!!(t&&t.md),nc:(t&&t.nc||[]).slice(),mod:JSON.parse(JSON.stringify(t&&t.mod||[]))};desenha()}
function desenha(){var an=anosMarc(),serve=ED&&ED.al>=2027&&an.length&&anos69(an),mult=an.length>1;box.hidden=!serve;if(!serve)return;
  var on=mult||ED.md,us={};ED.mod.forEach(function(m){m.c.forEach(function(c){us[c]=1})});var fora=COMPF.map(function(x,c){return c}).filter(function(c){return !us[c]});
  box.innerHTML='<div class="anos-box"><label class="md-on"><input type="checkbox" id="md-on"'+(on?' checked':'')+(mult?' disabled':'')+'> <b>Turma do módulo</b> <span class="note">o professor dá os 4 bimestres corridos'+(mult?' (6º ao 9º com mais de um ano é sempre do módulo)':'')+'</span></label>'+
    (on?ED.mod.map(function(m,i){return '<div class="md-per" data-i="'+i+'"><div class="params"><label>Início<input type="date" data-m="i" value="'+esc(m.i||'')+'"></label><label>Fim<input type="date" data-m="f" value="'+esc(m.f||'')+'"></label><label>Professor(a)<input data-m="p" value="'+esc(m.p||'')+'" style="min-width:200px"></label><button type="button" class="btn sm" data-tira>Remover</button></div>'+
      '<div class="anos-sel"><div class="grp">'+COMPF.map(function(x,c){return '<label class="ck"><input type="checkbox" data-c="'+c+'"'+(m.c.indexOf(c)>=0?' checked':'')+'><span>'+x+'</span></label>'}).join('')+'</div></div></div>'}).join('')+
      '<div class="bar" style="margin-top:8px"><button type="button" class="btn sm" id="md-mais">+ Período</button><span class="note" id="md-nota">'+(ED.mod.length?(fora.length?'Sem período: '+nomes(fora)+'. Deixe assim só o que não é dado nesta turma: o resultado final não vai esperar por ele.':'Todos os componentes têm período.'):'Cadastre cada período com as datas e os componentes dados nele (um ou vários).')+'</span></div>':'<details class="md-nc"'+(ED.nc.length?' open':'')+'><summary>Componentes que a turma não teve em '+ED.al+(ED.nc.length?' ('+ED.nc.length+')':'')+'</summary><p class="note">O resultado final espera os 11 componentes. Marque só o que não foi dado nesta turma o ano todo, com orientação da SEMED.</p><div class="anos-sel"><div class="grp">'+COMPF.map(function(x,c){return '<label class="ck"><input type="checkbox" data-nc="'+c+'"'+(ED.nc.indexOf(c)>=0?' checked':'')+'><span>'+x+'</span></label>'}).join('')+'</div></div></details>')+'</div>'}
box.addEventListener('change',function(ev){var e=ev.target,p=e.closest('[data-i]');if(e.id==='md-on'){ED.md=e.checked;desenha();return}if(e.dataset.nc!=null){var k=+e.dataset.nc;ED.nc=ED.nc.filter(function(x){return x!==k});if(e.checked)ED.nc.push(k);return}if(!p)return;var m=ED.mod[+p.dataset.i];
  if(e.dataset.c!=null){var c=+e.dataset.c;m.c=m.c.filter(function(x){return x!==c});if(e.checked){m.c.push(c);ED.mod.forEach(function(o){if(o!==m)o.c=o.c.filter(function(x){return x!==c})})}m.c.sort(function(a,b){return a-b});desenha()}
  else m[e.dataset.m]=e.dataset.m==='p'?limpaNome(e.value):e.value});
box.addEventListener('click',function(ev){if(ev.target.id==='md-mais'){ED.mod.push({i:'',f:'',p:'',c:[]});desenha()}else if(ev.target.closest('[data-tira]')){ED.mod.splice(+ev.target.closest('[data-i]').dataset.i,1);desenha()}});
$('#dt-anos').addEventListener('change',desenha);$('#dt-nome').addEventListener('input',function(){setTimeout(desenha,0)});
function ler(){if(!ED||box.hidden)return null;var on=anosMarc().length>1||ED.md;if(!on)return {md:0,mod:[],nc:ED.nc.slice().sort(function(a,b){return a-b})};
  for(var i=0;i<ED.mod.length;i++){var m=ED.mod[i],n=(i+1)+'º período do módulo: ';if(!m.i||!m.f)return {erro:n+'informe o início e o fim.'};if(m.i.slice(0,4)!==String(ED.al)&&m.f.slice(0,4)!==String(ED.al))return {erro:n+'as datas precisam ser de '+ED.al+'.'};
    if((new Date(m.f)-new Date(m.i))/864e5<7)return {erro:n+'o fim precisa ser pelo menos uma semana depois do início.'};if(!m.c.length)return {erro:n+'marque os componentes.'}}
  return {md:1,mod:ED.mod.slice().sort(function(a,b){return a.i<b.i?-1:a.i>b.i?1:0})}}
function guarda(t,r){if(!r)return;if(r.nc&&r.nc.length)t.nc=r.nc;else delete t.nc;if(r.md){t.md=1;t.mod=r.mod}else{delete t.md;delete t.mod}}

/* ---------- andamento ---------- */
function plano(t){return modVale(t)?(t.mod||[]):[]}
function fim(t){var h=hoje(),l=[];plano(t).forEach(function(m){if(m.f<h)l=l.concat(m.c)});return l}
function terminou(t){var P=plano(t),h=hoje();return !!P.length&&P.every(function(m){return m.f<h})}
function ativos(t,b){return alunosDa(t.id).filter(function(a){return !inativo(a,b)})}
/* só conta o que já devia estar lançado: componentes de período terminado */
function progresso(t,k){var i=+k.slice(1)-1,C=fim(t),at=ativos(t,i),ok=0;if(!C.length||!at.length)return null;
  at.forEach(function(a){C.forEach(function(c){if(a.pc[i][c]!=null)ok++;if(a.n[k][c]!=null)ok++})});return ok/(at.length*C.length*2)}
function falta(t,c){for(var i=0;i<4;i++){var k='b'+(i+1);if(!(t.aulasC[k][c]>0)||ativos(t,i).some(function(a){return a.pc[i][c]==null||a.n[k][c]==null}))return k}return ''}
function atrasos(){var l=[];turmasOrd().forEach(function(t){if(alunosDa(t.id).length)fim(t).forEach(function(c){var k=falta(t,c);if(k)l.push({t:t,c:c,k:k})})});return l}
function vai(x){S.ui.turma=x.t.id;S.ui.etapa=x.k;S.ui.compF=x.c;salvar(true);irTab('lanc')}
function nota(t){if(!modVale(t))return '';var P=plano(t),h=hoje();return '<div class="note">Módulo: '+(P.length?P.filter(function(m){return m.f<h}).length+' de '+P.length+(P.length>1?' períodos terminados':' período terminado'):'falta cadastrar os períodos')+'</div>'}
/* recado acima da tabela de lançamentos */
function aviso(){var a=$('#md-av');if(a)a.remove();var t=S&&turmaDe(S.ui.turma);if(!modVale(t))return;
  var P=plano(t),c=S.ui.compF==null?0:S.ui.compF,h=hoje(),m=P.filter(function(x){return x.c.indexOf(+c)>=0})[0],s;
  if(!P.length)s='<b>Turma do módulo.</b> Falta cadastrar os períodos: aba Turmas e estudantes, botão Editar turma.';
  else if(c==='todas')s='<b>Turma do módulo.</b> '+P.map(function(x){return br(x.i)+' a '+br(x.f)+': '+nomes(x.c)}).join(' · ');
  else if(!m)s='<b>Turma do módulo.</b> '+COMPF[c]+' não tem período cadastrado nesta turma.';
  else s='<b>Módulo de '+COMPF[c]+'</b>, de '+br(m.i)+' a '+br(m.f)+(m.p?', com '+esc(m.p):'')+'. '+(h<m.i?'Ainda não começou.':h<=m.f?'Em andamento: lance os 4 bimestres deste componente.':falta(t,+c)?'Terminou: falta completar o '+falta(t,+c).slice(1)+'º bimestre.':'Terminou e está completo.');
  var d=document.createElement('p');d.id='md-av';d.className='note md-av';d.innerHTML=s;$('#la-prog').insertAdjacentElement('beforebegin',d)}
window.MODULO={abre:abre,ler:ler,guarda:guarda,progresso:progresso,atrasos:atrasos,vai:vai,nota:nota,aviso:aviso,terminou:terminou};
})();
