import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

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
        const response = await fetch('/api/products', { signal: controller.signal })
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

  const featuredProduct = products[0]

  return (
    <main className="storefront home-page">
      <section className="home-hero" id="story">
        <div className="home-hero__copy">
          <span className="eyebrow"><span className="eyebrow__line" /> MADE FOR YOUR MOMENTS</span>
          <h1>Find your<br />own frequency.</h1>
          <p>Considered audio for the everyday. Thoughtfully designed to sound, feel, and live a little better.</p>
          <a className="home-hero__link" href="#products">Discover the collection <span aria-hidden="true">↓</span></a>
        </div>
        {featuredProduct && (
          <Link className="home-feature" to={`/products/${featuredProduct.id}`}>
            <img src={featuredProduct.images[0]} alt={featuredProduct.name} />
            <div className="home-feature__label">
              <span>THE STUDIO COLLECTION</span>
              <span aria-hidden="true">↗</span>
            </div>
          </Link>
        )}
        {!featuredProduct && !loading && !error && (
          <div className="home-hero__placeholder" aria-hidden="true">f.</div>
        )}
      </section>

      <section id="products" className="collection">
        <div className="collection__heading">
          <div>
            <span className="eyebrow"><span className="eyebrow__line" /> THE COLLECTION</span>
            <h2>Sound, thoughtfully made.</h2>
          </div>
          <span className="collection__count">{loading ? '…' : `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`}</span>
        </div>

        {loading && <p className="collection__message" aria-live="polite">Finding your next favorite…</p>}
        {error && <p className="collection__message collection__message--error" role="alert">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="collection__message">There are no products available right now. Check back soon.</p>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <Link className="product-card" key={product.id} to={`/products/${product.id}`}>
                <div className="product-card__image">
                  <img src={product.images[0]} alt={product.name} />
                  <span className="product-card__badge">Bestseller</span>
                  <span className="product-card__arrow" aria-hidden="true">↗</span>
                </div>
                <div className="product-card__info">
                  <div>
                    <span className="product-card__category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <span className="product-card__rating">★ {product.rating} <span>({product.reviewCount} reviews)</span></span>
                  </div>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
                <span className="product-card__details">View product details <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="home-footer">
        <span>forma<span className="brand__dot">.</span></span>
        <span>Good sound. Good things.</span>
        <span>© 2025 Forma Audio</span>
      </footer>
    </main>
  )
}

export default Home
