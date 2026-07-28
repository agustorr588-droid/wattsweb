/**
 * Animation controller - scroll reveals, header effects, mobile menu, frame sequence.
 */

import { throttle, prefersReducedMotion, padNumber } from './utils.js';

export function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-children');
  if (reveals.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

export function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = throttle(() => {
    if (window.scrollY > 10) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }, 100);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

export function initMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;

  const closeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const openIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;

  function setMenuState(isOpen) {
    menu.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    toggle.innerHTML = isOpen ? closeIcon : openIcon;
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.contains('is-open');
    setMenuState(!isOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenuState(false);
    }
  });
}

export function initHeroEntrance() {
  const animatedElements = [
    document.querySelector('.logo'),
    document.getElementById('hero-media')
  ];

  animatedElements.forEach((el) => {
    if (el) el.classList.add('is-animated');
  });
}

export function initFrameSequence() {
  const frameImg = document.getElementById('hero-frame');
  if (!frameImg) return;

  const framePath = frameImg.dataset.framePath;
  const frameCount = parseInt(frameImg.dataset.frameCount, 10);
  const framePad = parseInt(frameImg.dataset.framePad, 10) || 3;
  const fallback = frameImg.dataset.frameFallback;

  if (!framePath || !frameCount) {
    console.warn('[FrameSequence] Missing frame data');
    return;
  }

  if (prefersReducedMotion()) {
    if (fallback) frameImg.src = fallback;
    return;
  }

  const frameUrls = Array.from({ length: frameCount }, (_, i) =>
    framePath.replace('{index}', padNumber(i, framePad))
  );

  let currentFrame = 0;
  let framesLoaded = 0;
  let hasError = false;
  const preloadedImages = [];

  function updateFrame(index) {
    if (hasError || index === currentFrame || index < 0 || index >= frameCount) return;
    currentFrame = index;
    frameImg.src = frameUrls[index];
  }

  function preloadBatch(start, batchSize = 10) {
    const end = Math.min(start + batchSize, frameCount);
    for (let i = start; i < end; i++) {
      const img = new Image();
      img.src = frameUrls[i];
      img.onload = () => {
        framesLoaded++;
      };
      img.onerror = () => {
        hasError = true;
        if (fallback) frameImg.src = fallback;
      };
      preloadedImages.push(img);
    }
  }

  function loadRemainingFrames() {
    for (let i = 10; i < frameCount; i += 10) {
      setTimeout(() => preloadBatch(i, 10), (i / 10) * 200);
    }
  }

  frameImg.onload = () => {
    framesLoaded++;
  };

  frameImg.onerror = () => {
    hasError = true;
    if (fallback) frameImg.src = fallback;
  };

  // Preload first batch immediately
  preloadBatch(0, 10);

  const heroSection = document.getElementById('hero');
  const scrollProgress = document.getElementById('hero-scroll-progress');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadRemainingFrames();
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0 }
  );

  if (heroSection) observer.observe(heroSection);

  const onScroll = throttle(() => {
    if (hasError) return;

    const rect = heroSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const heroHeight = heroSection.offsetHeight;

    // Progress across the scrollable portion of the hero section (300vh - 100vh sticky)
    const scrollableDistance = Math.max(heroHeight - windowHeight, 1);
    const progress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);

    const frameIndex = Math.min(
      Math.floor(progress * frameCount),
      frameCount - 1
    );

    updateFrame(frameIndex);

    if (scrollProgress) {
      scrollProgress.style.width = `${progress * 100}%`;
    }

    const heroContent = document.querySelector('.hero__content');
    if (heroContent) {
      heroContent.classList.toggle('is-visible', progress > 0.05);
    }
  }, 50);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

export function initAnimations() {
  initHeroEntrance();
  initHeaderScroll();
  initMobileMenu();
  initScrollReveal();
  initFrameSequence();
}
