/* ═════════════ CONTATOS DAS ESCOLAS (2.82) ═════════════
   1. Direção e coordenação: a janela ganha e-mail, vice-direção e secretaria (precisa do Contatos.gs 2.51 na central).
   2. Importar do encontro: lê o arquivo gerado no sistema de Formações (Participantes, botão Contatos para o Escola em Dia), mostra
      escola por escola o que muda e só grava depois da confirmação. Não recebe CPF. */
(function(){
'use strict';
var FN={dir:'Direção ou responsável',vice:'Vice-direção',coord:'Coordenação',sec:'Secretaria'},NOVA=false;
function pess(x,cls){return '<div class="params '+cls+'" style="margin:0 0 4px"><label>Nome<input class="k-n" style="min-width:240px" value="'+esc(x&&x.n||'')+'"></label><label>Contato / WhatsApp<input class="k-t" value="'+esc(x&&x.t||'')+'"></label><label>E-mail<input class="k-e" type="email" value="'+esc(x&&x.e||'')+'"></label></div>'}
function le(w){return {n:w.querySelector('.k-n').value.trim(),t:w.querySelector('.k-t').value.trim(),e:w.querySelector('.k-e').value.trim()}}

/* ---------- janela da escola ---------- */
$('#dlg-desc').style.maxWidth='760px';
$('#de-dtel').closest('.params').insertAdjacentHTML('beforeend','<label id="de-lem" hidden>E-mail<input id="de-dem" type="email"></label>');
$('#de-msg').insertAdjacentHTML('beforebegin','<div id="de-out" hidden><div class="note" style="margin:10px 0 4px"><b>Vice-direção</b> (só se a escola tiver)</div><div id="de-vice"></div><div class="note" style="margin:10px 0 4px"><b>Secretaria da escola</b></div><div id="de-sec"></div><button type="button" class="btn sm" id="de-smais">+ pessoa da secretaria</button></div>');
$('#de-smais').onclick=function(){$('#de-sec').insertAdjacentHTML('beforeend',pess(null,'k-s'))};
var linhaAnt=window.deLinha;window.deLinha=function(c){linhaAnt(c);var w=$('#de-coords').lastElementChild;w.insertAdjacentHTML('beforeend','<label class="de-lce"'+(NOVA?'':' hidden')+'>E-mail<input class="de-e" type="email" value="'+esc(c&&c.e||'')+'"></label>')};
$('#de-mais').onclick=function(){window.deLinha(null)};
function completa(r){NOVA=!!(r&&r.completo);var d=r&&r.dados||{};$('#de-lem').hidden=$('#de-out').hidden=!NOVA;$('#de-dem').value=d.diretor_email||'';$('#de-vice').innerHTML=pess(d.vice,'k-v');$('#de-sec').innerHTML=(d.sec&&d.sec.length?d.sec:[null]).map(function(x){return pess(x,'k-s')}).join('');
  [].forEach.call(document.querySelectorAll('.de-lce'),function(x){x.hidden=!NOVA})}
var ab=dadosEscCarrega;dadosEscCarrega=async function(){var r=await ab();NOVA=!!(r&&r.completo);setTimeout(function(){if($('#dlg-desc').open)completa(r)},0);return r};
var abre=abrirDadosEsc;abrirDadosEsc=async function(){var l=dadosEscLocal();NOVA=!!(l&&l.completo);var p=abre();completa(l);await p};
/* a janela antiga monta o pedido; aqui ele recebe os campos a mais */
var ch=chamar;chamar=function(q){if(q&&q.acao==='dadosEscola'&&q.op==='salvar'&&NOVA){q.completo=true;q.diretor_email=$('#de-dem').value;q.vice=le($('#de-vice .k-v'));q.sec=[].map.call(document.querySelectorAll('#de-sec .k-s'),le).filter(function(x){return x.n});
  q.coord=[].map.call(document.querySelectorAll('#de-coords .de-l'),function(w){return {n:w.querySelector('.de-n').value,t:w.querySelector('.de-t').value,e:w.querySelector('.de-e').value}}).filter(function(c){return c.n.trim()})}return ch.apply(this,arguments)};

/* ---------- leitura do arquivo ---------- */
function csv(t){t=t.replace(/^\ufeff/,'');var s=t.split('\n')[0],sp=(s.match(/;/g)||[]).length>=(s.match(/,/g)||[]).length?';':',',L=[],r=[],c='',q=false;
  for(var i=0;i<t.length;i++){var x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===sp){r.push(c);c=''}else if(x==='\n'){r.push(c);L.push(r);r=[];c=''}else if(x!=='\r')c+=x}
  if(c||r.length){r.push(c);L.push(r)}return L.filter(function(l){return l.some(function(v){return v.trim()})})}
function papel(f){f=norm(f);return /VICE/.test(f)?'vice':/COORD/.test(f)?'coord':/SECRET/.test(f)?'sec':/DIRET|GESTOR|RESPONS/.test(f)?'dir':''}
function pessoas(L){var h=(L[0]||[]).map(norm),col=function(re){for(var i=0;i<h.length;i++)if(re.test(h[i]))return i;return -1},c={n:col(/^NOME/),f:col(/FUNC|CARGO/),t:col(/TELEF|CONTATO|WHATS|CELULAR/),e:col(/MAIL/),s:col(/ESCOLA|UNIDADE/)};
  if(c.n<0||c.f<0||c.s<0||c.t<0)throw new Error('O arquivo precisa ter as colunas Nome, Função, Telefone e Escola.');
  return L.slice(1).map(function(l){var g=function(k){return c[k]<0?'':String(l[c[k]]||'').replace(/^'(?=[=+\-@])/,'').trim()};return {n:limpaNome(g('n')),fx:g('f'),k:papel(g('f')),t:g('t'),e:g('e').toLowerCase(),s:g('s')}}).filter(function(x){return x.n})}

/* ---------- nome da escola: os dois sistemas abreviam de jeitos diferentes ---------- */
var FORA=/^(E|M|F|I|EM|EMEF|EMEI|EMEIF|DE|DA|DO|DAS|DOS|D|PROF|PROFA|PROFO|PROFESSOR|PROFESSORA|SR|SRA|SENHOR|SENHORA|PR|PRA|PRO|PE|ANEXO|AO|A|IG)$/;
function toks(s){return norm(s).replace(/\bANEXO AO?\b.*$/,'').replace(/[^A-Z0-9]+/g,' ').split(' ').filter(function(x){return x&&!FORA.test(x)})}
function parecido(a,b){var A=toks(a),B=toks(b),u={},m=0;if(!A.length||!B.length)return 0;
  A.forEach(function(x){for(var j=0;j<B.length;j++){var y=B[j];if(!u[j]&&(x===y||(Math.min(x.length,y.length)>=3&&(x.indexOf(y)===0||y.indexOf(x)===0)))){u[j]=1;m++;return}}});return 2*m/(A.length+B.length)}
function acha(nome,E){var v=E.map(function(e){return {e:e,v:norm(e.n)===norm(nome)?2:parecido(nome,e.n)}}).sort(function(a,b){return b.v-a.v}),a=v[0],b=v[1];
  if(!a||a.v<.5)return {c:'',ok:false};var certo=a.v===2||(a.v>=.75&&(!b||a.v-b.v>=.15));return {c:certo||a.v>=.6&&(!b||a.v-b.v>=.1)?a.e.c:'',ok:certo}}

/* ---------- conferência e gravação ---------- */
var P=[],D=document.createElement('dialog');D.id='dlg-ctimp';D.className='wide';document.body.appendChild(D);
function esc1(c){return CT.escolas.filter(function(e){return e.c===c})[0]}
function atual(x){var e=esc1(x.c);if(!e||!x.k)return null;var d=e.d;if(x.k==='dir')return d.diretor?{n:d.diretor,t:d.diretor_contato,e:d.diretor_email}:null;if(x.k==='vice')return d.vice||null;return (x.k==='coord'?d.coord:d.sec||[]).filter(function(q){return norm(q.n)===norm(x.n)})[0]||null}
function muda(x){if(!x.c)return ['falta a escola','a'];if(!x.k)return ['escolha a função','a'];var a=atual(x);if(!a)return ['novo','g'];if(norm(a.n)!==norm(x.n))return ['troca '+esc(a.n),'a'];
  return (a.t||'').replace(/\D/g,'')===x.t.replace(/\D/g,'')&&(a.e||'')===x.e?['igual','']:['atualiza o contato','g']}
/* a mesma escola com dois diretores ou dois vices: vale o último inscrito, os outros ficam desmarcados */
function repetidos(){var u={};P.forEach(function(x,i){x.rep=false;if((x.k==='dir'||x.k==='vice')&&x.c&&x.on)(u[x.k+x.c]=u[x.k+x.c]||[]).push(i)});Object.keys(u).forEach(function(k){if(u[k].length>1)u[k].forEach(function(i){P[i].rep=true})})}
function desenha(){repetidos();var ok=P.filter(function(x){return x.on&&x.c&&x.k&&!x.rep}),fal=P.filter(function(x){return !x.c||!x.k}).length,rep=P.filter(function(x){return x.rep}).length;
  var E=CT.escolas.slice().sort(function(a,b){return a.n<b.n?-1:1});
  D.innerHTML='<h3>Contatos do encontro</h3><p class="note" style="margin:0 0 8px"><b>'+P.length+'</b> pessoas no arquivo · <b>'+ok.length+'</b> prontas para gravar'+(fal?' · <span class="chip a">'+fal+' para completar</span>':'')+(rep?' · <span class="chip r">'+rep+' em dúvida: mesma função na mesma escola, deixe só uma</span>':'')+'. Confira antes de gravar.</p>'+
    '<div class="tw" style="max-height:56vh"><table class="t mcard"><thead><tr><th></th><th class="l">Pessoa</th><th class="l">Função</th><th class="l">Escola</th><th class="l">O que muda</th></tr></thead><tbody>'+
    P.map(function(x,i){var m=x.rep?['duas pessoas na mesma função','r']:muda(x);return '<tr data-i="'+i+'"><td class="c"><input type="checkbox" data-o aria-label="Gravar '+esc(x.n)+'"'+(x.on?' checked':'')+'></td><td class="l" style="white-space:normal"><b>'+esc(x.n)+'</b><div class="note">'+esc(x.t||'sem telefone')+(x.e?' · '+esc(x.e):'')+'</div></td>'+
      '<td class="l"><select data-f><option value="">'+esc(x.fx||'não informada')+'</option>'+Object.keys(FN).map(function(k){return '<option value="'+k+'"'+(x.k===k?' selected':'')+'>'+FN[k]+'</option>'}).join('')+'</select></td>'+
      '<td class="l"><select data-e style="max-width:340px"><option value="">escolha a escola</option>'+E.map(function(e){return '<option value="'+esc(e.c)+'"'+(e.c===x.c?' selected':'')+'>'+esc(e.n)+'</option>'}).join('')+'</select>'+(x.certo?'':'<div class="note">na inscrição: '+esc(x.s||'—')+'</div>')+'</td>'+
      '<td class="l" style="white-space:normal"><span class="chip '+m[1]+'">'+m[0]+'</span>'+(!x.certo&&x.c?' <span class="chip a">confira a escola</span>':'')+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="row"><button class="btn" data-x>Cancelar</button><button class="btn pri" data-g'+(ok.length&&!rep?'':' disabled')+'>Gravar '+ok.length+' contato'+(ok.length===1?'':'s')+'</button></div>'}
D.addEventListener('change',function(ev){var r=ev.target.closest('tr[data-i]');if(!r)return;var x=P[+r.dataset.i],t=ev.target,s=D.querySelector('.tw').scrollTop;if(t.dataset.o!=null)x.on=t.checked;else if(t.dataset.f!=null)x.k=t.value;else{x.c=t.value;x.certo=!!t.value}if((t.dataset.f!=null||t.dataset.e!=null)&&x.c&&x.k)x.on=true;desenha();D.querySelector('.tw').scrollTop=s});
D.addEventListener('click',async function(ev){if(ev.target.closest('[data-x]')){D.close();return}var b=ev.target.closest('[data-g]');if(!b||b.disabled)return;b.disabled=true;b.textContent='Gravando…';
  var m={};P.forEach(function(x){if(!x.on||!x.c||!x.k)return;var o=m[x.c]=m[x.c]||{c:x.c},p={n:x.n,t:x.t,e:x.e};if(x.k==='dir'||x.k==='vice')o[x.k]=p;else(o[x.k]=o[x.k]||[]).push(p)});
  try{var r=await chamar({acao:'dadosEscola',op:'lote',itens:Object.keys(m).map(function(k){return m[k]})});D.close();toast('Contatos gravados em '+r.escolas+' escola'+(r.escolas===1?'':'s')+'.');ctConsultar()}
  catch(e){toast(/sem permissão para esta escola/.test(e.message)?'A central ainda não recebe contatos em lote. Falta colar o Contatos.gs 2.51 e implantar.':e.message);desenha()}});
async function abreArq(f){try{var t;if(/\.xlsx?$/i.test(f.name)){var wb=XLSX.read(await f.arrayBuffer(),{type:'array'});t=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''})}else{var u=await f.arrayBuffer(),s=new TextDecoder('utf-8').decode(u);if(s.indexOf('\ufffd')>=0)s=new TextDecoder('windows-1252').decode(u);t=csv(s)}
    var l=pessoas(t);if(!l.length)throw new Error('Nenhuma pessoa no arquivo.');await ctConsultar();if(!CT||!CT.escolas.length)throw new Error('Não foi possível ler as escolas agora. Tente de novo.');
    P=l;var u2={};P.forEach(function(x){var a=acha(x.s,CT.escolas);x.c=a.c;x.certo=a.ok;x.on=!!(x.c&&x.k)});
    for(var i=P.length-1;i>=0;i--){var x=P[i],k=x.k+x.c+(x.k==='dir'||x.k==='vice'?'':norm(x.n));if(!x.on)continue;if(u2[k])x.on=false;u2[k]=1}
    desenha();D.showModal()}catch(e){toast(e.message)}}
(function(){var b=$('#ct-xls');if(!b)return;b.insertAdjacentHTML('beforebegin','<button class="btn sm" id="ct-imp">Importar do encontro</button><input type="file" id="ct-arq" accept=".csv,.xlsx" hidden>');
  $('#ct-imp').onclick=function(){if(!podeChamar()){toast('Precisa de internet para importar.');return}$('#ct-arq').click()};$('#ct-arq').onchange=function(){var f=this.files[0];this.value='';if(f)abreArq(f)}})();
/* vice-direção e secretaria na lista da rede */
var cd=ctDesenha;ctDesenha=function(){cd();var l=ctFiltro(),r=document.querySelectorAll('#ct-tab tbody tr');l.forEach(function(e,i){if(!r[i]||!r[i].cells[2])return;if(e.d.vice)r[i].cells[1].insertAdjacentHTML('beforeend',ctPes(e.d.vice.n,e.d.vice.t,'Vice'));(e.d.sec||[]).forEach(function(s){r[i].cells[2].insertAdjacentHTML('beforeend',ctPes(s.n,s.t,'Secretaria'))})})};
$('#ct-po').onchange=ctDesenha;$('#ct-q').oninput=ctDesenha;
window.CONTATOS={acha:acha,csv:csv,papel:papel,pessoas:pessoas,abreArq:abreArq};
})();
