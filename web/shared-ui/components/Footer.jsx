import { ArrowUpRight, Instagram } from 'lucide-react';

export default function Footer({ onNewsletter }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a className="wordmark wordmark--footer" href="#">
            <span className="wordmark__crown">✳</span><span className="wordmark__name">MALIK'S</span><span className="wordmark__sub">KURTA KING</span>
          </a>
          <p>Rooted in tradition. Made for the moments that matter.</p>
          <a className="social-link" href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={16} /> Follow our story <ArrowUpRight size={14} /></a>
        </div>
        <div className="footer-column"><h3>Explore</h3><a href="#shop">New arrivals</a><a href="#shop">Kurtas</a><a href="#shop">Kurta sets</a><a href="#shop">Wedding edit</a></div>
        <div className="footer-column"><h3>We can help</h3><a href="#help">Contact us</a><a href="#help">Shipping & returns</a><a href="#help">Size guide</a><a href="#help">FAQs</a></div>
        <div className="footer-newsletter">
          <h3>A little something in your inbox.</h3>
          <p>New drops, thoughtful stories, and 10% off your first order.</p>
          <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); onNewsletter(event.currentTarget.email.value); event.currentTarget.reset(); }}>
            <input name="email" type="email" placeholder="Your email address" aria-label="Your email address" required />
            <button type="submit" aria-label="Subscribe"><ArrowUpRight size={19} /></button>
          </form>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Malik's Kurta King</span><span>Made with intention in India</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></div>
    </footer>
  );
}
