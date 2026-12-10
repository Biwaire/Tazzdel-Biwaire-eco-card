// ── carte ───────────────────────────────────────────────────────────────────
const VERSION = '__VERSION__';
const BRANDS = { zendure: 'Zendure', izypower: 'Izypower', isypower: 'Isypower' };
const rwCss = css => css.replace(/(^|[\s,>+~(}{\/])(html|body)(?=[\s.#:\[,{>+~)])/g, (_, p, t) => p + (t === 'html' ? '.tzhtml' : '.tzbody')).replace(/:root\b/g, '.tzhtml');
const TZ_SCOPED = new Set(['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'mousemove', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel',
  'touchstart', 'touchend', 'touchmove', 'touchcancel', 'keydown', 'keyup', 'wheel', 'input', 'change']);
const brandName = c => { const b = (c && c.brand) || 'zendure'; return BRANDS[b] || (b === 'neutre' ? String((c && c.brand_text) || '').trim() : b); };

class TazzdelEcoCard extends HTMLElement {
  static getConfigElement() { return document.createElement('tazzdel-biwaire-eco-card-editor'); }
  static getStubConfig() { return { brand: 'zendure' }; }
  setConfig(c) {
    if (!c) throw new Error('configuration manquante');
    const k = o => JSON.stringify(Object.assign({}, o, { water_heater: null, heating: null, solar_info: null, grid_info: null, fullscreen_button: null }));
    const re = this._built && this._c && k(this._c) !== k(c);
    this._c = Object.assign({ fullscreen_button: true }, c); this._det = null;
    const fsb = this.shadowRoot && this.shadowRoot.getElementById('tzfs'); if (fsb) fsb.style.display = this._c.fullscreen_button === false ? 'none' : '';
    // la page de tazzdel lit ses réglages au démarrage : un réglage changé = la vue est relancée (après une courte pause pendant la saisie)
    if (re) { clearTimeout(this._rb); this._rb = setTimeout(() => { this._teardown(); if (this._h && this.isConnected) this._build(); }, 700); }
  }
  set hass(h) { this._h = h; if (!this._built && this.isConnected) this._build(); }
  get hass() { return this._h; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }
  connectedCallback() { if (!this._built && this._h) this._build(); }
  disconnectedCallback() { this._teardown(); }
  _build() { this._built = true; this._buildTazz(); }
  _teardown() {
    const z = this._tz; this._tz = null;
    if (z) { z.dead = true; z.timers.forEach(clearTimeout); z.intervals.forEach(clearInterval); z.rafs.forEach(cancelAnimationFrame);
      z.listeners.forEach(([t, ty, f, o]) => { try { t.removeEventListener(ty, f, o); } catch (e) {} }); z.mo && z.mo.disconnect(); z.ro && z.ro.disconnect(); }
    if (this.shadowRoot) this.shadowRoot.innerHTML = '';
    this._built = false; this._card = null;
  }
  _buildTazz() {
    const r = this.shadowRoot || this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>
      :host{display:block}
      ha-card.tz{overflow:hidden;background:#061018;border-radius:var(--ha-card-border-radius,12px);position:relative}
      .tzw{position:relative;width:100%;aspect-ratio:1920/1080;overflow:hidden;margin:0 auto}
      .tzhtml,.tzbody{position:absolute;inset:0;margin:0;line-height:normal;letter-spacing:normal}
      .tzbody #stage{transform:scale(var(--s,.5))!important}
      .tzBrN{margin-left:.28em}
      .tzerr{position:absolute;left:8px;bottom:8px;z-index:99999;max-width:70%;padding:6px 10px;border-radius:8px;background:rgba(120,10,20,.92);color:#fff;font:600 12px/1.3 Roboto,sans-serif;cursor:pointer;word-break:break-word}
      .tzmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;font:700 16px Inter,Roboto,sans-serif;color:#9fc8ff}
      .fsb{position:absolute;right:10px;bottom:10px;z-index:99998;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(4,10,18,.66);border:1px solid rgba(127,212,255,.5);color:#cfeaff;font-size:18px}
      ha-card.tz.fs,ha-card.tz:fullscreen{position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center}
      ha-card.tz.fs .tzw,ha-card.tz:fullscreen .tzw{width:min(100vw,calc(100vh * 1920 / 1080))}
    </style><ha-card class="tz"><div class="tzw"><div class="tzhtml"><div class="tzbody"></div></div>
      <div class="tzmsg" id="tzmsg">Chargement de la centrale…</div></div><div class="fsb" id="tzfs" title="Plein écran">⛶</div></ha-card>`;
    const card = this._card = r.querySelector('ha-card'), box = r.querySelector('.tzw');
    r.getElementById('tzfs').style.display = this._c.fullscreen_button === false ? 'none' : '';
    const z = this._tz = { dead: false, timers: new Set(), intervals: new Set(), rafs: new Set(), listeners: [], own: Object.create(null), sc: .5 };
    const fit = () => { const w = box.clientWidth; if (!w) return; z.sc = w / 1920; box.style.setProperty('--s', z.sc.toFixed(5)); const fb = r.getElementById('tzfs'); if (fb) fb.style.bottom = Math.round(10 + 72 * z.sc) + 'px';   /* au-dessus du bouton des vues (Réacteur / Robots) */ try { z.own.__tzFit && z.own.__tzFit(); } catch (e) {} };
    z.ro = new ResizeObserver(fit); z.ro.observe(box); fit();
    r.getElementById('tzfs').onclick = e => {
      e.stopPropagation(); const d = document, cur = d.fullscreenElement || d.webkitFullscreenElement;
      if (cur || card.classList.contains('fs')) { if (cur) (d.exitFullscreen || d.webkitExitFullscreen).call(d); card.classList.remove('fs'); setTimeout(fit, 80); return; }
      const req = card.requestFullscreen || card.webkitRequestFullscreen, fake = () => card.classList.add('fs');
      try { const p = req ? req.call(card, { navigationUI: 'hide' }) : (fake(), null); p && p.catch && p.catch(fake); } catch (x) { fake(); }
      try { screen.orientation.lock('landscape').catch(() => {}); } catch (x) {}
      setTimeout(fit, 120);
    };
    setTimeout(() => { if (z.dead) return; const m = r.getElementById('tzmsg'); m && m.remove(); this._run(TAZZ, r, z); }, 0);
  }

  // ── réglages transmis à la page de tazzdel ──
  _cfgTazz() {
    const c = this._c, e = c.entities || {}, det = this._detect(), sc = this._solcast(), wh = c.water_heater || {}, t = c.temperatures || {}, tr = c.tariffs || {};
    const CFG = {
      E: { pv: e.pv || det.pv || '', grid: e.grid || det.grid || '', ev: e.ev || '', evSoc: e.ev_soc || '', evRange: e.ev_range || '', ecs: wh.power || '', ...(e.ev_lock ? { evLock: e.ev_lock } : {}) },
      INVERT_GRID: !!c.invert_grid, INVERT_BAT: false,
      WEATHER: c.weather || det.weather || 'weather.forecast_home',
      SOL: { today: sc.today || '', tomorrow: sc.tomorrow || '' },
      T_ECS: wh.temperature || '', HOUSE_TEMP: t.house || e.house_temp || '', T_SALON: t.living || '', T_CHAMBRE: t.bedroom || '', T_EXT: t.outdoor || ''
    };
    const num = (v, d) => { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(v) ? v : d; };
    if (tr.hp != null) CFG.TARIF_HP = num(tr.hp, 0.2941); if (tr.hc != null) CFG.TARIF_HC = num(tr.hc, 0.2277);
    const hr = String(tr.hc_ranges || '').split(/[,;]+/).map(x => x.trim().match(/^(\d{1,2})(?:[h:](\d{2})?)?\s*[-–à]+\s*(\d{1,2})(?:[h:](\d{2})?)?$/i)).filter(Boolean)
      .map(m => [+m[1] + (+m[2] || 0) / 60, +m[3] + (+m[4] || 0) / 60]).filter(r => r[0] < 24.01 && r[1] < 24.01 && r[0] !== r[1]);
    if (hr.length) CFG.HC_RANGES = hr;
    if (tr.hc_start != null) CFG.HC_DEBUT = num(tr.hc_start, 23); if (tr.hc_end != null) CFG.HC_FIN = num(tr.hc_end, 7);
    if (c.pv_max != null) CFG.PV_MAX = num(c.pv_max, 4000);
    if (c.co2 != null) CFG.CO2_KG_KWH = num(c.co2, 0.052);
    const bats = this._bats().slice(0, 4);
    CFG.UN = bats.map((b, i) => ({ name: b.name || 'Batterie ' + (i + 1), ...(String(b.name || '').length && String(b.name).length <= 10 ? { sh: String(b.name).toUpperCase() } : {}), lvl: b.level || '', pw: b.power || b.power_in || '', tmp: b.temperature || '', pf: () => { const p = this._batP(i); return p == null ? null : -p; } }));
    CFG.NB = CFG.UN.length;   // la scène a 4 cuves : celles en trop restent vides
    while (CFG.UN.length < 4) CFG.UN.push({ name: '', sh: '', lvl: '', pw: '', tmp: '', pf: () => 0, none: true });
    CFG.BAT_KWH = bats.map(b => num(b.capacity, 1.92));
    // vues Robots / Robots huile (page à part de tazzdel) : mêmes capteurs que la carte
    const rbU = bats.map((b, i) => ({ name: b.name || 'Batterie ' + (i + 1), lvl: b.level || '', pw: b.power || '', pin: b.power_in || '', pout: b.power_out || '', inv: !!b.invert, tmp: b.temperature || '', kwh: num(b.capacity, 1.92) }));
    while (rbU.length < 4) rbU.push({ name: '', lvl: '', pw: '', tmp: '', kwh: 0, none: true });
    const ws = (wh.entities || []).map(x => (x && x.entity) || x).find(x => /^(switch|input_boolean)\./.test(String(x || ''))) || '';
    CFG.RB = { units: rbU, pv: CFG.E.pv, grid: CFG.E.grid, ev: CFG.E.ev, evSoc: CFG.E.evSoc, lock: e.ev_lock || '', ecsSw: ws, ecsP: wh.power || '', weather: CFG.WEATHER,
      text: t.outdoor || '', invBat: !!c.invert_bat, invGrid: !!c.invert_grid, pvMax: num(c.pv_max, 4000) };
    const pl = (c.plugs || []).filter(p => p && p.entity).slice(0, 4), POS = [[227, 595], [183, 632], [363, 532], [415, 530]];
    CFG.PLUGS = pl.map(p => [p.name || this._fname(p.entity), p.entity]);
    CFG.LEVIERS = POS.map((xy, i) => [pl[i] ? String(pl[i].name || this._fname(pl[i].entity)).toUpperCase().slice(0, 10) : '', pl[i] ? pl[i].entity : '', xy[0], xy[1]]);
    return CFG;
  }
  _fname(id) { const s = this._st(id); return (s && s.attributes && s.attributes.friendly_name) || id; }
  _batP(i) {   // puissance de la batterie i : positive = charge
    const b = this._bats()[i]; if (!b) return null;
    let p = (b.power_in || b.power_out) ? (this._num(b.power_in) || 0) - (this._num(b.power_out) || 0) : this._num(b.power);
    if (p == null) return null; if (b.invert) p = -p; if (this._c.invert_bat) p = -p; return p;
  }
  _brand() {
    const c = this._c, get = k => () => this._c && this._c[k];
    return { name: brandName(c), whGet: get('water_heater'), hpGet: get('heating'), giGet: () => this._c && Object.assign({ grid: this._ent('grid') }, this._c.grid_info || {}),
      siGet: () => this._c && Object.assign({ pv: this._ent('pv') }, this._c.solar_info || {}), card: this };
  }
  _run(T, root, z) {
    const card = this, Wn = window, Dc = document;
    const zh = root.querySelector('.tzhtml'), zb = root.querySelector('.tzbody');
    const head = Dc.createElement('div'); head.className = 'zhead'; root.insertBefore(head, root.firstChild);
    const base = Dc.createElement('style'); base.textContent = T.CSS; head.appendChild(base);
    zb.innerHTML = T.BODY;
    // une erreur de la page : écrite dans la console et affichée en petit en bas de la carte (pour pouvoir la signaler)
    const fail = e => { console.error('[tazzdel-biwaire-eco-card]', e); try { if (z.err) return; z.err = 1; const m = String((e && (e.stack || e.message)) || e).split('\n').slice(0, 2).join(' · ');
      const d = Dc.createElement('div'); d.className = 'tzerr'; d.textContent = '⚠ ' + VERSION + ' · ' + m.slice(0, 260); d.title = 'Toucher pour masquer'; d.onclick = () => d.remove(); root.querySelector('.tzw').appendChild(d); } catch (x) {} };
    const sT = (fn, ms, ...a) => { const id = Wn.setTimeout(() => { z.timers.delete(id); if (z.dead) return; try { typeof fn === 'function' && fn(...a); } catch (e) { fail(e); } }, ms); z.timers.add(id); return id; };
    const sI = (fn, ms, ...a) => { const id = Wn.setInterval(() => { if (z.dead) return; try { typeof fn === 'function' && fn(...a); } catch (e) { fail(e); } }, ms); z.intervals.add(id); return id; };
    const cT = id => { z.timers.delete(id); Wn.clearTimeout(id); }, cI = id => { z.intervals.delete(id); Wn.clearInterval(id); };
    const rAF = fn => { const id = Wn.requestAnimationFrame(t => { z.rafs.delete(id); if (z.dead) return; if (Dc.hidden || !card.isConnected) { rAF(fn); return; } try { fn(t); } catch (e) { fail(e); } }); z.rafs.add(id); return id; };
    const cAF = id => { z.rafs.delete(id); Wn.cancelAnimationFrame(id); };
    const addL = tgt => (ty, fn, o) => { if (ty === 'resize') { z.own.__tzFit = fn; return; } const t = TZ_SCOPED.has(ty) ? root : tgt; t.addEventListener(ty, fn, o); z.listeners.push([t, ty, fn, o]); };
    const remL = tgt => (ty, fn, o) => (TZ_SCOPED.has(ty) ? root : tgt).removeEventListener(ty, fn, o);
    const getHass = () => card._h;
    const loc = { search: '', hash: '', href: location.href, pathname: location.pathname, reload: () => { card._teardown(); if (card._h && card.isConnected) card._build(); } };
    const bound = new Map(), bind = (o, v) => { let b = bound.get(v); if (!b) { b = v.bind(o); bound.set(v, b); } return b; };
    let winP, docP;
    const WOV = { setTimeout: sT, setInterval: sI, clearTimeout: cT, clearInterval: cI, requestAnimationFrame: rAF, cancelAnimationFrame: cAF,
      addEventListener: addL(Wn), removeEventListener: remL(Wn), getHass, location: loc, __tzScale: () => z.sc };
    z.own.__TZ_CFG = this._cfgTazz();
    winP = new Proxy({}, {
      get(t, k) { if (k === 'window' || k === 'self' || k === 'globalThis' || k === 'parent' || k === 'top') return winP; if (k === 'document') return docP;
        if (k === 'innerWidth') return 1920 * z.sc; if (k === 'innerHeight') return 1080 * z.sc; if (typeof k === 'string' && k in WOV) return WOV[k];
        if (k in z.own) return z.own[k]; const v = Wn[k]; return typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? bind(Wn, v) : v; },
      set(t, k, v) { z.own[k] = v; return true; }, has(t, k) { return k in z.own || k in Wn; }, deleteProperty(t, k) { delete z.own[k]; return true; }
    });
    const DOV = { body: () => zb, head: () => head, documentElement: () => zh, defaultView: () => winP,
      getElementById: () => id => root.getElementById(id), querySelector: () => q => root.querySelector(q), querySelectorAll: () => q => root.querySelectorAll(q),
      elementFromPoint: () => (x, y) => root.elementFromPoint(x, y), addEventListener: () => addL(Dc), removeEventListener: () => remL(Dc), location: () => loc,
      fullscreenElement: () => Dc.fullscreenElement, hidden: () => Dc.hidden };
    docP = new Proxy({}, { get(t, k) { if (typeof k === 'string' && DOV[k]) return DOV[k](); const v = Dc[k]; return typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? bind(Dc, v) : v; },
      set(t, k, v) { Dc[k] = v; return true; }, has(t, k) { return k in Dc; } });
    const done = new WeakMap(), fix = el => { const tx = el.textContent; if (done.get(el) === tx) return; const w = rwCss(tx); done.set(el, w); if (w !== tx) el.textContent = w; };
    z.mo = new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') { const p = m.target.parentNode; p && p.nodeName === 'STYLE' && fix(p); return; }
      if (m.target.nodeName === 'STYLE') fix(m.target); m.addedNodes.forEach(n => { if (n.nodeName === 'STYLE') fix(n); else if (n.querySelectorAll) n.querySelectorAll('style').forEach(fix); }); }));
    z.mo.observe(root, { childList: true, subtree: true, characterData: true });
    root.querySelectorAll('.tzBrN').forEach(s => { s.textContent = brandName(this._c); });
    try { T.RUN(docP, winP, winP, winP, winP, winP, sT, sI, cT, cI, rAF, cAF, loc, addL(Wn), remL(Wn), 1920, 1080, this._brand()); } catch (e) { fail(e); }
  }

  // ── lecture des capteurs ──
  _st(e) { return e && this._h && this._h.states[e]; }
  _num(e) {
    const s = this._st(e); if (!s) return null; const v = parseFloat(s.state); if (!isFinite(v)) return null;
    const u = (s.attributes.unit_of_measurement || '').toLowerCase();
    return u === 'kw' ? v * 1000 : u === 'mw' ? v * 1e6 : v;
  }
  _detect() {                  // détection automatique quand rien n'est renseigné
    if (this._det) return this._det;
    const S = this._h.states, ids = Object.keys(S), d = { bats: [] };
    const pw = id => id.startsWith('sensor.') && /^(w|kw)$/i.test(S[id].attributes.unit_of_measurement || '');
    const nm = id => (id + ' ' + (S[id].attributes.friendly_name || '')).toLowerCase();
    const find = (re, bad) => ids.find(id => pw(id) && re.test(nm(id)) && !(bad && bad.test(nm(id))));
    d.pv = find(/solaire|solar|pv_power|photovolt|production/, /prev|forecast|solcast|estim|jour|day|total|energy/);
    d.grid = find(/r[ée]seau|grid|linky|compteur|import/, /export|injection|total|energy/);
    d.weather = ids.find(id => id.startsWith('weather.'));
    // Izypower / Isypower Titan : xxx_pile_average (%) + xxx_ac_input_and_output (W)
    ids.filter(id => /_pile_average$/.test(id)).slice(0, 4).forEach((lv, i) => {
      const p = lv.replace(/_pile_average$/, ''), pwr = ids.find(x => x.startsWith(p) && /ac_input_and_output|bat_in_out|_power$/.test(x) && pw(x));
      d.bats.push({ name: (S[lv].attributes.friendly_name || 'Batterie ' + (i + 1)).replace(/\s*(pile )?average.*$/i, '').trim() || 'Batterie ' + (i + 1), level: lv, power: pwr });
    });
    // Zendure : electric_level + output/input pack power
    if (!d.bats.length) ids.filter(id => /_electric_level$/.test(id)).slice(0, 4).forEach((lv, i) => {
      const p = lv.replace(/_electric_level$/, '');
      d.bats.push({ name: S[lv].attributes.friendly_name ? S[lv].attributes.friendly_name.replace(/\s*electric level.*$/i, '') : 'Batterie ' + (i + 1), level: lv,
        power_in: ids.find(x => x === p + '_output_pack_power'), power_out: ids.find(x => x === p + '_pack_input_power'), temperature: ids.find(x => x === p + '_hyper_tmp') });
    });
    return (this._det = d);
  }
  _ent(k) { const e = (this._c.entities || {})[k]; if (e) return e; if (k === 'pv' || k === 'grid') return this._detect()[k]; return null; }
  _bats() { const b = (this._c.batteries || []).filter(x => x && (x.level || x.power || x.power_in || x.power_out)); return (b.length ? b : this._detect().bats).slice(0, 4); }
  _solcast() {
    const c = this._c.solcast || {}, S = this._h.states, ids = Object.keys(S);
    const kwh = id => /^(k?wh)$/i.test((S[id].attributes || {}).unit_of_measurement || '');
    const f = (re, bad) => ids.find(id => id.startsWith('sensor.') && /solcast/.test(id) && kwh(id) && re.test(id) && !(bad && bad.test(id)));
    return { today: c.today || f(/forecast_today$|(prevision|previsions)(_pour)?_aujourd_?hui$/, /remaining|restant/), tomorrow: c.tomorrow || f(/forecast_tomorrow$|(prevision|previsions)(_pour)?_demain$/, /day_\d|jour_\d/) };
  }
}
customElements.define('tazzdel-biwaire-eco-card', TazzdelEcoCard);

// ── éditeur visuel ──
const SENSOR = { entity: { domain: 'sensor' } };
const EUR = { number: { min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: '€/kWh' } };
const LBL = {
  brand: 'Marque des batteries', brand_text: 'Marque (texte libre)',
  entities: 'Capteurs (vides = détection automatique)', pv: 'Production solaire (W)', grid: 'Réseau (W, positif = achat)', ev: 'Recharge voiture (W)',
  ev_soc: 'Batterie de la voiture (%)', ev_range: 'Autonomie de la voiture (km)', ev_lock: 'Verrou de la voiture', house_temp: 'Température maison',
  weather: 'Météo', solcast: 'Prévisions Solcast (vides = automatiques)', today: 'Prévision du jour (kWh)', tomorrow: 'Prévision de demain (kWh)',
  temperatures: 'Températures', outdoor: 'Extérieur (vide = météo)', living: 'Salon', bedroom: 'Chambre', house: 'Maison',
  name: 'Nom', level: 'Niveau (%)', power: 'Puissance (W, un seul capteur)', power_in: 'Puissance de charge (W)', power_out: 'Puissance de décharge (W)', temperature: 'Température', capacity: 'Capacité utile (kWh)', invert: 'Charge/décharge inversée',
  tariffs: 'Tarifs', hp: 'Prix HP (€/kWh)', hc: 'Prix HC (€/kWh)', hc_start: 'Début des heures creuses (h)', hc_end: 'Fin des heures creuses (h)', hc_ranges: 'Plages d\'heures creuses (une ou plusieurs)',
  pv_max: 'Puissance maxi des panneaux (W)', co2: 'CO₂ du réseau (kg/kWh)', fullscreen_button: 'Bouton plein écran', invert_grid: 'Réseau inversé', invert_bat: 'Toutes les batteries inversées',
  wh_name: 'Nom de la tuile', wh_power: 'Puissance (W)', wh_temp: 'Température', wh_entities: 'Autres entités (affichées en touchant la tuile)',
  hp_name: 'Nom de la tuile', hp_entity: 'Thermostats / pompes à chaleur (un ou plusieurs)', hp_power: 'Puissance (W)', hp_temp: 'Température intérieure (facultatif)', hp_entities: 'Autres entités (affichées en touchant la tuile)',
  si_month: 'Production du mois (kWh)', si_year: 'Production de l\'année (kWh)', si_total: 'Production totale (kWh)', si_savings: 'Économies (€)', si_price: 'Prix du kWh acheté (€/kWh)', si_entities: 'Autres entités',
  gi_day: 'Consommation du jour (kWh)', gi_hp: 'Heures pleines du jour (kWh)', gi_hc: 'Heures creuses du jour (kWh)', gi_cost: 'Coût du jour (€)', gi_export: 'Injection du jour (kWh)', gi_period: 'Période en cours (HP / HC)', gi_entities: 'Autres entités',
  p1: 'Prise 1', p2: 'Prise 2', p3: 'Prise 3', p4: 'Prise 4', entity: 'Interrupteur'
};
for (let i = 1; i <= 4; i++) LBL['bat' + i] = 'Batterie ' + i;
const HELP = {
  brand: 'Le nom écrit sur le bloc batteries et le stockage. « Autre » : écrivez la vôtre ci-dessous (ou rien).',
  pv: 'Ex. : sensor.…_production_solaire · sensor.…_pv_power', grid: 'Positif = achat au réseau. Ex. : sensor.…_total_active_power · sensor.…_grid_power',
  ev: 'Ex. : sensor.…_charging_power', ev_soc: 'Ex. : sensor.…_state_of_charge', ev_range: 'Ex. : sensor.…_range', ev_lock: 'Ex. : lock.… · sensor.…_lock',
  weather: 'Ex. : weather.forecast_home', today: 'Ex. : sensor.solcast_pv_forecast_previsions_pour_aujourd_hui', tomorrow: 'Ex. : sensor.solcast_pv_forecast_previsions_pour_demain',
  outdoor: 'Ex. : sensor.…_temperature_exterieure', house: 'Ex. : sensor.…_temperature',
  level: 'Ex. : sensor.…_electric_level · sensor.…_pile_average', power: 'Un seul capteur pour charge et décharge. Ex. : sensor.…_bat_in_out · sensor.…_ac_input_and_output',
  power_in: 'Si deux capteurs séparés. Ex. : sensor.…_output_pack_power', power_out: 'Si deux capteurs séparés. Ex. : sensor.…_pack_input_power',
  temperature: 'Ex. : sensor.…_hyper_tmp · sensor.…_battery_temperature', capacity: 'Ex. 1,92 (SolarFlow 1600) · sert au niveau moyen et à l\'autonomie.', invert: 'À cocher si la charge s\'affiche comme une décharge.',
  hp: 'Ex. 0,2941', hc: 'Ex. 0,2277', hc_start: 'Ex. 23', hc_end: 'Ex. 7', hc_ranges: 'Remplace début / fin. Séparez les plages par une virgule. Ex. : 23:00-07:00 · ou 01:30-07:30, 12:30-14:30 · ou 2h-7h, 14h-17h', pv_max: 'Sert au « % du max » de la tuile Solaire. Ex. 4000', co2: 'Ex. 0,052 (France)',
  wh_power: 'Ex. : sensor.…_chauffe_eau_power · sensor.…_ballon_puissance', wh_temp: 'Ex. : sensor.…_ballon_temperature · water_heater.…',
  wh_entities: 'Ex. : petite chauffe, grande chauffe, dernière désinfection… La tuile apparaît dès qu\'une puissance ou une température est choisie.',
  hp_entity: 'Plusieurs thermostats = une seule tuile avec un choix de zone dans le panneau. climate.… : allumer, éteindre, consigne, mode, préréglage. switch.… : allumer / éteindre.',
  hp_power: 'Ex. : sensor.…_pac_puissance', hp_temp: 'Vide = température du thermostat.', hp_entities: 'Ex. : température extérieure de la PAC, consommation du jour, COP…',
  si_price: 'En €/kWh. Sert à estimer la valeur de la production si vous n\'avez pas de capteur d\'économies.',
  gi_hp: 'Ex. : sensor.…_hp_today (utility_meter avec tarifs)', gi_hc: 'Ex. : sensor.…_hc_today', gi_period: 'Ex. : sensor.…_periode_tarifaire · binary_sensor.…_heures_creuses',
  p1: 'Manettes de la console et pilotage par NOVA. Ex. : switch.prise_…', invert_grid: 'Si l\'achat s\'affiche comme une vente.', invert_bat: 'Inverse le sens de toutes les batteries.'
};
const bat = i => ({ type: 'expandable', name: 'bat' + i, title: 'Batterie ' + i, schema: [
  { type: 'grid', name: '', schema: [{ name: 'name', selector: { text: {} } }, { name: 'level', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power', selector: SENSOR }, { name: 'temperature', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power_in', selector: SENSOR }, { name: 'power_out', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'capacity', selector: { number: { min: 0, max: 100, step: 0.01, mode: 'box', unit_of_measurement: 'kWh' } } }, { name: 'invert', selector: { boolean: {} } }] }] });
const plug = i => ({ type: 'grid', name: 'p' + i, schema: [{ name: 'name', selector: { text: {} } }, { name: 'entity', selector: { entity: { domain: ['switch', 'input_boolean', 'light'] } } }] });
const SCHEMA = [
  { type: 'grid', name: '', schema: [{ name: 'brand', selector: { select: { mode: 'dropdown', options: [{ value: 'zendure', label: 'ZENDURE' }, { value: 'izypower', label: 'IZYPOWER' }, { value: 'isypower', label: 'ISYPOWER' }, { value: 'neutre', label: 'Autre / sans marque' }] } } }, { name: 'brand_text', selector: { text: {} } }] },
  { type: 'expandable', name: 'entities', title: 'Capteurs (vides = détection automatique)', icon: 'mdi:flash', schema: [
    { type: 'grid', name: '', schema: [{ name: 'pv', selector: SENSOR }, { name: 'grid', selector: SENSOR }, { name: 'ev', selector: SENSOR }, { name: 'ev_soc', selector: SENSOR },
      { name: 'ev_range', selector: SENSOR }, { name: 'ev_lock', selector: { entity: { domain: ['lock', 'sensor', 'binary_sensor'] } } }] }] },
  { name: 'weather', selector: { entity: { domain: 'weather' } } },
  { type: 'expandable', name: 'solcast', title: 'Prévisions Solcast', icon: 'mdi:weather-sunny', schema: [{ type: 'grid', name: '', schema: [{ name: 'today', selector: SENSOR }, { name: 'tomorrow', selector: SENSOR }] }] },
  { type: 'expandable', name: 'temperatures', title: 'Températures', icon: 'mdi:thermometer', schema: [{ type: 'grid', name: '', schema: [{ name: 'outdoor', selector: SENSOR }, { name: 'house', selector: { entity: { domain: ['sensor', 'climate'] } } }, { name: 'living', selector: SENSOR }, { name: 'bedroom', selector: SENSOR }] }] },
  { type: 'expandable', name: '', flatten: true, title: 'Batteries (4 maximum, vides = détection automatique)', icon: 'mdi:battery-charging', schema: [1, 2, 3, 4].map(bat) },
  { type: 'expandable', name: 'water_heater', title: 'Chauffe-eau / ECS (tuile en option)', icon: 'mdi:water-boiler', schema: [
    { type: 'grid', name: '', schema: [{ name: 'wh_name', selector: { text: {} } }, { name: 'wh_power', selector: SENSOR }] },
    { name: 'wh_temp', selector: { entity: { domain: ['sensor', 'water_heater', 'climate'] } } },
    { name: 'wh_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'heating', title: 'Chauffage / pompe à chaleur (tuile en option, une ou plusieurs zones)', icon: 'mdi:heat-pump', schema: [
    { type: 'grid', name: '', schema: [{ name: 'hp_name', selector: { text: {} } }, { name: 'hp_entity', selector: { entity: { multiple: true, domain: ['climate', 'switch', 'input_boolean'] } } }] },
    { type: 'grid', name: '', schema: [{ name: 'hp_power', selector: SENSOR }, { name: 'hp_temp', selector: { entity: { domain: ['sensor', 'climate'] } } }] },
    { name: 'hp_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'solar_info', title: 'Tuile Solaire : mois, année, économies (option)', icon: 'mdi:solar-power-variant', schema: [
    { type: 'grid', name: '', schema: [{ name: 'si_month', selector: SENSOR }, { name: 'si_year', selector: SENSOR }, { name: 'si_total', selector: SENSOR }, { name: 'si_savings', selector: SENSOR }, { name: 'si_price', selector: EUR }] },
    { name: 'si_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'grid_info', title: 'Tuile Réseau : consommation du jour, HP / HC (option)', icon: 'mdi:transmission-tower', schema: [
    { type: 'grid', name: '', schema: [{ name: 'gi_day', selector: SENSOR }, { name: 'gi_cost', selector: SENSOR }, { name: 'gi_hp', selector: SENSOR }, { name: 'gi_hc', selector: SENSOR }, { name: 'gi_export', selector: SENSOR },
      { name: 'gi_period', selector: { entity: { domain: ['sensor', 'binary_sensor', 'select', 'input_select', 'input_boolean'] } } }] },
    { name: 'gi_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'tariffs', title: 'Tarifs et heures creuses', icon: 'mdi:currency-eur', schema: [{ type: 'grid', name: '', schema: [{ name: 'hp', selector: EUR }, { name: 'hc', selector: EUR },
    { name: 'hc_start', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }, { name: 'hc_end', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }] }, { name: 'hc_ranges', selector: { text: {} } }] },
  { type: 'expandable', name: '', flatten: true, title: 'Prises et manettes (4 maximum)', icon: 'mdi:power-socket-eu', schema: [1, 2, 3, 4].map(plug) },
  { type: 'expandable', name: '', flatten: true, title: 'Affichage et options', icon: 'mdi:tune', schema: [
    { type: 'grid', name: '', schema: [{ name: 'pv_max', selector: { number: { min: 100, max: 40000, step: 100, mode: 'box', unit_of_measurement: 'W' } } }, { name: 'co2', selector: { number: { min: 0, max: 1, step: 0.001, mode: 'box', unit_of_measurement: 'kg/kWh' } } }] },
    { type: 'grid', name: '', schema: [{ name: 'fullscreen_button', selector: { boolean: {} } }, { name: 'invert_grid', selector: { boolean: {} } }, { name: 'invert_bat', selector: { boolean: {} } }] }] }
];
const clean = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) if (o[k] !== '' && o[k] != null && o[k] !== false) r[k] = o[k]; return Object.keys(r).length ? r : null; };
const ids = l => (l || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean);
const keep = (old, l) => { const o = (old || []).filter(e => e && typeof e === 'object'); return (l || []).filter(Boolean).map(id => o.find(e => e.entity === id) || id); };
function toForm(c) {
  const d = Object.assign({}, c); d.fullscreen_button = c.fullscreen_button !== false; d.brand = c.brand || 'zendure'; d.brand_text = c.brand_text || '';
  (c.batteries || []).slice(0, 4).forEach((b, i) => { d['bat' + (i + 1)] = Object.assign({}, b); }); delete d.batteries;
  (c.plugs || []).slice(0, 4).forEach((p, i) => { d['p' + (i + 1)] = Object.assign({}, p); }); delete d.plugs;
  const hp = c.heating || {}; d.heating = { hp_name: hp.name || '', hp_entity: (Array.isArray(hp.entity) ? hp.entity : hp.entity ? [hp.entity] : []), hp_power: hp.power || '', hp_temp: hp.temperature || '', hp_entities: ids(hp.entities) };
  const w = c.water_heater || {}; d.water_heater = { wh_name: w.name || '', wh_power: w.power || '', wh_temp: w.temperature || '', wh_entities: ids(w.entities) };
  const si = c.solar_info || {}; d.solar_info = { si_month: si.month || '', si_year: si.year || '', si_total: si.total || '', si_savings: si.savings || '', si_price: si.price, si_entities: ids(si.entities) };
  const gi = c.grid_info || {}; d.grid_info = { gi_day: gi.day || '', gi_hp: gi.hp || '', gi_hc: gi.hc || '', gi_cost: gi.cost || '', gi_export: gi.export || '', gi_period: gi.period || '', gi_entities: ids(gi.entities) };
  return d;
}
function fromForm(d, type, prev) {
  const c = { type }, bats = [], plugs = []; prev = prev || {};
  Object.keys(d).forEach(k => {
    if (k === 'type') return;
    if (/^bat[1-4]$/.test(k)) { const b = clean(d[k]); if (b) bats[+k.slice(3) - 1] = b; return; }
    if (/^p[1-4]$/.test(k)) { const b = clean(d[k]); if (b && b.entity) plugs[+k.slice(1) - 1] = b; return; }
    if (k === 'fullscreen_button') { if (d[k] === false) c[k] = false; return; }
    if (k === 'brand') { if (d[k] && d[k] !== 'zendure') c.brand = d[k]; return; }
    if (k === 'brand_text') { const v = (d[k] || '').trim(); if (v) c[k] = v; return; }
    if (k === 'entities' || k === 'solcast' || k === 'temperatures' || k === 'tariffs') { const v = clean(d[k]); if (v) c[k] = v; return; }
    if (k === 'heating') {
      const f = d[k] || {}, he = (Array.isArray(f.hp_entity) ? f.hp_entity : f.hp_entity ? [f.hp_entity] : []).filter(Boolean);
      const w = clean({ name: (f.hp_name || '').trim(), entity: he.length > 1 ? he : he[0], power: f.hp_power, temperature: f.hp_temp }) || {};
      const e = keep(prev.heating && prev.heating.entities, f.hp_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.heating = w; return;
    }
    if (k === 'water_heater') {
      const f = d[k] || {}, w = clean({ name: (f.wh_name || '').trim(), power: f.wh_power, temperature: f.wh_temp }) || {};
      const e = keep(prev.water_heater && prev.water_heater.entities, f.wh_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.water_heater = w; return;
    }
    if (k === 'solar_info') {
      const f = d[k] || {}, g = clean({ month: f.si_month, year: f.si_year, total: f.si_total, savings: f.si_savings, price: f.si_price }) || {};
      const e = keep(prev.solar_info && prev.solar_info.entities, f.si_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.solar_info = g; return;
    }
    if (k === 'grid_info') {
      const f = d[k] || {}, g = clean({ day: f.gi_day, hp: f.gi_hp, hc: f.gi_hc, cost: f.gi_cost, export: f.gi_export, period: f.gi_period }) || {};
      const e = keep(prev.grid_info && prev.grid_info.entities, f.gi_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.grid_info = g; return;
    }
    if (d[k] !== '' && d[k] != null && d[k] !== false) c[k] = d[k];
  });
  if (bats.some(Boolean)) c.batteries = bats.filter(Boolean);
  if (plugs.some(Boolean)) c.plugs = plugs.filter(Boolean);
  return c;
}
class TazzdelEcoCardEditor extends HTMLElement {
  setConfig(c) { this._cfg = c; this._render(); }
  set hass(h) { this._h = h; if (this._f) this._f.hass = h; else this._render(); }
  _render() {
    if (!this._h || !this._cfg) return;
    if (!this._f) {
      this._f = document.createElement('ha-form'); this._f.computeLabel = s => LBL[s.name] || s.title || s.name; this._f.computeHelper = s => HELP[s.name] || '';
      this._f.addEventListener('value-changed', e => { e.stopPropagation(); this._cfg = fromForm(e.detail.value, this._cfg.type, this._cfg); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._cfg }, bubbles: true, composed: true })); });
      const n = document.createElement('div'); n.style.cssText = 'padding:4px 0 12px;font-size:13px;color:var(--secondary-text-color)';
      n.textContent = 'Solaire, réseau, batteries Zendure ou Izypower, météo et Solcast sont détectés automatiquement. Choisissez la marque, puis ajoutez si besoin le chauffe-eau, le chauffage et vos prises.';
      this.append(n, this._f);
    }
    this._f.hass = this._h; this._f.schema = SCHEMA; this._f.data = toForm(this._cfg);
  }
}
customElements.define('tazzdel-biwaire-eco-card-editor', TazzdelEcoCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'tazzdel-biwaire-eco-card', name: 'Tazzdel-Biwaire Eco Card', description: 'Le tableau de bord Eco de tazzdel : réacteur, batteries (Zendure, Izypower, Isypower), voiture, météo, tuiles ECS et chauffage.', preview: false });
console.info('%c TAZZDEL-BIWAIRE-ECO-CARD %c ' + VERSION + ' ', 'background:#16a34a;color:#fff;font-weight:700', 'background:#1a2436;color:#fff');
