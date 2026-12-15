import { useState } from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';

export default function Footer({ onNewsletter, onNavigate, onHelp }) {
  const [newsletterError, setNewsletterError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleNewsletterSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.namedItem('email').value;
    setNewsletterError('');
    setIsSubmitting(true);

    try {
      await onNewsletter(email);
      form.reset();
    } catch (error) {
      setNewsletterError(error instanceof Error ? error.message : 'Unable to subscribe right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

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
        <div className="footer-column"><h3>Explore</h3>{[['New arrivals', 'New arrivals'], ['Kurtas', 'Kurtas'], ['Kurta sets', 'Sets'], ['Wedding edit', 'Wedding edit']].map(([label, category]) => <button key={category} type="button" className="footer-link" onClick={() => onNavigate(category)}>{label}</button>)}</div>
        <div className="footer-column"><h3>We can help</h3>{[['Contact us', 'contact'], ['Shipping information', 'shipping'], ['Size guide', 'size-guide'], ['FAQs', 'faqs']].map(([label, topic]) => <a key={topic} href={`#${topic}`} onClick={(event) => { event.preventDefault(); onHelp(topic); }}>{label}</a>)}</div>
        <div className="footer-newsletter">
          <h3>A little something in your inbox.</h3>
          <p>New drops, thoughtful stories, and notes from the studio.</p>
          <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
            <input name="email" type="email" placeholder="Your email address" aria-label="Your email address" autoComplete="email" maxLength={254} required />
            <button type="submit" aria-label={isSubmitting ? 'Subscribing' : 'Subscribe'} disabled={isSubmitting}><ArrowUpRight size={19} /></button>
          </form>
          {newsletterError && <p className="newsletter-form__error" role="alert">{newsletterError}</p>}
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Malik's Kurta King</span><span>Made with intention in India</span><div><a href="#privacy" onClick={(event) => { event.preventDefault(); onHelp('privacy'); }}>Privacy</a><a href="#terms" onClick={(event) => { event.preventDefault(); onHelp('terms'); }}>Terms</a></div></div>
    </footer>
  );
}
