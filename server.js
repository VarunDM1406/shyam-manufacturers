const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'public');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8' };
const siteUrl = 'https://www.shyammanufacturers.com';
const faqs = [
  { q: 'What paper cup sizes does Shyam Manufacturers supply?', a: 'We manufacture paper cups from 65 ml to 350 ml across our Classic White, Kraft Earth, Café Series and Custom Print ranges — suitable for tea, coffee and cold drinks.' },
  { q: 'Do you offer custom printed paper cups?', a: 'Yes. Our Custom Print range adds your own branding to paper cups in 90 ml, 150 ml and 250 ml sizes for cafés, restaurants and events.' },
  { q: 'What is the current bulk order offer?', a: 'Buy 150 boxes and get 2 boxes free on qualifying bulk paper cup orders. Contact our team for current terms and available sizes.' },
  { q: 'Where is Shyam Manufacturers based, and do you deliver across India?', a: 'Our manufacturing unit is in Samana, Patiala district, Punjab. We dispatch paper cup orders to cafés, restaurants and distributors across India.' },
  { q: 'How do I get a quote for bulk paper cups?', a: 'Call +91 76963 49227 or +91 98882 75175, message us on Instagram @shyam.manufacturers, or use our contact form — we usually respond within one business day.' }
];
const faqSectionHtml = `<section><h2>Frequently asked questions</h2>${faqs.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}</section>`;
const seoPages = {
  '/': {
    title: 'Shyam Manufacturers | Paper Cup Manufacturer in Samana, Punjab',
    description: 'Shyam Manufacturers is a paper cup manufacturer in Samana, Patiala (Punjab) making food-safe paper cups for tea, coffee, cafés and bulk wholesale orders across India.',
    content: `<section><h1>Premium paper cups, made in Samana, Punjab.</h1><p>Shyam Manufacturers creates food-safe paper cups for tea, coffee, cafés, restaurants and bulk wholesale orders across India.</p><p>Explore our cup designs, current offer and contact our Samana, Punjab team.</p></section>${faqSectionHtml}`
  },
  '/catalogue': {
    title: 'Paper Cup Designs & Sizes | Shyam Manufacturers',
    description: 'Explore Shyam Manufacturers paper cup designs and sizes, from 65 ml to 350 ml, for tea, coffee and cold drinks. Food-safe cups made in Samana, Punjab.',
    content: '<section><h1>Paper cup designs</h1><p>Explore our premium cup-design collection, including Sweet Smile, Strong Coffee, Teacafe, Coffee Time, Tea Break, Coffee Break and Juice designs, available from 65 ml to 350 ml for tea, coffee and cold drinks.</p></section>'
  },
  '/offers': {
    title: 'Bulk Paper Cup Offer - Buy 150, Get 2 Free | Shyam Manufacturers',
    description: 'Buy 150 boxes and get 2 boxes free at Shyam Manufacturers, a paper cup manufacturer in Samana, Punjab. Offer applies to selected bulk paper cup sizes.',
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
  const schemas = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Shyam Manufacturers', url: siteUrl, telephone: ['+917696349227', '+919888275175'], address: { '@type': 'PostalAddress', addressLocality: 'Samana', addressRegion: 'Punjab', addressCountry: 'IN' }, sameAs: ['https://instagram.com/shyam.manufacturers'] }];
  if (route === '/') {
    schemas.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  const schemaHtml = schemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('');
  return html.replace('</head>', `${schemaHtml}</head>`);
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
