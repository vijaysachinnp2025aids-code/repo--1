const API_URL = 'https://fakestoreapi.com/products'

async function requestJson(url) {
  let response
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) })
  } catch (error) {
    throw new Error(`Fake Store API request failed: ${error.message}`)
  }

  if (!response.ok) {
    const error = new Error(`Fake Store API returned ${response.status}`)
    error.statusCode = response.status
    throw error
  }

  try {
    return await response.json()
  } catch (error) {
    throw new Error(`Fake Store API returned invalid JSON: ${error.message}`)
  }
}

function mapProduct(product) {
  if (
    !product ||
    !Number.isInteger(Number(product.id)) ||
    typeof product.title !== 'string' ||
    typeof product.category !== 'string' ||
    typeof product.description !== 'string' ||
    !Number.isFinite(Number(product.price)) ||
    typeof product.image !== 'string'
  ) {
    throw new Error('Fake Store API returned a product with an invalid shape')
  }

  const rating = Number(product.rating?.rate)
  const reviewCount = Number(product.rating?.count)

  return {
    id: String(product.id),
    name: product.title.trim(),
    category: product.category,
    price: Number(product.price),
    currency: 'USD',
    rating: Number.isFinite(rating) ? rating : 0,
    reviewCount: Number.isInteger(reviewCount) ? reviewCount : 0,
    description: product.description,
    images: [product.image],
    colors: [],
    features: [],
  }
}

async function getProducts() {
  const products = await requestJson(`${API_URL}?limit=3`)
  if (!Array.isArray(products)) {
    throw new Error('Fake Store API did not return a product list')
  }
  return products.map(mapProduct)
}

async function getProductById(id) {
  if (!/^\d+$/.test(String(id))) {
    return null
  }

  try {
    const product = await requestJson(`${API_URL}/${id}`)
    if (!product || Object.keys(product).length === 0) {
      return null
    }
    return mapProduct(product)
  } catch (error) {
    if (error.statusCode === 404) {
      return null
    }
    throw error
  }
}

module.exports = { getProducts, getProductById }
