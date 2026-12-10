// ── vues Robots / Robots huile : la page des robots de tazzdel (iframe) prend les capteurs de la carte ──
// Les capteurs de la carte passent avant les réglages enregistrés dans la page des robots.
// Moins de 4 batteries : les cabines en trop gardent leur robot, sans étiquette ni jauge.
function __rbCard(h) {
  try {
    const RB = window.__TZ_CFG && window.__TZ_CFG.RB; if (!RB) return h;
    const j = JSON.stringify(RB).replace(/</g, '\\u003c');
    const rep = (a, b) => { if (h.indexOf(a) < 0) { console.warn('[eco-card] robots : retouche introuvable', a.slice(0, 40)); return; } h = h.replace(a, () => b); };
    rep('const DEF={units:[', 'const CARD=' + j + ';const DEF={units:[');
    rep("let C=LS('zrobCfg',DEF);", "let C=LS('zrobCfg',DEF);const cardApply=()=>{Object.assign(C,CARD);C.units=CARD.units.map(u=>Object.assign({},u))};cardApply();");
    rep("if(HUILE)O.veh='liq';else if(O.veh==='liq')O.veh='car';}catch(e){}", "if(HUILE)O.veh='liq';else if(O.veh==='liq')O.veh='car';}catch(e){}cardApply();");
    // batteries à deux capteurs (charge / décharge) et inversion par batterie
    rep('const l=rd(u.lvl),p=rd(u.pw);', 'const l=rd(u.lvl);let p=(u.pin||u.pout)?((rd(u.pout)||0)-(rd(u.pin)||0)):rd(u.pw);if(p!=null&&u.inv)p=-p;');
    rep('d.onclick=e=>{e.stopPropagation();detail(i)};box.appendChild(d)', "d.onclick=e=>{e.stopPropagation();detail(i)};if(C.units[i]&&C.units[i].none)d.style.display='none';box.appendChild(d)");
    rep('cap=C.units.map(x=>+x.kwh||1.92)', 'cap=C.units.map(x=>x.none?0:(+x.kwh||1.92))');
    rep("cx.fillText(Math.round(l||0)+'%',", "if(l!=null)cx.fillText(Math.round(l)+'%',");
    rep("Bonjour ! Je surveille tes quatre robots Zendure.", "Bonjour ! Je surveille tes batteries.");
    rep("Mode démo : ouvre-moi dans Home Assistant pour voir tes vrais robots.", "Mode démo : tes vrais capteurs s’afficheront dans Home Assistant.");
    // pas de capteur de verrou : pas de « verrouillée »
    rep("D.unlocked?'🔓 ouverte':'🔒 verrouillée');", "D.unlocked?'🔓 ouverte':(C.lock?'🔒 verrouillée':(D.evSoc!=null?'batterie':'')));");
    rep("D.unlocked?'déverrouillée !':'verrouillée'].filter(Boolean)", "D.unlocked?'déverrouillée !':(C.lock?'verrouillée':'')].filter(Boolean)");
  } catch (e) { console.warn('[eco-card] robots', e); }
  return h;
}
