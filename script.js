/* ============================================
   SleepyMilk — Enhanced Script v2.1
   ============================================ */

/* ── VIDEO BACKGROUND ── */
(function () {
  const wrap    = document.getElementById('heroVideoWrap');
  const video   = document.getElementById('heroBgVideo');
  const hero    = document.getElementById('hero');
  const controls= document.getElementById('videoControls');
  const btnPlay = document.getElementById('btnPlayPause');
  const btnMute = document.getElementById('btnMute');

  if (!video || !wrap) return;

  // Check if any <source> exists AND has a valid src
  const sources = video.querySelectorAll('source');
  const hasVideo = [...sources].some(s => s.src && s.src !== window.location.href);

  if (!hasVideo) {
    // No video → fallback mode
    wrap.classList.add('no-video');
    return;
  }

  // Video exists → activate video mode
  wrap.classList.add('has-video');
  hero.classList.add('video-mode');
  controls.style.display = 'flex';

  // Slight parallax on video while scrolling
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    video.style.transform = `translate(-50%, calc(-50% + ${y * 0.25}px)) scale(1.04)`;
  }, { passive: true });

  // Play / Pause button
  btnPlay.addEventListener('click', () => {
    if (video.paused) {
      video.play();
      btnPlay.className = 'video-ctrl-btn pause-state';
    } else {
      video.pause();
      btnPlay.className = 'video-ctrl-btn play-state';
    }
  });

  // Mute / Unmute (video starts muted by default)
  btnMute.addEventListener('click', () => {
    video.muted = !video.muted;
    btnMute.className = video.muted
      ? 'video-ctrl-btn muted-state'
      : 'video-ctrl-btn unmuted-state';
  });

  // Pause when section is not visible (performance)
  const heroObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { video.play(); }
      else { video.pause(); }
    });
  }, { threshold: 0.1 });
  heroObs.observe(hero);
})();

/* ── CUSTOM CURSOR ── */
(function() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover effect on interactive elements
  document.querySelectorAll('a, button, .product-card, .feature-item, .step, .tcard').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();

/* ── SCROLL PROGRESS BAR ── */
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (scrolled / maxScroll) * 100;
  document.getElementById('scrollProgress').style.width = pct + '%';
});

/* ── NAVBAR SCROLL ── */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

/* ── PARTICLE CANVAS ── */
(function() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); createParticles(); });

  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.r = Math.random() * 2 + .5;
    this.speed = Math.random() * .4 + .1;
    this.angle = Math.random() * Math.PI * 2;
    this.opacity = Math.random() * .35 + .05;
    this.pulse = Math.random() * Math.PI * 2;
  };
  Particle.prototype.update = function() {
    this.y -= this.speed;
    this.x += Math.sin(this.angle + Date.now() * .0005) * .3;
    this.pulse += .02;
    this.opacity = (.12 + Math.sin(this.pulse) * .06);
    if (this.y < -10) this.reset(), this.y = H + 10;
  };
  Particle.prototype.draw = function() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(45,122,110,${this.opacity})`;
    ctx.fill();
  };

  function createParticles() {
    const count = Math.min(80, Math.floor(W * H / 12000));
    particles = Array.from({ length: count }, () => new Particle());
  }
  createParticles();

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(45,122,110,${.06 * (1 - dist / 110)})`;
          ctx.lineWidth = .5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ── COUNTER ANIMATION ── */
function animateCounter(el, target, duration) {
  const start = performance.now();
  const isDecimal = target % 1 !== 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = isDecimal ? (eased * target).toFixed(1) : Math.round(eased * target);
    el.textContent = current;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ── INTERSECTION OBSERVER ── */
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;

    // Counter
    if (el.dataset.count !== undefined) {
      animateCounter(el, parseFloat(el.dataset.count), 1800);
    }

    // Reveal
    el.classList.add('visible');
    io.unobserve(el);
  });
}, { threshold: 0.15 });

// Observe counters
document.querySelectorAll('[data-count]').forEach(el => {
  io.observe(el);
});

// Observe scroll reveals
document.querySelectorAll('.step, .feature-item, .product-card, .tcard, .section-title, .section-label').forEach(el => {
  el.classList.add('scroll-reveal');
  io.observe(el);
});

// Staggered step animations
document.querySelectorAll('.step').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.1) + 's';
});
document.querySelectorAll('.tcard').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.12) + 's';
});
document.querySelectorAll('.feature-item').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.08) + 's';
});

/* ── HERO REVEAL ── */
(function() {
  const items = document.querySelectorAll('.reveal-item');
  function reveal() {
    items.forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), 100 + i * 150);
    });
  }
  // Trigger after short delay for page load
  setTimeout(reveal, 200);
})();

/* ── MAGNETIC BUTTON EFFECT ── */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top  - rect.height / 2;
    this.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
  });
  btn.addEventListener('mouseleave', function() {
    this.style.transform = '';
  });
});

/* ── RIPPLE EFFECT ── */
document.querySelectorAll('.btn-primary, .nav-cta, .cta-btn, .pc-btn-detail, .modal-btn-visit').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width  = ripple.style.height = Math.max(rect.width, rect.height) + 'px';
    ripple.style.left   = (e.clientX - rect.left  - rect.width / 2) + 'px';
    ripple.style.top    = (e.clientY - rect.top   - rect.height / 2) + 'px';
    this.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

/* ── PARALLAX ON HERO ── */
(function() {
  const visual = document.getElementById('heroVisual');
  const content = document.getElementById('heroContent');
  if (!visual || !content) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        if (window.innerWidth > 1000) {
          visual.style.transform = `translateY(calc(-50% + ${scrollY * 0.12}px))`;
        }
        content.style.transform = `translateY(${scrollY * 0.06}px)`;
        ticking = false;
      });
      ticking = true;
    }
  });
})();

/* ── TILT EFFECT ON PRODUCT CARD ── */
document.querySelectorAll('.hover-tilt').forEach(card => {
  card.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    this.style.transform = `translateY(-8px) rotate(.5deg) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  });
  card.addEventListener('mouseleave', function() {
    this.style.transform = '';
  });
});

/* ── MODAL (Product Detail) ── */
function openModal() {
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(e, force) {
  if (force || (e && e.target === document.getElementById('modalOverlay'))) {
    document.getElementById('modalOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ── ORDER MODAL ── */
function openOrderModal() {
  document.getElementById('orderOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  goToStep1(); // always reset to step 1
}
function closeOrderModal(e, force) {
  if (force || (e && e.target === document.getElementById('orderOverlay'))) {
    document.getElementById('orderOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ── STEP NAVIGATION ── */
function goToStep1() {
  document.getElementById('step1').style.display = '';
  document.getElementById('step2').style.display = 'none';
  document.getElementById('ordSuccess').style.display = 'none';
  document.getElementById('ordError').style.display = 'none';
}

function goToStep2() {
  // Validasi step 1
  const nama   = document.getElementById('ord-nama').value.trim();
  const wa     = document.getElementById('ord-wa').value.trim();
  const produk = document.getElementById('ord-produk').value;
  const alamat = document.getElementById('ord-alamat').value.trim();

  if (!nama || !wa || !produk || !alamat) {
    alert('Lengkapi semua field wajib (bintang merah) dulu ya!');
    return;
  }

  // Build ringkasan
  const jumlah = parseInt(document.getElementById('ord-jumlah').value) || 1;
  const total  = PRICE_MAP[produk] ? PRICE_MAP[produk] * jumlah : 0;
  const fmt    = n => 'Rp ' + n.toLocaleString('id-ID');

  document.getElementById('orderSummary').innerHTML = `
    <div class="order-summary-row"><span class="label">Produk</span><span class="val">${produk.split('(')[0].trim()}</span></div>
    <div class="order-summary-row"><span class="label">Jumlah</span><span class="val">${jumlah} pcs</span></div>
    <div class="order-summary-row"><span class="label">Alamat</span><span class="val" style="text-align:right;max-width:55%">${alamat.slice(0,50)}${alamat.length>50?'...':''}</span></div>
    <div class="order-summary-row total"><span class="label">Total</span><span class="val">${fmt(total)}</span></div>
  `;

  // Update amount display
  document.getElementById('qrisAmount').textContent = fmt(total);
  document.getElementById('codAmount').textContent  = fmt(total);

  document.getElementById('step1').style.display = 'none';
  document.getElementById('step2').style.display = '';
  switchPayMethod('qris'); // default QRIS
}

/* ── PAYMENT METHOD SWITCH ── */
let currentPayMethod = 'qris';

function switchPayMethod(method) {
  currentPayMethod = method;
  document.getElementById('payQris').style.display = method === 'qris' ? '' : 'none';
  document.getElementById('payCod').style.display  = method === 'cod'  ? '' : 'none';
  document.getElementById('tabQris').classList.toggle('active', method === 'qris');
  document.getElementById('tabCod').classList.toggle('active',  method === 'cod');
}

/* ── BUKTI UPLOAD PREVIEW ── */
function previewBukti(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    document.getElementById('previewImg').src = ev.target.result;
    document.getElementById('uploadPlaceholder').style.display = 'none';
    document.getElementById('uploadPreview').style.display = 'flex';
  };
  reader.readAsDataURL(file);
}

/* ── ORDER: Qty control ── */
function changeQty(delta) {
  const inp = document.getElementById('ord-jumlah');
  let val = parseInt(inp.value) + delta;
  val = Math.max(1, Math.min(50, val));
  inp.value = val;
  updateOrderTotal();
}

/* ── ORDER: Auto-calculate total ── */
const PRICE_MAP = {
  'SleepyMilk Original (Rp 18.000)' : 18000,
  'SleepyMilk Lite (Rp 15.000)'     : 15000,
  'Bundle 3 pcs (Rp 48.000)'        : 48000,
  'Bundle 6 pcs (Rp 90.000)'        : 90000,
};

function updateOrderTotal() {
  const produk  = document.getElementById('ord-produk').value;
  const jumlah  = parseInt(document.getElementById('ord-jumlah').value) || 1;
  const row     = document.getElementById('orderTotalRow');
  const priceEl = document.getElementById('orderTotalPrice');

  if (!produk || !PRICE_MAP[produk]) { row.style.display = 'none'; return; }
  const total = PRICE_MAP[produk] * jumlah;
  priceEl.textContent = 'Rp ' + total.toLocaleString('id-ID');
  row.style.display = 'flex';
}

document.getElementById('ord-produk')?.addEventListener('change', updateOrderTotal);


/* ── SMOOTH ACTIVE NAV HIGHLIGHTING ── */
(function() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.getAttribute('id');
    });
    navLinks.forEach(a => {
      a.style.color = (a.getAttribute('href') === '#' + current) ? 'var(--teal)' : '';
    });
  });
})();

/* ── PHONE SCREEN LIVE CLOCK ── */
(function() {
  const label = document.querySelector('.ps-topbar-title');
  if (!label) return;
  const tick = () => {
    const now = new Date();
    label.textContent = `SleepyMilk · ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  };
  tick();
  setInterval(tick, 10000);
})();

/* ── PAGE TRANSITION FADE ── */
document.body.style.opacity = '0';
document.body.style.transition = 'opacity .5s ease';
window.addEventListener('load', () => { document.body.style.opacity = '1'; });


/* ══════════════════════════════════════════════
   SUPABASE INTEGRATION
   ══════════════════════════════════════════════ */
(function () {
  // Pastikan Supabase sudah di-load dan config sudah diset
  if (typeof supabase === 'undefined' || typeof SUPABASE_URL === 'undefined') {
    console.warn('Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_ANON di index.html');
    showDemoFeedback(); // tampilkan data demo saat development
    return;
  }

  const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

  /* ─────────────────────────────────
     STAR RATING SELECTOR
  ───────────────────────────────── */
  const stars     = document.querySelectorAll('.star');
  const ratingInp = document.getElementById('fb-rating');
  const starLabel = document.getElementById('starLabel');
  const LABELS    = ['', 'Sangat Buruk 😞', 'Kurang Baik 😐', 'Cukup Baik 🙂', 'Bagus 😊', 'Luar Biasa! 🤩'];

  stars.forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.dataset.val);
      ratingInp.value = val;
      stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.val) <= val));
      starLabel.textContent = LABELS[val];
    });
    star.addEventListener('mouseenter', () => {
      const val = parseInt(star.dataset.val);
      stars.forEach(s => s.style.color = parseInt(s.dataset.val) <= val ? 'var(--accent)' : '');
    });
    star.addEventListener('mouseleave', () => {
      const active = parseInt(ratingInp.value) || 0;
      stars.forEach(s => {
        s.style.color = parseInt(s.dataset.val) <= active ? 'var(--accent)' : '';
      });
    });
  });

  /* ─────────────────────────────────
     LOAD FEEDBACK dari Supabase
  ───────────────────────────────── */
  async function loadFeedback() {
    const container = document.getElementById('feedbackCards');
    try {
      const { data, error } = await db
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) throw error;
      renderFeedbackCards(data, container);
    } catch (err) {
      console.error('Load feedback error:', err);
      container.innerHTML = `<div class="fb-empty"><div class="fb-empty-icon">💬</div>Belum ada feedback. Jadilah yang pertama!</div>`;
    }
  }

  function renderFeedbackCards(data, container) {
    if (!data || data.length === 0) {
      container.innerHTML = `<div class="fb-empty"><div class="fb-empty-icon">💬</div>Belum ada feedback. Jadilah yang pertama!</div>`;
      return;
    }
    const colors = ['#4AA898','#E8A44A','#2D7A6E','#5B9BD5','#9B59B6','#E74C3C'];
    container.innerHTML = data.map((f, i) => {
      const initials = (f.nama || '?').slice(0,1).toUpperCase();
      const stars    = '★'.repeat(f.rating || 5) + '☆'.repeat(5 - (f.rating || 5));
      const date     = new Date(f.created_at).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
      const color    = colors[i % colors.length];
      return `
        <div class="fb-card">
          <div class="fb-card-header">
            <div class="fb-card-left">
              <div class="fb-card-av" style="background:${color}">${initials}</div>
              <div>
                <div class="fb-card-name">${escHtml(f.nama)}</div>
                <div class="fb-card-date">${date}</div>
              </div>
            </div>
            <div class="fb-card-stars">${stars}</div>
          </div>
          <div class="fb-card-text">"${escHtml(f.pesan)}"</div>
        </div>`;
    }).join('');
  }

  // Escape HTML to prevent XSS
  function escHtml(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ─────────────────────────────────
     REALTIME — auto-update saat ada feedback baru
  ───────────────────────────────── */
  db.channel('feedback-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feedback' }, () => {
      loadFeedback();
    })
    .subscribe();

  // Load pertama kali
  loadFeedback();

  /* ─────────────────────────────────
     SUBMIT FEEDBACK
  ───────────────────────────────── */
  window.submitFeedback = async function(e) {
    e.preventDefault();
    const nama   = document.getElementById('fb-nama').value.trim();
    const email  = document.getElementById('fb-email').value.trim();
    const rating = parseInt(document.getElementById('fb-rating').value);
    const pesan  = document.getElementById('fb-pesan').value.trim();

    // Validasi rating
    if (!rating || rating < 1) {
      showFormMsg('fbError', '⚠️ Pilih rating bintang dulu ya!');
      return;
    }

    setLoading('fbSubmitBtn', 'fbBtnText', 'fbSpinner', true);
    hideFormMsg('fbError');
    hideFormMsg('fbSuccess');

    try {
      const { error } = await db.from('feedback').insert([{ nama, email, rating, pesan }]);
      if (error) throw error;

      showFormMsg('fbSuccess');
      document.getElementById('feedbackForm').reset();
      document.getElementById('fb-rating').value = '0';
      stars.forEach(s => { s.classList.remove('active'); s.style.color = ''; });
      starLabel.textContent = 'Pilih rating...';
      loadFeedback(); // refresh cards

    } catch (err) {
      console.error(err);
      showFormMsg('fbError', '❌ Gagal mengirim feedback. Coba lagi ya!');
    } finally {
      setLoading('fbSubmitBtn', 'fbBtnText', 'fbSpinner', false);
    }
  };

  /* ─────────────────────────────────
     SUBMIT ORDER
  ───────────────────────────────── */
  window.submitOrder = async function(e) {
    e.preventDefault();
    const nama    = document.getElementById('ord-nama').value.trim();
    const wa      = document.getElementById('ord-wa').value.trim();
    const email   = document.getElementById('ord-email').value.trim();
    const produk  = document.getElementById('ord-produk').value;
    const jumlah  = parseInt(document.getElementById('ord-jumlah').value) || 1;
    const alamat  = document.getElementById('ord-alamat').value.trim();
    const catatan = document.getElementById('ord-catatan').value.trim();
    const total   = PRICE_MAP[produk] ? PRICE_MAP[produk] * jumlah : 0;
    const metode  = currentPayMethod;

    // Validasi QRIS: wajib upload bukti
    if (metode === 'qris') {
      const file = document.getElementById('buktiFile').files[0];
      if (!file) {
        showFormMsg('ordError', '⚠️ Upload bukti pembayaran QRIS dulu ya!');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showFormMsg('ordError', '⚠️ Ukuran file maksimal 5MB.');
        return;
      }
    }

    setLoading('ordSubmitBtn', 'ordBtnText', 'ordSpinner', true);
    hideFormMsg('ordError');
    hideFormMsg('ordSuccess');

    try {
      let buktiUrl = null;

      // Upload bukti jika QRIS
      if (metode === 'qris') {
        const file     = document.getElementById('buktiFile').files[0];
        const ext      = file.name.split('.').pop();
        const fileName = `bukti_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

        const { data: uploadData, error: uploadErr } = await db.storage
          .from('bukti-bayar')
          .upload(fileName, file, { cacheControl: '3600', upsert: false });

        if (uploadErr) throw uploadErr;

        const { data: urlData } = db.storage
          .from('bukti-bayar')
          .getPublicUrl(fileName);

        buktiUrl = urlData.publicUrl;
      }

      // Insert ke tabel pesanan
      const { error } = await db.from('pesanan').insert([{
        nama, wa, email, produk, jumlah,
        total_harga    : total,
        alamat, catatan,
        metode_bayar   : metode,
        bukti_bayar_url: buktiUrl,
        bukti_bayar_status: metode === 'qris' ? 'menunggu_verifikasi' : 'cod',
        status         : 'baru'
      }]);
      if (error) throw error;

      showFormMsg('ordSuccess');
      document.getElementById('orderForm').reset();
      document.getElementById('orderTotalRow').style.display = 'none';
      document.getElementById('ord-jumlah').value = 1;
      document.getElementById('uploadPlaceholder').style.display = '';
      document.getElementById('uploadPreview').style.display = 'none';

      // Auto-close setelah 3.5 detik
      setTimeout(() => closeOrderModal(null, true), 3500);

    } catch (err) {
      console.error(err);
      const msg = err.message?.includes('storage')
        ? '❌ Gagal upload bukti pembayaran. Coba lagi.'
        : '❌ Gagal mengirim pesanan. Periksa koneksi dan coba lagi.';
      showFormMsg('ordError', msg);
    } finally {
      setLoading('ordSubmitBtn', 'ordBtnText', 'ordSpinner', false);
    }
  };

  /* ─────────────────────────────────
     HELPERS
  ───────────────────────────────── */
  function setLoading(btnId, textId, spinnerId, loading) {
    const btn     = document.getElementById(btnId);
    const txtEl   = document.getElementById(textId);
    const spinner = document.getElementById(spinnerId);
    if (!btn) return;
    btn.disabled         = loading;
    txtEl.style.display  = loading ? 'none' : '';
    spinner.style.display= loading ? 'block' : 'none';
  }
  function showFormMsg(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (msg) el.textContent = msg;
    el.style.display = 'block';
  }
  function hideFormMsg(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

})(); // end Supabase IIFE


/* ─────────────────────────────────
   DEMO FEEDBACK (tampil saat Supabase belum dikonfigurasi)
───────────────────────────────── */
function showDemoFeedback() {
  const container = document.getElementById('feedbackCards');
  if (!container) return;
  const demo = [
    { nama:'Rizky A.', pesan:'Tidur jadi jauh lebih cepat, nggak overthinking lagi sebelum tidur!', rating:5, created_at: new Date().toISOString() },
    { nama:'Maya S.', pesan:'Rasanya enak, efeknya kerasa setelah 3 hari. Recommended banget!', rating:5, created_at: new Date(Date.now()-86400000).toISOString() },
    { nama:'Dani P.', pesan:'Cocok banget buat yang sering begadang karena kerjaan. Tidur jadi lebih nyenyak.', rating:4, created_at: new Date(Date.now()-172800000).toISOString() },
  ];
  const colors = ['#4AA898','#E8A44A','#2D7A6E'];
  container.innerHTML = demo.map((f,i) => {
    const initials = f.nama.slice(0,1).toUpperCase();
    const starsStr = '★'.repeat(f.rating) + '☆'.repeat(5-f.rating);
    const date     = new Date(f.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
    return `<div class="fb-card">
      <div class="fb-card-header">
        <div class="fb-card-left">
          <div class="fb-card-av" style="background:${colors[i]}">${initials}</div>
          <div><div class="fb-card-name">${f.nama}</div><div class="fb-card-date">${date}</div></div>
        </div>
        <div class="fb-card-stars">${starsStr}</div>
      </div>
      <div class="fb-card-text">"${f.pesan}"</div>
    </div>`;
  }).join('');

  // Fallback submit handler (tampil pesan info)
  window.submitFeedback = (e) => {
    e.preventDefault();
    document.getElementById('fbError').textContent = '⚠️ Hubungkan ke Supabase dulu — isi SUPABASE_URL dan SUPABASE_ANON di index.html';
    document.getElementById('fbError').style.display = 'block';
  };
  window.submitOrder = (e) => {
    e.preventDefault();
    document.getElementById('ordError').textContent = '⚠️ Hubungkan ke Supabase dulu — isi SUPABASE_URL dan SUPABASE_ANON di index.html';
    document.getElementById('ordError').style.display = 'block';
  };

  function showSoldOut() {
  alert('⏸ Maaf, pemesanan sedang ditutup sementara. Pantau Instagram kami @sleepy_milk_ untuk info pembukaan berikutnya!');
}
}