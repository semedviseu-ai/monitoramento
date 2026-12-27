/* ═════════════ BOLSA FAMÍLIA / SISTEMA PRESENÇA (2.58) — frequência de cada mês dos beneficiários ═════════════
   Regras do Manual do Sistema Presença, versão 5 (nov/2025):
     mínimo por IDADE: 60% de 4 a 6 anos incompletos e 75% de 6 a 18 anos incompletos (p. 34)
     cálculo: dias (ou horas-aula) frequentados × 100 ÷ total do mês (p. 34). Falta justificada continua sendo falta e leva o motivo (ex.: 1a)
     motivos: lista das p. 40 a 43. Na impressão e no Excel sai só o CÓDIGO: há motivos sigilosos.
   O manual não tem envio de frequência por arquivo: a relação serve para digitar no Sistema Presença.
   Fica na ficha do estudante: dc.nis, bf.pbf, bf.mo {mês: motivo}, bf.fm {mês: % informado pela escola quando não há diário}. */
(function(){
'use strict';
var PER=[[2,3],[4,5],[6,7],[8,9],[10,11]],MES=['','Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],BIM=[0,1,1,2,3];
var MOT=[
['1 - Tratamento de doença e de atenção à saúde do estudante','1a|Doença/problemas físicos','1b|Problemas/transtornos psicológicos/mentais','1c|Pós-parto/Pré-natal/TPM','1d|Consultas de rotina/tratamento odontológico'],
['2 - Doença/óbito na família','2a|Doença de pessoa da família','2b|Óbito de pessoa da família'],
['3 - Fatos que impedem o deslocamento/acesso à escola','3a|Enchente','3b|Falta de transporte','3c|Estradas intransitáveis','3d|Violência na área onde mora/no trajeto','3e|Inexistência de pessoa para levar à escola','3f|Grande distância entre a residência e a escola','3g|Outro'],
['4 - Suspensão escolar','4a|Com tarefas domiciliares','4b|Sem tarefas domiciliares'],
['5 - Atividade extraclasse/atividades híbridas','5a|Considerada atividade escolar','5b|Não é considerada como atividade escolar'],
['6 - Preconceito/Discriminação no ambiente escolar/bullying','6a|Preconceito/Discriminação/bullying'],
['7 - Questões sociais, culturais, étnicas ou religiosas','7a|Indígenas','7b|Quilombolas','7c|Circenses','7d|Ciganos','7e|Questões religiosas','7f|Outra'],
['8 - Gravidez','8a|Gravidez de risco','8b|Não é gravidez de risco'],
['9 - Situação de rua','9a|Situação de rua'],
['10 - Trabalho infantil','10a|A escola sabe que conta com a rede de proteção','10b|A escola não sabe se conta com a rede de proteção'],
['11 - Violência no ambiente escolar','11a|Violência no ambiente escolar'],
['12 - Trabalho do adolescente','12a|Emprego formal (a partir de 16 anos)','12b|Estagiário','12c|Trabalho informal','12d|Menor aprendiz'],
['13 - Exploração/Abuso sexual','13a|Exploração/Abuso sexual'],
['14 - Desinteresse/Desmotivação pelos estudos','14a|Desinteresse/Desmotivação pelos estudos'],
['15 - Abandono escolar/Desistência','15a|Abandono escolar/Desistência'],
['16 - Questões socioeconômicas, educacionais e/ou familiares','16a|Separação dos pais','16b|Necessidade de cuidar de familiares','16c|Viagem com a família','16d|Casamento do(a) estudante','16e|Falta de uniforme/calçado/roupa adequada','16f|Pais sem domínio dos filhos/relação familiar precária','16g|Família desconhece as faltas','16h|Negligência dos pais ou responsáveis','16i|Estudante com deficiência sem apoio para permanecer na escola','16j|Escola sem tradutor e intérprete de Libras'],
['17 - Envolvimento com drogas','17a|Envolvimento com drogas'],
['18 - Envolvimento em atos infracionais','18a|Envolvimento em atos infracionais'],
['19 - Violência intrafamiliar','19a|Violência intrafamiliar'],
['20 - Situação coletiva que impede a escola de receber os estudantes','20a|Greve','20b|Calamidade pública/escola usada como abrigo','20c|Escola sem professor','20d|Reforma geral da escola','20e|Escola fechada por situação de violência','20f|Falta de merenda escolar','20g|Outra','20h|Férias'],
['22 - Óbito do estudante','22a|Óbito do estudante'],
['23 - EJA semipresencial','23a|Com acompanhamento regular','23b|Sem acompanhamento regular'],
['24 - Outros','24a|A escola não sabe/não informou o motivo','24b|Não há motivo adequado nesta lista'],
['25 - Problemas na oferta de serviços educacionais','25a|Sem educação infantil no território','25b|Sem ensino fundamental no território','25c|Sem ensino médio no território','25d|Sem serviço para acampados/ciganos/circenses/itinerantes','25e|Sem serviço em internação/privação de liberdade','25f|Sem escola indígena no território','25g|Falta de vaga para a etapa do estudante','25h|Concluiu a etapa e não há oferta da seguinte'],
['26 - Educação bilíngue de surdos e educação especial','26a|Inexistência de educação especial','26b|Sem transporte acessível/gratuidade','26c|Resistência injustificada da família','26d|Sem acessibilidade no ambiente escolar','26e|Escola alega não possuir vaga','26f|Sem escola com intérprete de Libras','26g|Impedimento de longo prazo não permite a frequência'],
['27 - Outras situações específicas','27a|Sem matrícula, encontrado, não quer mais estudar','27d|Transferência em andamento/pendente','27e|Dados errados impedem a identificação']];
var F={p:null,t:'',s:''},D={},L=null,IM=null;
function op(v,t,s){return '<option value="'+esc(v)+'"'+(String(v)===String(s)?' selected':'')+'>'+t+'</option>'}
function motOp(s){return op('','— motivo —',s)+MOT.map(function(g){return '<optgroup label="'+esc(g[0])+'">'+g.slice(1).map(function(x){var y=x.split('|');return op(y[0],y[0]+' - '+esc(y[1]),s)}).join('')+'</optgroup>'}).join('')}
function fic(a){return (S.fichas||{})[a.id]||{}}
function bf(a){return fic(a).bf||{}}
function nisOk(v){v=String(v==null?'':v).replace(/\D/g,'');if(!v||v.length>11)return '';v=('00000000000'+v).slice(-11);var p=[3,2,9,8,7,6,5,4,3,2],s=0;p.forEach(function(x,i){s+=x*+v[i]});var d=11-s%11;if(d>9)d=0;return +v&&d===+v[10]?v:''}
function nis(a){return String((fic(a).dc||{}).nis||'').replace(/\D/g,'')}
function meses(){return PER[F.p].map(function(m){return anoVer()+'-'+('0'+m).slice(-2)})}
function perHoje(){var m=+hojeISO().slice(5,7);return +hojeISO().slice(0,4)!==anoVer()?4:Math.max(0,Math.min(4,Math.floor((m-2)/2)))}
/* idade no último dia do mês */
function minimo(a,mm){if(!isoOk(a.nasc))return null;var u=new Date(+mm.slice(0,4),+mm.slice(5),0).getDate(),fim=mm+'-'+u,i=+fim.slice(0,4)-+a.nasc.slice(0,4);if(fim.slice(5)<a.nasc.slice(5))i--;return i<4||i>=18?0:i<6?60:75}
function mes(a,mm){var t=((D[ESC.codigo+anoVer()]||{}).t||{})[a.turma],o=t&&t.m[mm],v=o&&o.a[a.id],r={mm:mm,min:minimo(a,mm),mo:(bf(a).mo||{})[mm]||'',q:null,n:o?o.n:0},T=v?v[0]+v[1]+v[2]:0,h=(bf(a).fm||{})[mm];
  if(T){r.q=Math.floor(v[0]/T*100+1e-9);r.p=v[0];r.T=T;r.j=v[2];r.ex=v[0]/T*100}else if(h!=null){r.q=+h;r.ex=+h;r.man=1}
  r.bx=r.q!=null&&r.min>0&&r.ex<r.min-1e-9;return r}
function refB(a){var i=BIM[F.p],s=function(l){var t=null;(l||[]).forEach(function(v){if(v!=null)t=(t||0)+(+v||0)});return t},p=ehFinais(a)?s(a.pc[i]):a.p[i],f=ehFinais(a)?s(a.fc[i]):a.f[i];return p==null&&f==null||!((p||0)+(f||0))?'':Math.floor((p||0)/((p||0)+(f||0))*100)+'%'}
function linhas(){var M=meses(),l=[];turmasOrd().forEach(function(t){alunosDa(t.id).forEach(function(a,i){if(!bf(a).pbf)return;var m=M.map(function(x){return mes(a,x)});l.push({a:a,t:t,i:i+1,m:m,ina:inativo(a),bx:m.some(function(x){return x.bx}),sf:!inativo(a)&&m.some(function(x){return x.q==null&&x.min!==0}),sm:m.some(function(x){return x.bx&&!x.mo}),nis:nis(a)})})});return l}
function filtra(l){return l.filter(function(x){return (!F.t||x.t.id===F.t)&&(!F.s||(F.s==='b'?x.bx:F.s==='f'?x.sf:F.s==='m'?x.sm:F.s==='n'?!x.nis:x.ina))})}
function saiu(a){var v=a.mv||{},s=sitAte(a,3);return (s==='T'?'Transferido(a)':s==='D'?'Desistente':'Falecido(a)')+(v.d?' em '+fmtNasc(v.d):'')+(s==='T'&&v.en?' para '+v.en:'')}

/* ---------- quadro na aba Alertas ---------- */
var c=document.createElement('div');c.className='card';c.id='bf-card';c.style.borderLeft='5px solid #1D4ED8';$('#ff-card').insertAdjacentElement('afterend',c);
function quadro(){if(!S||!ESC||!podeFichas()){c.hidden=true;return}c.hidden=false;if(F.p==null)F.p=perHoje();var T=linhas(),l=filtra(T),d=D[ESC.codigo+anoVer()],M=meses(),n={b:0,f:0,m:0,n:0,i:0};T.forEach(function(x){if(x.bx)n.b++;if(x.sf)n.f++;if(x.sm)n.m++;if(!x.nis)n.n++;if(x.ina)n.i++});
  c.innerHTML='<div class="bar" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">🎒 Bolsa Família — Sistema Presença</h2><span class="sp"></span><button class="btn sm" data-bf="imp">📥 Carregar a lista do Sistema Presença</button>'+(podeChamar()?'<button class="btn sm pri" data-bf="busca">⟳ Buscar frequência dos diários</button>':'')+'</div>'+
    '<p class="note" style="margin:4px 0 8px">Frequência de cada mês dos beneficiários, para digitar no Sistema Presença. O mínimo é pela <b>idade</b>: 60% de 4 e 5 anos e 75% de 6 a 17 anos. Aqui a falta justificada <b>conta como falta</b> e precisa do motivo (doença é 1a). '+(d?'Diários consultados às '+new Date(d.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.':'Sem diário, escreva o percentual do mês no quadradinho.')+'</p>'+
    (T.length?'<div class="params"><label>Período<select data-bff="p">'+PER.map(function(p,i){return op(i,MES[p[0]]+'/'+MES[p[1]]+' de '+anoVer(),F.p)}).join('')+'</select></label><label>Turma<select data-bff="t">'+op('','Todas',F.t)+turmasOrd().map(function(t){return op(t.id,esc(t.nome),F.t)}).join('')+'</select></label><label>Mostrar<select data-bff="s">'+op('','Todos ('+T.length+')',F.s)+op('b','Abaixo do mínimo ('+n.b+')',F.s)+op('m','Abaixo e sem motivo ('+n.m+')',F.s)+op('f','Falta frequência ('+n.f+')',F.s)+op('n','Sem NIS ('+n.n+')',F.s)+op('i','Saíram da escola ('+n.i+')',F.s)+'</select></label></div>'+
      '<div class="bar" style="gap:8px;margin:8px 0"><b>'+l.length+' beneficiário(s)</b><span class="sp"></span><button class="btn sm" data-bf="xls">⬇ Excel</button><button class="btn sm" data-bf="print">🖨 Relação</button></div>'+
      '<div class="tw" style="max-height:460px;overflow:auto"><table class="t mcard"><thead><tr><th class="l">Turma</th><th class="l">Estudante</th><th>NIS</th>'+M.map(function(m){return '<th>'+MES[+m.slice(5)]+'</th><th class="l">Motivo</th>'}).join('')+'<th title="Frequência do bimestre no monitoramento. Só para comparar: não é a do mês.">'+(BIM[F.p]+1)+'º bim.</th></tr></thead><tbody>'+
      l.map(function(x){return '<tr><td class="l">'+esc(x.t.nome)+'</td><td class="l"><b>'+esc(x.a.nome)+'</b>'+(x.ina?'<br><span class="chip a">'+esc(saiu(x.a))+'</span>':'')+'</td><td class="c">'+(x.nis||'<button class="btn sm" data-bfn="'+x.a.id+'">informar</button>')+'</td>'+x.m.map(function(m){
        return '<td class="c">'+(m.min===0?'<span class="note" title="Fora da faixa de 4 a 17 anos">não se aplica</span>':m.p!=null?'<b title="'+m.p+' de '+m.T+(m.j?' · '+m.j+' falta(s) justificada(s)':'')+'"'+(m.bx?' style="color:#B42318"':'')+'>'+m.q+'%</b><br><span class="note">'+m.p+' de '+m.T+(m.j?' · '+m.j+' just.':'')+'</span>':'<input type="number" min="0" max="100" step="1" data-bfm="'+x.a.id+'" data-m="'+m.mm+'" value="'+(m.q==null?'':m.q)+'" style="width:64px;'+(m.bx?'color:#B42318;font-weight:700':'')+'" title="Percentual do mês informado pela escola">')+(m.min==null?'<br><span class="chip a">sem nascimento</span>':'')+'</td>'+
          '<td class="l">'+(m.bx||m.mo?'<select data-bfo="'+x.a.id+'" data-m="'+m.mm+'" style="max-width:190px">'+motOp(m.mo)+'</select>':'')+'</td>'}).join('')+'<td class="c note">'+(refB(x.a)||'–')+'</td></tr>'}).join('')+'</tbody></table></div>'
    :'<p class="note" style="margin:0">Nenhum beneficiário marcado. No Sistema Presença, entre em <b>Relatórios → Lista de Estudantes PBF → Gerar CSV</b>, baixe em <b>Arquivos Gerados</b>, extraia da pasta compactada e carregue aqui. O sistema acha os estudantes desta escola, preenche o NIS e marca o Bolsa Família.</p>')}
function guarda(id,fn){var f=fichaDe(id,true);fn(f);tocaF(f);salvar()}
function mapa(id,k,mm,v){guarda(id,function(f){f.bf=f.bf||{};var o=f.bf[k]=f.bf[k]||{};if(v==='')delete o[mm];else o[mm]=v;if(!Object.keys(o).length)delete f.bf[k]})}
c.addEventListener('change',function(ev){var e=ev.target,k=e.dataset;if(k.bff){F[k.bff]=k.bff==='p'?+e.value:e.value;quadro()}
  else if(k.bfo){mapa(k.bfo,'mo',k.m,e.value);quadro()}
  else if(k.bfm){var v=e.value.trim();if(v!==''&&!(+v>=0&&+v<=100)){toast('Escreva um percentual de 0 a 100.');e.value='';return}mapa(k.bfm,'fm',k.m,v===''?'':Math.floor(+v));quadro()}});
c.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;if(b.dataset.bfn){var a=alunoDe(b.dataset.bfn),v=prompt('NIS de '+a.nome+' (11 números):','');if(v==null||!v.trim())return;v=nisOk(v);if(!v){toast('NIS inválido. Confira os 11 números.');return}guarda(a.id,function(f){f.dc=f.dc||{};f.dc.nis=v});quadro()}
  else if(b.dataset.bf==='busca')busca(b);else if(b.dataset.bf==='imp')arq.click();else if(b.dataset.bf==='xls')excel();else if(b.dataset.bf==='print')imprime()});
async function busca(b){var e=ESC.codigo,an=anoVer();b.disabled=true;b.textContent='Buscando…';try{var r=await chamar({acao:'presencaMes',escola:e,ano:an});D[e+an]=r;
    if(ESC&&ESC.codigo===e)toast(!Object.keys(r.t).length?'Nenhuma turma desta escola usa o diário em '+an+'.':r.falta?'Ainda faltam '+r.falta+' turma(s). Clique de novo para continuar.':'Frequência dos diários atualizada.',5000)}
  catch(x){toast(/desconhecida|inválida/i.test(x.message)?'A central ainda não tem esta consulta. A SEMED precisa atualizar o Apps Script.':'Não deu para buscar: '+x.message,6000)}quadro()}

/* ---------- lista do Sistema Presença ---------- */
var arq=document.createElement('input');arq.type='file';arq.accept='.csv,.xlsx,.xls';arq.hidden=true;arq.id='bf-arq';document.body.appendChild(arq);
var dl=document.createElement('dialog');dl.id='dlg-bf';dl.style.cssText='max-width:860px;width:95vw;border:0;border-radius:12px;padding:18px';document.body.appendChild(dl);
function dataDe(v){if(typeof v==='number'){var o=XLSX.SSF.parse_date_code(v);return o?o.y+'-'+('0'+o.m).slice(-2)+'-'+('0'+o.d).slice(-2):''}var s=String(v||'').trim(),m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2):isoOk(s.slice(0,10))?s.slice(0,10):''}
function parec(a,b){var f=function(s){return norm(s).replace(/[^A-Z ]/g,'').split(' ').filter(function(x){return x&&!/^(DA|DE|DO|DAS|DOS|E)$/.test(x)})},x=f(a),y=f(b);if(!x.length||x[0]!==y[0])return false;var c=x.slice(1).filter(function(w){return y.indexOf(w,1)>0}).length;return c>0}
function le(buf,nome){var wb,u=new Uint8Array(buf);if(/\.csv$/i.test(nome)){var s;try{s=new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){s=new TextDecoder('windows-1252').decode(u)}wb=XLSX.read(s.replace(/^\uFEFF/,''),{type:'string',raw:true})}else wb=XLSX.read(u,{type:'array'});
  var R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''}),h=-1,ix={};
  for(var i=0;i<Math.min(R.length,30)&&h<0;i++){var x=R[i].map(norm);if(x.some(function(v){return /^NIS/.test(v)})&&x.some(function(v){return /NOME D[OA].*(ALUN|ESTUDANTE)/.test(v)}))h=i}
  if(h<0)throw new Error('não achei as colunas NIS e Nome do Aluno. Use o relatório "Lista de Estudantes PBF".');
  R[h].map(norm).forEach(function(v,j){var k=/^NIS/.test(v)&&!/RESP/.test(v)?'nis':/NOME D[OA].*(ALUN|ESTUDANTE)/.test(v)?'nome':/NASC/.test(v)?'nasc':/^SITUACAO/.test(v)?'sit':/INEP/.test(v)?'inep':/^(NOME DA )?ESCOLA/.test(v)?'esc':/^SERIE/.test(v)?'serie':'';if(k&&ix[k]==null)ix[k]=j});
  var vis={},out=[],mau=0;R.slice(h+1).forEach(function(r){var g=function(k){return ix[k]==null?'':r[ix[k]]},no=norm(g('nome'));if(!no)return;var n=nisOk(g('nis'));if(!n)mau++;var o={nis:n,nome:no,nasc:dataDe(g('nasc')),sit:String(g('sit')||''),inep:String(g('inep')||'').replace(/\D/g,''),esc:String(g('esc')||''),serie:String(g('serie')||'')},k=n||no+o.nasc;if(vis[k]!=null){out[vis[k]]=o;return}vis[k]=out.push(o)-1});
  if(!out.length)throw new Error('o arquivo não tem estudantes.');return {l:out,mau:mau,nome:nome}}
function cruza(X){var A=S.alunos.filter(function(a){var t=turmaDe(a.turma);return t&&alunosDa(t.id).indexOf(a)>=0&&turmasOrd().indexOf(t)>=0}),pN={},pC={},pD={},meu=inepEsc().inep,R={ok:[],du:[],fora:[],mud:[],sobra:[]},us={};
  var add=function(o,k,a){(o[k]=o[k]||[]).push(a)},viv=function(l){var v=(l||[]).filter(function(a){return !inativo(a)});return v.length?v:l||[]};
  A.forEach(function(a){var n=nis(a);if(n)add(pN,n,a);if(isoOk(a.nasc)){add(pC,norm(a.nome)+a.nasc,a);add(pD,a.nasc,a)}});var pNome={};A.forEach(function(a){add(pNome,norm(a.nome),a)});
  X.l.forEach(function(o){var v=o.nis?viv(pN[o.nis]):[],d='';if(!v.length)v=viv(pC[o.nome+o.nasc]);
    if(!v.length){v=viv((pD[o.nasc]||[]).filter(function(a){return parec(a.nome,o.nome)}));d='mesma data de nascimento e nome parecido'}
    if(!v.length){v=viv(pNome[o.nome]);d='mesmo nome, nascimento diferente ('+(fmtNasc(o.nasc)||'vazio')+')'}
    if(v.length===1&&!us[v[0].id]){var a=v[0],n=nis(a);us[a.id]=1;if(!d&&n&&o.nis&&n!==o.nis)d='NIS diferente do que está na ficha ('+n+')';(d?R.du:R.ok).push({o:o,a:a,d:d});if(!inativo(a)&&meu&&o.inep!==meu)R.mud.push({o:o,a:a})}
    else if(v.length>1)v.slice(0,6).forEach(function(a){R.du.push({o:o,a:a,d:v.length+' estudantes parecidos: marque só o certo'})});
    else if(meu&&o.inep===meu)R.fora.push(o)});
  A.forEach(function(a){if(bf(a).pbf&&!inativo(a)&&!us[a.id])R.sobra.push(a)});R.meu=meu;R.X=X;return R}
function tab(t,cab,l){return l.length?'<details style="margin:8px 0"'+(l.length<13?' open':'')+'><summary><b>'+t+' ('+l.length+')</b></summary><div class="tw" style="max-height:220px;overflow:auto"><table class="t"><thead><tr>'+cab.map(function(x){return '<th class="l">'+x+'</th>'}).join('')+'</tr></thead><tbody>'+l.join('')+'</tbody></table></div></details>':''}
function td(){return '<tr>'+[].slice.call(arguments).map(function(x){return '<td class="l" style="white-space:normal">'+x+'</td>'}).join('')+'</tr>'}
function resumo(){var R=IM;dl.innerHTML='<h3 style="margin:0 0 4px">📥 Lista do Sistema Presença</h3><p class="note" style="margin:0 0 8px">'+esc(R.X.nome)+' · '+R.X.l.length+' beneficiário(s) no arquivo'+(R.X.mau?' · '+R.X.mau+' com NIS inválido (não será gravado)':'')+' · escola: '+esc(ESC.nome)+(R.meu?' (INEP '+R.meu+')':' <b>sem INEP informado</b>')+'</p>'+
    '<div class="card" style="padding:10px 12px"><b>'+R.ok.length+'</b> estudante(s) desta escola encontrados pelo NIS ou pelo nome e nascimento. Ao confirmar, o sistema marca o Bolsa Família e preenche o NIS de quem não tem.</div>'+
    tab('Confira antes de aceitar',['','No Sistema Presença','Na escola','Por quê'],R.du.map(function(x,i){return td('<input type="checkbox" data-bfd="'+i+'">',esc(x.o.nome)+'<br>'+(fmtNasc(x.o.nasc)||'–'),esc(x.a.nome)+'<br>'+(fmtNasc(x.a.nasc)||'–')+' · '+esc(turmaDe(x.a.turma).nome),esc(x.d))}))+
    tab('Estudam aqui, mas no Sistema Presença estão em outro lugar: transferir',['Estudante','NIS','Situação lá','Escola lá'],R.mud.map(function(x){return td(esc(x.a.nome),x.o.nis||'–',esc(x.o.sit||'–'),esc(x.o.esc||'–'))}))+
    tab('Estão nesta escola no Sistema Presença, mas não achei na matrícula',['Nome','Nascimento','NIS','Situação lá'],R.fora.map(function(o){return td(esc(o.nome),fmtNasc(o.nasc)||'–',o.nis||'–',esc(o.sit||'–'))}))+
    tab('Marcados aqui como Bolsa Família, mas fora da lista',['Estudante','Turma'],R.sobra.map(function(a){return td(esc(a.nome),esc(turmaDe(a.turma).nome))}))+
    '<div class="row"><button class="btn" data-b="x">Cancelar</button>'+(R.mud.length+R.fora.length?'<button class="btn" data-b="aj">⬇ Excel do que ajustar</button>':'')+'<button class="btn pri" data-b="ok">Confirmar</button></div>'}
arq.onchange=function(){var f=arq.files[0];arq.value='';if(!f)return;if(/\.zip$/i.test(f.name)){toast('Extraia o arquivo da pasta compactada primeiro.');return}f.arrayBuffer().then(function(b){L=le(b,f.name);abre()}).catch(function(e){toast('Não deu para ler: '+e.message,7000)})};
function abre(){IM=cruza(L);resumo();dl.showModal()}
dl.addEventListener('click',function(ev){var b=ev.target.closest('[data-b]');if(!b)return;var k=b.dataset.b;if(k==='x')dl.close();else if(k==='aj')ajustar();else{
    var l=IM.ok.concat([].slice.call(dl.querySelectorAll('[data-bfd]:checked')).map(function(e){return IM.du[+e.dataset.bfd]})),n=0,feito={};
    l.forEach(function(x){var ch='o'+x.o.nome+x.o.nasc+x.o.nis;if(feito[x.a.id]||feito[ch])return;feito[x.a.id]=feito[ch]=1;var at=nis(x.a),nv=x.o.nis&&at!==x.o.nis;if(bf(x.a).pbf&&!nv)return;n++;var f=fichaDe(x.a.id,true);f.bf=f.bf||{};f.bf.pbf=1;if(nv){f.dc=f.dc||{};f.dc.nis=x.o.nis}tocaF(f)});
    if(n)salvar();dl.close();quadro();toast(l.length+' beneficiário(s) marcados'+(n<l.length?' ('+(l.length-n)+' já estavam)':'')+'.')}});

/* ---------- Excel e impressão ---------- */
function baixa(nome,abas){var wb=XLSX.utils.book_new();abas.forEach(function(x){var ws=XLSX.utils.aoa_to_sheet(x[1]);ws['!cols']=x[1][0].map(function(_,j){return {wch:Math.min(45,Math.max.apply(null,x[1].map(function(r){return String(r[j]==null?'':r[j]).length}))+2)}});XLSX.utils.book_append_sheet(wb,ws,x[0])});XLSX.writeFile(wb,nome+'.xlsx')}
function arqN(){return norm(ESC.nome).replace(/[^A-Z0-9]+/g,'_').slice(0,40)}
function ajustar(){var R=IM,h=['NIS','INEP novo','Estudante','Nascimento','Situação no Sistema Presença','Escola no Sistema Presença'];baixa('Sistema_Presenca_ajustes_'+arqN(),[['Trazer para esta escola',[h].concat(R.mud.map(function(x){return [x.o.nis,R.meu,x.a.nome,fmtNasc(x.a.nasc)||'',x.o.sit,x.o.esc]}))],['Não achados na matrícula',[['NIS','Estudante','Nascimento','Situação no Sistema Presença']].concat(R.fora.map(function(o){return [o.nis,o.nome,fmtNasc(o.nasc)||'',o.sit]}))]])}
function excel(){var l=filtra(linhas());if(!l.length){toast('Nada para exportar.');return}var M=meses(),i=inepEsc().inep,h=['INEP','Escola','Turma','Estudante','Nascimento','NIS'];M.forEach(function(m){var n=MES[+m.slice(5)];h.push(n+' - mínimo %',n+' - frequência %',n+' - código do motivo')});h.push('Observação');
  baixa('Sistema_Presenca_'+arqN()+'_'+M[0]+'_'+M[1].slice(5),[['Frequência',[h].concat(l.map(function(x){var r=[i,ESC.nome,x.t.nome,x.a.nome,fmtNasc(x.a.nasc)||'',x.nis];x.m.forEach(function(m){r.push(m.min||'',m.min===0?'':m.q==null?'':m.q,m.bx?m.mo:'')});r.push(x.ina?saiu(x.a):'');return r}))]])}
function folhas(l){var M=meses(),pg=[],r=l.slice(),n=0;pg.push(r.splice(0,20));while(r.length)pg.push(r.splice(0,25));
  return pg.map(function(p,k){return '<div class="fd landscape ata fff">'+(k?'<div class="ac"><b>'+esc(ESC.nome||'')+'</b> — Frequência para o Sistema Presença — '+MES[PER[F.p][0]]+'/'+MES[PER[F.p][1]]+' de '+anoVer()+'</div>':
      '<div class="dcab"><img src="'+DOC_BRASAO+'" class="d1"><div>PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO<br><span>'+esc(ESC.nome||'')+(inepEsc().inep?' — INEP '+inepEsc().inep:'')+'</span></div><img src="'+DOC_SEMED+'" class="d2"></div><h1>FREQUÊNCIA PARA O SISTEMA PRESENÇA – '+(MES[PER[F.p][0]]+'/'+MES[PER[F.p][1]]).toUpperCase()+' DE '+anoVer()+'</h1><p class="aj">Percentual de dias ou horas-aula frequentados em cada mês. Mínimo: 60% de 4 a 6 anos incompletos e 75% de 6 a 18 anos incompletos. O código do motivo é o da lista do Manual do Sistema Presença.</p>')+
    '<table class="at"><thead><tr><th style="width:8mm">Nº</th><th style="width:30mm">Turma</th><th>Estudante</th><th style="width:20mm">Nascimento</th><th style="width:27mm">NIS</th>'+M.map(function(m){return '<th style="width:21mm">'+MES[+m.slice(5)]+'</th><th style="width:15mm">Motivo</th>'}).join('')+'<th style="width:42mm">Observação</th></tr></thead><tbody>'+
    p.map(function(x){n++;return '<tr><td>'+n+'</td><td>'+esc(x.t.nome)+'</td><td class="l">'+esc(x.a.nome)+'</td><td>'+(fmtNasc(x.a.nasc)||'–')+'</td><td>'+(x.nis||'')+'</td>'+x.m.map(function(m){return '<td>'+(m.min===0?'–':m.q==null?'':'<b>'+m.q+'%</b>'+(m.bx?' ▼':''))+'</td><td>'+(m.bx?esc(m.mo):'')+'</td>'}).join('')+'<td class="l" style="white-space:normal;font-size:8pt">'+(x.ina?esc(saiu(x.a)):'')+'</td></tr>'}).join('')+'</tbody></table>'+
    (k===pg.length-1?'<p class="aj" style="margin-top:2mm">▼ abaixo do mínimo da idade. Espaço em branco: frequência ainda não lançada.</p>':'')+
    '<div class="drod">Folha '+(k+1)+' de '+pg.length+' · documento com dados pessoais de crianças e adolescentes: uso restrito</div></div>'}).join('')}
function imprime(){var l=filtra(linhas());if(!l.length){toast('Nenhum beneficiário neste filtro.');return}$('#print').innerHTML=folhas(l);setTimeout(function(){window.print()},200)}

var ra=renderAlertas;renderAlertas=function(){ra.apply(this,arguments);if(F.t&&!turmasOrd().some(function(t){return t.id===F.t}))F.t='';try{quadro()}catch(e){console.error(e)}};
$('#al-turma').onchange=renderAlertas;$('#al-tipo').onchange=renderAlertas;
window.BOLSA={D:D,F:F,le:le,cruza:cruza,linhas:linhas,quadro:quadro,mes:mes,nisOk:nisOk,abrir:function(x){L=x;abre()}};
})();
