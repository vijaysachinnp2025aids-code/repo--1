const products = require('../data/products')
const Purchase = require('../models/Purchase')
const mongoose = require('mongoose')

function getProducts(_request, response) {
  response.json({ data: products })
}

function getProductById(request, response) {
  const product = products.find((item) => item.id === request.params.id)
  if (!product) {
    return response.status(404).json({ error: 'Product not found' })
  }
  response.json({ data: product })
}

async function createPurchase(request, response) {
  const { productId, quantity, color, customerName, email } = request.body
  const product = products.find((item) => item.id === productId)

  if (!product) {
    return response.status(400).json({ error: 'Select a valid product' })
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return response.status(400).json({ error: 'Quantity must be between 1 and 10' })
  }
  if (!product.colors.some((option) => option.name === color)) {
    return response.status(400).json({ error: 'Select a valid product color' })
  }
  if (typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.trim().length > 100) {
    return response.status(400).json({ error: 'Enter your name (2 to 100 characters)' })
  }
  if (
    typeof email !== 'string' ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return response.status(400).json({ error: 'Enter a valid email address' })
  }
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'Purchase service is unavailable because the database is disconnected' })
  }

  try {
    const purchase = await Purchase.create({
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
      color,
      total: product.price * quantity,
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
    })
    response.status(201).json({ data: purchase })
  } catch (error) {
    console.error('Error creating purchase:', error.message)
    if (error.name === 'ValidationError') {
      return response.status(400).json({ error: error.message })
    }
    response.status(500).json({ error: 'Unable to create purchase' })
  }
}

module.exports = { getProducts, getProductById, createPurchase }
