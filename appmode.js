/* JOMATH as an app on the phone. This file is loaded first, before everything else on the page.
   APPMODE.inApp   the page was opened from its icon (<html> gets the class "inapp")
   APPMODE.ask     the browser's own "install" question, kept until the student taps the install button
   APPMODE.google  watches a Google sign-in inside the app, and says so when it did not finish
   Lessons, questions and marks are not touched here. */
(function () {
  'use strict';
  var W = window, N = navigator, D = document, H = D.documentElement, ua = N.userAgent || '';
  var me = D.currentScript && D.currentScript.src || '', ROOT = me ? me.replace(/[^\/]*$/, '') : './';
  var iconApp = N.standalone === true; // iPhone and iPad: opened from the icon
  var is = function (q) { try { return W.matchMedia(q).matches; } catch (e) { return false; } };
  var A = W.APPMODE = {
    root: ROOT, url: 'https://amer-aldaboubi.github.io/Jomath/',
    ios: /iPad|iPhone|iPod/.test(ua) || (N.platform === 'MacIntel' && N.maxTouchPoints > 1),
    android: /Android/i.test(ua),
    iosApp: iconApp,
    inApp: iconApp || is('(display-mode: standalone)'),
    // opened inside another app (Instagram, TikTok …): installing and Google sign-in do not work there
    inside: /FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|BytedanceWebview|TikTok|Twitter|LinkedInApp|GSA\/|Line\/|; wv\)/i.test(ua),
    ask: null, done: false, other: false, fails: 0
  };

  /* Firebase has an old way of its own to open Google from an iPhone app: a link, whose window has no way to send the answer back. When it
     cannot see that we are installed it uses window.open, and the answer comes back. Only if the phone refuses that window does the next tap use the link. */
  if (iconApp) try { Object.defineProperty(N, 'standalone', { configurable: true, get: function () { return A.other; } }); } catch (e) { }

  /* ---------- installing ---------- */
  var tell = function () { D.dispatchEvent(new Event('appmode')); };
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); A.ask = e; tell(); });
  W.addEventListener('appinstalled', function () { A.ask = null; A.done = true; tell(); });
  A.install = function () { // true: the browser asks the student now. false: it cannot, so show the steps (install.html)
    var q = A.ask; if (!q) return false;
    A.ask = null; q.prompt();
    q.userChoice.then(function (r) { if (r && r.outcome === 'accepted') A.done = true; tell(); }, function () { });
    return true;
  };
  // the same page in the phone's own browser, from inside an app
  A.browser = A.ios ? 'Safari' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : 'Chrome';
  A.outside = function (url) {
    var u = (url || A.url).replace(/^https:\/\//, '');
    if (A.ios) return 'x-safari-https://' + u;
    if (A.android) return 'intent://' + u + '#Intent;scheme=https;package=' + (/SamsungBrowser/.test(ua) ? 'com.sec.android.app.sbrowser' : 'com.android.chrome') + ';end';
    return url || A.url;
  };

  /* ---------- signing in inside the app ---------- */
  // start() begins the sign-in and gives a promise. help(error, times) is called when it did not finish.
  A.google = function (start, help) {
    var over = false, back = 0, late = setTimeout(slow, 60000), p;
    function end() { over = true; clearTimeout(late); clearTimeout(back); W.removeEventListener('focus', seen); D.removeEventListener('visibilitychange', seen); }
    function fail(e) { if (over) return; end(); A.fails++; if (!e || e.code === 'auth/popup-blocked') A.other = !A.other; help(e || null, A.fails); }
    function slow() { if (over) return; if (D.hidden) late = setTimeout(slow, 15000); else fail(); }
    function seen() { if (over || D.hidden) return; clearTimeout(back); back = setTimeout(function () { fail(); }, 9000); } // back in the app and nothing came
    setTimeout(function () { if (!over) { W.addEventListener('focus', seen); D.addEventListener('visibilitychange', seen); } }, 1500);
    try { p = start(); } catch (e) { fail(e); return; }
    p.then(end, function (e) { if (e && e.code === 'auth/cancelled-popup-request') end(); else fail(e); });
  };

  if (A.inApp) {
    H.classList.add('inapp');
    // a phone keeps an app asleep for days: open it fresh when it comes back after 4 hours (unless the student is in the middle of something)
    var away = 0;
    D.addEventListener('visibilitychange', function () {
      if (D.hidden) { away = Date.now(); return; }
      var t = away, f = D.activeElement; away = 0;
      if (f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && f.value) return;
      if (t && Date.now() - t > 4 * 36e5 && !(A.busy && A.busy())) location.reload();
    });
  } else if (A.ios && !A.inside && D.currentScript && D.currentScript.hasAttribute('data-splash')) {
    // the picture an iPhone shows while the app opens: it must have the exact size of the screen, so it is drawn here
    W.addEventListener('load', function () { setTimeout(splash, 1200); });
  }
  function splash() {
    var r = W.devicePixelRatio || 1, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), im = new Image();
    im.onload = function () {
      [[a, b, 'portrait'], [b, a, 'landscape']].forEach(function (s) {
        if (s[2] === 'landscape' && a < 700) return; // phones start upright
        try {
          var c = D.createElement('canvas'), w = c.width = Math.round(s[0] * r), h = c.height = Math.round(s[1] * r), x = c.getContext('2d'), l = D.createElement('link');
          draw(x, w, h, im, r);
          l.rel = 'apple-touch-startup-image'; l.media = '(orientation: ' + s[2] + ')'; l.href = c.toDataURL('image/png'); D.head.appendChild(l);
        } catch (e) { }
      });
    };
    im.src = ROOT + 'icon-512.png';
  }
  // like the cover of a JOMATH book: the woven strip on the right, the name in the middle
  function draw(x, w, h, im, r) {
    var s = 14 * r, n = s * 2, y, i, k = Math.min(w, h) * .5, k2 = k * 512 / 408;
    x.fillStyle = '#0e1a3c'; x.fillRect(0, 0, w, h);
    x.drawImage(im, 4, 0, 408, 512, (w - n - k) / 2, (h - k2) / 2, k, k2);
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(w - n, 0, n, h);
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = s * .09; x.fillStyle = 'rgba(255,255,255,.62)';
    for (y = 0; y < h; y += s) for (i = 0; i < 2; i++) {
      var a = w - n + i * s; x.beginPath(); x.moveTo(a, y); x.lineTo(a + s, y + s); x.moveTo(a + s, y); x.lineTo(a, y + s); x.stroke();
      x.beginPath(); x.arc(a + s / 2, y + s / 2, s * .17, 0, 7); x.fill();
    }
  }

  /* ---------- no internet: sw.js shows a clear page ---------- */
  if ('serviceWorker' in N && /^https?:$/.test(location.protocol)) W.addEventListener('load', function () { N.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).catch(function () { }); });
})();
