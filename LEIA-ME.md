# Monitoramento Escolar – SEMED Viseu (aplicativo)

Endereço: https://semedviseu-ai.github.io/monitoramento/

Este repositório guarda só o **programa** do Monitoramento: a tela, os cálculos e a impressão.
Os dados das escolas ficam na **central** (Apps Script e planilha do Google) e no aparelho de quem fez login. Nada de dados nem de senhas fica aqui.

## Instalar como aplicativo
- **Computador (Chrome ou Edge):** abra o endereço e clique em **📲 Instalar** (no alto, ou na tela de login). Também dá pelo ícone de instalar na barra de endereço. O sistema ganha um ícone na Área de Trabalho e abre na própria janela.
- **Android:** Chrome → **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone/iPad:** Safari → Compartilhar → **Adicionar à Tela de Início**.

A primeira entrada em cada aparelho precisa de internet. Depois disso, abre e funciona sem internet.

## Publicar uma versão nova
1. No `index.html`, mude `var VERSAO='2.26 (dez/2026)'` para o número novo.
2. No `sw.js`, mude `const VERSAO = 'monitoramento-v2.22'` para o **mesmo** número.
3. Suba os dois arquivos aqui.

Quem estiver com o sistema aberto ou abrir em seguida recebe a faixa **"Versão nova – Atualizar agora"**. Ninguém precisa baixar nem trocar arquivo.

A **versão mínima** publicada na central continua valendo: uma versão abaixo dela não sincroniza e mostra **"Atualização obrigatória"** com o botão de atualizar.

## Quem usava o arquivo HTML (versão 2.18 ou anterior)
O aplicativo guarda os dados num lugar diferente do arquivo antigo. Antes de trocar:
1. No **arquivo antigo**, sincronize até não haver nada pendente (☁ sem alterações).
2. Abra o aplicativo pelo endereço e entre com o mesmo usuário e senha, com internet. As escolas descem da central.

Se a escola estiver sem internet e com lançamentos pendentes: no arquivo antigo, gere o **backup** (aba Sincronizar) e importe no aplicativo.

## Versões
- 2.19: aplicativo instalável (PWA), funciona sem internet e atualiza sozinho pelo endereço; botão Instalar; a faixa de versão nova da central vira "Atualizar agora".
- 2.20: o seletor de ano mostra também um ano seguinte que já tenha turmas (ex.: as turmas de teste dos diários em 2027), em vez de voltar sempre para o ano em andamento.
- 2.21: aba **Matrícula** (escola e administrador): turmas do ano letivo seguinte, ficha de matrícula completa e impressão da ficha; vários usuários da mesma escola ao mesmo tempo (cada um registra o seu nome no aparelho); dados pessoais da ficha vão para a aba FICHAS da central, que técnicos e polos não recebem. Turma nova criada vendo outro ano fica nesse ano, e o nome de turma só não pode repetir dentro do mesmo ano.
- 2.22: aba Matrícula ganha **📥 Importar arquivo da Matrícula**: lê o Backup (.json) do HTML antigo "Matrícula Inicial & Estatística Inicial", pega só a escola certa, monta as turmas (inclusive multisseriadas) no ano escolhido e completa só o que estiver vazio no sistema; botão **Desfazer importação**. Corrigido: desfazer outras importações não apaga mais as fichas.


## Novidades da 2.23 — Ficha de Matrícula e Estatística Inicial no modelo oficial
- Na aba **Matrícula**, o botão **📊 Estatística Inicial** abre a estatística no mesmo modelo impresso hoje (logos, grade por idade e sexo, Novos/Repetentes/Desistentes, horários, alunos por turma, assinaturas). Pode ver turma por turma ou a soma da escola.
- A grade se preenche sozinha com as turmas e alunos do ano escolhido (idade na data de corte 31/03). **Novos e Repetentes** vêm do campo N/R da ficha. Desistentes, horários e localidade são digitados direto na folha.
- Os botões de imprimir fichas agora abrem a **Ficha de Matrícula oficial** (A4 paisagem, 20 alunos por folha), com professor(a) da turma.
- Para imprimir: botão **Imprimir / Salvar PDF** dentro da janela; na impressão, desmarque "Cabeçalhos e rodapés".
- O que for digitado na estatística fica salvo **neste aparelho** (vai junto no backup), ainda não vai para a central.
- Não muda nada no Apps Script.


## Novidades da 2.24 — Códigos dos diários das turmas (todas as etapas)
- Na aba **Matrícula**, o botão **🔑 Códigos dos diários** envia as turmas para a central e cria sozinho os códigos que faltam, de todas as etapas:
  Educação Infantil e Ciclo (1 por turma), 4º e 5º e EJA 1ª/2ª (Regente e Ed. Física), 6º ao 9º e EJA 3ª/4ª (1 por componente).
  Multisseriada de 1º ao 5º recebe os do Ciclo e os do 4º e 5º.
- Para cada código: **Copiar link**, **WhatsApp** (mensagem pronta) e **Trocar** (o código antigo para de funcionar; o que o professor lançou continua na turma).
- **Imprimir lista**: folha com turma, diário, componente, código e assinatura de quem recebeu.
- Turma renomeada na Matrícula: o nome acompanha nos diários ao abrir os códigos de novo.
- Precisa do arquivo **CodigosTurmas.gs** na central (pasta APPS SCRIPT deste pacote).


## Novidades da 2.25 — Importar Excel e Word na aba Matrícula
- O botão **📥 Importar (Matrícula, Excel ou Word)** agora aceita, além do backup (.json) do arquivo da Matrícula:
  - **planilha** (.xlsx, .xls, .csv) no padrão do arquivo da Matrícula: aba TURMA (ou a primeira aba), com a coluna NOME DO ESTUDANTE (ou NOME e SEXO) e as demais colunas que houver (escola, ano/etapa, turma, turno, nascimento, sexo, N/R, pai, mãe, CPF/certidão, naturalidade, UF, T.E., cor, def., endereço);
  - **lista ou ficha do Word** (.docx), com os mesmos padrões que o arquivo da Matrícula já lia: cabeçalho com ESCOLA, LOCALIDADE, SÉRIE/ANO ou GRUPO, TURMA, TURNO (1º = manhã, 2º = tarde, 3º = noite) e PROFESSOR(A); tabela com nome, nascimento, filiação (PAI:/MÃE:), CPF/certidão etc.
- Dá para escolher **vários arquivos de uma vez**. Planilha sem a coluna ESCOLA entra na escola aberta.
- Um arquivo de uma sala só (mesma turma e turno) com estudantes de anos diferentes vira **turma multisseriada**.
- Antes de gravar aparece o resumo (turmas e estudantes novos, avisos de nascimento ou sexo faltando). O que já estava no sistema não é apagado, só completa campos vazios, e dá para **desfazer**.


## Novidades da 2.26 — menos carga na central
- Com a aba Matrícula aberta, o app busca o que os colegas fizeram a cada **2 minutos** (antes, 45 s).
- Junto com a central v2.28, a sincronização sem nada para enviar fica quase instantânea e não consome a cota diária da conta.
