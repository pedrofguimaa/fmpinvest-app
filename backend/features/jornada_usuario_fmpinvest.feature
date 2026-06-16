# language: pt
Funcionalidade: Jornada detalhada do investidor no FMP Invest
  Como investidor iniciante
  Quero preencher meu perfil, registrar ativos, avaliar minha carteira, receber recomendacoes e simular uma meta
  Para tomar decisoes financeiras com base em dados do meu proprio planejamento

  Cenario: Usuario conclui a jornada principal com dados completos e recebe diagnostico financeiro
    Dado que Ana acessa o FMP Invest para organizar seus investimentos
    E informa os dados do perfil financeiro:
      | campo                    | valor          |
      | userName                 | Ana            |
      | age                      | 30             |
      | monthlyIncome            | 6000           |
      | monthlyExpense           | 3000           |
      | monthlyContribution      | 600            |
      | emergencyReserveAmount   | 12000          |
      | mainGoal                 | Aposentadoria  |
      | goalMonths               | 120            |
      | knowledgeLevel           | intermediario  |
      | riskTolerance            | media          |
      | investmentHorizon        | medio prazo    |
      | hasEmergencyReserve      | sim            |
      | liquidityPreference      | media          |
    Quando ela solicita a analise do perfil
    Entao o sistema deve identificar a usuaria como "Ana"
    E deve classificar o perfil principal como "moderado"
    E deve calcular taxa de investimento 10, renda disponivel 3000 e taxa de gastos 50
    E deve informar reserva de emergencia "parcialmente adequada" com 4 meses cobertos

  Cenario: Usuario cadastra carteira diversificada e visualiza metricas completas
    Dado que Ana ja possui perfil analisado como "moderado"
    E cadastra os seguintes ativos:
      | name          | type               | value | risk  | liquidity | objective      |
      | Tesouro Selic | renda fixa         | 3000  | baixo | diaria    | reserva        |
      | CDB Banco     | renda fixa         | 2000  | baixo | mensal    | reserva        |
      | PETR4         | acao               | 2000  | medio | diaria    | crescimento    |
      | IVVB11        | etf                | 1500  | medio | diaria    | diversificacao |
      | MXRF11        | fundo imobiliario  | 1500  | medio | diaria    | renda          |
      | BTC           | cripto             | 500   | alto  | diaria    | especulacao    |
    Quando ela solicita a analise da carteira
    Entao o sistema deve calcular total investido 10500 com 6 ativos e 5 tipos
    E deve apontar "Tesouro Selic" como maior concentracao com 28.57 por cento
    E deve classificar a diversificacao como "boa" e o risco como "baixo"
    E deve calcular 47.62 por cento em renda fixa, 52.38 em renda variavel e 80.95 em liquidez diaria
    E deve atribuir score 100 para a carteira

  Cenario: Usuario recebe recomendacoes e simula uma meta apos analisar a carteira
    Dado que Ana tem perfil moderado e carteira diversificada analisada
    Quando ela solicita recomendacoes automaticas
    E simula a meta financeira com valor inicial 1000, aporte 500, taxa mensal 1, periodo 12 e meta 8000
    Entao o sistema deve recomendar que a carteira esta bem estruturada
    E deve projetar valor final 7468.08, total aportado 7000 e rendimento 468.08
    E deve informar diferenca para meta -531.92 e meta nao atingida

  Cenario: Usuario executa fluxo completo sem erros usando todas as funcionalidades
    Dado que Ana inicia uma jornada completa sem erros no FMP Invest
    E preenche um perfil financeiro valido
    Quando ela gera a analise do perfil
    E cadastra uma carteira inicial com ativos variados
    E edita o ativo "PETR4" para valor 2200
    E remove o ativo "BTC" da carteira
    E consulta a carteira persistida
    E visualiza as metricas e graficos da carteira
    E solicita recomendacoes automaticas
    E simula uma meta financeira viavel com valor inicial 5000, aporte 700, taxa mensal 1, periodo 12 e meta 12000
    E pergunta ao chatbot "Minha carteira esta diversificada?"
    Entao a jornada completa deve finalizar sem erros
    E a carteira final deve ter 5 ativos persistidos
    E as metricas devem conter total investido 10200 e score acima de 80
    E o sistema deve retornar recomendacoes para a carteira
    E a simulacao deve indicar meta atingida
    E o chatbot deve responder considerando perfil, metricas e ativos

  Cenario: Usuario tenta analisar perfil sem informar nome obrigatorio
    Dado que um investidor esta preenchendo o perfil financeiro
    Quando ele envia os dados do perfil sem nome
    Entao o sistema deve recusar o perfil com a mensagem "Nome do usuario e obrigatorio."

  Cenario: Usuario tenta analisar perfil com aporte mensal negativo
    Dado que um investidor esta preenchendo o perfil financeiro
    Quando ele envia os dados do perfil com aporte mensal -100
    Entao o sistema deve recusar o perfil com a mensagem "Aporte mensal nao pode ser negativo."

  Cenario: Usuario conservador monta carteira concentrada em cripto
    Dado que um usuario conservador quer avaliar sua carteira
    Quando ele cadastra apenas o ativo "BTC" do tipo "cripto" com valor 10000 e risco "alto"
    Entao o sistema deve calcular carteira com 1 ativo, 1 tipo e concentracao de 100 por cento
    E deve indicar score abaixo de 50
    E deve recomendar mais ativos, outras classes e reducao de concentracao

  Cenario: Usuario sem reserva avalia carteira com baixa liquidez
    Dado que um usuario nao possui reserva de emergencia completa
    Quando ele avalia uma carteira com pouca liquidez diaria
    Entao o sistema deve calcular liquidez diaria abaixo de 20 por cento
    E deve recomendar aumento de ativos liquidos

  Cenario: Usuario tenta simular meta com periodo invalido
    Dado que Ana esta no simulador de juros compostos
    Quando ela informa valor inicial 1000, aporte 500, taxa mensal 1, periodo 0 e meta 8000
    Entao o sistema deve recusar a simulacao com a mensagem "Quantidade de meses deve ser maior que zero."
