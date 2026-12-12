/* ABM Custom Furniture — cotizador por WhatsApp, filtros y lightbox */
(function () {
  'use strict';

  // Números de WhatsApp con código de país (Costa Rica = 506), solo dígitos.
  // A este número llegan las cotizaciones del formulario.
  var QUOTE_NUMBER = '50663783156';
  // Número del enlace de WhatsApp en el pie de página.
  var CONTACT_NUMBER = '50684906198';

  /* ---------- Cotizador ---------- */
  var form = document.getElementById('quote-form');
  var preview = document.getElementById('preview');
  var EMPTY_TEXT = 'Completá el formulario y tu mensaje aparece acá.';

  function clean(value, max) {
    return String(value || '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
  }

  // Opciones de "Qué necesitás" según sea para hogar o negocio.
  var OPTIONS = {
    Hogar: ['Cocina', 'Closet o dormitorio', 'Sala o mueble de TV', 'Baño', 'Otro'],
    Negocio: [
      'Oficina o estaciones de trabajo',
      'Recepción o mostrador',
      'Barra o mueble comercial',
      'Clínica o consultorio',
      'Exteriores o terraza',
      'Otro'
    ]
  };

  function fillOptions(tipo) {
    var select = form.elements.servicio;
    var list = OPTIONS[tipo] || OPTIONS.Hogar;
    var keep = select.value;
    select.textContent = '';
    list.forEach(function (name) {
      var opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      select.appendChild(opt);
    });
    if (list.indexOf(keep) !== -1) select.value = keep;
  }

  function getData() {
    var f = form.elements;
    var tipo = f.tipo.value === 'Negocio' ? 'Negocio' : 'Hogar';
    var servicio = clean(f.servicio.value, 60);
    if (OPTIONS[tipo].indexOf(servicio) === -1) servicio = 'Otro';
    return {
      tipo: tipo,
      servicio: servicio,
      ubicacion: clean(f.ubicacion.value, 80),
      nombre: clean(f.nombre.value, 60),
      detalles: clean(f.detalles.value, 600)
    };
  }

  function buildMessage(d) {
    var lines = ['Hola ABM Custom Furniture, quiero una cotización.', ''];
    if (d.nombre) lines.push('Nombre: ' + d.nombre);
    lines.push('Para: ' + d.tipo);
    lines.push('Necesito: ' + d.servicio);
    if (d.detalles) lines.push('Lo que quiero: ' + d.detalles);
    if (d.ubicacion) lines.push('Ubicación: ' + d.ubicacion);
    return lines.join('\n');
  }

  function updatePreview() {
    var d = getData();
    var touched = d.nombre || d.ubicacion || d.detalles;
    preview.textContent = touched ? buildMessage(d) : EMPTY_TEXT;
  }

  function setError(id, message) {
    var el = document.getElementById('err-' + id);
    var input = document.getElementById(id);
    if (el) el.textContent = message;
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validate(d) {
    var ok = true;
    setError('nombre', '');
    setError('ubicacion', '');
    setError('detalles', '');
    if (d.nombre.length < 2) { setError('nombre', 'Escribí tu nombre.'); ok = false; }
    if (d.ubicacion.length < 3) { setError('ubicacion', 'Indicá el cantón y la provincia.'); ok = false; }
    if (d.detalles.length < 5) { setError('detalles', 'Contanos brevemente qué querés.'); ok = false; }
    return ok;
  }

  function waLink(number, text) {
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
  }

  Array.prototype.forEach.call(form.elements.tipo, function (r) {
    r.addEventListener('change', function () { fillOptions(r.value); });
  });

  form.addEventListener('input', updatePreview);
  form.addEventListener('change', updatePreview);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = getData();
    if (!validate(d)) {
      var bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    window.open(waLink(QUOTE_NUMBER, buildMessage(d)), '_blank', 'noopener,noreferrer');
  });

  var footWa = document.getElementById('foot-wa');
  if (footWa) {
    footWa.href = waLink(CONTACT_NUMBER, 'Hola ABM Custom Furniture, quiero información.');
    footWa.target = '_blank';
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Filtros de galería ---------- */
  var gallery = document.getElementById('gallery');
  var filters = document.querySelectorAll('.filter');
  var items = gallery ? Array.prototype.slice.call(gallery.querySelectorAll('li')) : [];

  function applyFilter(name) {
    items.forEach(function (li) {
      li.hidden = !(name === 'todo' || li.getAttribute('data-cat') === name);
    });
    filters.forEach(function (b) {
      var on = b.getAttribute('data-filter') === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  filters.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  // Las tarjetas de servicios llevan a la galería ya filtrada.
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { applyFilter(a.getAttribute('data-go')); });
  });

  /* ---------- Lightbox (galería y proyectos) ---------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var group = [];
  var current = -1;

  function shotsIn(container) {
    return Array.prototype.slice.call(container.querySelectorAll('.shot')).filter(function (b) {
      var li = b.closest('li');
      return !(li && li.hidden);
    });
  }

  function show(index) {
    if (!group.length) return;
    current = (index + group.length) % group.length;
    var s = group[current];
    lbImg.src = s.getAttribute('data-full');
    lbImg.alt = s.querySelector('img').alt;
    lbCap.textContent = s.getAttribute('data-cap');
  }

  if (lb && typeof lb.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lb] .shot');
      if (!btn) return;
      group = shotsIn(btn.closest('[data-lb]'));
      show(group.indexOf(btn));
      lb.showModal();
    });
    document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
    document.getElementById('lb-prev').addEventListener('click', function () { show(current - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* ---------- Video de proyectos: se reproduce solo cuando está a la vista ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.case__video video').forEach(function (v) { io.observe(v); });
  }

  fillOptions(form.elements.tipo.value);
  updatePreview();
})();
