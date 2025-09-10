import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.type('html').send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Yuvraj Collection — Coming Soon</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="/public/styles/main.css" />
      </head>
      <body>
        <header class="site-header">
          <div class="brand-mark">Yuvraj Collection</div>
        </header>
        <main class="hero-section">
          <h1 class="hero-title">Clothing & Lifestyle</h1>
          <p class="hero-subtitle">Modern fits, premium fabrics, everyday value. Store setup in progress.</p>
          <div class="cta-row">
            <a class="cta-primary" href="#">Shop Coming Soon</a>
            <a class="cta-secondary" href="#">Contact</a>
          </div>
        </main>
        <footer class="site-footer">© <span id="year"></span> Yuvraj Collection. All rights reserved.</footer>
        <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
