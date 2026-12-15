import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, ChevronDown, Heart, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Trash2, Truck, X } from 'lucide-react';
import Header from '../shared-ui/components/Header.jsx';
import Footer from '../shared-ui/components/Footer.jsx';
import Button from '../shared-ui/components/Button.jsx';
import Badge from '../shared-ui/components/Badge.jsx';
import Input from '../shared-ui/components/Input.jsx';
import Modal from '../shared-ui/components/Modal.jsx';
import AccountModal from './components/AccountModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import OrderConfirmationModal from './components/OrderConfirmationModal.jsx';
import { apiRequest } from './services/api.js';
import { products } from '../../shared/products.js';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../../shared/storePolicy.js';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function readStoredJson(key, fallback) {
  const stored = window.localStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error(`Unable to read saved ${key} data.`, error);
    window.localStorage.removeItem(key);
    return fallback;
  }
}

function readSession() {
  const stored = window.sessionStorage.getItem('mkk-session-v1');
  if (!stored) return null;
  try {
    const session = JSON.parse(stored);
    if (session?.token && session?.user?.id && session?.user?.email) return session;
  } catch (error) {
    console.error('Unable to restore the saved customer session.', error);
  }
  window.sessionStorage.removeItem('mkk-session-v1');
  return null;
}

function ProductCard({ product, isFavorite, onFavorite, onAdd, onOpenDetails }) {
  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        <button className="product-card__image-button" onClick={() => onOpenDetails(product)} aria-label={`View details for ${product.name}`}>
          <img className="product-card__image" src={product.image} alt={product.name} loading="lazy" />
        </button>
        {product.tag && <Badge className="product-tag">{product.tag}</Badge>}
        <button className={`favorite-button ${isFavorite ? 'favorite-button--active' : ''}`} aria-pressed={isFavorite} onClick={() => onFavorite(product.id)} aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}>
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-add" onClick={() => onAdd(product, 'M')}><Plus size={16} /> Quick add · M</button>
      </div>
      <div className="product-card__info">
        <div><h3><button className="product-card__title" onClick={() => onOpenDetails(product)}>{product.name}</button></h3><p>{product.color}</p></div><strong>{money(product.price)}</strong>
      </div>
    </article>
  );
}

function ProductDetailsModal({ product, onClose, onAdd }) {
  const [selectedSize, setSelectedSize] = useState(product.sizes.includes('M') ? 'M' : product.sizes[0]);

  return (
    <Modal open onClose={onClose} title={product.name} className="product-details-modal">
      <div className="product-details">
        <img src={product.image} alt={product.name} />
        <div className="product-details__content">
          {product.tag && <Badge className="product-tag-inline">{product.tag}</Badge>}
          <p className="eyebrow">{product.color} · {product.category}</p>
          <strong className="product-details__price">{money(product.price)}</strong>
          <p className="product-details__description">{product.description}</p>
          <fieldset className="product-size-picker">
            <legend>Select size</legend>
            <div>{product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                className={selectedSize === size ? 'product-size--selected' : ''}
                aria-pressed={selectedSize === size}
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </button>
            ))}</div>
          </fieldset>
          <Button className="product-details__add" onClick={() => { onAdd(product, selectedSize); onClose(); }}>
            Add size {selectedSize} to bag <Plus size={17} />
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CartPanel({ cart, onClose, onQuantity, onRemove, onCheckout }) {
  const items = Object.values(cart);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  return (
    <div className="cart-overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="cart-panel__header"><div><p className="eyebrow">YOUR EDIT</p><h2>Shopping bag <span>({items.reduce((count, item) => count + item.quantity, 0)})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Close bag"><X size={21} /></button></div>
        {items.length === 0 ? <div className="empty-cart"><ShoppingBag size={34} strokeWidth={1.2} /><h3>Your bag is taking a breather.</h3><p>Find something beautiful for your next moment.</p><Button onClick={onClose}>Explore the collection</Button></div> : <>
          <div className="shipping-note"><Truck size={16} /> {subtotal >= FREE_SHIPPING_THRESHOLD ? 'You have complimentary shipping!' : `You're ${money(FREE_SHIPPING_THRESHOLD - subtotal)} away from complimentary shipping`}</div>
          <div className="cart-items">{Object.entries(cart).map(([cartKey, { product, size, quantity }]) => <div className="cart-item" key={cartKey}>
            <img src={product.image} alt="" /><div className="cart-item__detail"><h3>{product.name}</h3><p>{product.color} · {size}</p><div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => onQuantity(cartKey, -1)}><Minus size={13} /></button><span>{quantity}</span><button disabled={quantity >= 10} aria-label={`Increase ${product.name} quantity`} onClick={() => onQuantity(cartKey, 1)}><Plus size={13} /></button></div><button className="cart-item__remove" onClick={() => onRemove(cartKey)}><Trash2 size={14} /> Remove product</button></div><strong>{money(product.price * quantity)}</strong>
          </div>)}</div>
          <div className="cart-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="cart-summary__shipping"><span>Delivery</span><strong>{shippingFee ? money(shippingFee) : 'Complimentary'}</strong></div><div className="cart-summary__total"><span>Total</span><strong>{money(subtotal + shippingFee)}</strong></div><p>Cash on delivery · No online payment is collected.</p><Button className="checkout-button" onClick={onCheckout}>Continue to checkout <ArrowRight size={17} /></Button><small>Payment is due when your order arrives.</small></div>
        </>}
      </aside>
    </div>
  );
}

export default function App() {
  const [category, setCategory] = useState('New arrivals');
  const [sort, setSort] = useState('Featured');
  const [favorites, setFavorites] = useState(() => {
    const saved = readStoredJson('mkk-favorites-v1', []);
    return Array.isArray(saved) ? saved.filter((id) => products.some((product) => product.id === id)) : [];
  });
  const [cart, setCart] = useState(() => {
    const saved = readStoredJson('mkk-bag-v1', {});
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).flatMap(([key, item]) => {
      const product = products.find((candidate) => candidate.id === item?.product?.id);
      if (!product || !product.sizes.includes(item.size) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) return [];
      return [[key, { product, size: item.size, quantity: item.quantity }]];
    }));
  });
  const [session, setSession] = useState(readSession);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState('all');
  const [toast, setToast] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmationOrder, setConfirmationOrder] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('mkk-bag-v1', JSON.stringify(cart));
    } catch (error) {
      console.error('Unable to save the shopping bag in this browser.', error);
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem('mkk-favorites-v1', JSON.stringify(favorites));
    } catch (error) {
      console.error('Unable to save favorites in this browser.', error);
    }
  }, [favorites]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (category === 'Kurtas' || category === 'Sets' || category === 'Wedding edit') {
      result = result.filter((product) => category === 'Wedding edit' ? product.category === 'Wedding edit' : category === 'Sets' ? product.category === 'Sets' || product.category === 'Wedding edit' : product.category === 'Kurtas');
    } else if (category === 'Sale') {
      result = result.filter((product) => product.price < 3000);
    } else if (category === 'Favorites') {
      result = result.filter((product) => favorites.includes(product.id));
    }
    if (priceFilter === 'under-3000') result = result.filter((product) => product.price < 3000);
    if (priceFilter === '3000-plus') result = result.filter((product) => product.price >= 3000);
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((product) => `${product.name} ${product.color} ${product.category}`.toLowerCase().includes(term));
    }
    if (sort === 'Price: low to high') result = [...result].sort((a, b) => a.price - b.price);
    if (sort === 'Price: high to low') result = [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [category, favorites, priceFilter, searchTerm, sort]);

  const visibleProducts = showAll ? filteredProducts : filteredProducts.slice(0, 4);
  const cartCount = Object.values(cart).reduce((count, item) => count + item.quantity, 0);
  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  };
  const addToCart = (product, size = 'M') => {
    const cartKey = `${product.id}-${size}`;
    if ((cart[cartKey]?.quantity || 0) >= 10) {
      notify('You can add up to 10 of the same size to your bag.');
      return;
    }
    setCart((current) => ({ ...current, [cartKey]: { product, size, quantity: (current[cartKey]?.quantity || 0) + 1 } }));
    notify(`${product.name} · size ${size} added to your bag`);
  };
  const changeQuantity = (cartKey, amount) => {
    const item = cart[cartKey];
    if (!item) return;
    if (amount > 0 && item.quantity >= 10) {
      notify('You can add up to 10 of the same size to your bag.');
      return;
    }
    setCart((current) => {
    const nextQuantity = current[cartKey].quantity + amount;
    if (nextQuantity <= 0) {
      const next = { ...current };
      delete next[cartKey];
      return next;
    }
    return { ...current, [cartKey]: { ...current[cartKey], quantity: nextQuantity } };
    });
  };
  const removeFromCart = (cartKey) => {
    const item = cart[cartKey];
    if (!item) return;
    setCart((current) => {
      const next = { ...current };
      delete next[cartKey];
      return next;
    });
    notify(`${item.product.name} · size ${item.size} removed from your bag`);
  };
  const toggleFavorite = (id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const handleNavigate = (nextCategory) => {
    if (nextCategory === 'Account') {
      setAuthIntent(false);
      if (session) setAccountOpen(true);
      else setAuthOpen(true);
      return;
    }
    setCategory(nextCategory);
    setSearchTerm('');
    setPriceFilter('all');
    setShowAll(true);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };
  const handleAuthentication = (result) => {
    const nextSession = { token: result.token, user: result.user };
    setSession(nextSession);
    try {
      window.sessionStorage.setItem('mkk-session-v1', JSON.stringify(nextSession));
    } catch (error) {
      console.error('Unable to keep this customer session in the browser.', error);
      notify('You are signed in, but this browser could not save the session.');
    }
    setAuthOpen(false);
    if (authIntent) {
      setCheckoutError('');
      setCheckoutOpen(true);
    } else {
      setAccountOpen(true);
    }
    setAuthIntent(false);
    notify(`Welcome${result.user.name ? `, ${result.user.name}` : ' back'}!`);
  };
  const handleSignOut = () => {
    window.sessionStorage.removeItem('mkk-session-v1');
    setSession(null);
    setAccountOpen(false);
    notify('You have signed out.');
  };
  const beginCheckout = () => {
    if (!cartCount) return;
    setCartOpen(false);
    setCheckoutError('');
    if (!session) {
      setAuthIntent(true);
      setAuthOpen(true);
      return;
    }
    setCheckoutOpen(true);
  };
  const placeOrder = async (shippingAddress) => {
    setCheckoutSubmitting(true);
    setCheckoutError('');
    try {
      const result = await apiRequest('/api/v1/orders', {
        token: session.token,
        method: 'POST',
        body: JSON.stringify({
          items: Object.values(cart).map(({ product, size, quantity }) => ({ productId: product.id, size, quantity })),
          shippingAddress,
        }),
      });
      setCart({});
      setCheckoutOpen(false);
      setConfirmationOrder(result.order);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Unable to place your order right now.');
    } finally {
      setCheckoutSubmitting(false);
    }
  };
  const openHelp = (topic) => {
    document.getElementById('help')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => document.getElementById(topic)?.focus(), 350);
  };

  return (
    <div className="app-shell">
      <Header cartCount={cartCount} onCartOpen={() => setCartOpen(true)} onSearch={() => { setSearchOpen(true); setTimeout(() => document.getElementById('product-search')?.focus(), 0); }} onNavigate={handleNavigate} activeCategory={category} />
      <main>
        <section className="hero">
          <img className="hero__image" src="/public-storefront/assets/noor-set-photo.jpg" alt="" />
          <div className="hero__veil" />
          <div className="hero__content">
            <p className="eyebrow hero__eyebrow"><span /> THE EVERYDAY HEIRLOOM</p>
            <h1 className="font-display">Tradition,<br /><em>tailored for you.</em></h1>
            <p className="hero__copy">Thoughtful Indian wear, made for the stories you haven't told yet.</p>
            <Button className="hero__cta" onClick={() => handleNavigate('New arrivals')}>Discover the collection <ArrowRight size={17} /></Button>
            <div className="hero__caption"><span>01</span><span className="hero__caption-line" /><span>MADE TO BE KEPT</span></div>
          </div>
          <div className="hero__side-note">CLOTHED IN CULTURE · SINCE 1998</div>
        </section>

        <section className="promise-strip" aria-label="Our promises">
          <div><Sparkles size={17} /><span>Made with intention</span></div><span className="promise-dot">✳</span>
          <div><span className="promise-icon">✴</span><span>Craft-led, always</span></div><span className="promise-dot">✳</span>
          <div><Truck size={17} /><span>Delivered with care</span></div><span className="promise-dot">✳</span>
          <div><Check size={17} /><span>Thoughtful customer care</span></div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div><p className="eyebrow">THE GOOD THINGS</p><h2>A little more <em>you.</em></h2><p className="section-subtitle">Pieces for wherever the day takes you.</p></div>
            <a href="#shop" className="text-link" onClick={(event) => { event.preventDefault(); setCategory('New arrivals'); setPriceFilter('all'); setSearchTerm(''); setShowAll(true); }}>View the collection <ArrowRight size={16} /></a>
          </div>
          <div className="category-pills">
            {['New arrivals', 'Kurtas', 'Sets', 'Wedding edit', 'Sale', ...(favorites.length ? ['Favorites'] : [])].map((item) => <button key={item} className={`category-pill ${category === item ? 'category-pill--active' : ''}`} onClick={() => { setCategory(item); setSearchTerm(''); setPriceFilter('all'); setShowAll(false); }}>{item}</button>)}
          </div>
          <div className="catalogue-toolbar">
            <span>{category === 'Favorites' ? `${filteredProducts.length} saved pieces` : `${filteredProducts.length} thoughtfully made pieces`}</span>
            <div className="catalogue-toolbar__actions">
              <button className="mobile-filter" aria-expanded={filtersOpen} aria-controls="price-filters" onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={15} /> Filter</button>
              <label className="sort-control"><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select><ChevronDown size={14} /></label>
            </div>
          </div>
          {filtersOpen && <div className="filter-popover" id="price-filters" role="group" aria-label="Filter by price">
            <span>Price range</span>
            {[['all', 'All prices'], ['under-3000', 'Under ₹3,000'], ['3000-plus', '₹3,000 and above']].map(([value, label]) => <button key={value} type="button" className={priceFilter === value ? 'filter-choice filter-choice--active' : 'filter-choice'} aria-pressed={priceFilter === value} onClick={() => { setPriceFilter(value); setShowAll(true); }}>{label}</button>)}
            <button type="button" className="filter-clear" onClick={() => { setPriceFilter('all'); setCategory('New arrivals'); setShowAll(true); }}>Clear filters</button>
          </div>}
          {filteredProducts.length > 0 ? <div className="product-grid">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} isFavorite={favorites.includes(product.id)} onFavorite={toggleFavorite} onAdd={addToCart} onOpenDetails={setSelectedProduct} />)}
          </div> : <div className="no-products"><Heart size={25} /><h3>{category === 'Favorites' ? 'Your favorites will feel right at home here.' : 'No pieces found just yet.'}</h3><p>{category === 'Favorites' ? 'Tap the heart on anything you love to save it.' : 'Try a different search or explore another collection.'}</p><Button variant="outline" onClick={() => { setCategory('New arrivals'); setSearchTerm(''); }}>Explore new arrivals</Button></div>}
          {!showAll && filteredProducts.length > visibleProducts.length && <div className="load-more"><Button variant="outline" onClick={() => setShowAll(true)}>Show me more <ArrowDown size={15} /></Button></div>}
        </section>

        <section className="story-banner" id="our-story">
          <div className="story-banner__image"><img src="/public-storefront/assets/gulmohar-kurta-photo.jpg" alt="Man wearing a royal blue kurta outdoors" loading="lazy" /></div>
          <div className="story-banner__content"><p className="eyebrow">A THING OF MANY HANDS</p><h2>Good clothes.<br /><em>Good hands.</em></h2><p>Every thread carries a little of the person who made it. We work with India's craft communities to bring you pieces made slowly, and made to last.</p><a className="text-link" href="#our-story">Get to know our craft <ArrowRight size={16} /></a><span className="story-banner__ornament">✳</span></div>
        </section>

        <section className="occasion-section"><div><p className="eyebrow">A NOTE FOR THE BIG DAYS</p><h2>For the <em>long-awaited</em><br />and the last-minute.</h2><p>Celebration-ready, without ever trying too hard.</p><Button variant="outline" onClick={() => handleNavigate('Wedding edit')}>Explore the occasion edit <ArrowRight size={16} /></Button></div><img src="/public-storefront/assets/mehfil-set-photo.jpg" alt="Man wearing an olive-green embroidered kurta at a festive event" loading="lazy" /></section>

        <section className="quote-section"><span className="quote-mark">“</span><blockquote>It feels like wearing a story my mother would tell.</blockquote><p>ANANYA S. &nbsp;·&nbsp; A NOTE FROM OUR COMMUNITY</p><div className="quote-dots"><span /><span /><span /></div></section>

        <section className="help-section" id="help">
          <div className="help-section__heading"><p className="eyebrow">HERE FOR THE DETAILS</p><h2>A little help, <em>with care.</em></h2><p>Everything you need to choose well and know what happens next.</p></div>
          <div className="help-list">
            <details className="help-item" id="size-guide" tabIndex="-1"><summary>How do I choose my size?</summary><p>Open a product to see the sizes available for that piece. If you are between sizes, choose the fit you usually prefer; garment-specific measurements are not yet listed, so we avoid guessing a size for you.</p></details>
            <details className="help-item" id="shipping" tabIndex="-1"><summary>What does delivery cost?</summary><p>Delivery is complimentary on orders of ₹{FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')} or more. Orders below that amount have a {money(STANDARD_SHIPPING_FEE)} delivery fee, shown before you place your order.</p></details>
            <details className="help-item" id="returns" tabIndex="-1"><summary>How do I get help with an order?</summary><p>Sign in and open My account to see your order number, delivery address, status, and payment details. Keep the order number handy when requesting help.</p></details>
            <details className="help-item" id="faqs" tabIndex="-1"><summary>When do I pay?</summary><p>Orders currently use cash on delivery. Payment is due when your order arrives; this website does not collect card or online payments.</p></details>
            <details className="help-item" id="contact" tabIndex="-1"><summary>How can I contact the store?</summary><p>For order-related information, sign in to your account and open your orders. A direct customer-support contact channel is not configured on this website yet.</p></details>
            <details className="help-item" id="privacy" tabIndex="-1"><summary>Privacy</summary><p>Your account details and delivery address are used to sign in, place orders, and show your order history. Newsletter signup is optional.</p></details>
            <details className="help-item" id="terms" tabIndex="-1"><summary>Terms</summary><p>Product prices, available sizes, and delivery charges are shown before an order is placed. Placing an order creates a cash-on-delivery order; payment remains due when it arrives.</p></details>
          </div>
        </section>
      </main>
      <Footer onNavigate={handleNavigate} onHelp={openHelp} onNewsletter={async (email) => {
        const result = await apiRequest('/api/v1/newsletter/subscribe', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setNewsletterMessage(result.message);
        notify(result.message);
      }} />

      {selectedProduct && <ProductDetailsModal key={selectedProduct.id} product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={addToCart} />}
      {searchOpen && <div className="search-bar" role="search"><Search size={18} /><Input id="product-search" value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCategory('New arrivals'); setShowAll(true); }} placeholder="Find your next favourite..." aria-label="Search products" /><button className="icon-button" onClick={() => { setSearchOpen(false); setSearchTerm(''); }} aria-label="Close search"><X size={19} /></button></div>}
      {cartOpen && <CartPanel cart={cart} onClose={() => setCartOpen(false)} onQuantity={changeQuantity} onRemove={removeFromCart} onCheckout={beginCheckout} />}
      <Modal open={Boolean(newsletterMessage)} onClose={() => setNewsletterMessage('')} title="A good thing, indeed."><div className="newsletter-success"><span><Check size={22} /></span><p>{newsletterMessage}</p><Button onClick={() => setNewsletterMessage('')}>Lovely, thanks</Button></div></Modal>
      {authOpen && <AuthModal checkoutIntent={authIntent} onClose={() => { setAuthOpen(false); setAuthIntent(false); }} onAuthenticated={handleAuthentication} />}
      {accountOpen && session && <AccountModal session={session} onClose={() => setAccountOpen(false)} onSignOut={handleSignOut} onContinueShopping={() => { setAccountOpen(false); handleNavigate('New arrivals'); }} />}
      {checkoutOpen && session && <CheckoutModal user={session.user} cart={cart} onClose={() => setCheckoutOpen(false)} onPlaceOrder={placeOrder} submitting={checkoutSubmitting} error={checkoutError} />}
      {confirmationOrder && <OrderConfirmationModal order={confirmationOrder} onClose={() => setConfirmationOrder(null)} onViewOrders={() => { setConfirmationOrder(null); setAccountOpen(true); }} />}
      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
    </div>
  );
}
