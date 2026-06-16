const assert = require('assert');
const { Given, When, Then, After } = require('@cucumber/cucumber');
const { analyzeProfile } = require('../../src/services/profileService');
const { calculatePortfolioMetrics } = require('../../src/services/portfolioService');
const { generateRecommendations } = require('../../src/services/recommendationService');
const { simulateCompoundInterest } = require('../../src/services/simulationService');
const { askChatbot } = require('../../src/services/chatbotService');
const {
  listarAtivos,
  salvarAtivo,
  atualizarAtivoPorId,
  removerAtivoPorId,
  substituirAtivos,
} = require('../../src/services/portfolioStorageService');

function resetWorld(world) {
  world.profilePayload = null;
  world.profileAnalysis = null;
  world.assets = [];
  world.portfolioMetrics = null;
  world.recommendations = [];
  world.simulation = null;
  world.chatbotAnswer = null;
  world.chatbotRequest = null;
  world.originalStoredAssets = null;
  world.originalFetch = null;
  world.originalOpenAiKey = undefined;
  world.originalOpenAiModel = undefined;
  world.error = null;
}

function parseValue(value) {
  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? value : numericValue;
}

function profileFromTable(table) {
  return table.rowsHash();
}

function validProfilePayload(overrides = {}) {
  return {
    userName: 'Ana',
    age: 30,
    monthlyIncome: 6000,
    monthlyExpense: 3000,
    monthlyContribution: 600,
    emergencyReserveAmount: 12000,
    mainGoal: 'Aposentadoria',
    goalMonths: 120,
    knowledgeLevel: 'intermediario',
    riskTolerance: 'media',
    investmentHorizon: 'medio prazo',
    hasEmergencyReserve: 'sim',
    liquidityPreference: 'media',
    ...overrides,
  };
}

function diversifiedAssets() {
  return [
    { name: 'Tesouro Selic', type: 'renda fixa', value: 3000, risk: 'baixo', liquidity: 'diaria', objective: 'reserva' },
    { name: 'CDB Banco', type: 'renda fixa', value: 2000, risk: 'baixo', liquidity: 'mensal', objective: 'reserva' },
    { name: 'PETR4', type: 'acao', value: 2000, risk: 'medio', liquidity: 'diaria', objective: 'crescimento' },
    { name: 'IVVB11', type: 'etf', value: 1500, risk: 'medio', liquidity: 'diaria', objective: 'diversificacao' },
    { name: 'MXRF11', type: 'fundo imobiliario', value: 1500, risk: 'medio', liquidity: 'diaria', objective: 'renda' },
    { name: 'BTC', type: 'cripto', value: 500, risk: 'alto', liquidity: 'diaria', objective: 'especulacao' },
  ];
}

function analyzePortfolioAndRecommendations(world) {
  world.portfolioMetrics = calculatePortfolioMetrics(world.assets, world.profileAnalysis?.investorProfile || null);
  world.recommendations = generateRecommendations({
    profileAnalysis: world.profileAnalysis,
    portfolioMetrics: world.portfolioMetrics,
  });
}

After(async function () {
  if (this.originalStoredAssets) {
    await substituirAtivos(this.originalStoredAssets);
    this.originalStoredAssets = null;
  }
  if (this.originalFetch) {
    global.fetch = this.originalFetch;
    this.originalFetch = null;
  }
  if (this.originalOpenAiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = this.originalOpenAiKey;
  if (this.originalOpenAiModel === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = this.originalOpenAiModel;
});

Given('que Ana acessa o FMP Invest para organizar seus investimentos', function () {
  resetWorld(this);
});

Given('informa os dados do perfil financeiro:', function (table) {
  this.profilePayload = profileFromTable(table);
});

When('ela solicita a analise do perfil', function () {
  this.profileAnalysis = analyzeProfile({
    ...this.profilePayload,
    age: parseValue(this.profilePayload.age),
    monthlyIncome: parseValue(this.profilePayload.monthlyIncome),
    monthlyExpense: parseValue(this.profilePayload.monthlyExpense),
    monthlyContribution: parseValue(this.profilePayload.monthlyContribution),
    emergencyReserveAmount: parseValue(this.profilePayload.emergencyReserveAmount),
    goalMonths: parseValue(this.profilePayload.goalMonths),
  });
});

Then('o sistema deve identificar a usuaria como {string}', function (userName) {
  assert.strictEqual(this.profileAnalysis.userName, userName);
});

Then('deve classificar o perfil principal como {string}', function (investorProfile) {
  assert.strictEqual(this.profileAnalysis.investorProfile, investorProfile);
  assert.strictEqual(this.profileAnalysis.investorProfileDetailed, 'moderado');
  assert.strictEqual(this.profileAnalysis.investorScore, 23);
});

Then('deve calcular taxa de investimento {int}, renda disponivel {int} e taxa de gastos {int}', function (investmentRate, availableIncome, expenseRate) {
  assert.strictEqual(this.profileAnalysis.investmentRate, investmentRate);
  assert.strictEqual(this.profileAnalysis.availableIncome, availableIncome);
  assert.strictEqual(this.profileAnalysis.expenseRate, expenseRate);
});

Then('deve informar reserva de emergencia {string} com {int} meses cobertos', function (status, monthsCovered) {
  assert.strictEqual(this.profileAnalysis.emergencyReserveStatus, status);
  assert.strictEqual(this.profileAnalysis.emergencyReserveMonths, monthsCovered);
});

Given('que Ana ja possui perfil analisado como {string}', function (investorProfile) {
  resetWorld(this);
  this.profileAnalysis = analyzeProfile(validProfilePayload());
  assert.strictEqual(this.profileAnalysis.investorProfile, investorProfile);
});

Given('cadastra os seguintes ativos:', function (table) {
  this.assets = table.hashes().map((asset) => ({
    ...asset,
    value: Number(asset.value),
  }));
});

When('ela solicita a analise da carteira', function () {
  this.portfolioMetrics = calculatePortfolioMetrics(this.assets, this.profileAnalysis.investorProfile);
});

Then('o sistema deve calcular total investido {int} com {int} ativos e {int} tipos', function (totalInvested, assetsCount, typesCount) {
  assert.strictEqual(this.portfolioMetrics.totalInvested, totalInvested);
  assert.strictEqual(this.portfolioMetrics.assetsCount, assetsCount);
  assert.strictEqual(this.portfolioMetrics.typesCount, typesCount);
});

Then('deve apontar {string} como maior concentracao com {float} por cento', function (assetName, maxConcentrationPercent) {
  assert.strictEqual(this.portfolioMetrics.topConcentrationAsset, assetName);
  assert.strictEqual(this.portfolioMetrics.maxConcentrationPercent, maxConcentrationPercent);
});

Then('deve classificar a diversificacao como {string} e o risco como {string}', function (diversification, riskClassification) {
  assert.strictEqual(this.portfolioMetrics.diversification, diversification);
  assert.strictEqual(this.portfolioMetrics.riskClassification, riskClassification);
});

Then('deve calcular {float} por cento em renda fixa, {float} em renda variavel e {float} em liquidez diaria', function (fixedIncome, variableIncome, dailyLiquidity) {
  assert.strictEqual(this.portfolioMetrics.percentFixedIncome, fixedIncome);
  assert.strictEqual(this.portfolioMetrics.percentVariableIncome, variableIncome);
  assert.strictEqual(this.portfolioMetrics.percentDailyLiquidity, dailyLiquidity);
});

Then('deve atribuir score {int} para a carteira', function (score) {
  assert.strictEqual(this.portfolioMetrics.score, score);
});

Given('que Ana tem perfil moderado e carteira diversificada analisada', function () {
  resetWorld(this);
  this.profileAnalysis = analyzeProfile(validProfilePayload());
  this.assets = diversifiedAssets();
  this.portfolioMetrics = calculatePortfolioMetrics(this.assets, this.profileAnalysis.investorProfile);
});

When('ela solicita recomendacoes automaticas', function () {
  this.recommendations = generateRecommendations({
    profileAnalysis: this.profileAnalysis,
    portfolioMetrics: this.portfolioMetrics,
  });
});

When('solicita recomendacoes automaticas', function () {
  this.recommendations = generateRecommendations({
    profileAnalysis: this.profileAnalysis,
    portfolioMetrics: this.portfolioMetrics,
  });
});

When(
  'simula a meta financeira com valor inicial {int}, aporte {int}, taxa mensal {int}, periodo {int} e meta {int}',
  function (initialAmount, recurringContribution, monthlyRatePercent, months, targetAmount) {
    this.simulation = simulateCompoundInterest({
      initialAmount,
      recurringContribution,
      monthlyRatePercent,
      months,
      targetAmount,
    });
  }
);

Then('o sistema deve recomendar que a carteira esta bem estruturada', function () {
  assert(this.recommendations.some((item) => item.includes('Carteira bem estruturada')));
});

Then('deve projetar valor final {float}, total aportado {int} e rendimento {float}', function (finalAmount, totalContributed, estimatedReturn) {
  assert.strictEqual(this.simulation.finalAmount, finalAmount);
  assert.strictEqual(this.simulation.totalContributed, totalContributed);
  assert.strictEqual(this.simulation.estimatedReturn, estimatedReturn);
});

Then('deve informar diferenca para meta {float} e meta nao atingida', function (targetDifference) {
  assert.strictEqual(this.simulation.targetDifference, targetDifference);
  assert.strictEqual(this.simulation.reachedTarget, false);
});

Given('que Ana inicia uma jornada completa sem erros no FMP Invest', async function () {
  resetWorld(this);
  this.originalStoredAssets = await listarAtivos();
  await substituirAtivos([]);
});

Given('preenche um perfil financeiro valido', function () {
  this.profilePayload = validProfilePayload();
});

When('ela gera a analise do perfil', function () {
  this.profileAnalysis = analyzeProfile(this.profilePayload);
});

When('cadastra uma carteira inicial com ativos variados', async function () {
  for (const asset of diversifiedAssets()) {
    await salvarAtivo(asset);
  }
  this.assets = await listarAtivos();
});

When('edita o ativo {string} para valor {int}', async function (assetName, value) {
  const asset = this.assets.find((item) => item.name === assetName);
  assert(asset, `Ativo ${assetName} deveria existir para edicao.`);

  const { updated, asset: updatedAsset } = await atualizarAtivoPorId(asset.id, {
    ...asset,
    value,
  });
  assert.strictEqual(updated, true);
  assert.strictEqual(updatedAsset.value, value);
  this.assets = await listarAtivos();
});

When('remove o ativo {string} da carteira', async function (assetName) {
  const asset = this.assets.find((item) => item.name === assetName);
  assert(asset, `Ativo ${assetName} deveria existir para remocao.`);

  const { removed } = await removerAtivoPorId(asset.id);
  assert.strictEqual(removed, true);
  this.assets = await listarAtivos();
});

When('consulta a carteira persistida', async function () {
  this.assets = await listarAtivos();
  assert(this.assets.length > 0, 'A carteira persistida deveria conter ativos.');
});

When('visualiza as metricas e graficos da carteira', function () {
  this.portfolioMetrics = calculatePortfolioMetrics(this.assets, this.profileAnalysis.investorProfile);
  this.chartData = {
    categoryLabels: [...new Set(this.assets.map((asset) => asset.type))],
    totalInvested: this.portfolioMetrics.totalInvested,
    score: this.portfolioMetrics.score,
  };
});

When(
  'simula uma meta financeira viavel com valor inicial {int}, aporte {int}, taxa mensal {int}, periodo {int} e meta {int}',
  function (initialAmount, recurringContribution, monthlyRatePercent, months, targetAmount) {
    this.simulation = simulateCompoundInterest({
      initialAmount,
      recurringContribution,
      monthlyRatePercent,
      months,
      targetAmount,
    });
  }
);

When('pergunta ao chatbot {string}', async function (question) {
  this.originalFetch = global.fetch;
  this.originalOpenAiKey = process.env.OPENAI_API_KEY;
  this.originalOpenAiModel = process.env.OPENAI_MODEL;
  process.env.OPENAI_API_KEY = 'bdd-openai-key';
  process.env.OPENAI_MODEL = 'gpt-4o-mini';

  global.fetch = async (_url, options) => {
    this.chatbotRequest = JSON.parse(options.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{
          message: {
            content: 'Sua carteira esta diversificada e alinhada ao perfil moderado, com atencao continua a risco e liquidez.',
          },
        }],
      }),
    };
  };

  this.chatbotAnswer = await askChatbot({
    messages: [{ role: 'user', content: question }],
    context: {
      profile: this.profileAnalysis,
      metrics: this.portfolioMetrics,
      assets: this.assets,
    },
  });
});

Then('a jornada completa deve finalizar sem erros', function () {
  assert.strictEqual(this.error, null);
  assert(this.profileAnalysis, 'A analise do perfil deveria existir.');
  assert(this.portfolioMetrics, 'As metricas da carteira deveriam existir.');
  assert(this.recommendations, 'As recomendacoes deveriam existir.');
  assert(this.simulation, 'A simulacao deveria existir.');
  assert(this.chatbotAnswer, 'A resposta do chatbot deveria existir.');
});

Then('a carteira final deve ter {int} ativos persistidos', function (assetsCount) {
  assert.strictEqual(this.assets.length, assetsCount);
  assert(!this.assets.some((asset) => asset.name === 'BTC'));
});

Then('as metricas devem conter total investido {int} e score acima de {int}', function (totalInvested, scoreLimit) {
  assert.strictEqual(this.portfolioMetrics.totalInvested, totalInvested);
  assert(this.portfolioMetrics.score > scoreLimit, `Score esperado acima de ${scoreLimit}.`);
  assert(this.chartData.categoryLabels.length >= 3, 'Os graficos deveriam receber categorias da carteira.');
  assert.strictEqual(this.chartData.totalInvested, totalInvested);
});

Then('o sistema deve retornar recomendacoes para a carteira', function () {
  assert(Array.isArray(this.recommendations));
  assert(this.recommendations.length > 0);
});

Then('a simulacao deve indicar meta atingida', function () {
  assert.strictEqual(this.simulation.reachedTarget, true);
  assert(this.simulation.finalAmount >= 12000);
});

Then('o chatbot deve responder considerando perfil, metricas e ativos', function () {
  assert(this.chatbotAnswer.includes('carteira'));
  assert(this.chatbotAnswer.includes('perfil moderado'));
  assert(this.chatbotRequest, 'A chamada simulada ao chatbot deveria ter sido capturada.');

  const systemMessage = this.chatbotRequest.messages.find((message) => message.role === 'system');
  assert(systemMessage.content.includes('Perfil disponivel'));
  assert(systemMessage.content.includes('Metricas disponiveis'));
  assert(systemMessage.content.includes('Quantidade de ativos cadastrados: 5'));
});

Given('que um investidor esta preenchendo o perfil financeiro', function () {
  resetWorld(this);
});

When('ele envia os dados do perfil sem nome', function () {
  try {
    analyzeProfile(validProfilePayload({ userName: '' }));
  } catch (error) {
    this.error = error;
  }
});

When('ele envia os dados do perfil com aporte mensal {int}', function (monthlyContribution) {
  try {
    analyzeProfile(validProfilePayload({ monthlyContribution }));
  } catch (error) {
    this.error = error;
  }
});

Then('o sistema deve recusar o perfil com a mensagem {string}', function (message) {
  assert(this.error, 'Era esperado que o perfil invalido gerasse erro.');
  assert.strictEqual(this.error.message, message);
});

Given('que um usuario conservador quer avaliar sua carteira', function () {
  resetWorld(this);
  this.profileAnalysis = analyzeProfile(validProfilePayload({
    riskTolerance: 'baixa',
    knowledgeLevel: 'iniciante',
    investmentHorizon: 'curto prazo',
    liquidityPreference: 'alta',
    hasEmergencyReserve: 'parcialmente',
  }));
});

When('ele cadastra apenas o ativo {string} do tipo {string} com valor {int} e risco {string}', function (name, type, value, risk) {
  this.assets = [
    { name, type, value, risk, liquidity: 'diaria', objective: 'especulacao' },
  ];
  analyzePortfolioAndRecommendations(this);
});

Then('o sistema deve calcular carteira com {int} ativo, {int} tipo e concentracao de {int} por cento', function (assetsCount, typesCount, concentration) {
  assert.strictEqual(this.portfolioMetrics.assetsCount, assetsCount);
  assert.strictEqual(this.portfolioMetrics.typesCount, typesCount);
  assert.strictEqual(this.portfolioMetrics.maxConcentrationPercent, concentration);
});

Then('deve indicar score abaixo de {int}', function (limit) {
  assert(this.portfolioMetrics.score < limit, `Score esperado abaixo de ${limit}, recebido ${this.portfolioMetrics.score}`);
});

Then('deve recomendar mais ativos, outras classes e reducao de concentracao', function () {
  assert(this.recommendations.some((item) => item.includes('Adicione mais ativos')));
  assert(this.recommendations.some((item) => item.includes('apenas um tipo de ativo')));
  assert(this.recommendations.some((item) => item.includes('concentracao acima de 50%')));
});

Given('que um usuario nao possui reserva de emergencia completa', function () {
  resetWorld(this);
  this.profileAnalysis = {
    investorProfile: 'moderado',
    hasEmergencyReserve: 'nao',
    emergencyReserveMonths: 1,
    investmentRate: 12,
    expenseRate: 70,
  };
});

When('ele avalia uma carteira com pouca liquidez diaria', function () {
  this.assets = [
    { name: 'CDB Longo', type: 'renda fixa', value: 5000, risk: 'baixo', liquidity: 'vencimento', objective: 'reserva' },
    { name: 'Debenture', type: 'renda fixa', value: 3000, risk: 'medio', liquidity: 'vencimento', objective: 'renda' },
    { name: 'Fundo Credito', type: 'fundo de investimento', value: 2000, risk: 'medio', liquidity: 'mensal', objective: 'renda' },
  ];
  analyzePortfolioAndRecommendations(this);
});

Then('o sistema deve calcular liquidez diaria abaixo de {int} por cento', function (limit) {
  assert(this.portfolioMetrics.percentDailyLiquidity < limit);
});

Then('deve recomendar aumento de ativos liquidos', function () {
  assert(this.recommendations.some((item) => item.includes('pouca liquidez diaria')));
});

Given('que Ana esta no simulador de juros compostos', function () {
  resetWorld(this);
});

When(
  'ela informa valor inicial {int}, aporte {int}, taxa mensal {int}, periodo {int} e meta {int}',
  function (initialAmount, recurringContribution, monthlyRatePercent, months, targetAmount) {
    try {
      this.simulation = simulateCompoundInterest({
        initialAmount,
        recurringContribution,
        monthlyRatePercent,
        months,
        targetAmount,
      });
    } catch (error) {
      this.error = error;
    }
  }
);

Then('o sistema deve recusar a simulacao com a mensagem {string}', function (message) {
  assert(this.error, 'Era esperado que a simulacao invalida gerasse erro.');
  assert.strictEqual(this.error.message, message);
});
