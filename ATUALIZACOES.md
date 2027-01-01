# Atualizações (o mais novo no alto)

Toda conversa anota aqui ao terminar. Regras em `CLAUDE.md`.

## 01/01/2027 · 2.98 · Migração das planilhas de 2026 com o sistema já em 2027
- **Escolas e acessos › Migrar planilhas de 2026:** com o ano em 2027, as turmas lidas entravam como turmas de 2027. Agora entram sempre como 2026.
- **"Substituir"** com o ano em 2027 apagaria também as turmas e os lançamentos de 2027 da escola. Agora a opção é recusada, com aviso.
- **Diários (4º/5º 1.14.2, 6º ao 9º 1.11.2, EJA 1.8.2 e 1.7.2):** nome comprido não sai mais cortado na folha da recuperação.
- **Central:** `Conferir2026.gs` (arquivo novo, opcional) lista estudantes sem número ou com nome repetido nas planilhas de 2026, que a leitura deixa de fora ou junta num só.

## 01/01/2027 · 2.97 · Ícone novo
- Ícone novo da série "Ícones dos sistemas da SEMED", pedido do Robson. **Não desfazer.**
- O `manifest` usa `?v=2` no endereço do ícone para o celular e o computador perceberem a troca. Se trocar o ícone de novo, suba esse número.
- `icon-maskable-512` é o desenho com margem, para o Android recortar; `icon-180` é o do iPhone, sem transparência. Nada mais mudou.

## 01/01/2027 · 2.96 · Importações que falhavam e nomes cortados na impressão
- **Turmas › Importar:** lista em aba com o nome padrão do Excel ("Planilha1", "Sheet1") e todo arquivo CSV davam "Nenhum estudante encontrado". Agora entram, se tiverem a coluna NOME e o arquivo não tiver aba de turma.
- **CSV salvo pelo Excel do Windows** (windows-1252): acentos viravam "�" na Matrícula. `csvTexto` lê os dois formatos.
- **CPF com zero na frente:** o Excel corta o zero; `cpfZero` completa só quando os dígitos verificadores batem.
- **Impressão:** nome, filiação ou endereço comprido saía cortado. `ajustaFolha` diminui a letra só desse campo; a declaração da Educação Infantil quebra a linha.
- **Central (`Codigo.gs`, `Censo.gs`, `Rede.gs`):** estudantes em "A definir" e "Saída / concluintes" não contam mais nos painéis do Looker, no Censo, nos limites de turma, na baixa frequência da rede nem na base do Alfabetiza, como já era na tela da escola.

## 01/01/2027 · 2.95 · Diagnósticos sem apagar o que o outro lançou, e Censo igual na escola e na rede
- **Diagnóstico do 4º e 5º (1.1.0) e do Ciclo (1.7.0, outro repositório):** dois aparelhos no mesmo estudante (um Português, outro Matemática) são juntados resposta por resposta. Cada envio leva `b` (a resposta como veio da central; no Ciclo também `bq`). Na mesma resposta, fica a mais recente. **Não desfazer.** Só fica completo com `Diagnostico45.gs` e `DiagnosticoCiclo.gs` novos.
- **4º e 5º:** a média da turma em cada componente conta só quem foi avaliado nele. Antes, com Português lançado e Matemática não, a tela mostrava Matemática 0%. Transferidos, desistentes e falecidos saem também do painel.
- **Educação Especial na rede:** "Outro transtorno" (TDAH, dislexia, TOD) sozinho não conta no Censo nem no limite de estudantes com laudo, como já era na tela da escola (`eeNoCenso`; central `Censo.gs`, `eePublicoCenso_`).

## 01/01/2027 01:40 · 2.94 · Ninguém apaga o lançamento de ninguém, e média sem arredondar
- **Duas pessoas no mesmo estudante** (ou a escola e um diário): o sistema junta campo por campo (`juntaCampos`, `juntaRegistro`, `BASE`, `S.sync.base`). No mesmo campo, fica o mais recente, com aviso. Cada envio leva `bu`, a versão em que o aparelho trabalhou. **Não desfazer.** Só fica completo com a central 2.55 (Codigo.gs, Seguranca.gs e a ação "fichas"); com a central antiga continua funcionando como antes.
- **Nota digitada durante o envio** não se perde mais: só é marcado como enviado o que saiu (`foi`). **Não desfazer.**
- **Decisão do Robson (31/12):** nota e média não são arredondadas em lugar nenhum. 5,0 ou mais não reprova; 4,95 continua 4,95 e reprova. Use `f3`/`r3` para nota e média; `f1`/`r1` só para porcentagem e média de grupo. Vale também nos diários 4º/5º 1.14.0, 6º ao 9º 1.11.0, EJA 1ª/2ª 1.8.0 e EJA 3ª/4ª 1.7.0. **Não desfazer.**
- Média exata 5,0 não reprova mais por causa da conta do computador (4,999999999999999).
- Semestre com nota zero conta como zero, de 2027 em diante (`zeroVale`). Antes era ignorado e o estudante saía aprovado.

## 31/12/2026 21:20 · 2.93 · Modo treinamento para os encontros com os gestores
- Arquivo novo `treino.js`: o endereço `/monitoramento/?treino` (QR do último slide da apresentação) abre uma escola de exemplo em cada aparelho, sem senha, com nomes inventados e três tarefas guiadas.
- **Nada vai para a central** nesse modo (`chamar` e `podeChamar` ficam bloqueados). **Não desfazer.** A entrada normal não mudou.
- O Apps Script não mudou.

## 31/12/2026 21:00 · 2.92 · Manual com Calendário e Horários
- Só texto: o Manual ganhou as partes **Calendário escolar** e **Horários das turmas**. A apresentação aos gestores também recebeu um slide de cada.

## 31/12/2026 20:50 · 2.91 · Grade de horários
- Arquivo novo `horarios.js`: aba **Horários**, só para a escola e o administrador. A escola toca no componente e depois nos quadrinhos; define o próprio horário das aulas (por turno ou por turma); imprime por turma, por professor ou da escola toda.
- O professor vem do que já está na turma (`professores.js`). Trocar na grade NÃO muda os diários nem os códigos.
- Choque de professor é comparado pela hora do relógio. Só avisa, não impede. **Combinado com o Robson:** sem geração automática da grade.
- Fica nos registros da escola (`edoc_horc_<escola>_<ano>` e `edoc_hor_<turma>`), pela ação "fichas". O Apps Script não mudou.
- Corrigido: a tela Início podia se redesenhar sem escola aberta, quando o Censo saía de uma escola.

## 31/12/2026 20:15 · 2.90 · Lista para arquivo retirada
- **Decisão do Robson (31/12):** a Lista para arquivo (2.89) saiu do sistema. O `arquivo.js` foi removido. **Não recolocar** sem ele pedir. Registros `edoc_brasao_…` e `edoc_arq_…`, se alguma escola chegou a criar, não são usados.
- O calendário impresso com uma cor por mês continua.
- Apps Script do calendário (2.53) reimplantado em 31/12 à noite, conforme o Robson.

## 31/12/2026 19:50 · 2.89 · Lista para arquivo e calendário impresso com uma cor por mês
- Arquivo novo `arquivo.js`: Documentos → **Lista para arquivo**. Relação do ano (todos, só os que saíram ou só os que têm caixa) com nascimento, situação final, caixa e pasta, numeração automática e etiqueta das caixas.
- **Decisão do Robson (31/12):** o brasão da escola sai SÓ nesta lista e nas etiquetas, ao lado do de Viseu e na mesma altura. Os outros documentos continuam só com o de Viseu. **Não desfazer.**
- Tudo fica nos registros da escola (`edoc_brasao_<escola>` e `edoc_arq_<turma>`), pela ação "fichas". O Apps Script não mudou.
- **Calendário impresso**, a pedido do Robson: cada mês com a sua cor e **sempre uma folha só**. Com muitas datas, a letra delas diminui até caber (`cabe()`).
- Documentos no celular: a tela passava da largura; corrigido.
- **Apps Script do calendário (2.53) continua PENDENTE**: `Calendario.gs`, `Codigo.gs`, `DiarioEI.gs`, `Diario69.gs`.

## 31/12/2026 17:25 · 2.88 · Calendário escolar da rede, com as datas próprias da escola
- Arquivo novo `calendario.js`: aba **Calendário** para todos os perfis. O administrador altera em rascunho (guardado só no aparelho dele) e toca em **Publicar para a rede**; os outros só consultam e imprimem (A4, com segunda folha se um mês tiver datas demais).
- **Decisão do Robson (31/12):** a escola pode acrescentar datas, só para o planejamento dela. Ficam no registro da escola (`edoc_cal_…`) e NÃO mudam a rede, os diários nem a contagem oficial. **Não desfazer.**
- As datas ficam na aba `DIARIO_CALENDARIO` da central, a mesma que os diários já liam. Ordem que vale: sábado letivo da rede, depois dia sem aula, feriado e fim de semana. Os feriados do `calendario.js` são os mesmos dos diários: se mudar um, mudar todos.
- **Seis diários** (EI 1.17.0, Ciclo 1.17.0, 4º/5º 1.13.0, 6º ao 9º 1.10.0, EJA 1.7.0, EJA 3ª/4ª 1.6.0): aceitam o sábado letivo publicado pela SEMED (`letivosRede`).
- **Apps Script (PENDENTE):** `Calendario.gs` (novo), `Codigo.gs` 2.53, `DiarioEI.gs` e `Diario69.gs`. O site funciona com a central antiga; a aba avisa que falta atualizar.
- **ATENÇÃO:** as datas de 2027 na central são de exemplo até a SEMED publicar as definitivas.

## 31/12/2026 14:07 · 2.87 · Rede fraca: reconecta sozinho e o Guardar escolas não desiste
- Relato do Robson no celular: "entrou sem internet" com a internet ligada, e o Guardar escolas parou em 40 de 133. Os pedidos chegavam à central, mas a resposta se perdia no caminho.
- **Entrar:** tenta até 3 vezes antes do modo sem internet. Nesse modo, o arquivo novo `reconecta.js` tenta sozinho até conectar. A senha fica só na memória da página, nunca gravada (**não mudar**). Depois de recarregar, tocar no aviso pede só a senha.
- **Guardar escolas:** se a resposta se perde, pede de novo em pacotes menores (até 3 escolas). Se a conexão cair de vez, mostra "Continuar (40 de 133)" e segue sozinho de onde parou, com a tela aberta.
- Não precisa mexer no Apps Script.

## 31/12/2026 00:26 · 2.86 · Setor de Censo consulta a escola e só altera com o código dela
- Arquivo novo `censoescola.js`. No Censo da rede, clicar no nome da escola abre **Prestação de contas**: matrícula inicial e final (por turma e nominal), estatística inicial e final e mapas de resultado, mais Lançamentos e Resultados, tudo só consulta.
- **Decisão do Robson (31/12):** o Censo só altera com a anuência da escola. O acesso principal da escola gera um código de 6 números (menu do nome ou Matrícula → **Liberar para o Censo**), que vale até 23:59 do dia. Cada alteração fica com o nome da pessoa e "Setor de Censo". **Não desfazer:** sem código, a central não grava nada do perfil `censo`; a equipe da secretaria não gera código.
- Ao terminar, a cópia da escola sai do computador do Censo.
- Não foi feita lista de "casos a resolver": o Robson não quis.
- **Apps Script:** `Codigo.gs` 2.52 e o arquivo novo `Liberacao.gs`, implantados em 31/12, conforme o Robson.

## 30/12/2026 23:50 · 2.85 · Painel da Rede: todo quadro abre embaixo das abas
- Busca ativa e Contatos abriam em cima dos números, porque os quadros eram criados antes da barra de abas. `prepara()`, em `painel.js`, põe todos embaixo dela. **Não desfazer.**
- Quadro que ainda tem seta (Contatos) já vem aberto ao clicar na aba. O Apps Script não mudou.
- Registro: `DiagnosticoCiclo.gs` e `Diagnostico45.gs` (contagem leve) implantados em 30/12 à noite, conforme o Robson; `Codigo.gs` 2.50 e `Contatos.gs` 2.51 conferidos na planilha.

## 30/12/2026 23:40 · Diagnóstico do Ciclo 1.6.2 · abre mais rápido (este site não mudou)
- A contagem de estudantes lia a ficha inteira (coluna json) da rede toda. Agora `diagContagem_`, em `DiagnosticoCiclo.gs`, lê só as colunas necessárias, e o `Diagnostico45.gs` usa a mesma. **Não desfazer.**
- O resultado fica guardado em pedaços (`diagCache_`) por até 30 minutos, ou enquanto nada for gravado na central.
- Entrada e números vêm num pedido só (`comPainel`); a entrada guardada dispensa o primeiro pedido.
- **Apps Script (PENDENTE):** `DiagnosticoCiclo.gs` e `Diagnostico45.gs`, colados juntos. O aplicativo funciona com a central antiga e com a nova.

## 30/12/2026 · 2.84 · professores por componente e envio dos códigos pela escola
- Arquivo novo `professores.js`. **Decisão do Robson:** quem manda os códigos dos diários é a escola, pelo WhatsApp dela, uma mensagem por professor com todos os links dele. Em Matrícula → Códigos dos diários → **Enviar aos professores**.
- Guardado na própria turma, sem mudar a central: `t.prof`/`t.tel` = professor da turma ou regente; `t.pr = {vaga:{n,t}}` = Ed. Física e componentes; `t.env = {código:data}` = mensagem aberta. **Não desfazer:** `t.pr` só de 2027 em diante (a leitura da noite refaz as turmas de 2026).
- Se o diário já enviado muda de professor, o sistema oferece trocar o código, para o antigo parar de funcionar.
- O Apps Script não mudou.

## 30/12/2026 23:20 · 2.83 · direção ou responsável escolar
- **Regra (Robson, 30/12):** nem toda escola tem vice-direção, e algumas são dirigidas por **responsável escolar**. O campo principal de Direção e coordenação vale para os dois; o vice é opcional e nunca vira pendência. **Não desfazer.**
- Só mudaram os nomes na tela, no Excel e na impressão. O Apps Script não mudou (`Contatos.gs` 2.51).

## 30/12/2026 23:10 · Registro: Apps Script implantado
- `Codigo.gs` 2.50, `Diario69.gs` e `Contatos.gs` 2.51 implantados em 30/12 à noite, conforme o Robson. Os avisos de PENDENTE da 2.79, 2.81 e 2.82, abaixo, estão resolvidos. O `Codigo.gs` colado foi conferido; o `Contatos.gs` ainda não. O site não mudou (2.82).

## 30/12/2026 · 2.82 · contatos do encontro
- Arquivo novo `contatos.js`. Painel da Rede → Contatos das escolas → **Importar do encontro**: lê o arquivo do sistema de Formações (sem CPF), acha a escola pelo nome, mostra o que muda e grava depois da confirmação. Coordenação e secretaria são somadas pelo nome; direção e vice são trocadas.
- Direção e coordenação ganhou e-mail, vice-direção e secretaria (coluna `outros` da aba ESCOLAS_DADOS).
- **Apps Script (PENDENTE):** `Contatos.gs` 2.51. Sem ele, os campos novos ficam escondidos e a importação avisa. **Não desfazer:** nada de CPF nesta importação.

## 30/12/2026 · 2.81 (inclui a 2.80) · ensino modular e quem entra no meio do ano
- Arquivo novo `modulo.js`: em **Editar turma** (6º ao 9º, de 2027 em diante) a escola cadastra os períodos do módulo, com datas, professor e um ou vários componentes. Fica na turma: `t.md=1` e `t.mod=[{i,f,p,c:[componentes]}]`.
- **Não desfazer:** na turma do módulo o resultado final só sai com aulas e nota do 4º bimestre de TODOS os componentes previstos (`modFalta`, em `fechado`). Antes, o primeiro módulo lançado já deixava o estudante APROVADO. 2026 não muda.
- Só cobra lançamento de período terminado; a turma do módulo não mede o bimestre em andamento da escola (`semMod`, em `visual.js`).
- O aviso de entrada não abre mais por cima de outra janela.
- **Regra (Robson, 30/12):** quem chega no meio do ano traz a ficha individual com as notas anteriores; sem nota, a escola aplica avaliação para recompor. Por isso todo estudante termina com 4 bimestres: de 2027 em diante o resultado espera (`notaAntFalta`, em `fechado`), o Início lista quem falta (`FECHA.semNota`) e o mapa mostra FALTA NOTA em vez de reprovar com zero. Em 2026 o resultado do sistema não muda; no mapa, FALTA NOTA só entra no lugar de reprovação.
- **6º ao 9º, de 2027 em diante (Robson, 30/12):** o resultado espera os 11 componentes (`fin27`), e não só o primeiro que lançar o 4º bimestre. O que a turma não teve no ano é marcado em Editar turma (`t.nc`).
- **Apps Script:** `Codigo.gs` 2.48 e `Diario69.gs` (`modPeriodo69_`, `calMod69_`: reparte o período do módulo em 4 e manda essas datas ao diário do componente; o diário não muda) implantados em 30/12, conforme o Robson. **PENDENTE:** `Codigo.gs` 2.50, com `notaAntFalta` e `fin27`.

## 30/12/2026 · 2.79 · turma com mais de um ano sem o ano do estudante
- **6º ao 9º não tem multisseriada (Robson, 30/12):** turma com mais de um ano é do **ensino modular**: o professor aplica os 4 bimestres corridos e cada estudante segue no próprio ano. `modular(t)`: o aviso diz "Turma do módulo" e o limite 15–25 das multisseriadas não se aplica.
- 6º ao 9º do módulo sem o ano marcado voltou a usar as contas do 6º ao 9º (`ehFinais` olha os anos da turma). Antes ficava sem frequência e com os componentes trocados.
- **Apps Script (PENDENTE):** `Codigo.gs` 2.47: `etapaPelaTurma_` descobre a etapa pelo nome da turma (e, na turma que mistura Ciclo e 4º/5º, por ter nota ou nível de escrita); a leitura da noite guarda o ano que a escola marcou (`anosJa` em `montar`). **Não desfazer:** as planilhas de 2026 do 4º/5º, 6º ao 9º e EJA não têm coluna de ano.

## 30/12/2026 00:20 · 2.78 · filtro por etapa conta só a etapa
- No Painel da Rede, o filtro de etapa somava a escola inteira (Educação Infantil + Ciclo + ... passava de 33 mil). Agora `rdDaEtapa` usa só os números da etapa, e as etapas somadas dão o total da rede. **Não desfazer.**
- Opção nova no filtro: "Sem ano informado" (estudantes de turma multisseriada sem o ano na planilha).
- **Apps Script (implantado por Robson em 30/12, conferido na planilha):** `Codigo.gs` com `VERSAO_CENTRAL` 2.46 (`grupoEtapa_` e `e.pe` em `painelCalcula_`). Sem ele, turmas, frequência e transferidos por etapa aparecem com traço.
- Diários (EI e Ciclo 1.16.0, 4º/5º 1.12.0, 6º ao 9º 1.9.0, EJA 1.6.0 e 1.5.0, Diagnóstico 1.6.1): nome Escola em Dia e frequência do mês sem rolar para o lado no celular.

## 29/12/2026 23:51 · 2.77 · nome novo: Escola em Dia
- O Monitoramento Escolar passa a se chamar **Escola em Dia**, com a linha "Gestão Escolar da SEMED Viseu": cabeçalho, entrada, título, aplicativo instalado, manual, relatórios e rodapé das declarações.
- **Não mudar:** o endereço (`/monitoramento/`), o nome do repositório, as chaves `semed_*` guardadas no aparelho, o formato `monit45-backup` e a origem "Monitoramento 2026" (são as planilhas). Trocar qualquer um faz a escola perder acesso ou dados.
- **Falta (nome antigo ainda aparece):** diários, página com a lista dos sistemas e menu da planilha central.
- O Apps Script não mudou.

## 29/12/2026 23:42 · 2.76 · visual novo (padrão único)
- **Padrão das telas em `visual.css`** (cores, botões, quadros, tabelas, indicadores), carregado só para tela (`media="screen"`): nenhum documento impresso muda. Vermelho = problema; amarelo = falta fazer.
- **Início:** lista única "Resolver primeiro" (`visual.js`, função `pendencias`), situação da escola, andamento por turma e dois gráficos leves em SVG. O aviso de entrada usa a mesma lista.
- **Painel da Rede:** escolas, turmas e estudantes na primeira linha (`#rd-tot`); cada assunto virou uma aba (`painel.js`); quadro novo dentro de `#p-rede` vira aba sozinho. A tabela de escolas abre por "mais em risco"; "mostrar todas as colunas" traz as outras.
- **Lançamentos:** barra de quanto falta, turma anterior e próxima, situação por extenso.
- **Não desfazer:** cálculos, regras e sincronização não mudaram. Cor ou botão novo: usar as classes de `visual.css`, sem cor solta. Contagens para o Início: `FALTAS.semContato`, `TRANSF.conta`.
- O Apps Script não mudou. A parte da 2.75 foi instalada e implantada por Robson em 29/12 à noite.

## 29/12/2026 15:42 · 2.75 · revisão geral para a rede inteira usar
- **Relógio errado não perde mais lançamento:** a central manda a hora (`agora`), e o sistema e os diários se acertam por ela (`acertaRelogio`, `Relogio`; diferença guardada em `semed_relogio`). `toca`, `tocaF` e as exclusões usam `depoisDe` (data sempre maior que a anterior).
- **Menos peso na central:** digitando sem parar, vai no máximo um envio por minuto na Matrícula e um a cada 2 minutos nas outras abas (`SY.foi`); ao sair da tela, vai na hora. **Não desfazer:** com a rede inteira, o ritmo antigo travava a central.
- **Diários** (EI e Ciclo 1.15.0, 4º/5º 1.11.0, 6º ao 9º 1.8.0, EJA 1ª/2ª 1.5.0, EJA 3ª/4ª 1.4.0): gravação enxuta no aparelho (`DB.fechar`/`DB.abrir`, cerca de um quarto do tamanho), duas janelas abertas se juntam (`DB.juntar`), nova tentativa sozinha e avisos claros. `sw.js` baixa a versão nova direto do site (`cache: 'reload'`). Diagnóstico do Ciclo 1.6.0.
- **Apps Script (instalado e implantado por Robson em 29/12, 22:47):** FilaDiarios, DiarioEI, DiarioCiclo, Diario45, Diario69, DiarioEJA, Seguranca, EscolaDiario, Desempenho e 3 trocas no Codigo.gs. Conferir com `conferirRevisao`. Os sites funcionam com a central antiga e com a nova.
- **Não desfazer no Apps Script:** trava só com `getScriptLock` (a do documento não existe no app da Web); prazo da trava dentro do valor do cache; arquivo da turma aberto pelo ID guardado em `copia_drive`; turma com erro continua na fila.

## 29/12/2026 11:26 · 2.74 · listas de sugestão no celular
- As listas de sugestão (nome da escola, função, local, polo) não apareciam em alguns celulares. Agora, em tela de toque, quem mostra a lista é o próprio sistema; no computador continua a do navegador.
- Arquivo novo `lista.js`, igual ao das pastas do repositório do portal. **Não desfazer.** O Apps Script não mudou.

## 29/12/2026 09:40 · 2.73 · escolas repetidas na relação da rede
- Em "Matrícula e Censo da rede", login desativado e sem nenhum estudante no ano não aparece mais (`mrDesativada` em `index.html`). Eram os 10 logins desativados na unificação de 10/12/2026. Vale para a tela, a impressão, o Excel e a contagem de escolas.
- **Não desfazer:** escola desativada que ainda tenha estudantes no ano continua aparecendo, para o total bater; escola ativa sem estudantes também continua.
- INEP: Maria Nunes é a Olho d'Água (15097820, polo Vila Cardoso); Divina Providência de Curupaiti é 15097684; Antônio Rodrigues de Sousa é anexo da Iracema Lima (Outeiro), sem INEP.
- O Apps Script não mudou.

## 28/12/2026 20:23 · 2.72 · documentos da Educação Infantil
- Arquivo novo `docei.js`: declaração da situação escolar, ficha de identificação da criança e parecer descritivo, nos modelos da Coordenação de Educação Infantil. Só aparecem para a escola que tem turma de Educação Infantil (tipo `ei` em `documentos.js`).
- **Não desfazer:** na declaração, os quadros que não valem saem com traço; as autorizações de imagem e de emergência não vêm marcadas (quem decide é a família).
- "Grupo" usa os nomes da rede (CBP I a III, CP IV e V); a coordenação ainda pode pedir para trocar.
- O Apps Script não mudou.

## 28/12/2026 19:53 · 2.71 · proteção contra clique repetido
- Arquivo novo `clique.js` (carregado logo depois de `logos.js`): embrulha `chamar`. Pedido igual ainda em andamento não vai de novo à central; o botão que pediu fica travado (`data-ocup`) até a resposta; clique duplo rápido (menos de 0,4 s) vale por um.
- **Não desfazer:** `clique.js` precisa vir antes dos outros arquivos. Botão que deva aceitar cliques seguidos (avançar, somar) leva `data-rep`. Botão de parar um pedido precisa ter "Parar", "Cancelar" ou "Fechar" no texto.
- O Apps Script não mudou.

## 28/12/2026 17:19 · 2.70 · Busca ativa não carregava para o técnico
- A lista de transferidos e desistentes do Painel da Rede agora é montada com as escolas guardadas no computador (seção 6 de `relatorios.js`). Conferida com os dados de 2026: os mesmos 598 registros que a central devolve.
- A central (ação `movimentacao`) só é chamada se nenhuma escola estiver guardada ou se a pessoa pedir; nesse caso aparece a contagem de segundos e o botão fica travado, para não repetir o pedido.
- **Não desfazer:** `relatorios.js` troca o clique de `#mv-go` e `#mv-ano`; o `mvConsultar` do `index.html` ficou só de reserva.
- O Apps Script não mudou.

## 28/12/2026 17:00 · 2.69 (inclui o que entrou na 2.66, 2.67 e 2.68)
- **2.69:** a Declaração de matrícula e frequência não cita mais o Programa Bolsa Família no texto ("para os devidos fins"), para servir a outras finalidades. Na lista de documentos o nome continua com "(Bolsa Família)", para a escola achar.
- **2.68:** junção das declarações novas com o resumo do município e a tabela única de "Matrícula e Censo da rede".
- **2.67:** declarações seguem a data de emissão ("está matriculado e frequentando as aulas até a presente data" / "esteve matriculado"), com a caixa "Está frequentando as aulas"; a lista de Documentos mostra só as etapas que a escola tem no ano aberto (`etapasEsc` em `documentos.js`).
- **2.66:** topo igual ao do Controle de Veículo e do Setor de Arquivo.
- **Não desfazer:** topo novo, lista por etapa, texto conforme a data, `mrResumoTab` e a opção "todas as escolas numa tabela só".
- O Apps Script não mudou.

## 28/12/2026 16:45 · dados da central (programa continua na 2.68)
- Escola **Prof. Manoel Eduardo da Silva França** (`manoel.eduardo.silva`): polo corrigido de LIMONDEUA para **MARATAÚNA**, confirmado pelo Robson. Abas da planilha central: ACESSOS, TURMAS, ALUNOS, LS_MOVIMENTACAO e LS_FREQUENCIA.
- **Não desfazer.** Se alguma rotina voltar a gravar LIMONDEUA nessa escola, a origem é a planilha de 2026; corrija lá.
- Nenhum arquivo do programa mudou.
