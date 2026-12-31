/* ═════════════ VOLTAR A CONECTAR SOZINHO (2.87) ═════════════
   Antes, quem entrava com a rede falhando ficava em "entrou sem internet" até sair e entrar de novo.
   Agora o sistema tenta sozinho. A senha fica só na memória desta página: não é gravada e some ao recarregar, sair ou conectar.
   Depois de recarregar, toque no aviso e digite só a senha. */
(function(){
'use strict';
var K=null,OC=false,N=0,T=0;
function off(){return !!(SESS&&SESS.offline&&!SESS.local)}
async function tenta(l,s){
  if(OC)return false;OC=true;pinta();
  try{var r=await loginCentral(l,s,1);if(!off()||SESS.login!==l)return false; /* saiu ou trocou de usuário no meio */
    var ea=SESS.escolaAtual;SESS=sessaoDe(l,r);if(ea)SESS.escolaAtual=ea;K=null;N=0;guardaSessao();
    await guardaOff(l,s,SESS);if(r.ano&&+r.ano!==ANO_LETIVO)setAnoLetivo(r.ano);
    $('#ch-user').textContent=$('#ch-user').textContent.replace(' (sem internet)','');
    if(typeof chipConta==='function')chipConta();toast('Conectado à central.');if(S&&ESC)sincronizar(false);
    if(SESS.perfil!=='escola'){gdFundo();if(TAB==='rede')renderRede()}
    return true}
  catch(e){if(!e.rede){K=null;throw e}N++;return false}
  finally{OC=false;T=Date.now();chipSync()}}
function sozinho(ja){if(!off()){K=null;return}if(!K||OC||document.hidden||navigator.onLine===false)return;
  if(!ja&&Date.now()-T<Math.min(15000*Math.max(1,N),60000))return;
  tenta(K.l,K.s).catch(function(e){toast('Não foi possível entrar: '+e.message,6000)})}
function pinta(){var c=$('#ch-sync');if(!c||!off())return;var n=S?nPend():0;c.hidden=false;c.classList.add('erro');
  c.textContent='☁ '+(OC?'conectando…':K?'sem conexão, tentando de novo':'toque para conectar')+(n?' · '+n+' pendente(s)':'');c.title='Toque para conectar à central agora'}
var cs=chipSync;chipSync=function(){cs.apply(this,arguments);pinta()};

var d=document.createElement('dialog');d.id='dlg-cx';d.style.cssText='max-width:400px;width:94vw';
d.innerHTML='<h3>Conectar à central</h3><p class="note" style="margin-top:0">Usuário: <b id="cx-u"></b>. O que está guardado neste aparelho continua aqui.</p><div class="params" style="flex-direction:column;align-items:stretch"><label>Senha<input type="password" id="cx-s" autocomplete="current-password"></label></div><p id="cx-m" role="alert" hidden style="margin:10px 0 0;color:#B42318"></p><div class="row"><button class="btn" id="cx-x">Agora não</button><button class="btn pri" id="cx-ok">Conectar</button></div>';
document.body.appendChild(d);
function diz(t){$('#cx-m').textContent=t||'';$('#cx-m').hidden=!t}
function pede(){if(!off())return;if(K){tenta(K.l,K.s).then(function(ok){if(!ok&&off())aviso('A central ainda não respondeu. A conexão deste aparelho parece fraca.\n\nO sistema continua tentando sozinho.')}).catch(function(e){aviso('Não foi possível entrar: '+e.message)});return}
  $('#cx-u').textContent=SESS.login;$('#cx-s').value='';diz('');d.showModal();$('#cx-s').focus()}
$('#cx-x').onclick=function(){d.close()};
$('#cx-s').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();$('#cx-ok').click()}};
$('#cx-ok').onclick=async function(){var b=this,s=$('#cx-s').value,l=SESS&&SESS.login;if(!s){diz('Digite a senha.');return}b.disabled=true;b.textContent='Conectando…';diz('');
  try{if(await tenta(l,s))d.close();else diz('A central não respondeu. Tente de novo em instantes.')}catch(e){diz(e.message)}finally{b.disabled=false;b.textContent='Conectar'}};
var oc=$('#ch-sync').onclick;$('#ch-sync').onclick=function(){if(off())pede();else oc.apply(this,arguments)};
window.addEventListener('online',function(){N=0;sozinho(true)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)sozinho(true)});
setInterval(function(){sozinho(false)},5000);
window.RECONECTA={guarda:function(l,s){K={l:l,s:s};N=0;T=Date.now()},pede:pede};
pinta();
})();
