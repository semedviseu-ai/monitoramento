/* 2.71: proteção contra clique repetido (vale para o sistema todo).
   1) Pedido igual ainda em andamento não vai de novo à central: quem clicou de novo recebe a mesma resposta.
   2) O botão que fez o pedido fica travado (data-ocup) até a central responder ou o prazo de 2 minutos vencer.
   3) Clique duplo rápido (menos de 0,4 s) em botão vale por um, também quando a janela abre embaixo do ponteiro. */
(function(){
var ANDA={},CUR=null,ULT=null,RAP=400;
function solta(b){var n=(+b.dataset.ocup||1)-1;if(n>0)b.dataset.ocup=n;else{delete b.dataset.ocup;b.removeAttribute('aria-busy')}}
function prende(b){b.dataset.ocup=(+b.dataset.ocup||0)+1;b.setAttribute('aria-busy','true')}
function vez(b){CUR=b;setTimeout(function(){if(CUR===b)CUR=null},0)}
var envia=chamar;
chamar=function(p){
  var b=p&&p.acao!=='sync'?CUR:null,k=JSON.stringify(p),ja=ANDA[k],q;
  if(ja)q=ja.then(function(j){return typeof structuredClone==='function'?structuredClone(j):JSON.parse(JSON.stringify(j))});
  else{q=ANDA[k]=envia(p);var fim=function(){delete ANDA[k]};q.then(fim,fim)}
  if(!b)return q;
  prende(b);
  /* o passo seguinte do mesmo clique (pedido atrás de pedido) continua com o botão travado */
  var sai=function(){vez(b);setTimeout(function(){solta(b)},0)};
  return q.then(function(j){sai();return j},function(e){sai();throw e})};
function barra(ev){ev.preventDefault();ev.stopImmediatePropagation()}
function passo(b){var t=b.textContent.trim();return b.hasAttribute('data-rep')||/^[‹›<>◀▶+−–-]+$|^[‹◀←]|[›▶→]$|^(anterior|próxim)/i.test(t)}
window.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest('button');CUR=null;if(!b){ULT=null;return}
  if(b.dataset.ocup&&!/parar|cancelar|fechar/i.test(b.textContent)){barra(ev);toast('Pedido já enviado. Aguarde a resposta da central.');return}
  if(ev.isTrusted){var u=ULT,perto=u&&Math.abs(ev.clientX-u.x)<10&&Math.abs(ev.clientY-u.y)<10,cedo=u&&ev.timeStamp-u.t<RAP;
    if(cedo&&!passo(b)&&(b.classList.contains('btn')||b.closest('dialog'))&&(b===u.b||perto)){barra(ev);return}
    ULT={b:b,x:ev.clientX,y:ev.clientY,t:ev.timeStamp}}
  vez(b)},true);
/* Enter segurado não repete o pedido */
window.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.repeat&&/^(INPUT|BUTTON|SELECT)$/.test(ev.target.tagName))barra(ev)},true);
/* digitou alguma coisa entre um clique e outro: não é clique duplo */
window.addEventListener('input',function(){ULT=null},true);
/* janela fechada solta os botões dela: o "OK" serve para outros assuntos */
document.addEventListener('close',function(ev){if(ev.target.querySelectorAll)ev.target.querySelectorAll('[data-ocup]').forEach(function(b){delete b.dataset.ocup;b.removeAttribute('aria-busy')})},true);
var st=document.createElement('style');st.textContent='button[data-ocup]{opacity:.6;cursor:progress}';document.head.appendChild(st);
})();
