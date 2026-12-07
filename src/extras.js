/* ===== compléments de la carte ===== */
(function () {
  // batteries en trop (moins de 4) : on masque leurs lignes dans les tableaux
  setInterval(function () { try { UN.forEach(function (u, i) { if (!u.none) return; ['b4r' + i, 'rg' + i].forEach(function (id) { var e = document.getElementById(id); if (e && e.style.display !== 'none') e.style.display = 'none'; }); }); } catch (e) { } }, 1000);
})();
(function () {
  /* menu Affichage : « Aucune » = cacher toutes les cartes (Énergie du jour, Météo, Batteries…), choix mémorisé */
  var KEY = 'ecoNoCards', on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
  var css = document.createElement('style');
  css.textContent = '.tzbody.nocards .card.dc{display:none!important}.tzbody.nocards #patches .patch:not(.fx){opacity:0!important}';
  function set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } var b = document.body; if (b) b.classList.toggle('nocards', v); mark(); }
  function mark() {
    var n = document.getElementById('vmNone'), a = document.getElementById('vmOne'), t = document.getElementById('vmAll'); if (!n) return;
    n.classList.toggle('cur', on); n.setAttribute('aria-checked', on);
    if (on) { if (a) a.classList.remove('cur'); if (t) t.classList.remove('cur'); }
  }
  function bind() {
    var b = document.body, M = document.getElementById('vmenu'), all = document.getElementById('vmAll');
    if (b && !css.parentNode) { b.appendChild(css); b.classList.toggle('nocards', on); }
    if (!M || !all || document.getElementById('vmNone')) { mark(); return; }
    var n = document.createElement('button'); n.id = 'vmNone'; n.setAttribute('role', 'menuitemradio');
    n.innerHTML = '<i>▢</i><span>Aucune<small>cacher toutes les cartes, seulement la scène</small></span>';
    all.parentNode.insertBefore(n, all.nextSibling);
    n.addEventListener('click', function (e) { e.stopPropagation(); set(true); M.classList.remove('on'); });
    ['vmOne', 'vmAll'].forEach(function (id) { var x = document.getElementById(id); if (x) x.addEventListener('click', function () { set(false); }); });
    mark();
  }
  setInterval(function () { try { bind(); } catch (e) { } }, 800);
})();
