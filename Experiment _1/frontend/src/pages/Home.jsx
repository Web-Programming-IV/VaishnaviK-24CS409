import { useState } from 'react'

const categories = [
  ['Power Tools', '⚡', 'Drills, grinders and saws'],
  ['Gardening', '🌿', 'Mowers and garden equipment'],
  ['Construction', '🏗️', 'Machines and heavy tools'],
  ['Cleaning', '🧹', 'Professional cleaning tools'],
  ['Home Appliances', '🏠', 'Useful household equipment'],
]

const products = [
  ['Electric Drill', '₹250', 'Coimbatore', 'Available', 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80'],
  ['Lawn Mower', '₹450', 'Chennai', 'Available', 'https://gogogarden.dk/images/blog/hvornaar-maa-man-slaa-graes-alt-om-regler-og-hensyn-til-din-graesplaene-og-naboerne-wide.png'],
  ['Power Saw', '₹350', 'Tiruppur', 'Available', 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=700&q=80'],
  ['Cleaning Machine', '₹300', 'Erode', 'Limited', 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=700&q=80'],
]

const faqs = [
  ['How do I rent a tool?', 'Search for a tool, view its details and contact the owner to confirm availability and rental terms.'],
  ['Can I rent tools near me?', 'Yes. Use the location information on each listing to find equipment available in your area.'],
  ['How can I list my tools?', 'Create a Seller account, prepare clear tool details and share your listing with nearby renters.'],
]

function Home() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <main>
      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="eyebrow">Local tools. Big possibilities.</span>
          <h1>Rent the Tools You Need, <em>When You Need Them.</em></h1>
          <p>Access quality tools from people near you and complete every project without the high cost of ownership.</p>
          <form className="search-bar" onSubmit={(event) => event.preventDefault()}>
            <span>⌕</span>
            <input aria-label="Search tools" placeholder="Search for drills, mowers, saws..." />
            <select aria-label="Location"><option>Coimbatore</option><option>Chennai</option><option>Tiruppur</option><option>Erode</option></select>
            <button type="submit">Explore Tools</button>
          </form>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading"><div><span className="eyebrow">Browse by category</span><h2>Popular Categories</h2></div><a href="#featured">View all tools →</a></div>
        <div className="category-grid">
          {categories.map(([name, icon, text]) => <article className="category-card" key={name}><span className="category-icon">{icon}</span><h3>{name}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="section" id="featured">
        <div className="section-heading"><div><span className="eyebrow">Handpicked for you</span><h2>Featured Tools</h2></div><a href="#featured">Explore more →</a></div>
        <div className="tool-grid">
          {products.map(([name, price, location, status, image]) => (
            <article className="tool-card" key={name}>
              <div className="tool-image"><img src={image} alt={name} /><span>{status}</span></div>
              <div className="tool-info"><h3>{name}</h3><p className="location">📍 {location}</p><div className="price-row"><strong>{price}<small>/ day</small></strong><button>View Details</button></div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section how-section">
        <span className="eyebrow">Simple and convenient</span><h2>How It Works</h2>
        <div className="steps">
          <article><span>1</span><h3>Explore Tools</h3><p>Search nearby tools by category, location or name.</p></article>
          <article><span>2</span><h3>Select Your Tool</h3><p>Compare features, price and availability.</p></article>
          <article><span>3</span><h3>Connect and Rent</h3><p>Contact the owner and arrange the rental.</p></article>
        </div>
      </section>

      <section className="section benefits" id="about">
        <div className="benefits-image" />
        <div className="benefits-copy">
          <span className="eyebrow">Why Choose GearShare</span><h2>Share tools. Save money. Build more.</h2>
          <div className="benefit">✓ <div><strong>Affordable Rental</strong><p>Pay only for the time you need a tool.</p></div></div>
          <div className="benefit">✓ <div><strong>Easy Access</strong><p>Discover quality tools in your local area.</p></div></div>
          <div className="benefit">✓ <div><strong>Local Tool Sharing</strong><p>Make better use of equipment already nearby.</p></div></div>
          <div className="benefit">✓ <div><strong>Convenient Experience</strong><p>Simple listings and direct local connections.</p></div></div>
        </div>
      </section>

      <section className="section testimonials">
        <span className="eyebrow">Customer Stories</span><h2>Trusted by Local Makers</h2>
        <div className="testimonial-grid">
          <blockquote><div className="stars">★★★★★</div><p>"GearShare made my home project affordable. I rented a drill for one day."</p><strong>Arun Kumar</strong><small>Coimbatore</small></blockquote>
          <blockquote><div className="stars">★★★★★</div><p>"A convenient platform for renting garden tools only when I need them."</p><strong>Meera Raj</strong><small>Chennai</small></blockquote>
          <blockquote><div className="stars">★★★★★</div><p>"My small contracting work is easier now with tools available nearby."</p><strong>Suriya B.</strong><small>Tiruppur</small></blockquote>
        </div>
      </section>

      <section className="section faq" id="faq">
        <div><span className="eyebrow">Need help?</span><h2>Frequently Asked Questions</h2></div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <article className={openFaq === index ? 'open' : ''} key={question}>
              <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{question}</span><b>{openFaq === index ? '−' : '+'}</b></button>
              {openFaq === index && <p>{answer}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Home
