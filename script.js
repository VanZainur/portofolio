'use strict';

(() => {
  const MOBILE_BREAKPOINT = 760;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tandai bahwa JS aktif (animasi reveal hanya dipakai kalau JS jalan)
  document.documentElement.classList.add('js');

  /* ---------- Efek mengetik di nama hero ---------- */

  const typeName = () => {
    const h1 = document.querySelector('.hero h1');
    if (!h1) return;

    const lines = ['Irvandy Zainur', 'Firmansyah.'];

    // Nama lengkap tetap terbaca screen reader / SEO
    h1.setAttribute('aria-label', lines.join(' '));

    if (reduceMotion) return;

    // Kunci tinggi supaya layout tidak loncat saat mengetik
    h1.style.minHeight = `${h1.offsetHeight}px`;
    h1.textContent = '';

    const line1 = document.createTextNode('');
    const br = document.createElement('br');
    const line2 = document.createElement('span'); // span = warna biru
    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.setAttribute('aria-hidden', 'true');

    h1.append(line1, cursor, br, line2);

    const delay = () => 70 + Math.random() * 60; // ritme acak biar natural

    let lineIndex = 0;
    let charIndex = 0;

    const tick = () => {
      charIndex++;

      if (lineIndex === 0) {
        line1.nodeValue = lines[0].slice(0, charIndex);
        if (charIndex === lines[0].length) {
          lineIndex = 1;
          charIndex = 0;
          h1.appendChild(cursor); // kursor pindah ke baris kedua
          setTimeout(tick, 350);
        } else {
          setTimeout(tick, delay());
        }
      } else {
        line2.textContent = lines[1].slice(0, charIndex);
        if (charIndex < lines[1].length) setTimeout(tick, delay());
      }
    };

    setTimeout(tick, 500);
  };

  /* ---------- Mobile menu ---------- */

  const initMenu = () => {
    const menuButton = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav-links');
    if (!menuButton || !nav) return;

    nav.id = nav.id || 'site-nav';
    menuButton.setAttribute('aria-controls', nav.id);
    menuButton.setAttribute('aria-expanded', 'false');

    const isMenuOpen = () => nav.classList.contains('active');

    const setMenu = (open) => {
      nav.classList.toggle('active', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menuButton.textContent = open ? '×' : '☰';
    };

    menuButton.addEventListener('click', () => setMenu(!isMenuOpen()));

    // Tutup menu saat link diklik
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });

    // Tutup menu dengan Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        menuButton.focus();
      }
    });

    // Tutup menu saat klik di luar header
    document.addEventListener('click', (e) => {
      if (isMenuOpen() && !e.target.closest('.site-header')) setMenu(false);
    });

    // Reset menu saat layar kembali ke ukuran desktop
    window
      .matchMedia(`(min-width: ${MOBILE_BREAKPOINT + 1}px)`)
      .addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    /* ---- Highlight link navbar sesuai section ---- */
    const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.nav-button)')];
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
              const active = link.getAttribute('href') === `#${entry.target.id}`;
              link.classList.toggle('current', active);
              if (active) link.setAttribute('aria-current', 'true');
              else link.removeAttribute('aria-current');
            });
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );
      sections.forEach((section) => observer.observe(section));
    }
  };

  /* ---------- Animasi muncul saat scroll ---------- */

  const initReveal = () => {
    const targets = document.querySelectorAll(
      '.section-heading, .about-photo, .about-text, .education-card, .edu-photo, ' +
      '.skill-card, .project-card, .experience-card, .contact-section > *'
    );

    if (!('IntersectionObserver' in window) || reduceMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(i % 3) * 80}ms`; // jeda bertahap antar kartu
      observer.observe(el);
    });
  };

  /* ---------- Lightbox foto pendidikan ---------- */

  const initLightbox = () => {
    const photos = document.querySelectorAll('.edu-photo');
    if (!photos.length) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Pratinjau foto');

    const img = document.createElement('img');
    const caption = document.createElement('p');
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Tutup pratinjau');
    close.textContent = '×';

    box.append(close, img, caption);
    document.body.appendChild(box);

    let lastFocus = null;

    const open = (figure) => {
      const source = figure.querySelector('img');
      const label = figure.querySelector('figcaption');
      img.src = source.currentSrc || source.src;
      img.alt = source.alt;
      caption.textContent = label ? label.textContent : '';
      lastFocus = document.activeElement;
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
      close.focus();
    };

    const hide = () => {
      box.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };

    photos.forEach((figure) => {
      figure.addEventListener('click', () => open(figure));
      figure.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(figure);
        }
      });
    });

    box.addEventListener('click', hide);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && box.classList.contains('open')) hide();
    });
  };

  /* ---------- Placeholder links ---------- */

  const initPlaceholders = () => {
    let toast;
    let toastTimer;

    const showToast = (message) => {
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    };

    // Link dengan href="#" belum diisi URL asli -> jangan loncat ke atas halaman
    document.querySelectorAll('a[href="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Link ini masih placeholder. Ganti dengan URL aslimu sebelum dipublikasikan.');
      });
    });
  };

  /* ---------- Jalankan semua ---------- */

  typeName();
  initMenu();
  initReveal();
  initLightbox();
  initPlaceholders();
})();