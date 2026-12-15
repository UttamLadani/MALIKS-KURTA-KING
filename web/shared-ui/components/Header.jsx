import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import Button from './Button.jsx';
import { FREE_SHIPPING_THRESHOLD } from '../../../shared/storePolicy.js';

export default function Header({ cartCount, onCartOpen, onSearch, onNavigate, activeCategory }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const categories = ['New arrivals', 'Kurtas', 'Sets', 'Wedding edit', 'Sale'];

  const navigate = (category) => {
    onNavigate(category);
    setMenuOpen(false);
  };

  return (
    <>
      <div className="announcement">
        <span>Complimentary shipping on orders of ₹{FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')} or more</span>
        <span className="announcement__right">Crafted with care · Made for every occasion</span>
      </div>
      <header className="site-header">
        <button className="icon-button mobile-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <a className="wordmark" href="#" onClick={(event) => { event.preventDefault(); navigate('New arrivals'); }}>
          <span className="wordmark__crown">✳</span>
          <span className="wordmark__name">MALIK'S</span>
          <span className="wordmark__sub">KURTA KING</span>
        </a>
        <nav className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`} aria-label="Main navigation">
          {categories.map((category) => (
            <button
              key={category}
              className={`nav-link ${activeCategory === category ? 'nav-link--active' : ''}`}
              onClick={() => navigate(category)}
            >
              {category}
            </button>
          ))}
          <span className="nav-utility-divider" />
          <button className="nav-link nav-link--utility" onClick={() => { onSearch(); setMenuOpen(false); }}>Search</button>
          <button className="nav-link nav-link--utility" onClick={() => navigate('Favorites')}>Saved pieces</button>
          <button className="nav-link nav-link--utility" onClick={() => navigate('Account')}>My account</button>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={onSearch}><Search size={20} /></button>
          <button className="icon-button header-account" aria-label="Account" onClick={() => onNavigate('Account')}><UserRound size={20} /></button>
          <button className="icon-button header-favorites" aria-label="Favorites" onClick={() => onNavigate('Favorites')}><Heart size={20} /></button>
          <Button className="bag-button" variant="plain" onClick={onCartOpen} aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={19} /><span className="bag-button__label">Bag</span><span className="bag-count">{cartCount}</span>
          </Button>
        </div>
      </header>
    </>
  );
}
