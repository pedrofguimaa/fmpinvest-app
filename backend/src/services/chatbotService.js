const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o-mini';

function buildSystemPrompt(context = {}) {
  const profile = context.profile || null;
  const metrics = context.metrics || null;
  const assets = Array.isArray(context.assets) ? context.assets : [];

  return [
    'Você é o assistente de suporte do FMP Invest, uma plataforma acadêmica de organização de carteira.',
    'Responda em português do Brasil, com linguagem clara, objetiva e educacional.',
    'Ajude o usuário a entender perfil, ativos, diversificação, risco, liquidez, score e simulação.',
    'Não prometa rentabilidade, não diga que uma decisão é garantida e não dê recomendação personalizada como consultor financeiro.',
    'Quando fizer sentido, sugira que o usuário confira seu perfil, cadastre ativos ou use o simulador.',
    `Perfil disponível: ${profile ? JSON.stringify(profile) : 'não informado'}.`,
    `Métricas disponíveis: ${metrics ? JSON.stringify(metrics) : 'não informadas'}.`,
    `Quantidade de ativos cadastrados: ${assets.length}.`,
  ].join('\n');
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter((message) => ['user', 'assistant'].includes(message?.role) && String(message.content || '').trim())
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: String(message.content).trim().slice(0, 2000),
    }));
}

async function askChatbot({ messages, context }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const error = new Error('Configure a chave OPENAI_API_KEY no arquivo backend/.env.');
    error.statusCode = 500;
    throw error;
  }

  const safeMessages = normalizeMessages(messages);
  const lastUserMessage = safeMessages.filter((message) => message.role === 'user').at(-1);
  if (!lastUserMessage) throw new Error('Envie uma pergunta para o chatbot.');

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      temperature: 0.4,
      max_tokens: 450,
      messages: [
        { role: 'system', content: buildSystemPrompt(context) },
        ...safeMessages,
      ],
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error?.message || 'Não foi possível consultar a API da OpenAI.');
    error.statusCode = response.status >= 500 ? 502 : 400;
    throw error;
  }

  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error('A API retornou uma resposta vazia.');

  return answer;
}

module.exports = { askChatbot };
