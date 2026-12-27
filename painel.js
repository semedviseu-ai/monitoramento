/* ═════════════ PAINEL DA REDE: quadros com seta (2.59) ═════════════
   Todos os quadros abrem e fecham pelo título, como "Alertas da rede". Só "Escolas" começa aberto. */
(function(){
'use strict';
var sec=$('#p-rede');if(!sec)return;
function cartoes(){return [].filter.call(sec.children,function(c,i){return i&&c.classList.contains('card')&&!(c.firstElementChild&&c.firstElementChild.tagName==='DETAILS')})}
function prepara(){cartoes().forEach(function(c){var h=c.querySelector('h2');if(!h)return;if(!c.classList.contains('seta')){c.classList.add('seta');if(!c.querySelector('#rd-tab'))c.classList.add('fechado')}
  h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',String(!c.classList.contains('fechado')))})}
function alterna(h){var c=h.closest('.card.seta');if(!c||c.parentNode!==sec||c.querySelector('h2')!==h)return;c.classList.toggle('fechado');h.setAttribute('aria-expanded',String(!c.classList.contains('fechado')))}
sec.addEventListener('click',function(ev){var h=ev.target.closest('h2');if(h&&!ev.target.closest('a,button,select,input'))alterna(h)});
sec.addEventListener('keydown',function(ev){if((ev.key==='Enter'||ev.key===' ')&&ev.target.tagName==='H2'){ev.preventDefault();alterna(ev.target)}});
var st=document.createElement('style');st.textContent='#p-rede .card.seta h2{display:list-item;list-style:disclosure-open inside;cursor:pointer;font-size:16px;font-weight:700;color:var(--verde2);user-select:none}#p-rede .card.seta.fechado h2{list-style-type:disclosure-closed;margin:0!important}#p-rede .card.seta>.bar:first-child>h2{flex:1 1 auto}'+
  '#p-rede .card.seta.fechado>:not(:first-child),#p-rede .card.seta.fechado>.bar:first-child>:not(h2),#p-rede .card.seta.fechado h2 .note{display:none!important}#p-rede .card.seta.fechado>.bar:first-child{margin:0}#p-rede .card.seta h2:focus-visible{outline:2px solid var(--verde2);outline-offset:3px;border-radius:4px}#p-rede .card summary{font-size:16px}#p-rede .card.seta,#p-rede .card{border-left-width:1px!important;border-left-color:var(--borda)!important}';
document.head.appendChild(st);
/* Escolas é o primeiro quadro, logo abaixo do resumo */
var es=$('#rd-tab').closest('.card');sec.insertBefore(es,sec.children[1]);prepara();
var rr=renderRede;renderRede=function(){var r=rr.apply(this,arguments);try{prepara()}catch(e){console.error(e)}return r};
/* o Setor do Censo só vê três quadros: a matrícula já vem aberta */
var oi=iniciar;iniciar=function(){oi.apply(this,arguments);cartoes().forEach(function(c){c.classList.toggle('fechado',!c.querySelector('#rd-tab'))});prepara();if(SESS&&SESS.perfil==='censo'){var m=$('#mr-card');if(m&&m.classList.contains('fechado'))alterna(m.querySelector('h2'))}};
})();
