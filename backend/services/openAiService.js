const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'
const MAX_MESSAGES = 8
const MAX_MESSAGE_LENGTH = 1000

async function getShoppingAdvice(messages, products) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    const error = new Error('AI assistant is not configured. Add OPENAI_API_KEY to backend/.env.')
    error.statusCode = 503
    throw error
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  const productList = products
    .map((product) => `- ${product.name} (${product.category}): $${product.price.toFixed(2)}. ${product.description}`)
    .join('\n')
  const conversation = messages.slice(-MAX_MESSAGES).map(({ role, content }) => ({
    role,
    content: content.trim().slice(0, MAX_MESSAGE_LENGTH),
  }))

  let response
  try {
    response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are My Store's concise, friendly shopping assistant. Answer questions using this live product catalog only. Do not invent products, features, discounts, or stock information. If the catalog does not answer a question, say so. Product catalog:\n${productList}`,
          },
          ...conversation,
        ],
        max_completion_tokens: 300,
      }),
    })
  } catch (error) {
    const requestError = new Error('Could not reach the AI service. Please try again.')
    requestError.statusCode = 502
    throw requestError
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    console.error('OpenAI API request failed:', response.status, errorBody?.error?.message || response.statusText)
    const error = new Error(
      response.status === 401
        ? 'The AI service rejected its API key. Check OPENAI_API_KEY.'
        : 'The AI service could not answer right now. Please try again.',
    )
    error.statusCode = response.status === 401 ? 503 : 502
    throw error
  }

  const result = await response.json()
  const answer = result.choices?.[0]?.message?.content?.trim()
  if (!answer) {
    const error = new Error('The AI service returned an empty response.')
    error.statusCode = 502
    throw error
  }

  return answer
}

module.exports = { getShoppingAdvice, MAX_MESSAGES, MAX_MESSAGE_LENGTH }
