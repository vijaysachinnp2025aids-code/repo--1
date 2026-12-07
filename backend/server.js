require('dotenv').config({ path: require('path').join(__dirname, '.env') })

const express = require('express')
const http = require('node:http')
const mongoose = require('mongoose')
const { Server } = require('socket.io')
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

const server = http.createServer(app)
const io = new Server(server, {
  maxHttpBufferSize: 1e6,
})

io.use((socket, next) => {
  const userId = socket.handshake.auth?.userId
  if (!mongoose.isValidObjectId(userId)) {
    return next(new Error('A valid user ID is required to connect to chat'))
  }
  socket.data.userId = String(userId)
  next()
})

io.on('connection', (socket) => {
  socket.join(socket.data.userId)
  socket.data.messageWindow = { count: 0, resetAt: Date.now() + 60 * 1000 }

  socket.on('send_message', (payload, acknowledge) => {
    const reply = typeof acknowledge === 'function' ? acknowledge : () => {}
    const receiverId = payload?.receiverId
    const content = typeof payload?.content === 'string' ? payload.content.trim() : ''
    const now = Date.now()

    if (socket.data.messageWindow.resetAt <= now) {
      socket.data.messageWindow = { count: 0, resetAt: now + 60 * 1000 }
    }
    if (socket.data.messageWindow.count >= 30) {
      return reply({ success: false, message: 'You are sending messages too quickly. Please wait a moment.' })
    }

    if (!mongoose.isValidObjectId(receiverId)) {
      return reply({ success: false, message: 'Enter a valid receiver user ID.' })
    }
    if (!content || content.length > 2000) {
      return reply({ success: false, message: 'Messages must be between 1 and 2000 characters.' })
    }
    if (!io.sockets.adapter.rooms.has(String(receiverId))) {
      return reply({ success: false, message: 'That user is not connected right now.' })
    }

    const message = {
      _id: new mongoose.Types.ObjectId().toString(),
      senderId: socket.data.userId,
      receiverId: String(receiverId),
      content,
      createdAt: new Date().toISOString(),
    }

    socket.data.messageWindow.count += 1
    io.to(message.receiverId).emit('receive_message', message)
    reply({ success: true, message })
  })
})

function startServer() {
  const port = process.env.PORT || 3000
  server.listen(port, () => {
    console.log(`Server listening on port ${port}.`)
  })

  connectDB().catch((error) => {
    console.error('MongoDB connection failed; API is running without database access:', error.message)
  })
}

startServer()
