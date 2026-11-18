const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'public');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8' };
const siteUrl = 'https://www.shyammanufacturers.com';
const faqs = [
  { q: 'What paper cup sizes does Shyam Manufacturers supply?', a: 'We manufacture paper cups in 150 ml, 200 ml and 250 ml sizes — suitable for tea, coffee and cold drinks.' },
  { q: 'Do you offer custom printed paper cups?', a: 'Yes. We can add your own branding to paper cups in 150 ml, 200 ml and 250 ml sizes for cafés, restaurants and events.' },
  { q: 'Where is Shyam Manufacturers based, and do you deliver across India?', a: 'Our manufacturing unit is in Samana, Patiala district, Punjab. We dispatch paper cup orders to cafés, restaurants and distributors across India.' },
  { q: 'How do I get a quote for bulk paper cups?', a: 'Call +91 76963 49227 or +91 98882 75175, message us on Instagram @shyam.manufacturers, or use our contact form — we usually respond within one business day.' }
];
const faqSectionHtml = `<section><h2>Frequently asked questions</h2>${faqs.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}</section>`;
const seoPages = {
  '/': {
    title: 'Shyam Manufacturers | Paper Cup Manufacturer in Samana, Punjab',
    description: 'Shyam Manufacturers is a paper cup manufacturer in Samana, Patiala (Punjab) making food-safe paper cups for tea, coffee, cafés and bulk wholesale orders across India.',
    content: `<section><h1>Premium paper cups, made in Samana, Punjab.</h1><p>Shyam Manufacturers creates food-safe paper cups for tea, coffee, cafés, restaurants and bulk wholesale orders across India.</p><p>Explore our cup designs and contact our Samana, Punjab team.</p></section>${faqSectionHtml}`
  },
  '/catalogue': {
    title: 'Paper Cup Designs & Sizes | Shyam Manufacturers',
    description: 'Explore Shyam Manufacturers paper cup designs and sizes, in 150 ml, 200 ml and 250 ml, for tea, coffee and cold drinks. Food-safe cups made in Samana, Punjab.',
    content: '<section><h1>Paper cup designs</h1><p>Explore our premium cup-design collection, including Sweet Smile, Strong Coffee, Teacafe, Coffee Time, Tea Break, Coffee Break and Juice designs, available in 150 ml, 200 ml and 250 ml for tea, coffee and cold drinks.</p></section>'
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
http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const route = url.pathname.replace(/\/+$/, '') || '/';
  if (route === '/offers') { res.writeHead(301, { Location: '/' }); return res.end(); } // offer closed; keep old links working
  if (route !== '/404' && seoPages[route]) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(renderPage(route));
  }
  const candidate = path.normalize(path.join(root, url.pathname));
  if (candidate.startsWith(root + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    res.writeHead(200, { 'Content-Type': contentTypes[path.extname(candidate)] || 'text/plain' });
    return fs.createReadStream(candidate).pipe(res);
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderPage('/404').replace('<meta name="robots" content="index,follow" />', '<meta name="robots" content="noindex,follow" />'));
}).listen(process.env.PORT || 3000, () => console.log('Shyam Manufacturers at http://localhost:3000'));
