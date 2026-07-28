/**
 * Renderer - populates the DOM with data from JSON files.
 */

import { getIcon, getCurrentYear, padNumber } from './utils.js';

function setMeta(selector, attribute, value) {
  const element = document.querySelector(selector);
  if (element && value) {
    element.setAttribute(attribute, value);
  }
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element && text) {
    element.textContent = text;
  }
}

function setHtml(id, html) {
  const element = document.getElementById(id);
  if (element) {
    element.innerHTML = html;
  }
}

export function renderMetadata(site) {
  document.title = site.title || document.title;

  setMeta('meta[name="description"]', 'content', site.description);
  setMeta('meta[name="keywords"]', 'content', site.keywords);

  setMeta('meta[property="og:title"]', 'content', site.title);
  setMeta('meta[property="og:description"]', 'content', site.description);
  setMeta('meta[property="og:image"]', 'content', site.ogImage);
  setMeta('meta[property="og:url"]', 'content', site.canonical);

  setMeta('meta[name="twitter:title"]', 'content', site.title);
  setMeta('meta[name="twitter:description"]', 'content', site.description);
  setMeta('meta[name="twitter:image"]', 'content', site.ogImage);

  const canonicalLink = document.querySelector('link[rel="canonical"]') || document.createElement('link');
  canonicalLink.setAttribute('rel', 'canonical');
  canonicalLink.setAttribute('href', site.canonical || window.location.href);
  if (!document.querySelector('link[rel="canonical"]')) {
    document.head.appendChild(canonicalLink);
  }
}

export function renderHeader(site) {
  const logoImg = document.getElementById('logo-img');
  if (site.logo && site.logo.src) {
    logoImg.src = site.logo.src;
    logoImg.alt = site.logo.alt;
    logoImg.width = site.logo.width;
    logoImg.height = site.logo.height;
  } else {
    logoImg.closest('.logo').innerHTML = `<span class="logo__fallback" aria-label="${site.logo?.alt || 'Watts'}">Watts</span>`;
  }

  const navMenu = document.getElementById('nav-menu');
  if (site.nav && Array.isArray(site.nav)) {
    navMenu.innerHTML = site.nav.map((item) => `
      <li class="nav-menu__item" role="none">
        <a href="${item.href}" class="nav-menu__link" role="menuitem">${item.label}</a>
      </li>
    `).join('');
  }

  const headerCta = document.getElementById('header-cta');
  if (site.headerCta) {
    headerCta.textContent = site.headerCta.label;
    headerCta.href = site.headerCta.href;
  }
}

export function renderHero(hero) {
  if (!hero) return;

  setText('hero-eyebrow', hero.eyebrow);
  setText('hero-title', hero.title);
  setText('hero-subtitle', hero.subtitle);

  const primaryCta = document.getElementById('hero-cta-primary');
  if (primaryCta && hero.primaryCta) {
    primaryCta.textContent = hero.primaryCta.label;
    primaryCta.href = hero.primaryCta.href;
  }

  const secondaryCta = document.getElementById('hero-cta-secondary');
  if (secondaryCta && hero.secondaryCta) {
    secondaryCta.textContent = hero.secondaryCta.label;
    secondaryCta.href = hero.secondaryCta.href;
  }

  const frame = document.getElementById('hero-frame');
  if (frame && hero.frameSequence) {
    const fallback = hero.frameSequence.fallbackImage || '';
    frame.src = fallback;
    frame.dataset.framePath = hero.frameSequence.path;
    frame.dataset.frameCount = hero.frameSequence.count;
    frame.dataset.framePad = hero.frameSequence.padStart || 3;
    frame.dataset.frameFallback = fallback;
  }
}

export function renderAbout(about) {
  if (!about) return;

  setText('about-eyebrow', about.eyebrow);
  setText('about-title', about.title);

  const content = document.getElementById('about-content');
  if (content && Array.isArray(about.paragraphs)) {
    content.innerHTML = about.paragraphs.map((p) => `<p>${p}</p>`).join('');
    content.classList.add('reveal');
  }
}

export function renderProduct(product) {
  if (!product) return;

  setText('product-eyebrow', product.eyebrow);
  setText('product-title', product.title);

  const content = document.getElementById('product-content');
  if (content) {
    let html = `<p>${product.description}</p>`;
    if (Array.isArray(product.features) && product.features.length > 0) {
      html += `<ul class="product__features">${product.features.map((f) => `<li>${f}</li>`).join('')}</ul>`;
    }
    if (Array.isArray(product.sizes) && product.sizes.length > 0) {
      html += `<div class="product__sizes">${product.sizes.map((s) => `<span class="product__size">${s}</span>`).join('')}</div>`;
    }
    content.innerHTML = html;
    content.classList.add('reveal');
  }
}

export function renderIngredients(ingredients) {
  if (!ingredients) return;

  setText('ingredients-eyebrow', ingredients.eyebrow);
  setText('ingredients-title', ingredients.title);

  const content = document.getElementById('ingredients-content');
  if (!content) return;

  const items = Array.isArray(ingredients.items) ? ingredients.items : [];

  if (items.length === 0) {
    content.innerHTML = `
      <div class="notice reveal">
        <p>${ingredients.notice || 'Información próximamente disponible.'}</p>
      </div>
    `;
    return;
  }

  const listHtml = items.map((item) => `
    <div class="ingredient__item">
      <span class="ingredient__icon" aria-hidden="true">${getIcon('check', 20)}</span>
      <span class="ingredient__text">${item}</span>
    </div>
  `).join('');

  content.innerHTML = `
    <p class="ingredients__intro reveal">${ingredients.notice || ''}</p>
    <div class="ingredients__list reveal-children">${listHtml}</div>
  `;
}

export function renderBenefits(benefits) {
  if (!benefits) return;

  setText('benefits-eyebrow', benefits.eyebrow);
  setText('benefits-title', benefits.title);

  const grid = document.getElementById('benefits-grid');
  if (grid && Array.isArray(benefits.items)) {
    grid.innerHTML = benefits.items.map((item) => `
      <article class="card benefit-card reveal">
        <div class="benefit-card__icon" aria-hidden="true">${getIcon(item.icon, 28)}</div>
        <h3 class="card__title">${item.title}</h3>
        <p class="card__text">${item.description}</p>
      </article>
    `).join('');
  }
}

export function renderGallery(gallery) {
  if (!gallery) return;

  setText('gallery-eyebrow', gallery.eyebrow);
  setText('gallery-title', gallery.title);

  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  const items = Array.isArray(gallery.items) ? gallery.items : [];

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="notice reveal">
        <p>${gallery.emptyMessage || 'Galería próximamente disponible.'}</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map((item) => `
    <figure class="gallery-card reveal">
      <img src="${item.src}" alt="${item.alt}" class="gallery-card__image" loading="lazy" decoding="async" width="600" height="450">
      ${item.caption ? `<figcaption class="gallery-card__caption">${item.caption}</figcaption>` : ''}
    </figure>
  `).join('');
}

export function renderCta(site) {
  const ctaTitle = document.getElementById('cta-title');
  const ctaText = document.getElementById('cta-text');
  const ctaActions = document.getElementById('cta-actions');

  if (!ctaTitle || !ctaText || !ctaActions) return;

  ctaTitle.textContent = site?.cta?.title || 'Encuentra Watts Naranja en tu tienda favorita';
  ctaText.textContent = site?.cta?.text || 'Conoce más sobre nuestros productos y mantente en contacto con nosotros.';

  const actions = site?.cta?.actions || [
    { label: 'Contáctanos', href: '#contact', variant: 'light' },
    { label: 'Síguenos', href: '#contact', variant: 'secondary-light' }
  ];

  ctaActions.innerHTML = actions.map((action) => {
    const variantClass = action.variant === 'secondary-light' ? 'btn--secondary-light' : 'btn--light';
    return `<a href="${action.href}" class="btn ${variantClass}">${action.label}</a>`;
  }).join('');
}

export function renderFooter(site) {
  const footerLogo = document.getElementById('footer-logo');
  if (footerLogo) {
    if (site.logo && site.logo.src) {
      footerLogo.src = site.logo.src;
      footerLogo.alt = site.logo.alt;
    } else {
      footerLogo.closest('.footer__brand').insertAdjacentHTML('afterbegin', '<span class="footer__logo-fallback">Watts</span>');
      footerLogo.style.display = 'none';
    }
  }

  setText('footer-tagline', site.footer.tagline);
  setText('footer-contact-heading', site.footer.contactHeading);
  setText('footer-social-heading', site.footer.socialHeading);
  setText('footer-copyright', site.footer.copyright.replace('{year}', getCurrentYear()));

  const address = document.getElementById('footer-address');
  if (address && site.contact) {
    address.textContent = site.contact.address;
  }

  const phone = document.getElementById('footer-phone');
  if (phone && site.contact) {
    phone.innerHTML = `<a href="${site.contact.phoneHref}">${site.contact.phone}</a>`;
  }

  const socialList = document.getElementById('footer-social-list');
  if (socialList && Array.isArray(site.social)) {
    socialList.innerHTML = site.social.map((network) => `
      <li class="social-list__item">
        <a href="${network.href}" class="social-list__link" target="_blank" rel="noopener noreferrer" aria-label="${network.name} (abre en nueva pestaña)">
          ${getIcon(network.icon, 22)}
        </a>
      </li>
    `).join('');
  }
}

export function renderAll(data) {
  renderMetadata(data.site);
  renderHeader(data.site);
  renderHero(data.hero);
  renderAbout(data.about);
  renderProduct(data.product);
  renderIngredients(data.ingredients);
  renderBenefits(data.benefits);
  renderGallery(data.gallery);
  renderCta(data.site);
  renderFooter(data.site);
}
