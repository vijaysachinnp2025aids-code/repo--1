const configuredOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

module.exports = configuredOrigins.length > 0 ? configuredOrigins : '*'
