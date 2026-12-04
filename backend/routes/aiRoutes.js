const express = require('express')
const { chat } = require('../controllers/aiController')
const aiRateLimit = require('../middleware/aiRateLimit')

const router = express.Router()

router.post('/chat', aiRateLimit, chat)

module.exports = router
