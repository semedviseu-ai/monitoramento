/* ═════════════ LISTA PARA ARQUIVO (2.89) ═════════════
   Documentos → Lista para arquivo: relação dos estudantes do ano com nascimento, situação final, caixa e pasta, e a etiqueta da caixa.
   Decisão do Robson (31/12/2026): o brasão da escola sai SÓ aqui (lista e etiqueta), ao lado do da Prefeitura e na mesma altura.
   Não levar para declarações, atas e boletins. Tudo fica nos registros da escola (ação "fichas"), sem mudar a central:
   edoc_brasao_<escola> = {img}; edoc_arq_<turma> = {arq:{idEstudante:[caixa,pasta]}}. */
(function(){
'use strict';
var P=$('#p-docs'),V=null,U={ano:0,tur:'',quem:'todos',ord:'turma',folha:false},ABERTA=false;

/* ---------- dados ---------- */
function idB(){return 'edoc_brasao_'+ESC.codigo}
function bras(){return (S.fichas[idB()]||{}).img||''}
function mapa(){var m={};Object.keys(S.fichas||{}).forEach(function(k){if(k.indexOf('edoc_arq_')!==0)return;var q=S.fichas[k].arq||{};Object.keys(q).forEach(function(id){var u=S.fichas[k].upd||0;if(!m[id]||m[id].u<u)m[id]={c:q[id][0]||'',p:q[id][1]||'',k:k,u:u}})});return m}
/* grava vários de uma vez: L = [[estudante, caixa, pasta]] */
function poe(L){var m=mapa(),R={};L.forEach(function(x){var a=x[0],k='edoc_arq_'+a.turma,v=m[a.id];
    if(v&&v.k!==k){R[v.k]=1;delete S.fichas[v.k].arq[a.id]} /* mudou de turma: leva junto */
    var f=fichaDe(k,true);f.arq=f.arq||{};if(x[1]||x[2])f.arq[a.id]=[x[1],x[2]];else delete f.arq[a.id];R[k]=1});
  Object.keys(R).forEach(function(k){tocaF(S.fichas[k])});salvar()}
function limpaN(v){return String(v||'').replace(/\s+/g,' ').trim().slice(0,12)}
/* anos de estudo que a escola oferece neste ano letivo ou no seguinte */
function oferece(ano){var o={};[ano,ano+1].forEach(function(y){turmasAno(y).forEach(function(t){(t.anos||[]).forEach(function(n){o[n]=1})})});return o}
function saiu(a,O){if(/^[TDF]$/.test(mvSaida(a)))return true;if(['AP','CONC'].indexOf(sitFinal(a))<0)return false;var n=anoNum(a);if(n==null)return false;return n===9||n===14||!O[n===-1?1:+n+1]}
function situ(a){var s=mvSaida(a),d=dataSaida(a);if(/^[TDF]$/.test(s))return NOME_SIT[s].toUpperCase()+(isoOk(d)?' '+d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'');var t=situTxt(calc(a));return /RISCO|CURSANDO|FREQUENTANDO/.test(t)||!t?'CURSANDO':t}
function cmp(a,b){return String(a).localeCompare(String(b),'pt-BR',{numeric:true})}
function lista(){var m=mapa(),O=oferece(U.ano),l=[];turmasAno(U.ano).forEach(function(t){if(U.tur&&U.tur!==t.id)return;alunosDa(t.id).slice().sort(function(a,b){return cmp(a.nome,b.nome)}).forEach(function(a){var v=m[a.id]||{};
    if(U.quem==='sai'&&!saiu(a,O))return;if(U.quem==='cx'&&!v.c)return;l.push({a:a,t:t,c:v.c||'',p:v.p||'',s:situ(a)})})});
  if(U.ord==='alfa')l.sort(function(x,y){return cmp(x.a.nome,y.a.nome)});
  if(U.ord==='cx')l.sort(function(x,y){return (x.c?0:1)-(y.c?0:1)||cmp(x.c,y.c)||cmp(x.p,y.p)||cmp(x.a.nome,y.a.nome)});return l}

/* ---------- brasão: apara as bordas vazias e reduz, para caber na ficha e sair sempre do mesmo tamanho ---------- */
function trata(arq){return new Promise(function(ok,no){var u=URL.createObjectURL(arq),i=new Image();i.onerror=function(){URL.revokeObjectURL(u);no(new Error('Este arquivo não abriu como imagem. Use PNG ou JPG.'))};
  i.onload=function(){try{var k=Math.min(1,900/Math.max(i.width,i.height)),w=Math.max(1,Math.round(i.width*k)),h=Math.max(1,Math.round(i.height*k)),c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,w,h);
      var d=g.getImageData(0,0,w,h).data,x0=w,y0=h,x1=-1,y1=-1;for(var y=0;y<h;y++)for(var x=0;x<w;x++){var q=(y*w+x)*4;if(d[q+3]>20&&(d[q]<242||d[q+1]<242||d[q+2]<242)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
      if(x1<x0||y1<y0)throw new Error('A imagem está em branco.');var W=x1-x0+1,H=y1-y0+1,out='';
      [340,280,230,190,150,120].some(function(m){var z=Math.min(1,m/Math.max(W,H)),e=document.createElement('canvas');e.width=Math.max(1,Math.round(W*z));e.height=Math.max(1,Math.round(H*z));var r=e.getContext('2d');r.imageSmoothingQuality='high';r.drawImage(c,x0,y0,W,H,0,0,e.width,e.height);
        out=e.toDataURL('image/webp',.86);if(out.indexOf('data:image/webp')!==0||out.length>34000){var pn=e.toDataURL('image/png');if(pn.length<=34000)out=pn;else if(out.indexOf('data:image/webp')!==0){r.globalCompositeOperation='destination-over';r.fillStyle='#fff';r.fillRect(0,0,e.width,e.height);out=e.toDataURL('image/jpeg',.86)}}
        return out.length<=34000});
      if(out.length>34000)throw new Error('Não consegui reduzir esta imagem. Tente outra.');ok(out)}catch(e){no(e)}finally{URL.revokeObjectURL(u)}};i.src=u})}

/* ---------- tela ---------- */
V=document.createElement('div');V.id='arq';V.hidden=true;P.insertBefore(V,P.firstChild);
var cols=P.querySelector('.cols'),bt=document.createElement('button');bt.className='btn';bt.id='arq-abre';bt.style.cssText='width:100%;margin-top:12px';bt.textContent='Lista para arquivo';bt.title='Relação de estudantes com caixa e pasta, com o brasão da escola';cols.querySelector('.card').appendChild(bt);
function troca(on){ABERTA=on;V.hidden=!on;cols.hidden=on;cols.style.display=on?'none':'';if(on){var A=anosDados();if(A.indexOf(U.ano)<0)U.ano=anoVer();tela();window.scrollTo(0,0)}}
bt.onclick=function(){troca(true)};
var ir=irTab;irTab=function(){var r=ir.apply(this,arguments);if(ABERTA&&TAB!=='docs')troca(false);return r};
function sel(id,ops,v){return '<select id="'+id+'">'+ops.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>'}
var QUEM=[['todos','Todos os estudantes'],['sai','Só os que saíram da escola'],['cx','Só os que já têm caixa']];
function tela(){if(!S||!ESC)return;var ts=turmasAno(U.ano);if(U.tur&&!ts.some(function(t){return t.id===U.tur}))U.tur='';var l=lista(),b=bras(),cx={};l.forEach(function(x){if(x.c)cx[x.c]=1});var nc=l.filter(function(x){return x.c}).length;
  V.innerHTML='<div class="cab"><div><h1>Lista para arquivo</h1><div class="note">Anote a caixa e a pasta de cada estudante e imprima a relação do ano.</div></div><div class="ac"><button class="btn" data-q="volta">Voltar aos documentos</button><button class="btn" data-q="etq"'+(nc?'':' disabled title="Informe a caixa de pelo menos um estudante"')+'>Etiquetas das caixas</button><button class="btn pri" data-q="imp"'+(l.length?'':' disabled')+'>Imprimir lista</button></div></div>'+
    '<div class="card arq-b"><div class="arq-br"><img src="'+DOC_BRASAO+'" alt="Brasão de Viseu">'+(b?'<img src="'+b+'" alt="Brasão da escola">':'<span>Brasão da escola</span>')+'</div><div style="flex:1;min-width:200px"><b>Brasão da escola</b><div class="note">'+(b?'Sai ao lado do brasão de Viseu, na mesma altura, só na lista e nas etiquetas.':'Coloque uma vez só. A lista também imprime sem ele.')+'</div></div><div class="arq-bb"><button class="btn sm" data-q="br">'+(b?'Trocar':'Colocar brasão')+'</button>'+(b?'<button class="btn sm" data-q="brx">Remover</button>':'')+'</div><input type="file" id="arq-f" accept="image/*" hidden></div>'+
    '<div class="card"><div class="params"><label>Ano letivo'+sel('arq-ano',anosDados().map(function(a){return [a,a]}),U.ano)+'</label><label>Turma'+sel('arq-tur',[['','Todas as turmas']].concat(ts.map(function(t){return [t.id,t.nome+(t.turno?' · '+t.turno:'')]})),U.tur)+'</label><label>Quem entra'+sel('arq-quem',QUEM,U.quem)+'</label><label>Ordem'+sel('arq-ord',[['turma','Por turma'],['alfa','Alfabética, tudo junto'],['cx','Por caixa e pasta']],U.ord)+'</label></div>'+
    (U.quem==='sai'?'<p class="note" style="margin:8px 0 0">Entram os transferidos, desistentes e falecidos e quem concluiu o último ano que a escola oferece.</p>':'')+
    '<div class="bar" style="margin:12px 0 8px;flex-wrap:wrap;gap:8px"><b>'+l.length+' estudante'+(l.length===1?'':'s')+'</b><span class="note" style="margin:0">'+nc+' com caixa, em '+Object.keys(cx).length+' caixa'+(Object.keys(cx).length===1?'':'s')+'</span><span class="sp"></span>'+(U.ord==='turma'?'<label class="note" style="margin:0"><input type="checkbox" id="arq-fl"'+(U.folha?' checked':'')+'> Cada turma em uma folha</label>':'')+'<button class="btn sm" data-q="num"'+(l.length?'':' disabled')+'>Numerar automaticamente</button></div>'+
    (l.length?'<div class="tw"><table class="t arq-t"><thead><tr><th>Nº</th><th class="l">Estudante</th><th class="h">Nascimento</th><th class="h">Turma</th><th class="h">Situação final</th><th>Caixa</th><th>Pasta</th></tr></thead><tbody>'+l.map(function(x,i){return '<tr data-id="'+esc(x.a.id)+'"><td>'+(i+1)+'</td><td class="l"><b>'+esc(x.a.nome)+'</b><div class="sub">'+[fmtNasc(x.a.nasc),x.t.nome,x.s].filter(Boolean).map(esc).join(' · ')+'</div></td><td class="h">'+(fmtNasc(x.a.nasc)||'<span class="note">falta</span>')+'</td><td class="h">'+esc(x.t.nome)+'</td><td class="h">'+esc(x.s)+'</td><td><input data-c="c" value="'+esc(x.c)+'" maxlength="12" aria-label="Caixa de '+esc(x.a.nome)+'"></td><td><input data-c="p" value="'+esc(x.p)+'" maxlength="12" aria-label="Pasta de '+esc(x.a.nome)+'"></td></tr>'}).join('')+'</tbody></table></div>':'<p class="note">'+(U.quem==='cx'?'Nenhum estudante com caixa informada.':U.quem==='sai'?'Nenhum estudante saiu, com esta escolha.':'Nenhuma turma com estudantes em '+U.ano+'.')+'</p>')+'</div>'}
/* outro aparelho da escola gravou: atualiza, sem atrapalhar quem está digitando */
var sf=syncFichas;syncFichas=async function(){var n=await sf.apply(this,arguments);if(n&&ABERTA&&TAB==='docs'&&!(document.activeElement&&V.contains(document.activeElement)&&/INPUT|SELECT/.test(document.activeElement.tagName)))setTimeout(tela,0);return n};

var D=document.createElement('dialog');D.id='dlg-arq';D.style.cssText='max-width:460px;width:94vw';document.body.appendChild(D);
function numera(){var l=lista(),m=0;l.forEach(function(x){m=Math.max(m,parseInt(x.c,10)||0)});
  D.innerHTML='<h3>Numerar automaticamente</h3><p class="note" style="margin-top:0">Segue a ordem da lista que está na tela: '+l.length+' estudante(s).</p><div class="params"><label>Primeira caixa<input type="number" min="1" id="an-c" value="'+(m||1)+'"></label><label>Primeira pasta<input type="number" min="1" id="an-p" value="1"></label><label>Pastas por caixa<input type="number" min="1" id="an-n" value="50"></label></div>'+
    '<p style="margin:12px 0 4px"><label><input type="checkbox" id="an-s"> Continuar a numeração das pastas na caixa seguinte</label></p><p style="margin:0"><label><input type="checkbox" id="an-b" checked> Preencher só quem está em branco</label></p><div class="row"><button class="btn" data-q="x">Cancelar</button><button class="btn pri" data-q="numok">Numerar</button></div>';D.showModal()}
function numok(){var c=+$('#an-c').value,p=+$('#an-p').value,n=+$('#an-n').value,seg=$('#an-s').checked,l=lista(),R=[],pos=p-1,q;if(!(c>0&&p>0&&n>0)){aviso('Informe números maiores que zero.');return}
  if($('#an-b').checked)l=l.filter(function(x){return !x.c&&!x.p});else if((q=l.filter(function(x){return x.c||x.p}).length)&&!confirm(q+' estudante(s) já têm caixa ou pasta. Trocar por números novos?'))return;
  var ja={},m=mapa(),fz={};l.forEach(function(x){fz[x.a.id]=1});Object.keys(m).forEach(function(id){var a=alunoDe(id),t=a&&turmaDe(a.turma);if(t&&anoDe(t)===U.ano&&!fz[id])ja[m[id].c+'|'+m[id].p]=1}); /* não repete caixa e pasta já usadas no ano */
  l.forEach(function(x){var i,pa,cx;do{i=Math.floor(pos/n);cx=c+i;pa=seg?pos+1:pos%n+1;pos++}while(ja[cx+'|'+pa]);R.push([x.a,String(cx),String(pa)])});
  if(R.length)poe(R);D.close();tela();toast(R.length?R.length+' estudante(s) numerado(s).':'Todos já tinham caixa ou pasta.',5000)}

/* ---------- papel ---------- */
function topo(){var b=bras();return '<div class="qt"><div class="qb"><img src="'+DOC_BRASAO+'"></div><div class="qn">PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO<br><b>'+esc(ESC.nome)+'</b></div><div class="qb">'+(b?'<img src="'+b+'">':'')+'</div></div>'}
function papel(){var l=lista(),g=U.ord==='turma',MAX=228,pgs=[[]],h=0,tu=null,cab=7,n=0;
  var nova=function(){pgs.push([]);h=0},col='<tr class="qh"><th style="width:9mm">Nº</th><th class="l">ESTUDANTE</th><th style="width:22mm">NASCIMENTO</th>'+(g?'':'<th style="width:36mm">TURMA</th>')+'<th style="width:43mm">SITUAÇÃO FINAL</th><th style="width:14mm">CAIXA</th><th style="width:14mm">PASTA</th></tr>';
  var abre=function(x,cont){if(g){pgs[pgs.length-1].push('<tr class="qg"><td colspan="6">'+esc(x.t.nome)+(x.t.turno?' · '+esc(x.t.turno):'')+(cont?' (continuação)':' · '+l.filter(function(y){return y.t===x.t}).length+' estudante(s)')+'</td></tr>');h+=7}pgs[pgs.length-1].push(col);h+=cab};
  l.forEach(function(x){if(g&&x.t!==tu){if(tu&&(U.folha||h+7+cab+18>MAX))nova();tu=x.t;n=0;abre(x)}else if(!g&&!tu){tu=1;abre(x)}
    if(h+6>MAX){nova();abre(x,true)}n++;h+=6;
    pgs[pgs.length-1].push('<tr><td>'+n+'</td><td class="l'+(x.a.nome.length>(g?40:28)?' lg':'')+'">'+esc(x.a.nome)+'</td><td>'+fmtNasc(x.a.nasc)+'</td>'+(g?'':'<td class="'+(x.t.nome.length>15?'lg':'')+'">'+esc(x.t.nome)+'</td>')+'<td class="'+(x.s.length>20?'lg':'')+'">'+esc(x.s)+'</td><td><b>'+esc(x.c)+'</b></td><td><b>'+esc(x.p)+'</b></td></tr>')});
  var cg='<colgroup>'+(g?[9,0,22,43,14,14]:[9,0,22,36,40,14,14]).map(function(w){return '<col'+(w?' style="width:'+w+'mm"':'')+'>'}).join('')+'</colgroup>';
  var tit='RELAÇÃO DE ESTUDANTES PARA ARQUIVO',sub='Ano letivo '+U.ano+' · '+(U.quem==='sai'?'Estudantes que saíram da escola':U.quem==='cx'?'Estudantes com caixa informada':'Todos os estudantes')+' · '+l.length+' no total';
  return pgs.map(function(p,i){return '<div class="fd portrait arqp">'+topo()+'<h1>'+tit+'</h1><p class="qs">'+esc(sub)+'</p><table>'+cg+p.join('')+'</table>'+(i===pgs.length-1?'<div class="qa"><div>Responsável pelo arquivo</div><div>Direção ou responsável pela escola</div></div>':'')+'<div class="qp"><span>Emitida em '+fmtNasc(hojeISO())+'</span><span>Folha '+(i+1)+' de '+pgs.length+'</span></div></div>'}).join('')}
function etiquetas(){var C={},O=[];lista().forEach(function(x){if(!x.c)return;if(!C[x.c]){C[x.c]=[];O.push(x.c)}C[x.c].push(x)});O.sort(cmp);
  var E=O.map(function(c){var l=C[c],p=l.map(function(x){return x.p}).filter(Boolean).sort(cmp),t={},T,nm=l.slice().sort(function(x,y){return cmp(x.p,y.p)||cmp(x.a.nome,y.a.nome)}).map(function(x){return x.a.nome});l.forEach(function(x){t[x.t.nome]=1});T=Object.keys(t).sort(cmp);
    return '<div class="qe">'+topo()+'<div class="qc"><small>ARQUIVO ESCOLAR · CAIXA</small><b'+(c.length>4?' style="font-size:44pt"':'')+'>'+esc(c)+'</b></div><table><tr><th>Ano letivo</th><td>'+U.ano+'</td><th>Pastas</th><td>'+(p.length?esc(p[0])+(p.length>1?' a '+esc(p[p.length-1]):''):'')+'</td><th>Estudantes</th><td>'+l.length+'</td></tr><tr><th>Turmas</th><td colspan="5">'+esc(T.length>8?T.slice(0,8).join(', ')+' e mais '+(T.length-8):T.join(', '))+'</td></tr><tr><th>De</th><td colspan="5">'+esc(nm[0])+(nm.length>1?' <i>até</i> '+esc(nm[nm.length-1]):'')+'</td></tr></table></div>'}),h='';
  for(var i=0;i<E.length;i+=2)h+='<div class="fd portrait arqe">'+E[i]+(E[i+1]||'')+'</div>';return h}
function imprime(h){$('#print').innerHTML=h;setTimeout(function(){window.print()},250)}

/* ---------- eventos ---------- */
function clica(ev){var b=ev.target.closest('[data-q]');if(!b)return;var q=b.dataset.q;
  if(q==='volta')troca(false);else if(q==='imp')imprime(papel());else if(q==='etq')imprime(etiquetas());else if(q==='br')$('#arq-f').click();else if(q==='x')D.close();else if(q==='num')numera();else if(q==='numok')numok()
  else if(q==='brx'){if(!confirm('Remover o brasão da escola da lista e das etiquetas?'))return;S.flap[idB()]=depoisDe(S.fichas[idB()]);delete S.fichas[idB()];salvar();tela()}}
V.addEventListener('click',clica);D.addEventListener('click',clica);
V.addEventListener('change',async function(ev){var e=ev.target;if(e.dataset.c){var id=e.closest('tr').dataset.id,a=alunoDe(id),i=e.closest('tr').querySelectorAll('input');e.value=limpaN(e.value);if(a)poe([[a,limpaN(i[0].value),limpaN(i[1].value)]]);V.querySelector('[data-q=etq]').disabled=false;return}
  if(e.id==='arq-f'){var f=e.files[0];if(!f)return;try{var im=await trata(f),r=fichaDe(idB(),true);r.img=im;tocaF(r);salvar();tela();toast('Brasão da escola guardado.')}catch(x){aviso(x.message)}e.value='';return}
  if(e.id==='arq-ano')U.ano=+e.value;else if(e.id==='arq-tur')U.tur=e.value;else if(e.id==='arq-quem')U.quem=e.value;else if(e.id==='arq-ord')U.ord=e.value;else if(e.id==='arq-fl'){U.folha=e.checked;return}else return;tela()});
V.addEventListener('keydown',function(ev){var e=ev.target;if(ev.key!=='Enter'||!e.dataset.c)return;ev.preventDefault();var n=e.closest('tr').nextElementSibling;if(n)n.querySelector('[data-c='+e.dataset.c+']').focus();else e.blur()});
var ab=abrirEscola;abrirEscola=function(){if(ABERTA)troca(false);U={ano:0,tur:'',quem:'todos',ord:'turma',folha:false};return ab.apply(this,arguments)};

var st=document.createElement('style');st.textContent='.arq-b{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.arq-br{display:flex;gap:10px;align-items:center}.arq-br img{height:58px;max-width:92px;object-fit:contain}.arq-br span{width:58px;height:58px;border:2px dashed #9db3a3;border-radius:10px;font-size:11px;line-height:1.2;color:var(--mut);display:flex;align-items:center;justify-content:center;text-align:center}.arq-bb{display:flex;gap:8px}'+
  '#p-docs #arq .params label{margin:0}#p-docs #arq .bar label{font-weight:400}#arq .arq-t td input{width:72px;min-height:36px;padding:4px 6px;border:1px solid #9db3a3!important;border-radius:8px;font:inherit;text-align:center;background:#fff!important}#arq .arq-t td:first-child,#arq .arq-t td:nth-last-child(-n+2){text-align:center}@media(max-width:900px){#p-docs .cols{grid-template-columns:minmax(0,1fr)!important}}.arq-t .sub{display:none}@media(max-width:760px){.arq-t .h{display:none}.arq-t .sub{display:block;font-size:12.5px;color:var(--mut);font-weight:400}#arq .arq-t td input{width:54px;min-height:42px}.arq-t td,.arq-t th{padding-left:5px;padding-right:5px}}'+
  '.fd.arqp,.fd.arqe{font-family:Arial,Helvetica,sans-serif;font-size:9pt;padding:8mm 9mm 6mm}.qt{display:flex;align-items:center;justify-content:space-between;gap:4mm}.qt .qb{width:28mm;height:19mm;display:flex;align-items:center;justify-content:center}.qt .qb img{height:19mm;max-width:28mm;object-fit:contain}.qt .qn{flex:1;text-align:center;font-size:9.5pt;line-height:1.35}.qt .qn b{font-size:11pt}'+
  '.fd.arqp h1{text-align:center;font-size:13pt;margin-top:3mm}.fd.arqp .qs{text-align:center;font-size:9pt;margin:.8mm 0 2.5mm}.fd.arqp table{table-layout:fixed}.fd.arqp td,.fd.arqp th{border:.2mm solid #555;height:6mm;padding:0 1mm;text-align:center;font-size:8.8pt;line-height:1.05;overflow:hidden}.fd.arqp th{height:7mm;font-size:7.8pt;background:#e3eedc}.fd.arqp .l{text-align:left}.fd.arqp .lg{font-size:6.8pt;line-height:1}.fd.arqp .qg td{height:7mm;border-width:0;text-align:left;font-weight:700;font-size:10pt;vertical-align:bottom;padding-bottom:.8mm}'+
  '.fd.arqp .qa{position:absolute;left:9mm;right:9mm;bottom:13mm;display:flex;justify-content:space-around}.fd.arqp .qa div{width:76mm;border-top:.2mm solid;text-align:center;font-size:8.5pt;padding-top:.6mm}.fd.arqp .qp{position:absolute;left:9mm;right:9mm;bottom:5mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#333}'+
  '.fd.arqe{padding:8mm 10mm}.qe{border:.6mm solid #0B5D2A;border-radius:3mm;height:136mm;padding:6mm 7mm;display:flex;flex-direction:column}.qe+.qe{margin-top:8mm}.qe .qc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}.qe .qc small{font-size:12pt;letter-spacing:.4mm}.qe .qc b{font-size:80pt;line-height:1.05;color:#0B5D2A}.qe td,.qe th{border:.2mm solid #555;padding:1.6mm 2mm;text-align:left;font-size:11pt}.qe th{background:#e3eedc;width:24mm;font-size:9.5pt}.qe i{font-style:normal;color:#555}';
document.head.appendChild(st);
window.ARQ={papel:papel,etiquetas:etiquetas,lista:lista,mapa:mapa,poe:poe,U:function(){return U},trata:trata};
})();
