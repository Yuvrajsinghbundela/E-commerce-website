import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/public', express.static(path.join(__dirname, 'public')));

const currency = '₹';
const products = [
  {
    id: 'tee-classic-black',
    name: 'Classic Cotton Tee — Black',
    priceCents: 79900,
    image:
      'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=70',
    category: 'T-Shirts',
  },
  {
    id: 'tee-relaxed-white',
    name: 'Relaxed Fit Tee — White',
    priceCents: 74900,
    image:
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=70',
    category: 'T-Shirts',
  },
  {
    id: 'denim-jacket-blue',
    name: 'Denim Jacket — Indigo',
    priceCents: 249900,
    image:
      'https://images.unsplash.com/photo-1520975651274-2f5f68b7d47e?auto=format&fit=crop&w=800&q=70',
    category: 'Outerwear',
  },
  {
    id: 'hoodie-fleece-grey',
    name: 'Fleece Hoodie — Grey',
    priceCents: 199900,
    image:
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=70',
    category: 'Hoodies',
  },
  {
    id: 'chinos-slim-khaki',
    name: 'Slim Chinos — Khaki',
    priceCents: 179900,
    image:
      'https://images.unsplash.com/photo-1548883354-94d1d2f6be1e?auto=format&fit=crop&w=800&q=70',
    category: 'Pants',
  },
  {
    id: 'sweatshirt-crew-navy',
    name: 'Crew Sweatshirt — Navy',
    priceCents: 169900,
    image:
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=70',
    category: 'Sweatshirts',
  },
  {
    id: 'polo-knit-olive',
    name: 'Knit Polo — Olive',
    priceCents: 139900,
    image:
      'https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=70',
    category: 'Polos',
  },
  {
    id: 'dress-pleated-black',
    name: 'Pleated Dress — Black',
    priceCents: 289900,
    image:
      'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=70',
    category: 'Dresses',
  },
];

app.get('/api/products', (_req, res) => {
  res.json(products);
});

function formatPrice(cents) {
  return `${currency}${(cents / 100).toFixed(2)}`;
}

app.get('/', (_req, res) => {
  const productCards = products
    .map(
      (p) => `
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
      </article>`
    )
    .join('');

  res.type('html').send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Yuvraj Collection — Clothing & Lifestyle</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="/public/styles/main.css" />
      </head>
      <body>
        <header class="site-header">
          <div class="brand-mark">Yuvraj Collection</div>
        </header>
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
            <div class="product-grid">
              ${productCards}
            </div>
          </section>
        </main>
        <footer class="site-footer">© <span id="year"></span> Yuvraj Collection. All rights reserved.</footer>
        <script>
          document.getElementById('year').textContent = new Date().getFullYear();
          document.addEventListener('click', (e) => {
            const btn = e.target.closest('.product-cta');
            if (!btn) return;
            const id = btn.getAttribute('data-id');
            const product = ${JSON.stringify(products)}.find(p => p.id === id);
            if (product) alert(product.name + ' added to cart');
          });
        </script>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
