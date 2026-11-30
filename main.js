/* Shahzeb Agency — site scripts */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Hero 3D service carousel
  var ring = document.getElementById('ring');
  if (ring) {
    var data = JSON.parse(document.getElementById('svc-data').textContent);
    var badges = ring.querySelectorAll('.badge');
    var dots = document.querySelectorAll('.dots button');
    var n = data.length, step = 360 / n, idx = 0, timer = null;
    var title = document.getElementById('bubbleTitle'), text = document.getElementById('bubbleText');
    var tabIcon = document.getElementById('tabIcon'), tabLabel = document.getElementById('tabLabel');
    function render() {
      var a = ((idx % n) + n) % n;
      ring.style.transform = 'rotateX(-10deg) rotateY(' + (-idx * step) + 'deg)';
      badges.forEach(function (b, i) {
        var d = Math.abs(i - a); d = Math.min(d, n - d);
        b.style.opacity = d === 0 ? 1 : d <= 2 ? 0.9 : 0.5;
      });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === a ? 'true' : 'false'); });
      title.textContent = data[a].title; text.textContent = data[a].help;
      tabIcon.setAttribute('d', data[a].icon); tabLabel.textContent = data[a].short;
    }
    function go(i) { idx = i; render(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    document.getElementById('prevSvc').addEventListener('click', function () { stop(); go(idx - 1); });
    document.getElementById('nextSvc').addEventListener('click', function () { stop(); go(idx + 1); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        stop(); var a = ((idx % n) + n) % n, delta = i - a;
        if (delta > n / 2) delta -= n; if (delta < -n / 2) delta += n; go(idx + delta);
      });
    });
    render();
    timer = setInterval(function () { go(idx + 1); }, 3500);
  }

  // A-to-Z phases
  var tabs = document.querySelectorAll('.phase-tab');
  if (tabs.length) {
    var panels = document.querySelectorAll('.phase-panel');
    var bar = document.getElementById('phaseBar');
    function showPhase(p) {
      tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === p ? 'true' : 'false'); t.tabIndex = i === p ? 0 : -1; });
      panels.forEach(function (pn, i) { pn.hidden = i !== p; });
      bar.style.width = ((p + 1) * 25) + '%';
    }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { showPhase(i); }); });
    document.querySelectorAll('[data-goto-phase]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = +b.getAttribute('data-goto-phase'); showPhase(p);
        document.getElementById('a-to-z').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  // Reviews tabs
  var rtabs = document.querySelectorAll('.rev-tab');
  if (rtabs.length) {
    var rpanels = document.querySelectorAll('.rev-panel');
    rtabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        rtabs.forEach(function (x, j) { x.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
        rpanels.forEach(function (p, j) { p.hidden = j !== i; });
      });
    });
  }

  // Star rating
  var starWrap = document.querySelector('.stars');
  if (starWrap) {
    var input = document.getElementById('ratingInput'), label = document.getElementById('ratingText');
    var names = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
    var sb = starWrap.querySelectorAll('button');
    sb.forEach(function (b, i) {
      b.addEventListener('click', function () {
        input.value = i + 1;
        sb.forEach(function (x, j) { x.classList.toggle('on', j <= i); x.setAttribute('aria-pressed', j <= i ? 'true' : 'false'); });
        label.textContent = (i + 1) + '/5 · ' + names[i];
      });
    });
  }

  // Forms (Formspree). Shows success only after the message is actually delivered.
  document.querySelectorAll('form[data-ajax]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.status');
      var btn = form.querySelector('button[type="submit"]');
      function show(msg, ok) { status.hidden = false; status.className = 'status ' + (ok ? 'ok' : 'err'); status.textContent = msg; }
      if (form.querySelector('.hp input').value) return; // spam bot
      if (form.action.indexOf('YOUR_FORM_ID') !== -1) {
        show('This form is not connected yet. Please email or call us directly for now.', false); return;
      }
      if (form.id === 'reviewForm' && !document.getElementById('ratingInput').value) {
        show('Please choose a star rating.', false); return;
      }
      btn.disabled = true; var old = btn.textContent; btn.textContent = 'Sending…';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) { form.reset(); show(form.getAttribute('data-success'), true); }
          else { show('Sorry, something went wrong. Please email us directly.', false); }
        })
        .catch(function () { show('Network error. Please check your connection or email us directly.', false); })
        .then(function () { btn.disabled = false; btn.textContent = old; });
    });
  });

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();

/* Portfolio filter + video player */
(function () {
  var tabs = document.querySelectorAll('.wtab');
  if (tabs.length) {
    var secs = document.querySelectorAll('.wsec');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var f = t.getAttribute('data-filter');
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
        secs.forEach(function (s) { s.hidden = !(f === 'all' || s.getAttribute('data-cat') === f); });
      });
    });
  }
  var dlg = document.getElementById('player');
  if (!dlg) return;
  var frame = document.getElementById('plFrame'), ttl = document.getElementById('plTitle');
  function close() { frame.innerHTML = ''; if (dlg.open) dlg.close(); }
  document.querySelectorAll('.wplay').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-video'), y = b.getAttribute('data-youtube');
      ttl.textContent = b.getAttribute('data-title') || 'Video';
      frame.innerHTML = '';
      dlg.classList.toggle('vert', b.hasAttribute('data-vertical'));
      if (v) { var el = document.createElement('video'); el.src = v; el.controls = true; el.autoplay = true; el.playsInline = true; frame.appendChild(el); }
      else if (y) { var f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(y) + '?autoplay=1&rel=0'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = ttl.textContent; frame.appendChild(f); }
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  document.getElementById('plClose').addEventListener('click', close);
  dlg.addEventListener('close', function () { frame.innerHTML = ''; });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
})();
