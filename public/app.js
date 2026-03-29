document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initSocialTabs();
  initScrollAnimations();
  initSmoothScroll();
  initContactForm();
});

function initNavbar() {
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

function initMobileMenu() {
  const burger = document.getElementById('burger');
  const navBar = document.querySelector('.nav-bar');

  if (!burger || !navBar) return;

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navBar.classList.toggle('mobile-open');
    document.body.style.overflow = navBar.classList.contains('mobile-open') ? 'hidden' : '';
  });

  navBar.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      navBar.classList.remove('mobile-open');
      document.body.style.overflow = '';
    });
  });
}

function initSocialTabs() {
  const tabs = document.querySelectorAll('.social-tab');
  const feeds = document.querySelectorAll('.social-feed');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.target;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      feeds.forEach(feed => {
        feed.classList.toggle('active', feed.id === `feed-${target}`);
      });
    });
  });
}

function initScrollAnimations() {
  const selectors = [
    '.mission-card',
    '.action-card',
    '.news-card',
    '.contact-card',
    '.vigie-card',
    '.social-info-card',
    '.pricing-card'
  ];

  const elements = document.querySelectorAll(selectors.join(', '));
  elements.forEach(el => el.classList.add('animate-on-scroll'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const siblings = entry.target.parentElement.querySelectorAll('.animate-on-scroll');
        const idx = Array.from(siblings).indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 100);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusEl = document.getElementById('contactFormStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      nom: form.nom.value.trim(),
      prenom: form.prenom.value.trim(),
      email: form.email.value.trim(),
      telephone: form.telephone.value.trim(),
      ville: form.ville.value.trim(),
      message: form.message.value.trim()
    };

    if (!data.nom || !data.prenom || !data.email || !data.message) {
      showStatus(statusEl, 'Veuillez remplir tous les champs obligatoires.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Envoi en cours...';
    showStatus(statusEl, 'Envoi de votre message...', 'loading');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok) {
        form.reset();
        statusEl.style.display = 'none';
        openModal();
      } else {
        showStatus(statusEl, result.error || 'Une erreur est survenue.', 'error');
      }
    } catch {
      showStatus(statusEl, 'Erreur de connexion. Veuillez réessayer.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Envoyer le message';
    }
  });
}

function showStatus(el, message, type) {
  el.textContent = message;
  el.className = 'form-status ' + type;
  el.style.display = 'block';

  if (type === 'success') {
    setTimeout(() => { el.style.display = 'none'; }, 5000);
  }
}

function openModal() {
  const modal = document.getElementById('confirmModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal() {
  const modal = document.getElementById('confirmModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

document.addEventListener('click', (e) => {
  if (e.target.id === 'confirmModal') closeModal();
});
