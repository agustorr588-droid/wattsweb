/**
 * App entry point - loads data, renders the page and initializes animations.
 */

import { loadAllData } from './dataLoader.js';
import { renderAll } from './renderer.js';
import { initAnimations } from './animation.js';

async function init() {
  try {
    const files = ['site', 'hero', 'about', 'product', 'ingredients', 'benefits', 'gallery'];
    const data = await loadAllData(files);

    renderAll(data);
    initAnimations();
  } catch (error) {
    console.error('[App] Initialization failed:', error);
    document.body.insertAdjacentHTML(
      'afterbegin',
      '<div role="alert" style="padding: 1rem; background: #fee2e2; color: #991b1b; text-align: center;">No se pudieron cargar los datos del sitio. Por favor, intenta recargar la página.</div>'
    );
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
