// rendementje.nl — shared page script (language toggle, e-mail reveal, analytics consent).
// External file so the Content-Security-Policy needs no 'unsafe-inline' for scripts.
(function () {
  'use strict';
  var CS_SRC = 'https://t.contentsquare.net/uxa/8c97f5ee65968.js';
  var CONSENT_KEY = 'cs-consent'; // 'accepted' | 'declined'

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // --- Language -----------------------------------------------------------
  function applyLang(lang) {
    document.body.classList.toggle('show-dutch', lang === 'nl');
    var sel = document.getElementById('lang-select');
    if (sel) sel.value = lang;
  }
  var saved = read('preferredLang');
  var browser = navigator.language || navigator.userLanguage || '';
  applyLang(saved === 'nl' || (!saved && browser.indexOf('nl') === 0) ? 'nl' : 'en');

  var sel = document.getElementById('lang-select');
  if (sel) sel.addEventListener('change', function () { store('preferredLang', sel.value); applyLang(sel.value); });
  var toggle = document.getElementById('lang-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var lang = document.body.classList.contains('show-dutch') ? 'en' : 'nl';
    store('preferredLang', lang); applyLang(lang);
  });

  // --- E-mail reveal (kept out of the HTML against scrapers) ---------------
  var emailBtn = document.getElementById('email-btn');
  if (emailBtn) emailBtn.addEventListener('click', function () {
    var p = [106,46,100,101,46,104,97,97,115,64,100,105,103,105,116,97,108,99,99,46,110,108];
    var addr = p.map(function (c) { return String.fromCharCode(c); }).join('');
    var a = document.createElement('a');
    a.href = 'mailto:' + addr;
    a.textContent = addr;
    a.className = 'text-brand font-medium hover:underline text-sm';
    emailBtn.replaceWith(a);
  });

  // --- Contentsquare: only after explicit opt-in ----------------------------
  function loadContentsquare() {
    if (document.querySelector('script[src="' + CS_SRC + '"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = CS_SRC;
    document.head.appendChild(s);
  }

  function span(cls, text) { var e = document.createElement('span'); e.className = cls; e.textContent = text; return e; }

  function showBanner() {
    if (document.getElementById('consent-banner')) return;
    var box = document.createElement('div');
    box.id = 'consent-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    var p = document.createElement('p');
    p.appendChild(span('en', 'May we use Contentsquare analytics (clicks, scrolling and session replay) to improve this website? It only runs if you agree. '));
    p.appendChild(span('nl', 'Mogen we Contentsquare-analyse (klikken, scrollen en sessie-opnames) gebruiken om deze website te verbeteren? Dit gebeurt alleen als je akkoord gaat. '));
    var link = document.createElement('a');
    link.href = 'privacy.html#website';
    link.appendChild(span('en', 'Privacy policy'));
    link.appendChild(span('nl', 'Privacybeleid'));
    p.appendChild(link);
    var buttons = document.createElement('div');
    buttons.className = 'consent-buttons';
    function button(id, en, nl) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = id;
      b.appendChild(span('en', en)); b.appendChild(span('nl', nl));
      buttons.appendChild(b);
      return b;
    }
    button('consent-decline', 'Decline', 'Weigeren').addEventListener('click', function () {
      var wasAccepted = read(CONSENT_KEY) === 'accepted';
      store(CONSENT_KEY, 'declined'); box.remove();
      if (wasAccepted) location.reload(); // unload an already-running tracker
    });
    button('consent-accept', 'Accept', 'Accepteren').addEventListener('click', function () {
      store(CONSENT_KEY, 'accepted'); box.remove(); loadContentsquare();
    });
    box.appendChild(p);
    box.appendChild(buttons);
    document.body.appendChild(box);
  }

  var consent = read(CONSENT_KEY);
  if (consent === 'accepted') loadContentsquare();
  else if (consent !== 'declined') showBanner();

  Array.prototype.forEach.call(document.querySelectorAll('.cookie-settings'), function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
  });
})();
