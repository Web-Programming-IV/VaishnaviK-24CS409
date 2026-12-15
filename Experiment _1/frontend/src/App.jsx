import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function Header() {
  return (
    <>
      <div className="announcement">
        <span>Rent Smart. Save More. Share Better.</span>
      </div>

      <header className="navbar">
        <Link className="brand" to="/">
          <span className="brand-mark">⚙</span> GearShare
        </Link>

        <nav>
          <NavLink to="/">Home</NavLink>
          <a href="/#categories">Categories</a>
          <a href="/#featured">Explore Tools</a>
          <a href="/#about">About Us</a>
        </nav>

        <div className="nav-actions">
          <Link className="login-link" to="/login">Login</Link>
          <Link className="register-link" to="/register">Register</Link>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">⚙</span> GearShare
          </Link>
          <p>
            Local tool rental and sharing made simple,
            affordable and reliable.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <a href="/#categories">Categories</a>
          <a href="/#featured">Explore Tools</a>
          <a href="/#about">About Us</a>
        </div>

        <div>
          <h3>Contact</h3>
          <p>hello@gearshare.in</p>
        </div>
      </div>

      <div className="copyright">
        © 2026 GearShare. All rights reserved.
      </div>
    </footer>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Header />
              <Home />
              <Footer />
            </>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;