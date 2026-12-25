/* Code de poche — application. Script classique, ES2018, sans dépendance. */
(function () {
'use strict';

/* ───────────── Données ───────────── */
const typo = o => { if (typeof o === 'string') return o.replace(/(\S)'/g, '$1’'); if (Array.isArray(o)) return o.map(typo); if (o && typeof o === 'object') { Object.keys(o).forEach(k => { o[k] = typo(o[k]); }); } return o; };
const DATA = typo(window.DATA || {});
const THEMES = [
  { k: 'L', nom: 'Circulation routière', sous: 'Signalisation, priorités, vitesses, dépassement', c: 'rouge', n: 9 },
  { k: 'C', nom: 'Le conducteur', sous: 'Alcool, fatigue, vue, téléphone, attitude', c: 'jaune', n: 5 },
  { k: 'R', nom: 'La route', sous: 'Nuit, intempéries, virages, tunnels, travaux', c: 'vert', n: 4 },
  { k: 'U', nom: 'Les autres usagers', sous: 'Piétons, vélos, motos, poids lourds, secours', c: 'bleu', n: 5 },
  { k: 'D', nom: 'Réglementation et divers', sous: 'Permis, points, documents, assurance, charge', c: 'blanc', n: 4 },
  { k: 'A', nom: 'Premiers secours', sous: 'Protéger, alerter, secourir', c: 'rouge', n: 2 },
  { k: 'P', nom: 'Prendre et quitter son véhicule', sous: 'Installation, passagers, portières, arrêt', c: 'jaune', n: 3 },
  { k: 'M', nom: 'Mécanique et équipements', sous: 'Voyants, pneus, feux, freins, entretien', c: 'blanc', n: 3 },
  { k: 'S', nom: 'Sécurité à bord', sous: 'Ceinture, airbags, aides à la conduite, enfants', c: 'bleu', n: 2 },
  { k: 'E', nom: 'Environnement', sous: 'Éco-conduite, pollution, électrique, covoiturage', c: 'vert', n: 3 }
];
const TH = {}; THEMES.forEach(t => { TH[t.k] = t; });
const Q = {}, LECON = {}, CARTE = {}, ASTUCES = [], ORDRE = [];
THEMES.forEach(t => {
  const d = DATA[t.k] || { lecons: [], questions: [], astuces: [], cartes: [] };
  t.d = d;
  d.lecons.forEach(l => { l.k = t.k; LECON[l.id] = l; ORDRE.push(l.id); });
  d.questions.forEach(q => { q.k = t.k; Q[q.id] = q; });
  d.astuces.forEach(a => { a.k = t.k; ASTUCES.push(a); });
  d.cartes.forEach(c => { c.k = t.k; CARTE[c.id] = c; });
});
const NQ = Object.keys(Q).length;
const PAN = window.Panneaux ? typo(window.Panneaux.liste) : [];
const PANI = {}; PAN.forEach(p => { PANI[p.code] = p; });
const VOY = window.Illus ? typo(window.Illus.voyants) : [];
const VOYI = {}; VOY.forEach(v => { VOYI[v.code] = v; });
const CATS = [['danger', 'Danger'], ['priorite', 'Priorité'], ['interdiction', 'Interdiction'], ['obligation', 'Obligation'], ['fin-zones', 'Zones et fins'], ['indication', 'Indication'], ['services', 'Services'], ['direction', 'Direction'], ['balises', 'Balises et travaux'], ['panonceaux', 'Panonceaux'], ['feux', 'Feux']];

/* ───────────── Outils ───────────── */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nb = s => s.replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (km|m|g|mg|kg|t|h|min|s|€|points?|ans|mois)\b/g, '$1\u00a0$2');
const md = s => nb(esc(s)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const jour = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const numJour = s => { const p = (s || jour()).split('-').map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };
const pl = (n, m, p) => n + '\u00a0' + (n > 1 ? (p || m + 's') : m);
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
function graine(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function melange(a, rnd) { a = a.slice(); rnd = rnd || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
const scene = s => { try { return window.Scenes.svg(s); } catch (e) { return ''; } };
const psvg = c => { try { return window.Panneaux.svg(c); } catch (e) { return ''; } };
const vsvg = c => { try { return window.Illus.voyant(c); } catch (e) { return ''; } };
const IC = {
  accueil: '<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  cours: '<path d="M4 5.5c3-1.2 5.500-1 8 .8 2.500-1.800 5-2 8-.8v13c-3-1.200-5.500-1-8 .8-2.500-1.800-5-2-8-.8z"/><path d="M12 6.300v13"/>',
  tests: '<rect x="4" y="3.500" width="16" height="17" rx="2"/><path d="m7.500 8.500 1.300 1.300 2.200-2.500M13.500 8.700h3.500M7.500 15l1.300 1.300 2.200-2.500M13.500 15.200h3.500"/>',
  panneaux: '<path d="M12 3.500 21 19H3z" stroke-linejoin="round"/><path d="M12 9v4.500M12 16v.2"/>',
  astuces: '<path d="M9 17.500h6M10 20.500h4M8.700 14.500A6 6 0 1 1 15.300 14.500c-.6.6-.8 1.500-.8 3h-5c0-1.500-.2-2.400-.8-3z"/>',
  suivi: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  son: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  fermer: '<path d="m6 6 12 12M18 6 6 18"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', suite: '<path d="m9 5 7 7-7 7"/>', retour: '<path d="m15 5-7 7 7 7"/>',
  chrono: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 3h5"/>'
};
/* coupures discrètes (tiret conditionnel) dans les mots longs des vignettes */
const VOY_ = 'aeiouyàâéèêëîïôùûü', COUPE = new RegExp('([' + VOY_ + '][^' + VOY_ + '\\s’\'-]??)((?:[bcdfgptv][lr]|ch|ph|th|gn|qu|[bcdfghjklmnpqrstvxz])[' + VOY_ + '])', 'gi');
const coupe = t => String(t).replace(/[A-Za-zÀ-ÿ]{11,}/g, m => m.slice(0, 2) + m.slice(2, -2).replace(COUPE, '$1\u00ad$2') + m.slice(-2));
const ic = (n, c) => `<svg class="ic ${c || ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

/* ───────────── État et sauvegarde ───────────── */
const CLE = 'code-de-poche-1';
const VIDE = () => ({ v: 1, raz: 0, maj: 0, q: {}, lecons: {}, exams: [], jours: {}, coches: {}, reg: { objectif: 20, temps: 20, voix: false, date: '', taille: 1 }, encours: null });
let st = VIDE();
function lire(j) { try { const o = JSON.parse(j); if (o && o.v === 1) { const b = VIDE(); return Object.assign(b, o, { reg: Object.assign(b.reg, o.reg) }); } } catch (e) { /* illisible */ } return null; }
try { st = lire(localStorage.getItem(CLE)) || VIDE(); } catch (e) { /* stockage indisponible */ }
let syncEcrire = null, stockOK = true;
function sauver() {
  st.maj = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(st)); stockOK = true; } catch (e) { stockOK = false; }
  if (syncEcrire) syncEcrire();
}
function fusion(a, b) {
  if ((a.raz || 0) !== (b.raz || 0)) return (a.raz || 0) > (b.raz || 0) ? a : b;
  const r = a.maj >= b.maj ? a : b, o = r === a ? b : a, m = Object.assign({}, r);
  m.q = Object.assign({}, o.q); Object.keys(r.q).forEach(k => { const x = o.q[k], y = r.q[k]; m.q[k] = !x || y.n >= x.n ? y : x; });
  m.lecons = Object.assign({}, o.lecons, r.lecons);
  const e = {}; o.exams.concat(r.exams).forEach(x => { e[x.ts] = x; }); m.exams = Object.keys(e).sort().map(k => e[k]);
  m.jours = Object.assign({}, o.jours); Object.keys(r.jours).forEach(k => { m.jours[k] = Math.max(r.jours[k], o.jours[k] || 0); });
  return m;
}
/* Sur claude.ai : copie privée de la progression, retrouvée sur les autres appareils du même compte. */
async function synchroniser() {
  if (!window.claude || !window.claude.use) return;
  try {
    const u = await window.claude.use('user'), db = await window.claude.use('db');
    if (!u || !db) return;
    const id = await u.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/progression');
    let distant = '';
    /* relit la copie distante et la fusionne : un autre appareil a pu écrire entre-temps */
    const recevoir = async () => {
      const snap = await ref.get(), sur = !(snap.metadata && snap.metadata.fromCache);
      const j = snap.exists ? snap.data().j : '';
      if (j && j !== distant) { const d = lire(j); if (d) { const cours = st.encours; st = fusion(st, d); st.encours = cours || (lecteurActif() ? null : st.encours); try { localStorage.setItem(CLE, JSON.stringify(st)); } catch (e) { /* */ } } }
      if (sur) distant = j;
      return sur;
    };
    let t = 0, enCours = false, encore = false;
    const ecrire = async () => {
      t = 0; if (enCours) { encore = true; return; } enCours = true;
      try { if (await recevoir()) { const j = JSON.stringify(st); if (j !== distant) { await ref.set({ j, maj: st.maj }); distant = j; } } } catch (e) { /* la copie locale reste */ }
      enCours = false; if (encore) { encore = false; ecrire(); }
    };
    syncEcrire = () => { clearTimeout(t); t = setTimeout(ecrire, 3000); };
    document.addEventListener('visibilitychange', () => { if (document.hidden && t) { clearTimeout(t); ecrire(); } });
    await recevoir();
    if (!lecteurActif()) rendre(true);
    if (Object.keys(st.q).length || Object.keys(st.lecons).length) syncEcrire();
  } catch (e) { /* hors ligne ou refusé : la copie locale suffit */ }
}

/* ───────────── Révision espacée ───────────── */
const PAUSES = [0, 1, 3, 7, 15, 30];
const cleSuivi = id => id.replace(/^p[ns]:/, 'p:').replace(/^vn:/, 'v:');
function noter(id, juste) {
  const k = cleSuivi(id), x = st.q[k] || { b: 0, n: 0, o: 0, d: 0, l: 0 };
  st.q[k] = { b: juste ? Math.min(5, x.b + 1) : 0, n: x.n + 1, o: x.o + (juste ? 1 : 0), l: juste ? 1 : 0, d: numJour() + PAUSES[juste ? Math.min(5, x.b + 1) : 0] };
  const j = jour(); st.jours[j] = (st.jours[j] || 0) + 1;
}
const vues = k => (k ? TH[k].d.questions : Object.keys(Q).map(i => Q[i])).filter(q => st.q[q.id]);
const erreurs = k => vues(k).filter(q => !st.q[q.id].l).map(q => q.id);
const dues = () => vues().filter(q => st.q[q.id].d <= numJour()).map(q => q.id);
const acquis = k => TH[k].d.questions.filter(q => st.q[q.id] && st.q[q.id].b >= 2).length;
function preparation() {
  let m = 0, tot = 0;
  THEMES.forEach(t => { const n = t.d.questions.length; if (!n) return; let s = 0; t.d.questions.forEach(q => { const x = st.q[q.id]; if (x) s += x.b >= 2 ? 1 : x.l ? .6 : 0; }); m += t.n * s / n; tot += t.n; });
  const connu = tot ? m / tot : 0;
  const ex = st.exams.filter(e => e.type === 'examen').slice(-3), exm = ex.length ? ex.reduce((s, e) => s + e.ok / e.tot, 0) / ex.length : 0;
  const lec = ORDRE.length ? ORDRE.filter(i => st.lecons[i]).length / ORDRE.length : 0;
  return Math.round(100 * (.5 * connu + .3 * exm + .2 * lec));
}
function serieJours() { let n = 0, d = new Date(); if (!st.jours[jour(d)]) d.setDate(d.getDate() - 1); while (st.jours[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function joursRestants() { if (!st.reg.date) return null; const n = numJour(st.reg.date) - numJour(); return n >= 0 ? n : null; }

/* ───────────── Fabrication des séries ───────────── */
/* Questions proches : jamais deux du même couple dans un examen (vérifié par tools/test.mjs pour les examens numérotés). */
const PROCHES = [['C-031', 'R-004'], ['C-034', 'U-002'], ['C-043', 'U-053'], ['R-001', 'M-024'], ['R-010', 'M-027'], ['R-017', 'M-022'], ['R-048', 'E-010'], ['U-059', 'E-014']];
const GRAINE = 'examen-';
function examenFixe(num) {
  let ids = [];
  THEMES.forEach(t => { const p = melange(t.d.questions.map(q => q.id), graine(GRAINE + t.k)); for (let i = 0; i < t.n && p.length; i++) ids.push(p[((num - 1) * t.n + i) % p.length]); });
  return melange(ids, graine('ordre-' + num));
}
const nbExamens = () => { let m = 12; THEMES.forEach(t => { m = Math.min(m, Math.floor(t.d.questions.length / t.n)); }); return Math.max(1, m); };
function examenAlea() { let ids = []; THEMES.forEach(t => { ids = ids.concat(melange(t.d.questions.map(q => q.id)).filter(i => !PROCHES.some(p => (p[0] === i && ids.indexOf(p[1]) >= 0) || (p[1] === i && ids.indexOf(p[0]) >= 0))).slice(0, t.n)); }); return melange(ids); }
function serieDuJour() {
  const n = st.reg.objectif, d = melange(dues()).slice(0, Math.ceil(n * .6)), pris = new Set(d);
  const lues = melange(Object.keys(Q).filter(i => !st.q[i] && st.lecons[Q[i].lecon])), neuves = melange(Object.keys(Q).filter(i => !st.q[i] && !st.lecons[Q[i].lecon]));
  const reste = lues.concat(neuves, melange(Object.keys(Q))).filter(i => { if (pris.has(i)) return false; pris.add(i); return true; });
  return melange(d.concat(reste.slice(0, n - d.length)));
}
function quizPanneaux(n, cat) {
  const l = PAN.filter(p => !cat || p.cat === cat), t = numJour();
  const poids = p => { const x = st.q['p:' + p.code]; return x ? (x.d <= t ? 0 : 2) : 1; };
  return melange(l).sort((a, b) => poids(a) - poids(b)).slice(0, n).map((p, i) => (i % 3 === 2 ? 'ps:' : 'pn:') + p.code);
}
function question(id) {
  if (Q[id]) return Q[id];
  const code = id.slice(3), rnd = graine(id);
  if (id[0] === 'p' && PANI[code]) {
    const p = PANI[code], nom = id[1] === 'n';
    let a = melange(PAN.filter(x => x.cat === p.cat && x.nom !== p.nom), rnd); if (a.length < 3) a = a.concat(melange(PAN.filter(x => x.cat !== p.cat), rnd));
    const vus = {}; vus[p.nom] = 1; a = a.filter(x => !vus[x.nom] && (vus[x.nom] = 1)).slice(0, 3);
    const c = melange([p].concat(a), rnd);
    return nom ? { id, k: 'L', visuel: { v: 'panneau', codes: [code] }, q: p.cat === 'feux' ? 'Ce signal signifie :' : 'Ce panneau signifie :', r: c.map(x => [x.nom, x === p ? 1 : 0]), exp: p.desc + (p.astuce ? ' Astuce : ' + p.astuce : '') }
      : { id, k: 'L', visuel: null, q: 'Quel signal correspond à : « ' + p.nom + ' » ?', r: c.map(x => ['', x === p ? 1 : 0, x.code]), exp: p.desc + (p.astuce ? ' Astuce : ' + p.astuce : '') };
  }
  if (id[0] === 'v' && VOYI[code]) {
    const v = VOYI[code], c = melange([v].concat(melange(VOY.filter(x => x !== v), rnd).slice(0, 3)), rnd);
    return { id, k: 'M', visuel: { v: 'voyant', codes: [code] }, q: 'Ce voyant correspond à :', r: c.map(x => [x.nom, x === v ? 1 : 0]), exp: v.desc + ' ' + v.action };
  }
  return null;
}
const juste = (q, r) => !!r && q.r.every((x, i) => !!x[1] === (r.indexOf(i) >= 0));

/* ───────────── Composants ───────────── */
const cart = k => `<span class="cart c-${TH[k].c}" aria-hidden="true"><b>${k}</b></span>`;
const barre = (v, t) => `<span class="barre" role="img" aria-label="${esc(t || v + ' %')}"><i style="width:${v}%"></i></span>`;
const retour = (h, t) => `<a class="retour" href="#${h}">${ic('retour')}${esc(t)}</a>`;
const tete = (t, s, r) => `<header class="tete">${r || ''}<h1 tabindex="-1">${esc(t)}</h1>${s ? `<p class="chapeau">${md(s)}</p>` : ''}</header>`;
function direction(href, o) { return `<a class="dir c-${o.c}" href="#${href}">${o.k ? `<span class="cart c-${o.cc || o.c}" aria-hidden="true"><b>${o.k}</b></span>` : ''}<span class="dt"><b>${esc(o.t)}</b><small>${esc(o.s || '')}</small></span>${o.v != null ? `<span class="dv">${esc(o.v)}</span>` : ''}</a>`; }
function blocs(l) {
  return l.map(b => {
    if (b.t === 'h') return `<h2>${md(b.x)}</h2>`;
    if (b.t === 'p') return `<p>${md(b.x)}</p>`;
    if (b.t === 'ul' || b.t === 'ol') return `<${b.t}>${b.x.map(x => `<li>${md(x)}</li>`).join('')}</${b.t}>`;
    if (b.t === 'tab') return tableau(b.tete, b.lignes);
    if (b.t === 'panneaux') return `<figure class="rangee">${b.codes.map(c => { const ref = Array.isArray(c) ? c : [c], p = PANI[ref[0].split(':')[0]]; return `<button type="button" class="vig" data-a="fiche" data-v="${esc(ref[0].split(':')[0])}">${ref.map(psvg).join('')}<span>${esc(coupe(p ? p.nom : ''))}</span></button>`; }).join('')}${b.legende ? `<figcaption>${md(b.legende)}</figcaption>` : ''}</figure>`;
    if (b.t === 'voyants') return `<div class="rangee">${b.codes.map(c => `<button type="button" class="vig" data-a="fichev" data-v="${esc(c)}">${vsvg(c)}<span>${esc(coupe(VOYI[c] ? VOYI[c].nom : ''))}</span></button>`).join('')}</div>`;
    if (b.t === 'scene') return `<figure class="scene">${scene(b.scene)}${b.legende ? `<figcaption>${md(b.legende)}</figcaption>` : ''}</figure>`;
    if (b.t === 'astuce') return `<aside class="note astuce">${ic('astuces')}<p><b>Astuce</b> ${md(b.x)}</p></aside>`;
    if (b.t === 'attention') return `<aside class="note attention">${ic('panneaux')}<p><b>Attention</b> ${md(b.x)}</p></aside>`;
    if (b.t === 'chiffre') return `<p class="chiffre"><b>${esc(b.n)}${b.u ? `<small> ${esc(b.u)}</small>` : ''}</b><span>${md(b.x)}</span></p>`;
    if (b.t === 'outil') return outil(b.id);
    return '';
  }).join('');
}
const tableau = (t, l) => `<div class="defile"><table><thead><tr>${t.map(x => `<th scope="col">${md(x)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => i ? `<td>${md(String(x))}</td>` : `<th scope="row">${md(String(x))}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* Simulateurs */
function outil(id) {
  return id === 'distance-arret'
    ? `<section class="outil" data-outil="arret"><h2>Simulateur : distance d’arrêt</h2><label for="o-va">Vitesse <output id="o-vao">50 km/h</output></label><input id="o-va" type="range" min="30" max="130" step="10" value="50"><div class="seg" role="group" aria-label="État de la route"><button type="button" data-a="sol" data-v="sec" aria-pressed="true">Route sèche</button><button type="button" data-a="sol" data-v="mouille" aria-pressed="false">Route mouillée</button></div><div class="seg" role="group" aria-label="État du conducteur"><button type="button" data-a="reac" data-v="1" aria-pressed="true">Attentif (1 s)</button><button type="button" data-a="reac" data-v="2" aria-pressed="false">Fatigué ou distrait (2 s)</button></div><div id="o-ar" aria-live="polite"></div></section>`
    : `<section class="outil" data-outil="secu"><h2>Simulateur : distance de sécurité</h2><label for="o-vs">Vitesse <output id="o-vso">90 km/h</output></label><input id="o-vs" type="range" min="30" max="130" step="10" value="90"><div id="o-se" aria-live="polite"></div></section>`;
}
let simu = { sol: 'sec', reac: 1 };
function majOutils() {
  const a = $('#o-va'), s = $('#o-vs');
  if (a) {
    const v = +a.value, re = v / 3.6 * simu.reac, fr = v * v / (254 * .7) * (simu.sol === 'sec' ? 1 : 2), t = re + fr, max = 36.1 * 2 + 190 , mental = Math.round(v * v / 100 * (simu.sol === 'sec' ? 1 : 1.5));
    $('#o-vao').textContent = v + ' km/h';
    $('#o-ar').innerHTML = `<div class="freinage" role="img" aria-label="Réaction ${Math.round(re)} mètres, freinage ${Math.round(fr)} mètres"><i class="re" style="width:${100 * re / max}%"></i><i class="fr" style="width:${100 * fr / max}%"></i></div><p class="chiffre"><b>${Math.round(t)}<small> m</small></b><span><i class="pt re"></i>${Math.round(re)}\u00a0m de réaction, sans freiner<br><i class="pt fr"></i>${Math.round(fr)}\u00a0m de freinage</span></p><p class="petit">Ordre de grandeur, pneus et freins en bon état. Calcul mental de l’examen${simu.reac > 1 ? ' (réaction d’1 s)' : ''} : ${v / 10} × ${v / 10}${simu.sol === 'sec' ? '' : ' × 1,5'} ≈ ${mental}\u00a0m, volontairement prudent à vitesse élevée.</p>`;
  }
  if (s) {
    const v = +s.value, d = Math.round(v / 3.6 * 2);
    $('#o-vso').textContent = v + ' km/h';
    $('#o-se').innerHTML = `<figure class="scene">${scene({ v: 'dessus', voies: v > 90 ? 'double' : 'simple', axe: 'discontinue', bau: v > 90, vehicules: [{ id: 'Moi', t: 'voiture', voie: 1, pos: 14, couleur: 'bleu' }, { id: 'A', t: 'voiture', voie: 1, pos: Math.min(90, 34 + v * .42), couleur: 'rouge' }], distances: [{ de: 'Moi', a: 'A', x: '2 secondes = ' + d + ' m' }] })}</figure><p class="chiffre"><b>${d}<small> m</small></b><span>parcourus en 2 secondes à ${v}\u00a0km/h. Calcul mental : ${v / 10} × 6 = ${v / 10 * 6}\u00a0m.</span></p>`;
  }
}

/* ───────────── Écrans ───────────── */
function heros() {
  const p = preparation(), j = joursRestants(), vu = Object.keys(st.q).length > 0;
  const g = vu ? ['Préparation', p + ' %'] : ['Code de la route', 'Permis B'];
  const d = j != null ? ['Examen', j === 0 ? 'aujourd’hui' : 'dans ' + pl(j, 'jour')] : ['Objectif', '35 / 40'];
  return `<svg class="heros" viewBox="0 0 800 470" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(g.join(' : ') + '. ' + d.join(' : '))}">
<defs><linearGradient id="hc" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="330"><stop offset="0" stop-color="#2f86d6"/><stop offset="1" stop-color="#cfeaf7"/></linearGradient><linearGradient id="hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d747c"/><stop offset="1" stop-color="#3c4249"/></linearGradient><linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1360bd"/><stop offset="1" stop-color="#0b4ea2"/></linearGradient></defs>
<path fill="url(#hc)" d="M-900-400h2600v740H-900z"/>${['<g fill="#fff" opacity=".85"><path d="M70 246c4-20 34-24 44-8 14-10 36 0 34 16H60c-2-6 4-9 10-8z"/><path d="M640 262c4-18 32-22 42-8 14-8 34 0 32 14h-84c-2-4 4-7 10-6z"/></g>', '<path fill="#8fb8d6" d="M0 300c90-40 150-46 240-14 80-34 190-44 280-6 90-30 190-26 280 10v60H0z"/>', '<path fill="#5f9a63" d="M0 322c120-30 260-32 400-12 150-22 280-16 400 10v40H0z"/>', '<path fill="#6fae5b" d="M0 336c220-16 580-16 800 0v134H0z"/>', '<path fill="#5b9a4b" d="M0 372c120-26 260-38 366-40L120 470H0zM800 372c-120-26-260-38-366-40l246 138h120z"/>', '<g fill="#2f6b3a"><path d="M52 352c-26-6-30-44-6-54 2-28 44-30 50-4 26 6 26 48 0 56z"/><path d="M714 350c-22-6-24-38-4-46 4-24 40-24 44-2 22 6 20 42-2 48z"/></g>', '<path fill="#6b4a2f" d="M70 346h9v28h-9zM732 344h8v26h-8z"/>'].map((c, i) => `<g id="hd${i}">${c}</g><use href="#hd${i}" transform="matrix(-1 0 0 1 2 0)"/><use href="#hd${i}" transform="matrix(-1 0 0 1 1598 0)"/>`).join('')}
<path fill="url(#hr)" d="M376 331h48l236 139H140z"/><path fill="#fff" d="M379 331h2.500L176 470h-14zM418.500 331h2.500l217 139h-14z"/><path fill="#fff" d="M399 336h2l.8 8h-3.600zM397.500 352h5l1.400 14h-7.800zM395 380h10l2.600 24h-15.200zM391 424h18l5 46h-28z"/>
<path fill="#8a929b" d="M86 96h14v292H86zM700 96h14v292h-14z"/><path fill="#6b737c" d="M95 96h5v292h-5zM709 96h5v292h-5z"/><path fill="#9aa2ab" d="M80 86h640v12H80zM80 120h640v8H80z"/><path stroke="#8a929b" stroke-width="4" fill="none" d="m90 98 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24 24 24 24-24"/>
<g text-anchor="middle" fill="#fff" font-family="Overpass, Arial, sans-serif" font-weight="700"><g><rect x="122" y="62" width="300" height="150" rx="12" fill="#fff"/><rect x="127" y="67" width="290" height="140" rx="8" fill="url(#hb)"/><text x="272" y="117" font-size="32">${esc(g[0])}</text><text x="272" y="180" font-size="${vu ? 60 : 50}">${esc(g[1])}</text></g>
<g><rect x="446" y="62" width="232" height="150" rx="12" fill="#fff"/><rect x="451" y="67" width="222" height="140" rx="8" fill="#00794c"/><text x="562" y="117" font-size="32">${esc(d[0])}</text><text x="562" y="178" font-size="${d[1].length > 9 ? 34 : 50}">${esc(d[1])}</text></g></g>
</svg>`;
}
function prochaineLecon() { return ORDRE.find(i => !st.lecons[i]); }
function vAccueil() {
  const f = st.jours[jour()] || 0, o = st.reg.objectif, pr = prochaineLecon(), du = dues().length, er = erreurs().length, sj = serieJours(), a = ASTUCES.length ? ASTUCES[numJour() % ASTUCES.length] : null;
  const cartesDues = cartesDe('tout').filter(i => st.q[i] && st.q[i].d <= numJour()).length;
  return `<div class="bandeau">${heros()}</div><div class="page accueil">
<h1 tabindex="-1">Code de poche</h1><p class="chapeau">${NQ} questions, ${ORDRE.length} leçons et ${PAN.length} panneaux pour préparer l’examen du code, même sans réseau.</p>
<div class="actions">${st.encours ? `<button type="button" class="btn plein" data-a="reprendre">Reprendre : ${esc(st.encours.titre)} (${st.encours.i + 1}/${st.encours.ids.length})</button>` : ''}<button type="button" class="btn ${st.encours ? '' : 'plein'}" data-a="jour">Série du jour : ${pl(o, 'question')}</button>${pr ? `<a class="btn" href="#lecon-${pr}">${ORDRE.some(i => st.lecons[i]) ? 'Leçon suivante' : 'Première leçon'} : ${esc(LECON[pr].titre)}</a>` : ''}<button type="button" class="btn" data-a="examen" data-v="alea">Examen blanc : 40 questions</button></div>
<section class="chiffres" aria-label="Aujourd’hui"><div><b>${f}<small>/${o}</small></b><span>questions aujourd’hui</span>${barre(Math.min(100, pct(f, o)), f + ' sur ' + o)}</div><div><b>${sj}</b><span>${sj > 1 ? 'jours d’affilée' : 'jour d’affilée'}</span></div><a href="#tests"><b>${er}</b><span>${er > 1 ? 'erreurs à corriger' : 'erreur à corriger'}</span></a><a href="#cartes-tout"><b>${du + cartesDues}</b><span>à revoir aujourd’hui</span></a></section>
${a ? `<section class="dujour"><div><h2>${esc(a.titre)}</h2><p>${md(a.x)}</p><a href="#astuces">Toutes les astuces</a></div></section>` : ''}
<h2>Les 10 thèmes de l’examen</h2><div class="dirs">${THEMES.map(ligneTheme).join('')}</div>
${blocPartage()}${blocInstall()}<p class="petit">Contenu original, rédigé d’après la réglementation de décembre 2026. Les règles évoluent et une erreur reste possible : en cas de doute, consultez service-public.gouv.fr ou votre auto-école.</p></div>`;
}
const ligneTheme = t => direction('cours-' + t.k, { c: t.c, k: t.k, t: t.nom, s: t.sous, v: pct(acquis(t.k), t.d.questions.length) + ' %' });
function vCours() { return `<div class="page">${tete('Cours', 'Dix thèmes, comme à l’examen. Le pourcentage indique les questions déjà maîtrisées : réussies au moins deux fois de suite.')}<div class="dirs">${THEMES.map(ligneTheme).join('')}</div></div>`; }
function vTheme(k) {
  const t = TH[k], er = erreurs(k).length;
  return `<div class="page">${tete(t.nom, t.sous + '. Environ ' + t.n + ' questions sur 40 dans nos examens blancs.', retour('cours', 'Cours'))}
<ol class="lecons">${t.d.lecons.map(l => { const q = t.d.questions.filter(x => x.lecon === l.id), ok = q.filter(x => st.q[x.id] && st.q[x.id].b >= 1).length; return `<li><a href="#lecon-${l.id}"><span class="rond ${st.lecons[l.id] ? 'fait' : ''}">${st.lecons[l.id] ? ic('ok') : ''}</span><span><b>${esc(l.titre)}</b><small>${l.min} min de lecture, ${pl(q.length, 'question')}${ok ? ', ' + pl(ok, 'réussie') : ''}</small></span>${ic('suite')}</a></li>`; }).join('')}</ol>
<div class="actions"><button type="button" class="btn plein" data-a="theme" data-v="${k}">S’entraîner sur ce thème</button>${er ? `<button type="button" class="btn" data-a="erreurs" data-v="${k}">Revoir ${pl(er, 'erreur')}</button>` : ''}<a class="btn" href="#cartes-${k}">Cartes mémoire (${t.d.cartes.length})</a></div>
<h2>Astuces du thème</h2><div class="astuces">${t.d.astuces.map(carteAstuce).join('')}</div></div>`;
}
function vLecon(id) {
  const l = LECON[id]; if (!l) return vCours();
  const i = ORDRE.indexOf(id), su = ORDRE[i + 1], q = TH[l.k].d.questions.filter(x => x.lecon === id);
  return `<article class="page lecon">${tete(l.titre, l.intro, retour('cours-' + l.k, TH[l.k].nom))}${blocs(l.blocs)}
<section class="retenir"><h2>À retenir</h2><ul>${l.retenir.map(x => `<li>${md(x)}</li>`).join('')}</ul></section>
<div class="actions"><button type="button" class="btn plein" data-a="lecon" data-v="${id}">Vérifier : ${pl(q.length, 'question')}</button>${st.lecons[id] ? `<button type="button" class="btn" data-a="nonlue" data-v="${id}">Marquer comme non lue</button>` : `<button type="button" class="btn" data-a="lue" data-v="${id}">Marquer comme lue</button>`}${su ? `<a class="btn" href="#lecon-${su}">Suivante : ${esc(LECON[su].titre)}</a>` : ''}</div></article>`;
}
function vTests() {
  const er = erreurs().length, n = nbExamens(), best = {};
  st.exams.forEach(e => { if (e.num) best[e.num] = Math.max(best[e.num] || 0, e.ok); });
  const der = st.exams.slice(-4).reverse();
  return `<div class="page">${tete('Tests', 'À l’examen : 40 questions, 35 bonnes réponses pour réussir.')}
${st.encours ? `<div class="actions"><button type="button" class="btn plein" data-a="reprendre">Reprendre : ${esc(st.encours.titre)} (${st.encours.i + 1}/${st.encours.ids.length})</button></div>` : ''}
<h2>Examens blancs</h2><p>Conditions réelles : temps limité, correction à la fin. Aucune question ne revient d’un examen numéroté à l’autre.</p>
<div class="numeros">${Array.from({ length: n }, (_, i) => { const b = best[i + 1]; return `<button type="button" class="num ${b == null ? '' : b >= 35 ? 'recu' : 'rate'}" data-a="examen" data-v="${i + 1}" aria-label="Examen blanc ${i + 1}${b == null ? '' : ', meilleur score ' + b + ' sur 40'}"><b>${i + 1}</b><small>${b == null ? 'à faire' : b + '/40'}</small></button>`; }).join('')}<button type="button" class="num alea" data-a="examen" data-v="alea"><b>?</b><small>au hasard</small></button></div>
<h2>Entraînement</h2><p>Correction et explication après chaque question.</p><div class="dirs">
${lienAction('jour', '', 'bleu', 'Série du jour', 'Ce que vous oubliez, puis des nouveautés', st.reg.objectif)}
${lienAction('erreurs', '', 'rouge', 'Mes erreurs', er ? 'Jusqu’à ce qu’elles soient réussies' : 'Aucune erreur en attente', er)}
${lienAction('pieges', '', 'jaune', 'Questions pièges', 'Les plus trompeuses de la banque', 20)}
${lienAction('express', '', 'blanc', 'Express', '10 questions en 5 minutes', 10)}
${lienAction('panneaux', '', 'vert', 'Quiz panneaux', 'Reconnaître et retrouver', 20)}
${lienAction('voyants', '', 'blanc', 'Quiz voyants', 'Le tableau de bord', 15)}</div>
<h2>Série sur mesure</h2><form class="mesure" id="mesure"><fieldset><legend>Thèmes</legend><div class="puces">${THEMES.map(t => `<label><input type="checkbox" id="mt-${t.k}" name="t" value="${t.k}" checked><span>${esc(t.nom)}</span></label>`).join('')}</div></fieldset><div class="champs"><label for="mn">Questions<select id="mn"><option>10</option><option selected>20</option><option>40</option><option>80</option></select></label><label for="mc">Correction<select id="mc"><option value="1">Immédiate</option><option value="0">À la fin</option></select></label><label for="mh">Temps<select id="mh"><option value="0">Libre</option><option value="1">Limité</option></select></label></div><button class="btn plein" type="submit">Lancer la série</button><p class="erreur" id="merr" role="alert"></p></form>
${der.length ? `<h2>Derniers résultats</h2><ul class="liste">${der.map(e => `<li><a href="#resultat-${e.ts}"><span><b>${esc(e.titre)}</b><small>${new Date(e.ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</small></span><strong>${e.ok}/${e.tot}</strong>${ic('suite')}</a></li>`).join('')}</ul>` : ''}</div>`;
}
const lienAction = (a, v, c, t, s, n) => `<button type="button" class="dir c-${c}" data-a="${a}" data-v="${v}"><span class="dt"><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="dv">${n}</span></button>`;

/* Codes officiels quand notre code interne diffère ; vide = pas de code affiché. */
const OFFICIEL = { C30: 'C29b', E45: 'E41', CE15e: 'CE15g', ID1: '', R22: 'R23', R25: 'R12', COVOIT: '', SR3: 'SR3a', 'R11-oc': 'R11', 'R11-rouge': 'R11', 'R11-orange': 'R11', 'R11-vert': 'R11', 'R17-stop': 'R17', 'R17-va': 'R17', 'R21-croix': 'R21', 'R21-fleche': 'R21', 'R21-oblique': 'R21' };
const codeAff = c => OFFICIEL[c] != null ? OFFICIEL[c] : c;
let filtre = { cat: '', txt: '' };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
function grillePanneaux() {
  if (filtre.cat === 'voyants') return VOY.filter(v => norm(v.nom + ' ' + v.desc).includes(norm(filtre.txt))).map(v => `<button type="button" class="vig" data-a="fichev" data-v="${v.code}">${vsvg(v.code)}<span>${esc(coupe(v.nom))}</span></button>`).join('') || '<p>Aucun voyant ne correspond.</p>';
  const m = norm(filtre.txt).split(/\s+/).filter(Boolean);
  const l = PAN.filter(p => (!filtre.cat || p.cat === filtre.cat) && m.every(x => norm(codeAff(p.code) + ' ' + p.nom + ' ' + p.desc).includes(x)));
  return l.map(p => `<button type="button" class="vig" data-a="fiche" data-v="${p.code}">${psvg(p.code)}<span>${esc(coupe(p.nom))}</span></button>`).join('') || '<p>Aucun panneau ne correspond. Essayez un mot plus court.</p>';
}
function vPanneaux() {
  return `<div class="page large">${tete('Panneaux', PAN.length + ' signaux et ' + VOY.length + ' voyants. Touchez-en un pour lire sa règle.')}
<div class="recherche"><label class="sr" for="rp">Rechercher un panneau</label><input id="rp" type="search" placeholder="Rechercher : priorité, tunnel, B14…" value="${esc(filtre.txt)}" autocomplete="off"></div>
<div class="puces defile" role="group" aria-label="Catégories">${[['', 'Tous']].concat(CATS, [['voyants', 'Voyants']]).map(c => `<button type="button" data-a="cat" data-v="${c[0]}" aria-pressed="${filtre.cat === c[0]}">${c[1]}</button>`).join('')}</div>
<div class="actions"><button type="button" class="btn plein" data-a="panneaux" data-v="filtre">Quiz sur cette sélection</button><a class="btn" href="#cartes-panneaux">Cartes mémoire</a></div>
<div class="grille" id="grille">${grillePanneaux()}</div></div>`;
}
const GENRES = { memo: 'Moyen mnémotechnique', piege: 'Piège classique', chiffre: 'Chiffre à savoir', methode: 'Méthode' };
const carteAstuce = a => `<article class="ast g-${a.genre}"><small>${GENRES[a.genre]}</small><h3>${esc(a.titre)}</h3><p>${md(a.x)}</p></article>`;
let genre = '';
const COCHES = [['j7', 'Une semaine avant', ['Trois examens blancs d’affilée à 36/40 ou plus', 'Toutes les erreurs revues et réussies', 'Quiz panneaux sans faute sur Danger, Priorité et Interdiction', 'Convocation reçue et adresse du centre vérifiée']], ['j1', 'La veille', ['Pièce d’identité en cours de validité dans le sac', 'Convocation imprimée ou sur le téléphone', 'Une seule série courte, puis repos', 'Trajet préparé avec 20 minutes de marge']], ['j0', 'Le jour J', ['Arriver en avance : un retard peut faire perdre la place', 'Téléphone et montre connectée éteints et rangés', 'Casque essayé et volume réglé avant de commencer', 'Lire la question en entier, puis regarder l’image, puis répondre']]];
function vAstuces() {
  return `<div class="page">${tete('Astuces', 'Mnémotechniques, pièges, chiffres clés et préparation du jour J.')}
<div class="dirs">${direction('chiffres', { c: 'bleu', t: 'Chiffres clés', s: 'Vitesses, points, alcool, distances' })}${direction('outils', { c: 'vert', t: 'Simulateurs', s: 'Distance d’arrêt et distance de sécurité' })}${direction('jour-j', { c: 'jaune', t: 'Réussir le jour J', s: 'Inscription, méthode et liste à cocher' })}</div>
<div class="puces defile" role="group" aria-label="Type d’astuce">${[['', 'Toutes'], ['memo', 'Mnémotechniques'], ['piege', 'Pièges'], ['chiffre', 'Chiffres'], ['methode', 'Méthode']].map(g => `<button type="button" data-a="genre" data-v="${g[0]}" aria-pressed="${genre === g[0]}">${g[1]}</button>`).join('')}</div>
<div class="astuces">${ASTUCES.filter(a => !genre || a.genre === genre).map(carteAstuce).join('')}</div></div>`;
}
function vChiffres() {
  return `<div class="page">${tete('Chiffres clés', 'La fiche à relire juste avant un examen blanc.', retour('astuces', 'Astuces'))}
<h2>Vitesses maximales (km/h)</h2>${tableau(['Route', 'Sec', 'Pluie', 'Probatoire'], [['Autoroute', '130', '110', '110'], ['2 chaussées séparées', '110', '100', '100'], ['2 voies dans mon sens, sans séparateur', '90', '80', '80'], ['Double sens', '80 (90 si signalé)', '80', '80'], ['Agglomération', '50', '50', '50']])}<p>Visibilité inférieure à 50 m : **50 km/h partout**.</p>
<h2>Distances</h2>${tableau(['Vitesse', 'En 1 s', 'Sécurité (2 s)', 'Arrêt sur sec*'], [50, 80, 90, 110, 130].map(v => [v + ' km/h', Math.round(v / 3.6) + ' m', Math.round(v / 1.8) + ' m', v * v / 100 + ' m']))}<p class="petit">* Calcul mental : dizaines de la vitesse multipliées par elles-mêmes. Sur sol mouillé, multipliez par 1,5.</p>
<h2>Dépassement d’un piéton, vélo ou trottinette</h2><p class="chiffre"><b>1<small> m</small></b><span>en agglomération</span></p><p class="chiffre"><b>1,50<small> m</small></b><span>hors agglomération</span></p>
<h2>Alcool</h2>${tableau(['Conducteur', 'Interdit à partir de', 'Air expiré'], [['Permis probatoire ou apprenti', '0,2 g/L', '0,10 mg/L'], ['Autres conducteurs', '0,5 g/L', '0,25 mg/L'], ['Délit pour tous', '0,8 g/L', '0,40 mg/L']])}
<h2>Points retirés</h2>${tableau(['Infraction', 'Points'], [['Alcool, stupéfiants', '6'], ['Refus de priorité à un piéton', '6'], ['Excès de 50 km/h ou plus (délit)', '6'], ['Stop, feu rouge, sens interdit, refus de priorité', '4'], ['Excès de 40 à 49 km/h', '4'], ['Téléphone tenu en main, oreillette', '3'], ['Ceinture, ligne continue franchie, distance de sécurité', '3'], ['Excès de 30 à 39 km/h', '3'], ['Excès de 20 à 29 km/h', '2'], ['Excès de 5 à 19 km/h, ligne continue chevauchée', '1'], ['Excès de moins de 5 km/h', '0']])}
<h2>Permis probatoire</h2>${tableau(['', 'Classique', 'Conduite accompagnée'], [['Durée', '3 ans', '2 ans'], ['Points au départ', '6', '6'], ['Gain par an sans infraction', '+ 2', '+ 3']])}
<h2>Numéros d’urgence</h2>${tableau(['Numéro', 'Service'], [['112', 'Toutes urgences, partout en Europe'], ['15', 'SAMU'], ['18', 'Pompiers'], ['17', 'Police ou gendarmerie'], ['114', 'Par SMS, si je ne peux pas entendre ou parler']])}
<h2>Véhicule</h2>${tableau(['Élément', 'Valeur'], [['Usure des pneus', '1,6 mm minimum'], ['Contrôle technique', 'Avant 4 ans, puis tous les 2 ans'], ['Contre-visite', 'Sous 2 mois'], ['Constat amiable', '5 jours ouvrés'], ['Déclaration de vol', '2 jours ouvrés'], ['Roue galette', '80 km/h maximum']])}</div>`.replace(/<p>Visibilité.*?<\/p>/, m => m.replace(/\*\*(.+?)\*\*/, '<strong>$1</strong>'));
}
const vOutils = () => `<div class="page">${tete('Simulateurs', 'Faites varier la vitesse et regardez ce qui change.', retour('astuces', 'Astuces'))}${outil('distance-arret')}${outil('distance-securite')}</div>`;
function vJourJ() {
  return `<div class="page">${tete('Réussir le jour J', 'De l’inscription à la dernière question.', retour('astuces', 'Astuces'))}
<h2>S’inscrire</h2><ol><li>Obtenez votre numéro **NEPH** : l’auto-école s’en charge, ou faites la demande en ligne sur le site France Titres (ANTS).</li><li>Choisissez un centre agréé : La Poste, SGS, Dekra, Pearson Vue ou Bureau Veritas.</li><li>Payez **30 €** par passage. L’inscription ferme au plus tard la veille.</li><li>Dès **15 ans** en conduite accompagnée, **16 ans** sinon.</li></ol>
<h2>L’épreuve</h2><p>40 questions sur tablette avec casque. Comptez environ 20 secondes de réflexion par question, un peu plus avec une vidéo. Certaines questions ont plusieurs bonnes réponses : le nombre attendu est indiqué. Il faut **35 bonnes réponses**, puis le code reste valable **5 ans**, dans la limite de **5 épreuves pratiques**.</p>
<h2>Lire une question en 4 temps</h2><ol><li>**La question d’abord.** Repérez le verbe : « je peux », « je dois », « il est conseillé ». Pouvoir n’est pas devoir.</li><li>**Le décor.** Ville ou campagne, sec ou mouillé, jour ou nuit : cela change la vitesse, les feux et les distances.</li><li>**Les indices.** Panneaux, marquage au sol, rétroviseur, compteur, voyants, clignotants des autres.</li><li>**Chaque réponse séparément.** Dites vrai ou faux pour A, puis B, puis C, puis D.</li></ol>
<h2>Ma liste</h2>${COCHES.map(g => `<fieldset class="coches"><legend>${g[1]}</legend>${g[2].map((x, i) => `<label><input type="checkbox" id="k-${g[0]}-${i}" data-coche="${g[0]}-${i}" ${st.coches[g[0] + '-' + i] ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</fieldset>`).join('')}
<h2>En cas d’échec</h2><p>Une nouvelle inscription suffit, au même tarif. Votre résultat indique les thèmes à retravailler : lancez une série sur mesure avec ceux-là.</p></div>`.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/* Cartes mémoire */
function cartesDe(p) { if (p === 'panneaux') return PAN.map(x => 'p:' + x.code); if (p === 'tout') return Object.keys(CARTE).map(i => 'c:' + i); return TH[p] ? TH[p].d.cartes.map(c => 'c:' + c.id) : []; }
let paquet = null;
function vCartes(p) {
  if (!paquet || paquet.p !== p) { const t = numJour(), l = melange(cartesDe(p)), r = i => { const x = st.q[i]; return !x ? 1 : x.d <= t ? 0 : 2; }; paquet = { p, l: l.filter(i => r(i) < 2).sort((a, b) => r(a) - r(b)).slice(0, 20), i: 0, ok: 0, dos: false }; }
  const k = paquet, titre = p === 'panneaux' ? 'Cartes panneaux' : p === 'tout' ? 'Cartes mémoire' : 'Cartes : ' + TH[p].nom, r = p === 'panneaux' ? retour('panneaux', 'Panneaux') : p === 'tout' ? retour('accueil', 'Accueil') : retour('cours-' + p, TH[p].nom);
  if (k.i >= k.l.length) return `<div class="page">${tete(titre, k.l.length ? 'Paquet terminé : ' + k.ok + ' sur ' + k.l.length + ' sues.' : 'Rien à revoir aujourd’hui dans ce paquet. Les cartes sues reviennent après 1, 3, 7, 15 puis 30 jours.', r)}<div class="actions">${k.l.length ? '<button type="button" class="btn plein" data-a="paquet">Continuer</button>' : ''}<button type="button" class="btn ${k.l.length ? '' : 'plein'}" data-a="jour">Série du jour</button></div></div>`;
  const id = k.l[k.i], ps = id[0] === 'p' ? PANI[id.slice(2)] : null, c = ps ? null : CARTE[id.slice(2)];
  return `<div class="page">${tete(titre, 'Carte ' + (k.i + 1) + ' sur ' + k.l.length, r)}<div class="carte ${k.dos ? 'dos' : ''}" id="carte" ${k.dos ? '' : 'role="button" tabindex="0" data-a="tourner"'}>${ps ? psvg(ps.code) : `<p class="recto">${md(c.r)}</p>`}${k.dos ? `<p class="verso">${ps ? '<b>' + esc(ps.nom) + '</b><br>' + md(ps.desc) : md(c.v)}</p>` : ''}</div>
<div class="actions deux">${k.dos ? '<button type="button" class="btn non" data-a="carte" data-v="0">À revoir</button><button type="button" class="btn oui" data-a="carte" data-v="1">Je savais</button>' : '<button type="button" class="btn plein" data-a="tourner">Voir la réponse</button>'}</div></div>`;
}

/* Suivi et réglages */
function vSuivi() {
  const p = preparation(), ex = st.exams.filter(e => e.type === 'examen').slice(-12), tot = Object.keys(st.q).reduce((s, k) => s + st.q[k].n, 0), ok = Object.keys(st.q).reduce((s, k) => s + st.q[k].o, 0);
  const cases = []; const d = new Date(); d.setDate(d.getDate() - 34); for (let i = 0; i < 35; i++) { const n = st.jours[jour(d)] || 0; cases.push(`<i class="n${n === 0 ? 0 : n < 10 ? 1 : n < 30 ? 2 : 3}" title="${esc(d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' : ' + pl(n, 'réponse'))}"></i>`); d.setDate(d.getDate() + 1); }
  const j = joursRestants(), restent = THEMES.reduce((s, t) => s + t.d.questions.length - acquis(t.k), 0);
  return `<div class="page">${tete('Mon suivi', tot ? pl(tot, 'réponse donnée', 'réponses données') + ', ' + pct(ok, tot) + ' % de réussite.' : 'Répondez à une première série pour voir vos progrès ici.')}
<section class="prepa"><b>${p}<small> %</small></b><div><h2>Préparation</h2>${barre(p)}<p class="petit">Moitié questions maîtrisées, 30 % moyenne des trois derniers examens blancs, 20 % leçons lues. C’est un repère, pas une garantie.</p></div></section>
${j != null ? `<p>${j === 0 ? 'Examen aujourd’hui : relisez les chiffres clés et faites-vous confiance.' : `Examen dans **${pl(j, 'jour')}** : il reste ${pl(restent, 'question')} à maîtriser, soit environ **${Math.ceil(restent * 2 / Math.max(1, j - 1))} réponses par jour**.`}</p>`.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') : ''}
<h2>Par thème</h2><ul class="themes">${THEMES.map(t => { const v = vues(t.k), o = v.reduce((s, q) => s + st.q[q.id].o, 0), n = v.reduce((s, q) => s + st.q[q.id].n, 0), a = pct(acquis(t.k), t.d.questions.length); return `<li><a href="#cours-${t.k}">${cart(t.k)}<span><b>${esc(t.nom)}</b>${barre(a, a + ' % maîtrisé')}<small>${a} % maîtrisé${n ? ', ' + pct(o, n) + ' % de bonnes réponses' : ''}</small></span></a></li>`; }).join('')}</ul>
<h2>Examens blancs</h2>${ex.length ? `<div class="colonnes" role="img" aria-label="Scores : ${ex.map(e => e.ok).join(', ')} sur 40"><span class="seuil"><em>35</em></span>${ex.map(e => `<i class="${e.ok >= 35 ? 'recu' : ''}" style="height:${100 * e.ok / e.tot}%"><em>${e.ok}</em></i>`).join('')}</div>` : '<p>Aucun examen blanc terminé. <a href="#tests">Lancer le premier</a></p>'}
<h2>Cinq dernières semaines</h2><div class="calendrier" role="img" aria-label="Activité des 35 derniers jours">${cases.join('')}</div>
<h2 id="reglages">Réglages</h2><div class="champs reg"><label for="r-date">Date de l’examen<input id="r-date" type="date" value="${esc(st.reg.date)}"></label><label for="r-obj">Objectif par jour<select id="r-obj">${[10, 20, 30, 40, 60].map(n => `<option ${st.reg.objectif === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label for="r-temps">Temps de réflexion<select id="r-temps">${[[20, '20 s (examen)'], [30, '30 s'], [45, '45 s (temps aménagé)']].map(n => `<option value="${n[0]}" ${st.reg.temps === n[0] ? 'selected' : ''}>${n[1]}</option>`).join('')}</select></label><label for="r-taille">Taille du texte<select id="r-taille">${[[1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande']].map(n => `<option value="${n[0]}" ${st.reg.taille === n[0] ? 'selected' : ''}>${n[1]}</option>`).join('')}</select></label></div>
${'speechSynthesis' in window ? `<label class="inter"><input type="checkbox" id="r-voix" ${st.reg.voix ? 'checked' : ''}><span>Lire les questions à voix haute</span></label>` : ''}
<h2>Ma progression</h2><p>${syncEcrire ? 'Votre progression est enregistrée dans votre compte Claude et sur cet appareil.' : stockOK ? 'Votre progression est enregistrée sur cet appareil uniquement. Copiez-la pour la retrouver sur un autre téléphone.' : 'Ce navigateur refuse l’enregistrement : copiez votre progression avant de fermer.'}</p>
<div class="actions"><button type="button" class="btn" data-a="copier">Copier ma progression</button><button type="button" class="btn" data-a="importer">Coller une progression</button><button type="button" class="btn non" data-a="effacer">Tout effacer</button></div><p id="msg" role="status"></p>${window.claude ? '<claude-share hidden><button type="button" class="btn">Partager l’application</button></claude-share>' : ''}${blocPartage()}${blocInstall()}</div>`;
}

/* Installation */
let invite = null;
const dansCadre = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const installee = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
/* version hébergée : partage par le menu du téléphone, sinon copie du lien */
const adresse = () => location.origin + location.pathname.replace(/index\.html$/, '');
function blocPartage() {
  if (!window.PWA || dansCadre || !/^https?:$/.test(location.protocol)) return '';
  return '<section class="install"><h2>Partager l’application</h2><p>Gratuite et sans inscription. Chacun garde sa propre progression sur son téléphone.</p><button type="button" class="btn" data-a="partager">Envoyer le lien</button><p id="lien" role="status"></p></section>';
}
function blocInstall() {
  if (dansCadre || installee() || !/^https?:$/.test(location.protocol)) return '';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return `<section class="install"><h2>Installer sur mon téléphone</h2>${invite ? '<button type="button" class="btn plein" data-a="installer">Installer l’application</button>' : `<p>${ios ? 'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».' : 'Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}</p>`}<p class="petit">Une fois installée, l’application fonctionne sans connexion.</p></section>`;
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (route()[0] === 'accueil') rendre(true); });

/* ───────────── Lecteur de questions ───────────── */
let S = null, choix = [], corrige = false, minuteur = 0, fin = 0, duree = 0;
const lecteurActif = () => route()[0] === 'serie' && !!S;
function lancer(o) {
  if (!o.ids.length) { avis('Rien à réviser ici', 'Aucune question ne correspond pour le moment.'); return; }
  S = Object.assign({ i: 0, rep: [], t0: Date.now() }, o); st.encours = S; choix = []; corrige = false; sauver(); aller('serie');
}
function vSerie() {
  if (!S) { if (!st.encours) { return vTests(); } S = st.encours; choix = []; corrige = false; }
  while (S.i < S.ids.length && !question(S.ids[S.i])) S.ids.splice(S.i, 1);
  if (S.i >= S.ids.length) { terminer(); return ''; }
  const q = question(S.ids[S.i]), n = q.r.filter(x => x[1]).length, img = q.r.some(x => x[2]);
  const rep = (x, i) => { const s = choix.indexOf(i) >= 0, c = corrige ? (x[1] ? ' vrai' : s ? ' faux' : ' neutre') : ''; return `<button type="button" class="rep${c}" data-a="rep" data-v="${i}" aria-pressed="${s}" ${corrige ? 'disabled' : ''}><span class="let">${'ABCD'[i]}</span><span class="tx">${x[2] ? `<span class="mini">${psvg(x[2])}</span>` : md(x[0])}</span>${corrige && (x[1] || s) ? `<span class="etat">${ic(x[1] ? 'ok' : 'fermer')}<span class="sr">${x[1] ? 'Bonne réponse' : 'Mauvaise réponse'}</span></span>` : ''}</button>`; };
  const ok = corrige && juste(q, choix);
  return `<div class="lecteur ${q.visuel ? '' : 'sansvue'}"><header><button type="button" class="rondb" data-a="quitter" aria-label="Quitter la série">${ic('fermer')}</button><h1 tabindex="-1"><span>${esc(S.titre)}</span><b>${S.i + 1}<small>/${S.ids.length}</small></b></h1>${'speechSynthesis' in window ? `<button type="button" class="rondb" data-a="lireq" aria-label="Lire la question à voix haute">${ic('son')}</button>` : '<span class="rondb"></span>'}</header>
<div class="chrono" aria-hidden="true"><i id="chrono" style="width:${S.chrono ? 100 : pct(S.i, S.ids.length)}%"></i></div>
<div class="corps">${q.visuel ? `<div class="vue">${scene(q.visuel)}</div>` : ''}<div class="cote"><p class="q">${md(q.q)}</p>${q.g ? '' : `<p class="nbr">${n > 1 ? n + ' réponses attendues' : 'Une seule réponse'}</p>`}
<div class="reps ${img ? 'images' : ''}">${q.g ? [0, 1].map(g => `<p class="gr">${md(q.g[g])}</p><div class="paire">${rep(q.r[2 * g], 2 * g)}${rep(q.r[2 * g + 1], 2 * g + 1)}</div>`).join('') : q.r.map(rep).join('')}</div>
${corrige ? `<section class="exp ${ok ? 'ok' : 'ko'}" id="exp" tabindex="-1"><h2>${ok ? 'Bonne réponse' : 'Ce n’est pas ça'}</h2><p>${md(q.exp)}</p>${q.lecon ? `<a href="#lecon-${q.lecon}">Relire la leçon « ${esc(LECON[q.lecon].titre)} »</a>` : ''}</section>` : ''}</div></div>
<footer>${corrige ? `<button type="button" class="btn plein" data-a="suivante">${S.i + 1 < S.ids.length ? 'Question suivante' : 'Voir le résultat'}</button>` : `<button type="button" class="btn plein" data-a="valider" ${complet(q) ? '' : 'disabled'}>Valider</button>`}</footer></div>`;
}
const complet = q => q.g ? choix.length === 2 : choix.length > 0;
function basculer(i) {
  const q = question(S.ids[S.i]), n = q.r.filter(x => x[1]).length, p = choix.indexOf(i);
  if (q.g) { const g = i >> 1; choix = choix.filter(x => x >> 1 !== g); if (p < 0) choix.push(i); }
  else if (n === 1) choix = p >= 0 ? [] : [i];
  else if (p >= 0) choix.splice(p, 1); else choix.push(i);
  document.querySelectorAll('.rep').forEach(b => b.setAttribute('aria-pressed', choix.indexOf(+b.dataset.v) >= 0));
  const v = $('[data-a=valider]'); if (v) v.disabled = !complet(q);
}
function valider() {
  if (!S || corrige) return;
  const id = S.ids[S.i], q = question(id); clearInterval(minuteur); taire();
  S.rep[S.i] = choix.slice(); noter(id, juste(q, choix));
  if (S.corr) { corrige = true; sauver(); rendre(true); const e = $('#exp'); if (e) { e.focus({ preventScroll: true }); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
  else avancer();
}
function avancer() { S.i++; choix = []; corrige = false; if (S.i >= S.ids.length) terminer(); else { sauver(); rendre(); } }
function terminer() {
  clearInterval(minuteur); taire();
  if (!S || !S.ids.length) { S = null; st.encours = null; sauver(); aller('tests', true); return; }
  const th = {}; let ok = 0; S.ids.forEach((id, i) => { const q = question(id), j = juste(q, S.rep[i]); if (j) ok++; const t = th[q.k] = th[q.k] || [0, 0]; t[1]++; if (j) t[0]++; });
  const e = { ts: Date.now(), type: S.type, titre: S.titre, num: S.num || 0, ok, tot: S.ids.length, dur: Math.round((Date.now() - S.t0) / 1000), th, ids: S.ids, rep: S.rep };
  st.exams.push(e); const det = st.exams.filter(x => x.ids); det.slice(0, -12).forEach(x => { delete x.ids; delete x.rep; });
  if (S.lecon && ok / S.ids.length >= .7) st.lecons[S.lecon] = Date.now();
  st.encours = null; S = null; sauver(); aller('resultat-' + e.ts, true);
}
function demarrerChrono() {
  clearInterval(minuteur); if (!S || !S.chrono || corrige) return;
  const q = question(S.ids[S.i]), mots = (q.q + ' ' + (q.g || []).join(' ') + ' ' + q.r.map(r => r[0]).join(' ')).split(/\s+/).length;
  duree = (st.reg.temps + Math.min(20, Math.round(mots / 2.8))) * 1000; fin = Date.now() + duree;
  minuteur = setInterval(() => { if (!lecteurActif()) { clearInterval(minuteur); return; } const r = fin - Date.now(), b = $('#chrono'); if (b) { b.style.width = Math.max(0, 100 * r / duree) + '%'; b.className = r < 5000 ? 'vite' : ''; } if (r <= 0) valider(); }, 200);
}
function lire1() {
  if (!('speechSynthesis' in window) || !S) return; const q = question(S.ids[S.i]); taire();
  const t = q.g ? [q.q, q.g[0], 'A : ' + q.r[0][0], 'B : ' + q.r[1][0], q.g[1], 'C : ' + q.r[2][0], 'D : ' + q.r[3][0]] : [q.q].concat(q.r.map((r, i) => 'ABCD'[i] + ' : ' + (r[0] || 'image')));
  t.forEach(x => { const u = new SpeechSynthesisUtterance(x.replace(/\*\*/g, '')); u.lang = 'fr-FR'; const v = speechSynthesis.getVoices().find(y => /^fr/i.test(y.lang)); if (v) u.voice = v; speechSynthesis.speak(u); });
}
function taire() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* */ } }

function vResultat(ts) {
  const e = st.exams.find(x => String(x.ts) === ts); if (!e) return vTests();
  const exam = e.type === 'examen', recu = e.ok >= Math.ceil(e.tot * .875), fautes = e.ids ? e.ids.filter((id, i) => { const q = question(id); return q && !juste(q, e.rep[i]); }) : [];
  return `<div class="page"><header class="score ${recu ? 'recu' : 'rate'}"><h1 tabindex="-1">${exam ? (recu ? 'Examen réussi' : 'Examen non réussi') : esc(e.titre)}</h1><p><b>${e.ok}<small>/${e.tot}</small></b></p><span>${recu ? (exam ? 'Au-dessus du seuil de 35. Confirmez avec deux autres examens.' : 'Au niveau de l’examen.') : exam ? 'Il manque ' + pl(35 - e.ok, 'bonne réponse', 'bonnes réponses') + ' pour atteindre 35.' : 'L’examen demande 35 sur 40, soit 87 %.'} Durée : ${Math.floor(e.dur / 60)}\u00a0min ${String(e.dur % 60).padStart(2, '0')}.</span></header>
<div class="actions">${fautes.length ? `<button type="button" class="btn plein" data-a="refaire" data-v="${e.ts}">Refaire ${pl(fautes.length, 'question ratée', 'questions ratées')}</button>` : ''}<a class="btn ${fautes.length ? '' : 'plein'}" href="#tests">Autre série</a></div>
<h2>Par thème</h2><ul class="themes">${THEMES.filter(t => e.th[t.k]).map(t => { const x = e.th[t.k], a = pct(x[0], x[1]); return `<li><a href="#cours-${t.k}">${cart(t.k)}<span><b>${esc(t.nom)}</b>${barre(a, x[0] + ' sur ' + x[1])}<small>${x[0]} sur ${x[1]}</small></span></a></li>`; }).join('')}</ul>
${e.ids ? `<h2>Correction</h2><div class="correction">${e.ids.map((id, i) => ({ id, i, q: question(id) })).filter(x => x.q).sort((a, b) => juste(a.q, e.rep[a.i]) - juste(b.q, e.rep[b.i])).map(x => { const j = juste(x.q, e.rep[x.i]); return `<details data-corr="${esc(x.id)}" data-ts="${e.ts}" data-i="${x.i}"><summary class="${j ? 'ok' : 'ko'}">${ic(j ? 'ok' : 'fermer')}<span><span class="sr">${j ? 'Juste : ' : 'Faux : '}</span>${md(x.q.q)}</span></summary><div></div></details>`; }).join('')}</div>` : ''}</div>`;
}
function detailCorr(d) {
  const c = d.lastElementChild; if (c.innerHTML) return; const q = question(d.dataset.corr), e = st.exams.find(x => String(x.ts) === d.dataset.ts), r = (e.rep && e.rep[+d.dataset.i]) || [];
  c.innerHTML = `${q.visuel ? `<div class="vue">${scene(q.visuel)}</div>` : ''}<ul class="corr">${q.r.map((x, i) => `${q.g && i % 2 === 0 ? `<li class="gr">${md(q.g[i / 2])}</li>` : ''}<li class="${x[1] ? 'vrai' : r.indexOf(i) >= 0 ? 'faux' : ''}"><b>${'ABCD'[i]}</b> <span>${x[2] ? `<span class="mini">${psvg(x[2])}</span>` : md(x[0])}</span><small>${x[1] ? 'bonne réponse' : ''}${r.indexOf(i) >= 0 ? (x[1] ? ', ' : '') + 'cochée' : ''}</small></li>`).join('')}</ul><p>${md(q.exp)}</p>${q.lecon ? `<a href="#lecon-${q.lecon}">Relire la leçon « ${esc(LECON[q.lecon].titre)} »</a>` : ''}`;
}

/* ───────────── Boîte de dialogue ───────────── */
let retourFocus = null;
function dialogue(html, classe) { fermer(); retourFocus = document.activeElement; const d = document.createElement('div'); d.className = 'voile'; d.innerHTML = `<div class="boite ${classe || ''}" role="dialog" aria-modal="true" aria-labelledby="bt"><button type="button" class="rondb fermer" data-a="fermer" aria-label="Fermer">${ic('fermer')}</button>${html}</div>`; document.body.appendChild(d); document.body.classList.add('bloque'); const f = $('[data-focus]', d) || $('.fermer', d); f.focus(); }
function fermer() { const v = $('.voile'); if (!v) return; v.remove(); document.body.classList.remove('bloque'); if (retourFocus && document.contains(retourFocus)) retourFocus.focus(); }
const avis = (t, x) => dialogue(`<h2 id="bt">${esc(t)}</h2><p>${esc(x)}</p><div class="actions"><button type="button" class="btn plein" data-a="fermer" data-focus>Fermer</button></div>`);
const confirmer = (t, x, a, v, lab, non) => dialogue(`<h2 id="bt">${esc(t)}</h2><p>${esc(x)}</p><div class="actions"><button type="button" class="btn plein" data-a="fermer" data-focus>${non || "Annuler"}</button><button type="button" class="btn non" data-a="${a}" data-v="${esc(v)}">${esc(lab)}</button></div>`);
function fiche(code) { const p = PANI[code]; if (!p) return; const l = PAN.filter(x => !filtre.cat || filtre.cat === 'voyants' || x.cat === filtre.cat), i = l.indexOf(p), n = l[(i + 1) % l.length]; dialogue(`<div class="grand">${psvg(code)}</div><h2 id="bt">${esc(p.nom)}</h2><p>${md(p.desc)}</p>${p.astuce ? `<p class="mnemo"><b>Astuce :</b> ${md(p.astuce)}</p>` : ''}<p class="petit">${esc((CATS.find(c => c[0] === p.cat) || ['', ''])[1])}${codeAff(p.code) ? ', code ' + esc(codeAff(p.code)) : ''}</p>${i >= 0 && l.length > 1 ? `<div class="actions"><button type="button" class="btn" data-a="fiche" data-v="${n.code}">Suivant : ${esc(n.nom)}</button></div>` : ''}`, 'fichep'); }
function ficheV(code) { const v = VOYI[code]; if (!v) return; dialogue(`<div class="grand">${vsvg(code)}</div><h2 id="bt">${esc(v.nom)}</h2><p>${md(v.desc)}</p><p class="mnemo"><b>Que faire :</b> ${md(v.action)}</p>`, 'fichep'); }

/* ───────────── Routage ───────────── */
function route() { const h = decodeURIComponent(location.hash.slice(1)) || 'accueil', m = h.match(/^(cours|lecon|cartes|resultat)-(.+)$/); return m ? [m[1], m[2]] : [h, '']; }
const VUES = { accueil: vAccueil, cours: a => TH[a] ? vTheme(a) : vCours(), lecon: vLecon, tests: vTests, panneaux: vPanneaux, astuces: vAstuces, chiffres: vChiffres, outils: vOutils, 'jour-j': vJourJ, cartes: a => a === 'panneaux' || a === 'tout' || TH[a] ? vCartes(a) : vCartes('tout'), suivi: vSuivi, serie: vSerie, resultat: vResultat };
const ONGLET = { lecon: 'cours', cartes: 'cours', serie: 'tests', resultat: 'tests', chiffres: 'astuces', outils: 'astuces', 'jour-j': 'astuces' };
const NAV = [['accueil', 'Accueil'], ['cours', 'Cours'], ['tests', 'Tests'], ['panneaux', 'Panneaux'], ['astuces', 'Astuces'], ['suivi', 'Suivi']];
function aller(h, remplace) { if ('#' + h === location.hash || (h === 'accueil' && !location.hash)) { rendre(); return; } if (remplace) { try { location.replace('#' + h); return; } catch (e) { /* */ } } location.hash = h; }
function rendre(garder) {
  const r = route(), v = VUES[r[0]] || vAccueil, y = window.pageYOffset;
  if (r[0] !== 'serie') { clearInterval(minuteur); taire(); if (S && corrige) { S.i++; corrige = false; choix = []; if (S.i >= S.ids.length) { terminer(); return; } st.encours = S; sauver(); } S = null; }
  if (r[0] !== 'cartes') paquet = null;
  const html = v(r[1]); if (!html) return;
  document.documentElement.style.fontSize = 100 * st.reg.taille + '%';
  $('#vue').innerHTML = html; document.body.classList.toggle('enserie', r[0] === 'serie' && !!S);
  const o = ONGLET[r[0]] || r[0]; $('#nav').innerHTML = NAV.map(n => `<a href="#${n[0]}" ${o === n[0] ? 'aria-current="page"' : ''}>${ic(n[0])}<span>${n[1]}</span></a>`).join('');
  majOutils();
  if (garder) window.scrollTo(0, y); else { window.scrollTo(0, 0); const h = $('#vue h1'); if (h && pret) h.focus({ preventScroll: true }); }
  if (r[0] === 'serie' && S && !garder) { demarrerChrono(); if (st.reg.voix) lire1(); }
}
let pret = false;

/* ───────────── Actions ───────────── */
const ACT = {
  jour: () => lancer({ type: 'serie', titre: 'Série du jour', ids: serieDuJour(), corr: 1 }),
  examen: v => v === 'alea' ? lancer({ type: 'examen', titre: 'Examen blanc', ids: examenAlea(), chrono: 1 }) : lancer({ type: 'examen', titre: 'Examen blanc ' + v, num: +v, ids: examenFixe(+v), chrono: 1 }),
  theme: k => { const t = numJour(), l = melange(TH[k].d.questions.map(q => q.id)), p = i => { const x = st.q[i]; return !x ? 1 : !x.l ? 0 : x.d <= t ? 2 : 3; }; lancer({ type: 'serie', titre: TH[k].nom, ids: l.sort((a, b) => p(a) - p(b)).slice(0, 20), corr: 1 }); },
  lecon: id => lancer({ type: 'serie', titre: LECON[id].titre, lecon: id, ids: TH[LECON[id].k].d.questions.filter(q => q.lecon === id).map(q => q.id), corr: 1 }),
  erreurs: k => { const e = melange(erreurs(k || null)).slice(0, 40); if (e.length) lancer({ type: 'serie', titre: 'Mes erreurs', ids: e, corr: 1 }); else avis('Aucune erreur en attente', 'Les questions ratées apparaîtront ici jusqu’à ce que vous les réussissiez.'); },
  pieges: () => lancer({ type: 'serie', titre: 'Questions pièges', ids: melange(Object.keys(Q).filter(i => Q[i].diff === 3)).slice(0, 20), corr: 1 }),
  express: () => lancer({ type: 'serie', titre: 'Express', ids: examenAlea().slice(0, 10), corr: 1, chrono: 1 }),
  panneaux: v => { if (v === 'filtre' && filtre.cat === 'voyants') { ACT.voyants(); return; } lancer({ type: 'serie', titre: 'Quiz panneaux', ids: quizPanneaux(20, v === 'filtre' ? filtre.cat : ''), corr: 1 }); },
  voyants: () => lancer({ type: 'serie', titre: 'Quiz voyants', ids: melange(VOY).slice(0, 15).map(v => 'vn:' + v.code), corr: 1 }),
  refaire: ts => { const e = st.exams.find(x => String(x.ts) === ts); lancer({ type: 'serie', titre: 'Mes fautes', ids: e.ids.filter((id, i) => { const q = question(id); return q && !juste(q, e.rep[i]); }), corr: 1 }); },
  reprendre: () => { S = null; aller('serie'); },
  rep: v => basculer(+v), valider, suivante: avancer, lireq: lire1,
  quitter: () => confirmer('Quitter la série ?', S && S.type === 'examen' ? 'L’examen est mis en pause. Vous pourrez le reprendre depuis l’accueil, à la question en cours.' : 'Vous pourrez la reprendre depuis l’accueil.', 'sortir', '', 'Quitter', 'Continuer'),
  sortir: () => { fermer(); aller('tests'); },
  lue: id => { st.lecons[id] = Date.now(); sauver(); rendre(true); }, nonlue: id => { delete st.lecons[id]; sauver(); rendre(true); },
  fiche, fichev: ficheV, fermer,
  cat: v => { filtre.cat = v; document.querySelectorAll('[data-a=cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('#grille').innerHTML = grillePanneaux(); },
  genre: v => { genre = v; rendre(true); },
  tourner: () => { paquet.dos = true; rendre(true); const b = $('.btn.oui'); if (b) b.focus({ preventScroll: true }); },
  carte: v => { noter(paquet.l[paquet.i], v === '1'); if (v === '1') paquet.ok++; paquet.i++; paquet.dos = false; sauver(); rendre(true); },
  paquet: () => { const p = paquet.p; paquet = null; vCartes(p); rendre(); },
  sol: v => { simu.sol = v; presse('sol', v); majOutils(); }, reac: v => { simu.reac = +v; presse('reac', v); majOutils(); },
  copier: () => { const t = JSON.stringify(Object.assign({}, st, { exams: st.exams.map(e => { const c = Object.assign({}, e); delete c.ids; delete c.rep; return c; }), encours: null })); const dit = m => { const e = $('#msg'); if (e) e.textContent = m; }; const secours = () => dialogue(`<h2 id="bt">Copier ma progression</h2><p>Sélectionnez tout le texte et copiez-le.</p><label class="sr" for="ta">Progression</label><textarea id="ta" rows="6" readonly data-focus>${esc(t)}</textarea>`); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => dit('Progression copiée. Collez-la dans une note ou un message pour l’autre téléphone.'), secours); else secours(); },
  importer: () => dialogue('<h2 id="bt">Coller une progression</h2><p>Collez le texte copié depuis l’autre appareil. Les deux progressions seront réunies.</p><label class="sr" for="ti">Progression</label><textarea id="ti" rows="6" data-focus></textarea><p class="erreur" id="tie" role="alert"></p><div class="actions"><button type="button" class="btn plein" data-a="importer2">Réunir</button></div>'),
  importer2: () => { const d = lire($('#ti').value.trim()); if (!d) { $('#tie').textContent = 'Ce texte n’est pas une progression complète. Recopiez-le en entier.'; return; } st = fusion(st, d); sauver(); fermer(); rendre(true); $('#msg').textContent = 'Les deux progressions sont réunies.'; },
  effacer: () => confirmer('Tout effacer ?', 'Réponses, leçons lues et examens blancs seront supprimés sur cet appareil et sur votre compte s’il est relié. Copiez d’abord votre progression si vous hésitez.', 'effacer2', '', 'Tout effacer'),
  effacer2: () => { const reg = st.reg; st = VIDE(); st.reg = reg; st.raz = Date.now(); sauver(); fermer(); rendre(); },
  partager: () => {
    const u = adresse(), dit = m => { const e = $('#lien'); if (e) e.textContent = m; };
    const copie = () => { const non = () => dit('Lien à copier : ' + u); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(() => dit('Lien copié : ' + u), non); else non(); };
    if (navigator.share) navigator.share({ title: 'Code de poche', text: 'Cours, examens blancs et panneaux pour préparer le code de la route.', url: u }).catch(e => { if (e && e.name !== 'AbortError') copie(); }); else copie();
  },
  installer: () => { if (invite) { invite.prompt(); invite = null; } }
};
const presse = (a, v) => document.querySelectorAll(`[data-a=${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));

document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('voile')) { fermer(); return; }
  const b = e.target.closest('[data-a]'); if (b && !b.disabled && ACT[b.dataset.a]) { ACT[b.dataset.a](b.dataset.v); return; }
  const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); rendre(); }
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'mesure') return; const t = Array.from(e.target.querySelectorAll('[name=t]:checked')).map(x => x.value); if (!t.length) { $('#merr').textContent = 'Choisissez au moins un thème.'; return; } let ids = []; t.forEach(k => { ids = ids.concat(TH[k].d.questions.map(q => q.id)); }); lancer({ type: 'serie', titre: 'Série sur mesure', ids: melange(ids).slice(0, +$('#mn').value), corr: +$('#mc').value, chrono: +$('#mh').value }); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'rp') { filtre.txt = t.value; $('#grille').innerHTML = grillePanneaux(); } if (t.id === 'o-va' || t.id === 'o-vs') majOutils(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.coche) { st.coches[t.dataset.coche] = t.checked ? 1 : 0; sauver(); }
  const m = { 'r-date': ['date', x => x.value], 'r-obj': ['objectif', x => +x.value], 'r-temps': ['temps', x => +x.value], 'r-taille': ['taille', x => +x.value], 'r-voix': ['voix', x => x.checked] }[t.id];
  if (m) { st.reg[m[0]] = m[1](t); sauver(); if (t.id === 'r-taille') document.documentElement.style.fontSize = 100 * st.reg.taille + '%'; if (t.id === 'r-date') rendre(true); }
});
document.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.corr && e.target.open) detailCorr(e.target); }, true);
document.addEventListener('keydown', e => {
  const v = $('.voile');
  if (v) { if (e.key === 'Escape') fermer(); if (e.key === 'Tab') { const f = Array.from(v.querySelectorAll('button,textarea,a')), a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } } return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'carte') { e.preventDefault(); ACT.tourner(); return; }
  if (!lecteurActif() || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'abcd'.indexOf(e.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(e.key.toLowerCase()) : '1234'.indexOf(e.key), q = question(S.ids[S.i]);
  if (e.key.length === 1 && i >= 0 && i < q.r.length && !corrige) basculer(i);
  else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); if (corrige) avancer(); else if (complet(q)) valider(); }
});
window.addEventListener('hashchange', () => { fermer(); rendre(); });

rendre(); pret = true; synchroniser();
window.CodeDePoche = { Q, PROCHES, examenAlea, quizPanneaux, LECON, question, examenFixe, nbExamens, juste, fusion };
if ('serviceWorker' in navigator && !dansCadre && window.PWA && location.protocol === 'https:' || (window.PWA && location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js'); } catch (e) { /* */ } }
}());
