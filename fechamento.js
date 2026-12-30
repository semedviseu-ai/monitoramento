/* ═════════════ FECHAMENTO DO ANO (2.57): por que o resultado final ainda não saiu ═════════════
   O resultado só sai com o 4º bimestre completo: aulas dadas (é o que dá a frequência) e nota, nível de escrita ou presença.
   Este arquivo NÃO muda a regra: mostra, no documento e no Início, o que falta e leva ao lugar certo. */
(function(){
'use strict';
var K=window.DOCS_CICLO,V=K.AVISO;
function aulas4(t,a){return ehFinais(a)?(t.aulasC&&t.aulasC.b4||[]).some(function(v){return v>0}):!!(t.aulas&&t.aulas.b4&&t.aulas.b4.g>0)}
function pres4(a){return ehFinais(a)?(a.pc[3]||[]).some(function(v){return v!=null}):a.p[3]!=null}
function lanc4(a){return ehInfA(a)?true:ehCiclo(a)?a.ne[3]!=null:a.n.b4.some(function(v){return v!=null})}
/* o que falta para este estudante ter resultado: au = aulas dadas (turma), nt = nota ou nível, pr = presença */
function falta(a){var t=turmaDe(a.turma);if(!t||inativo(a))return {};return {au:!aulas4(t,a),nt:!lanc4(a),pr:!pres4(a)}}
function ord(l){l=l.map(function(i){return (i+1)+'º'});return (l.length>1?l.slice(0,-1).join(', ')+' e ':'')+l[l.length-1]+' bimestre'}
function frase(a){var t=turmaDe(a.turma),q=t&&anoDe(t)>=2027&&!inativo(a)?notaAntFalta(t,a):[],s=frase0(a);
  return q.length?(s?s+'; e ':'')+'as notas do '+ord(q)+' (da ficha individual; sem ficha, de avaliação para recompor)':s}
/* estudantes sem nota num bimestre que a turma já passou: os colegas têm a nota e a turma já está em bimestre posterior */
function semNota(){var L=[];turmasOrd().forEach(function(t){var al=alunosDa(t.id).filter(function(a){return !inativo(a)&&!ehCiclo(a)});if(al.length<2)return;
  var tem=function(k,c){return al.some(function(a){return a.n[k][c]!=null})},Q=[];
  [['b1',['b2','b3','b4']],['b2',['b3','b4']],['b3',['b4']]].forEach(function(x,i){for(var c=0;c<11;c++)if(tem(x[0],c)&&x[1].some(function(k){return tem(k,c)}))Q.push([i,x[0],c])});
  al.forEach(function(a){var f=Q.filter(function(q){return a.n[q[1]][q[2]]==null}),b=[],cs=[];if(!f.length)return;
    f.forEach(function(q){if(b.indexOf(q[0])<0)b.push(q[0]);if(cs.indexOf(q[2])<0)cs.push(q[2])});L.push({t:t,a:a,b:b,cs:cs,k:f[0][1],c:f[0][2]})})});return L}
var D=document.createElement('dialog');D.id='dlg-sn';D.className='wide';document.body.appendChild(D);
function abreSemNota(){var L=semNota();D.innerHTML='<h3>Sem nota de bimestre anterior</h3><p class="note">Quem chegou no meio do ano traz a <b>ficha individual</b>: lance as notas dela. Sem ficha, a escola aplica <b>avaliação para recompor</b> e lança o resultado. '+(anoVer()>=2027?'O resultado final só sai depois disso.':'Se a escola ainda usa a planilha de 2026, lance nela.')+'</p><div class="tw" style="max-height:55vh"><table class="t"><thead><tr><th class="l">Estudante</th><th class="l">Turma</th><th class="l">Falta</th><th class="l">Componentes</th><th></th></tr></thead><tbody>'+
    L.map(function(x,i){var N=cfgDe(x.a).ab;return '<tr><td class="l"><b>'+esc(x.a.nome)+'</b></td><td class="l">'+esc(x.t.nome)+'</td><td class="l">'+ord(x.b)+'</td><td class="l" style="white-space:normal">'+(x.cs.length>=(ehFinais(x.a)?11:8)?'todos':x.cs.map(function(c){return N[c]}).join(', '))+'</td><td><button class="btn sm" data-sn="'+i+'">Lançar</button></td></tr>'}).join('')+'</tbody></table></div><div class="row"><button class="btn" data-fx>Fechar</button></div>';
  D.onclick=function(ev){var b=ev.target.closest('[data-sn]');if(b){var x=L[+b.dataset.sn];D.close();S.ui.compF='todas';vai(x.t.id,x.k)}else if(ev.target.closest('[data-fx]'))D.close()};D.showModal()}
function frase0(a){var tm=turmaDe(a.turma);if(tm&&fin27(tm,a)&&!inativo(a)){var q=modFalta(tm,a).map(function(c){return COMPF[c]});return q.length?'o 4º bimestre (aulas dadas e nota) de '+(q.length>1?q.slice(0,-1).join(', ')+' e '+q[q.length-1]:q[0]):''}var f=falta(a),l=[];if(f.au)l.push('as aulas dadas no 4º bimestre (é da turma inteira)');if(f.nt)l.push(ehCiclo(a)?'o nível de escrita do 4º bimestre':'as notas do 4º bimestre');if(f.pr)l.push('a presença do 4º bimestre');
  return l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0]||''}
var NOVO={boletim:1,bol45:1,fi45:1,hi45:1,historico:1,ident:1,boleja:1,fieja:1,hieja:1,bol69:1,fi69:1,hi69:1,id69:1};
Object.keys(NOVO).forEach(function(d){var v=V[d];V[d]=function(x){var l=v?v(x):[],s=x.a&&x.a.id!=='_avulso'?frase(x.a):'';if(!s||x.c.ina)return l;
  l=l.filter(function(q){return !/ainda não tem resultado final/.test(q.t)});l.unshift({t:x.c.fech?'O resultado saiu sem '+s+'. Complete para a frequência do ano ficar certa.':'O resultado final ainda não aparece porque falta lançar '+s+'.'+(x.ano===2026?' Se a escola ainda usa a planilha de 2026, lance nela.':''),lanc:'b4'});return l}});
function vai(t,e){S.ui.turma=t;S.ui.etapa=e||'b4';salvar(true);irTab('lanc')}
$('#dc-av').addEventListener('click',function(ev){var b=ev.target.closest('[data-lanc]');if(b&&alunoDe(K.DD.al))vai(alunoDe(K.DD.al).turma,b.dataset.lanc)});

/* ---------- Início: o que falta em cada turma ---------- */
var c=document.createElement('div');c.className='card';c.id='fe-card';c.hidden=true;c.style.borderLeft='5px solid #B26A00';$('#in-tab').closest('.card').insertAdjacentElement('beforebegin',c);
function turmas(){return turmasOrd().map(function(t){var l=alunosDa(t.id).filter(function(a){return !inativo(a)&&anoNum(a)!=null}),q={t:t,n:l.length,au:0,nt:0,pr:0,ok:0,ini:0,fc:{}};l.forEach(function(a){var f=falta(a);if(f.au)q.au=1;if(f.nt)q.nt++;if(f.pr)q.pr++;if(calc(a).fech&&(!f.pr||fin27(t,a)))q.ok++;if(fin27(t,a))modFalta(t,a).forEach(function(k){q.fc[k]=1});if((!ehInfA(a)&&!f.nt)||!f.pr||!f.au)q.ini=1});return q}).filter(function(q){return q.n})}
function desenha(){if(!S||!ESC){c.hidden=true;return}var T=turmas().filter(function(q){return !modVale(q.t)||window.MODULO&&MODULO.terminou(q.t)}),F=T.filter(function(q){return q.ok<q.n});c.hidden=!F.length||!T.some(function(q){return q.ini});if(c.hidden)return;
  var x=function(n){return n?'<b style="color:#B42318">'+n+'</b>':'✔'};
  c.innerHTML='<h2>🏁 Falta para sair o resultado final</h2><p class="note" style="margin:0 0 8px"><b>'+(T.length-F.length)+'</b> de '+T.length+' turmas completas. O resultado do ano (boletim, histórico, ata e Censo) só sai com o <b>4º bimestre</b> lançado: aulas dadas, presença e notas ou nível de escrita. Clique na turma para completar'+(anoVer()===2026?' (se a escola ainda usa a planilha de 2026, lance nela; o sistema busca toda noite)':'')+'.</p><div class="tw" style="max-height:340px"><table class="t mcard" id="fe-tab"><thead><tr><th class="l">Turma</th><th>Estudantes</th><th>Aulas dadas<br>no 4º bim</th><th>Sem presença<br>no 4º bim</th><th>Sem nota ou<br>nível no 4º bim</th><th>Com resultado</th></tr></thead><tbody>'+
    F.map(function(q){return '<tr data-fe="'+esc(q.t.id)+'" style="cursor:pointer"><td class="l"><b>'+esc(q.t.nome)+'</b>'+(Object.keys(q.fc).length?'<div class="note">Falta: '+Object.keys(q.fc).map(function(k){return ABF[k]}).join(', ')+'</div>':'')+'</td><td class="c">'+q.n+'</td><td class="c">'+(q.au?'<b style="color:#B42318">falta lançar</b>':'✔')+'</td><td class="c">'+x(q.pr)+'</td><td class="c">'+x(q.nt)+'</td><td class="c">'+q.ok+' de '+q.n+'</td></tr>'}).join('')+'</tbody></table></div>'}
c.addEventListener('click',function(ev){var r=ev.target.closest('[data-fe]');if(r)vai(r.dataset.fe)});
var ri=renderInicio;renderInicio=function(){ri.apply(this,arguments);try{desenha()}catch(e){console.error(e)}};
window.FECHA={semNota:semNota,abreSemNota:abreSemNota,falta:falta,frase:frase,turmas:turmas};
})();
