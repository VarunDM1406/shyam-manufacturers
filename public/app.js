const pageHead = (label, title, text) =>
  `<section class="page-head"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${text}</p></section>`;
const faqs = [
  { q: "What paper cup sizes does Shyam Manufacturers supply?", a: "We manufacture paper cups in 150 ml, 200 ml and 250 ml sizes — suitable for tea, coffee and cold drinks." },
  { q: "Do you offer custom printed paper cups?", a: "Yes. We can add your own branding to paper cups in 150 ml, 200 ml and 250 ml sizes for cafés, restaurants and events." },
  { q: "Where is Shyam Manufacturers based, and do you deliver across India?", a: "Our manufacturing unit is in Samana, Patiala district, Punjab. We dispatch paper cup orders to cafés, restaurants and distributors across India." },
  { q: "How do I get a quote for bulk paper cups?", a: "Call +91 76963 49227 or +91 98882 75175, message us on Instagram @shyam.manufacturers, or use our contact form — we usually respond within one business day." },
];
const faqSection = () =>
  `<section class="section faq-section"><div class="faq-head"><div class="eyebrow">Good to know</div><h2>Common questions, answered.</h2></div><div class="faq-grid">${faqs.map((f) => `<div class="faq-item"><h3>${f.q}</h3><p>${f.a}</p></div>`).join("")}</div></section>`;
const contactOfficial = () =>
  `${pageHead("Contact / enquiries", "Let’s make something useful.", "Tell us what you need. A member of our team will get back to you within one business day.")}<section class="section"><div class="contact-layout"><div><div class="eyebrow">Factory desk</div><h2>Here when your<br>business needs us.</h2><p>For catalogue questions, bulk requirements or custom print ideas, reach out directly or leave a request.</p><div class="contact-details"><div><b>☎</b><p><span>Call our sales desk</span><strong>+91 76963 49227 · +91 98882 75175</strong></p></div><div><b>◎</b><p><span>Follow us on Instagram</span><strong>@shyam.manufacturers</strong></p></div><div><b>⌖</b><p><span>Visit the plant</span><strong>Samana, Punjab</strong></p></div></div></div><form id="quote-form"><div><label>Your name<input required name="name" placeholder="e.g. Priya Sharma"></label></div><div><label>Phone number<input required name="phone" placeholder="Your contact number"></label></div><div><label>I am interested in<select name="interest"><option>Bulk paper cups</option><option>Custom printed cups</option><option>Distributor partnership</option></select></label></div><div><label>Tell us a little more<textarea name="message" placeholder="Quantity, cup size or requirement..."></textarea></label></div><button class="solid-btn">Send enquiry →</button></form></div></section>`;
const designPages = [
  ["sweet-smile", "Sweet Smile", "150 ml · 180 GSM"],
  ["strong-coffee", "Strong Coffee", "Premium cup design"],
  ["teacafe", "Teacafe", "150 ml · 180 GSM"],
  ["coffee-time", "Coffee Time", "Premium cup design"],
  ["tea-break", "Tea Break", "200 ml · 180 GSM"],
  ["coffee-break-red", "Coffee Break", "180 / 210 GSM"],
  ["coffee-break-gold", "Coffee Break", "200 ml · 180 GSM"],
  ["juice", "Juice", "Premium cup design"],
];
const designCard = ([file, name, detail]) =>
  `<article class="visual-product"><button class="design-preview" data-preview data-src="/assets/catalogue/${file}.jpg" data-name="${name}" aria-label="Enlarge ${name} paper cup design"><img loading="lazy" src="/assets/catalogue/${file}.jpg" alt="${name} paper cup design"><span>View design ↗</span></button><div class="visual-caption"><small>Paper cup design</small><h3>${name}</h3><small>${detail}</small></div></article>`;
const catalogueDigital = () =>
  `${pageHead("Collection / cup designs", "Designed to be<br>held onto.", "Explore our premium paper cup design collection. Each design can be selected for your next serving experience.")}<section class="section"><div class="visual-catalogue">${designPages.map(designCard).join("")}</div><div class="catalogue-note"><div><h2>Looking for a design that feels like yours?</h2><p>Talk to our team about a paper cup design for your business.</p></div><a class="solid-btn" href="/contact" data-link>Talk to our team →</a></div></section>`;
const homeDigital = () =>
  `<section class="hero"><div class="hero-copy"><div class="eyebrow">Samana · Punjab · India</div><h1>Every good pour<br>deserves a <em>better cup.</em></h1><p>Thoughtfully made paper cups with premium designs for cafés, caterers, distributors and everyday India.</p><div class="hero-actions"><a class="solid-btn" href="/catalogue" data-link>Explore cup designs</a><a class="text-btn" href="/contact" data-link>Talk to our team →</a></div></div></section><div class="strip"><div><span class="dots">● ● ●</span> Food-safe & quality tested</div><div>150 ml · 200 ml · 250 ml</div><div>Bulk orders welcome</div></div><section class="section"><div class="split-title"><div><div class="eyebrow">The collection</div><h2>Choose a design<br>for every pour.</h2></div><p>Explore our most-loved designs, developed for memorable tea, coffee and refreshment moments.</p><a class="link-arrow" href="/catalogue" data-link>View all cup designs →</a></div><div class="visual-catalogue">${designPages.slice(0, 4).map(designCard).join("")}</div></section><section class="section about"><div class="about-card"><div class="eyebrow">Our promise</div><h3>Consistency you can hold.</h3><p>We believe the smallest details make the biggest impression. So every cup leaves our floor ready to perform.</p></div><div class="about-copy"><div class="eyebrow">Why Shyam</div><h2>Built for busy counters. Made with a lighter touch.</h2><p>Our modern facility combines precise manufacturing with a people-first approach—so your operation keeps moving, cup after cup.</p><div class="checks"><div><span>✓</span> Leak-resistant seams</div><div><span>✓</span> Food-grade inks</div><div><span>✓</span> Reliable bulk supply</div><div><span>✓</span> Custom branding</div></div></div></section>${faqSection()}`;
const notFound = () =>
  `${pageHead("Error / 404", "Page not found.", "The page you are looking for doesn’t exist or has moved.")}<section class="section"><a class="solid-btn" href="/" data-link>Return to the homepage →</a></section>`;
const pages = {
  "/": homeDigital,
  "/catalogue": catalogueDigital,
  "/contact": contactOfficial,
};
function render() {
  const path = location.pathname.replace(/\/$/, "") || "/";
  document.getElementById("app").innerHTML = (pages[path] || notFound)();
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === path),
    );
  document.querySelector(".menu").onclick = () =>
    document.querySelector("nav").classList.toggle("open");
  document.querySelectorAll("[data-link]").forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        history.pushState({}, "", a.href);
        render();
        window.scrollTo({ top: 0, behavior: "instant" });
      }),
  );
  const form = document.getElementById("quote-form");
  if (form)
    form.onsubmit = (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));

    const message = `Hello Shyam Manufacturers,

Name: ${data.name}

Phone: ${data.phone}

Interested In: ${data.interest}

Requirement:
${data.message}`;

    window.open(
        `https://wa.me/917696349227?text=${encodeURIComponent(message)}`,
        "_blank"
    );

    form.reset();
};
    };
document.addEventListener("click", (e) => {
  const preview = e.target.closest("[data-preview]");
  const close = e.target.closest("[data-lightbox-close]");
  if (preview) {
    const modal = document.createElement("div");
    modal.className = "design-lightbox";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `<button class="lightbox-close" data-lightbox-close aria-label="Close image preview">×</button><div class="lightbox-card"><img src="${preview.dataset.src}" alt="${preview.dataset.name} paper cup design enlarged"><p>${preview.dataset.name} <span>Paper cup design</span></p></div>`;
    document.body.append(modal);
    document.body.classList.add("lightbox-open");
    modal.querySelector("[data-lightbox-close]").focus();
  }
  if (close || e.target.classList.contains("design-lightbox")) {
    document.querySelector(".design-lightbox")?.remove();
    document.body.classList.remove("lightbox-open");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelector(".design-lightbox")?.remove();
    document.body.classList.remove("lightbox-open");
  }
});
window.onpopstate = render;
render();
