# FMP Invest

MVP academico para controle de perfil financeiro e carteira de investimentos de iniciantes.

O projeto combina uma SPA em HTML, CSS e JavaScript puro com backend Node.js/Express. A aplicacao permite analisar perfil financeiro, cadastrar ativos, calcular metricas da carteira, gerar recomendacoes, simular metas com juros compostos e usar um chatbot de suporte integrado a API da OpenAI.

## Integrantes

| Nome | RA | Curso | GitHub |
| --- | --- | --- | --- |
| Felipe de Menezes Sternadt dos Santos | 10723113315 | Sistemas de Informacao | <https://github.com/Felipe-sternadt> |
| Matheus Subtil de Oliveira | 10723112274 | Sistemas de Informacao | <https://github.com/MSdOliveira> |
| Guilherme Van der Laan Dilli Rosa | 1072316305 | Sistemas de Informacao | <https://github.com/Guivander> |
| Pedro Ferreira Guimaraes | 10723111619 | Sistemas de Informacao | <https://github.com/pedrofguimaa> |

## Funcionalidades atuais

- Analise de perfil do investidor com dados financeiros e comportamentais.
- Cadastro detalhado de ativos com persistencia local em arquivo JSON.
- Carteira com listagem, edicao, remocao e atualizacao imediata.
- Metricas automaticas de diversificacao, concentracao, risco, liquidez e score de 0 a 100.
- Graficos de alocacao, renda fixa versus renda variavel, concentracao, risco, liquidez e aportes.
- Recomendacoes automaticas baseadas no perfil e na composicao da carteira.
- Simulador de juros compostos com valor inicial, aporte mensal, taxa, prazo e meta financeira.
- Chatbot de suporte com API da OpenAI, contexto da carteira/perfil, avatares de usuario/bot e animacao de digitacao.
- Testes unitarios com Jest e testes BDD com Cucumber.js.

## Tecnologias

- Frontend: HTML, CSS e JavaScript puro.
- Backend: Node.js e Express.
- Persistencia: arquivo JSON local em `backend/data/portfolio.json`.
- IA: API da OpenAI para o chatbot de suporte.
- Testes unitarios: Jest.
- BDD: Cucumber.js com Gherkin em portugues.

## Como rodar

Instale as dependencias e inicie o backend:

```bash
cd backend
npm install
npm start
```

Depois acesse:

```text
http://localhost:3000
```

## Configuracao da API OpenAI

O chatbot usa a chave da OpenAI pelo backend, para evitar expor a chave no JavaScript do navegador.

Crie o arquivo `backend/.env`:

```env
OPENAI_API_KEY=sua_chave_aqui
OPENAI_MODEL=gpt-4o-mini
```

Depois de criar ou alterar o `.env`, reinicie o servidor com `npm start`.

Observacoes:

- `backend/.env` nao deve ser commitado.
- O arquivo `.env.example` nao e usado nesta versao; crie o `.env` manualmente com as variaveis acima.
- Se a chave nao estiver configurada, a rota do chatbot retorna uma mensagem orientando a configurar `OPENAI_API_KEY`.

## Backend

Rotas principais:

- `GET /health`
- `GET /api/portfolio/assets`
- `POST /api/assets`
- `POST /api/portfolio/assets`
- `PUT /api/portfolio/assets/:id`
- `DELETE /api/portfolio/assets/:id`
- `DELETE /api/portfolio/assets`
- `POST /api/profile-analysis`
- `POST /api/portfolio-metrics`
- `POST /api/recommendations`
- `POST /api/compound-interest`
- `POST /api/chatbot`

Servicos principais:

- `backend/src/services/profileService.js`
- `backend/src/services/portfolioService.js`
- `backend/src/services/portfolioStorageService.js`
- `backend/src/services/recommendationService.js`
- `backend/src/services/simulationService.js`
- `backend/src/services/chatbotService.js`
- `backend/src/config/env.js`

## Frontend

A aplicacao e uma pagina unica com as seguintes secoes:

- Overview
- Perfil financeiro
- Cadastro de ativos
- Carteira de investimentos
- Metricas da carteira
- Graficos
- Simulador
- Recomendacoes automaticas
- Suporte com chatbot de IA

O chat de suporte possui:

- historico curto de conversa enviado ao backend;
- contexto do perfil, metricas e ativos cadastrados;
- avatar visual para usuario e bot;
- indicador de digitacao do usuario;
- indicador animado enquanto o bot aguarda resposta da API.

## Fluxo de persistencia

- Ao abrir o frontend, a aplicacao busca `GET /api/portfolio/assets`.
- Ao cadastrar ativo, envia `POST /api/portfolio/assets`.
- Ao editar ativo, envia `PUT /api/portfolio/assets/:id`.
- Ao remover ativo, envia `DELETE /api/portfolio/assets/:id`.
- Apos cada alteracao, carteira, metricas, graficos e recomendacoes sao recalculados.

## Testes com Jest

Os testes unitarios validam as regras de negocio dos servicos do backend.

Comando:

```bash
cd backend
npm test
```

Resultado validado:

- 4 suites aprovadas.
- 23 testes aprovados.
- 0 snapshots.

Suites cobertas:

- `profileService.test.js`: analise de perfil financeiro e comportamental.
- `portfolioService.test.js`: metricas, concentracao, diversificacao, risco e score.
- `simulationService.test.js`: juros compostos, meta financeira e entradas invalidas.
- `recommendationService.test.js`: recomendacoes por perfil, risco, liquidez e diversificacao.

Comando com cobertura:

```bash
cd backend
npm run test:coverage
```

Cobertura registrada no relatorio:

- Statements: 83,41%.
- Branches: 64,16%.
- Functions: 100%.
- Lines: 89,82%.

Evidencias:

- `backend/relatorio_ultra_completo.txt`
- `backend/coverage/lcov-report/index.html`

## Testes BDD

O projeto inclui BDD com Cucumber.js para documentar e validar o comportamento esperado do usuario em Gherkin.

User Story:

```text
Como investidor iniciante
Quero preencher meu perfil, registrar ativos, avaliar minha carteira, receber recomendacoes e simular uma meta
Para tomar decisoes financeiras com base em dados do meu proprio planejamento
```

Arquivos:

- `backend/features/jornada_usuario_fmpinvest.feature`
- `backend/features/step_definitions/jornada_usuario_fmpinvest.steps.js`
- `backend/RELATORIO_BDD.md`

Comando:

```bash
cd backend
npm run test:bdd
```

Resultado validado:

- 9 cenarios aprovados.
- 56 steps aprovados.

Cenarios cobertos:

- Jornada principal com preenchimento de perfil e diagnostico financeiro.
- Carteira diversificada com metricas completas.
- Recomendacoes automaticas e simulacao de meta.
- Fluxo completo sem erros usando perfil, persistencia de carteira, edicao, remocao, metricas, graficos, recomendacoes, simulador e chatbot.
- Erro ao analisar perfil sem nome.
- Erro ao analisar perfil com aporte negativo.
- Carteira conservadora concentrada em cripto.
- Carteira com baixa liquidez e reserva insuficiente.
- Erro ao simular meta com periodo invalido.

## Relacao entre Jest e BDD

Jest valida a regra tecnica em nivel de servico. Cucumber/BDD valida o comportamento esperado pelo usuario em linguagem natural.

Na pratica:

- Jest reduz risco de erro nas funcoes centrais do backend.
- BDD documenta criterios de aceite e executa a jornada real do investidor, incluindo um caminho feliz completo sem erros.
- Os dois tipos de teste se complementam e servem como evidencia tecnica do projeto.

## Sprint 1 - Pre-projeto

A Sprint 1 definiu problema, solucao proposta, publico-alvo, tecnologias previstas, riscos iniciais e escopo planejado.

Problema:

Investidores iniciantes nao possuem controle estruturado da propria carteira e nao conseguem avaliar metricas como risco, diversificacao e qualidade dos investimentos, resultando em decisoes financeiras pouco embasadas.

Solucao proposta:

Desenvolver uma plataforma web de controle de investimentos para registrar renda, aportes mensais e ativos, calcular metricas da carteira, gerar recomendacoes e oferecer suporte por chatbot integrado.

## Sprint 2 - Evolucao

Na Sprint 2, o projeto evoluiu para um fluxo principal funcional com backend, frontend, persistencia local, testes automatizados e controle de versao.

Entregas implementadas:

- Fluxo principal da aplicacao funcionando.
- Analise de perfil do investidor.
- Cadastro, listagem, edicao e remocao de ativos.
- Persistencia em arquivo JSON local.
- Metricas e score da carteira.
- Recomendacoes automaticas.
- Simulador de juros compostos.
- Interface web integrada ao backend.
- Testes unitarios iniciais com Jest para as regras principais.
- Placeholder visual do chatbot de suporte, ainda sem integracao real.

## Sprint 3 - Evolucao atual

Na Sprint 3, o projeto incorporou a integracao real do chatbot, ampliou a documentacao executavel com BDD, refinou o cadastro de ativos e atualizou as evidencias de teste.

Entregas implementadas:

- Chatbot de suporte integrado a API da OpenAI pelo backend.
- Configuracao da chave por `backend/.env`, sem expor segredo no frontend.
- Rota `POST /api/chatbot` e servico `chatbotService.js`.
- Interface do chat com avatares para usuario e bot.
- Indicador de digitacao do usuario sem piscar durante a entrada de texto.
- Animacao de digitacao do assistente enquanto aguarda resposta da API.
- Ajustes no cadastro de cripto para aceitar valores em formato brasileiro.
- BDD com Cucumber.js cobrindo jornada completa do usuario.
- Cenario BDD de caminho feliz completo com perfil, persistencia, edicao, remocao, metricas, graficos, recomendacoes, simulador e chatbot.
- Atualizacao dos relatorios `RELATORIO_BDD.md`, `relatorio_ultra_completo.txt` e `relatorio_funcionalidades_completo.txt`.
- README atualizado com rotas, configuracao da API, testes e limitacoes atuais.

## Controle de versao

O grupo utiliza Git e GitHub com commits descritivos e organizacao por branches.

Padrao adotado:

- `feat`: nova funcionalidade.
- `fix`: correcao.
- `test`: testes.
- `docs`: documentacao.
- `chore`: configuracao ou organizacao.

Exemplos:

- `feat: implementa chatbot com api da openai`
- `test: adiciona testes automatizados`
- `test: adiciona bdd da jornada do usuario`
- `docs: atualiza readme com testes e chatbot`
- `fix: corrige cadastro de ativos`

## Limitacoes atuais

- Persistencia baseada em arquivo JSON local, sem banco de dados.
- Sem autenticacao e sem separacao por usuario.
- Escritas concorrentes em alta escala nao sao foco desta versao.
- O chatbot depende de chave valida da OpenAI e conexao com a internet.
- A IA e usada apenas como suporte educacional, sem substituir consultoria financeira profissional.
