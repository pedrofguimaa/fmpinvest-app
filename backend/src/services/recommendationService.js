function generateRecommendations({ profileAnalysis, portfolioMetrics }) {
  const recommendations = [];

  if (profileAnalysis) {
    if (profileAnalysis.emergencyReserveMonths < 3) {
      recommendations.push('Priorize formar reserva de emergência de pelo menos 3 meses de gastos.');
    }

    if (profileAnalysis.investmentRate < 10) {
      recommendations.push('Sua taxa de investimento está abaixo de 10%. Aumente os aportes de forma gradual.');
    }

    if (profileAnalysis.expenseRate > 80) {
      recommendations.push('Seus gastos estão acima de 80% da renda. Ajuste o orçamento antes de aumentar risco.');
    }
  }

  if (portfolioMetrics) {
    if (portfolioMetrics.assetsCount < 3) {
      recommendations.push('Adicione mais ativos para melhorar diversificação.');
    }

    if (portfolioMetrics.typesCount === 1) {
      recommendations.push('Sua carteira tem apenas um tipo de ativo. Estude outras classes de investimento.');
    }

    if (portfolioMetrics.maxConcentrationPercent > 50) {
      recommendations.push('Existe concentração acima de 50% em um único ativo. Reduza a dependência desse ativo.');
    }

    if (profileAnalysis?.investorProfile === 'conservador' && portfolioMetrics.percentHighRisk > 30) {
      recommendations.push('Seu perfil é conservador, mas a carteira tem risco alto relevante. Rebalanceie para ativos mais estáveis.');
    }

    if (profileAnalysis?.investorProfile === 'arrojado' && portfolioMetrics.percentFixedIncome > 80) {
      recommendations.push('Seu perfil é arrojado, mas a carteira está concentrada em renda fixa. Estude renda variável com cautela.');
    }

    if ((profileAnalysis?.hasEmergencyReserve === 'nao' || profileAnalysis?.hasEmergencyReserve === 'parcialmente') && portfolioMetrics.percentDailyLiquidity < 20) {
      recommendations.push('Você possui pouca liquidez diária e reserva insuficiente. Aumente a parcela de ativos líquidos.');
    }

    if (portfolioMetrics.score > 80) {
      recommendations.push('Carteira bem estruturada para o momento. Continue acompanhando e ajustando mensalmente.');
    } else if (portfolioMetrics.score >= 50) {
      recommendations.push('Carteira razoável, com pontos claros de melhoria em diversificação e equilíbrio de risco.');
    } else {
      recommendations.push('Carteira precisa de ajustes importantes para reduzir riscos e melhorar estrutura.');
    }
  }

  if (recommendations.length === 0) {
    recommendations.push('Sem alertas críticos no momento. Continue o acompanhamento mensal da carteira.');
  }

  return recommendations;
}

module.exports = {
  generateRecommendations,
};
