const WINDOW_MS = 15 * 60 * 1000
const MAX_REQUESTS = 10
const MAX_CLIENTS = 10000
const clientWindows = new Map()

function removeExpiredWindows(now) {
  for (const [ip, window] of clientWindows) {
    if (window.resetAt <= now) clientWindows.delete(ip)
  }
}

const cleanupTimer = setInterval(() => removeExpiredWindows(Date.now()), 60 * 1000)
cleanupTimer.unref()

function aiRateLimit(request, response, next) {
  const now = Date.now()
  const clientIp = request.ip || request.socket?.remoteAddress || 'unknown'
  let window = clientWindows.get(clientIp)

  if (!window || window.resetAt <= now) {
    if (clientWindows.size >= MAX_CLIENTS) {
      removeExpiredWindows(now)
      if (clientWindows.size >= MAX_CLIENTS) {
        return response.status(503).json({
          error: 'AI assistant is temporarily busy. Please try again shortly.',
        })
      }
    }

    window = { count: 0, resetAt: now + WINDOW_MS }
    clientWindows.set(clientIp, window)
  }

  const remaining = Math.max(0, MAX_REQUESTS - window.count)
  response.set('RateLimit-Limit', String(MAX_REQUESTS))
  response.set('RateLimit-Remaining', String(remaining))
  response.set('RateLimit-Reset', String(Math.ceil((window.resetAt - now) / 1000)))

  if (window.count >= MAX_REQUESTS) {
    response.set('Retry-After', String(Math.ceil((window.resetAt - now) / 1000)))
    return response.status(429).json({
      error: 'Too many AI requests. Please wait before trying again.',
    })
  }

  window.count += 1
  response.set('RateLimit-Remaining', String(MAX_REQUESTS - window.count))
  next()
}

module.exports = aiRateLimit
