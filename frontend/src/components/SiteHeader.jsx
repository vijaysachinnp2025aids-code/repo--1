import { Link } from 'react-router-dom'

function SiteHeader() {
  return (
    <header className="store-header">
      <div className="store-header__inner">
        <Link className="store-brand" to="/" aria-label="My Store home">My Store</Link>
        <nav className="store-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/#products">Products</Link>
          <Link to="/#about">About</Link>
          <Link to="/#services">Services</Link>
          <Link to="/#register">Register</Link>
          <Link to="/chat">Chat</Link>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
