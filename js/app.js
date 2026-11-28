(function () {
  'use strict';

  var M = window.MENU;
  var B = M.business;
  var STORE_KEY = 'gsh-cart-v1';

  // ---------- lookup ----------
  var items = {};       // id -> orderable item (with section ref)
  M.sections.forEach(function (s) {
    if (s.orderable === false) return;
    s.items.forEach(function (it) { it.section = s; items[it.id] = it; });
  });

  // ---------- cart state: { id: { q: number, opt: bool } } ----------
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (id) { if (!items[id] || !(cart[id].q > 0)) delete cart[id]; });

  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {} }
  function step(it) { return it.unit === 'kg' ? 0.5 : 1; }
  function fmtQty(it, q) {
    if (it.unit === 'kg') return (q % 1 === 0 ? q : q.toFixed(1)) + ' ק"ג';
    return String(q);
  }
  function money(n) { return '₪' + (Math.round(n * 10) / 10).toLocaleString('he-IL'); }
  function linePrice(it, q) { return it.price == null ? null : it.price * q; }
  function unitLabel(it) {
    if (it.unit === 'kg') return 'לק"ג';
    if (it.unit === 'piece') return 'לחתיכה';
    return '';
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- render menu ----------
  function itemHTML(it, s) {
    var visual = it.img
      ? '<img class="item-thumb" src="' + it.img + '" alt="' + esc(it.name) + '" loading="lazy" decoding="async" width="84" height="84">'
      : (s.layout === 'grid' ? '' : '<span class="item-icon" aria-hidden="true">' + s.icon + '</span>');
    var price = it.price == null
      ? '<span class="item-price"><small>' + esc(it.priceNote || '') + '</small></span>'
      : '<span class="item-price">' + money(it.price) + (unitLabel(it) ? ' <small>' + unitLabel(it) + '</small>' : '') + '</span>';
    var name = esc(it.name) + (it.size ? ' <span class="item-meta">' + esc(it.size) + '</span>' : '') +
      (it.spicy ? '<span class="spicy" title="חריף">🌶️</span>' : '') +
      (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : '');
    var opt = it.option
      ? '<label class="opt"><input type="checkbox" data-opt="' + it.id + '"> ' + esc(it.option) + '</label>' : '';
    var showPrice = s.layout === 'grid' ? '' : price;
    return '<div class="item" data-id="' + it.id + '">' + visual +
      '<div class="item-main"><div class="item-name">' + name + '</div>' + showPrice + opt + '</div>' +
      stepperHTML(it) + '</div>';
  }

  function stepperHTML(it) {
    return '<div class="stepper" data-stepper="' + it.id + '">' +
      '<button type="button" class="minus" data-dec="' + it.id + '" aria-label="הפחתת ' + esc(it.name) + '">−</button>' +
      '<span class="qty" aria-live="polite"></span>' +
      '<button type="button" class="plus" data-inc="' + it.id + '" aria-label="הוספת ' + esc(it.name) + '">+</button>' +
      '</div>';
  }

  function renderMenu() {
    // Hamin: display-only price board (sold on site, no online ordering)
    var hamin = M.sections.filter(function (s) { return s.group === 'hamin'; })[0];
    var feat = hamin.items.filter(function (it) { return it.img && /^cholent/.test(it.id); });
    var rest = hamin.items.filter(function (it) { return feat.indexOf(it) < 0; });
    document.querySelector('[data-section="hamin"]').innerHTML =
      '<div class="hamin-feature">' + feat.map(function (it) {
        return '<figure class="hamin-card"><img src="' + it.img + '" alt="' + esc(it.name + ' ' + (it.size || '')) + '" loading="lazy" decoding="async">' +
          '<figcaption>' + (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : '') +
          '<span class="hc-name">' + esc(it.name) + ' <small>' + esc(it.size || '') + '</small></span>' +
          '<span class="hc-price">' + money(it.price) + '</span></figcaption></figure>';
      }).join('') + '</div>' +
      '<ul class="price-board">' + rest.map(function (it) {
        return '<li><span>' + esc(it.name) + (it.size ? ' ' + esc(it.size) : '') + '</span><i aria-hidden="true"></i><b>' + money(it.price) + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="hamin-note">🕯️ מגיעים, קונים במקום ונהנים חם</p>';

    var shabbat = M.sections.filter(function (s) { return s.group === 'shabbat'; });
    document.getElementById('catTabs').innerHTML = shabbat.map(function (s, i) {
      return '<a href="#cat-' + s.id + '"' + (i === 0 ? ' class="active"' : '') + '>' + s.icon + ' ' + esc(s.title) + '</a>';
    }).join('');
    document.getElementById('shabbatSections').innerHTML = shabbat.map(function (s) {
      return '<div class="cat reveal" id="cat-' + s.id + '">' +
        '<div class="cat-banner"><img src="' + s.image + '" alt="' + esc(s.title) + '" loading="lazy" decoding="async">' +
        '<div class="cat-banner-text"><h3>' + esc(s.title) + '</h3><p>' + esc(s.subtitle) + '</p></div></div>' +
        '<div class="' + (s.layout === 'grid' ? 'salad-grid' : 'menu-list') + '">' +
        s.items.map(function (it) { return itemHTML(it, s); }).join('') + '</div></div>';
    }).join('');

    document.getElementById('gallery').innerHTML = M.gallery.map(function (g) {
      return '<img src="' + g.src + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async">';
    }).join('');
  }

  // ---------- update UI from cart ----------
  function refresh(bump) {
    var count = 0, total = 0, hasUnpriced = false, hasKg = false;
    Object.keys(items).forEach(function (id) {
      var it = items[id], c = cart[id], q = c ? c.q : 0;
      var row = document.querySelector('.item[data-id="' + id + '"]');
      var st = document.querySelector('[data-stepper="' + id + '"]');
      if (row) row.classList.toggle('in-cart', q > 0);
      if (st) { st.classList.toggle('empty', !q); st.querySelector('.qty').textContent = q ? fmtQty(it, q) : ''; }
      var cb = document.querySelector('[data-opt="' + id + '"]');
      if (cb) cb.checked = !!(c && c.opt);
      if (q > 0) {
        count += it.unit === 'kg' ? 1 : q;
        if (it.price == null) hasUnpriced = true; else total += it.price * q;
        if (it.unit === 'kg') hasKg = true;
      }
    });
    var bar = document.getElementById('cartbar');
    bar.hidden = count === 0;
    document.getElementById('cartCount').textContent = count;
    var topCount = document.getElementById('topCount');
    if (topCount) { topCount.textContent = count; topCount.hidden = count === 0; }
    document.getElementById('cartTotal').textContent = money(total) + (hasUnpriced ? '+' : '');
    document.getElementById('sheetTotal').textContent = money(total) + (hasUnpriced ? '+' : '');
    document.getElementById('cartHint').hidden = !hasUnpriced;
    if (bump && count) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
    renderCartLines();
    if (count === 0) closeSheet();
    save();
  }

  function cartGroups() {
    var list = [];
    M.sections.forEach(function (s) {
      if (s.orderable === false) return;
      s.items.forEach(function (it) { if (cart[it.id]) list.push(it); });
    });
    return list;
  }

  function renderCartLines() {
    var html = '';
    [cartGroups()].forEach(function (list) {
      list.forEach(function (it) {
        var c = cart[it.id], lp = linePrice(it, c.q);
        html += '<div class="cart-line"><div class="cart-line-name">' + esc(it.name) +
          (it.size ? ' ' + esc(it.size) : '') +
          (c.opt && it.option ? '<small>' + esc(it.option) + '</small>' : '') +
          (it.unit === 'kg' ? '<small>' + money(it.price) + ' לק"ג</small>' : '') + '</div>' +
          stepperHTML(it).replace('data-stepper=', 'data-cartstepper=').replace('<span class="qty" aria-live="polite"></span>', '<span class="qty">' + fmtQty(it, c.q) + '</span>') +
          '<span class="cart-line-price">' + (lp == null ? '—' : money(lp)) + '</span></div>';
      });
    });
    document.getElementById('cartLines').innerHTML = html;
  }

  // ---------- actions ----------
  function change(id, dir) {
    var it = items[id]; if (!it) return;
    var c = cart[id] || { q: 0, opt: false };
    c.q = Math.max(0, Math.round((c.q + dir * step(it)) * 10) / 10);
    if (c.q === 0) delete cart[id]; else cart[id] = c;
    if (dir > 0 && c.q === step(it)) toast('נוסף להזמנה ✓');
    refresh(dir > 0);
  }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1400);
  }

  document.addEventListener('click', function (e) {
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) change(inc.getAttribute('data-inc'), 1);
    else if (dec) change(dec.getAttribute('data-dec'), -1);
  });
  document.addEventListener('change', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-opt');
    if (!id) return;
    if (!cart[id]) cart[id] = { q: 1, opt: e.target.checked };
    else cart[id].opt = e.target.checked;
    refresh(true);
  });

  // ---------- sheet ----------
  var sheet = document.getElementById('cartSheet'), backdrop = document.getElementById('sheetBackdrop');
  function openSheet() {
    sheet.hidden = false; backdrop.hidden = false; document.body.classList.add('sheet-open');
    document.getElementById('sheetClose').focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true; backdrop.hidden = true; document.body.classList.remove('sheet-open');
    var bar = document.getElementById('cartbar');
    if (!bar.hidden) bar.focus({ preventScroll: true }); // keep keyboard focus without jumping the page
  }
  document.getElementById('cartbar').addEventListener('click', openSheet);
  document.getElementById('sheetClose').addEventListener('click', closeSheet);
  backdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  document.getElementById('clearCart').addEventListener('click', function () {
    if (confirm('לרוקן את ההזמנה?')) { cart = {}; refresh(); }
  });

  // ---------- WhatsApp ----------
  function buildMessage(name, notes) {
    var lines = [], total = 0, unpriced = false, kg = false;
    lines.push('שלום! הזמנה חדשה מהאתר 🙏');
    lines.push('*' + B.name + ' – אוכל לשבת*');
    lines.push('');
    [cartGroups()].forEach(function (list) {
      list.forEach(function (it) {
        var c = cart[it.id], lp = linePrice(it, c.q);
        if (lp == null) unpriced = true; else total += lp;
        if (it.unit === 'kg') kg = true;
        var label = it.name + (it.size ? ' ' + it.size : '') + (c.opt && it.option ? ' (' + it.option + ')' : '');
        var qty = it.unit === 'kg' ? fmtQty(it, c.q) : '× ' + c.q;
        lines.push('• ' + label + ' ' + qty + ' – ' + (lp == null ? 'מחיר יעודכן' : money(lp)));
      });
    });
    lines.push('');
    lines.push('*סה"כ: ' + money(total) + (unpriced ? ' + תוספות' : '') + (kg ? ' (משוער)' : '') + '*');
    lines.push('');
    lines.push('שם: ' + name);
    if (notes) lines.push('הערות: ' + notes);
    return lines.join('\n');
  }

  document.getElementById('orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('custName').value.trim();
    var notes = document.getElementById('custNotes').value.trim();
    var err = document.getElementById('formError');
    if (!name) { err.hidden = false; document.getElementById('custName').focus(); return; }
    err.hidden = true;
    try { localStorage.setItem('gsh-name', name); } catch (x) {}
    var url = 'https://wa.me/' + B.whatsapp + '?text=' + encodeURIComponent(buildMessage(name, notes));
    window.open(url, '_blank', 'noopener');
  });

  // ---------- misc ----------
  function initMisc() {
    try { var n = localStorage.getItem('gsh-name'); if (n) document.getElementById('custName').value = n; } catch (x) {}
    document.getElementById('year').textContent = new Date().getFullYear();
    document.getElementById('footerWa').href = 'https://wa.me/' + B.whatsapp;

    var topbar = document.getElementById('topbar');
    function onScroll() { topbar.classList.toggle('scrolled', window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    if ('IntersectionObserver' in window) {
      var rev = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); rev.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -10% 0px' });
      document.querySelectorAll('.reveal').forEach(function (el) { rev.observe(el); });

      var tabBar = document.getElementById('catTabs');
      var tabs = tabBar.querySelectorAll('a');
      var current = null;
      // Center the active tab by scrolling ONLY the tab strip sideways.
      // (scrollIntoView would also move the page and fight the user's finger -> "stuck" scrolling on phones.)
      function centerTab(a) {
        var bar = tabBar.getBoundingClientRect(), r = a.getBoundingClientRect();
        var delta = (r.left + r.width / 2) - (bar.left + bar.width / 2);
        if (Math.abs(delta) > 4) tabBar.scrollBy({ left: delta, behavior: 'smooth' });
      }
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || en.target.id === current) return;
          current = en.target.id;
          tabs.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + current;
            a.classList.toggle('active', on);
            if (on) centerTab(a);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      document.querySelectorAll('.cat').forEach(function (el) { spy.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
    }
  }

  renderMenu();
  initMisc();
  refresh();
})();
