/* ═════════════ DECLARAÇÕES E ATA DE RESULTADOS FINAIS (2.47) — todas as etapas ═════════════
   Carregado depois do documentos.js; os documentos aparecem na aba 📄 Documentos.
   O texto sai pronto com o que está no sistema. O sistema recusa a declaração que a situação do estudante não permite. */
(function(){
'use strict';
var K=window.DOCS_CICLO,A=K.AUTO,V=K.AVISO,M=K.M,F=K.F,DD=K.DD;
K.DOCS.unshift(['dmat','Declaração de matrícula','portrait','est'],['dfreq','Declaração de frequência','portrait','est'],['dbf','Declaração de matrícula e frequência (Bolsa Família)','portrait','est'],['dtransf','Declaração de transferência','portrait','est'],['dconc','Declaração de conclusão','portrait','est'],['dvaga','Declaração de vaga','portrait','avulso'],['ata','Ata de resultados finais','landscape','turma']);
var FINS=['','Programa Bolsa Família','transporte escolar','comprovação no trabalho do responsável','benefício do INSS','matrícula em outro curso ou atividade'];
var MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],DIAS=['','primeiro','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove','vinte','vinte e um','vinte e dois','vinte e três','vinte e quatro','vinte e cinco','vinte e seis','vinte e sete','vinte e oito','vinte e nove','trinta','trinta e um'];
function g(x,f,m){return x.a.sexo==='F'?f:x.a.sexo==='M'?m:m+'(a)'}
function longa(d){return d.getDate()+(d.getDate()===1?'º':'')+' de '+MES[d.getMonth()]+' de '+d.getFullYear()}
function etapa(n){return ehInf(n)?INF_NOMES[n]+' da Educação Infantil':ehEJA(n)?(n-10)+'ª etapa da Educação de Jovens e Adultos (EJA)':n?n+'º ano do Ensino Fundamental':'______ ano'}
function prox(n){return n===-1?etapa(1):n===9||n===14?'a 1ª série do Ensino Médio':etapa(n+1)}
function o(n){return ehEJA(n)?'a ':'o '}
function oo(n){return ehInf(n)?(/^Creche/.test(INF_NOMES[n])?'a ':'o '):o(n)}
function proxO(n){return n===9||n===14?prox(n):oo(n===-1?1:n+1)+prox(n)}
function em(s){return s.replace(/^o /,'no ').replace(/^a /,'na ')}
function de(s){return s.replace(/^o /,'do ').replace(/^a /,'da ')}
function turno(t){var s=norm(t.turno);return /MANH|MATUT/.test(s)?', no turno da manhã':/TARDE|VESPERT/.test(s)?', no turno da tarde':/NOITE|NOTURN/.test(s)?', no turno da noite':/INTEGRAL/.test(s)?', em tempo integral':''}
function pessoa(x){var a=x.a,f=x.f,s='**'+a.nome+'**',s0=s,p=[f.mae,f.pai].filter(Boolean),cpf=K.val(x,'cpf');
  if(isoOk(a.nasc))s+=', '+g(x,'nascida','nascido')+' em '+fmtNasc(a.nasc);if(cpf)s+=', CPF nº '+cpf;if(p.length)s+=', '+g(x,'filha','filho')+' de '+p.join(' e de ');return s===s0?s+' ':s+', '}
function nis(x){return String(K.val(x,'nis')||'').replace(/\D/g,'')}
/* 2.67: situação no dia da emissão — 'fut' ano que vem · 'curso' estudando · 'fim' resultado lançado ou ano encerrado · 'saiu' T ou D */
function momento(x){var h=new Date().getFullYear(),s=mvSaida(x.a);return /^[TDF]$/.test(s)?'saiu':x.ano>h?'fut':x.ano<h||fechou(x)?'fim':'curso'}
/* "frequentando as aulas": já vem marcado quando há presença no último bimestre lançado ou a partir de março; a escola pode desmarcar */
function freqta(x){var k=x.a.id,B,u;if(DD.frq&&DD.frq[k]!=null)return DD.frq[k];B=bims(x).filter(function(b){return b.q!=null});u=B[B.length-1];return u?u.p>0:new Date().getMonth()>1}
function cursa(x){return momento(x)==='curso'&&freqta(x)?' e frequentando as aulas até a presente data':''}
function saida(x){var d=dataSaida(x.a);return d?' até '+fmtNasc(d):''}
function escola(){return '**'+(ESC.nome||'')+'**'}
function fim(){return DD.fim?' Esta declaração é emitida a pedido da parte interessada, para fins de '+(/^Programa/.test(DD.fim)?'acompanhamento no '+DD.fim:DD.fim)+'.':''}
var PORV='\n\nPor ser verdade, firmamos a presente declaração.';
function ok(x){return ['AP','CONC'].indexOf(sitFinal(x.a))>=0}
function fechou(x){return ['AP','CONC','RN','RF','RET'].indexOf(sitFinal(x.a))>=0}
/* frequência por bimestre: anos finais somam as horas-aula de todos os componentes */
function bims(x){var a=x.a,fin=ehFinais(a);return [0,1,2,3].map(function(i){var p=fin?somaB(a.pc[i]):a.p[i],f=fin?somaB(a.fc[i]):a.f[i];return {p:p,f:f,q:p==null&&f==null?null:freqBim(a,i)}})}

A.v_data=function(){return longa(new Date())};
A.e_dirn=function(x){return x.de.diretor||''};
A.v_txt=function(x){var a=x.a,n=x.n,hoje=new Date().getFullYear();
  if(DD.doc==='dmat'){var fut=x.ano>hoje,q=', '+em(oo(n)+etapa(n))+', turma '+(x.t.nome||'______')+turno(x.t);
    return 'Declaramos, para os devidos fins, que '+pessoa(x)+''+(fut?'encontra-se '+g(x,'matriculada','matriculado')+' nesta escola, '+escola()+q+', para o ano letivo de '+x.ano:fechou(x)?'esteve regularmente '+g(x,'matriculada','matriculado')+' nesta escola, '+escola()+', e cursou'+q.replace(/^, n([oa]) /,' $1 ')+', no ano letivo de '+x.ano:(momento(x)==='curso'?'está':'esteve')+' regularmente '+g(x,'matriculada','matriculado')+cursa(x)+' nesta escola, '+escola()+q+', no ano letivo de '+x.ano)+'.'+fim()+PORV}
  if(DD.doc==='dfreq'){var B=bims(x),u=-1;B.forEach(function(b,i){if(b.q!=null)u=i});
    return 'Declaramos, para os devidos fins, que '+pessoa(x)+''+(momento(x)==='curso'?'está '+g(x,'matriculada','matriculado')+cursa(x):momento(x)==='saiu'?'esteve '+g(x,'matriculada','matriculado')+saida(x):'esteve '+g(x,'matriculada','matriculado'))+' nesta escola, '+escola()+', '+em(oo(n)+etapa(n))+', turma '+(x.t.nome||'______')+turno(x.t)+', no ano letivo de '+x.ano+', com frequência de **'+(x.c.fg==null?'____':f1(x.c.fg))+'%**, conforme os registros da escola até o '+(u<0?'__':u+1)+'º bimestre.'+fim()+PORV}
  if(DD.doc==='dbf'){var Q=bims(x),w=-1,ni=nis(x),mo=momento(x);Q.forEach(function(b,i){if(b.q!=null)w=i});
    return 'Declaramos, para fins de acompanhamento da frequência escolar no **Programa Bolsa Família**, que '+(ni?pessoa(x).replace(/,? $/,', ')+'NIS nº '+ni+', ':pessoa(x))+(mo==='curso'?'está '+g(x,'matriculada','matriculado')+cursa(x):mo==='fut'?'encontra-se '+g(x,'matriculada','matriculado'):'esteve '+g(x,'matriculada','matriculado')+(mo==='saiu'?saida(x):''))+' nesta escola, '+escola()+', '+em(oo(n)+etapa(n))+', turma '+(x.t.nome||'______')+turno(x.t)+(mo==='fut'?', para o ano letivo de ':', no ano letivo de ')+x.ano+(x.c.fg==null||w<0?'':', com frequência de **'+f1(x.c.fg)+'%**'+(mo==='fim'&&w===3?' no ano':' nos registros da escola até o '+(w+1)+'º bimestre'))+'.'+PORV}
  if(DD.doc==='dtransf'){var m=a.mv||{},ap=ok(x),rep=fechou(x)&&!ap;
    return 'Declaramos, para fins de transferência, que '+pessoa(x)+''+(fechou(x)?'cursou '+oo(n)+etapa(n)+', turma '+(x.t.nome||'______')+', no ano letivo de '+x.ano+', nesta escola, '+escola()+', e está '+g(x,'apta','apto')+' a cursar '+(rep?'novamente '+oo(n)+etapa(n):proxO(n)):'estava '+g(x,'matriculada','matriculado')+' nesta escola, '+escola()+', '+em(oo(n)+etapa(n))+', turma '+(x.t.nome||'______')+', no ano letivo de '+x.ano+', e está '+g(x,'apta','apto')+' a prosseguir os estudos '+em(oo(n)+etapa(n)))+'.'+
      (m.dt==='REDE'&&m.en?' Escola de destino informada: '+m.en+'.':'')+'\n\n'+(ehInf(n)?'A documentação escolar será entregue no prazo de 30 (trinta) dias, período em que esta declaração a substitui':'O histórico escolar será entregue no prazo de 30 (trinta) dias, período em que esta declaração o substitui')+' para fins de matrícula.'}
  if(DD.doc==='dconc')return 'Declaramos, para os devidos fins, que '+pessoa(x)+'concluiu nesta escola, '+escola()+', no ano letivo de '+x.ano+', '+(n===9?'o 9º ano e, com ele, o **Ensino Fundamental**':n===14?'a 4ª etapa da EJA e, com ela, o **Ensino Fundamental**':oo(n)+etapa(n))+', com resultado final **'+(ehCiclo(a)?'PROGRESSÃO':g(x,'APROVADA','APROVADO').toUpperCase())+'**, e está '+g(x,'apta','apto')+' a cursar '+proxO(n)+'.'+fim()+PORV;
  if(DD.doc==='dvaga')return 'Declaramos, para os devidos fins, que esta escola, '+escola()+', dispõe de vaga para **____________________________________________**, no ______ ano do Ensino Fundamental, turno ______________, no ano letivo de '+(new Date().getMonth()>=9?hoje+1:hoje)+'.\n\nA vaga fica reservada por 10 (dez) dias, a contar desta data. A matrícula será feita com a apresentação dos documentos exigidos, inclusive a declaração de transferência ou o histórico escolar da escola de origem.';
  return ''};

/* o que impede ou merece atenção antes de assinar */
function falta(x){var l=[];if(!isoOk(x.a.nasc))l.push('data de nascimento');if(!x.f.mae&&!x.f.pai)l.push('filiação');if(!x.a.sexo)l.push('sexo');return l.length?[{t:'Falta na ficha: '+l.join(', ')+'. O texto sai sem essa informação.'}]:[]}
function semAno(x){return x.n==null?[{t:'O ano de estudo não está informado (aba Turmas e estudantes).',trava:1}]:[]}
V.dmat=function(x){var s=mvSaida(x.a);return semAno(x).concat(/^[TDF]$/.test(s)?[{t:'Situação: '+NOME_SIT[s]+'. Não cabe declarar matrícula.'+(s==='T'?' Use a Declaração de transferência.':''),trava:1}]:[],falta(x))};
V.dfreq=function(x){return semAno(x).concat(mvSaida(x.a)==='F'?[{t:'Situação: Falecido(a).',trava:1}]:[],x.c.fg==null?[{t:'Não há frequência lançada para este estudante em '+x.ano+'.',trava:1}]:[],/^[TD]$/.test(mvSaida(x.a))?[{t:'Situação: '+NOME_SIT[mvSaida(x.a)]+'. A frequência vale até a saída.'}]:[],falta(x))};
V.dbf=function(x){var s=mvSaida(x.a);return semAno(x).concat(s==='F'?[{t:'Situação: Falecido(a).',trava:1}]:[],/^[TD]$/.test(s)?[{t:'Situação: '+NOME_SIT[s]+'. A declaração sai no passado ("esteve matriculado").'}]:[],nis(x)?[]:[{t:'Falta o NIS. Informe em Alertas → Bolsa Família ou na Ficha de identificação. O texto sai sem o número.'}],x.c.fg==null?[{t:'Ainda não há frequência lançada em '+x.ano+'. A declaração sai sem o percentual.'}]:[],falta(x))};
V.dtransf=function(x){var s=mvSaida(x.a);return semAno(x).concat(s==='F'||s==='D'?[{t:'Situação: '+NOME_SIT[s]+'. Corrija a situação antes de emitir a transferência.',trava:1}]:s!=='T'?[{t:'O estudante ainda não está marcado como transferido (T) em Lançamentos.'}]:[],falta(x))};
V.dconc=function(x){var s=sitFinal(x.a);return semAno(x).concat(ok(x)?[]:[{t:s==='CURS'?'O ano letivo ainda não tem resultado final para este estudante.':'Resultado final: '+resTxt(x.a,s)+'. Não cabe declaração de conclusão.',trava:1}],falta(x))};
V.ata=function(x){var c=alunosDa(x.t.id).filter(function(a){return sitFinal(a)==='CURS'}).length;return c?[{t:c+' estudante(s) sem resultado final. A ata sai marcada como PRÉVIA até tudo ser lançado.'}]:[]};

function negrito(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}
function cab(){return '<div class="dcab"><img src="'+DOC_BRASAO+'" class="d1"><div>PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO<br><span>Departamento de Ensino da Educação Básica</span></div><img src="'+DOC_SEMED+'" class="d2"></div>'}
function linEsc(){return '<div class="desc"><b>'+esc(ESC.nome||'')+'</b><span>INEP: '+esc(inepTexto())+(ESC.localidade||ESC.polo?' &nbsp;·&nbsp; '+esc(ESC.localidade||ESC.polo):'')+'</span></div>'}
function assina(x,l){return '<div class="dass">'+l.map(function(q){return '<div>'+F(x,q[0],'display:block;border:0;text-align:center;font-weight:700')+q[1]+'</div>'}).join('')+'</div>'}
function decl(tit,meio){return function(x){var rod=x.cod?'ID do estudante: '+esc(x.cod)+' &nbsp;·&nbsp; ':'';
  return K.pg('portrait','dec','<img class="wm" src="'+DOC_BRASAO+'">'+cab()+linEsc()+'<h1>'+tit+'</h1><div class="dc b dt" contenteditable="plaintext-only" data-k="v_txt">'+negrito(K.val(x,'v_txt'))+'</div>'+(meio?meio(x):'')+
    '<p class="ddt">Viseu-PA, '+F(x,'v_data','min-width:50mm')+'.</p>'+assina(x,[['e_dirn','Diretor(a) / Responsável pela escola'],['e_secn','Secretário(a) Escolar']])+'<div class="drod">'+rod+'Emitida pelo Monitoramento Escolar – SEMED Viseu em '+fmtNasc(hojeISO())+'. Válida com assinatura e carimbo da escola.</div>')}}
M.dmat=decl('DECLARAÇÃO DE MATRÍCULA');M.dtransf=decl('DECLARAÇÃO DE TRANSFERÊNCIA');M.dconc=decl('DECLARAÇÃO DE CONCLUSÃO');M.dvaga=decl('DECLARAÇÃO DE VAGA');
function tabFreq(x){var B=bims(x),P=0,T=0,un=ehFinais(x.a)?'Horas-aula registradas':'Dias letivos registrados';B.forEach(function(b){P+=b.p||0;T+=b.f||0});
  var tr=function(r,p,f,q){return '<tr><th>'+r+'</th><td>'+(p==null&&f==null?'–':(p||0)+(f||0))+'</td><td>'+(p==null?'–':p)+'</td><td>'+(f==null?'–':f)+'</td><td>'+(q==null?'–':f1(q)+'%')+'</td></tr>'};
  return '<table class="dfr"><tr><th>Bimestre</th><th>'+un+'</th><th>Presenças</th><th>Faltas</th><th>Frequência</th></tr>'+B.map(function(b,i){return momento(x)!=='fim'&&b.p==null&&b.f==null?'':tr((i+1)+'º',b.p,b.f,b.q)}).join('')+tr('Total',P+T?P:null,P+T?T:null,x.c.fg)+'</table>'}
M.dfreq=decl('DECLARAÇÃO DE FREQUÊNCIA',tabFreq);M.dbf=decl('DECLARAÇÃO DE MATRÍCULA E FREQUÊNCIA',function(x){return x.c.fg==null?'':tabFreq(x)});

/* ---------- ata de resultados finais ---------- */
var CUR={LP:'Língua Portuguesa',MT:'Matemática',CN:'Ciências',HI:'História',GE:'Geografia',AR:'Artes',ER:'Ensino Religioso',EA:'Educação Ambiental',EF:'Educação Física',AM:'Estudos Amazônicos',LI:'Língua Inglesa'};
A.t_atad=function(){return hojeISO()>=new Date().getFullYear()+'-12-01'?fmtNasc(hojeISO()):''};
A.t_atap=function(x){return x.t.prof||''};
function aos(s){var m=String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(!m||!DIAS[+m[1]]||!MES[m[2]-1])return 'Aos ____ dias do mês de ______________ do ano de ________';return (+m[1]===1?'No primeiro dia':'Aos '+DIAS[+m[1]]+' dias')+' do mês de '+MES[m[2]-1]+' do ano de '+m[3]}
M.ata=function(x){var t=x.t,al=alunosDa(t.id),mm=MAPA_MOD[mapaModelo(t)],so=al.filter(function(a){return !ehCiclo(a)}),C=mm&&so.length?mm.c:[],fin=so.length&&ehFinais(so[0]),ck=fin?CKF:CK,mt=t.anos.length>1,temC=al.some(function(a){return ehCiclo(a)&&!ehInfA(a)}),N={},previa=false;
  var rows=al.map(function(a,i){var c=calc(a),sf=sitFinal(a),sai=/^[TDF]$/.test(sf);var nk=ehCiclo(a)?(sf==='AP'||sf==='CONC'?'PG':sf==='RF'||sf==='RN'?'RET':sf):sf;N[nk]=(N[nk]||0)+1;if(sf==='CURS')previa=true;var niv=a.ne&&a.ne[3]?sigla(a.ne[3]):'',ds=sai?dataSaida(a):'';
    return '<tr><td>'+(i+1)+'</td><td class="l">'+esc(a.nome)+'</td>'+(mt?'<td>'+(anoNum(a)!=null?esc(rotAno(anoNum(a))):'')+'</td>':'')+
      (C.length?(ehCiclo(a)?'<td colspan="'+C.length+'" class="pr">'+(sai?'':'Ciclo de Alfabetização'+(niv?' · escrita: '+esc(niv):''))+'</td>':C.map(function(k){var v=c.med[k[1]];return '<td>'+(sai||!v?'–':nota1(v.m)||'–')+'</td>'}).join('')):temC?'<td>'+(sai?'–':esc(niv)||'–')+'</td>':'')+
      '<td>'+(c.fg==null?'–':f1(c.fg))+'</td><td class="rs">'+(sf==='CURS'?'SEM RESULTADO':resTxt(a,sf))+(ds?' <small>em '+fmtNasc(ds)+'</small>':'')+'</td></tr>'});
  var head='<tr><th style="width:8mm">Nº</th><th>Nome do(a) estudante</th>'+(mt?'<th style="width:14mm">'+(t.anos.some(ehEJA)?'Etapa':'Ano')+'</th>':'')+(C.length?C.map(function(k){return '<th class="cv"><span>'+CUR[ck[k[1]]]+'</span></th>'}).join(''):temC?'<th style="width:42mm">Nível de escrita<br>(4º bimestre)</th>':'')+'<th style="width:15mm">Freq.<br>%</th><th style="width:48mm">Resultado final</th></tr>';
  var pags=[],P1=C.length?20:24,PM=C.length?33:36,FIM=9,r=rows.slice();pags.push(r.splice(0,P1));while(r.length)pags.push(r.splice(0,PM));
  /* as assinaturas nunca ficam numa folha sem nomes: os últimos passam junto */
  var u=pags[pags.length-1];if(u.length>(pags.length===1?P1:PM)-FIM)pags.push(u.splice(-4));
  var res=[['Matriculados',al.length],['Aprovados',N.AP],['Progressão',N.PG],['Reprovados por nota',N.RN],['Reprovados por falta',N.RF],['Retidos',N.RET],['Transferidos',N.T],['Desistentes',N.D],['Falecidos',N.F],['Sem resultado',N.CURS]].filter(function(q,i){return !i||q[1]});
  var infs=t.anos.length&&t.anos.every(ehInf);
  return pags.map(function(p,k){var ult=k===pags.length-1;
    return K.pg('landscape','ata',(previa?'<div class="prv">PRÉVIA</div>':'')+(k?'<div class="ac"><b>'+esc(ESC.nome||'')+'</b> — Ata de resultados finais de '+x.ano+' — '+esc(t.nome)+'</div>':cab()+linEsc()+'<h1>ATA DE RESULTADOS FINAIS – '+x.ano+'</h1><p class="aj">'+aos(K.val(x,'t_atad'))+', encerrou-se a apuração '+(infs?'da frequência e do resultado final':C.length?'das médias, da frequência e do resultado final':'da aprendizagem, da frequência e do resultado final')+' dos estudantes da turma <b>'+esc(t.nome)+'</b> ('+esc(anoTxt(t))+')'+turno(t)+', desta escola, com os seguintes resultados:</p>')+
      (p.length?'<table class="at"><thead>'+head+'</thead><tbody>'+p.join('')+'</tbody></table>':'')+
      (ult?'<div class="rsm">'+res.map(function(q){return '<span>'+q[0]+': <b>'+(q[1]||0)+'</b></span>'}).join('')+'</div><div class="ob">Observações: '+F(x,'t_atob','flex:1;white-space:normal')+'</div><p class="aj">E, para constar, lavrou-se a presente ata, que vai assinada pelos responsáveis.</p>'+assina(x,[['t_atap','Professor(a)'],['t_atac','Coordenador(a) Pedagógico(a)'],['e_secn','Secretário(a) Escolar'],['e_dirn','Diretor(a) / Responsável']]):'')+
      '<div class="drod">Folha '+(k+1)+' de '+pags.length+'</div>')}).join('')};
A.t_atac=function(x){var c=x.de.coord||[];return c.length===1?c[0].n:''};

/* ---------- opções na tela ---------- */
var ex=$('#dc-extra');ex.style.cssText='font-size:13px;margin:6px 0';
ex.innerHTML='<span id="dx-f">Finalidade: <select id="dx-fim" style="width:auto;padding:3px 6px">'+FINS.map(function(f){return '<option value="'+f+'">'+(f||'não informar')+'</option>'}).join('')+'</select></span> <label id="dx-q" style="display:inline-flex;gap:5px;align-items:center;margin:0 0 0 10px"><input type="checkbox" id="dx-fr" style="width:auto;min-width:0"> Está frequentando as aulas</label><span id="dx-a">Data da ata: <input id="dx-ad" type="date" style="padding:3px 6px"></span>';
$('#dx-fim').onchange=function(){DD.fim=this.value;K.folha()};
$('#dx-fr').onchange=function(){if(DD.al){DD.frq=DD.frq||{};DD.frq[DD.al]=this.checked;K.folha()}};
$('#dx-ad').onchange=function(){var a=alunoDe(DD.al);if(a){K.grava(a,'t_atad',fmtNasc(this.value));K.folha()}};
K.MUDOU.push(function(a){var f=['dmat','dfreq','dconc'].indexOf(DD.doc)>=0,t=DD.doc==='ata'&&!!a,q=!!a&&a.id!=='_avulso'&&['dmat','dfreq','dbf'].indexOf(DD.doc)>=0&&momento(K.ctx(a))==='curso';ex.hidden=!f&&!t&&!q;$('#dx-q').style.display=q?'inline-flex':'none';if(q)$('#dx-fr').checked=freqta(K.ctx(a));$('#dx-f').hidden=!f;$('#dx-a').hidden=!t;$('#dx-fim').value=DD.fim||'';
  if(t){var m=String(K.val(K.ctx(a),'t_atad')).match(/^(\d\d)\/(\d\d)\/(\d{4})$/);$('#dx-ad').value=m?m[3]+'-'+m[2]+'-'+m[1]:''}});
DD.doc='dmat';

var st=document.createElement('style');st.textContent=
'.fd .dcab{display:flex;align-items:center;justify-content:space-between;gap:4mm;text-align:center;font-weight:700;font-size:11pt;line-height:1.3;color:#12361c;position:relative}.fd .dcab span{font-weight:400;font-size:9.5pt}.fd .dcab .d1{height:19mm;width:auto}.fd .dcab .d2{width:50mm;height:auto}'+
'.fd .desc{border-top:.5mm solid #0a5f3e;border-bottom:.25mm solid #0a5f3e;margin-top:3mm;padding:1.2mm 1mm;display:flex;justify-content:space-between;gap:6mm;font-size:10pt;position:relative}'+
'.fd.dec{padding:14mm 20mm 10mm}.fd.dec .wm{width:120mm;top:100mm;opacity:.07}.fd.dec h1{text-align:center;font-size:17pt;letter-spacing:.6mm;margin:20mm 0 14mm;position:relative}.fd.dec .dt{background:none;font-size:13pt;line-height:1.75;text-align:justify;height:auto;max-height:118mm;padding:0;position:relative}.fd.dec .ddt{text-align:right;margin-top:10mm;font-size:12.5pt;position:relative}.fd.dec .ddt .f{border:0;padding:0;min-width:0!important}'+
'.fd .dass{display:flex;justify-content:space-around;gap:8mm;margin-top:22mm;position:relative}.fd .dass>div{flex:1;max-width:78mm;text-align:center;font-size:10.5pt;position:relative}.fd .dass .f{height:6mm;border-bottom:.25mm solid #000!important;white-space:nowrap}'+
'.fd .drod{position:absolute;left:0;right:0;bottom:7mm;text-align:center;font-size:8pt;color:#444}'+
'.fd .dfr{margin-top:6mm;position:relative}.fd .dfr th,.fd .dfr td{border:.25mm solid #000;text-align:center;padding:1mm;font-size:10.5pt}.fd .dfr tr:first-child th{background:#e2efda}'+
'.fd.ata{padding:8mm 11mm;font-size:10pt}.fd.ata .dcab .d1{height:15mm}.fd.ata .dcab .d2{width:44mm}.fd.ata .desc{margin-top:1.5mm}.fd.ata h1{text-align:center;font-size:13pt;margin:2mm 0 1mm}.fd.ata .aj{text-align:justify;margin:1mm 0 2mm;font-size:10.5pt}.fd.ata .ac{border-bottom:.4mm solid #0a5f3e;padding-bottom:1mm;margin-bottom:2mm}'+
'.fd .at th,.fd .at td{border:.25mm solid #000;text-align:center;font-size:9pt;height:5.6mm;padding:0 1mm;line-height:1.05}.fd .at thead th{background:#e2efda}.fd .at .l{text-align:left}.fd .at tbody tr:nth-child(even){background:#f5f9f2}.fd .at .cv{width:10.5mm;height:30mm;padding:0}.fd .at .cv span{writing-mode:vertical-rl;transform:rotate(180deg);font-size:8.5pt}.fd .at .rs{font-weight:700;font-size:8pt}.fd .at .rs small{font-weight:400}.fd .at .pr{font-style:italic}'+
'.fd .rsm{display:flex;flex-wrap:wrap;gap:1mm 6mm;border:.25mm solid #000;padding:1.5mm 2mm;margin-top:2.5mm}.fd .ob{display:flex;margin-top:2mm}.fd.ata .dass{margin-top:11mm}.fd.ata .dass>div{font-size:9.5pt}.fd.ata .drod{bottom:4mm}'+
'.fd .prv{position:absolute;left:0;right:0;top:80mm;text-align:center;font:700 90pt Arial;color:rgba(200,30,30,.13);transform:rotate(-20deg);z-index:2;pointer-events:none}';
document.head.appendChild(st);
K.opcoes();
})();
