import { Link, useLocation } from 'react-router-dom'

const FEATURED_PRODUCT = '/products/studio-pro-headphones'

function SiteHeader() {
  const { pathname } = useLocation()
  const onProductPage = pathname.startsWith('/products/')

  return (
    <>
      <div className="announcement">
        <span>Complimentary shipping on orders over $100</span>
        <span className="announcement__right">Thoughtful sound. Made to move.</span>
      </div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Forma home">
          <span className="brand__mark" aria-hidden="true">f.</span>
          <span>forma<span className="brand__dot">.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className={!onProductPage ? 'main-nav__active' : ''} to="/#products">Shop</Link>
          <Link to="/#story">Our story</Link>
          <a href="mailto:hello@forma.audio">Support</a>
        </nav>
        <Link className="bag-button" to={FEATURED_PRODUCT} aria-label="View product details">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l1 13H4L5 8Z" />
            <path d="M9 9V6a3 3 0 0 1 6 0v3" />
          </svg>
          <span>Shop</span>
        </Link>
      </header>
    </>
  )
}

export default SiteHeader
