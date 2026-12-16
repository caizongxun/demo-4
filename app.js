/* VELMARA — Couture Exhibition Motion & Interactive Styling Controller */
(function () {
  'use strict';

  var THEMES = ['parchment', 'velvet', 'mist'];
  var LABELS = { parchment: 'Parchment', velvet: 'Velvet', mist: 'Mist' };
  var KEY = 'velmara_v3_theme';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getTheme() {
    try {
      var s = localStorage.getItem(KEY);
      if (THEMES.indexOf(s) !== -1) return s;
    } catch (e) {}
    return document.documentElement.getAttribute('data-theme') || 'parchment';
  }

  function applyTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = 'parchment';
    document.documentElement.setAttribute('data-theme', name);
    if (persist) { try { localStorage.setItem(KEY, name); } catch (e) {} }
    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-set-theme') === name;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var mLbl = document.getElementById('mobPalLbl');
    if (mLbl) mLbl.textContent = LABELS[name];
  }
  applyTheme(getTheme(), false);

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-set-theme]');
    if (b) { applyTheme(b.getAttribute('data-set-theme'), true); return; }
    if (ev.target.closest('#mobPalBtn')) {
      var cur = getTheme();
      applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length], true);
    }
  });

  /* ANIMATION 1: Opening Silk Curtain & Staggered Masked Hero Title */
  var curtain = document.getElementById('entryCurtain');
  function liftCurtain() {
    document.body.classList.add('is-ready');
    if (curtain) curtain.classList.add('is-lifted');
  }
  if (reduced) {
    liftCurtain();
  } else {
    setTimeout(liftCurtain, 140);
  }

  /* Mobile Top Compact Sheet */
  var mSheet = document.getElementById('mobSheet');
  var mBg = document.getElementById('mobSheetBg');
  var mOpen = document.getElementById('mobMenuBtn');
  var mClose = document.getElementById('mobSheetClose');
  function setSheet(open) {
    if (!mSheet || !mBg) return;
    mSheet.classList.toggle('is-open', open);
    mBg.classList.toggle('is-open', open);
    mSheet.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (mOpen) mOpen.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (mOpen) mOpen.addEventListener('click', function () { setSheet(true); });
  if (mClose) mClose.addEventListener('click', function () { setSheet(false); });
  if (mBg) mBg.addEventListener('click', function () { setSheet(false); });
  document.querySelectorAll('#mobSheet a').forEach(function (a) {
    a.addEventListener('click', function () { setSheet(false); });
  });

  /* ANIMATIONS 2, 3 & 4: Hero Parallax Zoom + Pinned Horizontal Filmstrip + clip-path Quote */
  var heroImg = document.getElementById('cinemaHeroImg');
  var filmOuter = document.getElementById('filmstrip');
  var filmTrack = document.getElementById('filmTrack');
  var filmVp = document.getElementById('filmViewport');
  var filmFill = document.getElementById('filmFill');
  var filmHud = document.getElementById('filmHud');
  var maskSolid = document.getElementById('maskQuoteSolid');
  var edgeDots = document.querySelectorAll('.edge-dot');
  var sections = ['exhibition', 'filmstrip', 'archive', 'composer'];
  var tick = false;

  function onScroll() {
    tick = false;
    var vh = window.innerHeight || 800;

    // Hero parallax scale
    if (heroImg && !reduced) {
      var hp = Math.min(1, Math.max(0, window.scrollY / Math.max(1, vh * 0.9)));
      var sc = (1.07 - hp * 0.07).toFixed(4);
      var ty = (hp * 18).toFixed(1);
      heroImg.style.transform = 'scale(' + sc + ') translate3d(0, ' + ty + 'px, 0)';
    }

    // Pinned Horizontal Filmstrip + Scroll-Driven clip-path Unmasking Quote
    if (filmOuter && filmTrack) {
      var r = filmOuter.getBoundingClientRect();
      var totalScrollable = Math.max(1, filmOuter.offsetHeight - vh);
      var prog = Math.min(1, Math.max(0, -r.top / totalScrollable));
      if (window.innerWidth <= 960) {
        prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(1, r.height)));
      }
      var pct = Math.round(prog * 100);
      if (filmHud) filmHud.textContent = 'REEL 0' + Math.min(4, Math.floor(prog * 4) + 1) + ' / 04 · ' + (pct < 10 ? '0' : '') + pct + '%';
      if (filmFill) filmFill.style.width = pct + '%';
      if (maskSolid && !reduced) {
        var rightInset = (100 - Math.min(100, prog * 125)).toFixed(1);
        maskSolid.style.clipPath = 'inset(0 ' + rightInset + '% 0 0)';
      }
      if (window.innerWidth > 960 && !reduced) {
        var maxShift = Math.max(0, filmTrack.scrollWidth - filmVp.clientWidth);
        filmTrack.style.transform = 'translate3d(' + (-prog * maxShift).toFixed(1) + 'px, 0, 0)';
      }
    }

    // Right-edge dot rail scrollspy
    var active = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var el = document.getElementById(sections[i]);
      if (el && el.getBoundingClientRect().top <= vh * 0.35) active = sections[i];
    }
    for (var j = 0; j < edgeDots.length; j++) {
      edgeDots[j].classList.toggle('is-active', edgeDots[j].getAttribute('href') === '#' + active);
    }
  }
  window.addEventListener('scroll', function () {
    if (!tick) { tick = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* Mobile Touch Filmstrip Prev/Next Controls */
  var prevBtn = document.getElementById('filmPrev');
  var nextBtn = document.getElementById('filmNext');
  if (prevBtn && nextBtn && filmVp) {
    prevBtn.addEventListener('click', function () { filmVp.scrollBy({ left: -280, behavior: reduced ? 'auto' : 'smooth' }); });
    nextBtn.addEventListener('click', function () { filmVp.scrollBy({ left: 280, behavior: reduced ? 'auto' : 'smooth' }); });
  }

  /* ANIMATION 5: Cursor-Following Lerp Preview on Runway Index (Desktop) */
  var preview = document.getElementById('cursorPreview');
  var previewImg = document.getElementById('cursorPreviewImg');
  var rows = document.querySelectorAll('.runway-row');
  var tx = 0, ty = 0, cx = 0, cy = 0, previewActive = false;

  if (preview && previewImg && rows.length && window.matchMedia('(hover: hover)').matches && !reduced) {
    function animatePreview() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      preview.style.transform = 'translate3d(' + (cx + 22).toFixed(1) + 'px, ' + (cy - 90).toFixed(1) + 'px, 0)';
      if (previewActive) window.requestAnimationFrame(animatePreview);
    }
    for (var r = 0; r < rows.length; r++) {
      rows[r].addEventListener('mouseenter', function (ev) {
        var imgKey = this.getAttribute('data-preview-src');
        var srcEl = document.getElementById(imgKey);
        if (srcEl) previewImg.src = srcEl.src;
        tx = ev.clientX; ty = ev.clientY;
        if (!previewActive) {
          cx = tx; cy = ty;
          previewActive = true;
          preview.classList.add('is-visible');
          window.requestAnimationFrame(animatePreview);
        }
      });
      rows[r].addEventListener('mousemove', function (ev) {
        tx = ev.clientX; ty = ev.clientY;
      });
      rows[r].addEventListener('mouseleave', function () {
        previewActive = false;
        preview.classList.remove('is-visible');
      });
    }
  }

  /* ANIMATION 6: Scroll-Triggered clip-path Editorial Plates + Fabric Loupe Zoom */
  var clips = document.querySelectorAll('.clip-reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    clips.forEach(function (c) { io.observe(c); });
  } else {
    clips.forEach(function (c) { c.classList.add('is-revealed'); });
  }

  var loupeBox = document.getElementById('loupeBox');
  var loupeImg = document.getElementById('loupeImg');
  if (loupeBox && loupeImg && !reduced) {
    loupeBox.addEventListener('mousemove', function (ev) {
      var rect = loupeBox.getBoundingClientRect();
      var x = ((ev.clientX - rect.left) / rect.width) * 100;
      var y = ((ev.clientY - rect.top) / rect.height) * 100;
      loupeImg.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
      loupeBox.classList.add('is-zooming');
    });
    loupeBox.addEventListener('mouseleave', function () {
      loupeBox.classList.remove('is-zooming');
    });
  }

  /* ANIMATION 7: Magnetic Primary Buttons (Desktop Fine Pointer) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('mousemove', function (ev) {
        var r = btn.getBoundingClientRect();
        var dx = (ev.clientX - (r.left + r.width / 2)) * 0.16;
        var dy = (ev.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* FASHION-NATIVE 3-LAYER OUTFIT COMPOSER + PRIVATE FITTING CONCIERGE */
  var state = {
    outer: { name: 'Camelia Cashmere Overcoat', price: 2480, gsm: 420 },
    knit:  { name: 'Biella Column Cashmere', price: 740, gsm: 240 },
    lower: { name: 'Navigli Virgin Wool Trouser', price: 820, gsm: 310 }
  };
  var dossier = document.getElementById('lookDossier');

  function updateComposer(animate) {
    function render() {
      var total = state.outer.price + state.knit.price + state.lower.price;
      var weight = state.outer.gsm + state.knit.gsm + state.lower.gsm;
      document.getElementById('dosOuter').textContent = state.outer.name;
      document.getElementById('dosKnit').textContent = state.knit.name;
      document.getElementById('dosLower').textContent = state.lower.name;
      document.getElementById('dosWeight').textContent = weight + ' GSM Combined · ' + (weight > 900 ? 'Peak Winter' : 'Three-Season');
      document.getElementById('dosTotal').textContent = '$' + total.toLocaleString('en-US');
      var lookIn = document.getElementById('composedLookInput');
      if (lookIn) lookIn.value = state.outer.name + ' + ' + state.knit.name + ' ($' + total.toLocaleString('en-US') + ')';
      if (dossier) dossier.classList.remove('is-swapping');
    }
    if (animate && dossier && !reduced) {
      dossier.classList.add('is-swapping');
      setTimeout(render, 140);
    } else {
      render();
    }
  }

  document.querySelectorAll('.garment-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var layer = this.getAttribute('data-layer');
      document.querySelectorAll('.garment-chip[data-layer="' + layer + '"]').forEach(function (c) {
        c.classList.toggle('is-active', c === chip);
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      state[layer] = {
        name: this.getAttribute('data-name'),
        price: parseInt(this.getAttribute('data-price'), 10),
        gsm: parseInt(this.getAttribute('data-gsm'), 10)
      };
      updateComposer(true);
    });
  });
  updateComposer(false);

  var cForm = document.getElementById('conciergeForm');
  var cReply = document.getElementById('conciergeReply');
  if (cForm && cReply) {
    cForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nm = (document.getElementById('guestName').value || '').trim();
      var em = (document.getElementById('guestEmail').value || '').trim();
      var city = document.getElementById('guestSalon').value;
      if (!nm || em.indexOf('@') === -1) {
        cReply.textContent = 'Please provide your name and a valid email to reserve this styled look.';
        return;
      }
      cReply.textContent = 'Styled look reserved for ' + nm + ' at ' + city + ' — ' + document.getElementById('composedLookInput').value + ' (demo confirmation).';
    });
  }
})();
