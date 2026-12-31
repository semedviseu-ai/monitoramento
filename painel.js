/* ═════════════ PAINEL DA REDE: um assunto por vez, em abas (2.76; antes eram quadros com seta) ═════════════
   Cada quadro da seção vira uma aba. Quadro novo entra sozinho, com o título dele. */
(function(){
'use strict';
var sec=$('#p-rede');if(!sec)return;
var NOME={'rd-ces':'Escolas','rd-dal':'Alertas','fr-card':'Baixa frequência','mv-rede':'Busca ativa','rd-dds':'Desempenho','rd-dne':'Níveis de escrita','mr-card':'Matrícula e Censo','ee-rede':'Educação Especial','lim-rede':'Limites das turmas','ct-rede':'Contatos'},ORD=Object.keys(NOME),ATIVA='rd-ces';
var ab=$('#rd-abas');
function cartoes(){return [].filter.call(sec.children,function(c){return c.classList.contains('card')&&c.id!=='rd-topo'}).sort(function(a,b){var x=ORD.indexOf(a.id),y=ORD.indexOf(b.id);return (x<0?99:x)-(y<0?99:y)})}
function visivel(c){return !c.hidden&&c.style.display!=='none'}
function nome(c){var h=c.querySelector('h2');return NOME[c.id]||(h?h.textContent.replace(/^[^A-Za-zÀ-ú]+/,'').trim():c.id)}
function prepara(){var l=cartoes(),v=l.filter(visivel);l.forEach(function(c,i){if(!c.id)c.id='rd-q'+i});if(!v.length)return;
  if(!v.some(function(c){return c.id===ATIVA}))ATIVA=v[0].id;
  /* 2.85: quadro criado antes da barra de abas abria em cima dos números; todos ficam embaixo dela */
  l.slice().reverse().forEach(function(c){if(c.compareDocumentPosition(ab)&Node.DOCUMENT_POSITION_FOLLOWING){var r=ab;while(r.parentNode!==sec)r=r.parentNode;sec.insertBefore(c,r.nextSibling)}});
  l.forEach(function(c){c.classList.add('aba');c.classList.toggle('fora',c.id!==ATIVA)});
  var h=v.map(function(c){return '<button class="tab'+(c.id===ATIVA?' on':'')+'" data-q="'+c.id+'" aria-pressed="'+(c.id===ATIVA)+'">'+esc(nome(c))+'</button>'}).join('');if(ab.innerHTML!==h)ab.innerHTML=h}
/* a aba já é o clique de abrir: quadro com seta vem aberto */
function abre(id){ATIVA=id;prepara();var c=document.getElementById(id),d=c&&[].filter.call(c.children,function(x){return x.tagName==='DETAILS'});if(d&&d.length===1)d[0].open=true}
ab.onclick=function(ev){var b=ev.target.closest('[data-q]');if(b){abre(b.dataset.q);var n=ab.querySelector('.on');if(n)n.focus()}};
var rr=renderRede;renderRede=function(){var r=rr.apply(this,arguments);try{prepara()}catch(e){console.error(e)}return r};
/* ao entrar, começa sempre por Escolas (o Setor do Censo, pela matrícula, o primeiro quadro que ele vê) */
var oi=iniciar;iniciar=function(){ATIVA='rd-ces';oi.apply(this,arguments);prepara()};
prepara();window.PAINEL={abre:abre};
})();
