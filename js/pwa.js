// PWA: register the service worker and offer "install as app" to visitors.
(function () {
  'use strict';

  var KEY = 'gsh-install-v3';          // v3: fresh start after the iPhone fixes
  var DELAY = 4000;                    // let the visitor see the site first
  var FALLBACK = 9000;                 // Android: if the browser never offers install, show manual steps
  var SNOOZE_DAYS = 7;                 // after it was shown, stay quiet for a week
  var AUTO_HIDE = 15000;               // if ignored, slide away by itself (not pushy)

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;

  // Stored value: "installed" (never ask again) or the time it was last shown.
  // ?install=1 in the address bar forces it (for testing on a phone).
  var force = /[?&]install=1/.test(location.search);
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (!force && saved === 'installed') return;
  if (!force && saved &&Date.now() - Number(saved) < SNOOZE_DAYS * 864e5) return;

  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isIOSSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
  var isAndroid = /Android/i.test(ua);
  var deferred = null;

  function remember(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var SHARE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  // mode: "prompt" (real install button), "ios" or "android" (manual steps)
  function build(mode) {
    if (document.querySelector('.install')) return;
    var help;
    if (mode === 'ios') {
      help = isIOSSafari
        ? '<span>לוחצים על <b>שיתוף</b> ' + SHARE_ICON + ' בתחתית המסך ואז <b>"הוספה למסך הבית"</b></span>'
        : '<span>לוחצים על <b>שיתוף</b> ' + SHARE_ICON + ' (ליד שורת הכתובת או בתפריט) ואז <b>"הוספה למסך הבית"</b></span>';
    } else if (mode === 'android') {
      help = '<span>בתפריט הדפדפן <b>⋮</b> בוחרים <b>"התקנת אפליקציה"</b> או <b>"הוספה למסך הבית"</b></span>';
    } else {
      help = '<span>גישה מהירה מהמסך הראשי, בלי חנות אפליקציות.</span>';
    }

    var box = document.createElement('div');
    box.className = 'install';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'installTitle');
    box.innerHTML =
      '<img src="/icons/icon-192.png" alt="" width="52" height="52" class="install-icon">' +
      '<div class="install-text">' +
        '<strong id="installTitle">להתקין את געשמאק כאפליקציה?</strong>' + help +
      '</div>' +
      '<div class="install-actions">' +
        (mode === 'prompt' ? '<button type="button" class="install-yes">התקנה</button>' : '') +
        '<button type="button" class="install-no">' + (mode === 'prompt' ? 'לא עכשיו' : 'הבנתי') + '</button>' +
      '</div>';
    document.body.appendChild(box);
    // Force a layout so the fade-in runs, without depending on animation frames
    // (some phones pause them, which would leave the box invisible)
    void box.offsetWidth;
    box.classList.add('show');
    remember(String(Date.now()));      // counts as "shown": next time only after SNOOZE_DAYS

    var timer = setTimeout(function () { close(String(Date.now())); }, AUTO_HIDE);
    function close(v) {
      clearTimeout(timer);
      if (!box.parentNode) return;
      remember(v);
      box.classList.remove('show');
      setTimeout(function () { box.remove(); }, 400);
    }
    box.querySelector('.install-no').addEventListener('click', function () { close(String(Date.now())); });
    var yes = box.querySelector('.install-yes');
    if (yes) yes.addEventListener('click', function () {
      if (!deferred) return close(String(Date.now()));
      clearTimeout(timer);             // don't auto-hide while the browser's install dialog is open
      deferred.prompt();
      deferred.userChoice.then(function (c) {
        close(c.outcome === 'accepted' ? 'installed' : String(Date.now()));
        deferred = null;
      });
    });
  }

  // Chrome / Edge / Samsung: the browser tells us when the site is installable
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    setTimeout(function () { build('prompt'); }, DELAY);
  });
  window.addEventListener('appinstalled', function () { remember('installed'); });

  if (isIOS) {
    // iPhone / iPad (all browsers): no install event, so show short instructions instead
    setTimeout(function () { build('ios'); }, DELAY);
  } else if (isAndroid) {
    // Some Android browsers never fire the event: fall back to manual steps
    setTimeout(function () { if (!deferred) build('android'); }, FALLBACK);
  }
})();
