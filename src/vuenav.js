// ── changement de vue : flèches sur les côtés + bouton « Vues » qui ouvre la liste (plus d'appui long caché) ──
function __vueNav() {
  const st = document.getElementById('stage'); if (!st || typeof VUES === 'undefined') return;
  const css = document.createElement('style');
  css.textContent = `#vueB{display:none!important}
  .vnA{position:absolute;top:50%;z-index:9400;width:74px;height:150px;margin-top:-75px;border:0;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
    background:rgba(6,20,44,.55);color:#e0f2fe;font:800 14px 'Segoe UI',Arial;letter-spacing:.04em;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);
    border:1.5px solid rgba(103,232,249,.45);box-shadow:0 0 14px rgba(34,211,238,.25);opacity:.75;transition:opacity .2s,background .2s}
  .vnA:hover,.vnA:focus-visible{opacity:1;background:rgba(6,20,44,.85)}
  .vnA svg{width:34px;height:34px;fill:none;stroke:#67e8f9;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
  .vnA small{font-size:13px;font-weight:800;max-width:66px;text-align:center;line-height:1.1}
  #vnL{left:0;border-left:0;border-radius:0 22px 22px 0} #vnR{right:0;border-right:0;border-radius:22px 0 0 22px}
  #vnB{position:absolute;right:8px;bottom:8px;z-index:9400;height:52px;padding:0 16px;border-radius:16px;border:2px solid rgba(103,232,249,.75);background:rgba(6,20,44,.88);color:#e0f2fe;
    font:800 17px 'Segoe UI',Arial;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 0 18px rgba(34,211,238,.35)}
  #vnB i{font-style:normal;font-size:22px}
  #vnM{position:absolute;right:8px;bottom:70px;z-index:9450;display:none;flex-direction:column;gap:6px;padding:10px;border-radius:18px;min-width:300px;
    background:linear-gradient(180deg,rgba(14,38,88,.97),rgba(6,18,48,.98));border:1.5px solid rgba(96,165,250,.7);box-shadow:0 14px 40px rgba(0,0,0,.55)}
  #vnM.on{display:flex} #vnM h4{margin:2px 6px 4px;color:#93c5fd;font:800 13px 'Segoe UI',Arial;letter-spacing:.12em;text-transform:uppercase}
  #vnM button{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;color:#e0f2fe;font:700 18px 'Segoe UI',Arial}
  #vnM button:hover{background:rgba(96,165,250,.18)} #vnM button.on{background:rgba(34,211,238,.22);outline:1.5px solid rgba(103,232,249,.7)}
  #vnM button i{font-style:normal;font-size:26px;width:32px;text-align:center} #vnM button small{display:block;font-size:13px;font-weight:600;color:#9fc3e6}
  .vnHide .vnA,.vnHide #vnB{display:none}
  .vnRb #vnB{right:104px} .vnRb #vnM{right:104px}   /* vues Robots : le bouton ☰ de la page des robots reste à droite */`;
  st.appendChild(css);
  const chev = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  st.insertAdjacentHTML('beforeend', `<button class="vnA" id="vnL" aria-label="Vue précédente">${chev('M15 4l-8 8 8 8')}<small></small></button>`
    + `<button class="vnA" id="vnR" aria-label="Vue suivante">${chev('M9 4l8 8-8 8')}<small></small></button>`
    + `<button id="vnB" aria-label="Choisir la vue" aria-haspopup="true"><i></i><span></span> ▾</button><div id="vnM" role="menu"><h4>Choisir la vue</h4>`
    + VUES.map(x => `<button data-v="${x.k}" role="menuitemradio"><i>${x.ico}</i><span>${x.nom}<small>${x.d}</small></span></button>`).join('') + '</div>');
  const idx = () => Math.max(0, VUES.findIndex(x => x.k === OPT.vue)), go = d => setVue(VUES[(idx() + d + VUES.length) % VUES.length].k);
  const M = document.getElementById('vnM');
  document.getElementById('vnL').addEventListener('click', e => { e.stopPropagation(); M.classList.remove('on'); go(-1); });
  document.getElementById('vnR').addEventListener('click', e => { e.stopPropagation(); M.classList.remove('on'); go(1); });
  document.getElementById('vnB').addEventListener('click', e => { e.stopPropagation(); M.classList.toggle('on'); });
  M.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); M.classList.remove('on'); setVue(b.dataset.v); }));
  st.addEventListener('click', () => M.classList.remove('on'));
  // le texte du menu de la centrale suit
  const sm = document.querySelector('#v65Btn small'); if (sm) sm.textContent = 'flèches sur les côtés · bouton « Vues » en bas à droite';
  const sp = document.querySelector('#v65Btn span'); if (sp && sp.firstChild) sp.firstChild.textContent = 'Flèches et bouton des vues';
  __vnSync();
}
function __vnSync() {
  const st = document.getElementById('stage'), L = document.getElementById('vnL'); if (!st || !L) return;
  const i = Math.max(0, VUES.findIndex(x => x.k === OPT.vue)), p = VUES[(i + VUES.length - 1) % VUES.length], n = VUES[(i + 1) % VUES.length], c = VUES[i];
  L.querySelector('small').textContent = p.nom; L.title = 'Vue ' + p.nom;
  const R = document.getElementById('vnR'); R.querySelector('small').textContent = n.nom; R.title = 'Vue ' + n.nom;
  const B = document.getElementById('vnB'); B.querySelector('i').textContent = c.ico; B.querySelector('span').textContent = c.nom;
  document.querySelectorAll('#vnM [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === c.k));
  st.classList.toggle('vnHide', !OPT.vueBtn); st.classList.toggle('vnRb', c.k !== 'reac');
}
