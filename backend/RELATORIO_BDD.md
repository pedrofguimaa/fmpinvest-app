# Relatorio BDD Detalhado - Jornada do Investidor no FMP Invest

## Base usada

Este BDD segue o roteiro da aula anexada: User Story no formato Como/Quero/Para, cenarios em Gherkin com Dado/Quando/Entao, uso de E para complementar passos, step definitions em JavaScript com Cucumber.js e validacao pelo ciclo Red-Green-Refactor.

## Objetivo do BDD

Documentar e testar a jornada principal de um usuario iniciante no FMP Invest, desde o preenchimento do perfil ate a simulacao de uma meta financeira e o uso do chatbot de suporte. A versao atual possui cenarios isolados de regra de negocio e um fluxo completo sem erros, cobrindo as principais funcionalidades em sequencia.

## User Story

Como investidor iniciante  
Quero preencher meu perfil, registrar ativos, avaliar minha carteira, receber recomendacoes e simular uma meta  
Para tomar decisoes financeiras com base em dados do meu proprio planejamento

## Arquivos BDD

Feature:

- `features/jornada_usuario_fmpinvest.feature`

Step definitions:

- `features/step_definitions/jornada_usuario_fmpinvest.steps.js`

## Estrutura detalhada da feature

O arquivo `.feature` usa tabelas Gherkin para tornar os dados visiveis no proprio criterio de aceite.

Dados de perfil usados no caminho feliz:

- nome: Ana;
- idade: 30;
- renda mensal: 6000;
- gasto mensal: 3000;
- aporte mensal: 600;
- reserva de emergencia: 12000;
- objetivo: Aposentadoria;
- prazo: 120 meses;
- conhecimento: intermediario;
- tolerancia a risco: media;
- horizonte: medio prazo;
- reserva: sim;
- preferencia de liquidez: media.

Ativos usados na carteira diversificada:

- Tesouro Selic;
- CDB Banco;
- PETR4;
- IVVB11;
- MXRF11;
- BTC.

## Cenarios implementados

1. Usuario conclui a jornada principal com dados completos e recebe diagnostico financeiro.
2. Usuario cadastra carteira diversificada e visualiza metricas completas.
3. Usuario recebe recomendacoes e simula uma meta apos analisar a carteira.
4. Usuario tenta analisar perfil sem informar nome obrigatorio.
5. Usuario tenta analisar perfil com aporte mensal negativo.
6. Usuario conservador monta carteira concentrada em cripto.
7. Usuario sem reserva avalia carteira com baixa liquidez.
8. Usuario executa fluxo completo sem erros usando todas as funcionalidades.
9. Usuario tenta simular meta com periodo invalido.

## Saidas esperadas validadas

Perfil:

- usuario identificado como Ana;
- perfil principal moderado;
- perfil detalhado moderado;
- score do investidor 23;
- taxa de investimento 10%;
- renda disponivel 3000;
- taxa de gastos 50%;
- reserva parcialmente adequada;
- 4 meses de gastos cobertos pela reserva.

Carteira:

- total investido 10500;
- 6 ativos cadastrados;
- 5 tipos de ativos;
- maior concentracao em Tesouro Selic;
- concentracao maxima 28.57%;
- diversificacao boa;
- risco baixo;
- 47.62% em renda fixa;
- 52.38% em renda variavel;
- 80.95% em liquidez diaria;
- score da carteira 100.

Recomendacoes e simulacao:

- recomendacao de carteira bem estruturada;
- valor final projetado 7468.08;
- total aportado 7000;
- rendimento estimado 468.08;
- diferenca para meta -531.92;
- meta nao atingida.

Fluxo completo sem erros:

- perfil valido analisado;
- carteira inicial cadastrada e persistida;
- ativo PETR4 editado para 2200;
- ativo BTC removido;
- carteira final com 5 ativos persistidos;
- total investido final de 10200;
- metricas calculadas e dados disponiveis para graficos;
- recomendacoes automaticas retornadas;
- simulacao viavel com meta atingida;
- chatbot acionado com contexto de perfil, metricas e ativos.

Cenarios de erro:

- perfil sem nome retorna "Nome do usuario e obrigatorio.";
- aporte mensal negativo retorna "Aporte mensal nao pode ser negativo.";
- carteira concentrada em cripto gera score abaixo de 50;
- carteira concentrada recomenda mais ativos, outras classes e reducao de concentracao;
- carteira com baixa liquidez recomenda aumento de ativos liquidos;
- simulacao com periodo zero retorna "Quantidade de meses deve ser maior que zero.".

## Cobertura comportamental

O BDD valida os seguintes servicos reais:

- `analyzeProfile`;
- `calculatePortfolioMetrics`;
- `generateRecommendations`;
- `simulateCompoundInterest`.
- `askChatbot`;
- `listarAtivos`;
- `salvarAtivo`;
- `atualizarAtivoPorId`;
- `removerAtivoPorId`;
- `substituirAtivos`.

Os steps executam a regra de negocio do backend e comparam os resultados com os criterios de aceite escritos no Gherkin. No chatbot, o `fetch` externo da OpenAI e simulado para evitar dependencia de internet ou consumo de chave real, mas o servico `askChatbot` e chamado de verdade e o payload enviado para a IA e validado.

## Red-Green-Refactor

Red: a primeira versao do BDD estava funcional, mas simples demais para demonstrar a jornada completa pedida. A melhoria necessaria estava no criterio de aceite: mais passos, mais dados e mais validacoes observaveis.

Green: o BDD foi expandido para 9 cenarios e 56 steps, com tabelas de dados, validacoes numericas e um fluxo feliz completo usando todas as funcionalidades principais. A execucao final passou integralmente.

Refactor: os steps foram reorganizados com funcoes auxiliares para montar perfil valido, carteira diversificada, conversao de dados de tabela, limpeza do contexto entre cenarios e restauracao automatica do arquivo de carteira apos o fluxo com persistencia.

## Como executar

```bash
cd backend
npm run test:bdd
```

## Resultado final validado

Comando executado: `npm run test:bdd`

Resultado:

- 9 scenarios (9 passed)
- 56 steps (56 passed)
- Tempo informado pelo Cucumber: 0m00.130s

Observacao tecnica: o Cucumber exibiu aviso de que a versao Node.js v24.14.1 ainda nao foi testada oficialmente com esta versao do Cucumber. Apesar do aviso, a execucao foi concluida com sucesso.

## Criterios de aceite

- O arquivo `.feature` esta em linguagem natural e em portugues.
- A User Story segue o formato Como/Quero/Para.
- O BDD cobre uma jornada completa do usuario.
- Os dados do usuario e da carteira estao declarados no Gherkin.
- Ha caminho feliz completo, validacoes financeiras e cenarios de erro.
- Os steps executam codigo real do projeto.
- O chatbot e validado com mock controlado da chamada externa.
- As saidas esperadas possuem valores concretos quando a regra de negocio permite.
