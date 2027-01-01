/* services-prefill.js: /services/#estimate only. Pre-fills the 2-step Free Quote form from URL query params
   (used by email links, e.g. ?coupon=WINTER100&first_name=...&how_heard=Email#estimate).
   Params: coupon (or promo / code), first_name, last_name, phone, email, address, how_heard.
   Empty values and unreplaced merge tags (anything containing "{{", "}}" or "%7B") are ignored.
   With no query params nothing on the page changes. The coupon goes into the existing "Coupon Code"
   field, which js/forms.js already sends as payload.coupon. */
(function () {
  'use strict';
  function init() {
    var form = document.getElementById('estimate-form');
    if (!form || !location.search) return;
    var qs;
    try { qs = new URLSearchParams(location.search); } catch (e) { return; }

    function clean(v, max) {
      if (v == null) return '';
      v = String(v).replace(/\s+/g, ' ').trim();
      if (!v) return '';
      if (v.indexOf('{{') !== -1 || v.indexOf('}}') !== -1 || /%7b|%7d/i.test(v) || /\{\s*contact\./i.test(v)) return '';
      return v.slice(0, max || 300);
    }
    function pick(names, max) {
      for (var i = 0; i < names.length; i++) {
        if (!qs.has(names[i])) continue;
        var v = clean(qs.get(names[i]), max);
        if (v) return v;
      }
      return '';
    }
    function field(name) { var el = form.elements[name]; return el && typeof el.value === 'string' ? el : null; }
    function fill(name, v) { var el = field(name); if (el && v && !el.value.trim()) { el.value = v; return true; } return false; }
    function digits(s) { return String(s || '').replace(/\D/g, ''); }
    function phoneOk(s) { var d = digits(s); return d.length === 10 || (d.length === 11 && d[0] === '1'); }

    var filled = {};
    filled.first = fill('First name', pick(['first_name', 'firstname'], 100));
    filled.last = fill('Last name', pick(['last_name', 'lastname'], 100));

    var phone = pick(['phone'], 40);
    if (phone) {
      // "+1..." arrives as " 1..." when the + was not encoded; restore it.
      if (/^\s*1[\s\d().-]+$/.test(qs.get('phone') || '') && digits(phone).length === 11) phone = '+' + phone;
      if (phoneOk(phone)) filled.phone = fill('Phone', phone);
    }
    var email = pick(['email'], 200);
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fill('Email', email.toLowerCase());
    fill('Address', pick(['address', 'address1'], 300));

    // How did you hear about us: match an existing option (case-insensitive); otherwise use "Other".
    var heard = pick(['how_heard', 'how_did_you_hear'], 60);
    var sel = field('How did you hear about us');
    if (heard && sel && !sel.value) {
      var want = heard.toLowerCase(), match = '';
      for (var i = 0; i < sel.options.length; i++) {
        var o = sel.options[i];
        if (o.value && (o.value.toLowerCase() === want || o.text.toLowerCase() === want)) { match = o.value; break; }
      }
      if (!match && /^(e-?mail|email campaign|newsletter)$/.test(want)) match = 'Other';
      if (!match) match = 'Other';
      sel.value = match;
    }

    // Coupon: goes into the existing Coupon Code input (minlength 5, maxlength 20).
    var coupon = pick(['coupon', 'promo', 'code'], 40).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    var cEl = field('Coupon Code');
    if (coupon && coupon.length >= 5 && coupon.length <= 20 && cEl) {
      if (!cEl.value.trim()) cEl.value = coupon;
      if (cEl.value.trim().toUpperCase() === coupon) {
        var title = form.parentNode.querySelector('.rp-form-title');
        if (title && !form.parentNode.querySelector('.bo-coupon-note')) {
          var note = document.createElement('p');
          note.className = 'bo-coupon-note';
          note.setAttribute('role', 'status');
          note.style.cssText = 'margin:-4px 0 12px;padding:8px 12px;border-radius:6px;background:#FFF6DC;border:1px solid #FEC02E;color:#1C4967;font-weight:bold;text-align:center;';
          note.textContent = 'Coupon code ' + coupon + ' applied';
          title.insertAdjacentElement('afterend', note);
        }
      }
    }

    // Weekly Pool Service stays checked (default in the HTML); never uncheck it here.

    // If Step 1 (first name, last name, valid phone) is complete from the URL, open Step 2.
    var f = field('First name'), l = field('Last name'), p = field('Phone');
    if (filled.first && filled.last && filled.phone && f && l && p &&
        f.value.trim() && l.value.trim() && phoneOk(p.value) && f.checkValidity() && l.checkValidity()) {
      var s2 = form.querySelector('#form-step-2');
      if (s2) s2.checked = true;
      else if (form.querySelector('[data-step-next]')) form.classList.add('is-step-2');   // Dec 19, 2026: button-based steps
    }

    // Jan 1, 2027: email and campaign links always land on the form, not the top of the page,
    // even when step 1 is incomplete or an email click tracker drops the #estimate hash.
    if (location.hash === '#estimate' || qs.has('coupon') || qs.has('promo') || qs.has('how_heard')) {
      var wrap = document.getElementById('estimate') || form;
      var toForm = function () { try { wrap.scrollIntoView({ block: 'start' }); } catch (e) {} };
      var userMoved = false;
      ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, function () { userMoved = true; }, { once: true, passive: true });
      });
      setTimeout(toForm, 50);
      window.addEventListener('load', function () { if (!userMoved) setTimeout(toForm, 60); });
      setTimeout(function () { if (!userMoved) toForm(); }, 900);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
