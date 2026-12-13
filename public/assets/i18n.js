/* EN / JP switch. Loaded synchronously in <head> so the right language shows on first paint.
   Static text uses .l-en / .l-ja pairs (CSS hides the inactive one).
   Attributes: data-en-placeholder / data-ja-placeholder, data-en-aria-label / data-ja-aria-label. */
(function () {
  var KEY = 'uf-lang';
  var OK = ['en', 'ja'];

  function initial() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'jp') q = 'ja';
      if (OK.indexOf(q) > -1) return q;
      var s = localStorage.getItem(KEY);
      if (OK.indexOf(s) > -1) return s;
    } catch (e) {}
    return 'en';
  }

  function apply(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    });
    ['placeholder', 'aria-label'].forEach(function (a) {
      document.querySelectorAll('[data-' + lang + '-' + a + ']').forEach(function (n) {
        n.setAttribute(a, n.getAttribute('data-' + lang + '-' + a));
      });
    });
    var t = document.querySelector('meta[name="uf-title-' + lang + '"]');
    if (t) document.title = t.content;
  }

  function set(lang) {
    if (OK.indexOf(lang) < 0) return;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  window.UF_LANG = { get: function () { return document.documentElement.lang === 'ja' ? 'ja' : 'en'; }, set: set };
  document.documentElement.lang = initial();

  document.addEventListener('DOMContentLoaded', function () {
    apply(document.documentElement.lang);
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-set-lang]');
      if (b) set(b.getAttribute('data-set-lang'));
    });
  });
})();
