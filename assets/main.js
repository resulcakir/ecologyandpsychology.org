// Dil gecisi: secim tarayicida saklanir; ?lang=tr / ?lang=en ile de acilabilir.
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-lang]');

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    try { localStorage.setItem('jep-lang', lang); } catch (e) {}
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    }
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      setLang(this.getAttribute('data-set-lang'));
    });
  }
  setLang(root.getAttribute('data-lang') === 'en' ? 'en' : 'tr');
})();
