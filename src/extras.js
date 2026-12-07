/* ===== compléments de la carte ===== */
(function () {
  // batteries en trop (moins de 4) : on masque leurs lignes dans les tableaux
  setInterval(function () { try { UN.forEach(function (u, i) { if (!u.none) return; ['b4r' + i, 'rg' + i].forEach(function (id) { var e = document.getElementById(id); if (e && e.style.display !== 'none') e.style.display = 'none'; }); }); } catch (e) { } }, 1000);
})();
