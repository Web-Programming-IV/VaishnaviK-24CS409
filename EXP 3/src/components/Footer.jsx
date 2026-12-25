import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">⚙</span> GearShare
          </Link>
          <p>
            Local tool rental and sharing made simple, affordable and reliable.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/tools">Explore Tools</Link>
          <a href="/#categories">Categories</a>
          <a href="/#about">About Us</a>
        </div>

        <div>
          <h3>Portals</h3>
          <Link to="/buyer/dashboard">Buyer Dashboard</Link>
          <Link to="/seller/dashboard">Seller Dashboard</Link>
          <Link to="/book">Book a Tool</Link>
        </div>

        <div>
          <h3>Contact</h3>
          <p>hello@gearshare.in</p>
          <p>Coimbatore, Tamil Nadu</p>
        </div>
      </div>

      <div className="copyright">
        © 2026 GearShare. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
