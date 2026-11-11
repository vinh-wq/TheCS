(function () {
  'use strict';

  /* ===== CONFIG: lo único que hay que editar para poner el negocio en marcha ===== */
  var CONFIG = {
    // Número en formato internacional, solo dígitos, sin "+" ni espacios.
    // México: 52 + 10 dígitos (ej. 5215555555555) · El Salvador: 503 + 8 dígitos (ej. 50312345678)
    whatsapp: '5215555555555',
    brand: 'The Classic Style',
    // Mensaje del enlace general del menú
    generalMsg: 'Hola, quisiera información sobre sus productos.'
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var safe = function (f) { try { f(); } catch (e) { window.console && console.warn('init skipped', e); } };
  var money = function (n) { return '$' + n; };

  /* ===== Capa de datos =====
     Los productos se leen del HTML. Para una base de datos real, reemplaza Store.products()
     por una llamada a tu API; la UI solo habla con Store. */
  var Store = {
    products: function () {
      return $$('.card').map(function (c, i) {
        var d = c.dataset, p = $('.ph', c);
        return {
          id: i, name: d.name, price: +d.price, tag: d.tag, cat: d.cat,
          // tipo principal: primera categoría que no sea "new" (hoodies, tees, bottoms, jackets, sneakers, acc)
          type: d.cat.split(' ').filter(function (k) { return k !== 'new'; })[0] || 'other',
          sizes: d.sizes.split(','), g: p.dataset.g, tone: (p.className.match(/t\d/) || ['t1'])[0]
        };
      });
    }
  };

  /* ===== Mensajes de WhatsApp por tipo de artículo =====
     Cada plantilla recibe (producto, talla). `size` llega vacío para talla única. */
  var Messages = {
    hoodies:  function (p, s) { return 'Hola, quiero solicitar el ' + p.name + ' en talla ' + s + '. ¿Cómo procedemos con el pago y envío?'; },
    jackets:  function (p, s) { return 'Hola, quiero solicitar la chamarra ' + p.name + ' en talla ' + s + '. ¿Cómo procedemos con el pago y envío?'; },
    bottoms:  function (p, s) { return 'Hola, me interesa el pantalón ' + p.name + ' en talla ' + s + '. Quisiera apartarlo.'; },
    sneakers: function (p, s) { return 'Hola, estoy interesado en los sneakers ' + p.name + ' en talla ' + s + '. ¿Me confirman stock?'; },
    tees:     function (p, s) { return 'Hola, me gustaría pedir la ' + p.name + ' en talla ' + s + '.'; },
    acc:      function (p)    { return 'Hola, estoy interesado en ' + (/cap|gorra/i.test(p.name) ? 'la gorra ' : 'el accesorio ') + p.name + '. ¿Tienen disponibilidad?'; },
    other:    function (p, s) { return 'Hola, me interesa ' + p.name + (s ? ' en talla ' + s : '') + '. ¿Me dan más información?'; }
  };
  var buildMessage = function (p, size) { return (Messages[p.type] || Messages.other)(p, size); };

  /* ===== Canal de pedido (WhatsApp). Más adelante: sustituir order() por la pasarela de pagos ===== */
  var Orders = {
    link: function (text) {
      return 'https://wa.me/' + String(CONFIG.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
    },
    order: function (p, size) { return this.link(buildMessage(p, size)); }
  };

  var products = [], lastFocus = null;
  var ph = function (p, cls) { return '<div class="ph ' + p.tone + (cls ? ' ' + cls : '') + '" data-g="' + p.g + '"></div>'; };

  function initReveal() {
    var els = $$('.shop__h,.bar,.card,.drop .meta,.drop__c,.about > *,.foot').map(function (e) { e.classList.add('rv'); return e; });
    var show = function (e) { e.classList.add('in'); };
    if (!('IntersectionObserver' in window)) return els.forEach(show);
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }); }, { threshold: 0.05, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e, i) { e.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(e); });
    setTimeout(function () { els.forEach(show); }, 3500);
  }
  function initNav() {
    var n = $('#nav'), on = function () { n.classList.toggle('solid', scrollY > 50); };
    on(); addEventListener('scroll', on, { passive: true });
    var wa = $('#wanav'); if (wa) wa.href = Orders.link(CONFIG.generalMsg);
  }
  function initParallax() {
    if (calm) return;
    var it = $$('[data-p]').map(function (e) { return { e: e, k: parseFloat(e.dataset.p) }; }), t = false;
    var up = function () { var vh = innerHeight; it.forEach(function (o) { var r = o.e.getBoundingClientRect(); if (r.bottom < -80 || r.top > vh + 80) return; o.e.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -o.k).toFixed(1) + 'px,0)'; }); t = false; };
    addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(up); } }, { passive: true }); up();
  }
  function initCursor() {
    if (calm || !fine) return;
    var c = $('#cur'), s = $('span', c), x = 0, y = 0, tx = 0, ty = 0;
    document.body.classList.add('hc');
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() { x += (tx - x) * 0.22; y += (ty - y) * 0.22; c.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cursor],.hero__a,.hero__b,.drop__a,a,button');
      c.classList.remove('big', 'link'); s.textContent = '';
      if (!t) return;
      var lab = t.dataset && t.dataset.cursor || (t.classList.contains('ph') ? 'View' : '');
      if (lab) { c.classList.add('big'); s.textContent = lab; } else c.classList.add('link');
    });
  }
  function initFilter() {
    var f = 'all', q = '', grid = $('#grid'), none = $('#none');
    var apply = function () {
      var n = 0;
      $$('.card').forEach(function (c) {
        var ok = (f === 'all' || c.dataset.cat.split(' ').indexOf(f) > -1) && (!q || (c.dataset.name + ' ' + c.dataset.cat).toLowerCase().indexOf(q) > -1);
        c.hidden = !ok; if (ok) n++;
      });
      grid.classList.toggle('f', f !== 'all' || !!q); none.hidden = n > 0;
    };
    $$('.chips button').forEach(function (b) { b.addEventListener('click', function () { $$('.chips button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); f = b.dataset.f; apply(); }); });
    $('#q').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); apply(); });
    $('#sbtn').addEventListener('click', function () { $('#shop').scrollIntoView(); setTimeout(function () { $('#q').focus(); }, 500); });
    $$('[data-cat="new"]').forEach(function (a) { a.addEventListener('click', function () { var b = $('.chips [data-f="new"]'); b && b.click(); }); });
  }
  function openLayer(el) { lastFocus = document.activeElement; el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); document.body.classList.add('lock'); var b = $('button', el); b && b.focus(); }
  function closeLayers() { $$('.pdp').forEach(function (e) { e.classList.remove('open'); e.setAttribute('aria-hidden', 'true'); }); $('#scrim').classList.remove('on'); document.body.classList.remove('lock'); lastFocus && lastFocus.focus && lastFocus.focus(); }
  function initPDP() {
    var cur = null, size = null, pdp = $('#pdp'), add = $('#padd'), err = $('#perr');
    // El enlace de WhatsApp se recalcula cada vez que cambia producto o talla.
    function needsSize() { return cur && cur.sizes.length > 1; }
    function refreshLink() { add.href = cur ? Orders.order(cur, size || '') : '#'; }
    function show(p) {
      cur = p; size = null; err.hidden = true;
      $('#pn').textContent = p.name; $('#pp').textContent = money(p.price); $('#ptag').textContent = (p.tag ? p.tag + ' · ' : '') + CONFIG.brand;
      var main = $('#pmain'); main.className = 'ph big ' + p.tone; main.dataset.g = p.g; main.setAttribute('aria-label', p.name + ', foto 1');
      $('#pthumbs').innerHTML = [p.tone, 't' + ((+p.tone[1]) % 4 + 1), 't' + ((+p.tone[1] + 1) % 4 + 1)].map(function (t, i) { return '<button aria-label="Ver foto ' + (i + 1) + '" class="' + (i ? '' : 'on') + '" data-t="' + t + '"><div class="ph ' + t + '" data-g="' + p.g + '"></div></button>'; }).join('');
      $('#psz').innerHTML = p.sizes.map(function (s) { var o = s.indexOf(':x') > -1; return '<button role="radio" aria-checked="false" ' + (o ? 'disabled' : '') + '>' + s.replace(':x', '') + '</button>'; }).join('');
      // Talla única (ej. gorra "U"): se preselecciona y no se exige elegir.
      if (p.sizes.length === 1) { var only = $('#psz button'); only.setAttribute('aria-checked', 'true'); size = null; }
      var left = p.sizes.filter(function (s) { return s.indexOf(':x') < 0; }).length, av = $('#pav');
      av.textContent = left === p.sizes.length ? 'En stock' : 'Últimas unidades'; av.className = 'meta ok';
      $('#prel').innerHTML = products.filter(function (o) { return o.id !== p.id; }).slice(p.id % 4, p.id % 4 + 2).map(function (o) { return '<button data-id="' + o.id + '">' + ph(o) + o.name + ' — ' + money(o.price) + '</button>'; }).join('');
      refreshLink();
    }
    $$('.qv,.card .ph').forEach(function (b) { b.addEventListener('click', function () { var c = b.closest('.card'); show(products[$$('.card').indexOf(c)]); openLayer(pdp); }); });
    $('#pthumbs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('#pthumbs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); $('#pmain').className = 'ph big ' + b.dataset.t; });
    $('#psz').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      $$('#psz button').forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
      b.setAttribute('aria-checked', 'true'); size = b.textContent; err.hidden = true; refreshLink();
    });
    $('#prel').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { show(products[+b.dataset.id]); pdp.scrollTop = 0; } });
    // Botón de WhatsApp: es un <a target=_blank> (no lo bloquean los pop-ups). Sin talla -> se cancela y se muestra el error.
    add.addEventListener('click', function (e) {
      if (needsSize() && !size) { e.preventDefault(); err.hidden = false; return; }
      refreshLink();
    });
    $('#pclose').addEventListener('click', closeLayers);
    $('#scrim').addEventListener('click', closeLayers);
  }
  function toggleMenu(on) { var m = $('#menu'), b = $('#burger'); m.classList.toggle('open', on); m.setAttribute('aria-hidden', !on); b.setAttribute('aria-expanded', on); document.body.classList.toggle('lock', on); }
  function initMenu() {
    $('#burger').addEventListener('click', function () { toggleMenu(!$('#menu').classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeLayers(); toggleMenu(false); } });
  }
  function initYear() { $('#yr').textContent = new Date().getFullYear(); }
  // Limpieza: borra el carrito que versiones anteriores guardaron en el navegador de los visitantes.
  function initCleanup() { try { localStorage.removeItem('tcs-cart'); } catch (e) {} }

  products = Store.products();
  [initReveal, initNav, initParallax, initCursor, initFilter, initPDP, initMenu, initYear, initCleanup].forEach(safe);
})();
