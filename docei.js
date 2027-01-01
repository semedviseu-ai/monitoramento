/* ═════════════ DOCUMENTOS DA EDUCAÇÃO INFANTIL (2.72): declaração da situação escolar, identificação da criança e parecer descritivo ═════════════
   Modelos da SEMED (Coordenação de Educação Infantil). O que o sistema já tem sai preenchido; o resto se escreve na folha.
   O Diário da Educação Infantil só tem relatório da turma: o parecer de cada criança é escrito aqui. Carregado depois do doc69.js. */
(function(){
'use strict';
var K=window.DOCS_CICLO,A=K.AUTO,V=K.AVISO,M=K.M,F=K.F,B=K.B,Q=K.QC;
K.DOCS.push(['si_ei','Declaração da situação escolar','portrait','ei'],['id_ei','Ficha de identificação da criança','portrait','ei'],['pa_ei','Parecer descritivo (relatório do desenvolvimento)','landscape','ei']);
var GR={'-6':'Berçário','-5':'CBP I','-4':'CBP II','-3':'CBP III','-2':'CP IV','-1':'CP V'};
function grupo(n){return GR[n]||''}
function etapa(n){return n==null||!ehInf(n)?'':n<=-3?'Creche':'Pré-escola'}
function ln(){return '<div class="ln">'+[].join.call(arguments,' ')+'</div>'}
var TIT='PREFEITURA MUNICIPAL DE VISEU<br>SECRETARIA MUNICIPAL DE EDUCAÇÃO<br>DEPARTAMENTO DE ENSINO DA EDUCAÇÃO BÁSICA<br>COORDENAÇÃO DE EDUCAÇÃO INFANTIL';
function topo(h){return '<div class="top"><img src="'+DOC_BRASAO+'" style="height:'+h+'mm"><br><b>'+TIT+'</b></div>'}
function hoje(){return fmtNasc(hojeISO())}

/* ---------- declaração da situação escolar ---------- */
/* 1 está matriculada · 2 desistente · 3 transferência · 4 concluiu a Educação Infantil (Pré II com resultado final) */
A.v_si=function(x){var s=mvSaida(x.a);return s==='D'?'2':s==='T'?'3':x.n===-1&&K.finalizado(x.c.situ)?'4':'1'};
A.gru=function(x){return grupo(x.n)};A.v_std=function(x){var d=dataSaida(x.a);return d?fmtNasc(d):hoje()};
A.v_dt=function(){return hoje()};
V.si_ei=function(x){var s=mvSaida(x.a),l=[],v=K.val(x,'v_si');
  if(s==='F')return [{t:'Situação: Falecido(a).',trava:true}];
  if(v==='1'&&x.ano<new Date().getFullYear())l.push({t:'O ano letivo de '+x.ano+' já passou, e o primeiro quadro diz "é aluno(a) regularmente matriculado(a)". Confira o ano letivo aberto no alto da tela.'});
  if(v==='4'&&x.n!==-1)l.push({t:'O último quadro é só para quem terminou a Pré-escola (Pré II).'});
  else if(v==='4'&&!K.finalizado(x.c.situ))l.push({t:'O ano de '+x.ano+' ainda não tem resultado final para esta criança.'});
  if(v==='1'&&!K.val(x,'t_hi'))l.push({t:'Escreva o horário da turma. Fica guardado para todas as crianças dela.'});return l};
M.si_ei=function(x){var v=K.val(x,'v_si'),c=function(q,k,w){return v===q?F(x,k,'min-width:'+w+';text-align:center'):'<span class="tr">————</span>'},
    qd=function(q,t){return '<tr class="'+(q%2?'':'z')+(v===String(q)?' on':'')+'"><td class="mq">'+Q(x,'v_si',String(q))+'</td><td>'+t+'</td></tr><tr class="vz"><td colspan="2"></td></tr>'};
  return K.pg('portrait','ei1','<i class="fx1"></i><i class="fx2"></i><img class="wm" src="'+DOC_BRASAO+'">'+topo(16)+'<h2>DECLARAÇÃO DA SITUAÇÃO ESCOLAR - EDUCAÇÃO INFANTIL</h2>'+
    '<table class="d1">'+[['CRECHE/ESCOLA','escola'],['NOME DA CRIANÇA','nome'],['PAI','pai'],['MÃE','mae'],['DATA NASCIMENTO','nasc']].map(function(q,i){return '<tr'+(i%2?'':' class="z"')+'><th>'+q[0]+'</th><td>'+F(x,q[1],'display:block;border:0')+'</td></tr>'}).join('')+'</table>'+
    '<table class="d2">'+qd(1,'É aluno(a) regularmente matriculado(a) para o ano letivo de '+c('1','al','18mm')+' e frequenta o Grupo '+c('1','gru','24mm')+' da Educação Infantil nesta unidade escolar no horário das '+c('1','t_hi','14mm')+' às '+c('1','t_hf','14mm')+'.')+
      qd(2,'Foi aluno(a) regularmente matriculado(a) na turma '+c('2','turma','34mm')+' da Educação Infantil, nesta unidade escolar, no ano letivo de '+c('2','al','18mm')+' tendo sido considerado <b>desistente.</b>')+
      qd(3,'Solicitou nesta data '+c('3','v_std','26mm')+' <b>transferência</b> para outra unidade escolar, com direito a matricular-se no Grupo '+c('3','gru','24mm')+' turma '+c('3','turma','34mm')+' da Educação Infantil.')+
      qd(4,'Foi aluno(a) regularmente matriculado(a) no Grupo 3, Turma Infantil V da Etapa Educação Infantil, nesta unidade escolar, no ano letivo de '+c('4','al','18mm')+' realizando percursos de aprendizagens, que são suportes de continuidade no processo de aprender no 1º ano do Ensino Fundamental.')+'</table>'+
    '<div class="obi"><b>OBSERVAÇÃO SOBRE A CRIANÇA</b>'+B(x,'eiobs',11,6)+'</div><p class="dt">Secretaria da Instituição, '+F(x,'v_dt','34mm;text-align:center')+'</p><div class="asf"><div>Diretor(a) / Responsável</div></div>'+
    '<div class="rod">Viseu/PA - CNPJ: 04.873.618/0001-17<br>Secretaria Municipal de Educação<br>Rua Major Olímpio s/n Centro – Viseu – Pará.</div>')};
K.DICA.si_ei='O quadro certo já vem marcado conforme a situação da criança; para trocar, clique no quadradinho. Os outros saem com traço, para ninguém preencher depois.';

/* ---------- identificação da criança ---------- */
A.ecor=function(x){var c=norm(K.val(x,'cor')||'').slice(0,2),d=norm(K.val(x,'cor')||'');return /^AM/.test(c)?'AM':/^BR/.test(c)?'BR':/^IN/.test(c)?'IN':/^PR/.test(c)?'PR':/^PA/.test(c)?'PA':/^N/.test(d)?'ND':''};
A.trg=function(x){return K.val(x,'rg')?'S':''};
function vindo(x){return x.ant[x.ant.length-1]}
A.jafr=function(x){return vindo(x)?'S':''};A.jagr=function(x){var r=vindo(x);return r?ehInf(r.n)?grupo(r.n):r.t||'':''};A.jaes=function(x){var r=vindo(x);return r?r.e||'':''};
A.epbf=function(x){var b=x.f.bf||{};return b.pbf?'S':''};A.edef=function(x){return x.f.def==='S'||x.a.ee?'S':x.f.def==='N'?'N':''};
M.id_ei=function(x){var sn=function(k){return Q(x,k,'S')+' Sim &nbsp; '+Q(x,k,'N')+' Não &nbsp;'},n=x.n,
    fim=function(s,m){return /TRANSF|DESIST/.test(s||'')?s:K.finalizado(s)?situTxt({ciclo:(m>=1&&m<=3)||ehInf(m),situ:s}):''},
    L=x.ant.map(function(r){return [r.al,ehInf(r.n)?etapa(r.n):r.n?r.n+'º ano':'',r.tn,r.t,fim(r.s,r.n)]}),s=mvSaida(x.a);
  L.push([x.ano,etapa(n),x.t.turno,x.t.nome,s==='T'?'TRANSFERIDO':s==='D'?'DESISTENTE':fim(x.c.situ,n)]);while(L.length<12)L.push(['','','','','']);
  return K.pg('portrait','ei2',topo(14)+'<h2>IDENTIFICAÇÃO DA CRIANÇA NA EDUCAÇÃO INFANTIL</h2><div class="et"><b>CRECHE:</b> <i class="bx">'+(etapa(n)==='Creche'?'X':'')+'</i> <b style="margin-left:18mm">PRÉ-ESCOLA:</b> <i class="bx">'+(etapa(n)==='Pré-escola'?'X':'')+'</i></div>'+
    '<div class="qd"><div class="lt"><span>Identificação da Criança</span></div><div class="cp">'+ln('Nome da Criança:',F(x,'nome','flex:1'))+ln('Data do Nascimento:',F(x,'nasc','30mm'),'<span style="flex:1"></span>Sexo:',Q(x,'sexo','F'),'Fem.',Q(x,'sexo','M'),'Masc.')+
      ln('Cor/Raça:',[['AM','Amarelo'],['BR','Branco'],['IN','Indígena'],['PR','Preto'],['PA','Pardo'],['ND','Não Declarado']].map(function(q){return Q(x,'ecor',q[0])+' '+q[1]}).join(' &nbsp;'))+
      ln('Possui RG:',sn('trg'),'Nº do RG:',F(x,'rg','flex:1'),'Data de Exp.:',F(x,'rgdt','26mm'))+ln('Estado:',F(x,'rguf','16mm'),'Órgão Emissor:',F(x,'rgoe','26mm'),'CPF:',F(x,'cpf','flex:1'))+ln('Número da Certidão de Nascimento:',F(x,'cert','flex:1'))+ln('Pai:',F(x,'pai','flex:1'))+ln('Mãe:',F(x,'mae','flex:1'))+
      ln('Endereço:',F(x,'end','flex:1'),'Nº',F(x,'endn','20mm'))+ln('Complemento:',F(x,'endc','flex:1'))+ln('Bairro:',F(x,'bairro','flex:1'),'Telefone para contato:',F(x,'tel','44mm'))+'</div></div>'+
    '<div class="qd"><div class="lt"><span>Dados Escolares</span></div><div class="cp">'+ln('A criança já frequenta a escola?',sn('jafr'),'Etapa/Grupo:',F(x,'jagr','flex:1'))+ln('Qual escola?',F(x,'jaes','flex:1'))+ln('Matriculada no presente ano:',F(x,'al','flex:1'))+ln('Nome da Escola:',F(x,'escola','flex:1'))+
      ln('Grupo:',F(x,'gru','30mm'),'Turma:',F(x,'turma','flex:1'),'Turno:',F(x,'turno','34mm'))+ln('Recebe Bolsa Família:',sn('epbf'),'Nº',F(x,'nis','flex:1'))+ln('A criança-estudante possui deficiência:',sn('edef'),'CID',F(x,'ecid','flex:1'))+'</div></div>'+
    '<div class="qa"><h3>AUTORIZAÇÃO PARA USO DE IMAGEM E ATENDIMENTO EMERGENCIAL DA CRIANÇA-ESTUDANTE</h3><div class="au">Autoriza o uso de imagem da criança-estudante quando esta estiver realizando as atividades na escola.<br>'+sn('aimg')+'<div class="ln as">Assinatura: <span class="f" style="flex:1"></span></div></div>'+
      '<div class="au">Em caso de acidente/emergência, autorizo a Unidade Educativa encaminhar a criança para receber o devido atendimento fora do estabelecimento de ensino.<br>'+sn('aeme')+'<div class="ln as">Assinatura: <span class="f" style="flex:1"></span></div></div></div>')+
  K.pg('portrait','ei2','<table class="mp"><tr class="z"><th colspan="7" class="tt">MAPEAMENTO DO ACOMPANHAMENTO ESCOLAR</th></tr><tr><th style="width:16mm">Ano Letivo</th><th style="width:22mm">Etapa</th><th style="width:20mm">Turno</th><th style="width:30mm">Turma</th><th style="width:28mm">Situação final</th><th>Ass. Responsável pela criança-estudante</th><th style="width:24mm">Data da matrícula</th></tr>'+
      L.map(function(r,i){return '<tr>'+r.map(function(c){return '<td>'+esc(String(c==null?'':c))+'</td>'}).join('')+'<td></td><td>'+F(x,'mdt'+(r[0]||'x'+i),'display:block;border:0;text-align:center')+'</td></tr>'}).join('')+'<tr><td colspan="7" class="or">Orientação para preencher: etapa (<b>creche ou pré-escola</b>) – Situação final: <b>desistente, transferido</b> ou em <b>Progressão.</b></td></tr></table>'+
    '<div class="qa" style="margin-top:9mm"><h3 class="v2">OUTRAS OBSERVAÇÕES</h3><div style="padding:1mm 2mm 3mm">'+B(x,'idobs',10,6.4)+'</div></div><p class="dt">Secretaria da Escola, Viseu-PA, '+F(x,'idt','34mm;text-align:center')+'</p>'+
    '<div class="a1">Assinatura do Responsável Legal da Criança</div><div class="a1">Assinatura do Responsável pelo preenchimento da ficha na Unidade Escolar</div>')};
K.DICA.id_ei='São duas páginas: imprima em frente e verso. Os quadradinhos se marcam com um clique. As autorizações de imagem e de emergência quem decide é a família: marque só com ela presente ou deixe em branco para assinar.';

/* ---------- parecer descritivo: folha A4 dobrada ao meio ---------- */
var EX=['Eu, o Outro e o Nós','Corpo, Gestos e Movimentos','Escuta, Fala, Pensamento e Imaginação','Espaço, Tempos, Quantidades, Relações e Transformações','Traços, Sons, Cores e Formas'];
A.eida=function(x){var n=String(x.a.nasc||'').split('-'),h=hojeISO().split('-');if(n.length!==3)return '';if(+h[0]!==+x.ano)h=[String(x.ano),'12','31'];var i=h[0]-n[0]-(h[1]+h[2]<n[1]+n[2]?1:0);return i>=0&&i<100?i+(i===1?' ano':' anos'):''};
A.efre=function(x){return K.pct(x.c.fg)};
M.pa_ei=function(x){var bim=function(i){return '<div class="bm"><h3>'+i+'º BIMESTRE</h3>'+B(x,'eb'+i,19,4.85)+'</div>'},s=function(t){return '<div class="ln">'+t+': <span class="f" style="flex:1"></span></div>'};
  return K.pg('landscape','ei3','<div class="mo tr1"><h4>TRANSIÇÃO: Síntese do que foi aprendido na Educação Infantil – BNCC (CBP III e PRÉ II)</h4>'+EX.map(function(t,i){return '<div class="cx3"><b>'+t+':</b>'+B(x,'et'+(i+1),6,4.2)+'</div>'}).join('')+'<div class="ss"><b><u>ASSINATURAS</u></b>'+s('Professor(a)')+s('Diretor(a)')+s('Coordenador(a) pedagógico(a)')+s('Responsável da criança')+'</div></div>'+
    '<div class="mo cpa"><img class="wm" src="'+DOC_BRASAO+'"><img src="'+DOC_BRASAO+'" style="height:16mm"><p><b>PREFEITURA MUNICIPAL DE VISEU<br>Secretaria Municipal de Educação<br>Departamento de Ensino da Educação Básica<br>Coordenação de Educação Infantil</b></p><h1>Parecer Descritivo do Desenvolvimento e Aprendizagem - Educação Infantil</h1><h2>GRUPO: '+F(x,'gru','min-width:26mm;border:.7mm solid;text-align:center')+'</h2>'+
      F(x,'escola','118mm;text-align:center;margin-top:9mm;font-weight:700')+'<b class="ce">Creche/Escola</b><div class="da">'+ln('Nome da Criança:',F(x,'nome','flex:1'))+ln('Data de Nascimento:',F(x,'nasc','32mm'),'Idade:',F(x,'eida','flex:1'))+ln('Ano Letivo:',F(x,'al','22mm'),'Turma:',F(x,'turma','flex:1'))+ln('Frequência Anual:',F(x,'efre','20mm;text-align:center'),'%')+'</div>'+
      '<p class="cit">“Brincar é muito mais que se divertir, é exercitar a imaginação, é crescer, é se desenvolver!”</p><p class="aut">Marianna Moreno.</p></div>')+
  K.pg('landscape','ei3','<div class="me">'+bim(1)+bim(2)+'</div><div class="me">'+bim(3)+bim(4)+'</div>')};
K.DICA.pa_ei='Imprima em FRENTE E VERSO (virar na borda curta) e dobre ao meio, com a capa para fora. Escreva o parecer de cada bimestre na segunda página. A síntese de TRANSIÇÃO é só para a Creche III (CBP III) e o Pré II.';

var st=document.createElement('style');st.textContent=
'.fd.ei1,.fd.ei2,.fd.ei3{color:#0f4a1c}.fd.ei1 .top,.fd.ei2 .top{text-align:center;line-height:1.2}.fd .z{background:#e2efda}'+
'.fd.ei1{padding:8mm 14mm 5mm 24mm;font-size:11.5pt}.fd.ei1 .fx1,.fd.ei1 .fx2{position:absolute;top:2mm;bottom:2mm;width:1.7mm;background:#00661a}.fd.ei1 .fx1{left:8mm}.fd.ei1 .fx2{left:11.4mm;background:#ffe600}.fd.ei1 .wm{top:86mm;left:54%;width:120mm;opacity:.13}.fd.ei1>*:not(.wm):not(.fx1):not(.fx2){position:relative;z-index:1}'+
'.fd.ei1 h2{text-align:center;font-size:13.5pt;text-decoration:underline;margin:6mm 0 4mm}.fd.ei1 .d1 th,.fd.ei1 .d1 td,.fd.ei1 .d2 tr:not(.vz) td{border:.25mm solid #000}.fd.ei1 .d1 th{width:44mm;text-align:left;padding:0 1.5mm;font-size:10.5pt}.fd.ei1 .d1 td{height:5.8mm;padding:0}.fd.ei1 .d1 .f{white-space:normal;overflow-wrap:anywhere;line-height:1.15}.fd.ei1 .d1 .z,.fd.ei1 .d2 .z{background:rgba(198,224,180,.55)}'+
'.fd.ei1 .d2{margin-top:5mm}.fd.ei1 .d2 td{padding:1.2mm 2mm;text-align:justify;line-height:1.35}.fd.ei1 .d2 .mq{width:8mm;text-align:center;vertical-align:middle;padding:0}.fd.ei1 .d2 .vz td{height:3.2mm;padding:0;border:0}.fd.ei1 .d2 .f{font-weight:700;line-height:1.15}.fd.ei1 .tr{letter-spacing:-.3mm}'+
'.fd.ei1 .obi{border:.25mm solid #000}.fd.ei1 .obi>b{display:block;text-align:center;font-size:12.5pt;border-bottom:.25mm solid #000;padding:.6mm}.fd.ei1 .dt,.fd.ei2 .dt{text-align:right;margin-top:6mm}.fd.ei1 .asf{margin-top:13mm;font-weight:700}.fd.ei1 .asf div{width:86mm}.fd.ei1 .rod{position:absolute!important;left:24mm;right:14mm;bottom:5mm;text-align:center;font-size:8pt;color:#000;line-height:1.2}'+
'.fd.ei2{padding:8mm 11mm}.fd.ei2 h2{text-align:center;font-size:13.5pt;margin:5mm 0 3mm}.fd.ei2 .et{text-align:center;margin-bottom:3mm}.fd.ei2 .bx{display:inline-flex;width:10mm;height:6.4mm;border:.35mm solid #00661a;align-items:center;justify-content:center;font:700 11pt Arial;vertical-align:middle;color:#000}'+
'.fd.ei2 .qd{display:flex;border:.8mm solid #6fae46;margin-bottom:4.5mm}.fd.ei2 .lt{width:11mm;background:#c6e0b4;border-right:.8mm solid #6fae46;display:flex;align-items:center;justify-content:center;flex:none}.fd.ei2 .lt span{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:700;font-size:12.5pt;white-space:nowrap}.fd.ei2 .cp{flex:1;min-width:0;padding:.6mm 2mm 1.8mm}.fd.ei2 .cp .ln{margin-top:1.35mm}'+
'.fd.ei2 .qa{border:.8mm solid #6fae46}.fd.ei2 .qa h3{background:#c6e0b4;text-align:center;font-size:11.5pt;padding:1mm;border-bottom:.8mm solid #6fae46}.fd.ei2 .qa .v2{background:#a8d08d}.fd.ei2 .au{padding:2mm 2.5mm 5mm;line-height:1.45}.fd.ei2 .au+.au{border-top:.8mm solid #6fae46}.fd.ei2 .au .as{margin-top:5mm;width:150mm}'+
'.fd.ei2 .mp{border:.8mm solid #6fae46;margin-top:6mm}.fd.ei2 .mp th,.fd.ei2 .mp td{border:.3mm solid #6fae46;text-align:center;font-size:9.5pt;height:7mm;padding:0 .8mm}.fd.ei2 .mp td{color:#000}.fd.ei2 .mp .tt{font-size:12.5pt;background:#c6e0b4}.fd.ei2 .mp .or{text-align:left;padding:2mm;font-size:10.5pt;color:#0f4a1c}.fd.ei2 .a1{width:132mm;margin:15mm auto 0;border-top:.3mm solid;text-align:center;font-weight:700}'+
'.fd.ei3{display:flex;gap:6mm;padding:6mm 7mm}.fd.ei3 .mo{flex:1;min-width:0;border:1.6mm solid #00661a;height:100%;position:relative;overflow:hidden}.fd.ei3 h4{font-size:8.6pt;border-bottom:.3mm solid #000;padding:.5mm 1.5mm;white-space:nowrap}.fd.ei3 .cx3{border-bottom:.3mm solid #000;padding:.3mm 1mm .8mm;font-size:10.5pt}.fd.ei3 .cx3 .b{font-size:9.5pt}.fd.ei3 .ss{text-align:center;padding:1mm 2mm;font-size:10.5pt;font-weight:700}.fd.ei3 .ss .ln{margin-top:1.1mm}'+
'.fd.ei3 .cpa{text-align:center;padding:4mm 3mm;display:flex;flex-direction:column;align-items:center}.fd.ei3 .cpa>*{position:relative;z-index:1}.fd.ei3 .cpa .wm{position:absolute;z-index:0;top:50mm;width:80mm;opacity:.15}.fd.ei3 .cpa p{line-height:1.25;margin-top:1mm}.fd.ei3 .cpa h1{font-size:16.5pt;line-height:1.2;margin-top:8mm}.fd.ei3 .cpa h2{font-size:14pt;margin-top:2mm}.fd.ei3 .cpa h2 .f{font-weight:700}.fd.ei3 .cpa>.f[data-k=escola]{font-size:12.5pt}.fd.ei3 .ce{font-size:13.5pt;margin-top:1mm}'+
'.fd.ei3 .da{width:100%;margin-top:7mm;font-size:13pt;font-weight:700}.fd.ei3 .da .ln{margin-top:2.6mm}.fd.ei3 .da .f{font-size:11.5pt}.fd.ei3 .da .f[data-k=nome]{font-size:10.5pt;white-space:normal;text-align:left;line-height:1.2}.fd.ei3 .cpa .cit{margin:auto 5mm 0 42mm;text-align:justify;font-size:13pt;width:auto}.fd.ei3 .cpa .aut{align-self:flex-end;font-weight:700;font-size:13pt;padding:0;margin:6mm 2mm 3mm;text-indent:0}'+
'.fd.ei3 .me{flex:1;min-width:0;border:.3mm solid #000;display:flex;flex-direction:column;height:100%}.fd.ei3 .bm{flex:1;min-height:0}.fd.ei3 .bm+.bm{border-top:.3mm solid #000}.fd.ei3 .bm h3{background:#c4d79b;text-align:center;font-size:11.5pt;border-bottom:.3mm solid #000;height:5.6mm;line-height:5.4mm}.fd.ei3 .bm .b{font-size:10.5pt}';
document.head.appendChild(st);
K.opcoes();
})();
