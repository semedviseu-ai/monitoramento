/* ═════════════ TREINAMENTO (2.93) ═════════════
   Abre com /monitoramento/?treino (QR da apresentação aos gestores). Cada aparelho recebe a sua própria escola de exemplo, com
   nomes inventados, sem senha e sem falar com a central: SESS.local = nada sai do aparelho. Recomeça do zero a cada "Começar".
   Não mexe na entrada normal nem em sessão real aberta no mesmo navegador (a sessão é por aba). */
(function(){
'use strict';
var COD='treino-exemplo',F={},CX=null,T0=0;
function eh(){return !!(SESS&&SESS.treino)}
/* nada do treinamento pode chamar a central */
var ch=chamar;chamar=function(){return eh()?Promise.reject(new Error('No treinamento nada é enviado para a central.')):ch.apply(this,arguments)};
var pc=podeChamar;podeChamar=function(){return eh()?false:pc.apply(this,arguments)};

function escola(){
  var N=['ANA BEATRIZ EXEMPLO','BRUNO EXEMPLO','CARLA EXEMPLO','DANIEL EXEMPLO','ELISA EXEMPLO','FELIPE EXEMPLO','GABRIELA EXEMPLO','HEITOR EXEMPLO'],M=[7,8,6,4,9,7,5.5,8],P=[38,40,36,27,40,37,39,35],SX='FMFMFMFM';
  S.turmas=[];S.alunos=[];S.fichas={};
  [['2º ANO A',2],['5º ANO A',5]].forEach(function(q,j){var t=novaTurma(q[0],[q[1]],ANO_LETIVO);t.turno=j?'TARDE':'MANHÃ';t.prof=j?'PROFESSORA EXEMPLO':'PROFESSOR EXEMPLO';
    ['b1','b2'].forEach(function(b){t.aulas[b]={g:40,ef:j?10:null}});S.turmas.push(t);
    N.forEach(function(n,i){var a=novoAluno(t.id,n+(j?' DA SILVA':' DOS SANTOS'),q[1]);a.ord=i+1;a.sexo=SX[i];a.nasc=(ANO_LETIVO-q[1]-6)+'-0'+(i+1)+'-1'+i;
      for(var b=0;b<2;b++){a.sit[b]='R';a.p[b]=P[i]-b;a.f[b]=40-a.p[b];if(j){a.pe[b]=i===3?6:10;a.fe[b]=10-a.pe[b];for(var c=0;c<9;c++)a.n['b'+(b+1)][c]=Math.min(10,M[i]+((c+i)%3)*.5)}else a.ne[b]=b?[3,3,2,1,4,3,2,3][i]:[2,2,1,1,3,2,1,2][i]}
      S.alunos.push(a);var f=fichaDe(a.id,true);f.mae='MÃE EXEMPLO '+(i+1);f.pai='';tocaF(f)})});
  S.ui.turma=S.turmas[1].id;S.ui.etapa='b3'}

async function comeca(){F={};T0=Date.now();SESS={login:'treinamento',nome:'Treinamento',perfil:'escola',local:true,treino:true,escola:{codigo:COD,nome:'E M E F ESCOLA EXEMPLO',polo:'',localidade:''}};CFG.usu=CFG.usu||'TREINAMENTO';
  guardaSessao();iniciar();for(var i=0;i<60&&!S;i++)await new Promise(function(r){setTimeout(r,50)});if(!S)return;escola();salvarJa();irTab('inicio');faixa()}

/* ---------- porta de entrada ---------- */
function porta(){var d=document.createElement('dialog');d.id='dlg-treino';d.style.cssText='max-width:440px;width:92vw;text-align:center';
  d.innerHTML='<h3 style="font-size:22px">Treinamento</h3><p style="font-size:16px;line-height:1.5">Você vai usar uma <b>escola de exemplo</b>, só neste aparelho. Os nomes são inventados e nada é enviado. Pode errar à vontade.</p><div class="row" style="justify-content:center"><button class="btn pri" id="tr-vai" style="font-size:18px;min-height:52px;padding:0 28px">Começar</button></div>';
  document.body.appendChild(d);d.showModal();d.addEventListener('cancel',function(e){e.preventDefault()});$('#tr-vai').onclick=function(){d.close();d.remove();try{history.replaceState(null,'',location.pathname)}catch(e){}comeca()}}

/* ---------- as três tarefas ---------- */
var TF=[['ini','Veja no <b>Início</b> quem precisa de atenção.','inicio'],['lan','Em <b>Lançamentos</b>, 5º ano, 3º bimestre: informe <b>40 aulas</b>, toque em <b>Todos presentes</b> e mude a presença de um estudante.','lanc'],['doc','Em <b>Documentos</b>, abra a <b>declaração de matrícula</b> de um estudante.','docs']];
function confere(){if(!eh()||!S)return;var a=JSON.stringify(F),t=S.turmas[1];
  if(TAB==='inicio'&&Date.now()-T0>8000)F.ini=1;
  if(t&&t.aulas.b3&&t.aulas.b3.g>0&&alunosDa(t.id).filter(function(x){return x.p[2]!=null}).length>=alunosDa(t.id).length-1&&alunosDa(t.id).some(function(x){return x.p[2]!=null&&+x.p[2]!==+t.aulas.b3.g}))F.lan=1;
  if(F.ini&&TAB==='docs'&&$('#dc-doc')&&$('#dc-doc').value==='dmat'&&F.toq)F.doc=1;
  if(JSON.stringify(F)!==a||!CX)faixa()}
function faixa(){if(!CX){CX=document.createElement('div');CX.id='tr-faixa';document.querySelector('main').insertAdjacentElement('afterbegin',CX);CX.addEventListener('click',function(e){var b=e.target.closest('[data-tr]');if(!b)return;if(b.dataset.tr==='de'){if(confirm('Recomeçar o treinamento do zero?'))comeca()}else irTab(b.dataset.tr)})}
  CX.hidden=!eh();if(!eh())return;var i=TF.filter(function(x){return !F[x[0]]})[0],n=TF.filter(function(x){return F[x[0]]}).length;
  CX.innerHTML='<div class="tr-b">'+TF.map(function(x){return '<i class="'+(F[x[0]]?'ok':'')+'"></i>'}).join('')+'</div><div class="tr-t"><small>Treinamento: escola de exemplo, nada é enviado</small>'+(i?'<span>Tarefa '+(n+1)+' de 3. '+i[1]+'</span>':'<span><b>Muito bem! Você concluiu as três tarefas.</b> Continue explorando ou toque em Sair.</span>')+'</div>'+(i&&TAB!==i[2]?'<button class="btn sm pri" data-tr="'+i[2]+'">Ir para lá</button>':'')+'<button class="btn sm" data-tr="de">Recomeçar</button>'}
document.addEventListener('click',function(e){if(eh()&&e.target.closest&&e.target.closest('#dc-list [data-id],#dc-folha,#dc-p1,#dc-pn'))F.toq=1;if(eh())setTimeout(confere,300)},true);
setInterval(confere,1500);
var ir=irTab;irTab=function(){var r=ir.apply(this,arguments);if(eh())faixa();else if(CX)CX.hidden=true;return r};
var ml=mostraLogin;mostraLogin=function(){ml.apply(this,arguments);if(CX)CX.hidden=true};

document.head.insertAdjacentHTML('beforeend','<style>#tr-faixa{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;background:#12351f;color:#F5F6EE;border-radius:14px;padding:12px 16px;margin:0 0 14px}#tr-faixa[hidden]{display:none}#tr-faixa .tr-t{flex:1;min-width:200px;font-size:16px;line-height:1.4}#tr-faixa small{display:block;font-size:12.5px;color:#F2C200;font-weight:700}.tr-b{display:flex;gap:6px}.tr-b i{width:16px;height:16px;border-radius:50%;border:2px solid #F2C200}.tr-b i.ok{background:#F2C200}@media print{#tr-faixa{display:none}}</style>');
if(/[?&]treino\b/.test(location.search)&&!(SESS&&!SESS.treino))porta();else if(eh()){T0=Date.now();var w=setInterval(function(){if(S){clearInterval(w);faixa()}},100)}
window.TREINO={comeca:comeca,F:function(){return F}};
})();
