/* NP Therapist — interazioni essenziali */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- Anno copyright ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header compatto allo scroll ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.hidden = !open;
  }
  toggle.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1200px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });

  /* ---------- Voce di menu attiva ---------- */
  var links = document.querySelectorAll('.nav__list a');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('is-active');
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Fade-in leggero ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Effetti allo scroll: colonna (Approccio) e flusso (Come funziona) ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var spine = document.querySelector('.spine');
  var flow = document.querySelector('.flow');
  var steps = flow ? flow.querySelectorAll('.flow__step') : [];
  function progress(el, start, end) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * start - r.top) / (r.height + vh * (start - end));
    return Math.max(0, Math.min(1, p));
  }
  if (reduce) {
    if (spine) spine.style.setProperty('--draw', 1);
    document.documentElement.classList.add('no-flow');
    steps.forEach(function (s) { s.classList.add('is-active'); });
  } else {
    var ticking = false;
    var update = function () {
      ticking = false;
      if (spine) spine.style.setProperty('--draw', progress(spine, .85, .45).toFixed(3));
      if (flow) {
        var p = progress(flow, .8, .5);
        flow.style.setProperty('--p', p.toFixed(3));
        steps.forEach(function (s, i) { s.classList.toggle('is-active', p >= (i / steps.length) + .02 || p > .98); });
      }
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- FAQ accordion ---------- */  document.querySelectorAll('.faq__q button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('is-open', !open);
    });
  });

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var IG = 'https://www.instagram.com/np_therapist/';

  function clearError(field) {
    field.removeAttribute('aria-invalid');
    var err = document.getElementById(field.id + '-err');
    if (err) err.remove();
    var desc = (field.getAttribute('aria-describedby') || '').replace(field.id + '-err', '').trim();
    if (desc) field.setAttribute('aria-describedby', desc); else field.removeAttribute('aria-describedby');
  }
  function showError(field, msg) {
    clearError(field);
    field.setAttribute('aria-invalid', 'true');
    var p = document.createElement('p');
    p.className = 'field-error';
    p.id = field.id + '-err';
    p.textContent = msg;
    var row = field.closest('.form-row');
    row.appendChild(p);
    var desc = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', (desc ? desc + ' ' : '') + p.id);
  }
  function validate() {
    var first = null;
    form.querySelectorAll('[required]').forEach(function (f) {
      var ok = f.type === 'checkbox' ? f.checked : f.value.trim() !== '' && f.checkValidity();
      if (!ok) {
        var msg = f.type === 'checkbox' ? 'È necessario prendere visione dell\'informativa privacy.'
          : f.type === 'email' && f.value.trim() ? 'Inserisci un indirizzo email valido.'
          : f.tagName === 'SELECT' ? 'Seleziona il motivo del contatto.'
          : 'Questo campo è obbligatorio.';
        showError(f, msg);
        if (!first) first = f;
      } else {
        clearError(f);
      }
    });
    if (first) first.focus();
    return !first;
  }
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) clearError(e.target); });
  form.addEventListener('change', function (e) { if (e.target.getAttribute('aria-invalid')) clearError(e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    if (!validate()) return;

    var endpoint = (form.dataset.endpoint || '').trim();
    if (!endpoint) {
      // Nessun sistema di ricezione configurato: non si simula l'invio.
      status.innerHTML = 'Il modulo online non è ancora attivo e la richiesta <strong>non è stata inviata</strong>. ' +
        'Per contattarmi ora, scrivimi su Instagram: <a href="' + IG + '" target="_blank" rel="noopener noreferrer">@np_therapist</a>.';
      return;
    }

    var btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        status.textContent = 'Grazie, la tua richiesta è stata inviata. Ti risponderò il prima possibile.';
      })
      .catch(function () {
        status.innerHTML = 'Non è stato possibile inviare la richiesta. Riprova più tardi oppure scrivimi su Instagram: ' +
          '<a href="' + IG + '" target="_blank" rel="noopener noreferrer">@np_therapist</a>.';
      })
      .finally(function () { btn.disabled = false; });
  });
})();
