/* ═════════════ RECUPERAR A SENHA POR E-MAIL (2.59) ═════════════
   Precisa do arquivo RecuperaSenha.gs na central (ações emailRecupera, esqueciSenha e novaSenhaCodigo). */
(function(){
'use strict';
var KE='semed_email_ok',KD='semed_email_depois',MAILS=null;
function velha(e){return /desconhecida/.test(e.message||'')}
function erro(e){return velha(e)?'A recuperação por e-mail ainda não foi ligada na central. Peça uma senha nova à SEMED.':e.message.charAt(0).toUpperCase()+e.message.slice(1)}
function dlg(id,h){var d=document.createElement('dialog');d.id=id;d.style.cssText='max-width:440px;width:94vw';d.innerHTML=h;document.body.appendChild(d);d.querySelector('[data-x]').onclick=function(){d.close()};return d}
function msg(id,t,ok){var e=$(id);e.textContent=t||'';e.hidden=!t;e.style.color=ok?'var(--verde2)':'var(--perigo)'}
async function faz(b,m,fn){var t=b.textContent;b.disabled=true;b.textContent='Aguarde…';msg(m,'');try{await fn()}catch(e){msg(m,erro(e))}finally{b.disabled=false;b.textContent=t}}
var COL='class="params" style="flex-direction:column;align-items:stretch"',COD='inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 números"';

/* ---------- na entrada: esqueci minha senha ---------- */
var R=dlg('dlg-rec','<h3>Recuperar a senha</h3><div id="rc-1"><p class="note" style="margin-top:0">Enviamos um código para o e-mail cadastrado do usuário.</p><div '+COL+'><label>Usuário<input id="rc-user" spellcheck="false" autocapitalize="off" autocomplete="username"></label></div></div>'+
  '<div id="rc-2" hidden><p class="note" style="margin-top:0" id="rc-tx"></p><div '+COL+'><label>Código recebido<input id="rc-cod" '+COD+'></label><label>Nova senha<input type="password" id="rc-n1" autocomplete="new-password" placeholder="mínimo 6 caracteres"></label><label>Repita a nova senha<input type="password" id="rc-n2" autocomplete="new-password"></label></div></div>'+
  '<p id="rc-msg" role="alert" hidden style="margin:10px 0 0"></p><p class="note" style="margin:10px 0 0">Não tem e-mail cadastrado ou não usa mais? Peça uma senha nova à SEMED.</p><div class="row"><button class="btn" data-x>Cancelar</button><button class="btn" id="rc-volta" hidden>Pedir outro código</button><button class="btn pri" id="rc-ok">Enviar código</button></div>'),LOG='';
function passo(n){$('#rc-1').hidden=n!==1;$('#rc-2').hidden=n!==2;$('#rc-volta').hidden=n!==2;$('#rc-ok').textContent=n===1?'Enviar código':'Trocar a senha';$('#rc-ok').dataset.p=n}
$('#lg-esqueci').onclick=function(){passo(1);msg('#rc-msg','');$('#rc-user').value=$('#lg-user').value.trim();['#rc-cod','#rc-n1','#rc-n2'].forEach(function(s){$(s).value=''});R.showModal();$('#rc-user').focus()};
$('#rc-volta').onclick=function(){passo(1);msg('#rc-msg','')};
$('#rc-ok').onclick=function(){var b=this;if(b.dataset.p==='1'){var l=$('#rc-user').value.trim().toLowerCase();if(!l){msg('#rc-msg','Informe o usuário.');return}
    if(l==='mestre'){msg('#rc-msg','A senha do usuário mestre fica no código do Apps Script e não é recuperada por e-mail.');return}
    faz(b,'#rc-msg',async function(){await chamar({acao:'esqueciSenha',login:l});LOG=l}).then(function(){if(LOG!==l||!$('#rc-msg').hidden)return;passo(2);$('#rc-tx').innerHTML='Se o usuário <b>'+esc(l)+'</b> tiver e-mail cadastrado, o código chega em alguns minutos. Olhe também a caixa de spam. Ele vale por 15 minutos.';$('#rc-cod').focus()});return}
  var c=$('#rc-cod').value.replace(/\D/g,''),n=$('#rc-n1').value;if(c.length!==6){msg('#rc-msg','O código tem 6 números.');return}if(n.length<6){msg('#rc-msg','A senha precisa de 6 caracteres ou mais.');return}if(n!==$('#rc-n2').value){msg('#rc-msg','As senhas novas não conferem.');return}
  var fim=false;faz(b,'#rc-msg',async function(){await chamar({acao:'novaSenhaCodigo',login:LOG,codigo:c,nova:n});fim=true}).then(function(){if(!fim)return;try{var o=lerOff();delete o[LOG];gravaJSON(K_OFF,o)}catch(e){}R.close();$('#lg-user').value=LOG;$('#lg-pass').value='';$('#lg-err').hidden=true;$('#lg-pass').focus();toast('Senha trocada. Entre com a senha nova.',6000)})};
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
window.ACESSO={gravaEmail:async function(login){var v=$('#da-email').value.trim().toLowerCase();if(v===AN)return;await chamar({acao:'emailRecupera',op:'definir',login:login,email:v});if(MAILS)MAILS[login]=v}};
})();
