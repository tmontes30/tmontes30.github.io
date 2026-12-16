(function () {
  document.documentElement.classList.add('js');

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Mobile menu
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Subtle reveal on scroll
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contact form: subject with name/company, no double submit
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function () {
      var nombre = (form.querySelector('[name="Nombre"]').value || '').trim() || 'Sin nombre';
      var empresa = (form.querySelector('[name="Empresa"]').value || '').trim();
      form.querySelector('[name="_subject"]').value =
        'Diagnóstico CaveDevz - ' + nombre + (empresa ? ' (' + empresa + ')' : '');
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }
    });
  }

  // Confirmation after FormSubmit redirects back with ?enviado=1
  var toast = document.getElementById('sentToast');
  if (toast && new URLSearchParams(location.search).get('enviado') === '1') {
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add('show'); });
    setTimeout(function () { toast.classList.remove('show'); }, 6000);
    history.replaceState({}, '', location.pathname + location.hash);
  }

  // Animated scenes: [data-at=n] appears at step n, [data-until=n] fades at step n,
  // [data-count] counts up when shown, .flash[data-flash=n] pulses at step n. Loops while visible.
  var fmt = new Intl.NumberFormat('es-CL');
  function countUp(el) {
    var to = +el.dataset.count, from = +(el.dataset.from || 0), dur = +(el.dataset.dur || 600), t0 = Date.now();
    function tick() {
      if (!el._counting) return;
      var k = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.format(Math.round(from + (to - from) * e));
      if (k < 1) setTimeout(tick, 33);
    }
    el._counting = true;
    tick();
  }
  function setStep(sc, n) {
    sc.style.setProperty('--step', n);
    sc.querySelectorAll('[data-at]').forEach(function (el) {
      var on = n >= +el.dataset.at;
      el.classList.toggle('on', on);
      if (el.dataset.count !== undefined) {
        if (on && !el._done) { el._done = true; countUp(el); }
        if (!on) { el._done = false; el._counting = false; el.textContent = fmt.format(+(el.dataset.from || 0)); }
      }
    });
    sc.querySelectorAll('[data-until]').forEach(function (el) { el.classList.toggle('off', n >= +el.dataset.until); });
    sc.querySelectorAll('[data-flash]').forEach(function (el) { el.classList.toggle('pulse', n === +el.dataset.flash); });
  }
  var scenes = document.querySelectorAll('.scene');
  scenes.forEach(function (sc) {
    var max = +sc.dataset.steps || 6, step = 0, timer = null, ms = +sc.dataset.ms || 560;
    if (!('IntersectionObserver' in window)) { setStep(sc, max); return; }
    setStep(sc, 0);
    function next() {
      if (step >= max) { timer = setTimeout(function () { step = 0; setStep(sc, 0); timer = setTimeout(next, 350); }, 1900); return; }
      step++; setStep(sc, step); timer = setTimeout(next, ms);
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !timer) { timer = setTimeout(next, 200); }
        else if (!e.isIntersecting && timer) { clearTimeout(timer); timer = null; }
      });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' }).observe(sc);
  });

  // Savings simulator (planes.html): hours and money spent today on manual work
  var sim = document.getElementById('simForm');
  if (sim) {
    var byId = function (id) { return document.getElementById(id); };
    var WEEKS = 52, MONTH_HOURS = 180, EMPLOYER = 1.3;
    var updateSim = function () {
      var people = +byId('simPeople').value, hours = +byId('simHours').value, cost = +byId('simCost').value;
      byId('simPeople-out').textContent = people;
      byId('simHours-out').textContent = hours + ' h';
      byId('simCost-out').textContent = '$' + fmt.format(cost);
      var hoursYear = people * hours * WEEKS;
      byId('simHoursYear').textContent = fmt.format(hoursYear);
      byId('simMoneyYear').textContent = '$' + fmt.format(Math.round(hoursYear * cost * EMPLOYER));
      var months = hoursYear / MONTH_HOURS, equiv;
      if (months >= 24) equiv = 'Es como pagarle a ' + fmt.format(Math.round(months / 12)) + ' personas a tiempo completo solo para esto.';
      else if (months >= 1) equiv = 'Es como tener a una persona dedicada ' + fmt.format(Math.round(months * 10) / 10) + ' meses al año solo a esto.';
      else equiv = 'Son ' + fmt.format(Math.round(hoursYear / 8)) + ' días completos de trabajo al año.';
      byId('simEquiv').textContent = equiv;

      var checked = Array.prototype.slice.call(sim.querySelectorAll('input[name="dolor"]:checked'));
      var tools = [];
      checked.forEach(function (c) { if (tools.indexOf(c.dataset.tool) < 0) tools.push(c.dataset.tool); });
      var list = byId('simTools');
      list.textContent = '';
      if (!tools.length) {
        var empty = document.createElement('li');
        empty.className = 'empty';
        empty.textContent = 'Marca arriba lo que le quita tiempo a tu equipo.';
        list.appendChild(empty);
      }
      tools.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; list.appendChild(li); });

      var pains = checked.map(function (c) { return c.parentNode.textContent.trim().toLowerCase(); });
      var msg = 'Hola Tomás, usé el simulador de CaveDevz. ' +
        (pains.length ? 'Nos quita tiempo: ' + pains.join(', ') + '. ' : '') +
        'Son ' + people + ' personas, ' + hours + ' h a la semana cada una (unas ' + fmt.format(hoursYear) + ' h al año). Quiero cotizar una solución.';
      byId('simCta').href = 'https://wa.me/56992259960?text=' + encodeURIComponent(msg);
    };
    sim.addEventListener('input', updateSim);
    sim.addEventListener('change', updateSim);
    updateSim();
  }
})();

// Promo videos: product-page videos play while visible; the home player cycles through tabs
(function () {
  var io = 'IntersectionObserver' in window;
  function watch(el, onIn, onOut) {
    if (!io) { onIn(); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? onIn() : onOut(); }); }, { threshold: 0.2 }).observe(el);
  }
  // Reproducir sin sonido y en línea (iPhone/Android). Si el teléfono lo bloquea (p. ej. ahorro de batería),
  // se muestra un botón de play y se reintenta con el primer toque en la página.
  var inView = [];
  function tryPlay(v) {
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    var f = v.closest('.vframe'), pr = v.play();
    if (pr && pr.then) pr.then(function () { if (f) f.classList.remove('needs-tap'); }).catch(function () { if (f) f.classList.add('needs-tap'); });
  }
  document.querySelectorAll('.vframe video').forEach(function (v) {
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'vplay-btn'; b.setAttribute('aria-label', 'Reproducir video');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
    b.addEventListener('click', function () { if (!v.src && v.dataset.src) v.src = v.dataset.src; tryPlay(v); });
    v.parentNode.appendChild(b);
    v.addEventListener('playing', function () { var f = v.closest('.vframe'); if (f) f.classList.remove('needs-tap'); });
  });
  function unlock() { inView.forEach(function (v) { if (v.paused) tryPlay(v); }); }
  ['touchend', 'click'].forEach(function (ev) { window.addEventListener(ev, unlock, { passive: true }); });
  function track(v, on) { var i = inView.indexOf(v); if (on && i < 0) inView.push(v); if (!on && i >= 0) inView.splice(i, 1); }
  document.querySelectorAll('video.autovid').forEach(function (v) {
    watch(v, function () { track(v, true); if (!v.src) v.src = v.dataset.src; tryPlay(v); }, function () { track(v, false); v.pause(); });
  });
  var vid = document.getElementById('vplay');
  if (!vid) return;
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.vtab'));
  var desc = document.getElementById('vdesc'), link = document.getElementById('vlink');
  var cur = 0, visible = false;
  function select(i, play) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === cur ? 'true' : 'false'); t.querySelector('.vprog').style.width = '0'; });
    var t = tabs[cur], v = t.dataset.v;
    var vv = (document.querySelector('script[src*="site.js"]').src.split('v=')[1] || '');
    vid.poster = 'assets/videos/' + v + '.jpg?v=' + vv;
    vid.src = 'assets/videos/' + v + '.mp4?v=' + vv;
    desc.textContent = t.dataset.desc;
    link.textContent = t.dataset.cta + (t.dataset.ext === '1' ? ' ↗' : ' →');
    link.href = t.dataset.href;
    if (t.dataset.ext === '1') { link.target = '_blank'; link.rel = 'noopener'; } else { link.removeAttribute('target'); link.removeAttribute('rel'); }
    if (play) tryPlay(vid);
  }
  tabs.forEach(function (t, j) {
    t.addEventListener('click', function () { select(j, true); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  });
  vid.addEventListener('timeupdate', function () {
    if (vid.duration) tabs[cur].querySelector('.vprog').style.width = (vid.currentTime / vid.duration * 100) + '%';
  });
  vid.addEventListener('ended', function () { select(cur + 1, visible); });
  desc.textContent = tabs[0].dataset.desc;
  tabs[0].setAttribute('aria-selected', 'true');
  watch(vid, function () { visible = true; track(vid, true); if (!vid.src) select(cur, true); else tryPlay(vid); }, function () { visible = false; track(vid, false); vid.pause(); });
})();

// Casos: "¿Qué te está costando hoy?" — tocar un problema muestra su solución (también con #rutas, #alertas…)
(function () {
  var btns = Array.prototype.slice.call(document.querySelectorAll('.pbtn'));
  if (!btns.length) return;
  function show(k, scroll) {
    var panel = document.getElementById(k);
    if (!panel || !panel.classList.contains('panel-sol')) return;
    btns.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.k === k ? 'true' : 'false'); });
    document.querySelectorAll('.panel-sol').forEach(function (p) { p.classList.toggle('on', p === panel); });
    if (scroll && window.innerWidth < 1000) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.k, true); history.replaceState(null, '', '#' + b.dataset.k); }); });
  if (location.hash) show(location.hash.slice(1), false);
})();
