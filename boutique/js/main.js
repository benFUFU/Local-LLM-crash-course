'use strict';

/* ============================================
   RÉSINE & LUMIÈRE — Scripts principaux
   ============================================ */

// ---------- HEADER SCROLL ----------
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ---------- NAV MOBILE ----------
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

// Fermer le menu si on clique sur un lien
navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// ---------- PANIER ----------
let cart = [];

function openCart() {
  document.getElementById('cartPanel').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartPanel').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartPanel').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.getElementById('cartPanel').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);
document.querySelectorAll('.close-cart-link').forEach(l => l.addEventListener('click', closeCart));

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const countEl = document.getElementById('cartCount');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartBtn = document.getElementById('cartBtn');

  // Badge compteur
  countEl.textContent = count;
  countEl.classList.toggle('visible', count > 0);
  cartBtn.setAttribute('aria-label', `Panier (${count} article${count !== 1 ? 's' : ''})`);

  // Liste articles
  if (cart.length === 0) {
    cartEmptyEl.style.display = 'flex';
    cartFooterEl.style.display = 'none';
    cartItemsEl.innerHTML = '';
    cartItemsEl.appendChild(cartEmptyEl);
  } else {
    cartEmptyEl.style.display = 'none';
    cartFooterEl.style.display = 'block';
    cartTotalEl.textContent = `${total} €`;

    cartItemsEl.innerHTML = '';
    cart.forEach(item => {
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <div class="cart-item-img">
          <div style="width:100%;height:100%;background:radial-gradient(circle at 30% 30%,#E8845C,#C4522A 70%);"></div>
        </div>
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">${item.price} €</p>
          <div class="cart-item-qty">
            <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Réduire la quantité">−</button>
            <span class="qty-num" aria-label="${item.qty}">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Augmenter la quantité">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Supprimer ${item.name}">✕</button>
      `;
      cartItemsEl.appendChild(el);
    });

    // Boutons quantité
    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const item = cart.find(i => i.id === id);
        if (!item) return;
        if (btn.dataset.action === 'inc') {
          item.qty++;
        } else {
          item.qty--;
          if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
        }
        updateCartUI();
      });
    });

    // Boutons supprimer
    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        cart = cart.filter(i => i.id !== Number(btn.dataset.id));
        updateCartUI();
      });
    });
  }
}

// Ajouter au panier
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const id    = Number(btn.dataset.id);
    const name  = btn.dataset.name;
    const price = Number(btn.dataset.price);
    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }
    updateCartUI();
    showToast(`✨ ${name} ajouté au panier`);
    // Animation bounce du bouton panier
    const cartBtn = document.getElementById('cartBtn');
    cartBtn.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.3)' },
      { transform: 'scale(1)' },
    ], { duration: 300, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
  });
});

// Checkout fictif
document.getElementById('checkoutBtn')?.addEventListener('click', () => {
  showToast('🔒 Redirection vers le paiement sécurisé…');
});

// ---------- TOAST ----------
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ---------- FILTRES PRODUITS ----------
const filterBtns = document.querySelectorAll('.filter-btn');
const products   = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    const filter = btn.dataset.filter;
    products.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);
      card.style.animation = match ? 'fadeInCard .4s var(--ease) forwards' : '';
    });
  });
});

// ---------- WISHLIST ----------
document.querySelectorAll('.product-wishlist').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const active = btn.classList.toggle('active');
    const card = btn.closest('.product-card');
    const name = card?.querySelector('.product-name')?.textContent ?? 'bijou';
    showToast(active ? `♥ ${name} ajouté aux favoris` : `♡ ${name} retiré des favoris`);
  });
});

// ---------- REVEAL ON SCROLL ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

// Ajouter l'attribut data-reveal aux éléments ciblés
const revealSelectors = [
  '.collection-card', '.product-card', '.process-step',
  '.testimonial-card', '.gallery-item', '.about-content > *',
  '.contact-form', '.stat',
];
revealSelectors.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    const delay = Math.min(i % 4, 3);
    if (delay) el.setAttribute('data-reveal-delay', String(delay + 1));
    revealObserver.observe(el);
  });
});

// ---------- PARTICLES HERO ----------
(function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const size = 2 + Math.random() * 5;
    const x = Math.random() * 100;
    const dur = 8 + Math.random() * 12;
    const del = Math.random() * 10;
    const opacity = 0.2 + Math.random() * 0.5;
    const shapes = ['50%', '30% 70% 60% 40% / 50% 30% 70% 50%'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    Object.assign(p.style, {
      position: 'absolute',
      left: `${x}%`,
      bottom: '-10px',
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: shape,
      background: `hsl(${20 + Math.random() * 40}, 80%, ${60 + Math.random() * 20}%)`,
      opacity: String(opacity),
      animation: `particleRise ${dur}s ${del}s linear infinite`,
    });
    container.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleRise {
      0%   { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: .5; }
      100% { transform: translateY(-100vh) translateX(${Math.random() > .5 ? '' : '-'}${30 + Math.random() * 60}px) rotate(${360 + Math.random() * 360}deg); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

// ---------- SMOOTH SCROLL ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ---------- NEWSLETTER FORM ----------
document.querySelector('.newsletter-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  if (input?.value) {
    showToast('🌸 Merci ! Vous êtes inscrite à nos nouvelles.');
    input.value = '';
  }
});

// ---------- CONTACT FORM ----------
document.querySelector('.contact-form')?.addEventListener('submit', e => {
  e.preventDefault();
  showToast('✉️ Message envoyé ! Réponse sous 24h.');
  e.target.reset();
});

// ---------- INIT ----------
updateCartUI();
