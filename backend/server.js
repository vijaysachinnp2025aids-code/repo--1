require('dotenv').config({ path: require('path').join(__dirname, '.env') })

const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')

mongoose.set('bufferCommands', false)

const app = express()

app.use(express.json())
app.use('/tasks', require('./routes/taskRoutes'))
app.use('/api/products', require('./routes/productRoutes'))
app.use('/api/purchases', require('./routes/purchaseRoutes'))
app.use('/api/ai', require('./routes/aiRoutes'))

app.get('/api', (_request, response) => {
  response.send('Get api working')
})

app.get('/health', async (_request, response) => {
  try {
    await mongoose.connection.db.admin().ping()
    response.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('MongoDB health check failed:', error.message)
    response.status(503).json({ status: 'error', database: 'disconnected' })
  }
})

function startServer() {
  const port = process.env.PORT || 3000
  app.listen(port, () => {
    console.log(`Server listening on port ${port}.`)
  })

  connectDB().catch((error) => {
    console.error('MongoDB connection failed; API is running without database access:', error.message)
  })
}

startServer()
