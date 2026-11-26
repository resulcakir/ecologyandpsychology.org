// Dil gecisi, acilir menuler ve kurul aramasi.
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-lang]');
  var input = document.getElementById('q');
  var note = document.getElementById('filter-note');

  function currentLang() { return root.getAttribute('data-lang') === 'en' ? 'en' : 'tr'; }

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    try { localStorage.setItem('jep-lang', lang); } catch (e) {}
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set-lang') === lang));
    }
    if (input) { input.placeholder = input.getAttribute('data-ph-' + lang) || input.placeholder; }
    if (input && input.value) { filter(); }
  }
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () { setLang(this.getAttribute('data-set-lang')); });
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

  setLang(currentLang());
})();
