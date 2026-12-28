/* ═════════════ BAIXA FREQUÊNCIA (2.49) — quem está faltando, o que a escola fez, comunicado e relação do Conselho Tutelar ═════════════
   Carregado depois do declaracoes.js. O quadro fica na aba Alertas.
   Telefone, Bolsa Família e registros de contato ficam na ficha do estudante (S.fichas[id].bf), que só a própria escola e o administrador recebem.
   Grupos (sempre com a frequência já lançada no ano):
     min = abaixo do mínimo (75%; Educação Infantil 60%)
     ct  = faltas acima de 30% do limite permitido em lei (LDB, art. 12, VIII): 7,5% do ano (15 de 200 dias, 75 de 1.000 horas-aula);
           na Pré-escola, 12% (24 dias). Não se aplica à creche nem a maiores de 18 anos.
     at  = último bimestre lançado abaixo de 85% (Ed. Infantil 75%) ou queda de 10 pontos ou mais em relação ao anterior */
(function(){
'use strict';
var GR={min:['Abaixo do mínimo','r'],ct:['Conselho Tutelar','a'],at:['Atenção','c']},ORD={min:0,ct:1,at:2};
var TIPOS=['Ligação','WhatsApp','Conversa na escola','Visita à família','Comunicado enviado','Encaminhado ao Conselho Tutelar','Encaminhado à assistência social (CRAS)','Outro'];
var MOT=['','Doença do estudante','Doença ou morte na família','Falta de transporte','Estrada, rio ou chuva','Viagem ou mudança','Trabalho para ajudar a família','Desinteresse ou dificuldade de aprendizagem','Conflito ou violência','Família não soube informar','Outro'];
var FF={t:'',g:'',s:''},FID='';
function fin(a){return ehFinais(a)}
function bimF(a){return [0,1,2,3].map(function(i){var p=fin(a)?somaB(a.pc[i]):a.p[i],f=fin(a)?somaB(a.fc[i]):a.f[i];return p==null&&f==null||!((p||0)+(f||0))?null:{p:p||0,f:f||0,q:(p||0)/((p||0)+(f||0))*100}})}
function menor18(a,n){if(isoOk(a.nasc)){var h=new Date(),i=h.getFullYear()-(+a.nasc.slice(0,4));if(hojeISO().slice(5)<a.nasc.slice(5))i--;return i<18}return !ehEJA(n)}
function olha(a){var n=anoNum(a),B=bimF(a),P=0,Fa=0,u=-1,an=-1;B.forEach(function(b,i){if(b){P+=b.p;Fa+=b.f;an=u;u=i}});if(u<0||inativo(a))return null;
  var T=P+Fa,fg=P/T*100,inf=ehInf(n),mn=inf?FREQ_ALERTA_CICLO:FREQ_MIN,lim=(fin(a)?(B[3]?Math.max(T,800):1000):Math.max(T,200))*(inf?.12:.075),r={n:n,B:B,F:Fa,T:T,fg:fg,un:fin(a)?'horas-aula':'dias'};
  r.lim=Math.floor(lim+1e-9);r.ct=Fa>lim+1e-9&&!(inf&&n<=-3)&&menor18(a,n);
  r.g=fg<mn?'min':r.ct?'ct':B[u].q<mn+(inf?15:10)||(an>=0&&B[an].q-B[u].q>=10)?'at':'';return r.g?r:null}
function bf(a){return ((S.fichas||{})[a.id]||{}).bf||{}}
function acoes(a){return (bf(a).ac||[]).filter(function(x){return +x.al===anoVer()}).sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0})}
function todos(){return turmasOrd().reduce(function(l,t){var al=alunosDa(t.id);al.forEach(function(a,i){var r=olha(a);if(r)l.push({a:a,t:t,i:i+1,r:r})});return l},[])}
function filtra(l){return l.filter(function(x){return (!FF.t||x.t.id===FF.t)&&(!FF.g||(FF.g==='ct'?x.r.ct:x.r.g===FF.g))&&(!FF.s||(FF.s==='n'?!acoes(x.a).length:FF.s==='b'?bf(x.a).pbf:acoes(x.a).length))}).sort(function(x,y){return ORD[x.r.g]-ORD[y.r.g]||x.r.fg-y.r.fg})}
function pq(b){return b?Math.round(b.q)+'%':'–'}
function f1(v){return (Math.round(v*10)/10).toFixed(1).replace('.',',')}
function chips(r){return '<span class="chip '+GR[r.g][1]+'">'+GR[r.g][0]+'</span>'+(r.ct&&r.g!=='ct'?' <span class="chip a">Conselho Tutelar</span>':'')+(r.ct?'<div class="note">passou de '+r.lim+' '+(r.un==='dias'?'faltas':'horas-aula de falta')+'</div>':'')}

/* ---------- quadro na aba Alertas ---------- */
var cx=document.createElement('div');cx.className='card';cx.id='ff-card';cx.style.cssText='border-left:5px solid #C0392B';$('#mv-card').insertAdjacentElement('afterend',cx);
function quadro(){if(!S)return;var L=todos(),l=filtra(L),pf=podeFichas(),c={min:0,ct:0,at:0},sem=0;L.forEach(function(x){if(x.r.g!=='ct')c[x.r.g]++;if(x.r.ct)c.ct++;if(!acoes(x.a).length)sem++});
  var op=function(v,t,s){return '<option value="'+v+'"'+(v===s?' selected':'')+'>'+t+'</option>'};
  cx.innerHTML='<div class="bar"><h2 style="margin:0">📉 Baixa frequência</h2><span class="sp"></span>'+(L.length?(pf?'<span class="chip '+(sem?'a':'g')+'">'+(sem?sem+' sem registro de contato':'todos com registro')+'</span>':''):'<span class="chip g">ninguém</span>')+'</div>'+
    '<p class="note" style="margin:4px 0 8px"><b>Abaixo do mínimo</b> ('+c.min+'): menos de 75% no ano (60% na Educação Infantil). <b>Conselho Tutelar</b> ('+c.ct+'): a escola precisa avisar o Conselho, <b>mesmo com a frequência acima de 75%</b>, porque a lei manda avisar com 30% das faltas permitidas (mais de 15 dias no ano; na Pré-escola, 24; do 6º ao 9º, 75 horas-aula). <b>Atenção</b> ('+c.at+'): faltas aumentando no último bimestre lançado. Falta justificada conta como presença.</p>'+
    (L.length?'<div class="params" id="ff-fil"><label>Turma<select data-ff="t">'+op('','Todas',FF.t)+turmasOrd().map(function(t){return op(t.id,esc(t.nome),FF.t)}).join('')+'</select></label><label>Grupo<select data-ff="g">'+op('','Todos',FF.g)+op('min','Abaixo do mínimo',FF.g)+op('ct','Conselho Tutelar',FF.g)+op('at','Atenção',FF.g)+'</select></label>'+
      (pf?'<label>Mostrar<select data-ff="s">'+op('','Todos',FF.s)+op('n','Sem registro de contato',FF.s)+op('c','Com registro de contato',FF.s)+op('b','Bolsa Família',FF.s)+'</select></label>':'')+'</div>'+
      '<div class="bar" style="gap:8px;flex-wrap:wrap;margin:8px 0"><b>'+l.length+' estudante(s)</b><span class="sp"></span><button class="btn sm" data-ffp="lista">🖨 Lista</button>'+(pf?'<button class="btn sm" data-ffp="com">🖨 Comunicados à família</button><button class="btn sm" data-ffp="ct">🖨 Relação para o Conselho Tutelar</button>':'')+'</div>'+
      '<div class="tw" style="max-height:460px;overflow:auto"><table class="t mcard"><thead><tr><th class="l">Turma</th><th class="l">Estudante</th><th>1º</th><th>2º</th><th>3º</th><th>4º</th><th>Faltas</th><th>No ano</th><th class="l">Grupo</th>'+(pf?'<th class="l">Último contato</th><th></th>':'')+'</tr></thead><tbody>'+
      l.map(function(x){var A=acoes(x.a),u=A[A.length-1];return '<tr><td class="l">'+esc(x.t.nome)+'</td><td class="l"><b>'+esc(x.a.nome)+'</b>'+(pf&&bf(x.a).pbf?' <span class="chip c" title="Família no Bolsa Família">PBF</span>':'')+'</td>'+x.r.B.map(function(b){return '<td class="c">'+pq(b)+'</td>'}).join('')+'<td class="c">'+x.r.F+'</td><td class="c"><b>'+f1(x.r.fg)+'%</b></td><td class="l">'+chips(x.r)+'</td>'+
        (pf?'<td class="l" style="white-space:normal">'+(u?fmtNasc(u.d)+' · '+esc(u.t)+(A.length>1?' <span class="note">('+A.length+' registros)</span>':''):'<span class="chip a">nenhum</span>')+'</td><td><button class="btn sm" data-ffa="'+x.a.id+'">Registrar</button></td>':'')+'</tr>'}).join('')+'</tbody></table></div>':'<p class="note" style="margin:0">Nenhum estudante com baixa frequência no que já foi lançado.</p>')}
cx.addEventListener('change',function(ev){var k=ev.target.dataset&&ev.target.dataset.ff;if(k){FF[k]=ev.target.value;quadro()}});
cx.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;if(b.dataset.ffa)abrir(b.dataset.ffa);else if(b.dataset.ffp)imprime(b.dataset.ffp)});
var ra=renderAlertas;renderAlertas=function(){ra.apply(this,arguments);if(FF.t&&!turmasOrd().some(function(t){return t.id===FF.t}))FF.t='';try{quadro()}catch(e){console.error(e)}};
$('#al-turma').onchange=renderAlertas;$('#al-tipo').onchange=renderAlertas;

/* ---------- registro do contato ---------- */
var d=document.createElement('dialog');d.id='dlg-ff';d.style.cssText='max-width:640px;width:94vw;border:0;border-radius:12px;padding:18px';
var CS='style="width:100%"',sel=function(id,l){return '<select id="'+id+'" '+CS+'>'+l.map(function(x){return '<option value="'+x+'">'+(x||'—')+'</option>'}).join('')+'</select>'};
d.innerHTML='<h3 style="margin:0 0 4px" id="ff-nome"></h3><p class="note" id="ff-sub" style="margin:0 0 10px"></p>'+
  '<div class="params"><label>Responsável<input id="ff-resp" maxlength="80" style="min-width:220px"></label><label>Telefone / WhatsApp<input id="ff-tel" maxlength="20" inputmode="tel" placeholder="(91) 9 0000-0000"></label><label>Bolsa Família<select id="ff-pbf"><option value="">não informado / não recebe</option><option value="1">recebe</option></select></label></div>'+
  '<div class="bar" style="margin:8px 0"><button class="btn sm" id="ff-wa">💬 Abrir WhatsApp com mensagem pronta</button><button class="btn sm" id="ff-com">🖨 Comunicado</button></div>'+
  '<div id="ff-hist"></div><div class="card" style="padding:10px 12px;margin-top:8px"><b>Novo registro</b><div class="params" style="margin-top:6px"><label>Data<input type="date" id="ff-d"></label><label>O que foi feito'+sel('ff-t',TIPOS)+'</label><label>Com quem falou<input id="ff-q" maxlength="80"></label><label>Motivo das faltas'+sel('ff-m',MOT)+'</label></div>'+
  '<label class="note" style="display:block;margin:8px 0 2px">O que ficou combinado</label><textarea id="ff-r" rows="2" maxlength="300" style="width:100%;height:58px;min-height:0"></textarea></div>'+
  '<p class="note" style="margin:8px 0 0">Só a escola e o administrador veem estes registros. Escreva apenas o necessário.</p><div class="row"><button class="btn" id="ff-x">Fechar</button><button class="btn pri" id="ff-ok">Salvar</button></div>';
document.body.appendChild(d);
function hist(a){var A=acoes(a);$('#ff-hist').innerHTML=A.length?'<b>Registros de '+anoVer()+'</b>'+A.map(function(x){return '<div style="border-bottom:1px solid var(--borda);padding:5px 0;display:flex;gap:8px;align-items:flex-start"><span style="flex:1"><b>'+fmtNasc(x.d)+' · '+esc(x.t)+'</b>'+(x.q?' com '+esc(x.q):'')+(x.m?' · motivo: '+esc(x.m):'')+(x.r?'<br>'+esc(x.r):'')+(x.por?'<br><span class="note">por '+esc(x.por)+'</span>':'')+'</span><button class="btn sm" data-ffdel="'+x.id+'" title="Apagar este registro">✕</button></div>'}).join(''):'<p class="note" style="margin:0">Nenhum contato registrado em '+anoVer()+'.</p>'}
function abrir(id){var a=alunoDe(id);if(!a||!podeFichas())return;FID=id;var r=olha(a),f=S.fichas[id]||{},b=bf(a),t=turmaDe(a.turma);$('#ff-nome').textContent=a.nome;
  $('#ff-sub').textContent=t.nome+(r?' · '+r.F+' falta(s) em '+r.T+' '+r.un+' · '+f1(r.fg)+'% de frequência':'');
  $('#ff-resp').value=b.resp||f.mae||f.pai||'';$('#ff-tel').value=b.tel||(a.mv&&a.mv.ct)||'';$('#ff-pbf').value=b.pbf?'1':'';$('#ff-d').value=hojeISO();$('#ff-d').max=hojeISO();$('#ff-t').value=TIPOS[0];$('#ff-q').value='';$('#ff-m').value='';$('#ff-r').value='';hist(a);d.showModal()}
function guarda(fn){var f=fichaDe(FID,true);f.bf=f.bf||{};fn(f.bf);tocaF(f);salvar()}
function contato(){var a=alunoDe(FID),f=S.fichas[FID]||{},b=bf(a),v={resp:$('#ff-resp').value.trim(),tel:$('#ff-tel').value.trim(),pbf:$('#ff-pbf').value?1:0};
  if(v.resp===(f.mae||f.pai||'')&&!b.resp)v.resp='';if((b.resp||'')===v.resp&&(b.tel||'')===v.tel&&(b.pbf||0)===v.pbf)return false;guarda(function(o){['resp','tel','pbf'].forEach(function(k){if(v[k])o[k]=v[k];else delete o[k]})});return true}
$('#ff-x').onclick=function(){contato();d.close();quadro()};d.addEventListener('cancel',function(){contato();setTimeout(quadro,0)});
$('#ff-ok').onclick=function(){var dt=$('#ff-d').value,q=$('#ff-q').value.trim(),m=$('#ff-m').value,r=$('#ff-r').value.trim(),tem=q||m||r;
  if(tem||$('#ff-t').dataset.mexeu){if(!isoOk(dt)||dt>hojeISO()){toast('Confira a data do registro.');return}contato();guarda(function(o){o.ac=(o.ac||[]).concat({id:Date.now().toString(36),al:anoVer(),d:dt,t:$('#ff-t').value,q:q,m:m,r:r,por:quem()}).slice(-40)});toast('Registro salvo.')}
  else if(contato())toast('Contato salvo.');else{toast('Preencha o que foi feito para salvar um registro.');return}
  delete $('#ff-t').dataset.mexeu;d.close();quadro()};
$('#ff-t').onchange=function(){this.dataset.mexeu=1};
$('#ff-hist').onclick=function(ev){var b=ev.target.closest('[data-ffdel]');if(!b||!confirm('Apagar este registro?'))return;guarda(function(o){o.ac=(o.ac||[]).filter(function(x){return x.id!==b.dataset.ffdel})});hist(alunoDe(FID))};
function prim(n){return String(n||'').trim().split(/\s+/)[0]||''}
function nomeP(n){return String(n||'').toLowerCase().replace(/(^|\s)(\S)/g,function(m,e,c){return e+c.toUpperCase()}).replace(/ (Da|De|Do|Das|Dos|E) /g,function(m){return m.toLowerCase()})}
$('#ff-wa').onclick=function(){var w=waLink($('#ff-tel').value),a=alunoDe(FID),r=olha(a);if(!w){toast('Informe o telefone com DDD.');$('#ff-tel').focus();return}contato();
  var msg='Olá, '+(nomeP(prim($('#ff-resp').value))||'tudo bem')+'! Aqui é da escola '+ESC.nome+'. '+nomeP(a.nome)+(r?' tem '+r.F+(r.un==='dias'?' falta(s)':' horas-aula de falta')+' registrada(s) este ano.':' tem faltado às aulas.')+' Sentimos falta e queremos ajudar. Pode nos contar o que está acontecendo ou vir conversar na escola?';
  window.open(w+'?text='+encodeURIComponent(msg),'_blank','noopener')};
$('#ff-com').onclick=function(){var a=alunoDe(FID);contato();var x=todos().filter(function(y){return y.a.id===FID})[0];if(!x){toast('Este estudante não está mais na lista de baixa frequência.');return}d.close();quadro();manda(comunicados([x]))};

/* ---------- impressos ---------- */
function manda(h){$('#print').innerHTML=h;setTimeout(function(){window.print()},200)}
function cab(){return '<div class="dcab"><img src="'+DOC_BRASAO+'" class="d1"><div>PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO<br><span>'+esc(ESC.nome||'')+'</span></div><img src="'+DOC_SEMED+'" class="d2"></div>'}
function hojeL(){return new Date().toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})}
function diretor(){try{return (dadosEscLocal()||{}).dados.diretor||''}catch(e){return ''}}
function imprime(q){var l=filtra(todos());if(q==='ct')l=l.filter(function(x){return x.r.ct});if(!l.length){toast(q==='ct'?'Ninguém, neste filtro, passou do limite para o Conselho Tutelar.':'Nenhum estudante neste filtro.');return}
  if(q==='com'&&l.length>20&&!confirm('Imprimir '+l.length+' comunicados ('+Math.ceil(l.length/2)+' folhas)?'))return;
  l=l.slice().sort(function(x,y){return x.t.nome.localeCompare(y.t.nome,'pt-BR',{numeric:true})||x.i-y.i});manda(q==='com'?comunicados(l):folhas(l,q))}
function comunicados(l){var h='';for(var i=0;i<l.length;i+=2)h+='<div class="fd portrait ffc">'+l.slice(i,i+2).map(um).join('')+'</div>';return h}
/* conforme a Nota de Recomendação do Conselho Tutelar de Viseu: não se aplica à creche nem a maiores de 18 anos */
function nota(x){return ehInf(x.r.n)&&x.r.n<=-3||!menor18(x.a,x.r.n)?'':'<p class="j nt">O Conselho Tutelar de Viseu recomenda aos pais e responsáveis que <b>avisem a escola e justifiquem</b> sempre que o estudante não puder vir. Acompanhar a frequência é dever da família (Lei nº 8.069/1990, art. 129, V). No Bolsa Família, a frequência mínima de cada mês é de 60% (4 e 5 anos) e 75% (6 a 17 anos).</p>'}
function um(x){var a=x.a,r=x.r,b=bf(a),f=S.fichas[a.id]||{},resp=b.resp||f.mae||f.pai||'';
  return '<div class="ffu">'+cab()+'<h1>COMUNICADO À FAMÍLIA</h1><p>Prezado(a) responsável'+(resp?', <b>'+esc(resp)+'</b>':'')+':</p>'+
    '<p class="j">Informamos que <b>'+esc(a.nome)+'</b>, da turma <b>'+esc(x.t.nome)+'</b>, tem <b>'+r.F+(r.un==='dias'?' falta(s)':' horas-aula de falta')+'</b> registrada(s) neste ano letivo e está com <b>'+f1(r.fg)+'%</b> de frequência. O mínimo é '+(ehInf(r.n)?'60':'75')+'%. Queremos entender o que está acontecendo e ajudar. Pedimos que venha à escola para conversar:</p>'+
    '<p>Dia ____/____/______ &nbsp; às ____h____ &nbsp; Falar com: ______________________________</p><p class="j">Se o motivo foi doença, traga o atestado ou a receita. As faltas justificadas não prejudicam a frequência.</p>'+nota(x)+
    '<div class="ffs"><span>Viseu-PA, '+hojeL()+'.</span><div><b>'+esc(diretor())+'&nbsp;</b>Direção da escola</div></div>'+
    '<div class="ffr"><b>Recibo (fica na escola)</b> — '+esc(a.nome)+' · '+esc(x.t.nome)+'<br>Recebi o comunicado em ____/____/______ &nbsp; Assinatura do(a) responsável: ____________________________________</div></div>'}
function folhas(l,q){var ct=q==='ct',pf=podeFichas(),pg=[],r=l.slice(),n=0,P1=ct?11:22,PM=ct?14:26;pg.push(r.splice(0,P1));while(r.length)pg.push(r.splice(0,PM));if(ct&&pg[pg.length-1].length>(pg.length===1?8:11))pg.push(pg[pg.length-1].splice(-2));
  var th=ct?'<th style="width:7mm">Nº</th><th style="width:64mm">Estudante</th><th style="width:18mm">Nascimento</th><th style="width:26mm">Turma</th><th style="width:16mm">Faltas</th><th style="width:15mm">Freq.</th><th style="width:58mm">Responsável, telefone e endereço</th><th>O que a escola já fez</th>':
    '<th style="width:7mm">Nº</th><th style="width:27mm">Turma</th><th>Estudante</th><th style="width:12mm">1º bim</th><th style="width:12mm">2º bim</th><th style="width:12mm">3º bim</th><th style="width:12mm">4º bim</th><th style="width:14mm">Faltas</th><th style="width:15mm">No ano</th><th style="width:36mm">Grupo</th>'+(pf?'<th style="width:42mm">Último contato</th>':'');
  return pg.map(function(p,k){return '<div class="fd landscape ata fff">'+(k?'<div class="ac"><b>'+esc(ESC.nome||'')+'</b> — '+(ct?'Relação para o Conselho Tutelar':'Baixa frequência')+' — '+anoVer()+'</div>':cab()+'<h1>'+(ct?'RELAÇÃO DE ESTUDANTES COM EXCESSO DE FALTAS – '+anoVer()+'</h1><p class="aj"><b>Ao Conselho Tutelar do Município de Viseu</b> — Rua Major Olímpio, s/nº, Centro · (91) 98628-4836 · C.T_Viseu@hotmail.com<br>Em cumprimento ao art. 12, inciso VIII, da Lei nº 9.394/1996, com a redação da Lei nº 13.803/2019, encaminhamos a relação dos estudantes com faltas acima de 30% do percentual permitido em lei.</p>':'ESTUDANTES COM BAIXA FREQUÊNCIA – '+anoVer()+'</h1><p class="aj">Posição em '+fmtNasc(hojeISO())+', com a frequência já lançada no sistema. Mínimo: 75% (Educação Infantil, 60%).</p>'))+
    '<table class="at"><thead><tr>'+th+'</tr></thead><tbody>'+p.map(function(x){n++;var a=x.a,r=x.r,A=pf?acoes(a):[],u=A[A.length-1],b=pf?bf(a):{},f=pf&&S.fichas[a.id]||{};
      return ct?'<tr><td>'+n+'</td><td class="l">'+esc(a.nome)+'</td><td>'+(fmtNasc(a.nasc)||'–')+'</td><td>'+esc(x.t.nome)+'</td><td>'+r.F+(r.un==='dias'?'':' h/a')+'</td><td>'+f1(r.fg)+'%</td><td class="l w">'+esc([b.resp||f.mae||f.pai,b.tel,f.end].filter(Boolean).join(' · ').slice(0,120)||'–')+'</td><td class="l w">'+(A.length?esc(A.slice(-3).map(function(y){return fmtNasc(y.d)+': '+y.t}).join('; ')):'Sem registro')+'</td></tr>':
        '<tr><td>'+n+'</td><td>'+esc(x.t.nome)+'</td><td class="l">'+esc(a.nome)+'</td>'+r.B.map(function(b){return '<td>'+pq(b)+'</td>'}).join('')+'<td>'+r.F+'</td><td><b>'+f1(r.fg)+'%</b></td><td>'+GR[r.g][0]+(r.ct&&r.g!=='ct'?' + Cons. Tutelar':'')+'</td>'+(pf?'<td class="l">'+(u?fmtNasc(u.d)+' · '+esc(u.t):'nenhum')+'</td>':'')+'</tr>'}).join('')+'</tbody></table>'+
    (ct&&k===pg.length-1?'<p class="aj" style="text-align:right;margin-top:4mm">Viseu-PA, '+hojeL()+'.</p><div class="dass" style="margin-top:9mm"><div><span class="f" style="display:block;font-weight:700">'+esc(diretor())+'</span>Diretor(a) / Responsável pela escola</div><div><span class="f" style="display:block"></span>Recebido pelo Conselho Tutelar em ____/____/______</div></div>':'')+
    '<div class="drod">Folha '+(k+1)+' de '+pg.length+' · documento com dados pessoais de crianças e adolescentes: uso restrito</div></div>'}).join('')}

/* ---------- aviso no Início ---------- */
var ri=renderInicio;renderInicio=function(){ri.apply(this,arguments);try{var el=$('#in-alertas');if(!S||!el||!podeFichas())return;var l=todos().filter(function(x){return x.r.g!=='at'&&!acoes(x.a).length});if(!l.length)return;
  el.insertAdjacentHTML('beforeend','<div class="card" style="border-left:5px solid #C0392B"><b>📉 Baixa frequência</b> — '+l.length+' estudante(s) com muitas faltas e sem contato com a família registrado. <button class="btn sm" id="ff-ir">Ver</button></div>');
  $('#ff-ir').onclick=function(){FF={t:'',g:'',s:'n'};irTab('alertas');setTimeout(function(){cx.scrollIntoView({behavior:'smooth'})},200)}}catch(e){console.error(e)}};

var st=document.createElement('style');st.textContent=
'.fd.ffc{padding:0 15mm}.ffu{height:148mm;padding:8mm 0 5mm;box-sizing:border-box;position:relative;font-size:11.5pt;line-height:1.45}.ffu+.ffu{border-top:.3mm dashed #777}.ffu h1{text-align:center;font-size:14pt;margin:4mm 0 3mm}.ffu p{margin:0 0 2.5mm}.ffu .j{text-align:justify}.ffu .dcab .d1{height:14mm}.ffu .dcab .d2{width:40mm}'+
'.ffu .nt{font-size:10pt;line-height:1.35}.ffu .ffs{display:flex;justify-content:space-between;align-items:flex-end;margin-top:5mm}.ffu .ffs div{width:75mm;text-align:center;font-size:10pt}.ffu .ffs b{display:block;border-bottom:.25mm solid #000}.ffu .ffr{position:absolute;left:0;right:0;bottom:5mm;border:.25mm solid #000;padding:2mm;font-size:10pt;line-height:1.8}'+
'.fd.fff .at td.w{white-space:normal;font-size:8.2pt;height:10mm}.fd.fff .at th{font-size:8.5pt}';
document.head.appendChild(st);
window.FALTAS={olha:olha,todos:todos,quadro:quadro,abrir:abrir,folhas:folhas,comunicados:comunicados,filtra:filtra};
})();
