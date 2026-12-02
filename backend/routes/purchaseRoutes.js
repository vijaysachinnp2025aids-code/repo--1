const express = require('express')
const { createPurchase } = require('../controllers/ProductController')

const router = express.Router()

router.post('/', createPurchase)

module.exports = router
