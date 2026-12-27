/* ═════════════ RECUPERAR A SENHA POR E-MAIL (2.59) ═════════════
   Precisa do arquivo RecuperaSenha.gs na central (ações emailRecupera, esqueciSenha e novaSenhaCodigo). */
(function(){
'use strict';
var KE='semed_email_ok',KD='semed_email_depois',MAILS=null;
function velha(e){return /desconhecida/.test(e.message||'')}
function erro(e){return velha(e)?'A recuperação por e-mail ainda não foi ligada na central. Peça uma senha nova à SEMED.':e.message.charAt(0).toUpperCase()+e.message.slice(1)}
function dlg(id,h){var d=document.createElement('dialog');d.id=id;d.style.cssText='max-width:440px;width:94vw';d.innerHTML=h;document.body.appendChild(d);d.querySelector('[data-x]').onclick=function(){d.close()};return d}
function msg(id,t,ok){var e=$(id);e.textContent=t||'';e.hidden=!t;e.style.color=ok?'var(--verde2)':'#B42318'}
async function faz(b,m,fn){var t=b.textContent;b.disabled=true;b.textContent='Aguarde…';msg(m,'');try{await fn()}catch(e){msg(m,erro(e))}finally{b.disabled=false;b.textContent=t}}
var COL='class="params" style="flex-direction:column;align-items:stretch"',COD='inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 números"';

/* ---------- na entrada: esqueci minha senha ---------- */
var R=dlg('dlg-rec','<h3>Recuperar a senha</h3><div id="rc-1"><p class="note" style="margin-top:0">Digite o seu usuário. O código vai para o e-mail que já está cadastrado nele.</p><div '+COL+'><label>Usuário ou e-mail cadastrado<input id="rc-user" spellcheck="false" autocapitalize="off" autocomplete="off"></label></div></div>'+
  '<div id="rc-2" hidden><p class="note" style="margin-top:0" id="rc-tx"></p><div '+COL+'><label>Código recebido<input id="rc-cod" '+COD+'></label><label>Nova senha<input type="password" id="rc-n1" autocomplete="new-password" placeholder="mínimo 6 caracteres"></label><label>Repita a nova senha<input type="password" id="rc-n2" autocomplete="new-password"></label></div></div>'+
  '<p id="rc-msg" role="alert" hidden style="margin:10px 0 0"></p><p class="note" style="margin:10px 0 0">Não tem e-mail cadastrado ou não usa mais? Peça uma senha nova à SEMED.</p><div class="row"><button class="btn" data-x>Cancelar</button><button class="btn" id="rc-volta" hidden>Pedir outro código</button><button class="btn pri" id="rc-ok">Enviar código</button></div>'),LOG='';
function passo(n){$('#rc-1').hidden=n!==1;$('#rc-2').hidden=n!==2;$('#rc-volta').hidden=n!==2;$('#rc-ok').textContent=n===1?'Enviar código':'Trocar a senha';$('#rc-ok').dataset.p=n}
$('#lg-esqueci').onclick=function(){passo(1);msg('#rc-msg','');$('#rc-user').value=$('#lg-user').value.trim();['#rc-cod','#rc-n1','#rc-n2'].forEach(function(s){$(s).value=''});R.showModal();$('#rc-user').focus()};
$('#rc-volta').onclick=function(){passo(1);msg('#rc-msg','')};
$('#rc-ok').onclick=function(){var b=this;if(b.dataset.p==='1'){var l=$('#rc-user').value.trim().toLowerCase();if(!l){msg('#rc-msg','Digite o usuário ou o e-mail.');return}
    if(l==='mestre'){msg('#rc-msg','A senha do usuário mestre fica no código do Apps Script e não é recuperada por e-mail.');return}
    faz(b,'#rc-msg',async function(){try{await chamar({acao:'esqueciSenha',login:l})}catch(e){if(/informe o usuário$/i.test(e.message)&&l.indexOf('@')>0)throw new Error('digite o nome de usuário (o mesmo da tela de entrada), e não o e-mail');throw e}LOG=l}).then(function(){if(LOG!==l||!$('#rc-msg').hidden)return;passo(2);$('#rc-tx').innerHTML=l.indexOf('@')>0?'Se <b>'+esc(l)+'</b> estiver cadastrado, o código chega em alguns minutos. Se ele servir a mais de um usuário, o e-mail traz a lista: volte e digite o usuário. Olhe também o spam.':'Se o usuário <b>'+esc(l)+'</b> tiver e-mail cadastrado, o código chega em alguns minutos. Olhe também a caixa de spam. Ele vale por 15 minutos.';$('#rc-cod').focus()});return}
  var c=$('#rc-cod').value.replace(/\D/g,''),n=$('#rc-n1').value;if(c.length!==6){msg('#rc-msg','O código tem 6 números.');return}if(n.length<6){msg('#rc-msg','A senha precisa de 6 caracteres ou mais.');return}if(n!==$('#rc-n2').value){msg('#rc-msg','As senhas novas não conferem.');return}
  var fim=false;faz(b,'#rc-msg',async function(){var r=await chamar({acao:'novaSenhaCodigo',login:LOG,codigo:c,nova:n});LOG=r.login||LOG;fim=true}).then(function(){if(!fim)return;try{var o=lerOff();delete o[LOG];gravaJSON(K_OFF,o)}catch(e){}R.close();$('#lg-user').value=LOG;$('#lg-pass').value='';$('#lg-err').hidden=true;$('#lg-pass').focus();toast('Senha trocada. Entre com a senha nova.',6000)})};
R.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#rc-ok').click()}});

/* ---------- já dentro: cadastrar o e-mail ---------- */
var M=dlg('dlg-mail','<h3>E-mail para recuperar a senha</h3><div id="em-1"><p class="note" style="margin-top:0" id="em-at"></p><div '+COL+'><label>E-mail<input type="email" id="em-e" autocomplete="email" spellcheck="false"></label><label>Sua senha (para confirmar)<input type="password" id="em-s" autocomplete="current-password"></label></div></div>'+
  '<div id="em-2" hidden><p class="note" style="margin-top:0" id="em-tx"></p><div '+COL+'><label>Código recebido<input id="em-c" '+COD+'></label></div></div><p id="em-msg" role="alert" hidden style="margin:10px 0 0"></p><div class="row"><button class="btn" data-x>Cancelar</button><button class="btn pri" id="em-ok">Enviar código</button></div>');
function pm(n){$('#em-1').hidden=n!==1;$('#em-2').hidden=n!==2;$('#em-ok').dataset.p=n;$('#em-ok').textContent=n===1?'Enviar código':'Confirmar'}
async function abre(){pm(1);msg('#em-msg','');$('#em-e').value='';$('#em-s').value='';$('#em-c').value='';$('#em-at').textContent='Se esquecer a senha, o código vai para este e-mail. Use um que a escola consiga abrir sempre.';M.showModal();$('#em-e').focus();
  try{var r=await chamar({acao:'emailRecupera',op:'ver'});if(r.email)$('#em-at').textContent='E-mail cadastrado hoje: '+r.email+'. Para trocar, escreva o novo.'}catch(e){msg('#em-msg',erro(e))}}
$('#em-ok').onclick=function(){var b=this,s=0;if(b.dataset.p==='1'){var e=$('#em-e').value.trim(),p=$('#em-s').value;if(!e||!p){msg('#em-msg','Preencha o e-mail e a sua senha.');return}
    faz(b,'#em-msg',async function(){await chamar({acao:'emailRecupera',op:'pedir',email:e,senha:p});s=1}).then(function(){if(!s)return;pm(2);$('#em-tx').innerHTML='Enviamos um código para <b>'+esc(e)+'</b>. Olhe também a caixa de spam.';$('#em-c').focus()});return}
  faz(b,'#em-msg',async function(){await chamar({acao:'emailRecupera',op:'confirmar',codigo:$('#em-c').value});s=1}).then(function(){if(!s)return;marca(1);M.close();aviso_(false);toast('E-mail cadastrado.')})};
M.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#em-ok').click()}});
var am=abreMenuConta;abreMenuConta=function(){am.apply(this,arguments);var m=$('#menu-conta'),b=m.querySelector('[data-m=senha]');if(m.hidden||!b)return;b.insertAdjacentHTML('afterend','<button data-m="email"'+(podeConta()?'':' disabled')+'>✉️ E-mail para recuperar a senha</button>')};
$('#menu-conta').addEventListener('click',function(ev){var b=ev.target.closest('[data-m=email]');if(b&&!b.disabled){this.hidden=true;abre()}});

/* lembrete para quem ainda não tem e-mail */
function marca(v){var o=lerJSON(KE,{});o[SESS.login]=v;gravaJSON(KE,o)}
var bn=document.createElement('div');bn.id='em-av';bn.className='card';bn.hidden=true;bn.style.borderLeft='5px solid #1D4ED8';bn.innerHTML='<div class="bar" style="margin:0;gap:8px;flex-wrap:wrap"><span>✉️ <b>Cadastre um e-mail</b> para recuperar a senha sozinho(a), se um dia esquecer.</span><span class="sp"></span><button class="btn sm" id="em-dep">Agora não</button><button class="btn sm pri" id="em-cad">Cadastrar</button></div>';
var p0=document.querySelector('.panel');p0.parentNode.insertBefore(bn,p0);
function aviso_(v){bn.hidden=!v}
$('#em-cad').onclick=abre;$('#em-dep').onclick=function(){var o=lerJSON(KD,{});o[SESS.login]=Date.now();gravaJSON(KD,o);aviso_(false)};
var oi=iniciar;iniciar=function(){oi.apply(this,arguments);aviso_(false);if(!podeConta()||lerJSON(KE,{})[SESS.login]||Date.now()-(lerJSON(KD,{})[SESS.login]||0)<7*864e5)return;var l=SESS.login;
  setTimeout(function(){if(!SESS||SESS.login!==l||!podeConta())return;chamar({acao:'emailRecupera',op:'ver'}).then(function(r){if(!SESS||SESS.login!==l)return;if(r.email)marca(1);else if(!r.mestre)aviso_(true)}).catch(function(){})},4000)};
var os=sair;sair=function(){os.apply(this,arguments);if(!SESS){aviso_(false);MAILS=null}};

/* ---------- administrador: e-mail no cadastro do acesso ---------- */
$('#da-ativo').closest('.params').insertAdjacentHTML('afterend','<div class="params" style="margin-top:10px"><label>E-mail para recuperar a senha (opcional)<input type="email" id="da-email" spellcheck="false" style="min-width:320px"></label></div>');
var AN='';
var ea=editarAcesso;editarAcesso=function(x){ea.apply(this,arguments);var i=$('#da-email');AN='';i.value='';if(!x)return;var l=x.login,poe=function(){if(AED&&AED.login===l){AN=MAILS[l]||'';if(!i.value)i.value=AN}};if(MAILS){poe();return}
  i.disabled=true;chamar({acao:'emailRecupera',op:'lista'}).then(function(r){MAILS=r.emails||{};poe()}).catch(function(){}).then(function(){i.disabled=false})};

/* ---------- administrador: e-mails de várias escolas (lista do 1Doc) ---------- */
var LT=[],RODA=false,RE=/[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/ig;
$('#es-mig').insertAdjacentHTML('beforebegin','<button class="btn sm" id="es-mails" title="Cadastra de uma vez o e-mail de recuperação de senha de várias escolas">✉️ E-mails das escolas</button>');
var VM=dlg('dlg-mails','<h3>✉️ E-mails das escolas</h3><p class="note" style="margin-top:0">Para recuperar a senha. Cole a lista do 1Doc com o <b>nome da escola e o e-mail</b>, ou escolha a planilha. O sistema acha a escola pelo nome. <b>Confira antes de salvar</b>: quem abre esse e-mail consegue trocar a senha da escola.</p><textarea id="ml-tx" rows="5" style="width:100%;height:110px" placeholder="E M E F NOME DA ESCOLA    escola@exemplo.com"></textarea>'+
  '<div class="bar" style="margin:8px 0;gap:8px"><button class="btn sm pri" id="ml-ler">Ler a lista</button><button class="btn sm" id="ml-arq">Escolher planilha</button><input type="file" id="ml-f" accept=".xlsx,.xls,.csv" hidden></div><p id="ml-msg" role="status" hidden style="margin:6px 0"></p><div class="tw" id="ml-tab" style="max-height:44vh;overflow:auto"></div><div class="row"><button class="btn" data-x>Fechar</button><button class="btn pri" id="ml-ok" disabled>Salvar</button></div>');VM.style.maxWidth='min(980px,96vw)';
/* linhas → [{nome, email}]; o nome pode estar na mesma linha ou na linha de cima */
function separa(L){var out=[],ant='',vis={};L.forEach(function(c){var t=c.map(function(x){return String(x==null?'':x).trim()}).filter(Boolean),j=t.join(' | '),m=j.match(RE)||[],nome=t.map(function(x){return x.replace(RE,' ').replace(/[<>;,|]+/g,' ').replace(/\s+/g,' ').trim()}).filter(function(x){return /[A-Za-zÀ-ú]{3}/.test(x)&&!/^e-?mail:?$/i.test(x)});
    if(!m.length){if(nome.length)ant=nome;return}var ns=nome.length?nome:Array.isArray(ant)?ant:[];m.forEach(function(e){e=e.toLowerCase();if(vis[e])return;vis[e]=1;out.push({ns:ns,email:e})})});return out}
function escolas_(){return ACESSOS.filter(function(x){return x.perfil==='escola'&&x.ativo!=='NÃO'})}
function casa(l){var E=escolas_(),us={};l.forEach(function(x){var b=[];x.ns.forEach(function(n){E.forEach(function(e){var q=mtParecido(n,e.nome);if(q>=.5)b.push({l:e.login,s:q,n:n})})});b.sort(function(p,q){return q.s-p.s});x.nome=(b[0]||{}).n||x.ns.join(' · ')||'(sem nome)';x.d='';x.login='';x.on=false;
    if(!b.length){x.d='escola não reconhecida';return}var emp=b.some(function(q){return q.l!==b[0].l&&q.s===b[0].s});x.login=emp?'':b[0].l;if(emp){x.d='há escolas com nome parecido';return}if(b[0].s<.8)x.d='nome parecido: confira';else if(us[x.login])x.d='a escola já apareceu com outro e-mail';else x.on=true;us[x.login]=1});return l}
function tabM(){var E=escolas_().sort(function(a,b){return a.nome.localeCompare(b.nome,'pt-BR')}),at=MAILS||{},tem={};LT.forEach(function(x){if(x.login)tem[x.login]=1});var falta=E.filter(function(e){return !tem[e.login]&&!at[e.login]});
  $('#ml-tab').innerHTML=LT.length?'<table class="t"><thead><tr><th></th><th class="l">Na lista</th><th class="l">E-mail</th><th class="l">Escola no sistema</th><th class="l">Observação</th></tr></thead><tbody>'+LT.map(function(x,i){var c=at[x.login],o=x.ok?'✔ salvo':x.er?x.er:c===x.email?'já cadastrado':[x.d,c?'troca '+c:''].filter(Boolean).join(' · ');
    return '<tr><td class="c"><input type="checkbox" data-mi="'+i+'"'+(x.on&&!x.ok?' checked':'')+(x.ok||!x.login?' disabled':'')+'></td><td class="l" style="white-space:normal">'+esc(x.nome)+'</td><td class="l">'+esc(x.email)+'</td><td class="l"><select data-ms="'+i+'" style="max-width:300px"'+(x.ok?' disabled':'')+'><option value="">— escolher —</option>'+E.map(function(e){return '<option value="'+esc(e.login)+'"'+(e.login===x.login?' selected':'')+'>'+esc(e.nome)+'</option>'}).join('')+'</select></td><td class="l" style="white-space:normal'+(x.er?';color:#B42318':'')+'">'+esc(o)+'</td></tr>'}).join('')+'</tbody></table>'+
    (falta.length?'<details style="margin-top:8px"><summary class="note">'+falta.length+' escola(s) ainda sem e-mail</summary><p class="note">'+falta.map(function(e){return esc(e.nome)}).join(' · ')+'</p></details>':''):'';
  var n=LT.filter(function(x){return x.on&&!x.ok&&x.login}).length;$('#ml-ok').disabled=!n||RODA;$('#ml-ok').textContent=RODA?'Salvando…':'Salvar'+(n?' '+n+' e-mail(s)':'')}
function mostraL(L){LT=casa(separa(L));LT.forEach(function(x){if((MAILS||{})[x.login]===x.email)x.on=false});msg('#ml-msg',LT.length?'':'Não achei nenhum e-mail. Copie do 1Doc o nome da escola junto com o e-mail.');tabM()}
$('#es-mails').onclick=async function(){LT=[];$('#ml-tx').value='';msg('#ml-msg','');$('#ml-ok').disabled=true;$('#ml-tab').innerHTML='';VM.showModal();try{if(!ACESSOS.length)await renderEscolas(true);MAILS=(await chamar({acao:'emailRecupera',op:'lista'})).emails||{};tabM()}catch(e){msg('#ml-msg',erro(e))}};
$('#ml-ler').onclick=function(){mostraL($('#ml-tx').value.split(/\r?\n/).map(function(l){return l.split(/\t|;/)}))};
$('#ml-arq').onclick=function(){$('#ml-f').value='';$('#ml-f').click()};
$('#ml-f').onchange=function(){var f=this.files[0];if(!f)return;f.arrayBuffer().then(function(b){var u=new Uint8Array(b),w;if(/\.csv$/i.test(f.name)){var t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){t=new TextDecoder('windows-1252').decode(u)}w=XLSX.read(t,{type:'string',raw:true})}else w=XLSX.read(u,{type:'array'});var L=[];w.SheetNames.forEach(function(n){L=L.concat(XLSX.utils.sheet_to_json(w.Sheets[n],{header:1,defval:''}))});mostraL(L)}).catch(function(e){msg('#ml-msg','Não deu para ler a planilha: '+e.message)})};
$('#ml-tab').addEventListener('change',function(ev){var k=ev.target.dataset;if(k.mi)LT[k.mi].on=ev.target.checked;else if(k.ms){var x=LT[k.ms];x.login=ev.target.value;x.on=!!x.login;x.d='';x.er=''}tabM()});
$('#ml-ok').onclick=async function(){var cont={},rep=false;LT.forEach(function(x){if(x.on&&!x.ok&&x.login){if(cont[x.login])rep=true;cont[x.login]=1}});if(rep){msg('#ml-msg','A mesma escola está marcada com dois e-mails. Deixe só um.');return}
  RODA=true;var n=0,er=0,L=LT.filter(function(x){return x.on&&!x.ok&&x.login});for(var i=0;i<L.length&&VM.open;i++){var x=L[i];msg('#ml-msg','Salvando '+(i+1)+' de '+L.length+'… não feche a janela.',1);try{await chamar({acao:'emailRecupera',op:'definir',login:x.login,email:x.email});x.ok=1;x.er='';MAILS[x.login]=x.email;n++}catch(e){x.er=erro(e);er++;if(velha(e)||e.auth||e.rede)break}tabM()}
  RODA=false;tabM();msg('#ml-msg',n+' e-mail(s) salvo(s)'+(er?' · '+er+' com erro (veja na lista)':'')+'.',!er)};
window.ACESSO={gravaEmail:async function(login){var v=$('#da-email').value.trim().toLowerCase();if(v===AN)return;await chamar({acao:'emailRecupera',op:'definir',login:login,email:v});if(MAILS)MAILS[login]=v}};
})();
