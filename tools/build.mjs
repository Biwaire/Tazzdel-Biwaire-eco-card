// Construit dist/tazzdel-biwaire-eco-card.js à partir de la page Eco de tazzdel (src/tazzdel/*) et des modules de la carte (src/*.js).
// Usage : node tools/build.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = p => fs.readFileSync(new URL(p, root), 'utf8');
const pkg = JSON.parse(rd('package.json'));
let js = rd('src/tazzdel/eco.js'), css = rd('src/tazzdel/eco.css'), body = rd('src/tazzdel/body.html');
const fails = [];
const patch = (a, b, label, optional) => { const n = js.split(a).length - 1; if (n === 1) js = js.replace(a, () => b); else if (!(optional && n === 0)) fails.push(label + ' : ' + n + ' occurrence(s)'); else console.warn('  (retouche sans objet dans cette version : ' + label + ')'); };
const patchAll = (a, b, label) => { const n = js.split(a).length - 1; if (!n) fails.push(label + ' : 0 occurrence'); js = js.split(a).join(b); };

// ── réglages : ceux de l'éditeur de la carte (window.__TZ_CFG), sinon les valeurs de tazzdel
patch("const PCFG=(()=>{try{return window.parent!==window&&window.parent.__NAUT_CFG||null}catch(e){return null}})();", "const PCFG=window.__TZ_CFG||null;", 'réglages de la carte');
// températures : le capteur « maison » par défaut change selon les versions de tazzdel → on remplace la ligne quelle qu'elle soit
{ const re = /const T_ECS='sensor\.ecs_temp',T_MAISON=PC\('HOUSE_TEMP','([^']+)'\),T_SALON='sensor\.salon_t',T_CHAMBRE='sensor\.chambre_t',T_EXT='sensor\.ext_t';/;
  const m = js.match(re); if (!m) fails.push('températures : introuvable');
  else js = js.replace(re, () => "const T_ECS=PC('T_ECS','sensor.ecs_temp'),T_MAISON=PC('HOUSE_TEMP','" + m[1] + "'),T_SALON=PC('T_SALON','sensor.salon_t'),T_CHAMBRE=PC('T_CHAMBRE','sensor.chambre_t'),T_EXT=PC('T_EXT','sensor.ext_t');"); }
patch("const LEVIERS=[", "const LEVIERS=PC('LEVIERS',null)||[", 'manettes');
patch("const PLUGS=[", "const PLUGS=PC('PLUGS',null)||[", 'prises');
// seuils de surconsommation : ceux de la carte
patch("const SEUIL_RESEAU=()=>{try{const f=window.parent.__getThr;", "const SEUIL_RESEAU=()=>{try{const f=window.__getThr;", 'seuil réseau');
patch("const SEUIL_MAISON=()=>{try{const f=window.parent.__getThrH;", "const SEUIL_MAISON=()=>{try{const f=window.__getThrH;", 'seuil maison');
// Home Assistant : celui de la carte
patch("function getHass(){for(const w of [window.parent,window.top,window]){try{const e=w.document.querySelector('home-assistant');if(e&&e.hass&&e.hass.states)return e.hass}catch(_){}}return null}", "function getHass(){return window.getHass()}", 'Home Assistant');
patch("setInterval(()=>{HASS=getHass()||HASS},5000);", "setInterval(()=>{HASS=getHass()||HASS},1000);", 'hass à jour');
// mise à l'échelle : faite par la carte (la scène garde 1920 × 1080)
patch("function fit(){SC=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*SC)/2}px,${(innerHeight-1080*SC)/2}px) scale(${SC})`;sizeFx()}", "function fit(){SC=window.__tzScale?window.__tzScale():1;sizeFx()}", 'échelle');
// batteries : la carte fournit la puissance (charge / décharge, deux capteurs, inversion…)
patch("UN.forEach((u,i)=>{const l=rd(u.lvl),p=rd(u.pw)", "UN.forEach((u,i)=>{const l=rd(u.lvl),p=u.pf?u.pf():rd(u.pw)", 'puissance batteries');
// moins de 4 batteries : les cuves en trop restent « endormies » (vides, sans étiquette) et ne comptent pas comme absentes
patch("function sleepTick(){UN.forEach((u,i)=>{", "function sleepTick(){UN.forEach((u,i)=>{if(u.none){SLEEP[i]=true;IDLE[i]=99;return}", 'cuves en trop');
patch("if(l==null)miss.push(u.name+' niveau ('+u.lvl+')');if(p==null)miss.push(u.name+' puissance ('+u.pw+')')", "if(!u.none){if(l==null)miss.push(u.name+' niveau ('+u.lvl+')');if(p==null)miss.push(u.name+' puissance ('+u.pw+')')}", 'capteurs absents');
patch("UN.forEach((u,i)=>{D.off[i]=!!worst([u.lvl,u.pw])});const n=D.off.filter(x=>x).length;STALE.kBat=n?(n===UN.length?", "UN.forEach((u,i)=>{D.off[i]=!u.none&&!!worst([u.lvl,u.pw])});const n=D.off.filter(x=>x).length;STALE.kBat=n?(n===UN.filter(u=>!u.none).length?", 'batteries hors ligne');
patch("if(e>.55){const a=Math.min(1,(e-.55)/.35);cx.fillStyle='rgba(10,14,22,.9)'", "if(e>.55&&!UN[i].none){const a=Math.min(1,(e-.55)/.35);cx.fillStyle='rgba(10,14,22,.9)'", 'baie vide sans « VEILLE »');
patch("const ns=SLEEP.slice(0,UN.length).filter(x=>x).length;", "const ns=SLEEP.slice(0,UN.length).filter((x,i)=>x&&!UN[i].none).length;", 'compte des batteries en veille');
patch("const all=ns===UN.length;", "const all=ns===UN.filter(u=>!u.none).length;", 'toutes en veille');
patch("$('#rings').innerHTML=UN.map((u,i)=>`<div class=\"rg\">", "$('#rings').innerHTML=UN.map((u,i)=>`<div class=\"rg\"${u.none?' style=\"display:none\"':''}>", 'anneaux du stockage');
patch("$('#bDots').innerHTML=UN.map((_,i)=>`<i class=\"${i?'':'on'}\"></i>`).join('');", "$('#bDots').innerHTML=UN.map((u,i)=>`<i class=\"${i?'':'on'}\"${u.none?' style=\"display:none\"':''}></i>`).join('');", 'points des batteries');
patch("const old=bIdx;bIdx=(n+sl.length)%sl.length;", "const old=bIdx,NB=UN.filter(u=>!u.none).length||1;bIdx=((n%NB)+NB)%NB;", 'défilement des batteries');
// plusieurs plages d'heures creuses (réglage HC_RANGES = [[début, fin], …] en heures décimales)
// plusieurs plages d'heures creuses (réglage HC_RANGES = [[début, fin], …] en heures décimales)
// anciennes pages : isHC fixe → on le remplace ; pages récentes (tarifs réglables dans le menu) : les plages de la carte deviennent les plages par défaut
if (js.includes("const isHC=h=>HC_DEBUT>HC_FIN?(h>=HC_DEBUT||h<HC_FIN):(h>=HC_DEBUT&&h<HC_FIN);"))
  patch("const isHC=h=>HC_DEBUT>HC_FIN?(h>=HC_DEBUT||h<HC_FIN):(h>=HC_DEBUT&&h<HC_FIN);", "const HC_R=PC('HC_RANGES',null);const isHC=h=>{const n=new Date(),x=(h===n.getHours()?h+n.getMinutes()/60:h);if(HC_R&&HC_R.length)return HC_R.some(([a,b])=>a>b?(x>=a||x<b):(x>=a&&x<b));return HC_DEBUT>HC_FIN?(x>=HC_DEBUT||x<HC_FIN):(x>=HC_DEBUT&&x<HC_FIN)};", 'plages heures creuses');
else patch("plages:String(HC_DEBUT).padStart(2,'0')+':00-'+String(HC_FIN).padStart(2,'0')+':00',",
  "plages:(()=>{const R=PC('HC_RANGES',null),f=x=>String(Math.floor(x)).padStart(2,'0')+':'+String(Math.round((x%1)*60)).padStart(2,'0');return R&&R.length?R.map(([a,b])=>f(a)+'-'+f(b)).join(','):String(HC_DEBUT).padStart(2,'0')+':00-'+String(HC_FIN).padStart(2,'0')+':00'})(),", 'plages heures creuses (tarifs)');
// records : pas de « record battu » pour des valeurs minuscules (premiers jours)
patch("if(!first&&old>0&&OPT.recs&&!REC2.today['c'+k])", "if(!first&&old>0&&v>=({pv:500,prod:1,exp:.5}[k]||0)&&OPT.recs&&!REC2.today['c'+k])", 'records minimum');
// décor Néon : la voiture d'origine a été effacée de la photo ; en dessous de 100 % on voit sa trace (montant du pare-brise) → 100 % minimum
patch("carS=function(){try{return (OPT.carSz&&OPT.carSz[OPT.decor])||(OPT.decor==='neon'?1:.85)}catch(e){return .85}};", "carS=function(){try{const v=(OPT.carSz&&OPT.carSz[OPT.decor])||(OPT.decor==='neon'?1:.85);return OPT.decor==='neon'?Math.max(1,v):v}catch(e){return .85}};", 'voiture néon 100 %');
// voiture entière (toit et montant du pare-brise) : image refaite à partir de la photo complète, mêmes dimensions (778 × 281)
{ const k = "const SPRSRC={carHome:'", i = js.indexOf(k); if (i < 0) fails.push('image voiture : introuvable');
  else { const j = js.indexOf("'", i + k.length); js = js.slice(0, i + k.length) + 'data:image/webp;base64,' + fs.readFileSync(new URL('src/img/voiture.webp', root)).toString('base64') + js.slice(j); }
  const r = '"carHome":{"x":463,"y":603,"w":778,"h":281,"rows":', a2 = js.indexOf(r); if (a2 < 0) fails.push('contour voiture : introuvable');
  else { const end = js.indexOf('},"carGhost"', a2); js = js.slice(0, a2 + r.length) + rd('src/img/voiture-rows.json').trim() + js.slice(end); } }
// vues Robots : la page des robots (iframe) reçoit les capteurs de la carte (src/robots.js)
patch("let h=new TextDecoder('utf-8').decode(u);", "let h=new TextDecoder('utf-8').decode(u);h=__rbCard(h);", 'robots : capteurs de la carte');
// changement de vue : flèches sur les côtés et bouton « Vues » à la place du bouton à appui long (src/vuenav.js)
patch("b.classList.toggle('rb',on);vueSync()}", "b.classList.toggle('rb',on);vueSync();try{__vnSync()}catch(e){}}", 'vues : synchro');
patch("setVue(OPT.vue);\n/* ===== V87", "setVue(OPT.vue);try{__vueNav()}catch(e){console.warn(e)}\n/* ===== V87", 'vues : flèches');
// marque
patchAll("batteries Zendure", "batteries '+__BRN+'", 'marque (titre stockage)');
// TOUT ce qui reste après la vue : modules de la carte
const mods = ['src/ecotiles.js', 'src/extras.js', 'src/robots.js', 'src/vuenav.js'].map(rd).join('\n');
if (fails.length) { console.error('Retouches introuvables :\n - ' + fails.join('\n - ')); process.exit(1); }

const rwCss = s => s.replace(/(^|[\s,>+~(}{\/])(html|body)(?=[\s.#:\[,{>+~)])/g, (_, p, t) => p + (t === 'html' ? '.tzhtml' : '.tzbody')).replace(/:root\b/g, '.tzhtml');
// les textes « Zendure » écrits en dur dans le HTML
body = body.replace(/<h3>Batteries Zendure/g, '<h3>Batteries <span class="tzBrN">Zendure</span>').replace(/Batteries Zendure, voir/g, 'Batteries, voir');

const view = 'const TAZZ = {\nCSS: ' + JSON.stringify(rwCss(css)) + ',\nBODY: ' + JSON.stringify(body) + ',\n' +
  'RUN: function (document, window, self, globalThis, parent, top, setTimeout, setInterval, clearTimeout, clearInterval, requestAnimationFrame, cancelAnimationFrame, location, addEventListener, removeEventListener, innerWidth, innerHeight, BRAND) {\n' +
  "var __BRN=String((BRAND||{}).name==null?'Zendure':(BRAND||{}).name);\n" +
  mods + '\n' + js + '\n}\n};\n';
let card = rd('src/tazzdel-biwaire-eco-card.js').replace("'__VERSION__'", JSON.stringify('v' + pkg.version));
const out = '/* tazzdel-biwaire-eco-card ' + pkg.version + ' · création : tazzdel · intégration en carte : Biwaire\n   © 2026 tazzdel et Biwaire · licence CC BY-NC-SA 4.0 (code et images) : pas de revente · voir LICENSE */\n' + view + card;
fs.mkdirSync(new URL('dist/', root), { recursive: true });
fs.writeFileSync(new URL('dist/tazzdel-biwaire-eco-card.js', root), out);
console.log('OK : dist/tazzdel-biwaire-eco-card.js (' + Math.round(out.length / 1024) + ' Ko)');
