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
})();
