// Menyu ma'lumotlari (foydalanuvchi so'ragan 7 ta taom + namuna narxlar)
const MENU_ITEMS = [
  {
    id: 'salatli-hotdog',
    category: 'hotdog',
    badge: 'Barra',
    name: 'Salatli hotdog',
    desc: 'Yumshoq kunjutli bulochka, sersuv sosiska, barra bodring, pomidor, makkajo‘xori va mayin sous.',
    price: 18000,
    image: 'images/salatli-hotdog.jpg'
  },
  {
    id: 'qazili-hotdog',
    category: 'hotdog',
    badge: 'Xit',
    name: 'Qazili hotdog',
    desc: 'Dudlangan halol qazi bo‘laklari, yumshoq kunjutli bulochka, barra salat, qizil piyoz va maxsus sous.',
    price: 28000,
    image: 'images/qazi-hotdog.jpg'
  },
  {
    id: 'katletli-hotdog',
    category: 'hotdog',
    badge: 'To‘yimli',
    name: 'Katletli hotdog',
    desc: 'Grilda pishgan shirali mol go‘shti kotleti, erigan pishloq, tuzlangan bodring va maxsus burger sousi.',
    price: 26000,
    image: 'images/katletli-hotdog.jpg'
  },
  {
    id: 'shashlikli-hotdog',
    category: 'hotdog',
    badge: 'Olovli',
    name: 'Shashlikli hotdog',
    desc: 'Ko‘mirda pishirilgan yumshoq shashlik bo‘laklari, piyoz, ko‘katlar, pomidor va tutunli sous.',
    price: 30000,
    image: 'images/shashlikli-hotdog.jpg'
  },
  {
    id: 'asarti',
    category: 'asarti',
    badge: 'Maxsus',
    name: 'Asarti',
    desc: 'Qazi, sosiska, gril go‘shti, erigan cheddar pishloq va halapenyo jamlangan boy ta’mli asarti.',
    price: 36000,
    image: 'images/asarti.jpg'
  },
  {
    id: 'cheeseburger',
    category: 'burger',
    badge: 'Xit',
    name: 'Cheeseburger',
    desc: 'Shirali mol go‘shti kotleti, ikki qavat erigan cheddar pishlog‘i, karamellangan piyoz va pomidor.',
    price: 32000,
    image: 'images/burger.jpg'
  },
  {
    id: 'chicken-burger',
    category: 'burger',
    badge: 'Qarsildoq',
    name: 'Chicken burger',
    desc: 'Qarsildoq panirovkadagi tovuq filesi, barra salat bargi, cheddar pishloq va qaymoqli sarimsoq sous.',
    price: 28000,
    image: 'images/chicken-burger.jpg'
  }
];

let cart = {};
let currentSlide = 0;
let carouselTimer = null;
const SLIDE_DURATION = 5500;

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initCarousel();
  renderMenu('all');
  initFilters();
  initCart();
  initRevealAnimations();
});

function formatSum(val) {
  return val.toLocaleString('uz-UZ') + ' so‘m';
}

/* Kun / Tun rejimi */
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('themeToggle');
  const iconEl = document.getElementById('themeIcon');
  const labelEl = document.getElementById('themeLabel');

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('mustang_theme') || 'dark';
  } catch (e) {
    savedTheme = 'dark';
  }

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (theme === 'light') {
      iconEl.textContent = '🌙';
      labelEl.textContent = 'Tun';
    } else {
      iconEl.textContent = '☀️';
      labelEl.textContent = 'Kun';
    }
    try {
      localStorage.setItem('mustang_theme', theme);
    } catch (e) {
      // ignore storage errors in restricted environments
    }
  };

  applyTheme(savedTheme);

  toggleBtn.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    showToast(nextTheme === 'light' ? 'Kun rejimi yoqildi ☀️' : 'Tun rejimi yoqildi 🌙');
  });
}

/* Navbar */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navLinks.querySelectorAll('a').forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

/* Hero Carousel */
function initCarousel() {
  const slides = Array.from(document.querySelectorAll('.carousel-slide'));
  const dots = Array.from(document.querySelectorAll('.dot'));
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');
  const progressBar = document.getElementById('carouselProgressBar');
  const carousel = document.getElementById('heroCarousel');

  function goToSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    restartProgress();
  }

  function restartProgress() {
    clearInterval(carouselTimer);
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    void progressBar.offsetWidth;
    progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
    progressBar.style.width = '100%';
    carouselTimer = setInterval(() => goToSlide(currentSlide + 1), SLIDE_DURATION);
  }

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  dots.forEach((dot) => {
    dot.addEventListener('click', () => goToSlide(Number(dot.dataset.index)));
  });

  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  carousel.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
    }
  }, { passive: true });

  carousel.addEventListener('mouseenter', () => clearInterval(carouselTimer));
  carousel.addEventListener('mouseleave', restartProgress);

  restartProgress();
}

/* Menu & Filters */
function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenu(btn.dataset.category);
    });
  });
}

function renderMenu(category) {
  const grid = document.getElementById('menuGrid');
  const filtered = category === 'all'
    ? MENU_ITEMS
    : MENU_ITEMS.filter((item) => item.category === category);

  grid.innerHTML = filtered.map((item) => `
    <article class="menu-card">
      <div class="menu-img-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <span class="menu-badge">${item.badge}</span>
      </div>
      <div class="menu-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="menu-foot">
          <span class="menu-price">${formatSum(item.price)}</span>
          <button class="add-btn" type="button" data-id="${item.id}">+ Savatga</button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
}

/* Cart */
function initCart() {
  const openBtn = document.getElementById('cartOpenBtn');
  const closeBtn = document.getElementById('cartCloseBtn');
  const backdrop = document.getElementById('cartBackdrop');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const modal = document.getElementById('orderModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  const toggleCart = (open) => {
    document.getElementById('cartDrawer').classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  };

  openBtn.addEventListener('click', () => toggleCart(true));
  closeBtn.addEventListener('click', () => toggleCart(false));
  backdrop.addEventListener('click', () => toggleCart(false));

  checkoutBtn.addEventListener('click', () => {
    const entries = Object.values(cart);
    if (!entries.length) {
      showToast('Avval menyudan taom tanlang!');
      return;
    }
    const summaryEl = document.getElementById('modalSummary');
    const total = entries.reduce((sum, e) => sum + e.price * e.qty, 0);
    summaryEl.innerHTML = entries.map((e) => `<div>• ${e.name} × ${e.qty} — <strong>${formatSum(e.price * e.qty)}</strong></div>`).join('')
      + `<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1)">Jami: <strong>${formatSum(total)}</strong></div>`;
    toggleCart(false);
    modal.classList.add('open');
  });

  modalCloseBtn.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  renderCart();
}

function addToCart(id) {
  const item = MENU_ITEMS.find((m) => m.id === id);
  if (!item) return;
  if (cart[id]) {
    cart[id].qty += 1;
  } else {
    cart[id] = { ...item, qty: 1 };
  }
  renderCart();
  const badge = document.getElementById('cartCount');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  showToast(`${item.name} savatga qo‘shildi`);
}

function updateQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  renderCart();
}

function renderCart() {
  const itemsEl = document.getElementById('cartItems');
  const countEl = document.getElementById('cartCount');
  const totalEl = document.getElementById('cartTotal');
  const entries = Object.values(cart);

  const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);
  const totalSum = entries.reduce((sum, e) => sum + e.price * e.qty, 0);

  countEl.textContent = totalCount;
  totalEl.textContent = formatSum(totalSum);

  if (!entries.length) {
    itemsEl.innerHTML = '<p class="cart-empty">Savatingiz hozircha bo‘sh. Menyudan mazali taomlarni tanlang!</p>';
    return;
  }

  itemsEl.innerHTML = entries.map((e) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${e.name}</strong>
        <span>${formatSum(e.price * e.qty)}</span>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" type="button" data-action="dec" data-id="${e.id}">−</button>
        <span>${e.qty}</span>
        <button class="qty-btn" type="button" data-action="inc" data-id="${e.id}">+</button>
      </div>
    </div>
  `).join('');

  itemsEl.querySelectorAll('.qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateQty(btn.dataset.id, btn.dataset.action === 'inc' ? 1 : -1);
    });
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* Scroll Reveal */
function initRevealAnimations() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach((el) => observer.observe(el));
}
