import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const COOKIE_SECRET = process.env.COOKIE_SECRET || 'dev-only-cookie-secret';

app.use(cookieParser(COOKIE_SECRET));
app.use(express.urlencoded({ extended: false }));
app.use('/public', express.static(path.join(__dirname, 'public')));

const currency = '₹';
const products = [
  { id: 'tee-classic-black', name: 'Classic Cotton Tee — Black', priceCents: 79900, image: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=70', category: 'T-Shirts' },
  { id: 'tee-relaxed-white', name: 'Relaxed Fit Tee — White', priceCents: 74900, image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=70', category: 'T-Shirts' },
  { id: 'denim-jacket-blue', name: 'Denim Jacket — Indigo', priceCents: 249900, image: 'https://images.unsplash.com/photo-1520975651274-2f5f68b7d47e?auto=format&fit=crop&w=800&q=70', category: 'Outerwear' },
  { id: 'hoodie-fleece-grey', name: 'Fleece Hoodie — Grey', priceCents: 199900, image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=70', category: 'Hoodies' },
  { id: 'chinos-slim-khaki', name: 'Slim Chinos — Khaki', priceCents: 179900, image: 'https://images.unsplash.com/photo-1548883354-94d1d2f6be1e?auto=format&fit=crop&w=800&q=70', category: 'Pants' },
  { id: 'sweatshirt-crew-navy', name: 'Crew Sweatshirt — Navy', priceCents: 169900, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=70', category: 'Sweatshirts' },
  { id: 'polo-knit-olive', name: 'Knit Polo — Olive', priceCents: 139900, image: 'https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=70', category: 'Polos' },
  { id: 'dress-pleated-black', name: 'Pleated Dress — Black', priceCents: 289900, image: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=70', category: 'Dresses' }
];

function formatPrice(cents) { return `${currency}${(cents / 100).toFixed(2)}`; }
function getUser(req) { try { return req.signedCookies?.yc_session ? JSON.parse(req.signedCookies.yc_session) : null; } catch { return null; } }
function setUser(res, user, remember) { res.cookie('yc_session', JSON.stringify(user), { httpOnly: true, sameSite: 'lax', signed: true, maxAge: remember ? 1000 * 60 * 60 * 24 * 30 : undefined }); }
function clearUser(res) { res.clearCookie('yc_session'); }
function escapeHtml(s = '') { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])); }

function layout({ title, body, user, searchQuery }) {
  return `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>${title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
      <link rel="stylesheet" href="/public/styles/main.css" />
    </head>
    <body>
      <header class="site-header">
        <div class="nav-bar">
          <div class="brand-mark">Yuvraj Collection</div>
          <form class="search-form" action="/" method="get" role="search">
            <input class="search-input" type="search" name="q" placeholder="Search products" aria-label="Search products" value="${escapeHtml(searchQuery || '')}" />
            <button class="search-button" type="submit">Search</button>
          </form>
          <nav class="nav-links">
            <a class="nav-link" href="/#catalog">Catalog</a>
            ${user ? `<span class="nav-user">${user.email} ${user.role === 'admin' ? '(Admin)' : ''}</span><a class="nav-link" href="/logout">Logout</a>` : `<a class="nav-link" href="/login">Login</a>`}
          </nav>
        </div>
      </header>
      ${body}
      <footer class="site-footer">© <span id="year"></span> Yuvraj Collection. All rights reserved.</footer>
      <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
    </body>
  </html>`;
}

app.get('/api/products', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const list = q
    ? products.filter(p => [p.name, p.category, p.id].some(v => v.toLowerCase().includes(q)))
    : products;
  res.json(list);
});

app.get('/', (req, res) => {
  const user = getUser(req);
  const q = (req.query.q || '').toString().trim();
  const normalized = q.toLowerCase();
  const filtered = q
    ? products.filter(p => [p.name, p.category, p.id].some(v => v.toLowerCase().includes(normalized)))
    : products;

  const productCards = filtered.map(p => `
    <article class="product-card" aria-label="${p.name}">
      <a class="product-image-link" href="#" aria-label="View ${p.name}">
        <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" width="400" height="500" />
      </a>
      <div class="product-info">
        <h3 class="product-title">${p.name}</h3>
        <div class="product-meta">
          <span class="product-price">${formatPrice(p.priceCents)}</span>
          <button class="cta-primary product-cta" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`).join('');

  const searchSummary = q
    ? `<div class="search-summary">${filtered.length} result${filtered.length !== 1 ? 's' : ''} for “${escapeHtml(q)}”</div>`
    : '';

  const body = `
    <main>
      <section class="hero-section">
        <h1 class="hero-title">Clothing & Lifestyle</h1>
        <p class="hero-subtitle">Modern fits, premium fabrics, everyday value.</p>
        <div class="cta-row">
          <a class="cta-primary" href="#catalog">Shop Now</a>
          <a class="cta-secondary" href="#contact">Contact</a>
        </div>
      </section>
      <section id="catalog" class="catalog-section">
        <div class="catalog-header">
          <h2 class="catalog-title">Featured Styles</h2>
          <p class="catalog-subtitle">Curated essentials for every day</p>
        </div>
        ${searchSummary}
        <div class="product-grid">${productCards || '<div class="empty-state">No products found</div>'}</div>
      </section>
    </main>
    <script>
      (function(){
        const params = new URLSearchParams(location.search);
        if (params.get('q')) {
          const el = document.getElementById('catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      })();
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.product-cta');
        if (!btn) return;
        const id = btn.getAttribute('data-id');
        const product = ${JSON.stringify(products)}.find(p => p.id === id);
        if (product) alert(product.name + ' added to cart');
      });
    </script>`;

  res.type('html').send(layout({ title: 'Yuvraj Collection — Clothing & Lifestyle', body, user, searchQuery: q }));
});

app.get('/login', (req, res) => {
  const user = getUser(req);
  if (user) return res.redirect('/');
  const body = `
    <main class="auth-section">
      <div class="auth-card">
        <h1 class="auth-title">Sign in</h1>
        <p class="auth-subtitle">Choose role to continue</p>
        <form method="post" action="/login" class="auth-form" autocomplete="on">
          <div class="form-row">
            <label class="form-label" for="email">Email</label>
            <input class="text-input" id="email" name="email" type="email" required inputmode="email" placeholder="you@example.com" />
          </div>
          <div class="form-row">
            <label class="form-label" for="password">Password</label>
            <input class="text-input" id="password" name="password" type="password" required minlength="6" placeholder="••••••" />
          </div>
          <div class="form-row">
            <span class="form-label">Role</span>
            <div class="radio-group">
              <label class="radio-option"><input type="radio" name="role" value="user" checked /> <span>User</span></label>
              <label class="radio-option"><input type="radio" name="role" value="admin" /> <span>Admin</span></label>
            </div>
          </div>
          <div class="form-actions">
            <label class="remember-option"><input type="checkbox" name="remember" /> <span>Remember me</span></label>
            <button class="cta-primary" type="submit">Sign in</button>
          </div>
        </form>
      </div>
    </main>`;
  res.type('html').send(layout({ title: 'Sign in — Yuvraj Collection', body, user: null, searchQuery: '' }));
});

app.post('/login', (req, res) => {
  const { email, password, role, remember } = req.body || {};
  const errors = [];
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Enter a valid email');
  if (!password || password.length < 6) errors.push('Password must be at least 6 characters');
  if (role !== 'user' && role !== 'admin') errors.push('Invalid role');
  if (errors.length) {
    const errorHtml = errors.map(e => `<div class="form-error">${e}</div>`).join('');
    const body = `
      <main class="auth-section">
        <div class="auth-card">
          <h1 class="auth-title">Sign in</h1>
          ${errorHtml}
          <form method="post" action="/login" class="auth-form" autocomplete="on">
            <div class="form-row">
              <label class="form-label" for="email">Email</label>
              <input class="text-input" id="email" name="email" type="email" required inputmode="email" value="${email || ''}" />
            </div>
            <div class="form-row">
              <label class="form-label" for="password">Password</label>
              <input class="text-input" id="password" name="password" type="password" required minlength="6" />
            </div>
            <div class="form-row">
              <span class="form-label">Role</span>
              <div class="radio-group">
                <label class="radio-option"><input type="radio" name="role" value="user" ${role === 'user' ? 'checked' : ''} /> <span>User</span></label>
                <label class="radio-option"><input type="radio" name="role" value="admin" ${role === 'admin' ? 'checked' : ''} /> <span>Admin</span></label>
              </div>
            </div>
            <div class="form-actions">
              <label class="remember-option"><input type="checkbox" name="remember" ${remember ? 'checked' : ''}/> <span>Remember me</span></label>
              <button class="cta-primary" type="submit">Sign in</button>
            </div>
          </form>
        </div>
      </main>`;
    return res.type('html').send(layout({ title: 'Sign in — Yuvraj Collection', body, user: null, searchQuery: '' }));
  }
  const user = { email, role };
  setUser(res, user, Boolean(remember));
  return res.redirect(role === 'admin' ? '/admin' : '/');
});

app.get('/logout', (_req, res) => { clearUser(res); res.redirect('/'); });

app.get('/admin', (req, res) => {
  const user = getUser(req);
  if (!user || user.role !== 'admin') {
    const body = `<main class="auth-section"><div class="auth-card"><h1 class="auth-title">Access denied</h1><p>You must be an admin to view this page.</p><a class="cta-secondary" href="/login">Sign in</a></div></main>`;
    return res.status(403).type('html').send(layout({ title: 'Access Denied — Yuvraj Collection', body, user, searchQuery: '' }));
  }
  const body = `<main class="auth-section"><div class="auth-card"><h1 class="auth-title">Admin Dashboard</h1><p>Welcome, ${user.email}</p><p>Manage products and orders coming soon.</p></div></main>`;
  return res.type('html').send(layout({ title: 'Admin — Yuvraj Collection', body, user, searchQuery: '' }));
});

app.listen(PORT, () => { console.log(`Server running on http://localhost:${PORT}`); });
