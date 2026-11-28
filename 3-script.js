(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* theme */
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  $('#themeBtn').addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (dark) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('theme', dark ? 'light' : 'dark'); } catch (e) {}
  });

  /* mobile menu */
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); });
  });

  /* reading progress */
  var bar = $('#progress');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.width = Math.min(100, p * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* scrollspy */
  var links = $$('[data-link]');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* reveal + counters + bars */
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    var suffix = el.dataset.suffix || '', dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (target * e).toFixed(dec) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealEls = $$('.reveal');
  function show(el) {
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      io.observe(el);
    });
    var barsIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); barsIO.unobserve(en.target); } });
    }, { threshold: 0.3 });
    barsIO.observe($('#bars'));
  } else {
    revealEls.forEach(show);
    $('#bars').classList.add('in');
  }

  /* tabs */
  var tabs = $$('.tabs [role=tab]'), panels = $$('.panel');
  function selectTab(i) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); });
    panels.forEach(function (p, k) { p.classList.toggle('active', k === i); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { selectTab((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); }
      if (e.key === 'ArrowRight') { selectTab((i - 1 + tabs.length) % tabs.length); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
    });
  });

  /* compare: highlight key differences */
  $('#diffOnly').addEventListener('change', function (e) {
    $$('#cmpTable tbody tr').forEach(function (tr) {
      tr.classList.toggle('dim', e.target.checked && tr.dataset.key === '0');
    });
  });

  /* HbA1c gauge */
  var range = $('#a1c'), val = $('#a1cVal'), txt = $('#a1cTxt'), thumb = $('#thumb');
  function updateGauge() {
    var v = parseFloat(range.value), min = 4, max = 10;
    val.textContent = v.toFixed(1) + '%';
    thumb.style.right = ((v - min) / (max - min)) * 100 + '%';
    if (v < 5.7) { txt.textContent = 'ضمن الحدود الطبيعية'; txt.className = 'tag ok'; }
    else if (v < 6.5) { txt.textContent = 'ما قبل السكري'; txt.className = 'tag pre'; }
    else { txt.textContent = 'ضمن معيار السكري'; txt.className = 'tag dm'; }
  }
  range.addEventListener('input', updateGauge);
  updateGauge();

  /* treatment filter */
  var pills = $$('#filters .pill'), cards = $$('#tgrid .tcard');
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      pills.forEach(function (x) { x.classList.toggle('active', x === p); });
      var f = p.dataset.f;
      cards.forEach(function (c) { c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f); });
    });
  });
})();
