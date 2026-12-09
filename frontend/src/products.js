import { apiUrl } from './api.js'

const FAKE_STORE_API_URL = 'https://fakestoreapi.com/products'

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
    throw new Error('Fake Store API returned a product with an invalid shape.')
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

async function fetchFakeStoreProducts(signal) {
  const response = await fetch(FAKE_STORE_API_URL, { signal })
  if (!response.ok) {
    throw new Error(`Fake Store API returned HTTP ${response.status}.`)
  }

  const products = await response.json()
  if (!Array.isArray(products)) {
    throw new Error('Fake Store API did not return a product list.')
  }
  return products.map(mapProduct)
}

async function fetchFakeStoreProduct(id, signal) {
  if (!/^\d+$/.test(String(id))) return null

  const response = await fetch(`${FAKE_STORE_API_URL}/${id}`, { signal })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`Fake Store API returned HTTP ${response.status}.`)
  }

  const product = await response.json()
  if (!product || Object.keys(product).length === 0) return null
  return mapProduct(product)
}

async function requestBackendData(path, signal, isValid, fallback) {
  let backendError
  try {
    const response = await fetch(apiUrl(path), { signal })
    if (!response.ok) {
      throw new Error(`Backend returned HTTP ${response.status}.`)
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) {
      throw new Error('Backend returned a non-JSON response.')
    }

    const result = await response.json()
    if (!isValid(result.data)) {
      throw new Error('Backend returned an invalid product response.')
    }
    return result.data
  } catch (error) {
    if (signal.aborted) throw error
    backendError = error
  }

  console.warn('Backend product request failed; trying Fake Store API directly:', backendError)
  return fallback()
}

export function getProducts(signal) {
  return requestBackendData('/api/products', signal, Array.isArray, () => fetchFakeStoreProducts(signal))
}

export function getProductById(id, signal) {
  return requestBackendData(
    `/api/products/${id}`,
    signal,
    (product) => Boolean(product && typeof product === 'object'),
    () => fetchFakeStoreProduct(id, signal),
  )
}
