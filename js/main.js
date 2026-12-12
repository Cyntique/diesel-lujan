/* Diésel Luján — interacciones mínimas, sin dependencias */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('menu');

  /* --- Menú móvil --- */
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', () => setMenu(false));

  /* --- Header con borde al hacer scroll + botón "volver arriba" --- */
  const toTop = document.querySelector('.to-top');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.hidden = y < 700;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

  /* --- Marcar en el menú la sección visible --- */
  const links = [...nav.querySelectorAll('ul a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.hash)).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        if (a.hash === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* --- Visor de fotos de la galería --- */
  const dialog = document.querySelector('.lightbox');
  const items = [...document.querySelectorAll('[data-gallery] .gallery-item')];
  if (dialog && items.length) {
    const img = dialog.querySelector('img');
    const caption = dialog.querySelector('figcaption');
    let current = 0;
    let opener = null;

    const show = (i) => {
      current = (i + items.length) % items.length;
      const item = items[current];
      img.src = item.dataset.full;
      img.alt = item.querySelector('img').alt;
      caption.textContent = `${item.dataset.caption} · ${current + 1} de ${items.length}`;
    };
    items.forEach((item, i) => item.addEventListener('click', () => {
      opener = item;
      show(i);
      dialog.showModal();
    }));
    dialog.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
    dialog.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
    dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.tagName === 'FIGURE') dialog.close(); });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    dialog.addEventListener('close', () => opener && opener.focus());

    // Deslizar con el dedo en el celular
    let startX = null;
    dialog.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  /* --- Año actual en el pie --- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* --- Medir clics de contacto en Google Analytics --- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-track]');
    if (link && typeof window.gtag === 'function') {
      window.gtag('event', 'contacto', { metodo: link.dataset.track, link_url: link.href });
    }
  });
})();
