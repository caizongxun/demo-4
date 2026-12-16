/* VELMARA — Quiet Luxury Single-Page Controller
 * 1. 3-Theme switcher (Cashmere / Nocturne / Sage) with localStorage sync
 * 2. Floating bottom chapter dock scrollspy + smooth anchor arrival transition
 * 3. Left-edge slide-in mobile Lookbook drawer
 * 4. Scroll-linked Horizontal Runway Track + Scale-Zoom Look Index
 * 5. Animated underline Capsule filter tabs + Atelier Selection counter
 * 6. Interactive Fabric Provenance & GSM Inspector
 * 7. Atelier Size & Fit Recommender synced to Private Fitting Form
 */
(function () {
  'use strict';

  var THEMES = ['cashmere', 'nocturne', 'sage'];
  var LABELS = { cashmere: 'Cashmere', nocturne: 'Nocturne', sage: 'Sage' };
  var KEY = 'velmara_theme';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getTheme() {
    try {
      var s = localStorage.getItem(KEY);
      if (THEMES.indexOf(s) !== -1) return s;
    } catch (e) {}
    return document.documentElement.getAttribute('data-theme') || 'cashmere';
  }

  function setTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = 'cashmere';
    document.documentElement.setAttribute('data-theme', name);
    if (persist) { try { localStorage.setItem(KEY, name); } catch (e) {} }
    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-set-theme') === name;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var mLbl = document.getElementById('mobThemeLbl');
    if (mLbl) mLbl.textContent = LABELS[name];
  }
  setTheme(getTheme(), false);

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-set-theme]');
    if (b) { setTheme(b.getAttribute('data-set-theme'), true); return; }
    if (ev.target.closest('#mobThemeBtn')) {
      var cur = getTheme();
      setTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length], true);
    }
  });

  /* Left-Edge Mobile Drawer */
  var drawer = document.getElementById('leftDrawer');
  var backdrop = document.getElementById('drawerBackdrop');
  var openBtn = document.getElementById('mobDrawerOpen');
  var closeBtn = document.getElementById('mobDrawerClose');

  function setDrawer(open) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (openBtn) openBtn.addEventListener('click', function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') setDrawer(false); });

  /* Smooth Anchor Jump + Arrival Highlight Transition */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var target = document.getElementById(id);
    if (!target) return;
    ev.preventDefault();
    setDrawer(false);
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (!reducedMotion) {
      target.classList.remove('is-arriving');
      void target.offsetWidth;
      target.classList.add('is-arriving');
    }
  });

  /* Scroll-Linked Horizontal Runway Editorial Track + Scale-Zoom Index + Dock Scrollspy */
  var runwaySec = document.getElementById('runway');
  var runwayMarquee = document.getElementById('runwayMarquee');
  var zoomStmt = document.getElementById('zoomStatement');
  var lookCounter = document.getElementById('lookCounter');
  var dockLinks = document.querySelectorAll('.dock-link');
  var chapters = ['lookbook', 'capsule', 'atelier', 'fitting'];
  var scrollTick = false;

  function onScroll() {
    scrollTick = false;
    if (runwaySec && runwayMarquee) {
      var r = runwaySec.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var prog = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      var lookNum = Math.min(4, Math.max(1, Math.floor(prog * 4) + 1));
      if (lookCounter) lookCounter.textContent = 'LOOK 0' + lookNum + ' / 04 · ' + Math.round(prog * 100) + '%';
      if (!reducedMotion) {
        var span = window.innerWidth <= 960 ? 110 : 320;
        var shift = (40 - prog * span).toFixed(1);
        runwayMarquee.style.transform = 'translate3d(' + shift + 'px, 0, 0)';
        if (zoomStmt) {
          var sc = (0.93 + prog * 0.11).toFixed(3);
          zoomStmt.style.transform = 'scale(' + sc + ')';
        }
      }
    }

    var activeId = chapters[0];
    var mid = (window.innerHeight || 800) * 0.35;
    for (var i = 0; i < chapters.length; i++) {
      var el = document.getElementById(chapters[i]);
      if (el && el.getBoundingClientRect().top <= mid) activeId = chapters[i];
    }
    for (var j = 0; j < dockLinks.length; j++) {
      var isAct = dockLinks[j].getAttribute('href') === '#' + activeId;
      dockLinks[j].classList.toggle('is-active', isAct);
    }
  }
  window.addEventListener('scroll', function () {
    if (!scrollTick) { scrollTick = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* Animated Underline Capsule Filter Tabs + Atelier Selection Counter */
  var tabBar = document.getElementById('tabLineBar');
  var capTabs = document.querySelectorAll('.cap-tab');
  var capGrid = document.getElementById('capsuleGrid');
  var pieceCards = document.querySelectorAll('.piece-card');
  var bagCountEl = document.getElementById('bagCount');
  var savedCount = 0;

  function moveUnderline(btn) {
    if (!tabBar || !btn || window.innerWidth <= 960) return;
    tabBar.style.width = btn.offsetWidth + 'px';
    tabBar.style.transform = 'translate3d(' + btn.offsetLeft + 'px, 0, 0)';
  }

  if (capTabs.length) {
    moveUnderline(document.querySelector('.cap-tab.is-active') || capTabs[0]);
    window.addEventListener('resize', function () {
      var cur = document.querySelector('.cap-tab.is-active');
      if (cur) moveUnderline(cur);
    }, { passive: true });

    for (var t = 0; t < capTabs.length; t++) {
      capTabs[t].addEventListener('click', function () {
        var btn = this;
        var cat = btn.getAttribute('data-cat');
        for (var k = 0; k < capTabs.length; k++) {
          var on = capTabs[k] === btn;
          capTabs[k].classList.toggle('is-active', on);
          capTabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
        }
        moveUnderline(btn);
        function apply() {
          for (var c = 0; c < pieceCards.length; c++) {
            var show = cat === 'all' || pieceCards[c].getAttribute('data-cat') === cat;
            pieceCards[c].classList.toggle('is-hidden', !show);
          }
          if (capGrid) capGrid.classList.remove('is-fading');
        }
        if (capGrid && !reducedMotion) {
          capGrid.classList.add('is-fading');
          setTimeout(apply, 160);
        } else {
          apply();
        }
      });
    }
  }

  var saveBtns = document.querySelectorAll('.save-btn');
  for (var s = 0; s < saveBtns.length; s++) {
    saveBtns[s].addEventListener('click', function () {
      var saved = this.classList.toggle('is-saved');
      this.textContent = saved ? 'In Selection ✓' : 'Add To Selection';
      this.setAttribute('aria-pressed', saved ? 'true' : 'false');
      savedCount += saved ? 1 : -1;
      if (bagCountEl) bagCountEl.textContent = 'Selection (' + savedCount + ')';
    });
  }

  /* Interactive Fabric Provenance & GSM Inspector */
  var FABRICS = {
    cashmere: {
      title: 'Double-Faced Mongolian Cashmere',
      desc: 'Combed from single-origin Alashan underfleece and hand-split in Biella so two weightless layers drape without interior lining.',
      weight: '420 GSM · 2-Ply Hand-Split',
      origin: 'Alashan / Woven in Biella, Italy',
      care: 'Air 24h after wear · Steam lightly'
    },
    silk: {
      title: 'Heavy Mulberry Twill Silk',
      desc: 'Matte-finished diagonal twill woven with high-twist mulberry filaments for fluid architectural movement and crease recovery.',
      weight: '22 Momme · Matte Finish',
      origin: 'Como, Italy',
      care: 'Specialist eco dry clean only'
    },
    merino: {
      title: 'Super 150s Virgin Merino Gabardine',
      desc: 'Tightly spun 16-micron worsted wool with natural thermal regulation and a crisp, sculptural trouser drape.',
      weight: '310 GSM · Four-Season Twill',
      origin: 'Tasmania / Spun in Vicenza',
      care: 'Brush softly · Press with damp cloth'
    }
  };
  var fabBtns = document.querySelectorAll('.fab-btn');
  var fabPanel = document.getElementById('fabricPanel');
  for (var f = 0; f < fabBtns.length; f++) {
    fabBtns[f].addEventListener('click', function () {
      var key = this.getAttribute('data-fabric');
      var d = FABRICS[key];
      if (!d) return;
      for (var k = 0; k < fabBtns.length; k++) {
        var on = fabBtns[k] === this;
        fabBtns[k].classList.toggle('is-active', on);
        fabBtns[k].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      function update() {
        document.getElementById('fabTitle').textContent = d.title;
        document.getElementById('fabDesc').textContent = d.desc;
        document.getElementById('fabWeight').textContent = d.weight;
        document.getElementById('fabOrigin').textContent = d.origin;
        document.getElementById('fabCare').textContent = d.care;
        if (fabPanel) fabPanel.classList.remove('is-swapping');
      }
      if (fabPanel && !reducedMotion) {
        fabPanel.classList.add('is-swapping');
        setTimeout(update, 140);
      } else {
        update();
      }
    });
  }

  /* Atelier Size & Fit Recommender -> Syncs to Private Fitting Form */
  var heightR = document.getElementById('heightRange');
  var chestR = document.getElementById('chestRange');
  var drapeBtns = document.querySelectorAll('.drape-btn');
  var drapeMode = 'relaxed';

  function updateSize() {
    if (!heightR || !chestR) return;
    var h = parseInt(heightR.value, 10) || 170;
    var c = parseInt(chestR.value, 10) || 90;
    document.getElementById('heightVal').textContent = h + ' cm';
    document.getElementById('chestVal').textContent = c + ' cm';

    var idx = 1; // 0:IT38, 1:IT40, 2:IT42, 3:IT44, 4:IT46
    if (c < 84) idx = 0;
    else if (c < 90) idx = 1;
    else if (c < 96) idx = 2;
    else if (c < 103) idx = 3;
    else idx = 4;

    if (drapeMode === 'draped' && idx < 4) idx += 1;
    if (drapeMode === 'tailored' && idx > 0 && c < 94) idx -= 1;

    var sizes = [
      { code: 'IT 38 · EU 34 · US 2', note: 'Slim shoulder seam; ideal for petite frame proportions.' },
      { code: 'IT 40 · EU 36 · US 4', note: 'Balanced architectural shoulder with clean waist fall.' },
      { code: 'IT 42 · EU 38 · US 6', note: 'Signature Milanese drape with room for fine cashmere layering.' },
      { code: 'IT 44 · EU 40 · US 8', note: 'Generous lapel roll and effortless unlined coat movement.' },
      { code: 'IT 46 · EU 42 · US 10', note: 'Full atelier volume with extended sleeve and coat length.' }
    ];
    var pick = sizes[idx];
    var hemNote = h >= 176 ? ' Recommend +2 cm sleeve & hem allowance.' : (h <= 162 ? ' Recommend -2 cm petite hem tailoring.' : ' Standard atelier hem length.');
    document.getElementById('sizeCode').textContent = pick.code;
    document.getElementById('sizeNote').textContent = pick.note + hemNote;
    var sizeIn = document.getElementById('fitSizeInput');
    if (sizeIn) sizeIn.value = pick.code + ' (' + drapeMode.charAt(0).toUpperCase() + drapeMode.slice(1) + ' Drape)';
  }

  if (heightR && chestR) {
    heightR.addEventListener('input', updateSize);
    chestR.addEventListener('input', updateSize);
    for (var d = 0; d < drapeBtns.length; d++) {
      drapeBtns[d].addEventListener('click', function () {
        drapeMode = this.getAttribute('data-drape');
        for (var j = 0; j < drapeBtns.length; j++) {
          drapeBtns[j].classList.toggle('is-active', drapeBtns[j] === this);
        }
        updateSize();
      });
    }
    updateSize();
  }

  var form = document.getElementById('salonForm');
  var reply = document.getElementById('salonReply');
  if (form && reply) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('clientName').value || '').trim();
      var email = (document.getElementById('clientEmail').value || '').trim();
      var salon = document.getElementById('salonCity').value;
      var sz = document.getElementById('fitSizeInput').value;
      if (!name || email.indexOf('@') === -1) {
        reply.textContent = 'Please enter your name and a valid email address to reserve your private fitting.';
        return;
      }
      reply.textContent = 'Private fitting reserved for ' + name + ' at ' + salon + ' · ' + sz + ' (demo confirmation).';
    });
  }
})();
