const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'public');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8' };
const siteUrl = 'https://www.shyammanufacturers.com';
const seoPages = {
  '/': {
    title: 'Shyam Manufacturers | Premium Paper Cup Manufacturer in Punjab',
    description: 'Shyam Manufacturers produces food-safe premium paper cups in Samana, Punjab for tea, coffee, cafés, restaurants and bulk orders across India.',
    content: '<section><h1>Premium paper cups, made in Punjab.</h1><p>Shyam Manufacturers creates food-safe paper cups for tea, coffee, cafés, restaurants and bulk orders across India.</p><p>Explore our cup designs, current offer and contact our Samana, Punjab team.</p></section>'
  },
  '/catalogue': {
    title: 'Paper Cup Designs | Shyam Manufacturers',
    description: 'Explore Shyam Manufacturers premium paper cup designs for tea, coffee and cold drinks. Food-safe cups made in Samana, Punjab.',
    content: '<section><h1>Paper cup designs</h1><p>Explore our premium cup-design collection, including Sweet Smile, Strong Coffee, Teacafe, Coffee Time, Tea Break, Coffee Break and Juice designs.</p><p>Available in selected cup sizes for tea, coffee and cold drinks.</p></section>'
  },
  '/offers': {
    title: 'Paper Cup Bulk Offer | Shyam Manufacturers',
    description: 'Buy 150 boxes and get 2 boxes free at Shyam Manufacturers. Our current bulk offer applies to selected paper cup sizes.',
    content: '<section><h1>Current paper cup offer</h1><p>Buy 150 boxes and get 2 boxes free on qualifying bulk paper-cup orders.</p><p>Contact Shyam Manufacturers in Samana, Punjab for offer details.</p></section>'
  },
  '/contact': {
    title: 'Contact Shyam Manufacturers | Paper Cup Manufacturer in Punjab',
    description: 'Contact Shyam Manufacturers in Samana, Punjab for paper cup designs and bulk enquiries. Call +91 76963 49227 or +91 98882 75175.',
    content: '<section><h1>Contact Shyam Manufacturers</h1><p>For paper cup enquiries, call +91 76963 49227 or +91 98882 75175.</p><p>Based in Samana, Punjab, India.</p></section>'
  },
  '/404': {
    title: 'Page Not Found | Shyam Manufacturers',
    description: 'The page you are looking for could not be found.',
    content: '<section><h1>Page not found</h1><p>The page you are looking for doesn’t exist or has moved.</p><p><a href="/" data-link>Return to the homepage</a></p></section>'
  }
};

function renderPage(route) {
  const page = seoPages[route] || seoPages['/'];
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const canonical = `${siteUrl}${route === '/' ? '/' : route}`;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`)
    .replace(/<meta name="description"[\s\S]*?>/, `<meta name="description" content="${page.description}" />`)
    .replace(/<link rel="canonical"[\s\S]*?>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title"[\s\S]*?>/, `<meta property="og:title" content="${page.title}" />`)
    .replace(/<meta property="og:description"[\s\S]*?>/, `<meta property="og:description" content="${page.description}" />`)
    .replace(/<meta property="og:url"[\s\S]*?>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta name="twitter:title"[\s\S]*?>/, `<meta name="twitter:title" content="${page.title}" />`)
    .replace(/<meta name="twitter:description"[\s\S]*?>/, `<meta name="twitter:description" content="${page.description}" />`)
    .replace('<main id="app"></main>', `<main id="app">${page.content}</main>`);
  const schema = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Shyam Manufacturers', url: siteUrl, telephone: ['+917696349227', '+919888275175'], address: { '@type': 'PostalAddress', addressLocality: 'Samana', addressRegion: 'Punjab', addressCountry: 'IN' } };
  return html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(schema)}</script></head>`);
}
const catalogue = [
  { name: 'Classic White', sizes: ['65 ml', '85 ml', '110 ml'], from: '₹0.72', note: 'Everyday tea & coffee' },
  { name: 'Kraft Earth', sizes: ['90 ml', '150 ml', '210 ml'], from: '₹1.08', note: 'Unbleached, natural finish' },
  { name: 'Café Series', sizes: ['180 ml', '250 ml', '350 ml'], from: '₹1.62', note: 'Ripple-wall heat protection' },
  { name: 'Custom Print', sizes: ['90 ml', '150 ml', '250 ml'], from: '₹1.35', note: 'Your brand, your cup' }
];

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/api/catalogue') return res.end(JSON.stringify(catalogue));
  if (url.pathname === '/api/quote' && req.method === 'POST') {
    let body = ''; req.on('data', c => body += c); req.on('end', () => {
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, message: 'Quote request received. We will be in touch shortly.' }));
    }); return;
  }
  if (url.pathname !== '/404' && seoPages[url.pathname]) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderPage(url.pathname));
  }
  const candidate = path.normalize(path.join(root, url.pathname));
  if (candidate.startsWith(root) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    res.writeHead(200, { 'Content-Type': contentTypes[path.extname(candidate)] || 'text/plain' });
    return fs.createReadStream(candidate).pipe(res);
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderPage('/404').replace('<meta name="robots" content="index,follow" />', '<meta name="robots" content="noindex,follow" />'));
}).listen(process.env.PORT || 3000, () => console.log('Shyam Manufacturers at http://localhost:3000'));
