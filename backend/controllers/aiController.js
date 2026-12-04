const { getProducts } = require('../services/fakeStoreService')
const { getShoppingAdvice, MAX_MESSAGES, MAX_MESSAGE_LENGTH } = require('../services/openAiService')

async function chat(request, response) {
  const { messages } = request.body

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    messages.some(
      (message) =>
        !message ||
        !['user', 'assistant'].includes(message.role) ||
        typeof message.content !== 'string' ||
        !message.content.trim() ||
        message.content.length > MAX_MESSAGE_LENGTH,
    ) ||
    messages[messages.length - 1]?.role !== 'user'
  ) {
    return response.status(400).json({ error: 'Send up to 8 valid user and assistant messages, ending with your question.' })
  }

  try {
    const products = await getProducts()
    const answer = await getShoppingAdvice(messages, products)
    response.json({ answer })
  } catch (error) {
    if (error.statusCode) {
      return response.status(error.statusCode).json({ error: error.message })
    }

    console.error('AI shopping assistant failed:', error.message)
    response.status(502).json({ error: 'The shopping assistant is temporarily unavailable.' })
  }
}

module.exports = { chat }
