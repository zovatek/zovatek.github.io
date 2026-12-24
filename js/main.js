import { initLiquidGradient } from './hero-shader.js';
import { initGlobe } from './globe.js';

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  // Close mobile menu when clicking a link
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

const preview = document.querySelector('.portfolio-preview');
if (preview) {
  new IntersectionObserver(entries => {
    preview.classList.toggle('is-visible', entries.at(-1).isIntersecting);
  }).observe(preview);
}

// Navigation and the CSS gradient still work when WebGL is unavailable.
for (const init of [initLiquidGradient, initGlobe]) {
  try {
    init();
  } catch (error) {
    console.warn('WebGL effect unavailable', error);
  }
}
