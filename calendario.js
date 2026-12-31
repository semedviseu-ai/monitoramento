/* ═════════════ CALENDÁRIO ESCOLAR (2.88) ═════════════
   Um calendário só para a rede: o administrador altera, todos os perfis veem, e os seis diários recebem os mesmos dias
   (aba DIARIO_CALENDARIO, pelo Calendario.gs da central). As mudanças ficam em rascunho neste aparelho até "Publicar para a rede".
   Decisão do Robson (31/12/2026): a escola pode acrescentar as datas dela, só para o próprio planejamento. Elas ficam no registro
   da escola (S.fichas, id edoc_cal_…) e NÃO mudam a rede, os diários nem a contagem oficial. Não desfazer. */
(function(){
'use strict';
var MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
var TP={F:['Feriado ou ponto facultativo','sem aula','#FBD5D0','#8E1B10'],R:['Recesso','sem aula','#FFE2B8','#7A4300'],P:['Planejamento ou formação','sem aula','#E6DAF5','#5B2A86'],X:['Outro dia sem aula','sem aula','#DFE4E0','#3D4A40'],
  L:['Dia letivo (sábado ou feriado com aula)','com aula','#BFE6C9','#0B5D2A'],A:['Avaliação','','#CFE3FA','#134B8A'],E:['Evento ou reunião','','#CDEFEE','#0B5A58']};
var FX={AL:'Ano letivo',B1:'1º bimestre',B2:'2º bimestre',B3:'3º bimestre',B4:'4º bimestre'};
var C={},ANO=0,BUSCA=false,ERRO='',ED=null,PROPRIAS=true;

/* ---------- datas ---------- */
function z(n){return ('0'+n).slice(-2)}
function iso(a,m,d){return a+'-'+z(m)+'-'+z(d)}
function mais(s,n){var d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)+n);return iso(d.getFullYear(),d.getMonth()+1,d.getDate())}
function sem(s){return new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)).getDay()}
function nd(a,m){return new Date(a,m,0).getDate()}
function dm(s){return s.slice(8,10)+'/'+s.slice(5,7)}
function pascoa(a){var A=a%19,B=Math.floor(a/100),c=a%100,D=Math.floor(B/4),E=B%4,F=Math.floor((B+8)/25),G=Math.floor((B-F+1)/3),H=(19*A+B-D-G+15)%30,I=Math.floor(c/4),K=c%4,L=(32+2*E+2*I-H-K)%7,M=Math.floor((A+11*H+22*L)/451);return iso(a,Math.floor((H+L-7*M+114)/31),((H+L-7*M+114)%31)+1)}
var FER={};
/* os mesmos feriados que os diários já consideram sozinhos */
function fer(a){if(FER[a])return FER[a];var f={};[['01-01','Confraternização Universal'],['04-21','Tiradentes'],['05-01','Dia do Trabalho'],['08-15','Adesão do Pará'],['09-07','Independência do Brasil'],['10-12','N. Sra. Aparecida'],['11-02','Finados'],['11-15','Proclamação da República'],['11-20','Consciência Negra'],['12-25','Natal']].forEach(function(x){f[a+'-'+x[0]]=x[1]});
  var p=pascoa(a);f[mais(p,-48)]='Carnaval';f[mais(p,-47)]='Carnaval';f[mais(p,-2)]='Sexta-feira Santa';f[mais(p,60)]='Corpus Christi';return FER[a]=f}

/* ---------- dados ---------- */
function admin(){return !!(SESS&&SESS.perfil==='admin'&&!SESS.local)}
function escola(){return !!(SESS&&SESS.perfil==='escola'&&ESC&&S)}
function lerK(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function poeK(k,v){try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}catch(e){}}
function rede(a){return C[a]||(C[a]=lerK('semed_cal_'+a))}
function rasc(a){return admin()?lerK('semed_calr_'+a):null}
function itens(a){var r=rasc(a),c=rede(a);return r?r.itens:c?c.itens:[]}
function muda(a){var r=rasc(a),c=rede(a);if(!r)return 0;var k=function(x){return [x.t,x.i,x.f,x.m].join('|')},A={},n=0;(c&&c.itens||[]).forEach(function(x){A[k(x)]=1});r.itens.forEach(function(x){if(A[k(x)])delete A[k(x)];else n++});return Math.max(n,Object.keys(A).length)}
function grava(a,l){var c=rede(a),r=rasc(a);l.sort(function(x,y){return x.i<y.i?-1:x.i>y.i?1:x.t<y.t?-1:1});poeK('semed_calr_'+a,{base:r?r.base:c?c.rev:'',itens:l});if(!muda(a)&&c&&c.itens.length)poeK('semed_calr_'+a,null)}
function meus(a){if(!escola())return [];return Object.keys(S.fichas||{}).filter(function(k){return k.indexOf('edoc_cal_')===0&&S.fichas[k].cal&&+S.fichas[k].cal.a===a}).map(function(k){var c=S.fichas[k].cal;return {t:c.t,i:c.i,f:c.f,m:c.m,id:k,por:S.fichas[k].por||''}}).sort(function(x,y){return x.i<y.i?-1:1})}
async function busca(a,forca){if(!podeChamar()||BUSCA)return;var c=rede(a);if(!forca&&c&&Date.now()-c.lido<4*60000)return;BUSCA=true;
  try{var r=await chamar({acao:'calendario',op:'ver',ano:a});ERRO='';guarda(a,r)}catch(e){ERRO=/desconhecida/.test(e.message)?'A central ainda não foi atualizada para o calendário (Calendario.gs).':e.message}
  finally{BUSCA=false}if(TAB==='cal'&&ANO===a&&!$('#dlg-cal').open)tela()}
function guarda(a,r){var o=C[a],n=!!(o&&o.rev!==r.rev);C[a]={itens:r.itens,rev:r.rev,anos:r.anos||[],pode:r.pode,lido:Date.now()};poeK('semed_cal_'+a,C[a]);if(n&&TAB==='cal')toast('O calendário da rede foi atualizado.');return n}

/* ---------- contas ---------- */
function monta(a,l,seus){var o={b:{},d:{},al:null},poe=function(x,p){var d=x.i,n=0;while(d<=x.f&&n++<400){(o.d[d]=o.d[d]||[]).push({x:x,p:p});d=mais(d,1)}};
  l.forEach(function(x){if(x.t==='AL')o.al=x;else if(FX[x.t])o.b[+x.t[1]]=x;else poe(x,false)});(seus||[]).forEach(function(x){poe(x,true)});return o}
/* dia com aula? pr = conta também as datas da própria escola */
function letivo(o,d,pr){if(!o.al||d<o.al.i||d>o.al.f)return false;var l=o.d[d]||[],tem=function(p,t){return l.some(function(q){return q.p===p&&t.indexOf(q.x.t)>=0})};
  if(pr){if(tem(true,'FRPX'))return false;if(tem(true,'L'))return true}
  if(tem(false,'L'))return true;if(tem(false,'FRPX')||fer(+d.slice(0,4))[d])return false;var w=sem(d);return w>0&&w<6}
function conta(o,i,f,pr){var n=0,d=i,k=0;while(d<=f&&k++<500){if(letivo(o,d,pr))n++;d=mais(d,1)}return n}
function resumo(o,pr){var r={t:o.al?conta(o,o.al.i,o.al.f,pr):0,b:[],s:0};for(var i=1;i<=4;i++)r.b.push(o.b[i]?conta(o,o.b[i].i,o.b[i].f,pr):0);if(o.al){var d=o.al.i,k=0;while(d<=o.al.f&&k++<500){if(sem(d)===6&&letivo(o,d,pr))r.s++;d=mais(d,1)}}return r}
function tipoDia(o,d){var l=(o.d[d]||[]).slice().sort(function(x,y){return 'LFRPXAE'.indexOf(x.x.t)-'LFRPXAE'.indexOf(y.x.t)}),r=l.filter(function(q){return !q.p})[0],p=l.filter(function(q){return q.p})[0],f=fer(+d.slice(0,4))[d];
  if(r&&'AE'.indexOf(r.x.t)>=0&&(f||(r.x.i!==r.x.f&&!letivo(o,d,false))))r=null; /* no meio de uma semana de avaliação, o feriado e o fim de semana continuam aparecendo como tais */
  return {t:r?r.x.t:f?'F':p?p.x.t:'',p:!!p,so:!r&&!f&&!!p}}
/* linhas de um mês: datas da rede, feriados, bimestres e as da escola */
function linhas(o,a,m,l,seus){var i=iso(a,m,1),f=iso(a,m,nd(a,m)),out=[],F=fer(a),vis={};
  var add=function(x,t,txt,p,e){var A=x.i<i?i:x.i,B=x.f>f?f:x.f;if(A>B)return;out.push({k:A,d:A===B?A.slice(8):A.slice(8)+' a '+B.slice(8),t:t,m:txt,p:p,e:e})};
  l.concat(seus.map(function(x){return Object.assign({eu:1},x)})).forEach(function(x){if(FX[x.t])return;if(!x.eu&&x.i===x.f)vis[x.i]=x.t;add(x,x.t,x.m||TP[x.t][0],!!x.eu,x)});
  Object.keys(F).forEach(function(d){if(d>=i&&d<=f&&!(vis[d]&&'FL'.indexOf(vis[d])>=0))add({i:d,f:d},'F',F[d],false)});
  [1,2,3,4].forEach(function(n){var b=o.b[n];if(!b)return;add({i:b.i,f:b.i},'B','Início do '+n+'º bimestre',false);add({i:b.f,f:b.f},'B','Fim do '+n+'º bimestre',false)});
  return out.sort(function(x,y){return x.k<y.k?-1:x.k>y.k?1:0})}

/* ---------- a aba ---------- */
var tb=document.createElement('button');tb.className='tab';tb.dataset.tab='cal';tb.id='tab-cal';tb.textContent='Calendário';
var alvo=document.querySelector('.tabs .tab[data-tab="alertas"]');alvo.insertAdjacentElement('afterend',tb);
var P=document.createElement('section');P.className='panel';P.id='p-cal';$('#p-alertas').insertAdjacentElement('afterend',P);
tb.onclick=function(){if(S)salvarJa();irTab('cal')};
var ir=irTab;irTab=function(t){if(t!=='cal'){ir.apply(this,arguments);return}if(!SESS)return;try{rotulosAno()}catch(e){}
  TAB='cal';$$('.tab').forEach(function(b){b.classList.toggle('on',b.dataset.tab==='cal')});$$('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-cal')});
  if(!ANO)ANO=new Date().getMonth()>=9?ANO_LETIVO+1:ANO_LETIVO;tela();busca(ANO)};
setInterval(function(){if(TAB==='cal'&&SESS&&!document.hidden)busca(ANO)},60000);
var ini=iniciar;iniciar=function(){ini.apply(this,arguments);ERRO=''};
var sf=syncFichas;syncFichas=async function(){var n=await sf.apply(this,arguments);if(n&&TAB==='cal'&&!$('#dlg-cal').open)setTimeout(tela,0);return n};

function mesH(o,a,m,l,seus){var w=sem(iso(a,m,1)),n=nd(a,m),h='',hj=hojeISO();for(var k=0;k<w;k++)h+='<i></i>';
  for(var d=1;d<=n;d++){var s=iso(a,m,d),t=tipoDia(o,s),e=[1,2,3,4].filter(function(b){return o.b[b]&&(o.b[b].i===s||o.b[b].f===s)}).length,fora=!o.al||s<o.al.i||s>o.al.f,wk=sem(s),cl=(e?' bi':'')+(t.p?' eu':'')+(fora?' fo':'')+(!t.t&&(wk===0||wk===6)?' fs':'')+(s===hj?' hj':''),
    st=t.t&&!t.so?' style="background:'+TP[t.t][2]+';color:'+TP[t.t][3]+'"':'';h+='<button type="button" class="'+cl+'"'+st+' data-cd="'+s+'" aria-label="'+d+' de '+MES[m-1]+'">'+d+'</button>'}
  var L=linhas(o,a,m,l,seus),q=conta(o,iso(a,m,1),iso(a,m,n),false);
  var lin=function(x){return '<li'+(x.p?' class="eu"':'')+'><b>'+x.d+'</b> <i style="background:'+(x.t==='B'?'#0B5D2A':TP[x.t][3])+'"></i><span>'+esc(x.m)+(x.p?' <small>da escola</small>':'')+'</span></li>'};
  return '<div class="cm"><h3>'+MES[m-1]+' <small>'+(q?q+' dia'+(q>1?'s':'')+' letivo'+(q>1?'s':''):'sem aula')+'</small></h3><div class="cg"><u>D</u><u>S</u><u>T</u><u>Q</u><u>Q</u><u>S</u><u>S</u>'+h+'</div><ul>'+L.map(lin).join('')+'</ul></div>'}
function legenda(){return '<div class="cl">'+'FRPXLAE'.split('').map(function(k){return '<span><i style="background:'+TP[k][2]+';border-color:'+TP[k][3]+'"></i>'+TP[k][0].replace(' (sábado ou feriado com aula)','').replace('Dia letivo','Sábado ou feriado com aula')+'</span>'}).join('')+'<span><i class="bi"></i>Início ou fim de bimestre</span>'+(escola()&&PROPRIAS?'<span><i class="eu"></i>Data da escola</span>':'')+'</div>'}
function anosSel(){var o={};[2026,ANO_LETIVO,ANO_LETIVO+1,ANO].concat((rede(ANO)||{}).anos||[]).forEach(function(a){if(a>=2026)o[a]=1});return Object.keys(o).map(Number).sort()}
function tela(){var a=ANO,l=itens(a),seus=PROPRIAS?meus(a):[],o=monta(a,l,seus),c=rede(a),r=resumo(o,false),rp=seus.some(function(x){return 'FRPXL'.indexOf(x.t)>=0})?resumo(o,true):null,n=muda(a),ad=admin(),y=window.scrollY;
  var h='<div class="cab"><div><h1>Calendário escolar '+a+'</h1><div class="note">'+(ad?'O que você publicar aqui vale para as escolas, os técnicos e os diários.':escola()?'Calendário da rede. Você pode acrescentar as datas da sua escola, só para o seu planejamento.':'Calendário da rede municipal, só para consulta.')+'</div></div><div class="ac"><label class="note">Ano <select id="cal-ano">'+anosSel().map(function(x){return '<option'+(x===a?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+(l.length?'<button class="btn" data-cal="pr">Imprimir</button>':'')+(ad&&l.length?'<button class="btn" data-cal="fx">Ano letivo e bimestres</button>':'')+((ad||escola())&&l.length?'<button class="btn pri" data-cal="nova">'+(ad?'Acrescentar data':'Acrescentar data da escola')+'</button>':'')+'</div></div>';
  if(n)h+='<div class="warnbox" id="cal-rasc" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:220px"><b>Rascunho: '+n+' mudança'+(n>1?'s':'')+' não publicada'+(n>1?'s':'')+'.</b> Só você vê, neste aparelho.</span><button class="btn sm" data-cal="desc">Descartar</button><button class="btn sm pri" data-cal="pub">Publicar para a rede</button></div>';
  if(ERRO)h+='<div class="warnbox">'+esc(ERRO)+(c?' Mostrando o que está guardado neste aparelho.':'')+'</div>';
  if(!l.length){P.innerHTML=h+'<div class="card"><p>'+(BUSCA||(!c&&!ERRO&&podeChamar())?'Buscando o calendário…':ad?'Ainda não há calendário de '+a+'.':'A SEMED ainda não publicou o calendário de '+a+'.')+'</p>'+(ad&&(c||ERRO)&&!BUSCA?'<button class="btn pri" data-cal="fx">Criar o calendário de '+a+'</button>':'')+'</div>';return}
  h+='<div class="card cal-k"><div><small>Dias letivos no ano</small><b'+(r.t<200?' class="vm"':'')+'>'+r.t+'</b><small>'+(r.t<200?'faltam '+(200-r.t)+' para o mínimo de 200':'mínimo de 200 atendido')+'</small></div>'+r.b.map(function(x,i){return '<div><small>'+(i+1)+'º bimestre</small><b>'+x+'</b><small>'+(o.b[i+1]?dm(o.b[i+1].i)+' a '+dm(o.b[i+1].f):'')+'</small></div>'}).join('')+'<div><small>Sábados com aula</small><b>'+r.s+'</b><small>&nbsp;</small></div></div>';
  if(escola())h+='<p class="note" style="margin:0 0 10px"><label><input type="checkbox" id="cal-eu"'+(PROPRIAS?' checked':'')+'> Mostrar as datas da escola</label>'+(rp?' · Com elas, o planejamento da escola fica com <b>'+rp.t+'</b> dias. A contagem oficial e os diários seguem o calendário da rede.':'')+'</p>';
  h+=legenda()+'<div class="cal-g">';for(var m=1;m<=12;m++)h+=mesH(o,a,m,l,seus);P.innerHTML=h+'</div>';window.scrollTo(0,y)}

/* ---------- janela do dia / da data ---------- */
var D=document.createElement('dialog');D.id='dlg-cal';D.style.cssText='max-width:560px;width:94vw';document.body.appendChild(D);
function mexe(){return admin()||escola()}
function dia(s){var a=ANO,l=itens(a).filter(function(x){return !FX[x.t]&&x.i<=s&&x.f>=s}),e=meus(a).filter(function(x){return x.i<=s&&x.f>=s}),o=monta(a,itens(a),[]),f=fer(a)[s],b=[1,2,3,4].filter(function(n){return o.b[n]&&s>=o.b[n].i&&s<=o.b[n].f})[0];
  if(!l.length&&!e.length&&!f&&mexe()){form(null,s);return}
  D.innerHTML='<h3>'+['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'][sem(s)]+', '+dataBR(s)+'</h3><p class="note" style="margin-top:0">'+(letivo(o,s,false)?'Dia letivo na rede':'Sem aula na rede')+(b?' · '+b+'º bimestre':'')+'</p>'+
    (f&&!l.some(function(x){return 'FL'.indexOf(x.t)>=0})?'<div class="cal-i"><i style="background:'+TP.F[3]+'"></i><div><b>'+esc(f)+'</b><div class="note">Feriado nacional ou estadual, já incluído pelo sistema</div></div></div>':'')+
    l.map(function(x){return item(x,itens(a).indexOf(x),admin())}).join('')+e.map(function(x){return item(x,x.id,true)}).join('')+
    '<div class="row"><button class="btn" data-cal="x">Fechar</button>'+(mexe()?'<button class="btn pri" data-cal="nova" data-d="'+s+'">'+(admin()?'Acrescentar data':'Acrescentar data da escola')+'</button>':'')+'</div>';if(!D.open)D.showModal()}
function item(x,k,ed){return '<div class="cal-i"><i style="background:'+TP[x.t][3]+'"></i><div><b>'+esc(x.m||TP[x.t][0])+'</b><div class="note">'+TP[x.t][0]+' · '+(x.i===x.f?dm(x.i):dm(x.i)+' a '+dm(x.f))+(x.id?' · data da escola'+(x.por?', por '+esc(x.por):''):'')+'</div></div>'+(ed?'<button class="btn sm" data-cal="ed" data-k="'+esc(k)+'">Alterar</button>':'')+'</div>'}
function acha(k){if(/^edoc_/.test(k))return meus(ANO).filter(function(x){return x.id===k})[0];return itens(ANO)[+k]}
function form(x,d){ED=x?{x:x,k:x.id||itens(ANO).indexOf(x)}:null;var t=x?x.t:admin()?'F':'E';
  D.innerHTML='<h3>'+(x?'Alterar data':admin()?'Acrescentar data':'Acrescentar data da escola')+'</h3>'+(admin()?'':'<p class="note" style="margin-top:0">Fica só no planejamento da sua escola. Não muda a rede nem os diários.</p>')+
    '<div class="params" style="flex-direction:column;align-items:stretch"><label>Tipo<select id="cd-t">'+'FRPXLAE'.split('').map(function(k){return '<option value="'+k+'"'+(k===t?' selected':'')+'>'+TP[k][0]+(k==='F'||k==='R'||k==='P'?' (sem aula)':'')+'</option>'}).join('')+'</select></label>'+
    '<label>O que é<input id="cd-m" maxlength="120" value="'+esc(x?x.m:'')+'" placeholder="Ex.: Feriado municipal, reunião de pais"></label><div style="display:flex;gap:10px"><label style="flex:1">De<input type="date" id="cd-i" value="'+(x?x.i:d||'')+'"></label><label style="flex:1">Até (se durar mais de um dia)<input type="date" id="cd-f" value="'+(x&&x.f!==x.i?x.f:'')+'"></label></div></div>'+
    '<p id="cd-e" role="alert" style="color:#B42318;margin:10px 0 0"></p><div class="row">'+(x?'<button class="btn" data-cal="del" style="color:#B42318;margin-right:auto">Excluir</button>':'')+'<button class="btn" data-cal="x">Cancelar</button><button class="btn pri" data-cal="ok">Salvar</button></div>';if(!D.open)D.showModal();$(x?'#cd-m':d?'#cd-m':'#cd-t').focus()}
function ok(){var x={t:$('#cd-t').value,m:$('#cd-m').value.replace(/\s+/g,' ').trim(),i:$('#cd-i').value,f:$('#cd-f').value||$('#cd-i').value},e=function(t){$('#cd-e').textContent=t};
  if(!isoOk(x.i))return e('Escolha a data.');if(+x.i.slice(0,4)!==ANO||+x.f.slice(0,4)!==ANO)return e('A data precisa ser de '+ANO+'.');if(x.f<x.i)return e('A data final está antes da inicial.');if(!x.m&&'XAEL'.indexOf(x.t)>=0)return e('Escreva o que é.');
  if(x.t==='L'&&mais(x.i,30)<x.f)return e('Para dia letivo, informe um dia ou um período curto.');
  if(admin()){var l=itens(ANO).slice();if(ED)l[ED.k]=x;else l.push(x);grava(ANO,l)}
  else{var id=ED?ED.k:'edoc_cal_'+ESC.codigo+'_'+uid(),f=fichaDe(id,true);f.cal={a:ANO,t:x.t,i:x.i,f:x.f,m:x.m};tocaF(f);salvar();PROPRIAS=true}
  D.close();tela()}
function apaga(){if(!ED)return;if(admin()){var l=itens(ANO).slice();l.splice(+ED.k,1);grava(ANO,l)}else{var f=S.fichas[ED.k];S.flap[ED.k]=Math.max(agora(),(f&&f.upd||0)+1);delete S.fichas[ED.k];salvar()}D.close();tela()}
/* ano letivo e bimestres */
function fixos(){var a=ANO,l=itens(a),v={},novo=!l.length;l.forEach(function(x){if(FX[x.t])v[x.t]=x});if(novo){var p=itens(a-1);p.forEach(function(x){if(FX[x.t])v[x.t]={i:a+x.i.slice(4),f:a+x.f.slice(4)}})}
  D.innerHTML='<h3>Ano letivo e bimestres de '+a+'</h3>'+(novo&&v.AL?'<p class="note" style="margin-top:0">Sugestão com as datas de '+(a-1)+'. Ajuste antes de salvar.</p>':'')+'<table class="t" style="width:100%"><thead><tr><th class="l"></th><th>Início</th><th>Fim</th></tr></thead><tbody>'+Object.keys(FX).map(function(k){return '<tr><td class="l"><b>'+FX[k]+'</b></td><td><input type="date" data-f="'+k+'i" aria-label="Início: '+FX[k]+'" value="'+(v[k]?v[k].i:'')+'"></td><td><input type="date" data-f="'+k+'f" aria-label="Fim: '+FX[k]+'" value="'+(v[k]?v[k].f:'')+'"></td></tr>'}).join('')+'</tbody></table><p id="cd-e" role="alert" style="color:#B42318;margin:10px 0 0"></p><div class="row"><button class="btn" data-cal="x">Cancelar</button><button class="btn pri" data-cal="okf">Salvar</button></div>';if(!D.open)D.showModal()}
function okf(){var g=function(k){return D.querySelector('[data-f="'+k+'"]').value},v={},e=function(t){$('#cd-e').textContent=t},r='';
  Object.keys(FX).forEach(function(k){v[k]={t:k,i:g(k+'i'),f:g(k+'f'),m:''};if(!r&&(!isoOk(v[k].i)||!isoOk(v[k].f)))r='Preencha as duas datas: '+FX[k]+'.';else if(!r&&(+v[k].i.slice(0,4)!==ANO||v[k].f<v[k].i))r='Confira as datas: '+FX[k]+'.'});if(r)return e(r);
  for(var b=1;b<=4;b++){if(v['B'+b].i<v.AL.i||v['B'+b].f>v.AL.f)return e('O '+b+'º bimestre está fora do ano letivo.');if(b>1&&v['B'+b].i<=v['B'+(b-1)].f)return e('O '+b+'º bimestre começa antes de o anterior terminar.')}
  grava(ANO,itens(ANO).filter(function(x){return !FX[x.t]}).concat(Object.keys(v).map(function(k){return v[k]})));D.close();tela()}
async function publica(b){var a=ANO,r=rasc(a);if(!r)return;if(!podeChamar()){aviso('Precisa de internet para publicar. O rascunho continua guardado neste aparelho.');return}
  var q=resumo(monta(a,r.itens,[]),false);if(!confirm('Publicar o calendário de '+a+' para toda a rede?\n\n'+q.t+' dias letivos'+(q.t<200?' (abaixo de 200)':'')+'.\n\nEscolas, técnicos e diários passam a usar estas datas.'))return;b.disabled=true;
  try{var x=await chamar({acao:'calendario',op:'salvar',ano:a,base:r.base,itens:r.itens.map(function(i){return {t:i.t,i:i.i,f:i.f,m:i.m}})});
    if(x.mudou){guarda(a,x);poeK('semed_calr_'+a,Object.assign(r,{base:x.rev}));tela();aviso('O calendário da rede foi alterado em outro aparelho depois que você começou.\n\nSeu rascunho continua aqui. Se publicar de novo, ele substitui o que está na rede.');return}
    poeK('semed_calr_'+a,null);guarda(a,x);ERRO='';tela();toast('Calendário publicado para a rede.',5000)}
  catch(e){aviso(/desconhecida/.test(e.message)?'A central ainda não foi atualizada para o calendário (Calendario.gs). O rascunho continua guardado.':'Não foi publicado: '+e.message+'\n\nO rascunho continua guardado neste aparelho.')}finally{b.disabled=false}}

/* ---------- impressão ----------
   Pedido do Robson (31/12/2026): cada mês com a sua cor e SEMPRE uma folha só. Se houver muitas datas, a letra delas diminui até caber (cabe()). */
var COR=['#1D66B0','#7B3FA8','#0C7566','#C0332E','#3C4FB0','#A84E08','#0B7436','#A81C62','#7A5C00','#C2410C','#0E6A80','#8F1D24'];
function mesP(o,a,m,l,seus){var w=sem(iso(a,m,1)),n=nd(a,m),h='',q=conta(o,iso(a,m,1),iso(a,m,n),false),dg=function(d){return +d.slice(0,2)};for(var k=0;k<w;k++)h+='<i></i>';
  for(var d=1;d<=n;d++){var s=iso(a,m,d),t=tipoDia(o,s),e=[1,2,3,4].some(function(b){return o.b[b]&&(o.b[b].i===s||o.b[b].f===s)}),fora=!o.al||s<o.al.i||s>o.al.f,wk=sem(s);
    h+='<b class="'+(e?'bi ':'')+(t.p?'eu ':'')+(fora?'fo ':'')+(wk===0?'dm ':wk===6?'sb ':'')+(t.t&&!t.so?'tp':'')+'"'+(t.t&&!t.so?' style="background:'+TP[t.t][2]+';color:'+TP[t.t][3]+'"':'')+'>'+d+'</b>'}
  return '<div class="cm" style="--c:'+COR[m-1]+'"><h3>'+MES[m-1]+' <small>'+(q?q+' dia'+(q>1?'s':'')+' letivo'+(q>1?'s':''):'sem aula')+'</small></h3><div class="cg"><u>D</u><u>S</u><u>T</u><u>Q</u><u>Q</u><u>S</u><u>S</u>'+h+'</div><p>'+
    linhas(o,a,m,l,seus).map(function(x){return '<span'+(x.p?' class="eu"':'')+'><i style="background:'+(x.t==='B'?'#0B5D2A':TP[x.t][3])+'"></i><b>'+x.d+'</b> '+esc(x.m)+'</span>'}).join(' ')+'</p></div>'}
function papel(){var a=ANO,l=itens(a),seus=PROPRIAS?meus(a):[],o=monta(a,l,seus),r=resumo(o,false),h='',m;for(m=1;m<=12;m++)h+=mesP(o,a,m,l,seus);
  return '<div class="fd portrait calp"><div class="ct"><img src="'+DOC_BRASAO+'"><div>PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO'+(escola()?'<br><span>'+esc(ESC.nome)+'</span>':'')+'</div><h1>Calendário Escolar '+a+'<small'+(muda(a)?' class="pr">PROPOSTA, AINDA NÃO PUBLICADA':'>VISEU – PARÁ')+'</small></h1></div>'+
    '<table class="cr"><tr><th>Ano letivo</th>'+[1,2,3,4].map(function(n){return '<th>'+n+'º bimestre</th>'}).join('')+'<th class="to">Dias letivos</th></tr><tr><td>'+(o.al?dm(o.al.i)+' a '+dm(o.al.f):'')+'</td>'+[1,2,3,4].map(function(n){return '<td>'+(o.b[n]?dm(o.b[n].i)+' a '+dm(o.b[n].f)+' · <b>'+r.b[n-1]+' dias</b>':'')+'</td>'}).join('')+'<td class="to"><b>'+r.t+'</b></td></tr></table><div class="cal-g">'+h+'</div>'+legenda()+'</div>'}
/* mede fora da tela e diminui a letra das datas até a folha caber */
function cabe(h){var d=document.createElement('div');d.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';d.innerHTML=h;document.body.appendChild(d);var f=d.firstChild,t=8.2;f.style.height='auto';f.style.minHeight='0';
  var lim=296*96/25.4;f.style.setProperty('--lt',t+'pt');while(f.offsetHeight>lim&&t>4.2){t=Math.round((t-.2)*10)/10;f.style.setProperty('--lt',t+'pt')}f.style.height=f.style.minHeight='';h=d.innerHTML;d.remove();return h}

/* ---------- cliques ---------- */
function clica(ev){var c=ev.target.closest('[data-cd]');if(c){dia(c.dataset.cd);return}var b=ev.target.closest('[data-cal]');if(!b)return;var k=b.dataset.cal;
  if(k==='x')D.close();else if(k==='nova')form(null,b.dataset.d||'');else if(k==='ed')form(acha(b.dataset.k));else if(k==='ok')ok();else if(k==='del')apaga();else if(k==='fx')fixos();else if(k==='okf')okf();else if(k==='pub')publica(b);
  else if(k==='desc'){if(confirm('Descartar as mudanças que ainda não foram publicadas?')){poeK('semed_calr_'+ANO,null);tela()}}
  else if(k==='pr'){$('#print').innerHTML=cabe(papel());setTimeout(function(){window.print()},200)}}
P.addEventListener('click',clica);D.addEventListener('click',clica);
D.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();var b=D.querySelector('.btn.pri');if(b)b.click()}});
P.addEventListener('change',function(ev){if(ev.target.id==='cal-ano'){ANO=+ev.target.value;tela();busca(ANO)}else if(ev.target.id==='cal-eu'){PROPRIAS=ev.target.checked;tela()}});

var G='.cal-g{display:grid;gap:14px}.cg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}.cg u{text-decoration:none;font-weight:700}.cm ul,.cx2 ul{list-style:none;margin:0;padding:0}.cm li{display:flex;gap:6px;align-items:baseline}.cm li>i{flex:none;width:8px;height:8px;border-radius:50%}.cm li b{flex:none}.cl{display:flex;flex-wrap:wrap}.cl span{display:inline-flex;align-items:center}.cl i{display:inline-block;border:1px solid}.cl i.bi{border:2px solid #0B5D2A}.cl i.eu{border:2px dashed #7A4300}';
var st=document.createElement('style');st.textContent=G+
  '@media screen{#p-cal .cal-g{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}#p-cal .cm{background:#fff;border:1px solid var(--borda);border-radius:12px;padding:12px}#p-cal .cm h3{margin:0 0 8px;font-size:16px;display:flex;justify-content:space-between;align-items:baseline;color:var(--verde2)}#p-cal .cm h3 small{font-weight:400;font-size:13px;color:var(--mut)}'+
  '#p-cal .cab .ac{align-items:center}#cal-ano{font:inherit;font-size:15px;min-height:38px;padding:4px 8px;border:1px solid #9db3a3;border-radius:9px;background:#fff}#p-cal .cg{font-size:14px}#p-cal .cg u{color:var(--mut);font-size:12px}#p-cal .cg button{border:2px solid transparent;border-radius:7px;background:#F3F7F3;color:#1c2a21;min-height:34px;padding:0;font:inherit;cursor:pointer}#p-cal .cg button.fs{background:none;color:#75827a}#p-cal .cg button.fo{opacity:.62}#p-cal .cg button.bi{border-color:#0B5D2A}#p-cal .cg button.eu{outline:2px dashed #7A4300;outline-offset:-3px}#p-cal .cg button.hj{font-weight:800;text-decoration:underline}#p-cal .cg button:hover{border-color:#8fb39b}#p-cal .cg button:focus-visible{outline:3px solid #2f7cf6}'+
  '#p-cal .cm ul{margin-top:10px;font-size:13.5px;line-height:1.35}#p-cal .cm li{padding:2px 0}#p-cal .cm li b{min-width:46px}#p-cal .cm li small{color:#7A4300;font-weight:700}#p-cal .cl{gap:4px 16px;font-size:13px;margin:0 0 12px}#p-cal .cl i{width:16px;height:16px;border-radius:5px;margin-right:6px}'+
  '.cal-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}.cal-k b{display:block;font-size:26px;line-height:1.15;color:var(--verde2)}.cal-k b.vm{color:var(--verm)}.cal-k small{color:var(--mut);font-size:13px}'+
  '.cal-i{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--linha,#e3e9e4)}.cal-i>i{flex:none;width:12px;height:12px;border-radius:50%}.cal-i>div{flex:1}@media(max-width:560px){#p-cal .cg button{min-height:40px}.cal-k{grid-template-columns:repeat(3,1fr)}}}'+
  '.fd.calp{padding:7mm 9mm 5mm;font-family:Arial,Helvetica,sans-serif;color:#15231a;display:flex;flex-direction:column}.calp .ct{display:flex;align-items:center;gap:4mm;border-bottom:.6mm solid #0B5D2A;padding-bottom:1.8mm}.calp .ct img{height:14mm}.calp .ct div{flex:1;font-size:8.5pt;font-weight:700;line-height:1.3;color:#0B5D2A}.calp .ct div span{font-weight:400;color:#222}.fd.calp h1{font:700 19pt/1.1 Georgia,"Times New Roman",serif;color:#12351f;text-align:right}.calp h1 small{display:block;font:700 7.5pt/1.5 Arial,sans-serif;letter-spacing:.3mm;color:#A84E08}.calp h1 small.pr{color:#B42318}'+
  '.fd.calp .cr{margin:2mm 0;font-size:7.8pt;text-align:center}.calp .cr th,.calp .cr td{border:.2mm solid #b9c5bc;padding:.9mm .5mm;line-height:1.2;white-space:nowrap}.calp .cr th{background:#12351f;color:#fff}.calp .cr th.to{background:#0B7436}.calp .cr td.to{background:#E3F4E8;font-size:10pt;color:#0B5D2A}'+
  '.calp .cal-g{flex:1;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;align-content:stretch;gap:2mm 2.6mm}.calp .cm{border:.3mm solid var(--c);border-radius:1.6mm;overflow:hidden;display:flex;flex-direction:column}.fd.calp .cm h3{background:var(--c);color:#fff;font:700 10.5pt/1 Georgia,"Times New Roman",serif;padding:1.2mm 1.8mm;display:flex;justify-content:space-between;align-items:center}.calp .cm h3 small{font:700 7pt/1 Arial,sans-serif}'+
  '.calp .cg{font-size:9.6pt;gap:.35mm .5mm;padding:0 1.2mm .6mm;position:relative}.calp .cg:before{content:"";position:absolute;left:0;right:0;top:0;height:3.9mm;background:var(--c);opacity:.12}.calp .cg u{font-size:6.6pt;line-height:3.9mm;margin-bottom:.3mm;color:var(--c)}.calp .cg b{font-weight:400;height:4.7mm;line-height:4.7mm;border-radius:.8mm}.calp .cg b.tp{font-weight:700}.calp .cg b.sb{color:#66736b}.calp .cg b.dm{color:#B42318}.calp .cg b.fo:not(.tp){opacity:.6}.calp .cg b.bi{box-shadow:inset 0 0 0 .4mm #0B5D2A;font-weight:700}.calp .cg b.eu{border-bottom:.4mm dashed #7A4300}'+
  '.fd.calp .cm p{margin:auto 0 0;padding:.4mm 1.6mm 1mm;font-size:var(--lt,8.2pt);line-height:1.28}.calp .cm p span{display:inline-block;max-width:100%;margin-right:1.6mm}.calp .cm p i{display:inline-block;width:.75em;height:.75em;border-radius:.2em;margin-right:.35em}.calp .cm p .eu{font-style:italic}'+
  '.calp .cl{gap:.6mm 4mm;font-size:7pt;margin-top:2mm;border:.2mm solid #b9c5bc;border-radius:1mm;padding:1mm 2mm;background:#F7FAF7}.calp .cl i{width:3mm;height:3mm;border-radius:.6mm;margin-right:1mm}';
document.head.appendChild(st);
window.CALEND={ano:function(a){if(a){ANO=a;tela()}return ANO},itens:itens,meus:meus,monta:monta,resumo:resumo,letivo:letivo,papel:function(){return cabe(papel())},linhas:linhas};
})();
