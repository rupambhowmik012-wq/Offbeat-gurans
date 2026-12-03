let overlayPushedState = false;
let closingFromPopstate = false;

function hasOpenOverlay() {
  return Boolean(
    document.querySelector('#guests-picker-modal.open') ||
    document.querySelector('#booking-modal.open') ||
    document.querySelector('#details-modal.open') ||
    document.querySelector('.cinema-lightbox.open') ||
    document.querySelector('.mobile-nav.open')
  );
}

function registerOverlayOpen() {
  if (!overlayPushedState) {
    history.pushState({ ogOverlay: true }, '');
    overlayPushedState = true;
  }
}

function releaseOverlayState() {
  if (overlayPushedState && !closingFromPopstate && !hasOpenOverlay()) {
    overlayPushedState = false;
    history.back();
  }
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || href.length <= 1) return;
  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: 'smooth' });
  history.replaceState(null, '', href);
});

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');

function closeMobileNav(skipHistory = false) {
  if (!mobileNav?.classList.contains('open')) return;
  mobileNav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  mobileNav.setAttribute('aria-hidden', 'true');
  if (!skipHistory) releaseOverlayState();
}

menuToggle?.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileNav.setAttribute('aria-hidden', String(!open));
  if (open) registerOverlayOpen();
  else releaseOverlayState();
});

document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click', () => {
  closeMobileNav(true);
}));

const modal = document.querySelector('#booking-modal');
const pkgInput = document.querySelector('#booking-package-input');
const pkgDisplay = document.querySelector('#booking-package-display');
const guestsInput = document.querySelector('#booking-guests-input');
const guestsTrigger = document.querySelector('#guests-trigger');
const guestsTriggerText = document.querySelector('#guests-trigger-text');
const guestsPickerModal = document.querySelector('#guests-picker-modal');
const guestsPickerClose = document.querySelector('#guests-picker-close');
const guestsGrid = document.querySelector('#guests-grid');

const WHATSAPP_NUMBER = '918100230486';

const packageLabels = {
  'Adventure Tent': 'Adventure Tent — ₹1,200 / Per Person',
  'Tent Hut': 'Tent Hut — ₹1,500 / Per Person'
};

function setBookingPackage(pkgName) {
  const label = packageLabels[pkgName] || pkgName || 'Adventure Tent — ₹1,200 / Per Person';
  if (pkgInput) pkgInput.value = label;
  if (pkgDisplay) pkgDisplay.textContent = label;
}

function formatDateDDMMYYYY(isoDate) {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function openGuestsPicker() {
  if (!guestsPickerModal) return;
  guestsPickerModal.classList.add('open');
  guestsPickerModal.setAttribute('aria-hidden', 'false');
  guestsTrigger?.setAttribute('aria-expanded', 'true');
  registerOverlayOpen();
}

function closeGuestsPicker(skipHistory = false) {
  if (!guestsPickerModal?.classList.contains('open')) return;
  guestsPickerModal.classList.remove('open');
  guestsPickerModal.setAttribute('aria-hidden', 'true');
  guestsTrigger?.setAttribute('aria-expanded', 'false');
  if (!skipHistory) releaseOverlayState();
}

if (guestsGrid && guestsInput && guestsTriggerText) {
  for (let n = 1; n <= 20; n++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'guest-choice' + (n === 2 ? ' selected' : '');
    btn.dataset.value = String(n);
    btn.setAttribute('role', 'option');
    btn.textContent = String(n);
    btn.addEventListener('click', () => {
      guestsInput.value = String(n);
      guestsTriggerText.textContent = `${n} ${n === 1 ? 'Guest' : 'Guests'}`;
      guestsGrid.querySelectorAll('.guest-choice').forEach(el => el.classList.remove('selected'));
      btn.classList.add('selected');
      closeGuestsPicker(false);
    });
    guestsGrid.appendChild(btn);
  }
}

guestsTrigger?.addEventListener('click', openGuestsPicker);
guestsPickerClose?.addEventListener('click', () => closeGuestsPicker(false));
guestsPickerModal?.addEventListener('click', e => {
  if (e.target === guestsPickerModal) closeGuestsPicker(false);
});

const openModal = (pkgName) => {
  if (pkgName) setBookingPackage(pkgName);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  registerOverlayOpen();
};

const closeModal = (skipHistory = false) => {
  if (!modal?.classList.contains('open')) return;
  closeGuestsPicker(true);
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (!skipHistory) releaseOverlayState();
};

document.querySelectorAll('[data-open-booking]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.package || 'Adventure Tent'));
});
modal?.querySelector('.modal-close')?.addEventListener('click', () => closeModal(false));
modal?.addEventListener('click', e => { if (e.target === modal) closeModal(false); });

document.querySelector('#booking-form').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const name = String(data.get('name') || '').trim();
  const phone = String(data.get('phone') || '').trim();
  const pkg = String(data.get('package') || '').trim();
  const formattedDate = formatDateDDMMYYYY(String(data.get('date') || '').trim());
  const guests = String(data.get('guests') || '').trim();
  const message = encodeURIComponent(
    `Hello Offbeat Gurans! I would like to book a stay.\n\nName: ${name}\nPhone / WhatsApp: ${phone}\nPackage: ${pkg}\nPreferred Date: ${formattedDate}\nGuests: ${guests} ${Number(guests) === 1 ? 'Guest' : 'Guests'}`
  );
  window.top.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
});

document.querySelector('#year').textContent = new Date().getFullYear();

const reviewTrack = document.querySelector('#review-track');
const reviewCarousel = document.querySelector('#review-carousel');
const reviewPrevBtn = document.querySelector('#review-prev');
const reviewNextBtn = document.querySelector('#review-next');
const reviewDots = Array.from(document.querySelectorAll('#review-dots button'));

document.querySelectorAll('.quote-card .review-read-more').forEach((btn) => {
  const card = btn.closest('.quote-card');
  const textEl = card?.querySelector('.review-text');
  if (!card || !textEl) return;
  const fullText = (textEl.dataset.fullText || textEl.textContent).trim();
  textEl.textContent = fullText;
  let expanded = false;

  btn.addEventListener('click', () => {
    expanded = !expanded;
    card.classList.toggle('expanded', expanded);
    btn.textContent = expanded ? 'Show less' : 'Read more';
  });
});

if (reviewTrack && reviewDots.length > 0) {
  let reviewIndex = 0;
  const totalReviews = reviewDots.length;

  function goToReview(idx) {
    reviewIndex = ((idx % totalReviews) + totalReviews) % totalReviews;
    reviewTrack.style.transform = `translateX(-${reviewIndex * 100}%)`;
    reviewDots.forEach((dot, i) => dot.classList.toggle('active', i === reviewIndex));
  }

  function resetReviewTimer() {
    clearInterval(reviewTimer);
    reviewTimer = setInterval(() => goToReview(reviewIndex + 1), 4500);
  }

  let reviewTimer = setInterval(() => goToReview(reviewIndex + 1), 4500);

  reviewPrevBtn?.addEventListener('click', () => {
    goToReview(reviewIndex - 1);
    resetReviewTimer();
  });

  reviewNextBtn?.addEventListener('click', () => {
    goToReview(reviewIndex + 1);
    resetReviewTimer();
  });

  reviewDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToReview(Number(dot.dataset.slide || 0));
      resetReviewTimer();
    });
  });

  let reviewSwipeStartX = 0;
  reviewCarousel?.addEventListener('touchstart', (e) => {
    clearInterval(reviewTimer);
    if (e.touches[0]) reviewSwipeStartX = e.touches[0].clientX;
  }, { passive: true });

  reviewCarousel?.addEventListener('touchend', (e) => {
    if (e.changedTouches[0]) {
      const diff = e.changedTouches[0].clientX - reviewSwipeStartX;
      if (Math.abs(diff) > 40) {
        goToReview(diff < 0 ? reviewIndex + 1 : reviewIndex - 1);
      }
    }
    resetReviewTimer();
  });

  reviewCarousel?.addEventListener('mouseenter', () => clearInterval(reviewTimer));
  reviewCarousel?.addEventListener('mouseleave', resetReviewTimer);
}

const aboutSection = document.querySelector('#about');
const aboutStage = document.querySelector('#about-btn-stage');
const aboutBtn = document.querySelector('#about-know-btn');
const butterflyCanvas = document.querySelector('#about-butterfly-canvas');

const WHATSAPP_TEXT = encodeURIComponent(
  'Hello Offbeat Gurans! 🌿 I visited your website and would love to know more about staying at your campsite in Mangzing.'
);
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`;

aboutBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  window.top.location.href = WHATSAPP_URL;
});

if (aboutSection && aboutStage && aboutBtn && butterflyCanvas) {
  const ctx = butterflyCanvas.getContext('2d');
  let lastTime = 0;

  const butterflies = [
    {
      t: 0.14,
      speed: 0.095,
      flapFreq: 13.5,
      flapPhase: 0,
      scale: 0.88,
      orbitPadX: 12,
      orbitPadY: 10,
      wobbleFreq: 3.1,
      wobbleAmp: 2.5,
      upperColor: '#f49a24',
      lowerColor: '#e07219',
      trimColor: '#1b1610'
    },
    {
      t: 0.64,
      speed: 0.082,
      flapFreq: 15,
      flapPhase: 2.1,
      scale: 0.76,
      orbitPadX: 14,
      orbitPadY: 12,
      wobbleFreq: 2.7,
      wobbleAmp: 3,
      upperColor: '#e8c247',
      lowerColor: '#9bbd3b',
      trimColor: '#142411'
    }
  ];

  function resizeButterflyCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = butterflyCanvas.getBoundingClientRect();
    butterflyCanvas.width = Math.max(1, Math.round(rect.width * dpr));
    butterflyCanvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getFlightPoint(b, timeSec, cx, cy, rx, ry) {
    const angle = b.t * Math.PI * 2;
    const figureX = Math.cos(angle) * rx;
    const figureY = Math.sin(angle) * ry + Math.sin(angle * 2) * 2;
    const flutterY = Math.sin(timeSec * b.wobbleFreq + b.flapPhase) * b.wobbleAmp;
    return {
      x: cx + figureX,
      y: cy + figureY + flutterY
    };
  }

  function renderButterfly(b, x, y, heading, flapAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading + Math.PI / 2);
    ctx.scale(b.scale, b.scale);

    const wingSpan = 0.24 + 0.76 * Math.abs(Math.cos(flapAngle));

    ctx.save();
    ctx.translate(3, 6);
    ctx.scale(wingSpan, 0.9);
    ctx.fillStyle = 'rgba(14, 37, 20, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-6, -2, 7.5, 5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -2, 7.5, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side * wingSpan, 1);

      ctx.fillStyle = b.upperColor;
      ctx.strokeStyle = b.trimColor;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.bezierCurveTo(6, -12, 16, -10, 15, -1);
      ctx.bezierCurveTo(14, 3, 6, 4, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(25, 20, 12, 0.45)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(1, -1);
      ctx.lineTo(12, -6);
      ctx.moveTo(1, 0);
      ctx.lineTo(12, -2);
      ctx.stroke();

      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(13.2, -5.5, 0.85, 0, Math.PI * 2);
      ctx.arc(13.5, -2.5, 0.75, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = b.lowerColor;
      ctx.strokeStyle = b.trimColor;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 1.5);
      ctx.bezierCurveTo(7, 2, 12, 7, 9, 12);
      ctx.bezierCurveTo(6, 14, 2, 10, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });

    ctx.fillStyle = b.trimColor;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 1.35, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = b.trimColor;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-0.5, -4);
    ctx.quadraticCurveTo(-3.2, -8.5, -4.5, -9.2);
    ctx.moveTo(0.5, -4);
    ctx.quadraticCurveTo(3.2, -8.5, 4.5, -9.2);
    ctx.stroke();

    ctx.restore();
  }

  function animateButterflies(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const timeSec = now / 1000;

    const w = butterflyCanvas.clientWidth;
    const h = butterflyCanvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const maxRx = Math.max(16, w / 2 - 28);
    const maxRy = Math.max(14, h / 2 - 24);
    const btnRx = aboutBtn.offsetWidth / 2;
    const btnRy = aboutBtn.offsetHeight / 2;

    butterflies.forEach((b) => {
      const rx = Math.min(maxRx, btnRx + b.orbitPadX);
      const ry = Math.min(maxRy, btnRy + b.orbitPadY);
      const prevPos = getFlightPoint(b, timeSec - 0.016, cx, cy, rx, ry);
      b.t = (b.t + dt * b.speed) % 1;
      const pos = getFlightPoint(b, timeSec, cx, cy, rx, ry);
      const heading = Math.atan2(pos.y - prevPos.y, pos.x - prevPos.x);
      const flapAngle = timeSec * b.flapFreq + b.flapPhase;
      renderButterfly(b, pos.x, pos.y, heading, flapAngle);
    });

    requestAnimationFrame(animateButterflies);
  }

  resizeButterflyCanvas();
  window.addEventListener('resize', resizeButterflyCanvas);
  requestAnimationFrame(animateButterflies);
}

const PHOTOS_ALBUM_URL = 'https://photos.app.goo.gl/iNftnwhgdwFsZb4w8';

const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
let activeCinemaCloseFn = null;

galleryItems.forEach((item) => {
  const handleTilt = (clientX, clientY) => {
    const rect = item.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * 14;
    const rotateY = (x - 0.5) * 14;
    item.style.setProperty('--gx', `${x * 100}%`);
    item.style.setProperty('--gy', `${y * 100}%`);
    item.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    item.classList.add('is-tilting');
  };

  const resetTilt = () => {
    item.style.transform = '';
    item.classList.remove('is-tilting');
  };

  item.addEventListener('mousemove', (e) => handleTilt(e.clientX, e.clientY));
  item.addEventListener('mouseleave', resetTilt);
  item.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handleTilt(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  item.addEventListener('touchend', resetTilt);

  item.addEventListener('click', () => openCinemaLightbox(Number(item.dataset.index || 0)));
});

function openCinemaLightbox(startIndex) {
  let current = startIndex;
  const photos = galleryItems.map((el) => ({
    src: el.querySelector('img').src,
    alt: el.querySelector('img').alt,
    caption: el.dataset.caption || el.querySelector('img').alt
  }));

  const box = document.createElement('div');
  box.className = 'cinema-lightbox';
  box.innerHTML = `
    <div class="cinema-top">
      <span class="cinema-count"></span>
      <button class="cinema-close" type="button" aria-label="Close gallery">×</button>
    </div>
    <div class="cinema-stage">
      <button class="cinema-nav cinema-prev" type="button" aria-label="Previous photo">‹</button>
      <img src="" alt="">
      <button class="cinema-nav cinema-next" type="button" aria-label="Next photo">›</button>
    </div>
    <div class="cinema-bottom">
      <p class="cinema-caption"></p>
      <div class="cinema-thumbs">
        ${photos.map((p, i) => `<img src="${p.src}" alt="${p.alt}" data-thumb="${i}">`).join('')}
      </div>
    </div>
  `;

  const stageImg = box.querySelector('.cinema-stage img');
  const countEl = box.querySelector('.cinema-count');
  const captionEl = box.querySelector('.cinema-caption');
  const thumbs = box.querySelectorAll('.cinema-thumbs img');

  const goToAlbum = () => {
    window.top.location.href = PHOTOS_ALBUM_URL;
  };

  const stepNext = () => {
    if (current >= photos.length - 1) {
      goToAlbum();
    } else {
      render(current + 1);
    }
  };

  const stepPrev = () => {
    render((current - 1 + photos.length) % photos.length);
  };

  const render = (index) => {
    current = (index + photos.length) % photos.length;
    stageImg.style.opacity = '0.2';
    stageImg.style.transform = 'scale(0.95)';
    setTimeout(() => {
      stageImg.src = photos[current].src;
      stageImg.alt = photos[current].alt;
      countEl.textContent = current === photos.length - 1
        ? `${current + 1} / ${photos.length} · Next → More Photos`
        : `${current + 1} / ${photos.length}`;
      captionEl.textContent = photos[current].caption;
      thumbs.forEach((t, i) => t.classList.toggle('active', i === current));
      stageImg.style.opacity = '1';
      stageImg.style.transform = 'scale(1)';
    }, 110);
  };

  const closeBox = (skipHistory = false) => {
    box.classList.remove('open');
    document.body.style.overflow = '';
    activeCinemaCloseFn = null;
    setTimeout(() => box.remove(), 250);
    document.removeEventListener('keydown', onKey);
    if (!skipHistory) releaseOverlayState();
  };

  activeCinemaCloseFn = closeBox;

  const onKey = (e) => {
    if (e.key === 'Escape') closeBox(false);
    if (e.key === 'ArrowRight') stepNext();
    if (e.key === 'ArrowLeft') stepPrev();
  };

  box.querySelector('.cinema-close').addEventListener('click', () => closeBox(false));
  box.querySelector('.cinema-prev').addEventListener('click', stepPrev);
  box.querySelector('.cinema-next').addEventListener('click', stepNext);
  thumbs.forEach((t) => t.addEventListener('click', () => render(Number(t.dataset.thumb))));
  box.addEventListener('click', (e) => { if (e.target === box || e.target === box.querySelector('.cinema-stage')) closeBox(false); });

  let touchStartX = 0;
  box.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      if (diff < 0) stepNext();
      else stepPrev();
    }
  });

  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(box);
  render(current);
  requestAnimationFrame(() => box.classList.add('open'));
  registerOverlayOpen();
}

const reachRoutesData = {
  newmal: [
    {
      num: '01',
      title: 'Arrive at New Mal Jn. by Train',
      pill: '1.5 hr to Mangzing',
      text: 'Reach New Mal Junction by train. From here, Mangzing is about 1.5 hours by reserved car, or you can head to Odlabari.'
    },
    {
      num: '02',
      title: 'Reach Odlabari by Share Car or Bus',
      pill: 'Share Car / Bus',
      text: 'From the station, take a local share car or bus to reach Odlabari.'
    },
    {
      num: '03',
      title: 'Odlabari → Mangzing Village',
      pill: '12 PM – 2 PM · 2 Cars',
      text: 'From Odlabari, service cars (only 2 cars available between 12:00 PM and 2:00 PM) run towards Mangzing Village.'
    }
  ],
  njp: [
    {
      num: '01',
      title: 'Arrive at New Jalpaiguri (NJP) by Train',
      pill: '2.5 hr to Mangzing',
      text: 'Reach New Jalpaiguri by train. It takes around 2.5 hours to Mangzing by reserved car, or you can proceed to Odlabari.'
    },
    {
      num: '02',
      title: 'Reach Odlabari by Share Car or Bus',
      pill: 'Share Car / Bus',
      text: 'Take a share car or bus from New Jalpaiguri towards Odlabari.'
    },
    {
      num: '03',
      title: 'Odlabari → Mangzing Village',
      pill: '12 PM – 2 PM · 2 Cars',
      text: 'From Odlabari, service cars (only 2 cars available between 12:00 PM and 2:00 PM) go towards Mangzing Village.'
    }
  ],
  owncar: [
    {
      num: '01',
      title: 'Drive via Odlabari Towards Mangzing',
      pill: 'Flexible Arrival',
      text: 'You may also reach Offbeat Gurans directly by your own or rented car.'
    },
    {
      num: '02',
      title: 'Follow Google Location Pin',
      pill: 'Mangzing Village',
      text: 'Open the Google Location link to navigate straight to Mangzing Village and the campsite.'
    }
  ]
};

const reachTimelineEl = document.querySelector('#reach-timeline');
const reachTabs = document.querySelectorAll('.reach-tab');

function renderReachRoute(routeKey) {
  const steps = reachRoutesData[routeKey];
  if (!steps || !reachTimelineEl) return;
  reachTimelineEl.innerHTML = steps.map((s) => `
    <article class="reach-step">
      <div class="reach-step-num">${s.num}</div>
      <div>
        <div class="reach-step-head">
          <h3>${s.title}</h3>
          <span class="reach-pill">${s.pill}</span>
        </div>
        <p>${s.text}</p>
      </div>
    </article>
  `).join('');
}

reachTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    reachTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderReachRoute(tab.dataset.route);
  });
});
renderReachRoute('newmal');

const slider = document.getElementById('feature-slider');
const rightArrow = document.getElementById('slide-right');
const dots = document.querySelectorAll('#slider-dots i');

if (slider && rightArrow) {
  rightArrow.addEventListener('click', () => {
    slider.scrollBy({ left: 172, behavior: 'smooth' });
  });

  slider.addEventListener('scroll', () => {
    const scrollIndex = Math.round(slider.scrollLeft / 172);
    dots.forEach((dot, index) => {
      if (dot) dot.classList.toggle('active', index === scrollIndex);
    });
  });
}

const windImages = [
  'camp-view.jpg',
  'image-2.jpg',
  'image-3.jpg',
  'image-4.jpg'
];

windImages.forEach(src => {
  const img = new Image();
  img.src = src;
});

let currentImgIndex = 0;
const heroSection = document.querySelector('.hero');
const heroTitle = document.querySelector('.hero h1');
const closerLeaf = document.querySelector('.leaf-png');

function spawnFallingLeaves() {
  if (!heroSection) return;
  for (let i = 0; i < 18; i++) {
    const leaf = document.createElement('div');
    leaf.innerHTML = '<img src="falling-leaf.png" style="width: 28px; height: auto;">';
    leaf.className = 'falling-leaf';
    leaf.style.left = (Math.random() * 120) + '%';
    leaf.style.top = '-' + (Math.random() * 40 + 5) + '%';
    const fallDuration = 4 + Math.random() * 3.5;
    leaf.style.animation = `smoothLeafFall ${fallDuration}s linear forwards`;
    heroSection.appendChild(leaf);
    setTimeout(() => leaf.remove(), fallDuration * 1000);
  }
}

function cycleHeroBackground() {
  if (!heroSection) return;
  const nextIndex = (currentImgIndex + 1) % windImages.length;
  const fadeLayer = document.createElement('div');
  fadeLayer.style.position = 'absolute';
  fadeLayer.style.inset = '0';
  fadeLayer.style.zIndex = '0';
  fadeLayer.style.backgroundImage = `linear-gradient(90deg, rgba(5,16,10,0.8), rgba(5,16,10,0.1)), url('${windImages[nextIndex]}')`;
  fadeLayer.style.backgroundSize = 'cover';
  fadeLayer.style.backgroundPosition = 'center';
  fadeLayer.style.opacity = '0';
  fadeLayer.style.transition = 'opacity 1.5s ease-in-out';

  heroSection.insertBefore(fadeLayer, heroSection.firstChild);
  requestAnimationFrame(() => {
    fadeLayer.style.opacity = '1';
  });

  setTimeout(() => {
    currentImgIndex = nextIndex;
    heroSection.style.backgroundImage = fadeLayer.style.backgroundImage;
    fadeLayer.remove();
  }, 1550);
}

function startContinuousHeroWind() {
  if (heroTitle) heroTitle.classList.add('wind-text-tilt');
  if (closerLeaf) closerLeaf.classList.add('wind-leaf-flutter');
  spawnFallingLeaves();
  setInterval(spawnFallingLeaves, 4500);
  setInterval(cycleHeroBackground, 6000);
}

window.addEventListener('DOMContentLoaded', () => {
  startContinuousHeroWind();
});

const packageDetailsData = {
  adventure: {
    name: 'Adventure Tent',
    eyebrow: 'OPEN-SKY CAMPING',
    price: '₹1,200 <small>/ PP</small>',
    stayInfo: '<strong>Stay Setup:</strong> Standard adventure tent pitched directly under the open sky (no overhead hut/shed). Ideal for guests who want a raw, close-to-nature camping vibe. Fits up to 2 guests per tent.'
  },
  tenthut: {
    name: 'Tent Hut',
    eyebrow: 'SHELTERED HUT CAMPING',
    price: '₹1,500 <small>/ PP</small>',
    stayInfo: '<strong>Stay Setup:</strong> Cozy camping tent placed inside a protective overhead bamboo/wooden hut shed for extra shade, weather protection, and comfort. Fits up to 2 guests per tent.'
  }
};

const detailsModal = document.querySelector('#details-modal');
const detailsModalCard = document.querySelector('#details-modal-card');
const detailsScrollCue = document.querySelector('#details-scroll-cue');
const detailsCloseBtn = document.querySelector('#details-close');
const detailsBookBtn = document.querySelector('#details-book-btn');
let activeDetailsPackage = 'Adventure Tent';

function updateDetailsScrollCue() {
  if (!detailsModalCard || !detailsScrollCue) return;
  const remaining = detailsModalCard.scrollHeight - detailsModalCard.scrollTop - detailsModalCard.clientHeight;
  detailsScrollCue.classList.toggle('hidden', remaining <= 24);
}

detailsModalCard?.addEventListener('scroll', updateDetailsScrollCue, { passive: true });

function openDetailsModal(key) {
  const pkg = packageDetailsData[key];
  if (!pkg || !detailsModal) return;
  activeDetailsPackage = pkg.name;
  document.querySelector('#details-eyebrow').textContent = pkg.eyebrow;
  document.querySelector('#details-title').textContent = pkg.name;
  document.querySelector('#details-price').innerHTML = pkg.price;
  document.querySelector('#details-stay-info').innerHTML = pkg.stayInfo;
  detailsModal.classList.add('open');
  detailsModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (detailsModalCard) detailsModalCard.scrollTop = 0;
  requestAnimationFrame(updateDetailsScrollCue);
  registerOverlayOpen();
}

function closeDetailsModal(skipHistory = false) {
  if (!detailsModal?.classList.contains('open')) return;
  detailsModal.classList.remove('open');
  detailsModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (!skipHistory) releaseOverlayState();
}

document.querySelectorAll('[data-open-details]').forEach(btn => {
  btn.addEventListener('click', () => openDetailsModal(btn.dataset.openDetails));
});

detailsCloseBtn?.addEventListener('click', () => closeDetailsModal(false));
detailsModal?.addEventListener('click', e => {
  if (e.target === detailsModal) closeDetailsModal(false);
});

detailsBookBtn?.addEventListener('click', () => {
  closeDetailsModal(true);
  openModal(activeDetailsPackage);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (guestsPickerModal?.classList.contains('open')) {
      closeGuestsPicker(false);
      return;
    }
    if (detailsModal?.classList.contains('open')) closeDetailsModal(false);
    if (modal?.classList.contains('open')) closeModal(false);
    if (mobileNav?.classList.contains('open')) closeMobileNav(false);
  }
});

window.addEventListener('popstate', () => {
  if (!hasOpenOverlay()) {
    overlayPushedState = false;
    return;
  }
  closingFromPopstate = true;
  if (guestsPickerModal?.classList.contains('open')) {
    closeGuestsPicker(true);
    history.pushState({ ogOverlay: true }, '');
    closingFromPopstate = false;
    return;
  }
  overlayPushedState = false;
  if (activeCinemaCloseFn) activeCinemaCloseFn(true);
  if (detailsModal?.classList.contains('open')) closeDetailsModal(true);
  if (modal?.classList.contains('open')) closeModal(true);
  if (mobileNav?.classList.contains('open')) closeMobileNav(true);
  closingFromPopstate = false;
});

document.addEventListener('gesturestart', e => {
  if (e.cancelable) e.preventDefault();
});

document.addEventListener('gesturechange', e => {
  if (e.cancelable) e.preventDefault();
});

document.addEventListener('gestureend', e => {
  if (e.cancelable) e.preventDefault();
});

document.addEventListener('wheel', e => {
  if (e.ctrlKey && e.cancelable) e.preventDefault();
}, { passive: false });
