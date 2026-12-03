/* SECOND LAYER — shared behaviour: menu, prices by region, business picker, audit form and popup,
   cookie choice and Google Analytics. Text, prices and contact details come from content.js. */
(function () {
  'use strict';
  var SL = window.SL, d = document, w = window;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var page = d.body.getAttribute('data-page') || '';
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* Sends an event to Google Analytics (only loaded after consent). "done" runs once sent, or after a short wait. */
  function track(name, props, done) {
    var called = false, finish = function () { if (!called) { called = true; if (done) done(); } };
    try {
      if (w.gtag) {
        var p = {}; for (var k in (props || {})) p[k] = props[k];
        if (done) { p.event_callback = finish; p.event_timeout = 800; setTimeout(finish, 1000); }
        w.gtag('event', name, p);
        return;
      }
    } catch (e) {}
    finish();
  }

  /* ---------- Menu ---------- */
  var nav = $('.site-nav'), toggle = $('.nav-toggle'), menu = $('#mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.classList.toggle('open', open);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
    });
  }
  function onScroll() { if (nav) nav.classList.toggle('scrolled', w.scrollY > 4); }
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Swipe decks: on phones each card fills the screen; arrows, dots and a counter ---------- */
  var PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  $$('[data-deck]').forEach(function (deck) {
    var cards = Array.prototype.slice.call(deck.children);
    if (cards.length < 2) return;
    var name = deck.getAttribute('data-deck') || 'cards';
    var ctrl = d.createElement('div');
    ctrl.className = 'deck-ctrl';
    ctrl.innerHTML = '<button type="button" aria-label="Previous ' + esc(name) + '">' + PREV + '</button>' +
      '<div class="deck-dots" aria-hidden="true">' + cards.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<span class="deck-count" aria-live="polite"></span>' +
      '<button type="button" aria-label="Next ' + esc(name) + '">' + ARROW + '</button>';
    deck.parentNode.insertBefore(ctrl, deck.nextSibling);
    var btns = $$('button', ctrl), dots = $$('.deck-dots i', ctrl), count = $('.deck-count', ctrl), current = 0;
    function step() { return cards[1].offsetLeft - cards[0].offsetLeft; }
    function update() {
      var i = Math.round(deck.scrollLeft / (step() || 1));
      current = Math.max(0, Math.min(cards.length - 1, i));
      dots.forEach(function (dot, j) { dot.classList.toggle('on', j === current); });
      count.textContent = (current + 1) + ' / ' + cards.length;
      btns[0].disabled = current === 0; btns[1].disabled = current === cards.length - 1;
    }
    function go(i) { deck.scrollTo({ left: step() * i, behavior: 'smooth' }); }
    btns[0].addEventListener('click', function () { go(current - 1); });
    btns[1].addEventListener('click', function () { go(current + 1); });
    var ticking = false;
    deck.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
    w.addEventListener('resize', update);
    update();
    // Opening /services#systems (or similar) on a phone: slide the deck to that card.
    if (location.hash) { var t = d.getElementById(location.hash.slice(1)); var k = cards.indexOf(t); if (k > -1 && getComputedStyle(deck).display === 'flex') {
      var place = function () { deck.scrollLeft = step() * k; w.scrollTo({ top: deck.getBoundingClientRect().top + w.scrollY - (nav ? nav.offsetHeight : 0) - 4, behavior: 'instant' }); update(); };
      if (d.readyState === 'complete') setTimeout(place, 50); else w.addEventListener('load', function () { setTimeout(place, 50); });
    } }
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in w && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Hero spotlight: switch between the sample projects ---------- */
  $$('[data-spotlight]').forEach(function (box) {
    var slides = $$('[data-slide]', box), count = $('.spot-count', box), i = 0;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.hidden = k !== i; });
      var s = slides[i]; s.classList.remove('enter'); void s.offsetWidth; s.classList.add('enter');
      if (count) count.textContent = 'Sample ' + (i + 1) + ' of ' + slides.length;
    }
    var p = $('.spot-nav.prev', box), n = $('.spot-nav.next', box);
    if (p) p.addEventListener('click', function () { show(i - 1); });
    if (n) n.addEventListener('click', function () { show(i + 1); });
  });

  /* ---------- Wavy ribbon: stop moving when the visitor prefers less motion ---------- */
  $$('.ribbon svg').forEach(function (s) {
    // The text repeats 3 times; slide it left by exactly one repeat so the loop has no visible jump.
    var t = $('text', s), a = $('animate', s);
    try { if (t && a) a.setAttribute('to', String(-t.getComputedTextLength() / 3)); } catch (e) {}
    if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) { try { s.pauseAnimations(); } catch (e) {} }
  });

  /* ---------- Prices by region ---------- */
  var region = store.get('sl_region') === 'intl' ? 'intl' : 'in';
  function money(p) {
    var v = p[region];
    return region === 'in' ? '₹' + Number(v).toLocaleString('en-IN') : '$' + Number(v).toLocaleString('en-US');
  }
  function updatePrices() {
    $$('[data-price]').forEach(function (el) { try { el.textContent = money(JSON.parse(el.getAttribute('data-price'))); } catch (e) {} });
    $$('.region button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-region') === region ? 'true' : 'false'); });
    $$('[data-region-sub]').forEach(function (el) { el.textContent = SL.regions[region].sub; });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('.region button');
    if (!b) return;
    region = b.getAttribute('data-region'); store.set('sl_region', region); updatePrices(); track('region_switched', { region: region });
  });
  updatePrices();

  /* ---------- Business picker (tabs) ---------- */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('[role=tab]', wrap);
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var panel = d.getElementById(x.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Audit form ---------- */
  function formHTML(uid, full) {
    var h = '<form class="form audit-form" novalidate>';
    h += '<div class="two">' +
      '<div class="field"><label for="' + uid + '-name">Your name</label><input id="' + uid + '-name" name="name" autocomplete="name" required><span class="err">Please add your name.</span></div>' +
      '<div class="field"><label for="' + uid + '-business">Business name</label><input id="' + uid + '-business" name="business" autocomplete="organization" required><span class="err">Please add your business name.</span></div></div>';
    h += '<div class="two"><div class="field"><label for="' + uid + '-type">Type of business</label><select id="' + uid + '-type" name="type" required><option value="">Choose one</option>' +
      SL.businessTypes.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select><span class="err">Please choose a type of business.</span></div>' +
      '<div class="field"><label for="' + uid + '-city">City</label><input id="' + uid + '-city" name="city" autocomplete="address-level2"></div></div>';
    h += '<div class="field"><label for="' + uid + '-contact">WhatsApp number or email</label><input id="' + uid + '-contact" name="contact" autocomplete="email" required><span class="err">Please add a phone number or email we can reply to.</span></div>';
    h += '<fieldset class="field"><legend>What should we check?</legend><div class="choices">' +
      ['Website', 'Google profile', 'Both'].map(function (c) { return '<label><input type="radio" name="audit" value="' + c + '"' + (c === 'Both' ? ' checked' : '') + '>' + c + '</label>'; }).join('') + '</div></fieldset>';
    if (full) h += '<div class="field"><label for="' + uid + '-message">Anything we should know? (optional)</label><textarea id="' + uid + '-message" name="message"></textarea></div>';
    h += '<input type="hidden" name="interest" value=""><div class="hp" aria-hidden="true"><label>Leave this empty<input name="company_site" tabindex="-1" autocomplete="off"></label></div>';
    h += '<button class="btn btn-primary btn-block" type="submit">Request my free audit' + ARROW + '</button>';
    h += '<div class="form-status" role="status"></div>';
    h += '<p class="form-note">Free, and you are not signing up for anything. We use your details only to send the audit. <a href="/privacy">Privacy notice</a></p></form>';
    return h;
  }
  $$('[data-audit-form]').forEach(function (el, i) { el.innerHTML = formHTML('f' + i, el.hasAttribute('data-full')); });

  function utm() {
    var out = {};
    try {
      var saved = JSON.parse(sessionStorage.getItem('sl_utm') || '{}'), q = new URLSearchParams(location.search), found = false;
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (q.get(k)) { saved[k] = q.get(k); found = true; } });
      if (found) sessionStorage.setItem('sl_utm', JSON.stringify(saved));
      out = saved;
    } catch (e) {}
    return out;
  }
  utm();
  function submitForm(form) {
    var data = {}, ok = true;
    $$('input, select, textarea', form).forEach(function (el) {
      if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; return; }
      data[el.name] = el.value.trim();
      var field = el.closest('.field');
      if (!field) return;
      var bad = el.required && !data[el.name];
      if (el.name === 'contact' && data.contact) bad = !(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.contact) || data.contact.replace(/\D/g, '').length >= 7);
      field.classList.toggle('bad', bad);
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && ok) { ok = false; el.focus(); }
    });
    if (!ok) return;
    if (data.company_site) return; // honeypot: silently drop bots
    delete data.company_site;
    data.page = location.pathname; data.region = region; data.utm = utm(); data.sentAt = new Date().toISOString();
    var btn = $('button[type=submit]', form), status = $('.form-status', form), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Sending...';
    function fallback() {
      // No form backend reachable: hand the details to the visitor's email app instead of losing the request.
      var body = ['Name: ' + data.name, 'Business: ' + data.business, 'Type: ' + data.type, data.city ? 'City: ' + data.city : '', 'Contact: ' + data.contact, 'Audit: ' + data.audit, data.interest ? 'Interested in: ' + data.interest : '', data.message ? 'Message: ' + data.message : ''].filter(Boolean).join('\n');
      var href = 'mailto:' + SL.contact.email + '?subject=' + encodeURIComponent('Free audit request: ' + data.business) + '&body=' + encodeURIComponent(body);
      btn.disabled = false; btn.innerHTML = label;
      status.innerHTML = 'Your email app should open with your details filled in. Press send and we will take it from there. If nothing opens, write to <a href="' + esc(href) + '">' + esc(SL.contact.email) + '</a>.';
      status.classList.add('show');
      location.href = href;
    }
    if (!SL.contact.leadEndpoint || location.protocol === 'file:') { fallback(); return; }
    var ctrl = w.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(SL.contact.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer); if (!r.ok) throw new Error('bad status');
        track('generate_lead', { form: 'free_audit', business_type: data.type || '' });
        track('audit_form_sent', { audit: data.audit, business_type: data.type || '', page: data.page }, function () { location.href = '/thank-you'; });
      })
      .catch(function () { clearTimeout(timer); fallback(); });
  }
  d.addEventListener('submit', function (e) {
    var form = e.target.closest('.audit-form');
    if (form) { e.preventDefault(); submitForm(form); }
  });

  /* ---------- Audit popup (opens only when someone clicks a "Free audit" button) ---------- */
  var modal = d.createElement('div');
  modal.className = 'modal'; modal.id = 'audit-modal';
  modal.innerHTML = '<div class="modal-backdrop" data-close></div><div class="modal-shell"><div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="audit-title">' +
    '<button type="button" class="modal-close" data-close aria-label="Close">' + CLOSE + '</button>' +
    '<h2 id="audit-title">Free website and Google profile audit</h2>' +
    '<p class="sub">Tell us about your business. We send you a short written list of what is costing you customers online, and what to fix first.</p>' +
    formHTML('pop', false) + '</div></div>';
  d.body.appendChild(modal);
  var lastFocus = null;
  function openModal(interest) {
    lastFocus = d.activeElement;
    $('input[name=interest]', modal).value = interest || '';
    modal.classList.add('open'); d.body.classList.add('locked');
    if (menu) { menu.classList.remove('open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
    setTimeout(function () { $('input[name=name]', modal).focus(); }, 30);
    track('audit_popup_open', { interest: interest || '' });
  }
  function closeModal() {
    modal.classList.remove('open'); d.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeModal(); });
  d.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      var f = $$('button, input:not([type=hidden]):not([tabindex="-1"]), select, textarea, a[href]', modal).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open-audit]');
    if (!b) return;
    var interest = b.getAttribute('data-interest') || '';
    // On pages that already show the form, jump to it instead of opening a popup.
    var inline = $('#audit [data-audit-form]');
    if (inline && !b.closest('.site-nav, .mobile-menu')) {
      e.preventDefault();
      $('input[name=interest]', inline).value = interest;
      d.getElementById('audit').scrollIntoView();
      setTimeout(function () { $('input[name=name]', inline).focus({ preventScroll: true }); }, 350);
      return;
    }
    if (SL.contact.whatsapp && interest) {
      track('whatsapp_click', { interest: interest });
      w.open('https://wa.me/' + SL.contact.whatsapp + '?text=' + encodeURIComponent('Hi Second Layer, I am interested in: ' + interest), '_blank', 'noopener');
      return;
    }
    e.preventDefault();
    openModal(interest);
  });

  /* ---------- Click tracking for contact links ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var place = a.closest('.site-footer') ? 'footer' : a.closest('.site-nav, .mobile-menu') ? 'header' : 'page';
    if (/^mailto:/.test(href)) track('email_click', { place: place });
    else if (/instagram\.com/.test(href)) track('instagram_click', { place: place });
  });

  /* ---------- Google Analytics 4, only after the visitor clicks "Accept" ----------
     Not loaded on localhost, so testing does not add fake visits. */
  var GA = (SL.analytics && SL.analytics.ga4) || '', CONSENT = 'sl_consent';
  function loadAnalytics() {
    if (!GA || w.__slGa || location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    w.__slGa = true;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    w.gtag('js', new Date());
    w.gtag('config', GA);
    var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    d.head.appendChild(s);
  }
  var consentBar = null;
  function showConsent() {
    if (!GA) return;
    if (!consentBar) {
      consentBar = d.createElement('div');
      consentBar.className = 'consent'; consentBar.setAttribute('role', 'region'); consentBar.setAttribute('aria-label', 'Cookie choice');
      consentBar.innerHTML = '<p>May we use Google Analytics cookies to see which pages people read? No ads, and we never sell your data. <a href="/privacy">Privacy notice</a></p>' +
        '<div class="consent-actions"><button type="button" class="btn btn-sm btn-secondary" data-consent="denied">Decline</button><button type="button" class="btn btn-sm btn-primary" data-consent="granted">Accept</button></div>';
      d.body.appendChild(consentBar);
    }
    consentBar.classList.add('show');
  }
  d.addEventListener('click', function (e) {
    var c = e.target.closest('[data-consent]');
    if (c) {
      var choice = c.getAttribute('data-consent');
      store.set(CONSENT, choice);
      consentBar.classList.remove('show');
      if (choice === 'granted') loadAnalytics();
      else if (w.gtag) w.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
    if (e.target.closest('[data-cookie-settings]')) showConsent();
  });
  if (GA) {
    var choice = store.get(CONSENT);
    if (choice === 'granted') {
      var go = function () { setTimeout(loadAnalytics, 600); };
      if (d.readyState === 'complete') go(); else w.addEventListener('load', go);
    } else if (choice !== 'denied') setTimeout(showConsent, 1500);
  }
})();
