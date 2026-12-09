import { useEffect, useRef, useState } from 'react'
import { apiUrl } from '../api.js'

const SUGGESTIONS = [
  'Help me choose a backpack',
  'Show me options under $60',
  'What is the best-rated item?',
]

function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const conversationEnd = useRef(null)

  useEffect(() => {
    conversationEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, error, loading, isOpen])

  async function sendMessage(text = input) {
    const content = text.trim()
    if (!content || loading) return

    const nextMessages = [...messages, { role: 'user', content }].slice(-8)
    setMessages(nextMessages)
    setInput('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(apiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'The assistant could not answer. Please try again.')
      }
      setMessages([...nextMessages, { role: 'assistant', content: result.answer }].slice(-8))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The assistant could not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  return (
    <aside className="ai-assistant" aria-label="AI shopping assistant">
      {isOpen && (
        <section className="ai-panel" aria-label="Chat with our AI shopping assistant">
          <header className="ai-panel__header">
            <span className="ai-panel__avatar" aria-hidden="true">AI</span>
            <div>
              <strong>Store assistant</strong>
              <span>Ask about products in our catalog</span>
            </div>
            <button className="ai-panel__close" type="button" onClick={() => setIsOpen(false)} aria-label="Close assistant">
              ×
            </button>
          </header>

          <div className="ai-panel__messages" aria-live="polite">
            {messages.length === 0 && (
              <div className="ai-welcome">
                <strong>Hi! What are you shopping for?</strong>
                <p>I can compare products, prices, and ratings from our store.</p>
                <div className="ai-suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <button key={suggestion} type="button" disabled={loading} onClick={() => sendMessage(suggestion)}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <p className={`ai-message ai-message--${message.role}`} key={`${message.role}-${index}`}>
                {message.content}
              </p>
            ))}
            {loading && <p className="ai-message ai-message--assistant ai-message--loading">Thinking…</p>}
            {error && <p className="ai-error" role="alert">{error}</p>}
            <div ref={conversationEnd} />
          </div>

          <form className="ai-panel__form" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="ai-message">Ask the shopping assistant</label>
            <input
              id="ai-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask a question…"
              maxLength={1000}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        className="ai-launcher"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true">{isOpen ? '×' : '✦'}</span>
        <span>{isOpen ? 'Close assistant' : 'Ask AI'}</span>
      </button>
    </aside>
  )
}

export default AiAssistant
