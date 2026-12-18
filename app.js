/* ==========================================================================
   Velvet demo - interactions
   Cart drawer, filters, gallery, QR modal, toasts. No backend.
   ========================================================================== */

(function () {
  'use strict';

  var money = function (n) {
    return 'R ' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  };

  var cart = [];

  var toastBox = document.querySelector('[data-toast-box]');
  var toastTimer;

  function toast(text) {
    if (!toastBox) return;
    toastBox.textContent = text;
    toastBox.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastBox.classList.remove('on'); }, 2600);
  }

  /* Delegated toast targets ------------------------------------------------ */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toast]');
    if (!t) return;
    if (t.tagName === 'BUTTON' && t.hasAttribute('data-add')) return;
    toast(t.getAttribute('data-toast'));
  });

  /* Cart ------------------------------------------------------------------ */
  var drawer = document.querySelector('#cart');
  var scrim = document.querySelector('[data-scrim]');
  var cartBody = document.querySelector('[data-cart-body]');
  var cartTotal = document.querySelector('[data-cart-total]');
  var counters = document.querySelectorAll('[data-cart-count]');

  function openCart() {
    if (!drawer) return;
    drawer.classList.add('on');
    drawer.setAttribute('aria-hidden', 'false');
    if (scrim) scrim.classList.add('on');
    var first = drawer.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    if (scrim) scrim.classList.remove('on');
  }

  function renderCart() {
    if (!cartBody) return;
    if (!cart.length) {
      cartBody.innerHTML = '<p class="drawer-empty">Nothing here yet. Add a piece and we will price it with delivery.</p>';
    } else {
      cartBody.innerHTML = cart.map(function (item, i) {
        return '<div class="line-item">' +
          (item.img ? '<img src="' + item.img + '" alt="" />' : '<img alt="" src="assets/sofa-0.jpg" />') +
          '<div><b>' + item.name + '</b><small>' + item.qty + ' × ' + money(item.price) + '</small>' +
          '<button type="button" data-cart-remove="' + i + '">Remove</button></div>' +
          '<div><small>' + money(item.price * item.qty) + '</small></div>' +
          '</div>';
      }).join('');
    }
    var total = cart.reduce(function (n, i) { return n + i.price * i.qty; }, 0);
    if (cartTotal) cartTotal.textContent = money(total);
    counters.forEach(function (c) { c.textContent = cart.reduce(function (n, i) { return n + i.qty; }, 0); });
  }

  function add(name, price, qty, img) {
    var found = cart.filter(function (i) { return i.name === name; })[0];
    if (found) {
      found.qty += qty;
    } else {
      cart.push({ name: name, price: parseFloat(price) || 0, qty: qty, img: img || '' });
    }
    renderCart();
    openCart();
    toast(name + ' added to the quote cart.');
  }

  document.querySelectorAll('[data-open-cart]').forEach(function (b) {
    b.addEventListener('click', openCart);
  });
  document.querySelectorAll('[data-close-cart]').forEach(function (b) {
    b.addEventListener('click', closeCart);
  });
  if (scrim) scrim.addEventListener('click', closeCart);

  if (cartBody) {
    cartBody.addEventListener('click', function (e) {
      var r = e.target.closest('[data-cart-remove]');
      if (!r) return;
      cart.splice(parseInt(r.getAttribute('data-cart-remove'), 10), 1);
      renderCart();
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    var qty = 1;
    if (b.hasAttribute('data-from-qty')) {
      var out = document.querySelector('[data-qty-out]');
      qty = out ? parseInt(out.textContent, 10) || 1 : 1;
    }
    add(b.getAttribute('data-add'), b.getAttribute('data-price'), qty, b.getAttribute('data-img'));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCart();
      closeQr();
    }
  });

  /* Quantity -------------------------------------------------------------- */
  var qtyOut = document.querySelector('[data-qty-out]');
  document.querySelectorAll('[data-qty]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!qtyOut) return;
      var next = (parseInt(qtyOut.textContent, 10) || 1) + parseInt(b.getAttribute('data-qty'), 10);
      qtyOut.textContent = Math.min(20, Math.max(1, next));
    });
  });

  /* Gallery --------------------------------------------------------------- */
  var galMain = document.querySelector('[data-gal-main]');
  document.querySelectorAll('.gallery-thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = b.querySelector('img');
      if (!galMain || !img) return;
      galMain.src = img.src;
      galMain.alt = img.alt;
      document.querySelectorAll('.gallery-thumbs button').forEach(function (o) {
        o.setAttribute('aria-current', String(o === b));
      });
    });
  });

  /* QR modal -------------------------------------------------------------- */
  var qrModal = document.querySelector('[data-qr-modal]');
  function openQr() {
    if (!qrModal) return;
    qrModal.classList.add('on');
    qrModal.setAttribute('aria-hidden', 'false');
  }
  function closeQr() {
    if (!qrModal) return;
    qrModal.classList.remove('on');
    qrModal.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('[data-qr]').forEach(function (b) { b.addEventListener('click', openQr); });
  document.querySelectorAll('[data-qr-close]').forEach(function (b) { b.addEventListener('click', closeQr); });
  if (qrModal) {
    qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQr(); });
  }

  /* AR button ------------------------------------------------------------- */
  /* Phones cannot scan their own screen, so they get the AR link the QR
     carries instead. It opens the Superimmersive App Clip, which places the
     piece in the room. */
  var arLink = document.querySelector('[data-ar]');
  if (arLink) {
    arLink.hidden = false;
    if (/[?&]ar=1/.test(location.search)) document.body.classList.add('force-ar');
  }

  /* "View in 3D" button --------------------------------------------------- */
  /* Desktop hover on the QR reveals this button. Superimmersive's embed
     script opens its viewer in a modal on this page; if that script did not
     load, fall back to the standalone viewer in a new tab. */
  var viewerModelId = '32a5c279-9620-42a8-a7d0-013760273643';
  var view3dBtn = document.querySelector('[data-ar3d]');
  if (view3dBtn) {
    view3dBtn.addEventListener('click', function () {
      if (window.SuperimmersiveViewer && typeof window.SuperimmersiveViewer.open === 'function') {
        window.SuperimmersiveViewer.open(viewerModelId);
      } else {
        window.open('https://ar.superimmersive.io/view?model=' + encodeURIComponent(viewerModelId), '_blank', 'noopener');
      }
    });
  }

  /* Filters --------------------------------------------------------------- */
  var grid = document.querySelector('[data-grid]');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var resultCount = document.querySelector('[data-result-count]');

    document.querySelectorAll('[data-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var want = chip.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach(function (c) {
          c.setAttribute('aria-pressed', String(c === chip));
        });
        var shown = 0;
        cards.forEach(function (card) {
          var tags = (card.getAttribute('data-tags') || '').split(' ');
          var hit = want === 'all' || tags.indexOf(want) !== -1;
          card.hidden = !hit;
          if (hit) shown++;
        });
        if (resultCount) resultCount.textContent = shown + (shown === 1 ? ' piece' : ' pieces');
      });
    });

    grid.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-soon]');
      if (a) {
        e.preventDefault();
        toast('Only the Chesterfield page is built in this demo.');
      }
    });
  }

  document.querySelectorAll('a[data-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.closest('[data-grid]')) return;
      e.preventDefault();
      toast('Only the Chesterfield page is built in this demo.');
    });
  });

  /* Mobile nav ------------------------------------------------------------ */
  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var on = nav.classList.toggle('on');
      burger.setAttribute('aria-expanded', String(on));
      if (scrim) scrim.classList.toggle('on', on);
    });
  }

  /* Reveal ---------------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  renderCart();
  window.toast = toast;
})();
