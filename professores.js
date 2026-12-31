/* ═════════════ PROFESSORES E ENVIO DOS CÓDIGOS (2.84) ═════════════
   A escola informa quem dá cada diário e manda, a cada professor, uma mensagem só no WhatsApp, com todos os links dele.
   Fica na própria turma, sem mudar a central: t.prof e t.tel = professor da turma (regente); t.pr = { vaga: {n,t} } = os outros
   ('ef' no 4º/5º e na EJA 1ª/2ª; LP, MT, CN... no 6º ao 9º e na EJA 3ª/4ª); t.env = { código: 'AAAA-MM-DD' } = mensagem aberta. */
(function(){
'use strict';
var VISTA='env',FILTRO='',GR=[],ED=null;
var hoje=function(){var d=new Date(agora());return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var br=function(d){var p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]:''},dig=function(t){return String(t||'').replace(/\D/g,'')};
function pode(){return SESS&&(SESS.perfil==='escola'||SESS.perfil==='admin')}
function geral(v){return !v||v==='reg'}
/* só os códigos: a vaga de componente e a de Ed. Física ficam guardadas de 2027 em diante (as turmas de 2026 são refeitas pelas planilhas toda noite) */
function guarda(t,v){return geral(v)||anoDe(t)>=2027}
function dono(t,v){if(geral(v))return {n:t.prof||'',t:t.tel||''};var p=(t.pr||{})[v];if(p&&p.n)return {n:p.n,t:p.t||''};
  var c=CKF.indexOf(v),m=(t.mod||[]).filter(function(x){return x.p&&x.c.indexOf(c)>=0})[0];return m&&ehF(t)?{n:m.p,t:telDe(m.p)}:{n:'',t:''}}
function ehF(t){return (t.anos||[]).length>0&&t.anos.every(function(n){return +n>=6&&+n<=9})}
function poe(t,v,n,tel){n=limpaNome(n||'');tel=String(tel||'').trim();if(geral(v)){t.prof=n;t.tel=tel}else{t.pr=Object.assign({},t.pr);if(n)t.pr[v]={n:n,t:tel};else delete t.pr[v];if(!Object.keys(t.pr).length)delete t.pr}toca(t)}
/* todos os professores que a escola já informou */
function pessoas(){var o={};S.turmas.forEach(function(t){if(t.esp)return;[{n:t.prof,t:t.tel}].concat(Object.keys(t.pr||{}).map(function(k){return t.pr[k]}),(t.mod||[]).map(function(m){return {n:m.p,t:''}})).forEach(function(p){if(!p||!p.n)return;var k=norm(p.n),x=o[k]||(o[k]={n:p.n,t:'',al:0});if(p.t&&anoDe(t)>=x.al){x.t=p.t;x.al=anoDe(t)}})});return o}
function telDe(n){var p=pessoas()[norm(n)];return p?p.t:''}
function lista(){var o=pessoas();return Object.keys(o).sort().map(function(k){return '<option value="'+esc(o[k].n)+'">'+esc(telFmt(o[k].t)||'sem telefone')+'</option>'}).join('')}

function nv(x){return x.vaga==='ef'?'Ed. Física':x.vagaNome.charAt(0)+x.vagaNome.slice(1).toLowerCase()}
/* ---------- agrupa os códigos por professor ---------- */
function rot(x){return x.turma+(x.vaga==='ef'?' (Ed. Física)':geral(x.vaga)?'':' ('+nv(x)+')')}
function grupos(){var g={},sem=[],num={},L=(CODS&&CODS.lista||[]).filter(function(x){return x.codigo}).map(function(x){var t=turmaDe(x.turma_id),d=t?dono(t,x.vaga):{n:'',t:''};return {x:x,t:t,n:d.n,tel:d.t}});
  L.forEach(function(q){if(q.n&&dig(q.tel)){var k=norm(q.n);(num[k]=num[k]||{})[dig(q.tel)]=q.tel}});
  L.forEach(function(q){if(!q.n){sem.push(q);return}var k=norm(q.n),ts=Object.keys(num[k]||{}),tel=dig(q.tel)?q.tel:ts.length===1?num[k][ts[0]]:'',id=k+'|'+dig(tel),o=g[id]||(g[id]={id:id,n:q.n,tel:tel,l:[],dup:ts.length>1});o.l.push(q)});
  var out=Object.keys(g).map(function(k){var o=g[k];o.l.sort(function(a,b){return rot(a.x).localeCompare(rot(b.x),'pt-BR',{numeric:true})});
    o.falta=o.l.filter(function(q){return !(q.t.env||{})[q.x.codigo]});o.abriu=o.l.filter(function(q){return q.x.ultimoEnvio||q.x.professor}).length;o.em=o.l.map(function(q){return (q.t.env||{})[q.x.codigo]||''}).sort().pop();o.wa=waLink(o.tel);
    o.st=o.abriu===o.l.length?'abriu':!o.wa?'tel':!o.falta.length?'env':'falta';return o});
  out.sort(function(a,b){return a.n.localeCompare(b.n,'pt-BR')});return {g:out,sem:sem}}
/* turma multisseriada do 1º ao 5º tem dois diários do mesmo professor: o nome do diário entra para não confundir */
function nomesD(o){var n={};o.l.forEach(function(q){n[rot(q.x)]=(n[rot(q.x)]||0)+1});return o.l.map(function(q){return rot(q.x)+(n[rot(q.x)]>1?' - '+q.x.etapaNome:'')})}
function linhas(o){return nomesD(o).map(function(n,i){return '• '+n+': '+linkDiario(o.l[i].x.codigo)})}
function texto(o){var p=o.n.split(' ')[0];p=p.charAt(0)+p.slice(1).toLowerCase();return 'Olá, '+p+'! '+(o.l.length>1?'Estes são os seus diários de classe':'Este é o seu diário de classe')+' de '+CODS.ano+', na '+ESC.nome+':\n\n'+linhas(o).join('\n')+'\n\n'+(o.l.length>1?'Toque em cada link para abrir. Eles são só seus: não repasse. Se algum não for seu, avise a escola.':'Toque no link para abrir. Ele é só seu: não repasse. Se não for a sua turma, avise a escola.')}

/* ---------- a tela ---------- */
var ant=renderCodigos;
renderCodigos=function(){ant();var r=CODS,box=$('#mc-corpo');if(!r||!(r.lista||[]).length)return;
  var tabs='<div class="pf-abas" role="tablist"><button role="tab" class="btn sm'+(VISTA==='env'?' pri':'')+'" data-pf="v-env" aria-selected="'+(VISTA==='env')+'">Enviar aos professores</button><button role="tab" class="btn sm'+(VISTA==='tur'?' pri':'')+'" data-pf="v-tur" aria-selected="'+(VISTA==='tur')+'">Ver por turma</button></div>';
  if(VISTA==='tur'){box.insertAdjacentHTML('afterbegin',tabs);return}box.innerHTML=tabs+envio()};
var ST={falta:['Falta enviar','a'],tel:['Sem WhatsApp','r'],env:['Enviado','g'],abriu:['Já abriu o diário','g']};
function envio(){var G=grupos(),h='',c={falta:0,tel:0,env:0,abriu:0};GR=G.g;GR.forEach(function(o){c[o.st]++});
  h+=(CODS.cal?'':'<div class="warnbox">Ainda não há calendário letivo de '+CODS.ano+' na central: os diários abrem, mas sem os dias letivos.</div>')+
    '<p class="note" style="margin:0 0 10px">Cada professor(a) recebe <b>uma mensagem só</b>, com todos os diários dele(a). Clique em <b>Enviar</b>: o WhatsApp deste aparelho abre com o texto pronto, e você confirma lá. <b>Confira o nome e o telefone antes</b>: o link abre a turma, com os nomes dos estudantes.</p>';
  if(G.sem.length){var pt={};G.sem.forEach(function(q){(pt[q.x.turma]=pt[q.x.turma]||[]).push(geral(q.x.vaga)?'professor(a) da turma':nv(q.x))});
    h+='<div class="mc-turma"><h3>Falta informar o professor de '+G.sem.length+' diário'+(G.sem.length===1?'':'s')+'</h3><div class="pf-sem">'+Object.keys(pt).sort(function(a,b){return a.localeCompare(b,'pt-BR',{numeric:true})}).map(function(k){return '<div><b>'+esc(k)+':</b> '+esc(pt[k].join(', '))+'</div>'}).join('')+'</div>'+(pode()?'<button class="btn pri" data-pf="novo">Informar professor</button>':'')+'</div>'}
  h+='<div class="mc-turma"><div class="pf-fil">'+[['','Todos',GR.length],['falta','Falta enviar',c.falta],['tel','Sem WhatsApp',c.tel],['env','Enviado',c.env],['abriu','Já abriu',c.abriu]].map(function(f){return '<button class="btn sm'+(FILTRO===f[0]?' pri':'')+'" data-pf="f" data-f="'+f[0]+'">'+f[1]+' ('+f[2]+')</button>'}).join('')+(pode()&&!G.sem.length?'<button class="btn sm" data-pf="novo">Informar professor</button>':'')+'</div>'+
    GR.map(function(o,i){if(FILTRO&&o.st!==FILTRO)return '';var s=ST[o.st];
      return '<div class="pf-ln"><div class="pf-p"><b>'+esc(o.n)+'</b><div class="note">'+(o.wa?esc(telFmt(o.tel)):o.tel?'telefone incompleto: '+esc(o.tel):'sem telefone')+(o.dup?' · <span style="color:#B42318">mesmo nome com telefones diferentes: confira</span>':'')+'</div><div class="note">'+nomesD(o).map(esc).join(' · ')+'</div></div>'+
        '<div class="pf-s"><span class="chip '+s[1]+'">'+s[0]+(o.st==='env'?' em '+br(o.em):'')+'</span>'+(o.st==='falta'&&o.falta.length<o.l.length?'<div class="note">'+o.falta.length+' diário(s) novo(s)</div>':'')+(o.st!=='abriu'&&o.abriu?'<div class="note">abriu '+o.abriu+' de '+o.l.length+'</div>':'')+'</div>'+
        (pode()?'<div class="pf-b">'+(o.wa?'<a class="btn sm'+(o.st==='falta'?' pri':'')+'" target="_blank" rel="noopener" data-pf="env" data-i="'+i+'" href="'+o.wa+'?text='+encodeURIComponent(texto(o))+'">'+(o.em?'Reenviar':'Enviar')+'</a>':'<button class="btn sm pri" data-pf="ed" data-i="'+i+'">Completar</button>')+'<button class="btn sm" data-pf="cop" data-i="'+i+'">Copiar</button>'+(o.wa?'<button class="btn sm" data-pf="ed" data-i="'+i+'">Editar</button>':'')+(o.em&&o.st==='env'?'<button class="btn sm" data-pf="nao" data-i="'+i+'" title="Volta para Falta enviar">Não enviei</button>':'')+'</div>':'')+'</div>'}).join('')+
    (GR.length?'':'<p class="note">Nenhum professor informado ainda.</p>')+'</div>';return h}
function marca(o,v){o.l.forEach(function(q){q.t.env=Object.assign({},q.t.env);if(v)q.t.env[q.x.codigo]=v;else delete q.t.env[q.x.codigo];toca(q.t)});salvar()}
function refaz(){var b=$('#mc-corpo'),s=b.scrollTop;renderCodigos();b.scrollTop=s}

/* ---------- informar ou editar um professor: nome, WhatsApp e todos os diários dele de uma vez ---------- */
var D=document.createElement('dialog');D.id='dlg-prof';D.className='wide';document.body.appendChild(D);
function abre(o){ED=o||null;var L=(CODS.lista||[]).filter(function(x){return x.codigo&&turmaDe(x.turma_id)}),T={},ordem=[],meus={},fora=0;if(o)o.l.forEach(function(q){meus[q.x.codigo]=1});
  L.forEach(function(x){var t=turmaDe(x.turma_id);if(!guarda(t,x.vaga)){fora++;return}if(!T[x.turma_id]){T[x.turma_id]=[];ordem.push(x.turma_id)}T[x.turma_id].push(x)});
  ordem.sort(function(a,b){return T[a][0].turma.localeCompare(T[b][0].turma,'pt-BR',{numeric:true})});
  D.innerHTML='<h3>'+(o?'Editar professor(a)':'Informar professor(a)')+'</h3><div class="params"><label>Nome completo<input id="pf-n" list="pf-l" style="min-width:260px" value="'+esc(o?o.n:'')+'"></label><datalist id="pf-l">'+lista()+'</datalist><label>WhatsApp, com DDD<input id="pf-t" inputmode="tel" placeholder="(91) 9 0000-0000" value="'+esc(o?o.tel:'')+'"></label></div>'+
    '<p class="note" style="margin:8px 0 4px"><b>Marque os diários deste(a) professor(a)</b>, em todas as turmas. O nome ao lado mostra quem está informado hoje.</p><div class="pf-tur">'+ordem.map(function(k){return '<div class="pf-t"><b>'+esc(T[k][0].turma)+'</b><div class="anos-sel"><div class="grp">'+T[k].map(function(x){var d=dono(turmaDe(k),x.vaga),eu=meus[x.codigo];
      return '<label class="ck"><input type="checkbox" data-c="'+esc(x.codigo)+'"'+(eu?' checked':'')+'><span>'+esc(geral(x.vaga)?(T[k].filter(function(y){return geral(y.vaga)}).length>1?x.etapaNome:x.vaga?'Regente':'Professor(a) da turma'):nv(x))+(d.n&&!eu?' <small>· '+esc(d.n.split(' ')[0])+'</small>':'')+'</span></label>'}).join('')+'</div></div></div>'}).join('')+'</div>'+
    (fora?'<p class="note">Educação Física e componentes de turmas de 2026 não aparecem: o professor por componente vale de 2027 em diante.</p>':'')+
    '<p class="note" id="pf-m" role="alert" style="color:#B42318"></p><div class="row"><button class="btn" data-pf="x">Cancelar</button><button class="btn pri" data-pf="ok">Salvar</button></div>';
  D.showModal();$('#pf-n').focus()}
D.addEventListener('change',function(ev){var e=ev.target;if(e.id==='pf-n'){var t=telDe(e.value);if(t&&!$('#pf-t').value.trim())$('#pf-t').value=telFmt(t);return}
  /* multisseriada do 1º ao 5º: os dois diários são do mesmo professor da turma */
  if(e.dataset.c){var x=cod(e.dataset.c);if(geral(x.vaga))(CODS.lista||[]).forEach(function(y){if(y.turma_id===x.turma_id&&geral(y.vaga)&&y.codigo){var i=D.querySelector('[data-c="'+y.codigo+'"]');if(i)i.checked=e.checked}})}});
function cod(c){return CODS.lista.filter(function(y){return y.codigo===c})[0]}
async function salva(){var n=limpaNome($('#pf-n').value),tel=$('#pf-t').value.trim(),m=$('#pf-m'),mc=[].slice.call(D.querySelectorAll('[data-c]'));
  if(n.split(' ').length<2){m.textContent='Escreva o nome completo.';return}if(tel&&!waLink(tel)){m.textContent='Telefone incompleto: confira o número com o DDD.';return}
  var sim=mc.filter(function(i){return i.checked}).map(function(i){return cod(i.dataset.c)}),era={};if(ED)ED.l.forEach(function(q){era[q.x.codigo]=1});if(!sim.length&&!ED){m.textContent='Marque ao menos um diário.';return}
  /* diário que já tinha sido mandado a outra pessoa: o link antigo continua abrindo a turma */
  var troca=[],feito={},mexe=function(x,nn,tt){var t=turmaDe(x.turma_id),k=x.turma_id+'|'+(geral(x.vaga)?'':x.vaga),d=feito[k]?null:dono(t,x.vaga);if(!feito[k])feito[k]=d.n;var velho=feito[k];
    if(velho&&norm(velho)!==norm(nn)&&((t.env||{})[x.codigo]||x.professor||x.ultimoEnvio))troca.push(x);
    if(d&&(d.n!==nn||String(d.t||'')!==tt))poe(t,x.vaga,nn,tt)};
  sim.forEach(function(x){mexe(x,n,tel)});if(ED)ED.l.forEach(function(q){if(sim.indexOf(q.x)<0)mexe(q.x,'','')});
  salvar();D.close();
  if(troca.length&&confirm('Mudou o professor de diário que já tinha sido enviado:\n\n'+troca.map(function(x){return '• '+rot(x)}).join('\n')+'\n\nSe é outra pessoa, clique em OK: o código antigo para de funcionar e o sistema cria um novo. O que já foi lançado continua guardado.\n\nSe só corrigiu o nome, clique em Cancelar: o código continua o mesmo.')){for(var i=0;i<troca.length;i++)await carregarCodigos('trocar',troca[i].codigo)}
  refaz();toast('Professor(a) salvo(a).')}

document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-pf]');if(!b)return;var a=b.dataset.pf,o=GR[+b.dataset.i];
  if(a==='v-env'||a==='v-tur'){VISTA=a.slice(2);renderCodigos()}
  else if(a==='f'){FILTRO=b.dataset.f;refaz()}
  else if(a==='novo')abre(null);else if(a==='ed')abre(o);else if(a==='x')D.close();else if(a==='ok')salva();
  else if(a==='env')setTimeout(function(){marca(o,hoje());refaz()},0);
  else if(a==='nao'){marca(o,'');refaz()}
  else if(a==='cop'){var t=texto(o);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Mensagem copiada.')},function(){prompt('Copie a mensagem:',t)})}});

/* ---------- na janela da turma ---------- */
$('#dt-mod').insertAdjacentHTML('beforebegin','<div id="dt-prs" hidden></div>');
var AL=0,TMP={};
function vagas(an){if(!an.length||AL<2027)return [];if(an.every(function(n){return n>=6&&n<=9}))return CKF.map(function(k,i){return [k,COMPF[i]]});if(an.every(function(n){return n===13||n===14}))return CKF.map(function(k,i){return [k,COMPF[i]]}).filter(function(v){return ['ER','AM','LI'].indexOf(v[0])<0});
  if(an.some(function(n){return n===4||n===5})||an.every(function(n){return n===11||n===12}))return [['ef','ED. FÍSICA']];return []}
function marcados(){return $$('#dt-anos input').filter(function(c){return c.checked}).map(function(c){return +c.dataset.ano})}
function desenha(){var v=vagas(marcados()),bx=$('#dt-prs'),ab=bx.querySelector('details');bx.hidden=!v.length;if(!v.length){bx.innerHTML='';return}
  bx.innerHTML='<div class="anos-box"><details'+(ab&&ab.open||v.length===1?' open':'')+'><summary><b>'+(v.length===1?'Professor(a) de Educação Física':'Professor(a) de cada componente')+'</b> <span class="note">'+(v.length===1?'se for outra pessoa ou o(a) mesmo(a), informe aqui para receber o código':'cada um recebe o código do seu diário')+'</span></summary><datalist id="dt-pl">'+lista()+'</datalist>'+v.map(function(q){var p=TMP[q[0]]||{};return '<div class="params pf-c" data-v="'+q[0]+'"><span class="pf-r">'+esc(q[1])+'</span><label>Nome<input class="pf-dn" list="dt-pl" value="'+esc(p.n||'')+'" style="min-width:220px"></label><label>WhatsApp<input class="pf-dt" inputmode="tel" value="'+esc(p.t||'')+'"></label></div>'}).join('')+'</details></div>'}
$('#dt-prs').addEventListener('change',function(ev){var w=ev.target.closest('[data-v]');if(!w)return;var n=w.querySelector('.pf-dn'),t=w.querySelector('.pf-dt');if(ev.target===n&&!t.value.trim()){var x=Object.keys(TMP).filter(function(k){return norm(TMP[k].n)===norm(n.value)&&TMP[k].t})[0];t.value=x?TMP[x].t:telFmt(telDe(n.value))}TMP[w.dataset.v]={n:limpaNome(n.value),t:t.value.trim()}});
$('#dt-prof').setAttribute('list','dt-pl2');$('#dt-prof').insertAdjacentHTML('afterend','<datalist id="dt-pl2"></datalist>');
$('#dt-prof').addEventListener('change',function(){if(!$('#dt-tel').value.trim())$('#dt-tel').value=telFmt(telDe(this.value))});
$('#dt-anos').addEventListener('change',desenha);$('#dt-nome').addEventListener('input',function(){setTimeout(desenha,0)});
var ea=editarTurma;editarTurma=function(t){AL=t?anoDe(t):(TAB==='matric'?matAno():anoVer());TMP=JSON.parse(JSON.stringify(t&&t.pr||{}));$('#dt-prs').innerHTML='';ea(t);$('#dt-pl2').innerHTML=lista();desenha()};
document.addEventListener('click',function(ev){if(!(ev.target.closest&&ev.target.closest('#dt-ok')))return;var alvo=TED,v=vagas(marcados()).map(function(q){return q[0]}),novo={};v.forEach(function(k){if(TMP[k]&&TMP[k].n)novo[k]=TMP[k]});
  setTimeout(function(){if($('#dlg-turma').open)return;var t=alvo||turmaDe(TSEL);if(!t||AL<2027||JSON.stringify(t.pr||{})===JSON.stringify(novo))return;if(Object.keys(novo).length)t.pr=novo;else delete t.pr;toca(t);salvar()},0)},true);
document.head.insertAdjacentHTML('beforeend','<style>.pf-abas,.pf-fil{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.pf-sem{font-size:13px;line-height:1.6;margin:0 0 10px}.pf-ln{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:10px 0;border-top:1px solid #e5ece7}.pf-p{flex:1 1 260px;min-width:0}.pf-s{flex:0 0 150px}.pf-b{display:flex;flex-wrap:wrap;gap:6px}.pf-b .btn{text-decoration:none}.pf-tur{max-height:46vh;overflow:auto;border:1px solid #d5ded8;border-radius:8px;padding:4px 10px}.pf-t{padding:8px 0;border-bottom:1px solid #eef2ef}.pf-t .grp{flex-wrap:wrap}.pf-c{align-items:end;margin:6px 0}.pf-r{flex:0 0 150px;font-size:13px;font-weight:600;padding-bottom:8px}#dt-prs summary{cursor:pointer;padding:4px 0}@media(max-width:640px){.pf-r{flex-basis:100%;padding:0}.pf-c input,#dlg-prof .params input{min-width:0!important;width:100%}.pf-c label,#dlg-prof .params label{flex:1 1 100%}.pf-b .btn{min-height:40px}}</style>');
window.PROFS={grupos:grupos,texto:texto,dono:dono,abre:abre};
})();
