const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const corsOrigin = require('./config/cors')

const app = express()

app.use(cors({ origin: corsOrigin }))

const students = [
  { id: 1, name: 'test_user1', dept: 'AIDS' },
  { id: 2, name: 'test_user2', dept: 'AIDS' },
  { id: 3, name: 'test_user3', dept: 'AI/ML' },
  { id: 4, name: 'test_user4', dept: 'AI/ML' },
]

app.use(express.json())
app.use('/tasks', require('./routes/taskRoutes'))
app.use('/api/products', require('./routes/productRoutes'))
app.use('/api/purchases', require('./routes/purchaseRoutes'))
app.use('/api/ai', require('./routes/aiRoutes'))

app.get('/getStudents', (_request, response) => {
  response.status(200).json({
    success: true,
    data: students,
  })
})

app.get('/getStudents/:id', (request, response) => {
  const studentId = Number(request.params.id)
  const student = students.find((item) => item.id === studentId)

  if (!Number.isInteger(studentId) || !student) {
    return response.status(400).json({
      success: false,
      message: 'Student not found',
    })
  }

  response.status(200).json({
    success: true,
    data: student,
  })
})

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

module.exports = app
