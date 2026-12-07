import { useEffect, useState } from 'react'
import socket from './socket.js'

function Chat() {
  const [userId, setUserId] = useState('')
  const [activeUserId, setActiveUserId] = useState('')
  const [receiverId, setReceiverId] = useState('')
  const [content, setContent] = useState('')
  const [messages, setMessages] = useState([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    function handleConnect() {
      setConnected(true)
      setError('')
    }

    function handleDisconnect() {
      setConnected(false)
    }

    function handleConnectError(connectError) {
      setConnected(false)
      setError(connectError.message || 'Could not connect to chat.')
    }

    function handleReceiveMessage(message) {
      setMessages((previous) => {
        if (previous.some((item) => item._id === message._id)) return previous
        return [...previous, message]
      })
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('receive_message', handleReceiveMessage)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('receive_message', handleReceiveMessage)
      socket.disconnect()
    }
  }, [])

  function connectToChat(event) {
    event.preventDefault()
    const id = userId.trim()
    if (!/^[a-f\d]{24}$/i.test(id)) {
      setError('Enter a valid 24-character MongoDB user ID.')
      return
    }

    setError('')
    setActiveUserId(id)
    socket.auth = { userId: id }
    socket.connect()
  }

  function sendMessage(event) {
    event.preventDefault()
    const targetId = receiverId.trim()
    const messageContent = content.trim()
    if (!connected || !targetId || !messageContent) return

    setError('')
    socket.emit('send_message', { receiverId: targetId, content: messageContent }, (response) => {
      if (!response?.success) {
        setError(response?.message || 'Message could not be sent.')
        return
      }

      setMessages((previous) => {
        if (previous.some((item) => item._id === response.message._id)) return previous
        return [...previous, response.message]
      })
      setContent('')
    })
  }

  function changeUser() {
    socket.disconnect()
    setConnected(false)
    setActiveUserId('')
    setMessages([])
    setError('')
  }

  return (
    <main className="chat-page">
      <section className="chat-card" aria-labelledby="chat-title">
        <header className="chat-card__header">
          <div>
            <p className="chat-card__eyebrow">REAL-TIME MESSAGING</p>
            <h1 id="chat-title">One-to-one chat</h1>
          </div>
          <span className={`chat-status${connected ? ' chat-status--connected' : ''}`} role="status">
            <span />
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </header>

        {activeUserId && (
          <button className="chat-change-user" type="button" onClick={changeUser}>
            Change user
          </button>
        )}

        {!activeUserId ? (
          <form className="chat-connect" onSubmit={connectToChat}>
            <label htmlFor="chat-user-id">Your user ID</label>
            <input
              id="chat-user-id"
              type="text"
              placeholder="Enter your MongoDB user ID"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              required
            />
            <p>Use your account’s 24-character MongoDB ID to connect and receive messages.</p>
            <button type="submit" className="chat-button">Connect to chat</button>
          </form>
        ) : (
          <>
            <p className="chat-self">Connected as <code>{activeUserId}</code></p>
            <label className="chat-field-label" htmlFor="chat-receiver-id">Receiver user ID</label>
            <input
              id="chat-receiver-id"
              className="chat-input"
              type="text"
              placeholder="Enter receiver user ID"
              value={receiverId}
              onChange={(event) => setReceiverId(event.target.value)}
            />

            <div className="chat-messages" aria-live="polite">
              {messages.length === 0 ? (
                <p className="chat-empty">No messages yet. Send a message to get started.</p>
              ) : (
                messages.map((message) => (
                  <article
                    className={`chat-message${message.senderId === activeUserId ? ' chat-message--sent' : ''}`}
                    key={message._id}
                  >
                    <p>{message.content}</p>
                    <time dateTime={message.createdAt}>
                      {new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    </time>
                  </article>
                ))
              )}
            </div>

            <form className="chat-compose" onSubmit={sendMessage}>
              <label className="visually-hidden" htmlFor="chat-message">Type your message</label>
              <input
                id="chat-message"
                type="text"
                placeholder="Type your message..."
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={2000}
                disabled={!connected}
              />
              <button type="submit" className="chat-button" disabled={!connected || !receiverId.trim() || !content.trim()}>
                Send
              </button>
            </form>
          </>
        )}

        {error && <p className="chat-error" role="alert">{error}</p>}
      </section>
    </main>
  )
}

export default Chat
