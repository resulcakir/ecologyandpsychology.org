// Dil gecisi, acilir menuler ve kurul aramasi.
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-lang]');
  var input = document.getElementById('q');
  var note = document.getElementById('filter-note');
  var titleEl = document.querySelector('title');
  var LANG_ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];

  // Site her acilista Ingilizce baslar. Ziyaretcinin TR/EN secimi yalniz o sekmede hatirlanir.
  // Onceki surum dili her acilista localStorage'a yaziyordu; o kayit artik kullanilmiyor.
  try { localStorage.removeItem('jep-lang'); } catch (e) {}

  function currentLang() { return root.getAttribute('data-lang') === 'tr' ? 'tr' : 'en'; }

  function setLang(lang, chosen) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    if (chosen) {
      try { sessionStorage.setItem('jep-lang', lang); } catch (err) {}
      // Adreste ?lang= varsa secimle uyumlu kalsin; yenileyince secilen dil gelsin.
      if (/[?&]lang=/.test(location.search) && window.URL && history.replaceState) {
        var u = new URL(location.href);
        u.searchParams.set('lang', lang);
        history.replaceState(null, '', u.href);
      }
    }
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set-lang') === lang));
    }
    // data-<oznitelik>-tr / data-<oznitelik>-en tasiyan ogelerde ozniteligi dile gore degistir.
    for (var a = 0; a < LANG_ATTRS.length; a++) {
      var key = 'data-' + LANG_ATTRS[a] + '-' + lang;
      var els = document.querySelectorAll('[' + key + ']');
      for (var j = 0; j < els.length; j++) { els[j].setAttribute(LANG_ATTRS[a], els[j].getAttribute(key)); }
    }
    if (titleEl && titleEl.getAttribute('data-' + lang)) { document.title = titleEl.getAttribute('data-' + lang); }
    if (input && input.value) { filter(); }
  }
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () { setLang(this.getAttribute('data-set-lang'), true); });
  }

  // Acilir menuler: biri acilinca digerleri kapanir; disariya tiklama ve Esc kapatir.
  var menus = document.querySelectorAll('details.menu');
  function closeMenus(except) {
    for (var i = 0; i < menus.length; i++) { if (menus[i] !== except) { menus[i].removeAttribute('open'); } }
  }
  for (var j = 0; j < menus.length; j++) {
    menus[j].addEventListener('toggle', function () { if (this.open) { closeMenus(this); } });
  }
  document.addEventListener('click', function (e) { if (!e.target.closest('details.menu')) { closeMenus(null); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenus(null); } });
  var inMenuLinks = document.querySelectorAll('details.menu a');
  for (var k = 0; k < inMenuLinks.length; k++) { inMenuLinks[k].addEventListener('click', function () { closeMenus(null); }); }

  // Kurul aramasi: ad, unvan, kurum, sehir ve uzmanlik alaninda arar (Turkce harf duyarsiz).
  function norm(s) {
    return (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function filter() {
    var q = norm(input.value.trim());
    var groups = document.querySelectorAll('.grp');
    var total = 0;
    for (var g = 0; g < groups.length; g++) {
      var mems = groups[g].querySelectorAll('.mem');
      var shown = 0;
      for (var m = 0; m < mems.length; m++) {
        var hit = !q || norm(mems[m].textContent).indexOf(q) !== -1;
        mems[m].hidden = !hit;
        if (hit) { shown++; }
      }
      groups[g].hidden = shown === 0;
      total += shown;
    }
    if (!q) { note.hidden = true; note.innerHTML = ''; return; }
    var raw = esc(input.value.trim());
    note.hidden = false;
    note.innerHTML = total
      ? '<span lang="tr">“' + raw + '” için ' + total + ' kişi bulundu.</span><span lang="en">' + total + (total === 1 ? ' person' : ' people') + ' found for “' + raw + '”.</span>'
      : '<span lang="tr">“' + raw + '” için sonuç bulunamadı.</span><span lang="en">No results for “' + raw + '”.</span>';
  }
  if (input) {
    input.addEventListener('input', filter);
    input.form.addEventListener('submit', function (e) {
      e.preventDefault();
      filter();
      document.getElementById('kurul').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  setLang(currentLang(), false);
})();
