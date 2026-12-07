/* ===== tuiles du bandeau : petite flèche ▾ pour les infos, tuile ECS et tuile Chauffage / PAC =====
   Un appui sur une tuile ouvre un panneau d'infos (au lieu d'ouvrir directement l'onglet).
   Les tuiles ECS et Chauffage apparaissent quand elles sont réglées dans l'éditeur ; le bandeau se resserre (7 ou 8 tuiles). */
(function () {
  var getB = function (k) { return function () { try { return (BRAND && BRAND[k] && BRAND[k]()) || null; } catch (e) { return null; } }; };
  var KPI = null, POP = null, PEND = {}, ZSEL = 0, sig = '';
  var IC_WH = '<svg viewBox="0 0 48 48" fill="none"><rect x="13" y="5" width="22" height="36" rx="9" fill="#13305e" stroke="#7fc4ff" stroke-width="2.4"/><path d="M18 15h12" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/><path class="fl" d="M24 37c-5 0-6-4-5-7 1 2 2 2 2 2-1-3 2-6 3-8 0 2 2 4 3 5 2 3 1 8-3 8z" fill="#ff9a3d"/><path d="M18 41v3M30 41v3" stroke="#7fc4ff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var IC_HP = '<svg viewBox="0 0 48 48" fill="none"><rect x="4" y="10" width="40" height="28" rx="5" fill="#13305e" stroke="#7fc4ff" stroke-width="2.4"/><circle cx="18" cy="24" r="8.5" stroke="#7fc4ff" stroke-width="2"/><g class="fan"><path d="M18 24v-7M18 24l6 4M18 24l-6 4" stroke="#9fd8ff" stroke-width="2.2" stroke-linecap="round"/></g><path class="fl" d="M35 32c-3 0-4-2-3-5 1 1 1 1 1 1 0-2 1-4 2-5 0 2 1 3 2 4 1 2 1 5-2 5z" fill="#ff9a3d"/><path d="M30 16h9" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/></svg>';
  var CSS = '#kpi.x7{grid-template-columns:repeat(7,1fr)!important}#kpi.x8{grid-template-columns:repeat(8,1fr)!important;gap:8px!important}'
    + '#kpi.x7 .kp svg{width:38px;height:38px}#kpi.x7 .kp{gap:8px;padding:8px 9px}#kpi.x8 .kp{gap:5px;padding:8px 7px}#kpi.x8 .kp svg{width:30px;height:30px}'
    + '#kpi.x7 .kp b{font-size:33px!important}#kpi.x8 .kp b{font-size:27px!important}#kpi.x7 .kp b i,#kpi.x8 .kp b i{font-size:15px}#kpi.x7 .kp small,#kpi.x8 .kp small{font-size:16px!important}#kpi.x7 .kp span,#kpi.x8 .kp span{font-size:14px!important}'
    + '.kp .more{position:absolute;right:8px;bottom:5px;font-size:15px;color:#7fc4ff;opacity:.85;text-decoration:none;pointer-events:none}'
    + '.kp.xt.off .fl{opacity:.2}.kp.xt.cool .fl{fill:#6fc8ff}.kp.xt.run .fan{transform-origin:18px 24px;animation:xtSpin 1.2s linear infinite}@keyframes xtSpin{to{transform:rotate(360deg)}}'
    + '#xtPop{position:absolute;top:128px;width:560px;box-sizing:border-box;padding:12px 16px 10px;z-index:60;color:#e8f4ff;font-family:inherit;'
    + 'background:linear-gradient(165deg,rgba(14,36,76,.97),rgba(6,16,36,.98));border:1.5px solid rgba(110,215,255,.8);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 18px rgba(50,170,255,.45)}'
    + '#xtPop .hd{display:flex;align-items:center;gap:10px;font-size:23px;font-weight:800;margin-bottom:6px}#xtPop .hd svg{width:36px;height:36px;flex:none}#xtPop .hd small{font-size:15px;font-weight:600;color:#9fd4ff}'
    + '#xtPop .x{margin-left:auto;font-size:28px;line-height:1;cursor:pointer;padding:2px 8px;color:#9fd4ff}'
    + '#xtPop .sum{display:flex;gap:10px;margin:4px 0 8px}#xtPop .sum div{flex:1;background:rgba(40,110,190,.2);border-radius:10px;padding:6px 10px;font-size:15px;color:#a9cdee;cursor:pointer}#xtPop .sum b{display:block;font-size:25px;color:#fff}'
    + '#xtPop .set{display:flex;align-items:center;justify-content:center;gap:18px;margin:6px 0 10px}#xtPop .set b{font-size:40px;min-width:150px;text-align:center}#xtPop .set small{display:block;font-size:13px;color:#9fd4ff;font-weight:600}'
    + '#xtPop .bt{font:800 18px inherit;font-family:inherit;color:#fff;background:#173a6b;border:1.5px solid rgba(127,227,255,.7);border-radius:12px;padding:8px 14px;cursor:pointer;user-select:none;display:inline-block}'
    + '#xtPop .bt.big{font-size:32px;width:62px;height:56px;padding:0;display:inline-flex;align-items:center;justify-content:center;line-height:1}#xtPop .bt.on{background:#e0761a;border-color:#ffc27a}#xtPop .bt.on.cool{background:#1f78c8;border-color:#9fd8ff}#xtPop .bt.on.offm{background:#5a6472;border-color:#c5ced8}'
    + '#xtPop .bt:active{filter:brightness(1.3)}#xtPop .bt.dim{opacity:.55}#xtPop .row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}#xtPop .lab{font-size:13px;color:#9fd4ff;margin:2px 0 4px;font-weight:700}'
    + '#xtPop .r{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:9px 4px;border-top:1px solid rgba(110,215,255,.18);font-size:18px}#xtPop .r[data-id]{cursor:pointer}'
    + '#xtPop .r[data-id]:active{background:rgba(110,215,255,.12)}#xtPop .r span{color:#cfe6ff}#xtPop .r b{color:#fff;text-align:right;white-space:nowrap}'
    + '#xtPop .r.cur{background:rgba(110,215,255,.1);border-radius:8px}#xtPop .r i{font-style:normal;font-size:12px;font-weight:800;color:#0b1d3a;background:#7fe3ff;border-radius:6px;padding:1px 6px;margin-left:8px}#xtPop .r em{font-style:normal;color:#9fd4ff;font-weight:600;margin-left:10px}'
    + '#xtPop .no{font-size:14px;color:#9fc0de;padding:8px 4px;border-top:1px solid rgba(110,215,255,.18)}#xtPop .go{margin-top:8px;text-align:right}';
  var MODES = { off: 'Arrêt', heat: 'Chauffage', cool: 'Clim', heat_cool: 'Auto ±', auto: 'Auto', dry: 'Déshum.', fan_only: 'Ventilation' };
  var PRESETS = { none: 'Aucun', eco: 'Éco', comfort: 'Confort', away: 'Absent', boost: 'Boost', sleep: 'Nuit', home: 'Maison', activity: 'Activité', 'frost_protection': 'Hors-gel' };
  var ACTIONS = { heating: 'chauffe', cooling: 'refroidit', idle: 'en attente', off: 'éteint', drying: 'déshumidifie', fan: 'ventile', preheating: 'préchauffe', defrosting: 'dégivre' };
  var es = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function hs() { var h = getHass(); return h && h.states ? h.states : {}; }
  function st(id) { return id ? hs()[id] : null; }
  function num(s) { if (!s) return null; var v = parseFloat(s.state); return isNaN(v) ? null : v; }
  function watts(id) { var s = st(id), v = num(s); if (v == null) return null; return /^kw$/i.test((s.attributes || {}).unit_of_measurement || '') ? v * 1000 : v; }
  function temp(id) { var s = st(id); if (!s) return null; if (/^(water_heater|climate)\./.test(id)) { var t = (s.attributes || {}).current_temperature; return t == null || isNaN(+t) ? null : +t; } return num(s); }
  function fw(w) { w = Math.round(w); return Math.abs(w) >= 1000 ? (Math.round(w / 100) / 10).toString().replace('.', ',') + ' kW' : w + ' W'; }
  function fT(t, d) { var k = d == null ? 10 : Math.pow(10, d); return (Math.round(t * k) / k).toString().replace('.', ',') + ' °C'; }
  function sp(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function fK(v) { if (v == null || !isFinite(v)) return '—'; return (Math.abs(v) >= 100 ? sp(String(Math.round(v))) : (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')) + ' kWh'; }
  function fE(v) { if (v == null || !isFinite(v)) return '—'; var p = v.toFixed(2).split('.'); return sp(p[0]) + ',' + p[1] + ' €'; }
  function kwh(id) { var s = st(id), v = num(s); if (v == null) return null; var u = ((s.attributes || {}).unit_of_measurement || '').toLowerCase(); if (u === 'w' || u === 'kw') return null; return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; }
  function isW(id) { var s = st(id); return !!s && /^k?w$/i.test((s.attributes || {}).unit_of_measurement || ''); }
  function pr(v) { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(v) ? null : v; }
  function ago(ms) { var m = Math.round(ms / 60000); if (m < 60) return 'il y a ' + Math.max(1, m) + ' min'; var h = Math.round(m / 60); if (h < 48) return 'il y a ' + h + ' h'; return 'il y a ' + Math.round(h / 24) + ' j'; }
  function fmt(id) {
    var s = st(id); if (!s) return 'introuvable'; if (s.state === 'unavailable') return 'indisponible'; if (s.state === 'unknown') return 'inconnu';
    var a = s.attributes || {};
    if (a.device_class === 'timestamp' || /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s.state)) { var d = new Date(s.state); if (!isNaN(d)) return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + ago(Date.now() - d); }
    var h = getHass(); try { if (h && h.formatEntityState) return h.formatEntityState(s); } catch (e) { }
    if (s.state === 'on') return 'activé'; if (s.state === 'off') return 'désactivé'; return s.state + (a.unit_of_measurement ? ' ' + a.unit_of_measurement : '');
  }
  function list(c) { return ((c && c.entities) || []).map(function (e) { return typeof e === 'string' ? { entity: e } : e; }).filter(function (e) { return e && e.entity; }); }
  function label(e) { var s = st(e.entity); return e.name || (s && (s.attributes || {}).friendly_name) || e.entity; }
  function moreInfo(id, el) { try { el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); } catch (e) { } }
  function zones(c) { var e = c && c.entity; return (Array.isArray(e) ? e : e ? [e] : []).filter(Boolean); }
  function zone(c) { var Z = zones(c); if (ZSEL >= Z.length) ZSEL = 0; return Z[ZSEL] || null; }
  function zname(id) { var s = st(id); return (s && (s.attributes || {}).friendly_name) || id; }
  function call(dom, svc, data) { var h = getHass(); try { if (h && h.callService) return h.callService(dom, svc, data); } catch (e) { } }
  function txt(id) { var e = document.getElementById(id); return e ? e.textContent.trim() : ''; }
  function row(lbl, val, id, extra) { return '<div class="r"' + (id ? ' data-id="' + es(id) + '"' : '') + '><span>' + lbl + '</span><b>' + val + (extra ? '<em>' + extra + '</em>' : '') + '</b></div>'; }
  function go(tab, lbl) { return '<div class="go"><span class="bt" data-act="tab:' + tab + '">' + lbl + ' ›</span></div>'; }
  function dv() { try { return derive(); } catch (e) { return {}; } }

  /* ---------- panneaux des tuiles d'origine ---------- */
  var INFO = {
    kSol: { def: 'Production solaire', cfg: getB('siGet'), pop: function (c) {
      var mo = c.month ? kwh(c.month) : null, yr = c.year ? kwh(c.year) : null, tot = c.total ? kwh(c.total) : null, pz = pr(c.price), sav = c.savings ? num(st(c.savings)) : null, h = '';
      h += '<div class="sum"><div' + (c.pv ? ' data-id="' + es(c.pv) + '"' : '') + '>En ce moment<b>' + fw(D.pv || 0) + '</b></div><div>Produit aujourd\'hui<b>' + fK(D.prod) + '</b></div>';
      if (c.savings) h += '<div data-id="' + es(c.savings) + '">Économies<b>' + fE(sav) + '</b></div>'; else if (pz != null && yr != null) h += '<div>Économies année<b>' + fE(yr * pz) + '</b></div>';
      h += '</div>';
      h += row('Part du maximum', Math.round(clamp((D.pv || 0) / PV_MAX, 0, 1) * 100) + ' %', null, 'maxi ' + fw(PV_MAX));
      if (D.today != null) h += row('Prévision aujourd\'hui', fK(D.today), SOL.today); if (D.tomorrow != null) h += row('Prévision demain', fK(D.tomorrow), SOL.tomorrow);
      if (c.month) h += row('Ce mois', fK(mo), c.month, pz != null && mo != null ? fE(mo * pz) : '');
      if (c.year) h += row('Cette année', fK(yr), c.year, pz != null && yr != null ? fE(yr * pz) : '');
      if (c.total) h += row('Depuis l\'installation', tot != null && tot >= 10000 ? (Math.round(tot / 100) / 10).toFixed(1).replace('.', ',') + ' MWh' : fK(tot), c.total, pz != null && tot != null ? fE(tot * pz) : '');
      if (!c.month && !c.year && !c.total) h += '<div class="no">Production du mois, de l\'année et économies : éditeur, rubrique « Tuile Solaire ».</div>';
      return h + go('his', 'Historique');
    } },
    kHou: { def: 'Maison', pop: function () {
      var r = dv(), h = '<div class="sum"><div>En ce moment<b>' + fw(r.total || 0) + '</b></div><div>Consommé aujourd\'hui<b>' + es(txt('eC2') || '—') + '</b></div></div>';
      h += row('Depuis le solaire', es(txt('hS') || '—')) + row('Depuis les batteries', es(txt('hB') || '—')) + row('Depuis le réseau', es(txt('hG') || '—'));
      if (D.ecs > 20) h += row('dont chauffe-eau', fw(D.ecs), E.ecs); if (D.ev > 20) h += row('dont voiture', fw(D.ev), E.ev);
      h += row('Autonomie en ce moment', Math.round((r.auto != null ? r.auto : 1) * 100) + ' %');
      return h + go('his', 'Historique');
    } },
    kBat: { def: 'Batteries', pop: function () {
      var r = dv(), avg = null; try { avg = avgSoc(); } catch (e) { }
      var h = '<div class="sum"><div>Niveau moyen<b>' + (avg == null ? '—' : Math.round(avg) + ' %') + '</b></div><div>▼ Charge<b style="color:#4ade80">' + fw(r.chg || 0) + '</b></div><div>▲ Décharge<b style="color:#fb923c">' + fw(r.dis || 0) + '</b></div></div>';
      UN.forEach(function (u, i) {
        if (u.none) return; var l = D.lvl[i], p = D.p[i] || 0, t = D.tmp[i];
        h += row(es(u.name), (l == null ? '—' : Math.round(l) + ' %'), u.lvl, (Math.abs(p) <= 10 ? 'repos' : (p > 0 ? '▼ ' : '▲ ') + fw(Math.abs(p))) + (t != null ? ' · ' + fT(t, 0) : ''));
      });
      return h + go('sto', 'Stockage');
    } },
    kTmp: { def: 'Températures', pop: function () {
      var h = '<div class="sum"><div' + (T_EXT && S[T_EXT] ? ' data-id="' + es(T_EXT) + '"' : '') + '>Extérieur<b>' + (D.temp == null ? '—' : fT(+D.temp)) + '</b></div><div' + (WEATHER ? ' data-id="' + es(WEATHER) + '"' : '') + '>Météo<b style="font-size:21px">' + es(txt('wxL') || '—') + '</b></div></div>';
      var t = D.t || {};
      if (t.maison != null) h += row('Maison', fT(t.maison), T_MAISON); if (t.salon != null) h += row('Salon', fT(t.salon), T_SALON);
      if (t.chambre != null) h += row('Chambre', fT(t.chambre), T_CHAMBRE); if (t.ecs != null) h += row('Ballon d\'eau chaude', fT(t.ecs), T_ECS);
      if (D.today != null) h += row('☀ Prévision aujourd\'hui', fK(D.today)); if (D.tomorrow != null) h += row('☀ Prévision demain', fK(D.tomorrow));
      if (t.maison == null && t.salon == null && t.chambre == null) h += '<div class="no">Températures de la maison, du salon, de la chambre : éditeur, rubrique « Températures ».</div>';
      return h;
    } },
    kGrd: { def: 'Réseau', cfg: getB('giGet'), pop: function (c) {
      var hc = false; try { hc = isHC(new Date().getHours()); } catch (e) { }
      var imp = D.grid > 20, exp = D.grid < -20, h = '<div class="sum"><div' + (E.grid ? ' data-id="' + es(E.grid) + '"' : '') + '>En ce moment<b>' + fw(Math.abs(D.grid || 0)) + '</b></div><div>Acheté aujourd\'hui<b>' + fK(D.imp) + '</b></div><div>Coût du jour<b>' + fE(c.cost ? num(st(c.cost)) : D.cost) + '</b></div></div>';
      h += row('Sens', imp ? 'Achat' : exp ? 'Vente' : 'Équilibré');
      h += '<div class="r cur"><span>' + (hc ? 'Heures creuses' : 'Heures pleines') + '<i>EN COURS</i></span><b>' + (hc ? TARIF_HC : TARIF_HP).toFixed(4).replace('.', ',') + ' €/kWh' + '</b></div>';
      h += row('Revendu aujourd\'hui', fK(c.export ? kwh(c.export) : D.exp), c.export);
      if (c.hp) h += row('Heures pleines (jour)', fK(kwh(c.hp)), c.hp, fE((kwh(c.hp) || 0) * TARIF_HP));
      if (c.hc) h += row('Heures creuses (jour)', fK(kwh(c.hc)), c.hc, fE((kwh(c.hc) || 0) * TARIF_HC));
      if (c.day) h += row('Consommation du jour (compteur)', isW(c.day) ? '<span style="color:#ffb36b">capteur en W, il faut un kWh</span>' : fK(kwh(c.day)), c.day);
      if (c.period) h += row('Période (compteur)', es(fmt(c.period)), c.period);
      return h + go('his', 'Historique');
    } },
    kEv: { def: 'Voiture', pop: function () {
      var h = '<div class="sum"><div' + (E.evSoc ? ' data-id="' + es(E.evSoc) + '"' : '') + '>Batterie<b>' + (D.evSoc == null ? '—' : Math.round(D.evSoc) + ' %') + '</b></div><div' + (E.evRange ? ' data-id="' + es(E.evRange) + '"' : '') + '>Autonomie<b>' + (D.evRange == null ? '—' : Math.round(D.evRange) + ' km') + '</b></div><div' + (E.ev ? ' data-id="' + es(E.ev) + '"' : '') + '>Recharge<b>' + (D.ev > 50 ? fw(D.ev) : 'non') + '</b></div></div>';
      var lk = E.evLock; if (lk && S[lk]) h += row('Verrou', es(fmt(lk)), lk);
      if (!E.evSoc && !E.ev) h += '<div class="no">Capteurs de la voiture : éditeur, rubrique « Capteurs ».</div>';
      return h;
    } }
  };

  /* ---------- tuiles en plus : ECS et chauffage ---------- */
  var KINDS = [
    { k: 'wh', id: 'kWhx', cfg: getB('whGet'), icon: IC_WH, def: 'ECS', on: function (c) { return !!(c && (c.power || c.temperature)); },
      show: function (c) {
        var p = watts(c.power), t = temp(c.temperature), heat = p != null && p > 20, r = { cls: '' };
        if (c.power) { r.vv = p == null ? '—' : fw(p); r.col = heat ? '#ff9a3d' : '#fff'; r.sb = (t != null ? fT(t) : '') + (heat ? (t != null ? ' · ' : '') + 'chauffe' : ''); r.cls = heat ? '' : 'off'; }
        else { r.vv = t == null ? '—' : fT(t); r.col = '#ff9a3d'; r.sb = st(c.temperature) && /^water_heater\./.test(c.temperature) ? fmt(c.temperature) : ''; }
        return r;
      },
      pop: function (c) {
        var p = watts(c.power), t = temp(c.temperature), h = '<div class="sum">';
        if (c.power) h += '<div data-id="' + es(c.power) + '">Puissance<b>' + (p == null ? '—' : fw(p)) + '</b></div>';
        if (c.temperature) h += '<div data-id="' + es(c.temperature) + '">Température<b>' + (t == null ? '—' : fT(t)) + '</b></div>';
        return h + '</div>';
      }, hint: 'Chauffe-eau → Autres entités : petite chauffe, grande chauffe, dernière désinfection…' },
    { k: 'hp', id: 'kHpx', cfg: getB('hpGet'), icon: IC_HP, def: 'Chauffage', on: function (c) { return !!(c && (c.entity || c.power || c.temperature)); },
      show: function (c) {
        var Z = zones(c);
        if (Z.length > 1) {
          var ts = [], heat = 0, cool = 0, on = 0;
          Z.forEach(function (id) { var e = st(id), a = (e && e.attributes) || {}; if (!e) return; var t = /^climate\./.test(id) ? temp(id) : null; if (t != null) ts.push(t); if (e.state !== 'off') on++; if (a.hvac_action === 'heating' || a.hvac_action === 'preheating' || (!/^climate\./.test(id) && e.state === 'on')) heat++; if (a.hvac_action === 'cooling') cool++; });
          var tt = c.temperature ? temp(c.temperature) : ts.length ? ts.reduce(function (x, y) { return x + y; }, 0) / ts.length : null, pw = watts(c.power);
          return { vv: tt != null ? fT(tt) : pw != null ? fw(pw) : Z.length + ' zones', col: !on ? '#9aa8b6' : cool ? '#6fc8ff' : heat ? '#ff9a3d' : '#fff',
            sb: !on ? 'Tout éteint' : Z.length + ' zones' + (heat ? ' · ' + heat + ' chauffe' + (heat > 1 ? 'nt' : '') : cool ? ' · ' + cool + ' refroidi' + (cool > 1 ? 'ssent' : 't') : ' · en attente'),
            cls: !on ? 'off' : cool ? 'cool run' : heat ? 'run' : '' };
        }
        c = Object.assign({}, c, { entity: Z[0] || null }); var e = st(c.entity), a = (e && e.attributes) || {}, clim = /^climate\./.test(c.entity || ''), r = { cls: '' };
        var t = c.temperature ? temp(c.temperature) : clim ? temp(c.entity) : null, p = watts(c.power);
        var off = e ? e.state === 'off' : (p != null && p < 20);
        var ac = a.hvac_action || (e && !clim && e.state === 'on' ? 'heating' : ''), tg = PEND[c.entity] != null ? PEND[c.entity] : a.temperature;
        r.vv = t != null ? fT(t) : p != null ? fw(p) : (e ? fmt(c.entity) : '—');
        r.col = off ? '#9aa8b6' : ac === 'cooling' ? '#6fc8ff' : ac === 'heating' || ac === 'preheating' ? '#ff9a3d' : '#fff';
        var bits = []; if (off) bits.push('Éteint'); else { if (tg != null) bits.push('→ ' + fT(+tg)); if (ac && ACTIONS[ac]) bits.push(ACTIONS[ac]); }
        r.sb = bits.join(' · '); r.cls = off ? 'off' : (ac === 'cooling' ? 'cool run' : ac === 'heating' || ac === 'preheating' || ac === 'fan' ? 'run' : '');
        return r;
      },
      pop: function (c) {
        var Z = zones(c), multi = Z.length > 1, h = '';
        if (multi) {
          h += '<div class="lab">Zones</div><div class="row">';
          Z.forEach(function (id, i) { var e = st(id), a = (e && e.attributes) || {}, t = /^climate\./.test(id) ? temp(id) : null, ht = a.hvac_action === 'heating' || a.hvac_action === 'preheating';
            h += '<span class="bt' + (i === ZSEL ? ' on' : '') + (e && e.state === 'off' && i !== ZSEL ? ' dim' : '') + '" data-act="zone:' + i + '">' + es(zname(id)) + (t != null ? ' · ' + fT(t) : '') + (ht ? ' 🔥' : a.hvac_action === 'cooling' ? ' ❄' : '') + '</span>'; });
          h += '</div>'; c = Object.assign({}, c, { entity: zone(c), temperature: null });
        } else c = Object.assign({}, c, { entity: Z[0] || null });
        var e = st(c.entity), a = (e && e.attributes) || {}, clim = /^climate\./.test(c.entity || '');
        var t = c.temperature ? temp(c.temperature) : clim ? temp(c.entity) : null, p = multi ? null : watts(c.power);
        if (t != null || p != null) { h += '<div class="sum">'; if (t != null) h += '<div data-id="' + es(c.temperature || c.entity) + '">Température<b>' + fT(t) + '</b></div>'; if (p != null) h += '<div data-id="' + es(c.power) + '">Puissance<b>' + fw(p) + '</b></div>'; h += '</div>'; }
        if (e && clim) {
          var tg = PEND[c.entity] != null ? PEND[c.entity] : a.temperature;
          if (tg != null) h += '<div class="set"><span class="bt big" data-act="dn">−</span><b><small>Consigne</small>' + fT(+tg) + '</b><span class="bt big" data-act="up">+</span></div>';
          var md = a.hvac_modes || []; if (md.length) { h += '<div class="lab">Mode</div><div class="row">'; md.forEach(function (m) { h += '<span class="bt' + (e.state === m ? ' on' + (m === 'cool' ? ' cool' : m === 'off' ? ' offm' : '') : '') + '" data-act="mode:' + es(m) + '">' + es(MODES[m] || m) + '</span>'; }); h += '</div>'; }
          var pm = a.preset_modes || []; if (pm.length) { h += '<div class="lab">Préréglage</div><div class="row">'; pm.forEach(function (m) { h += '<span class="bt' + (a.preset_mode === m ? ' on' : '') + '" data-act="preset:' + es(m) + '">' + es(PRESETS[m] || m) + '</span>'; }); h += '</div>'; }
          var fm = a.fan_modes || []; if (fm.length) { h += '<div class="lab">Ventilation</div><div class="row">'; fm.forEach(function (m) { h += '<span class="bt' + (a.fan_mode === m ? ' on' : '') + '" data-act="fan:' + es(m) + '">' + es(m) + '</span>'; }); h += '</div>'; }
        } else if (e) h += '<div class="row"><span class="bt' + (e.state === 'on' ? ' on' : '') + '" data-act="sw:on">Allumer</span><span class="bt' + (e.state === 'off' ? ' on offm' : '') + '" data-act="sw:off">Éteindre</span></div>';
        else if (c.entity) h += '<div class="no">Entité introuvable : ' + es(c.entity) + '</div>';
        return h;
      }, hint: 'Chauffage → Autres entités : température extérieure de la PAC, consommation du jour, COP…' }
  ];

  function act(K, c, a) {
    if (a.indexOf('tab:') === 0) { setOpen(null); try { setTab(a.slice(4)); } catch (e) { } return; }
    if (a.indexOf('zone:') === 0) { ZSEL = +a.slice(5) || 0; POP.__h = ''; drawPop(); return; }
    var id = K.k === 'hp' ? zone(c) : c && c.entity; if (!id) return;
    if (a === 'up' || a === 'dn') {
      var s = st(id), at = (s && s.attributes) || {}, step = +at.target_temp_step || .5, cur = PEND[id] != null ? PEND[id] : +at.temperature; if (!isFinite(cur)) return;
      var v = Math.round((cur + (a === 'up' ? step : -step)) * 10) / 10; if (at.min_temp != null) v = Math.max(+at.min_temp, v); if (at.max_temp != null) v = Math.min(+at.max_temp, v);
      PEND[id] = v; clearTimeout(PEND['_' + id]);
      PEND['_' + id] = setTimeout(function () { call('climate', 'set_temperature', { entity_id: id, temperature: v }); setTimeout(function () { delete PEND[id]; }, 4000); }, 700);
    } else if (a.indexOf('mode:') === 0) call('climate', 'set_hvac_mode', { entity_id: id, hvac_mode: a.slice(5) });
    else if (a.indexOf('preset:') === 0) call('climate', 'set_preset_mode', { entity_id: id, preset_mode: a.slice(7) });
    else if (a.indexOf('fan:') === 0) call('climate', 'set_fan_mode', { entity_id: id, fan_mode: a.slice(4) });
    else if (a === 'sw:on' || a === 'sw:off') call('homeassistant', a === 'sw:on' ? 'turn_on' : 'turn_off', { entity_id: id });
    POP.__h = ''; drawPop();
  }
  function setOpen(K) { if (!POP) return; POP.__k = K; POP.style.display = K ? '' : 'none'; POP.__h = ''; if (K) drawPop(); }
  function drawPop() {
    var K = POP && POP.__k; if (!K || POP.style.display === 'none') return; var c = K.cfg ? (K.cfg() || {}) : {};
    var zid = K.k === 'hp' ? zone(c) : null, e = zid && st(zid), sub = e && /^climate\./.test(zid) && e.attributes.hvac_action ? ' <small>' + es(ACTIONS[e.attributes.hvac_action] || e.attributes.hvac_action) + '</small>' : '';
    var ic = K.icon || (K.el && K.el.querySelector('svg') ? K.el.querySelector('svg').outerHTML : '');
    var h = '<div class="hd">' + ic + es(c.name || K.def) + (K.k === 'hp' && zones(c).length > 1 ? ' <small>· ' + es(zname(zid)) + '</small>' : '') + sub + '<span class="x" data-x="1">×</span></div>';
    try { h += K.pop(c); } catch (x) { h += '<div class="no">—</div>'; }
    var L = list(c); L.forEach(function (x) { h += row(es(label(x)), es(fmt(x.entity)), x.entity); });
    if (!L.length && K.hint) h += '<div class="no">Ajoutez d\'autres entités dans l\'éditeur (' + K.hint + ')</div>';
    if (POP.__h !== h) { POP.innerHTML = h; POP.__h = h; }
    if (K.el) { var kr = KPI.getBoundingClientRect(), tr = K.el.getBoundingClientRect(), s = kr.width / (KPI.offsetWidth || 1) || 1, x = KPI.offsetLeft + (tr.right - kr.left) / s - 560; POP.style.left = Math.max(12, Math.min(1920 - 572, x)) + 'px'; }
  }
  function layout(shown) {
    var n = shown.length; KPI.classList.toggle('x7', n === 1); KPI.classList.toggle('x8', n >= 2);
    KINDS.forEach(function (K) { if (K.el) K.el.style.display = shown.indexOf(K) > -1 ? '' : 'none'; });
  }
  function tick() {
    var kpi = document.getElementById('kpi'); if (!kpi) return;
    if (kpi !== KPI || !POP || !POP.parentNode) {
      KPI = kpi; sig = '';
      var sc = document.createElement('style'); sc.textContent = CSS; kpi.parentNode.insertBefore(sc, kpi);
      KINDS.forEach(function (K) {
        var el = document.createElement('button'); el.className = 'kp xt'; el.id = K.id; el.style.display = 'none';
        el.innerHTML = K.icon + '<div><small></small><b></b><span></span></div>'; kpi.appendChild(el); K.el = el; INFO[K.id] = K;
      });
      Array.prototype.forEach.call(kpi.querySelectorAll('.kp'), function (t) { if (!t.querySelector('.more')) { var m = document.createElement('u'); m.className = 'more'; m.textContent = '▾'; t.appendChild(m); } t.style.cursor = 'pointer'; });
      Object.keys(INFO).forEach(function (id) { var el = document.getElementById(id); if (el && !INFO[id].el) INFO[id].el = el; if (!INFO[id].k) INFO[id].k = id; });
      // un appui sur une tuile ouvre son panneau (capture : passe avant l'action d'origine de la tuile)
      kpi.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('.kp') : null; if (!t || !INFO[t.id]) return;
        e.stopPropagation(); e.preventDefault(); var K = INFO[t.id]; setOpen(POP.__k === K && POP.style.display !== 'none' ? null : K);
      }, true);
      POP = document.createElement('div'); POP.id = 'xtPop'; POP.style.display = 'none'; kpi.parentNode.appendChild(POP);
      POP.addEventListener('click', function (e) {
        e.stopPropagation(); var el = e.target, K = POP.__k, c = K && K.cfg ? (K.cfg() || {}) : {};
        while (el && el !== POP) {
          if (el.getAttribute) {
            if (el.getAttribute('data-x')) { setOpen(null); return; }
            if (el.getAttribute('data-act')) { act(K, c, el.getAttribute('data-act')); return; }
            if (el.getAttribute('data-id')) { moreInfo(el.getAttribute('data-id'), el); return; }
          }
          el = el.parentNode;
        }
      });
    }
    var shown = KINDS.filter(function (K) { return K.on(K.cfg()); }), s = shown.map(function (K) { return K.k; }).join(',');
    if (s !== sig) { layout(shown); sig = s; if (POP.__k && POP.__k.on && shown.indexOf(POP.__k) < 0) setOpen(null); }
    shown.forEach(function (K) {
      var c = K.cfg(), r = K.show(c), el = K.el, nm = c.name || K.def, n = el.querySelector('small'), v = el.querySelector('b'), b = el.querySelector('div span');
      if (n.textContent !== nm) n.textContent = nm; if (v.textContent !== r.vv) v.textContent = r.vv; v.style.color = r.col || '#fff';
      if (b.textContent !== (r.sb || ' ')) b.textContent = r.sb || ' ';
      var cl = 'kp xt' + (r.cls ? ' ' + r.cls : ''); if (el.className !== cl) el.className = cl;
    });
    drawPop();
  }
  setInterval(function () { try { tick(); } catch (e) { console.error('[eco tuiles]', e); } }, 1000);
  setTimeout(function () { try { tick(); } catch (e) { } }, 50);
})();
