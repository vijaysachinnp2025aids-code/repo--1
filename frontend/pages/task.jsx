import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiUrl } from '../src/api.js'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function Icon({ name, size = 20 }) {
  const paths = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    headphones: <><path d="M3 14v-3a9 9 0 0 1 18 0v3" /><path d="M3 14h4v7H5a2 2 0 0 1-2-2v-5Zm18 0h-4v7h2a2 2 0 0 0 2-2v-5Z" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14m-7-7h14" />,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    truck: <><path d="M3 6h11v12H3z" /><path d="M14 10h4l3 3v5h-7z" /><circle cx="7.5" cy="18.5" r="1.5" /><circle cx="17.5" cy="18.5" r="1.5" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function ProductDetail() {
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedColor, setSelectedColor] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [loadingProduct, setLoadingProduct] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [purchase, setPurchase] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProduct() {
      try {
        const response = await fetch(apiUrl(`/api/products/${productId}`), {
          signal: controller.signal,
        })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.error || 'Unable to load this product.')
        }
        setProduct(result.data)
        setSelectedColor(result.data.colors[0]?.name ?? 'Standard')
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load this product.')
        }
      } finally {
        if (!controller.signal.aborted) setLoadingProduct(false)
      }
    }

    loadProduct()
    return () => controller.abort()
  }, [productId])

  const total = useMemo(() => (product ? product.price * quantity : 0), [product, quantity])

  async function placeOrder(event) {
    event.preventDefault()
    if (!product) return

    setError('')
    setSubmitting(true)
    try {
      const response = await fetch(apiUrl('/api/purchases'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          color: selectedColor,
          customerName,
          email,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'We could not place your order. Please try again.')
      }
      setPurchase(result.data)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not place your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingProduct) {
    return <main className="page-message" aria-live="polite">Loading product details…</main>
  }

  if (!product) {
    return (
      <main className="page-message page-message--error" role="alert">
        <h1>Product unavailable</h1>
        <p>{error || 'We could not load this product.'} Check that the backend is running and try again.</p>
      </main>
    )
  }

  return (
      <main id="product" className="storefront">
        <div className="breadcrumbs">
          <Link to="/#products">Shop</Link><Icon name="chevron" size={13} /><a href="#product">{product.category}</a>
          <Icon name="chevron" size={13} /><span>{product.name}</span>
        </div>

        <section className="product-layout" aria-label="Product details">
          <div className="gallery">
            <div className="gallery__main">
              <span className="product-badge">Bestseller</span>
              <img src={product.images[activeImage]} alt={`${product.name} in ${selectedColor}`} />
              <span className="gallery__index">{String(activeImage + 1).padStart(2, '0')} <span>/</span> {String(product.images.length).padStart(2, '0')}</span>
            </div>
            <div className="gallery__thumbs" aria-label="Product images">
              {product.images.map((image, index) => (
                <button
                  className={`gallery__thumb${activeImage === index ? ' gallery__thumb--active' : ''}`}
                  key={image}
                  type="button"
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={activeImage === index}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={image} alt="" />
                </button>
              ))}
              <p>Designed for your everyday.</p>
            </div>
          </div>

          <div className="product-info">
            <div className="eyebrow"><span className="eyebrow__line" /> SOUND, REIMAGINED</div>
            <h1>{product.name}</h1>
            <div className="rating">
              <span className="rating__stars" aria-label={`${product.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, index) => <Icon key={index} name="star" size={14} />)}
              </span>
              <span>{product.rating}</span><span className="rating__divider">/</span>
              <a href="#details">{product.reviewCount.toLocaleString()} reviews</a>
            </div>
            <p className="product-info__description">{product.description}</p>
            <div className="product-price">
              <strong>{formatPrice(product.price)}</strong>
              <span>or 4 interest-free payments of {formatPrice(product.price / 4)} with <b>afterpay</b></span>
            </div>

            {product.colors.length > 0 && (
              <div className="option-block">
                <div className="option-heading">
                  <span>Color</span>
                  <span className="option-heading__selected">{selectedColor}</span>
                </div>
                <div className="color-options">
                  {product.colors.map((color) => (
                    <button
                      className={`color-swatch${selectedColor === color.name ? ' color-swatch--selected' : ''}`}
                      key={color.name}
                      type="button"
                      aria-label={`Select ${color.name}`}
                      aria-pressed={selectedColor === color.name}
                      onClick={() => setSelectedColor(color.name)}
                    >
                      <span style={{ '--swatch-color': color.hex }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="option-block option-block--quantity">
              <div className="option-heading"><span>Quantity</span><span className="stock-note">In stock · ready to ship</span></div>
              <div className="quantity-control" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                  <Icon name="minus" size={16} />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= 10} onClick={() => setQuantity((value) => Math.min(10, value + 1))}>
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </div>

            <form className="checkout" onSubmit={placeOrder}>
              {purchase ? (
                <div className="order-success" role="status">
                  <span className="order-success__icon"><Icon name="check" size={19} /></span>
                  <div>
                    <strong>You're all set, {purchase.customerName.split(' ')[0]}.</strong>
                    <p>Order {purchase._id} is confirmed. A receipt is on its way to {purchase.email}.</p>
                  </div>
                  <button className="text-button" type="button" onClick={() => setPurchase(null)}>Place another order</button>
                </div>
              ) : (
                <>
                  <div className="checkout__fields">
                    <label>
                      <span>Your name</span>
                      <input autoComplete="name" name="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Alex Morgan" required minLength={2} maxLength={100} />
                    </label>
                    <label>
                      <span>Email address</span>
                      <input autoComplete="email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@example.com" required maxLength={254} />
                    </label>
                  </div>
                  <div className="checkout__total"><span>Order total</span><strong>{formatPrice(total)}</strong></div>
                  <button className="purchase-button" type="submit" disabled={submitting}>
                    <span>{submitting ? 'Placing your order…' : 'Place order'}</span>
                    {!submitting && <Icon name="chevron" size={17} />}
                  </button>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <p className="checkout__secure"><Icon name="lock" size={14} /> Secure checkout <span>·</span> Free shipping &amp; returns</p>
                </>
              )}
            </form>

            <div className="benefits">
              <div><Icon name="truck" size={19} /><span><b>Free shipping</b><small>On us, always</small></span></div>
              <div><Icon name="check" size={19} /><span><b>30-day trial</b><small>Love it or return it</small></span></div>
              <div><Icon name="lock" size={19} /><span><b>2-year warranty</b><small>We've got you covered</small></span></div>
            </div>
          </div>
        </section>

        {product.features.length > 0 && <section id="details" className="details-strip" aria-label="Product highlights">
          <div className="details-strip__intro">
            <span className="eyebrow"><span className="eyebrow__line" /> THE DETAILS</span>
            <h2>Every note,<br />exactly as it was meant.</h2>
          </div>
          {product.features.map((feature, index) => (
            <div className="feature" key={feature}>
              <span className="feature__number">0{index + 1}</span>
              <p>{feature}</p>
            </div>
          ))}
        </section>}

        <footer className="site-footer">
          <Link className="brand" to="/"><span className="brand__mark">f.</span><span>forma<span className="brand__dot">.</span></span></Link>
          <span>Good sound. Good things.</span>
          <span>© 2025 Forma Audio</span>
        </footer>
      </main>
  )
}

export default ProductDetail
