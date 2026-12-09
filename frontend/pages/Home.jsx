import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../src/api.js'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        const response = await fetch(apiUrl('/api/products'), { signal: controller.signal })
        const contentType = response.headers.get('content-type') || ''
        if (!contentType.includes('application/json')) {
          throw new Error('The products API returned a non-JSON response. Check that the backend is running and the /api proxy points to it.')
        }
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.error || 'Unable to load products.')
        }
        setProducts(result.data)
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load products.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  return (
    <main className="storefront shop-page">
      <section id="products" className="shop-collection">
        <p className="shop-collection__eyebrow">Our Collection</p>
        <h1>Shop products</h1>
        <p className="shop-collection__intro">Browse the latest picks from our store.</p>

        {loading && <p className="collection__message" aria-live="polite">Loading products…</p>}
        {error && <p className="collection__message collection__message--error" role="alert">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="collection__message">No products are available right now.</p>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="shop-grid">
            {products.map((product) => (
              <article className="shop-card" key={product.id}>
                <Link
                  className="shop-card__image"
                  to={`/products/${product.id}`}
                  aria-label={`View ${product.name}`}
                >
                  <img src={product.images[0]} alt={product.name} loading="lazy" />
                </Link>
                <div className="shop-card__body">
                  <p className="shop-card__category">{product.category}</p>
                  <h2>{product.name}</h2>
                  <p className="shop-card__description">{product.description}</p>
                  <div className="shop-card__bottom">
                    <span className="shop-card__price">{formatPrice(product.price)}</span>
                    <span className="shop-card__rating">★ {product.rating} <span>({product.reviewCount})</span></span>
                  </div>
                  <Link className="shop-card__button" to={`/products/${product.id}`}>
                    View product details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="shop-info" aria-label="About our store">
        <div id="about">
          <span className="shop-info__eyebrow">About</span>
          <h2>Everyday essentials, picked with care.</h2>
          <p>Explore practical, well-made pieces for your everyday life.</p>
        </div>
        <div id="services">
          <span className="shop-info__eyebrow">Services</span>
          <h2>Here to make shopping easy.</h2>
          <p>Questions about an order? Get in touch at <a href="mailto:hello@mystore.com">hello@mystore.com</a>.</p>
        </div>
        <div id="register">
          <span className="shop-info__eyebrow">Register</span>
          <h2>Stay in the loop.</h2>
          <p>New arrivals and store updates, all in one place.</p>
        </div>
      </section>

      <footer className="shop-footer">
        <span>My Store</span>
        <span>© 2025 My Store</span>
      </footer>
    </main>
  )
}

export default Home
