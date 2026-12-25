/* Les Bousquetaires — application. Script classique, ES2018, sans dépendance. */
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
const ico = c => { try { return window.Illus.icone(c); } catch (e) { return ''; } };
const vsvg = c => { try { return window.Illus.voyant(c); } catch (e) { return ''; } };
const IC = {
  accueil: '<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  cours: '<path d="M4 5.5c3-1.2 5.500-1 8 .8 2.500-1.800 5-2 8-.8v13c-3-1.200-5.500-1-8 .8-2.500-1.800-5-2-8-.8z"/><path d="M12 6.300v13"/>',
  tests: '<rect x="4" y="3.500" width="16" height="17" rx="2"/><path d="m7.500 8.500 1.300 1.300 2.200-2.500M13.500 8.700h3.500M7.500 15l1.300 1.300 2.200-2.500M13.500 15.200h3.500"/>',
  panneaux: '<path d="M12 3.500 21 19H3z" stroke-linejoin="round"/><path d="M12 9v4.500M12 16v.2"/>',
  astuces: '<path d="M9 17.500h6M10 20.500h4M8.700 14.500A6 6 0 1 1 15.300 14.500c-.6.6-.8 1.500-.8 3h-5c0-1.500-.2-2.400-.8-3z"/>',
  suivi: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  feu: '<path d="M12 21c-4 0-6.500-2.600-6.500-6.200 0-3.300 2.200-4.800 3.500-7 .7 1.200 1.200 1.800 2 2.200C10.800 7 11.700 4.500 14 3c0 3.500 4.500 5.800 4.500 11.500C18.500 18.400 16 21 12 21z"/>',
  jouer: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',
  duel: '<path d="M4 4l11.500 11.500M20 4 8.500 15.500M13 18l5-5M11 18l-5-5M16.500 16.500 20 20M7.500 16.500 4 20"/>',
  memo: '<path d="M6 3.500h12v17l-6-4-6 4z"/>',
  boucle: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4"/>',
  route: '<path d="M8 21c0-5 9-5 9-9.500S8 8 8 3"/><circle cx="8" cy="3.800" r="1.500" fill="currentColor"/><path d="M4 21h8"/>',
  moi: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4.500 3.700-6.500 7.500-6.500s6.700 2 7.500 6.500"/>',
  loupe: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
  cartes: '<rect x="3.500" y="7" width="12" height="14" rx="2"/><path d="M8 4h10.500a2 2 0 0 1 2 2v11"/>',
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
const VIDE = () => ({ v: 1, raz: 0, maj: 0, q: {}, lecons: {}, exams: [], jours: {}, coches: {}, reg: { objectif: 20, temps: 20, voix: false, date: '', taille: 1, mode: '', vu: 0 }, encours: null, lecture: null });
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
const barre = (v, t) => `<span class="barre" role="img" aria-label="${esc(t || v + ' %')}"><i style="width:${v}%"></i></span>`;
const retour = (h, t) => `<a class="retour" href="#${h}">${ic('retour')}${esc(t)}</a>`;
const tete = (t, s, r) => `<header class="tete">${r || ''}<h1 tabindex="-1">${esc(t)}</h1>${s ? `<p class="chapeau">${md(s)}</p>` : ''}</header>`;
function blocs(l) {
  return l.map(b => {
    if (b.t === 'h') return `<h2>${md(b.x)}</h2>`;
    if (b.t === 'p') return `<p>${md(b.x)}</p>`;
    if (b.t === 'ul' || b.t === 'ol') return `<${b.t}>${b.x.map(x => `<li>${md(x)}</li>`).join('')}</${b.t}>`;
    if (b.t === 'tab') return b.img ? imagier(b) : tableau(b.tete, b.lignes);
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
/* tableau dont chaque ligne a son dessin : une rangée de fiches, plus facile à retenir */
const imagier = b => `<ul class="imagier">${b.lignes.map((r, i) => `<li><span class="im">${b.img[i] ? dessin(b.img[i]) : ''}</span><span><b>${md(String(r[0]))}</b>${r.slice(1).map((x, k) => k ? `<small>${esc(b.tete[k + 1].replace(/ \?$/, ''))} : ${md(String(x))}</small>` : `<span>${md(String(x))}</span>`).join('')}</span></li>`).join('')}</ul>`;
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

/* Codes officiels quand notre code interne diffère ; vide = pas de code affiché. */
const OFFICIEL = { C30: 'C29b', E45: 'E41', CE15e: 'CE15g', ID1: '', R22: 'R23', R25: 'R12', COVOIT: '', SR3: 'SR3a', 'R11-oc': 'R11', 'R11-rouge': 'R11', 'R11-orange': 'R11', 'R11-vert': 'R11', 'R17-stop': 'R17', 'R17-va': 'R17', 'R21-croix': 'R21', 'R21-fleche': 'R21', 'R21-oblique': 'R21' };
const codeAff = c => OFFICIEL[c] != null ? OFFICIEL[c] : c;
let filtre = { cat: '', txt: '' };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
function grillePanneaux() {
  if (filtre.cat === 'voyants') return VOY.filter(v => norm(v.nom + ' ' + v.desc).includes(norm(filtre.txt))).map(vigV).join('') || '<p>Aucun voyant ne correspond.</p>';
  const m = norm(filtre.txt).split(/\s+/).filter(Boolean);
  const l = PAN.filter(p => (!filtre.cat || p.cat === filtre.cat) && m.every(x => norm(codeAff(p.code) + ' ' + p.nom + ' ' + p.desc).includes(x)));
  return l.map(vigP).join('') || '<p>Aucun panneau ne correspond. Essayez un mot plus court.</p>';
}
function vPanneaux() {
  return `<div class="page large">${tete('Panneaux', PAN.length + ' signaux et ' + VOY.length + ' voyants. Touchez-en un pour lire sa règle.', retour('memo', 'Mémo'))}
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
  return `<div class="page">${tete('Astuces', 'Moyens mnémotechniques, pièges et chiffres à garder en tête.', retour('memo', 'Mémo'))}
<div class="puces defile" role="group" aria-label="Type d’astuce">${[['', 'Toutes'], ['memo', 'Mnémotechniques'], ['piege', 'Pièges'], ['chiffre', 'Chiffres'], ['methode', 'Méthode']].map(g => `<button type="button" data-a="genre" data-v="${g[0]}" aria-pressed="${genre === g[0]}">${g[1]}</button>`).join('')}</div>
<div class="astuces">${ASTUCES.filter(a => !genre || a.genre === genre).map(carteAstuce).join('')}</div></div>`;
}
function vChiffres() {
  return `<div class="page">${tete('Chiffres clés', 'La fiche à relire juste avant un examen blanc.', retour('memo', 'Mémo'))}
<h2>Vitesses maximales (km/h)</h2>${tableau(['Route', 'Sec', 'Pluie', 'Probatoire'], [['Autoroute', '130', '110', '110'], ['2 chaussées séparées', '110', '100', '100'], ['2 voies dans mon sens, sans séparateur', '90', '80', '80'], ['Double sens', '80 (90 si signalé)', '80', '80'], ['Agglomération', '50', '50', '50']])}<p>Visibilité inférieure à 50 m : **50 km/h partout**.</p>
<h2>Distances</h2>${tableau(['Vitesse', 'En 1 s', 'Sécurité (2 s)', 'Arrêt sur sec*'], [50, 80, 90, 110, 130].map(v => [v + ' km/h', Math.round(v / 3.6) + ' m', Math.round(v / 1.8) + ' m', v * v / 100 + ' m']))}<p class="petit">* Calcul mental : dizaines de la vitesse multipliées par elles-mêmes. Sur sol mouillé, multipliez par 1,5.</p>
<h2>Dépassement d’un piéton, vélo ou trottinette</h2><p class="chiffre"><b>1<small> m</small></b><span>en agglomération</span></p><p class="chiffre"><b>1,50<small> m</small></b><span>hors agglomération</span></p>
<h2>Alcool</h2>${tableau(['Conducteur', 'Interdit à partir de', 'Air expiré'], [['Permis probatoire ou apprenti', '0,2 g/L', '0,10 mg/L'], ['Autres conducteurs', '0,5 g/L', '0,25 mg/L'], ['Délit pour tous', '0,8 g/L', '0,40 mg/L']])}
<h2>Points retirés</h2>${tableau(['Infraction', 'Points'], [['Alcool, stupéfiants', '6'], ['Refus de priorité à un piéton', '6'], ['Excès de 50 km/h ou plus (délit)', '6'], ['Stop, feu rouge, sens interdit, refus de priorité', '4'], ['Excès de 40 à 49 km/h', '4'], ['Téléphone tenu en main, oreillette', '3'], ['Ceinture, ligne continue franchie, distance de sécurité', '3'], ['Excès de 30 à 39 km/h', '3'], ['Excès de 20 à 29 km/h', '2'], ['Excès de 5 à 19 km/h, ligne continue chevauchée', '1'], ['Excès de moins de 5 km/h', '0']])}
<h2>Permis probatoire</h2>${tableau(['', 'Classique', 'Conduite accompagnée'], [['Durée', '3 ans', '2 ans'], ['Points au départ', '6', '6'], ['Gain par an sans infraction', '+ 2', '+ 3']])}
<h2>Numéros d’urgence</h2>${tableau(['Numéro', 'Service'], [['112', 'Toutes urgences, partout en Europe'], ['15', 'SAMU'], ['18', 'Pompiers'], ['17', 'Police ou gendarmerie'], ['114', 'Par SMS, si je ne peux pas entendre ou parler']])}
<h2>Véhicule</h2>${tableau(['Élément', 'Valeur'], [['Usure des pneus', '1,6 mm minimum'], ['Contrôle technique', 'Avant 4 ans, puis tous les 2 ans'], ['Contre-visite', 'Sous 2 mois'], ['Constat amiable', '5 jours ouvrés'], ['Déclaration de vol', '2 jours ouvrés'], ['Roue galette', '80 km/h maximum']])}</div>`.replace(/<p>Visibilité.*?<\/p>/, m => m.replace(/\*\*(.+?)\*\*/, '<strong>$1</strong>'));
}
const vOutils = () => `<div class="page">${tete('Simulateurs', 'Faites varier la vitesse et regardez ce qui change.', retour('memo', 'Mémo'))}${outil('distance-arret')}${outil('distance-securite')}</div>`;
function vJourJ() {
  return `<div class="page">${tete('Réussir le jour J', 'De l’inscription à la dernière question.', retour('memo', 'Mémo'))}
<h2>S’inscrire</h2><ol><li>Obtenez votre numéro **NEPH** : l’auto-école s’en charge, ou faites la demande en ligne sur le site France Titres (ANTS).</li><li>Choisissez un centre agréé : La Poste, SGS, Dekra, Pearson Vue ou Bureau Veritas.</li><li>Payez **30 €** par passage. L’inscription ferme au plus tard la veille.</li><li>Dès **15 ans** en conduite accompagnée, **16 ans** sinon.</li></ol>
<h2>L’épreuve</h2><p>40 questions sur tablette avec casque. Comptez environ 20 secondes de réflexion par question, un peu plus avec une vidéo. Certaines questions ont plusieurs bonnes réponses : le nombre attendu est indiqué. Il faut **35 bonnes réponses**, puis le code reste valable **5 ans**, dans la limite de **5 épreuves pratiques**.</p>
<h2>Lire une question en 4 temps</h2><ol><li>**La question d’abord.** Repérez le verbe : « je peux », « je dois », « il est conseillé ». Pouvoir n’est pas devoir.</li><li>**Le décor.** Ville ou campagne, sec ou mouillé, jour ou nuit : cela change la vitesse, les feux et les distances.</li><li>**Les indices.** Panneaux, marquage au sol, rétroviseur, compteur, voyants, clignotants des autres.</li><li>**Chaque réponse séparément.** Dites vrai ou faux pour A, puis B, puis C, puis D.</li></ol>
<h2>Ma liste</h2>${COCHES.map(g => `<fieldset class="coches"><legend>${g[1]}</legend>${g[2].map((x, i) => `<label><input type="checkbox" id="k-${g[0]}-${i}" data-coche="${g[0]}-${i}" ${st.coches[g[0] + '-' + i] ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</fieldset>`).join('')}
<h2>En cas d’échec</h2><p>Une nouvelle inscription suffit, au même tarif. Votre résultat indique les thèmes à retravailler : composez une série avec ceux-là dans « S’entraîner ».</p></div>`.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/* Cartes mémoire */
function cartesDe(p) { if (p === 'panneaux') return PAN.map(x => 'p:' + x.code); if (p === 'tout') return Object.keys(CARTE).map(i => 'c:' + i); return TH[p] ? TH[p].d.cartes.map(c => 'c:' + c.id) : []; }
let paquet = null;
function vCartes(p) {
  if (!paquet || paquet.p !== p) { const t = numJour(), l = melange(cartesDe(p)), r = i => { const x = st.q[i]; return !x ? 1 : x.d <= t ? 0 : 2; }; paquet = { p, l: l.filter(i => r(i) < 2).sort((a, b) => r(a) - r(b)).slice(0, 20), i: 0, ok: 0, dos: false }; }
  const k = paquet, titre = p === 'panneaux' ? 'Cartes panneaux' : p === 'tout' ? 'Cartes mémoire' : 'Cartes : ' + TH[p].nom, r = p === 'panneaux' ? retour('panneaux', 'Panneaux') : p === 'tout' ? retour('memo', 'Mémo') : retour('cours-' + p, TH[p].nom);
  if (k.i >= k.l.length) return `<div class="page">${tete(titre, k.l.length ? 'Paquet terminé : ' + k.ok + ' sur ' + k.l.length + ' sues.' : 'Rien à revoir aujourd’hui dans ce paquet. Les cartes sues reviennent après 1, 3, 7, 15 puis 30 jours.', r)}<div class="actions">${k.l.length ? '<button type="button" class="btn plein" data-a="paquet">Continuer</button>' : ''}<button type="button" class="btn ${k.l.length ? '' : 'plein'}" data-a="jour">Série du jour</button></div></div>`;
  const id = k.l[k.i], ps = id[0] === 'p' ? PANI[id.slice(2)] : null, c = ps ? null : CARTE[id.slice(2)];
  return `<div class="page">${tete(titre, 'Carte ' + (k.i + 1) + ' sur ' + k.l.length, r)}<div class="carte ${k.dos ? 'dos' : ''}" id="carte" ${k.dos ? '' : 'role="button" tabindex="0" data-a="tourner"'}>${ps ? psvg(ps.code) : `<p class="recto">${md(c.r)}</p>`}${k.dos ? `<p class="verso">${ps ? '<b>' + esc(ps.nom) + '</b><br>' + md(ps.desc) : md(c.v)}</p>` : ''}</div>
<div class="actions deux">${k.dos ? '<button type="button" class="btn non" data-a="carte" data-v="0">À revoir</button><button type="button" class="btn oui" data-a="carte" data-v="1">Je savais</button>' : '<button type="button" class="btn plein" data-a="tourner">Voir la réponse</button>'}</div></div>`;
}

/* ───────────── Le parcours : 12 étapes, chaque leçon une seule fois ───────────── */
/* [leçon, dessin (p: panneau, v: voyant, i: illustration), titre court] */
const ETAPES = [
  { t: 'Lire la route', s: 'Panneaux, lignes, feux', l: [['L-01', 'p:A1a', 'Lire les panneaux'], ['L-02', 'p:C28', 'Les lignes au sol'], ['L-03', 'p:R11-vert', 'Feux et agents'], ['R-06', 'p:B30', 'Routes et zones']] },
  { t: 'Qui passe en premier ?', s: 'Priorités, giratoires, piétons', l: [['L-04', 'p:AB1', 'Les priorités'], ['L-05', 'p:AB25', 'Les giratoires'], ['U-01', 'p:C20a', 'Les piétons'], ['U-02', 'p:B22a', 'Vélos et trottinettes']] },
  { t: 'À la bonne vitesse', s: 'Limites, distances, virages', l: [['L-06', 'p:B14', 'Les vitesses'], ['L-07', 'p:B17', 'Les distances de sécurité'], ['C-04', 'i:lunettes', 'Voir et réagir'], ['R-04', 'p:A1d', 'Virages et adhérence']] },
  { t: 'Dépasser et stationner', s: 'Dépassement, motos, camions', l: [['L-08', 'p:B3', 'Dépasser'], ['U-03', 'i:casque-motard', 'Les motos'], ['U-04', 'p:B8', 'Camions, bus et trams'], ['L-09', 'p:C1a', 'S’arrêter et stationner']] },
  { t: 'En forme pour conduire', s: 'Alcool, fatigue, téléphone', l: [['C-01', 'i:alcool', 'L’alcool'], ['C-02', 'p:B1', 'Les stupéfiants'], ['C-03', 'i:fatigue', 'Fatigue et médicaments'], ['C-05', 'i:telephone', 'Téléphone et écrans'], ['C-06', 'i:covoiturage', 'Émotions et passagers']] },
  { t: 'Nuit, pluie et neige', s: 'Quand la route se complique', l: [['R-01', 'v:feux-croisement', 'Conduire la nuit'], ['R-02', 'v:brouillard-av', 'Pluie, brouillard, vent'], ['R-03', 'p:B26', 'Neige et montagne'], ['R-05', 'p:C111', 'Tunnels et travaux'], ['U-05', 'p:A15b', 'Urgences et animaux']] },
  { t: 'Sur les grands axes', s: 'Autoroute, voyage, remorque', l: [['L-10', 'p:C207', 'L’autoroute'], ['U-06', 'p:B15', 'Rester courtois'], ['D-05', 'i:remorque', 'Charger et remorquer'], ['E-05', 'i:transports', 'Préparer son trajet']] },
  { t: 'Prendre le volant', s: 'S’installer, passagers, portières', l: [['P-01', 'v:porte', 'Avant de partir'], ['P-02', 'i:poste-conduite', 'S’installer'], ['P-03', 'p:A13a', 'Les passagers'], ['S-03', 'i:siege-enfant', 'Les sièges enfants'], ['P-04', 'i:portiere', 'Quitter la voiture']] },
  { t: 'Sous le capot', s: 'Voyants, pneus, freins', l: [['M-01', 'v:moteur', 'Les voyants'], ['M-02', 'v:huile', 'Moteur et niveaux'], ['M-03', 'v:pneu', 'Les pneus'], ['M-04', 'v:feux-route', 'Les feux de la voiture'], ['M-05', 'v:frein', 'Freins et entretien']] },
  { t: 'Protéger et secourir', s: 'Ceinture, airbags, premiers gestes', l: [['S-01', 'v:ceinture', 'Ceinture et airbags'], ['S-04', 'v:airbag', 'Pendant un choc'], ['S-02', 'v:abs', 'Les aides à la conduite'], ['A-01', 'i:triangle-gilet', 'Protéger'], ['A-02', 'p:CE2a', 'Alerter'], ['A-03', 'i:pls', 'Secourir'], ['A-04', 'p:A14', 'Les gestes interdits']] },
  { t: 'Conduire plus propre', s: 'Éco-conduite, électrique, ZFE', l: [['E-01', 'i:eco-conduite', 'Consommer moins'], ['E-02', 'p:B56', 'Pollution et ZFE'], ['E-03', 'i:borne-recharge', 'Quel moteur choisir ?'], ['E-04', 'v:essence', 'Entretenir et économiser']] },
  { t: 'En route vers le permis', s: 'Points, papiers, conduite', l: [['D-01', 'i:permis', 'Le permis à points'], ['D-02', 'p:SR3', 'Les sanctions'], ['D-03', 'i:carte-grise', 'Les papiers'], ['D-04', 'i:constat', 'Le constat'], ['D-06', 'i:regulateur-volant', 'La conduite, après le code']] }
];
/* PLAN : la suite des arrêts. Un duel termine chaque étape, un examen blanc toutes les quatre étapes. */
const PLAN = [], INFO = {};
ETAPES.forEach((e, n) => {
  e.n = n; e.a = [];
  e.l.forEach(x => { const a = { t: 'lecon', id: x[0], d: x[1], nom: x[2], n, h: 'etape-' + x[0] }; INFO[x[0]] = a; e.a.push(a); PLAN.push(a); });
  const b = { t: 'duel', num: n + 1, nom: 'Le duel', n, h: 'duel-' + (n + 1) }; e.a.push(b); PLAN.push(b);
  if (n % 4 === 3) { const x = { t: 'examen', num: (n + 1) / 4, nom: 'Examen blanc ' + (n + 1) / 4, n, h: 'blanc-' + (n + 1) / 4 }; e.a.push(x); PLAN.push(x); }
});
const meilleur = (type, num) => st.exams.filter(e => e.type === type && e.num === num).reduce((m, e) => Math.max(m, e.ok / e.tot), -1);
const fait = a => a.t === 'lecon' ? !!st.lecons[a.id] : a.t === 'duel' ? meilleur('duel', a.num) >= .7 : meilleur('examen', a.num) >= 0;
const courant = () => PLAN.find(a => !fait(a)) || null;
const idsDuel = num => { const l = ETAPES[num - 1].l.map(x => x[0]), c = melange(Object.keys(Q).filter(i => l.indexOf(Q[i].lecon) >= 0)), p = i => { const x = st.q[i]; return !x ? 1 : !x.l ? 0 : 2 + x.b; }; return melange(c.sort((a, b) => p(a) - p(b)).slice(0, 10)); };
const dessin = d => d[0] === 'p' ? psvg(d.slice(2)) : d[0] === 'v' ? vsvg(d.slice(2)) : d[0] === 'l' ? window.Carte.ligne(d.slice(2)) : ico(d.slice(2));

/* ───────────── Leçon découpée en écrans : une idée, puis une question ───────────── */
const poidsBloc = b => b.t === 'scene' || b.t === 'outil' ? 420 : b.t === 'tab' ? 120 + (b.img ? 75 : 60) * b.lignes.length : b.t === 'panneaux' || b.t === 'voyants' ? 100 + 40 * b.codes.length : b.t === 'ul' || b.t === 'ol' ? b.x.join(' ').length + 30 * b.x.length : b.t === 'chiffre' ? 120 : (b.x || '').length;
function idees(l) {
  const sec = []; let s = null;
  l.blocs.forEach(b => { if (b.t === 'h') { s = { t: b.x, b: [] }; sec.push(s); } else { if (!s) { s = { t: 'Pour commencer', b: [] }; sec.push(s); } s.b.push(b); } });
  const out = [];
  sec.forEach((x, n) => {
    let c = { n, t: x.t, b: [], p: 0 }; const l0 = [c];
    x.b.forEach((b, i) => { const p = poidsBloc(b), gros = p >= 300, court = i === x.b.length - 1 && p < 170; if (c.b.length && !court && !(!c.gros && c.b.length === 1 && c.p < 330) && (c.p + p > 760 || (gros && c.gros))) { c = { n, t: x.t, b: [], p: 0, suite: 1 }; l0.push(c); } c.b.push(b); c.p += p; if (gros) c.gros = 1; });
    l0.forEach(y => { const i = y.b.findIndex(b => b.t === 'scene'); if (i > 0) y.b.unshift(y.b.splice(i, 1)[0]); if (y.b.length) out.push(y); });
  });
  return out;
}
const VIDES = new Set('avec sans dans pour plus moins tout tous toute toutes elle elles nous vous leur leurs cette sont est les des une que qui pas sur par mon mes son ses aux ces peut dois doit fait faire même bien être quand comme mais donc puis entre après avant'.split(' '));
const mots = t => norm(String(t)).split(/[^a-z0-9]+/).filter(m => m.length > 2 && !VIDES.has(m)).map(m => m.length > 5 ? m.slice(0, 5) : m);
/* rattache chaque question à l'idée dont le texte lui ressemble le plus */
function pasLecon(id) {
  const l = LECON[id], ec = idees(l), qs = TH[l.k].d.questions.filter(q => q.lecon === id), ns = ec[ec.length - 1].n + 1;
  const sac = []; for (let n = 0; n < ns; n++) { const m = new Set(); ec.filter(e => e.n === n).forEach(e => { mots(e.t + ' ' + JSON.stringify(e.b)).forEach(x => m.add(x)); }); sac.push(m); }
  const par = sac.map(() => []);
  qs.forEach(q => { const m = Array.from(new Set(mots([q.q, q.exp].concat(q.g || [], q.r.map(r => r[0])).join(' ')))); let bs = -1, bn = ns - 1; sac.forEach((s, n) => { const v = m.reduce((a, x) => a + (s.has(x) ? 1 / sac.filter(o => o.has(x)).length : 0), 0) / Math.sqrt(20 + s.size); if (v > bs) { bs = v; bn = n; } }); par[bn].push({ id: q.id, v: bs - (q.diff === 3 ? 1 : 0) }); });
  par.forEach(p => p.sort((a, b) => b.v - a.v));
  const pris = par.map(() => []); let tot = 0; for (let tour = 0; tour < 3 && tot < 6; tour++) par.forEach((p, n) => { if (tot < 6 && p[tour]) { pris[n].push(p[tour].id); tot++; } });
  const pas = [{ t: 'debut' }];
  ec.forEach((e, i) => { pas.push({ t: 'idee', e }); if (!ec[i + 1] || ec[i + 1].n !== e.n) pris[e.n].forEach(q => pas.push({ t: 'q', id: q })); });
  return pas;
}
let E = null; /* leçon en cours : { id, pas, i, rep, faux, bis } */
function ouvrirLecon(id) {
  if (E && E.id === id) return;
  const r = st.lecture && st.lecture.id === id ? st.lecture : null; choix = []; corrige = false;
  E = { id, pas: pasLecon(id), i: 0, ok: 0, nq: 0, faux: [] }; E.nq = E.pas.filter(p => p.t === 'q').length;
  if (r && r.i > 0) { E.i = r.i; E.ok = r.ok || 0; E.faux = r.faux || []; if (r.bis) ajouterBis(); borner(); }
}
function ajouterBis() { if (E.bis) return; E.bis = 1; E.faux.forEach(id => E.pas.push({ t: 'q', id, bis: 1 })); }
function borner() {
  if (E.i >= E.pas.length && !E.bis && E.faux.length) ajouterBis();
  if (E.i >= E.pas.length) { st.lecons[E.id] = Date.now(); st.lecture = null; E.fini = 1; } else st.lecture = { id: E.id, i: E.i, ok: E.ok, faux: E.faux, bis: E.bis || 0 };
}
function pasSuivant() { E.i++; choix = []; corrige = false; borner(); sauver(); rendre(); }
function vEtape(id) {
  const l = LECON[id]; if (!l || !INFO[id]) return vParcours();
  ouvrirLecon(id); const a = INFO[id], D = window.Carte.DECOR[a.n], champ = `style="--cj:${D.j};--cn:${D.n}"`;
  if (E.fini) return vFinLecon(l, a, champ);
  const p = E.pas[E.i], n = E.pas.length, segs = `<div class="segs" role="img" aria-label="Écran ${E.i + 1} sur ${n}">${E.pas.map((x, i) => `<i class="${i < E.i ? 'fait' : i === E.i ? 'ici' : ''}${x.t === 'q' ? ' q' : ''}"></i>`).join('')}</div>`;
  const tete = `<header><button type="button" class="rondb" data-a="quitterlecon" aria-label="Quitter la leçon">${ic('fermer')}</button>${segs}${E.i > 0 && p.t !== 'q' ? `<button type="button" class="rondb" data-a="pasavant" aria-label="Écran précédent">${ic('retour')}</button>` : `<a class="rondb" href="#lecon-${id}" aria-label="Lire toute la fiche">${ic('cours')}</a>`}</header>`;
  if (p.t === 'debut') {
    const im = l.blocs.find(b => b.t === 'scene'), ni = new Set(E.pas.filter(x => x.t === 'idee').map(x => x.e.n)).size;
    return `<div class="lecteur etapev">${tete}<div class="corps couverture" ${champ}><div class="photo">${im ? scene(im.scene) : `<div class="grand">${dessin(a.d)}</div>`}</div><div class="cote"><p class="sur">Étape ${a.n + 1} : ${esc(ETAPES[a.n].t)}</p><h1 tabindex="-1">${esc(l.titre)}</h1><p class="chapeau">${md(l.intro)}</p><ul class="menu"><li>${ic('chrono')}${l.min} min environ</li><li>${ic('astuces')}${pl(ni, 'idée')}</li><li>${ic('tests')}${pl(E.nq, 'question')}</li></ul></div></div><footer><button type="button" class="btn plein" data-a="pas">${st.lecons[id] ? 'Refaire la leçon' : 'C’est parti'}</button></footer></div>`;
  }
  if (p.t === 'idee') {
    const e = p.e, v = e.b[0].t === 'scene' ? e.b[0] : null, reste = v ? e.b.slice(1) : e.b;
    return `<div class="lecteur etapev">${tete}<div class="corps idee${v ? '' : ' seule'}">${v ? `<figure class="vue">${scene(v.scene)}</figure>` : ''}<div class="cote"><h1 tabindex="-1">${md(e.t)}${e.suite ? ' <small>(suite)</small>' : ''}</h1>${v && v.legende ? `<p class="legende">${md(v.legende)}</p>` : ''}${blocs(reste)}</div></div><footer><button type="button" class="btn plein" data-a="pas">${E.pas[E.i + 1] && E.pas[E.i + 1].t === 'q' ? 'Vérifier que j’ai compris' : 'Continuer'}</button></footer></div>`;
  }
  const q = question(p.id), ok = corrige && juste(q, choix), dern = E.i + 1 >= n && !(E.faux.length && !E.bis);
  return `<div class="lecteur etapev ${q.visuel ? '' : 'sansvue'} ${corrige ? (ok ? 'jok' : 'jko') : ''}">${tete}${corpsQuestion(q, p.bis ? 'On la refait ensemble' : 'À vous de jouer')}${piedQuestion(q, ok, 'pas', dern ? 'Terminer la leçon' : 'Continuer')}</div>`;
}
function vFinLecon(l, a, champ) {
  const s = PLAN[PLAN.indexOf(a) + 1], sans = E.faux.length === 0 && E.nq > 0;
  return `<div class="lecteur etapev"><div class="corps couverture fin" ${champ}><div class="photo masc">${window.Carte.mascotte(sans ? 'fier' : 'content')}</div><div class="cote"><h1 tabindex="-1">${sans ? 'Sans une égratignure !' : 'Leçon terminée !'}</h1><p class="chapeau">${E.nq ? `${pl(E.ok, 'bonne réponse', 'bonnes réponses')} sur ${E.nq} du premier coup.${E.faux.length ? ' Les questions ratées reviendront dans vos révisions.' : ''}` : ''}</p><section class="retenir"><h2>À retenir</h2><ul>${l.retenir.map(x => `<li>${ic('ok')}<span>${md(x)}</span></li>`).join('')}</ul></section></div></div><footer class="deux"><a class="btn" href="#accueil">Voir le parcours</a>${s ? `<a class="btn plein" href="#${s.h}">${s.t === 'lecon' ? 'Leçon suivante' : s.t === 'duel' ? 'Passer au duel' : 'Examen blanc'}</a>` : ''}</footer></div>`;
}

/* ───────────── Accueil : le tapis de circuit ───────────── */
function suite() {
  const c = courant(), o = st.reg.objectif, f = st.jours[jour()] || 0;
  if (st.encours) return { a: 'reprendre', s: 'Reprendre', t: st.encours.titre + ' (' + (st.encours.i + 1) + '/' + st.encours.ids.length + ')' };
  if (st.lecture && INFO[st.lecture.id] && st.lecture.i > 0) return { h: 'etape-' + st.lecture.id, s: 'Reprendre la leçon', t: INFO[st.lecture.id].nom };
  if (st.reg.mode === 'revision') return f < o ? { a: 'jour', s: 'Révision du jour', t: pl(o, 'question') } : { a: 'examen', v: 'alea', s: 'Objectif du jour atteint', t: 'Tenter un examen blanc' };
  if (!c) return { a: 'examen', v: 'alea', s: 'Parcours terminé, bravo', t: 'Examen blanc au hasard' };
  return { h: c.h, s: c.t === 'lecon' ? (Object.keys(st.lecons).length ? 'Leçon suivante' : 'Première leçon') : c.t === 'duel' ? 'Fin de l’étape ' + (c.n + 1) : 'Comme le jour J', t: c.t === 'duel' ? 'Le duel : 10 questions' : c.nom };
}
const anneau = (v, t) => `<svg class="anneau" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="a0"/><circle cx="18" cy="18" r="15" class="a1" ${v ? '' : 'opacity="0"'} stroke-dasharray="${(94.25 * Math.min(1, v)).toFixed(1)} 95" transform="rotate(-90 18 18)"/>${t || ''}</svg>`;
function barreHaute() {
  const f = st.jours[jour()] || 0, o = st.reg.objectif, s = serieJours();
  return `<header class="haut"><a class="marque" href="#accueil">${window.Carte.mascotte('content')}<b>Les Bousquetaires</b></a><a class="puce" href="#suivi" aria-label="Aujourd’hui : ${f} questions sur ${o}">${anneau(f / o)}<b>${f}<small>/${o}</small></b></a><a class="puce feu ${s ? '' : 'eteint'}" href="#suivi" aria-label="${s ? pl(s, 'jour') + ' d’affilée' : 'Pas encore de série de jours'}">${ic('feu')}<b>${s}</b></a></header>`;
}
function vParcours() {
  const c = courant(), large = window.innerWidth >= 640, x = suite(), du = dues().length;
  const cta = `<${x.h ? `a href="#${x.h}"` : `button type="button" data-a="${x.a}" data-v="${x.v || ''}"`} class="cta"><span><small>${esc(x.s)}</small><b>${esc(x.t)}</b></span>${ic('jouer')}</${x.h ? 'a' : 'button'}>`;
  let d = 0;
  const et = ETAPES.map((e, n) => {
    const D = window.Carte.DECOR[n], N = e.a.length, nf = e.a.filter(fait).length, dd = d; d = (d + N) % 2;
    return `<section class="etape ${D.b ? 'nuit' : ''}" id="et-${n + 1}" data-n="${n}" style="--cj:${D.j};--cn:${D.n};height:${window.Carte.hauteur(N)}px"><div class="col">${window.Carte.fond(n, N, dd, large)}<h2 class="pancarte ${nf === N ? 'finie' : ''}"><small>Étape ${n + 1}<span class="sr">,</span> <em>${nf}/${N}</em></small>${esc(e.t)}</h2><ol>${e.a.map((a, k) => { const p = window.Carte.arret(k, dd), F = fait(a), ici = a === c, best = a.t !== 'lecon' ? meilleur(a.t, a.num) : -1; return `<li class="arret ${p.x < 160 ? 'ga' : 'dr'} ${a.t} ${F ? 'fait' : ici ? 'ici' : ''}" style="top:${p.y}px" ${ici ? 'id="ici"' : ''}><a href="#${a.h}"><span class="dq">${a.t === 'lecon' ? dessin(a.d) : ic(a.t === 'duel' ? 'duel' : 'chrono')}${F ? `<span class="coche">${ic('ok')}</span>` : ''}</span><span class="lb"><b>${esc(a.nom)}</b><small>${a.t === 'lecon' ? (F ? 'Terminée' : LECON[a.id].min + ' min') : best >= 0 ? 'Meilleur score : ' + Math.round(best * (a.t === 'duel' ? 10 : 40)) + '/' + (a.t === 'duel' ? 10 : 40) : a.t === 'duel' ? '10 questions sur l’étape' : '40 questions, en temps réel'}</small></span></a></li>`; }).join('')}</ol></div></section>`;
  }).join('');
  return `<div class="accueil">${window.Carte.symboles()}<h1 class="sr" tabindex="-1">Les Bousquetaires, votre parcours</h1>${barreHaute()}<div class="tapis" id="tapis">${et}<div class="voiture" id="voiture" hidden>${window.Carte.voiture()}</div></div>
<div class="quai">${du >= 5 && !st.encours && x.a !== 'jour' ? `<button type="button" class="btn revoir" data-a="revoir">${ic('boucle')}Réviser ${pl(Math.min(du, 20), 'question')} à consolider</button>` : ''}${cta}</div></div>`;
}
let placeVoiture = -1;
/* pose la voiture juste avant l'arrêt en cours ; si elle a avancé, elle roule jusqu'à lui */
function garer(defiler) {
  const v = $('#voiture'), li = $('#ici') || document.querySelector('.etape:last-of-type .arret:last-child'); if (!v || !li) return;
  const s = li.closest('.etape'), p = $('#rt-' + s.dataset.n); if (!p || !p.getPointAtLength) return;
  const T = p.getTotalLength(), y1 = parseFloat(li.style.top) - 62, lg = y => { let a = 0, b = T; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (p.getPointAtLength(m).y < y) a = m; else b = m; } return a; };
  const pose = l => { const a = p.getPointAtLength(l), b = p.getPointAtLength(Math.min(T, l + 3)), c = p.getPointAtLength(Math.max(0, l - 3)); v.style.transform = `translate(${a.x - 160}px,${s.offsetTop + a.y}px) translate(-50%,-50%) rotate(${Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI + 90}deg)`; };
  const l1 = lg(y1), idx = PLAN.indexOf(courant()); v.hidden = false;
  if (defiler) { const y = s.offsetTop + parseFloat(li.style.top); window.scrollTo(0, idx <= 1 ? 0 : Math.max(0, y - window.innerHeight * .42)); }
  const calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, avance = placeVoiture >= 0 && idx > placeVoiture; placeVoiture = idx;
  if (!avance || calme) { pose(l1); return; }
  const l0 = Math.max(0, lg(y1 - 150)), t0 = Date.now(), D = 1300;
  (function va() { if (!document.contains(v)) return; const t = Math.min(1, (Date.now() - t0) / D), k = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; pose(l0 + (l1 - l0) * k); if (t < 1) requestAnimationFrame(va); }());
}

/* Page d'annonce d'un duel ou d'un examen du parcours */
function vDuel(n) {
  const e = ETAPES[+n - 1]; if (!e) return vParcours(); const D = window.Carte.DECOR[e.n], b = meilleur('duel', +n), lus = e.l.filter(x => st.lecons[x[0]]).length;
  return `<div class="lecteur etapev"><header><a class="rondb" href="#accueil" aria-label="Retour au parcours">${ic('fermer')}</a><span></span></header><div class="corps couverture" style="--cj:${D.j};--cn:${D.n}"><div class="photo masc">${window.Carte.mascotte('malin')}</div><div class="cote"><p class="sur">Étape ${n} : ${esc(e.t)}</p><h1 tabindex="-1">En garde !</h1><p class="chapeau">10 questions sur ce que vous venez d’apprendre, avec la correction à chaque fois. À partir de 7 bonnes réponses, l’étape est gagnée.</p>${lus < e.l.length ? `<p>Il vous reste ${pl(e.l.length - lus, 'leçon')} à voir dans cette étape, mais rien ne vous empêche d’essayer.</p>` : ''}${b >= 0 ? `<p>Votre meilleur score : <strong>${Math.round(b * 10)}/10</strong></p>` : ''}</div></div><footer><button type="button" class="btn plein" data-a="duel" data-v="${n}">Commencer le duel</button></footer></div>`;
}
function vBlanc(n) {
  const b = meilleur('examen', +n);
  return `<div class="lecteur etapev"><header><a class="rondb" href="#accueil" aria-label="Retour au parcours">${ic('fermer')}</a><span></span></header><div class="corps couverture" style="--cj:#ffd955;--cn:#4a3c10"><div class="photo masc">${window.Carte.mascotte('fier')}</div><div class="cote"><h1 tabindex="-1">Examen blanc ${esc(n)}</h1><p class="chapeau">Comme le jour J : 40 questions, un temps limité pour chacune, et la correction seulement à la fin.</p><ul class="menu"><li>${ic('tests')}40 questions</li><li>${ic('chrono')}20 à 30 min</li><li>${ic('ok')}35 pour réussir</li></ul>${b >= 0 ? `<p>Votre meilleur score : <strong>${Math.round(b * 40)}/40</strong></p>` : '<p>Un score moyen au début est normal : il montre surtout quoi revoir.</p>'}</div></div><footer><button type="button" class="btn plein" data-a="examen" data-v="${esc(n)}">Commencer l’examen</button></footer></div>`;
}

/* ───────────── Premier lancement ───────────── */
let acc = 0;
const NIVEAUX = [['debut', 'Je pars de zéro', 'On commence par lire un panneau, tranquillement.'], ['moyen', 'J’ai déjà commencé', 'Un test de 20 questions montre vos points faibles.'], ['revision', 'Je révise avant l’examen', 'Révisions ciblées et examens blancs.']];
const RYTHMES = [[10, 'Tranquille', '10 min par jour'], [20, 'Régulier', '20 min par jour'], [40, 'Intensif', '40 min par jour']];
function vBienvenue() {
  const rond = `<div class="points" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i === acc ? 'ici' : ''}"></i>`).join('')}</div>`;
  if (acc === 0) return `<div class="accueil bienvenue"><div class="scenev"><div class="masc">${window.Carte.mascotte('content')}</div></div><div class="cote"><h1 tabindex="-1">En garde, les Bousquet !</h1><p class="chapeau">Moi, c’est D’Autagnan. Ensemble, on va décrocher le code, une petite leçon à la fois.</p><p class="devise">Un code pour tous, tous pour le code !</p>${rond}<button type="button" class="btn plein" data-a="accueil1">Commencer</button><button type="button" class="lien" data-a="passer">Passer et voir le parcours</button></div></div>`;
  if (acc === 1) return `<div class="accueil bienvenue"><div class="cote seul"><h1 tabindex="-1">Où en êtes-vous ?</h1><div class="choixs">${NIVEAUX.map(n => `<button type="button" class="choix" data-a="niveau" data-v="${n[0]}"><b>${n[1]}</b><span>${n[2]}</span></button>`).join('')}</div>${rond}<button type="button" class="lien" data-a="accueil0">Retour</button></div></div>`;
  return `<div class="accueil bienvenue"><div class="cote seul"><h1 tabindex="-1">Quel rythme vous convient ?</h1><p class="chapeau">Un peu chaque jour vaut mieux que beaucoup d’un coup. Vous pourrez changer d’avis.</p><div class="choixs trois">${RYTHMES.map(r => `<button type="button" class="choix" data-a="rythme" data-v="${r[0]}" aria-pressed="${st.reg.objectif === r[0]}"><b>${r[1]}</b><span>${r[2]}</span></button>`).join('')}</div><label for="r-date">Date de l’examen, si vous la connaissez<input id="r-date" type="date" value="${esc(st.reg.date)}"></label>${rond}<button type="button" class="btn plein" data-a="partir">${st.reg.mode === 'moyen' ? 'Faire le test de niveau' : 'En route'}</button><button type="button" class="lien" data-a="accueil1">Retour</button></div></div>`;
}
const vierge = () => !st.reg.vu && !Object.keys(st.q).length && !Object.keys(st.lecons).length && !st.exams.length;
const vAccueil = () => vierge() ? vBienvenue() : vParcours();
/* ───────────── S'entraîner ───────────── */
const DESSINT = { L: 'p:AB25', C: 'i:telephone', R: 'p:A4', U: 'p:B22a', D: 'i:permis', A: 'i:pls', P: 'i:portiere', M: 'v:moteur', S: 'v:ceinture', E: 'i:eco-conduite' };
const defi = (a, d, t, s, n) => `<button type="button" class="defi" data-a="${a}"><span class="dq">${d}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span>${n != null ? `<em>${n}</em>` : ''}</button>`;
function prochainExamen() { const n = nbExamens(); for (let i = 1; i <= n; i++) if (meilleur('examen', i) < 0) return i; return 0; }
function vTests() {
  const er = erreurs().length, n = nbExamens(), du = dues().length, px = prochainExamen(), der = st.exams.slice(-4).reverse();
  return `<div class="page">${tete('S’entraîner', '')}
${st.encours ? `<button type="button" class="cta reprise" data-a="reprendre"><span><small>Reprendre</small><b>${esc(st.encours.titre)} (${st.encours.i + 1}/${st.encours.ids.length})</b></span>${ic('jouer')}</button>` : ''}
<div class="duo"><section class="affiche bleue"><div><h2>Révision du jour</h2><p>${du ? pl(du, 'question') + ' à consolider, puis des nouvelles.' : 'Un mélange choisi pour vous, corrigé à chaque question.'}</p><button type="button" class="btn clair" data-a="jour">${pl(st.reg.objectif, 'question')}</button></div>${window.Carte.mascotte('malin')}</section>
<section class="affiche jaune"><div><h2>Examen blanc</h2><p>40 questions en temps limité. Il faut 35 bonnes réponses, correction à la fin.</p><button type="button" class="btn plein" data-a="examen" data-v="${px || 'alea'}">${px ? 'Passer l’examen ' + px : 'Examen au hasard'}</button></div><span class="gros" aria-hidden="true">${ic('chrono')}</span></section></div>
<h2>Petits défis</h2><div class="defis">
${defi('erreurs', ic('boucle'), 'Mes erreurs', er ? 'Jusqu’à les réussir' : 'Rien à corriger', er)}
${defi('panneaux', psvg('AB6'), 'Quiz panneaux', '20 panneaux à reconnaître')}
${defi('voyants', vsvg('huile'), 'Quiz voyants', '15 voyants du tableau de bord')}
${defi('pieges', psvg('A14'), 'Questions pièges', 'Les 20 plus trompeuses')}
${defi('express', ic('chrono'), 'Express', '10 questions, 5 minutes')}</div>
<h2>Par thème</h2><div class="tuiles">${THEMES.map(t => { const a = pct(acquis(t.k), t.d.questions.length); return `<button type="button" class="tuile" data-a="theme" data-v="${t.k}"><span class="dq">${dessin(DESSINT[t.k])}</span><b>${esc(t.nom)}</b>${barre(a, a + ' % maîtrisé')}</button>`; }).join('')}</div>
<h2>Les ${n} examens blancs</h2><p>Aucune question ne revient d’un examen numéroté à l’autre.</p><div class="numeros">${Array.from({ length: n }, (_, i) => { const m = meilleur('examen', i + 1), b = Math.round(m * 40); return `<button type="button" class="num ${m < 0 ? '' : b >= 35 ? 'recu' : 'rate'}" data-a="examen" data-v="${i + 1}" aria-label="Examen blanc ${i + 1}${m < 0 ? '' : ', meilleur score ' + b + ' sur 40'}"><b>${i + 1}</b><small>${m < 0 ? 'à faire' : b + '/40'}</small></button>`; }).join('')}</div>
<details class="plus"><summary>Composer ma série</summary><form class="mesure" id="mesure"><fieldset><legend>Thèmes</legend><div class="puces">${THEMES.map(t => `<label><input type="checkbox" id="mt-${t.k}" name="t" value="${t.k}" checked><span>${esc(t.nom)}</span></label>`).join('')}</div></fieldset><div class="champs"><label for="mn">Questions<select id="mn"><option>10</option><option selected>20</option><option>40</option><option>80</option></select></label><label for="mc">Correction<select id="mc"><option value="1">Immédiate</option><option value="0">À la fin</option></select></label><label for="mh">Temps<select id="mh"><option value="0">Libre</option><option value="1">Limité</option></select></label></div><button class="btn plein" type="submit">Lancer la série</button><p class="erreur" id="merr" role="alert"></p></form></details>
${der.length ? `<h2>Derniers résultats</h2><ul class="liste">${der.map(e => `<li><a href="#resultat-${e.ts}"><span><b>${esc(e.titre)}</b><small>${new Date(e.ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</small></span><strong>${e.ok}/${e.tot}</strong>${ic('suite')}</a></li>`).join('')}</ul>` : ''}</div>`;
}

/* ───────────── Mémo : tout retrouver ───────────── */
let cherche = '';
const ligneLecon = id => `<li><a href="#lecon-${id}"><span class="dq">${INFO[id] ? dessin(INFO[id].d) : ''}</span><span><b>${esc(LECON[id].titre)}</b><small>${esc(TH[LECON[id].k].nom)}</small></span>${ic('suite')}</a></li>`;
function resultats() {
  const m = norm(cherche).split(/\s+/).filter(Boolean); if (!m.length) return '';
  const va = t => { const x = norm(t); return m.every(y => x.includes(y)); };
  const p = PAN.filter(x => va(codeAff(x.code) + ' ' + x.nom + ' ' + x.desc)).slice(0, 8), v = VOY.filter(x => va(x.nom + ' ' + x.desc)).slice(0, 4), l = PLAN.filter(a => a.t === 'lecon' && va(a.nom + ' ' + LECON[a.id].titre + ' ' + JSON.stringify(LECON[a.id].blocs))).slice(0, 6), t = ASTUCES.filter(a => va(a.titre + ' ' + a.x)).slice(0, 4);
  if (!p.length && !v.length && !l.length && !t.length) return '<p>Rien trouvé. Essayez un mot plus court, par exemple « alcool » ou « stop ».</p>';
  return (p.length || v.length ? `<h2>Panneaux et voyants</h2><div class="grille">${p.map(vigP).join('')}${v.map(vigV).join('')}</div>` : '') + (l.length ? `<h2>Leçons</h2><ul class="liste ld">${l.map(a => ligneLecon(a.id)).join('')}</ul>` : '') + (t.length ? `<h2>Astuces</h2><div class="astuces">${t.map(carteAstuce).join('')}</div>` : '');
}
const vigP = p => `<button type="button" class="vig" data-a="fiche" data-v="${p.code}">${psvg(p.code)}<span>${esc(coupe(p.nom))}</span></button>`;
const vigV = v => `<button type="button" class="vig" data-a="fichev" data-v="${v.code}">${vsvg(v.code)}<span>${esc(coupe(v.nom))}</span></button>`;
function vMemo() {
  const c = (h, cl, d, t, s) => `<a class="casier ${cl}" href="#${h}"><span class="des" aria-hidden="true">${d}</span><b>${t}</b><small>${s}</small></a>`;
  return `<div class="page">${tete('Mémo', '')}<div class="recherche">${ic('loupe')}<label class="sr" for="rg">Chercher dans toute l’application</label><input id="rg" type="search" placeholder="Stop, alcool, brouillard…" value="${esc(cherche)}" autocomplete="off"></div><div id="res" aria-live="polite">${resultats()}</div>
<div class="casiers" id="casiers" ${cherche ? 'hidden' : ''}>${c('panneaux', 'c1', psvg('A1a') + psvg('B14') + psvg('AB6'), 'Panneaux et voyants', PAN.length + ' signaux, ' + VOY.length + ' voyants')}${c('cours', 'c2', ic('cours'), 'Fiches de cours', ORDRE.length + ' leçons à relire')}${c('chiffres', 'c3', psvg('B14'), 'Chiffres clés', 'Vitesses, points, distances')}${c('astuces', 'c4', ic('astuces'), 'Astuces', ASTUCES.length + ' trucs pour retenir')}${c('cartes-tout', 'c5', ic('cartes'), 'Cartes mémoire', 'Question, réponse, on retourne')}${c('outils', 'c6', ic('chrono'), 'Simulateurs', 'Freinage et distances')}${c('jour-j', 'c7', window.Carte.mascotte('fier'), 'Réussir le jour J', 'Inscription, méthode, liste à cocher')}</div></div>`;
}
const vCours = () => `<div class="page">${tete('Fiches de cours', 'Toutes les leçons en version à lire, étape par étape.', retour('memo', 'Mémo'))}${ETAPES.map((e, n) => `<h2>${n + 1}. ${esc(e.t)}</h2><ul class="liste ld">${e.l.map(x => ligneLecon(x[0])).join('')}</ul>`).join('')}</div>`;
function vTheme(k) {
  const t = TH[k], er = erreurs(k).length, a = pct(acquis(k), t.d.questions.length);
  return `<div class="page">${tete(t.nom, t.sous + '. Environ ' + t.n + ' questions sur 40 dans nos examens blancs.', retour('tests', 'S’entraîner'))}${barre(a, a + ' % maîtrisé')}<p class="petit">${a} % maîtrisé</p>
<div class="actions"><button type="button" class="btn plein" data-a="theme" data-v="${k}">S’entraîner sur ce thème</button>${er ? `<button type="button" class="btn" data-a="erreurs" data-v="${k}">Revoir ${pl(er, 'erreur')}</button>` : ''}<a class="btn" href="#cartes-${k}">Cartes mémoire (${t.d.cartes.length})</a></div>
<h2>Les leçons</h2><ul class="liste ld">${t.d.lecons.map(l => ligneLecon(l.id)).join('')}</ul><h2>Les astuces</h2><div class="astuces">${t.d.astuces.map(carteAstuce).join('')}</div></div>`;
}
function vLecon(id) {
  const l = LECON[id]; if (!l) return vCours();
  return `<article class="page lecon">${tete(l.titre, l.intro, retour('cours', 'Fiches de cours'))}<div class="actions"><a class="btn plein" href="#etape-${id}">${st.lecons[id] ? 'Refaire' : 'Faire'} la leçon pas à pas</a></div>${blocs(l.blocs)}
<section class="retenir"><h2>À retenir</h2><ul>${l.retenir.map(x => `<li>${ic('ok')}<span>${md(x)}</span></li>`).join('')}</ul></section>
<div class="actions"><button type="button" class="btn" data-a="lecon" data-v="${id}">Toutes les questions de la leçon</button></div></article>`;
}

/* ───────────── Moi ───────────── */
const RANGS = [[90, 'Maître du code'], [70, 'Capitaine'], [45, 'Bousquetaire'], [20, 'Cadet'], [0, 'Écuyer']];
function cadran(p) {
  const pt = (v, r) => { const a = Math.PI * (1 - v / 100); return (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 - r * Math.sin(a)).toFixed(1); }, arc = (a, b, c) => `<path d="M${pt(a, 80)}A80 80 0 0 1 ${pt(b, 80)}" stroke="${c}"/>`;
  return `<svg class="cadran" viewBox="0 0 200 116" role="img" aria-label="Préparation : ${p} %"><g fill="none" stroke-width="20">${arc(0, 44, '#e5383b')}${arc(45, 69, '#ffc72c')}${arc(70, 100, '#1fa363')}</g><path d="M100 100L${pt(p, 62)}" stroke="var(--encre)" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="10" fill="var(--encre)"/></svg>`;
}
function vSuivi() {
  const p = preparation(), r = RANGS.find(x => p >= x[0])[1], ex = st.exams.filter(e => e.type === 'examen').slice(-10), tot = Object.keys(st.q).reduce((s, k) => s + st.q[k].n, 0), ok = Object.keys(st.q).reduce((s, k) => s + st.q[k].o, 0);
  const nl = ORDRE.filter(i => st.lecons[i]).length, j = joursRestants(), rl = ORDRE.length - nl, s = serieJours();
  const sem = []; const d = new Date(); d.setDate(d.getDate() - 6); for (let i = 0; i < 7; i++) { const n = st.jours[jour(d)] || 0; sem.push(`<li class="${n ? 'fait' : ''} ${i === 6 ? 'ici' : ''}"><span>${n ? ic('ok') : ''}</span><small>${esc(d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3))}</small><span class="sr">${pl(n, 'réponse')}</span></li>`); d.setDate(d.getDate() + 1); }
  const th = THEMES.map(t => { const v = vues(t.k); return { t, a: pct(acquis(t.k), t.d.questions.length), n: v.length }; });
  const conseil = p >= 90 ? 'Vous êtes au niveau. Réservez votre passage si ce n’est pas fait.' : ex.length && ex[ex.length - 1].ok >= 35 ? 'Beau score au dernier examen blanc. Confirmez-le avec deux autres.' : rl ? `Encore ${pl(rl, 'leçon')} sur le parcours.` : 'Parcours terminé : place aux examens blancs.';
  return `<div class="page">${tete('Moi', '')}
<section class="rang">${cadran(p)}<div><small>Votre rang</small><h2>${r}</h2><p>Préparation : <strong>${p} %</strong>. ${conseil}</p></div></section>
${j != null ? `<p class="note astuce">${ic('chrono')}<span>${j === 0 ? 'C’est aujourd’hui ! Relisez les chiffres clés et faites-vous confiance.' : `Examen dans <b>${pl(j, 'jour')}</b>.${rl ? ` Pour finir le parcours à temps : environ ${pl(Math.max(1, Math.ceil(rl / Math.max(1, j - 3))), 'leçon')} par jour.` : ''}`}</span></p>` : ''}
<div class="chiffres"><div><b>${nl}<small>/${ORDRE.length}</small></b><span>leçons</span></div><div><b>${tot}</b><span>${tot > 1 ? 'réponses' : 'réponse'}</span></div><div><b>${tot ? pct(ok, tot) + '<small> %</small>' : '…'}</b><span>de réussite</span></div></div>
<h2>Ma semaine</h2><ol class="semaine">${sem.join('')}</ol><p class="petit">${s > 1 ? pl(s, 'jour') + ' d’affilée. Continuez !' : 'Quelques questions chaque jour suffisent pour ne pas oublier.'}</p>
<h2>Mes thèmes</h2><ul class="themes">${th.sort((a, b) => b.a - a.a).map(x => `<li><a href="#cours-${x.t.k}"><span class="dq">${dessin(DESSINT[x.t.k])}</span><span><b>${esc(x.t.nom)}</b>${barre(x.a, x.a + ' % maîtrisé')}</span><em>${x.a}\u00a0%</em></a></li>`).join('')}</ul>
${ex.length ? `<h2>Mes examens blancs</h2><div class="colonnes" role="img" aria-label="Scores : ${ex.map(e => e.ok).join(', ')} sur 40"><span class="seuil"><em>35</em></span>${ex.map(e => `<i class="${e.ok >= 35 ? 'recu' : ''}" style="height:${100 * e.ok / e.tot}%"><em>${e.ok}</em></i>`).join('')}</div>` : ''}
<h2 id="reglages">Réglages</h2><div class="champs reg"><label for="r-date">Date de l’examen<input id="r-date" type="date" value="${esc(st.reg.date)}"></label><label for="r-obj">Questions par jour<select id="r-obj">${[10, 20, 30, 40, 60].map(n => `<option ${st.reg.objectif === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label for="r-mode">Bouton d’accueil<select id="r-mode"><option value="parcours" ${st.reg.mode !== 'revision' ? 'selected' : ''}>Leçon suivante</option><option value="revision" ${st.reg.mode === 'revision' ? 'selected' : ''}>Révisions</option></select></label><label for="r-temps">Temps par question<select id="r-temps">${[[20, '20 s (examen)'], [30, '30 s'], [45, '45 s (temps aménagé)']].map(n => `<option value="${n[0]}" ${st.reg.temps === n[0] ? 'selected' : ''}>${n[1]}</option>`).join('')}</select></label><label for="r-taille">Taille du texte<select id="r-taille">${[[1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande']].map(n => `<option value="${n[0]}" ${st.reg.taille === n[0] ? 'selected' : ''}>${n[1]}</option>`).join('')}</select></label></div>
${'speechSynthesis' in window ? `<label class="inter"><input type="checkbox" id="r-voix" ${st.reg.voix ? 'checked' : ''}><span>Lire les questions à voix haute</span></label>` : ''}
${blocPartage()}${window.claude ? '<claude-share hidden><button type="button" class="btn">Partager l’application</button></claude-share>' : ''}${blocInstall()}
<h2>Ma progression</h2><p>${syncEcrire ? 'Votre progression est enregistrée dans votre compte Claude et sur cet appareil.' : stockOK ? 'Votre progression est enregistrée sur cet appareil uniquement. Copiez-la pour la retrouver sur un autre téléphone.' : 'Ce navigateur refuse l’enregistrement : copiez votre progression avant de fermer.'}</p>
<div class="actions"><button type="button" class="btn" data-a="copier">Copier ma progression</button><button type="button" class="btn" data-a="importer">Coller une progression</button><button type="button" class="btn non" data-a="effacer">Tout effacer</button></div><p id="msg" role="status"></p>
<p class="petit">Contenu original, rédigé d’après la réglementation de décembre 2026. Les règles évoluent et une erreur reste possible : en cas de doute, consultez service-public.gouv.fr ou votre auto-école. Le rang est un repère, pas une garantie : moitié questions maîtrisées, 30 % derniers examens blancs, 20 % leçons.</p></div>`;
}

/* ───────────── Questions : composants communs aux leçons et aux séries ───────────── */
const BRAVO = ['Touché !', 'Bien vu !', 'Exactement !', 'En plein dans le mille !'], RATE = ['Pas tout à fait', 'Bien tenté', 'Raté de peu'];
const complet = q => q.g ? choix.length === 2 : choix.length > 0;
function corpsQuestion(q, sur) {
  const n = q.r.filter(x => x[1]).length, img = q.r.some(x => x[2]);
  const rep = (x, i) => { const s = choix.indexOf(i) >= 0, c = corrige ? (x[1] ? ' vrai' : s ? ' faux' : ' neutre') : ''; return `<button type="button" class="rep${c}" data-a="rep" data-v="${i}" aria-pressed="${s}" ${corrige ? 'disabled' : ''}><span class="let">${'ABCD'[i]}</span><span class="tx">${x[2] ? `<span class="mini">${psvg(x[2])}</span>` : md(x[0])}</span>${corrige && (x[1] || s) ? `<span class="etat">${ic(x[1] ? 'ok' : 'fermer')}<span class="sr">${x[1] ? 'Bonne réponse' : 'Mauvaise réponse'}</span></span>` : ''}</button>`; };
  return `<div class="corps">${q.visuel ? `<div class="vue">${scene(q.visuel)}</div>` : ''}<div class="cote">${sur ? `<p class="sur">${esc(sur)}</p>` : ''}<p class="q" ${sur ? 'role="heading" aria-level="1"' : ''}>${md(q.q)}</p>${q.g ? '<p class="nbr">Une réponse par ligne</p>' : `<p class="nbr ${n > 1 ? 'multi' : ''}">${n > 1 ? n + ' réponses à cocher' : 'Une seule réponse'}</p>`}
<div class="reps ${img ? 'images' : ''}">${q.g ? [0, 1].map(g => `<p class="gr">${md(q.g[g])}</p><div class="paire">${rep(q.r[2 * g], 2 * g)}${rep(q.r[2 * g + 1], 2 * g + 1)}</div>`).join('') : q.r.map(rep).join('')}</div></div></div>`;
}
function piedQuestion(q, ok, action, texte) {
  if (!corrige) return `<footer><button type="button" class="btn plein" data-a="valider" ${complet(q) ? '' : 'disabled'}>Valider</button></footer>`;
  const l = q.q.length + q.exp.length, bonnes = q.r.map((x, i) => x[1] ? 'ABCD'[i] : '').join('');
  return `<footer class="verdict ${ok ? 'ok' : 'ko'}"><section class="exp ${ok ? 'ok' : 'ko'}" id="exp" tabindex="-1">${window.Carte.mascotte(ok ? 'fier' : 'triste')}<h2>${ok ? BRAVO[l % BRAVO.length] : RATE[l % RATE.length]}${ok ? '' : ` <small>${bonnes.length > 1 ? 'Les bonnes réponses : ' + bonnes.split('').join(' et ').replace(/ et (?=.* et )/g, ', ') : 'La bonne réponse : ' + bonnes}</small>`}</h2><p>${md(q.exp)}</p>${q.lecon && action !== 'pas' ? `<a href="#lecon-${q.lecon}">Relire la fiche « ${esc(LECON[q.lecon].titre)} »</a>` : ''}</section><button type="button" class="btn plein" data-a="${action}">${texte}</button></footer>`;
}

/* ───────────── Séries et examens ───────────── */
let S = null, choix = [], corrige = false, minuteur = 0, fin = 0, duree = 0;
const lecteurActif = () => (route()[0] === 'serie' && !!S) || (route()[0] === 'etape' && !!E);
/* la question à l'écran, dans une série ou dans une leçon */
const enLecon = () => route()[0] === 'etape' && !!E && !E.fini && !!E.pas[E.i] && E.pas[E.i].t === 'q';
const idCourant = () => enLecon() ? E.pas[E.i].id : route()[0] === 'serie' && S ? S.ids[S.i] : null;
const qCourante = () => { const i = idCourant(); return i ? question(i) : null; };
function lancer(o) {
  if (!o.ids.length) { avis('Rien à réviser ici', 'Aucune question ne correspond pour le moment.'); return; }
  S = Object.assign({ i: 0, rep: [], t0: Date.now() }, o); st.encours = S; choix = []; corrige = false; sauver(); aller('serie');
}
function vSerie() {
  if (!S) { if (!st.encours) { return vTests(); } S = st.encours; choix = []; corrige = false; }
  while (S.i < S.ids.length && !question(S.ids[S.i])) S.ids.splice(S.i, 1);
  if (S.i >= S.ids.length) { terminer(); return ''; }
  const q = question(S.ids[S.i]), ok = corrige && juste(q, choix);
  return `<div class="lecteur ${q.visuel ? '' : 'sansvue'}"><header><button type="button" class="rondb" data-a="quitter" aria-label="Quitter la série">${ic('fermer')}</button><h1 tabindex="-1"><span>${esc(S.titre)}</span><b>${S.i + 1}<small>/${S.ids.length}</small></b></h1>${'speechSynthesis' in window ? `<button type="button" class="rondb" data-a="lireq" aria-label="Lire la question à voix haute">${ic('son')}</button>` : '<span class="rondb"></span>'}</header>
<div class="chrono ${S.chrono ? 'temps' : ''}" aria-hidden="true"><i id="chrono" style="width:${S.chrono ? 100 : pct(S.i, S.ids.length)}%"></i></div>
${corpsQuestion(q, '')}${piedQuestion(q, ok, 'suivante', S.i + 1 < S.ids.length ? 'Question suivante' : 'Voir le résultat')}</div>`;
}
function basculer(i) {
  const q = qCourante(); if (!q || corrige) return; const n = q.r.filter(x => x[1]).length, p = choix.indexOf(i);
  if (q.g) { const g = i >> 1; choix = choix.filter(x => x >> 1 !== g); if (p < 0) choix.push(i); }
  else if (n === 1) choix = p >= 0 ? [] : [i];
  else if (p >= 0) choix.splice(p, 1); else choix.push(i);
  document.querySelectorAll('.rep').forEach(b => b.setAttribute('aria-pressed', choix.indexOf(+b.dataset.v) >= 0));
  const v = $('[data-a=valider]'); if (v) v.disabled = !complet(q);
}
function montrer() { corrige = true; sauver(); rendre(true); const e = $('#exp'), c = $('.corps'); if (e) e.focus({ preventScroll: true }); if (c) c.scrollTop = c.scrollHeight; }
function valider() {
  const id = idCourant(); if (!id || corrige) return;
  const q = question(id), j = juste(q, choix); clearInterval(minuteur); taire(); noter(id, j);
  if (enLecon()) { if (!E.pas[E.i].bis) { if (j) E.ok++; else if (E.faux.indexOf(id) < 0) E.faux.push(id); } st.lecture = { id: E.id, i: E.i + 1, ok: E.ok, faux: E.faux, bis: E.bis || 0 }; montrer(); return; }
  S.rep[S.i] = choix.slice(); if (S.corr) montrer(); else avancer();
}
function avancer() { S.i++; choix = []; corrige = false; if (S.i >= S.ids.length) terminer(); else { sauver(); rendre(); } }
function terminer() {
  clearInterval(minuteur); taire();
  if (!S || !S.ids.length) { S = null; st.encours = null; sauver(); aller('tests', true); return; }
  const th = {}; let ok = 0; S.ids.forEach((id, i) => { const q = question(id), j = juste(q, S.rep[i]); if (j) ok++; const t = th[q.k] = th[q.k] || [0, 0]; t[1]++; if (j) t[0]++; });
  const e = { ts: Date.now(), type: S.type, titre: S.titre, num: S.num || 0, ok, tot: S.ids.length, dur: Math.round((Date.now() - S.t0) / 1000), th, ids: S.ids, rep: S.rep };
  st.exams.push(e); const det = st.exams.filter(x => x.ids); det.slice(0, -12).forEach(x => { delete x.ids; delete x.rep; });
  if (S.lecon && ok / S.ids.length >= .7) st.lecons[S.lecon] = Date.now();
  st.encours = null; S = null; corrige = false; choix = []; sauver(); aller('resultat-' + e.ts, true);
}
function demarrerChrono() {
  clearInterval(minuteur); if (!S || !S.chrono || corrige) return;
  const q = question(S.ids[S.i]), mots = (q.q + ' ' + (q.g || []).join(' ') + ' ' + q.r.map(r => r[0]).join(' ')).split(/\s+/).length;
  duree = (st.reg.temps + Math.min(20, Math.round(mots / 2.8))) * 1000; fin = Date.now() + duree;
  minuteur = setInterval(() => { if (route()[0] !== 'serie' || !S) { clearInterval(minuteur); return; } const r = fin - Date.now(), b = $('#chrono'); if (b) { b.style.width = Math.max(0, 100 * r / duree) + '%'; b.className = r < 5000 ? 'vite' : ''; } if (r <= 0) valider(); }, 200);
}
function lire1() {
  const q = qCourante(); if (!('speechSynthesis' in window) || !q) return; taire();
  const t = q.g ? [q.q, q.g[0], 'A : ' + q.r[0][0], 'B : ' + q.r[1][0], q.g[1], 'C : ' + q.r[2][0], 'D : ' + q.r[3][0]] : [q.q].concat(q.r.map((r, i) => 'ABCD'[i] + ' : ' + (r[0] || 'image')));
  t.forEach(x => { const u = new SpeechSynthesisUtterance(x.replace(/\*\*/g, '')); u.lang = 'fr-FR'; const v = speechSynthesis.getVoices().find(y => /^fr/i.test(y.lang)); if (v) u.voice = v; speechSynthesis.speak(u); });
}
function taire() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* */ } }

function vResultat(ts) {
  const e = st.exams.find(x => String(x.ts) === ts); if (!e) return vTests();
  const exam = e.type === 'examen', duel = e.type === 'duel', seuil = duel ? 7 : Math.ceil(e.tot * .875), recu = e.ok >= seuil, fautes = e.ids ? e.ids.filter((id, i) => { const q = question(id); return q && !juste(q, e.rep[i]); }) : [];
  const lc = {}; fautes.forEach(id => { const q = question(id); if (q.lecon && INFO[q.lecon]) lc[q.lecon] = (lc[q.lecon] || 0) + 1; });
  const revoir = Object.keys(lc).sort((a, b) => lc[b] - lc[a]).slice(0, 3), s = courant();
  const titre = exam ? (recu ? 'Examen réussi !' : 'Pas encore, mais ça vient') : duel ? (recu ? 'Duel gagné !' : 'La revanche vous attend') : e.type === 'niveau' ? 'Votre point de départ' : e.titre;
  const mot = recu ? (exam ? 'Au-dessus du seuil de 35. Confirmez avec deux autres examens.' : duel ? 'L’étape est à vous.' : 'C’est le niveau demandé à l’examen.') : exam ? 'Il manque ' + pl(35 - e.ok, 'bonne réponse', 'bonnes réponses') + ' pour atteindre 35.' : duel ? 'Il faut 7 bonnes réponses. Refaites les questions ratées, puis retentez.' : e.type === 'niveau' ? 'Le parcours reprend tout depuis le début, mais vous pouvez toucher n’importe quelle leçon.' : 'À l’examen, il faut 35 sur 40, soit 87 %.';
  return `<div class="page"><header class="score ${recu ? 'recu' : 'rate'}">${window.Carte.mascotte(recu ? 'fier' : e.ok / e.tot >= .5 ? 'malin' : 'triste')}<div><h1 tabindex="-1">${esc(titre)}</h1><p><b>${e.ok}<small>/${e.tot}</small></b></p><span>${mot} Durée : ${Math.floor(e.dur / 60)}\u00a0min ${String(e.dur % 60).padStart(2, '0')}.</span></div></header>
<div class="actions">${fautes.length ? `<button type="button" class="btn ${recu ? '' : 'plein'}" data-a="refaire" data-v="${e.ts}">Refaire ${pl(fautes.length, 'question ratée', 'questions ratées')}</button>` : ''}${duel && !recu ? `<button type="button" class="btn" data-a="duel" data-v="${e.num}">Retenter le duel</button>` : ''}<a class="btn ${recu || !fautes.length ? 'plein' : ''}" href="#accueil">Continuer le parcours</a></div>
${revoir.length ? `<h2>À revoir en priorité</h2><ul class="liste ld">${revoir.map(id => `<li><a href="#etape-${id}"><span class="dq">${dessin(INFO[id].d)}</span><span><b>${esc(INFO[id].nom)}</b><small>${pl(lc[id], 'erreur')} sur cette leçon</small></span>${ic('suite')}</a></li>`).join('')}</ul>` : ''}
${Object.keys(e.th).length > 1 ? `<h2>Par thème</h2><ul class="themes">${THEMES.filter(t => e.th[t.k]).map(t => { const x = e.th[t.k], a = pct(x[0], x[1]); return `<li><a href="#cours-${t.k}"><span class="dq">${dessin(DESSINT[t.k])}</span><span><b>${esc(t.nom)}</b>${barre(a, x[0] + ' sur ' + x[1])}</span><em>${x[0]}/${x[1]}</em></a></li>`; }).join('')}</ul>` : ''}
${e.ids ? `<h2>Correction</h2><div class="correction">${e.ids.map((id, i) => ({ id, i, q: question(id) })).filter(x => x.q).sort((a, b) => juste(a.q, e.rep[a.i]) - juste(b.q, e.rep[b.i])).map(x => { const j = juste(x.q, e.rep[x.i]); return `<details data-corr="${esc(x.id)}" data-ts="${e.ts}" data-i="${x.i}"><summary class="${j ? 'ok' : 'ko'}">${ic(j ? 'ok' : 'fermer')}<span><span class="sr">${j ? 'Juste : ' : 'Faux : '}</span>${md(x.q.q)}</span></summary><div></div></details>`; }).join('')}</div>` : ''}</div>`;
}
function detailCorr(d) {
  const c = d.lastElementChild; if (c.innerHTML) return; const q = question(d.dataset.corr), e = st.exams.find(x => String(x.ts) === d.dataset.ts), r = (e.rep && e.rep[+d.dataset.i]) || [];
  c.innerHTML = `${q.visuel ? `<div class="vue">${scene(q.visuel)}</div>` : ''}<ul class="corr">${q.r.map((x, i) => `${q.g && i % 2 === 0 ? `<li class="gr">${md(q.g[i / 2])}</li>` : ''}<li class="${x[1] ? 'vrai' : r.indexOf(i) >= 0 ? 'faux' : ''}"><b>${'ABCD'[i]}</b> <span>${x[2] ? `<span class="mini">${psvg(x[2])}</span>` : md(x[0])}</span><small>${x[1] ? 'bonne réponse' : ''}${r.indexOf(i) >= 0 ? (x[1] ? ', ' : '') + 'cochée' : ''}</small></li>`).join('')}</ul><p>${md(q.exp)}</p>${q.lecon ? `<a href="#lecon-${q.lecon}">Relire la fiche « ${esc(LECON[q.lecon].titre)} »</a>` : ''}`;
}

/* ───────────── Boîte de dialogue ───────────── */
let retourFocus = null;
function dialogue(html, classe) { fermer(); retourFocus = document.activeElement; const d = document.createElement('div'); d.className = 'voile'; d.innerHTML = `<div class="boite ${classe || ''}" role="dialog" aria-modal="true" aria-labelledby="bt"><button type="button" class="rondb fermer" data-a="fermer" aria-label="Fermer">${ic('fermer')}</button>${html}</div>`; document.body.appendChild(d); document.body.classList.add('bloque'); const f = $('[data-focus]', d) || $('.fermer', d); f.focus(); }
function fermer() { const v = $('.voile'); if (!v) return; v.remove(); document.body.classList.remove('bloque'); if (retourFocus && document.contains(retourFocus)) retourFocus.focus(); }
const avis = (t, x) => dialogue(`<h2 id="bt">${esc(t)}</h2><p>${esc(x)}</p><div class="actions"><button type="button" class="btn plein" data-a="fermer" data-focus>Fermer</button></div>`);
const confirmer = (t, x, a, v, lab, non) => dialogue(`<h2 id="bt">${esc(t)}</h2><p>${esc(x)}</p><div class="actions"><button type="button" class="btn plein" data-a="fermer" data-focus>${non || "Annuler"}</button><button type="button" class="btn non" data-a="${a}" data-v="${esc(v)}">${esc(lab)}</button></div>`);
function fiche(code) { const p = PANI[code]; if (!p) return; const l = PAN.filter(x => !filtre.cat || filtre.cat === 'voyants' || x.cat === filtre.cat), i = l.indexOf(p), n = l[(i + 1) % l.length]; dialogue(`<div class="grand">${psvg(code)}</div><h2 id="bt">${esc(p.nom)}</h2><p>${md(p.desc)}</p>${p.astuce ? `<p class="mnemo"><b>Astuce :</b> ${md(p.astuce)}</p>` : ''}<p class="petit">${esc((CATS.find(c => c[0] === p.cat) || ['', ''])[1])}${codeAff(p.code) ? ', code ' + esc(codeAff(p.code)) : ''}</p>${i >= 0 && l.length > 1 ? `<div class="actions"><button type="button" class="btn" data-a="fiche" data-v="${n.code}">Suivant : ${esc(n.nom)}</button></div>` : ''}`, 'fichep'); }
function ficheV(code) { const v = VOYI[code]; if (!v) return; dialogue(`<div class="grand">${vsvg(code)}</div><h2 id="bt">${esc(v.nom)}</h2><p>${md(v.desc)}</p><p class="mnemo"><b>Que faire :</b> ${md(v.action)}</p>`, 'fichep'); }

/* ───────────── Installation et partage ───────────── */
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

/* ───────────── Routage ───────────── */
function route() { let h = 'accueil'; try { h = decodeURIComponent(location.hash.slice(1)) || 'accueil'; } catch (e) { /* adresse abîmée */ } const m = h.match(/^(cours|lecon|cartes|resultat|etape|duel|blanc)-(.+)$/); return m ? [m[1], m[2]] : [h, '']; }
const VUES = { accueil: vAccueil, etape: vEtape, duel: vDuel, blanc: vBlanc, memo: vMemo, cours: a => TH[a] ? vTheme(a) : vCours(), lecon: vLecon, tests: vTests, panneaux: vPanneaux, astuces: vAstuces, chiffres: vChiffres, outils: vOutils, 'jour-j': vJourJ, cartes: a => a === 'panneaux' || a === 'tout' || TH[a] ? vCartes(a) : vCartes('tout'), suivi: vSuivi, serie: vSerie, resultat: vResultat };
const ONGLET = { lecon: 'memo', cours: 'memo', cartes: 'memo', panneaux: 'memo', astuces: 'memo', chiffres: 'memo', outils: 'memo', 'jour-j': 'memo', resultat: 'tests', serie: 'tests' };
const NAV = [['accueil', 'Parcours', 'route'], ['tests', 'S’entraîner', 'tests'], ['memo', 'Mémo', 'memo'], ['suivi', 'Moi', 'moi']];
function aller(h, remplace) { if ('#' + h === location.hash || (h === 'accueil' && !location.hash)) { rendre(); return; } if (remplace) { try { location.replace('#' + h); return; } catch (e) { /* */ } } location.hash = h; }
function rendre(garder) {
  const r = route(), v = VUES[r[0]] || vAccueil, y = window.pageYOffset;
  /* on quitte une série ou une leçon sur une correction : la question est déjà comptée */
  if (r[0] !== 'serie') { clearInterval(minuteur); taire(); if (S && corrige) { S.i++; corrige = false; choix = []; if (S.i >= S.ids.length) { terminer(); return; } st.encours = S; sauver(); } S = null; }
  if (E && (r[0] !== 'etape' || r[1] !== E.id)) { E = null; corrige = false; choix = []; }
  if (r[0] !== 'cartes') paquet = null;
  const html = v(r[1]); if (!html) return;
  const plein = !!$('.lecteur, .bienvenue', Object.assign(document.createElement('div'), { innerHTML: html }));
  document.documentElement.style.fontSize = 100 * st.reg.taille + '%';
  $('#vue').innerHTML = html; document.body.classList.toggle('enserie', plein); document.body.classList.toggle('surtapis', !plein && (r[0] === 'accueil' || !VUES[r[0]]));
  const o = ONGLET[r[0]] || (VUES[r[0]] ? r[0] : 'accueil'); $('#nav').innerHTML = NAV.map(n => `<a href="#${n[0]}" ${o === n[0] ? 'aria-current="page"' : ''}>${ic(n[2])}<span>${n[1]}</span></a>`).join('');
  majOutils();
  if (garder) window.scrollTo(0, y); else { window.scrollTo(0, 0); const h = $('#vue h1') || $('#vue .q'); if (h && pret) h.focus({ preventScroll: true }); }
  if ($('#tapis')) garer(!garder);
  if (idCourant() && !garder) { if (r[0] === 'serie') demarrerChrono(); if (st.reg.voix) lire1(); }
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
  duel: n => lancer({ type: 'duel', titre: 'Duel de l’étape ' + n, num: +n, ids: idsDuel(+n), corr: 1 }),
  revoir: () => lancer({ type: 'serie', titre: 'À consolider', ids: melange(dues()).slice(0, 20), corr: 1 }),
  rep: v => basculer(+v), valider, suivante: avancer, lireq: lire1, pas: pasSuivant,
  pasavant: () => { E.i = Math.max(0, E.i - 1); while (E.i > 0 && E.pas[E.i].t === 'q') E.i--; rendre(); },
  quitterlecon: () => { if (E && !E.fini && E.i > 0) { const suite = E.i + (corrige ? 1 : 0); st.lecture = { id: E.id, i: suite, ok: E.ok, faux: E.faux, bis: E.bis || 0 }; sauver(); } aller('accueil'); },
  accueil0: () => { acc = 0; rendre(); }, accueil1: () => { acc = 1; rendre(); },
  passer: () => { st.reg.vu = 1; sauver(); rendre(); },
  niveau: v => { st.reg.mode = v; acc = 2; rendre(); },
  rythme: v => { st.reg.objectif = +v; presse('rythme', v); },
  partir: () => { const m = st.reg.mode; st.reg.vu = 1; if (m !== 'revision') st.reg.mode = 'parcours'; sauver(); acc = 0; if (m === 'moyen') { let ids = []; THEMES.forEach(t => { ids = ids.concat(melange(t.d.questions.filter(q => q.diff < 3).map(q => q.id)).slice(0, 2)); }); lancer({ type: 'niveau', titre: 'Test de niveau', ids: melange(ids), corr: 1 }); } else rendre(); },
  quitter: () => confirmer('Quitter la série ?', S && S.type === 'examen' ? 'L’examen est mis en pause. Vous pourrez le reprendre plus tard, à la même question.' : 'Vous pourrez la reprendre plus tard, à la même question.', 'sortir', '', 'Quitter', 'Continuer'),
  sortir: () => { const h = S && S.type === 'duel' ? 'accueil' : 'tests'; fermer(); aller(h); },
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
    if (navigator.share) navigator.share({ title: 'Les Bousquetaires', text: 'Un code pour tous, tous pour le code ! Leçons, quiz et examens blancs pour le permis B.', url: u }).catch(e => { if (e && e.name !== 'AbortError') copie(); }); else copie();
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
document.addEventListener('input', e => { const t = e.target; if (t.id === 'rp') { filtre.txt = t.value; $('#grille').innerHTML = grillePanneaux(); } if (t.id === 'rg') { cherche = t.value; $('#res').innerHTML = resultats(); $('#casiers').hidden = !!cherche.trim(); } if (t.id === 'o-va' || t.id === 'o-vs') majOutils(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.coche) { st.coches[t.dataset.coche] = t.checked ? 1 : 0; sauver(); }
  const m = { 'r-date': ['date', x => x.value], 'r-obj': ['objectif', x => +x.value], 'r-mode': ['mode', x => x.value], 'r-temps': ['temps', x => +x.value], 'r-taille': ['taille', x => +x.value], 'r-voix': ['voix', x => x.checked] }[t.id];
  if (m) { st.reg[m[0]] = m[1](t); sauver(); if (t.id === 'r-taille') document.documentElement.style.fontSize = 100 * st.reg.taille + '%'; if (t.id === 'r-date' && !vierge()) rendre(true); }
});
document.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.corr && e.target.open) detailCorr(e.target); }, true);
document.addEventListener('keydown', e => {
  const v = $('.voile');
  if (v) { if (e.key === 'Escape') fermer(); if (e.key === 'Tab') { const f = Array.from(v.querySelectorAll('button,textarea,a')), a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } } return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'carte') { e.preventDefault(); ACT.tourner(); return; }
  if (!lecteurActif() || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'abcd'.indexOf(e.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(e.key.toLowerCase()) : '1234'.indexOf(e.key), q = qCourante();
  if (!q) { if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) { const b = $('.lecteur footer .btn.plein'); if (b) b.click(); } return; }
  if (e.key.length === 1 && i >= 0 && i < q.r.length && !corrige) basculer(i);
  else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); if (corrige) $('.lecteur footer .btn.plein').click(); else if (complet(q)) valider(); }
});
window.addEventListener('hashchange', () => { fermer(); rendre(); });
let largeur = window.innerWidth >= 640; window.addEventListener('resize', () => { const l = window.innerWidth >= 640; if (l !== largeur) { largeur = l; if ($('#tapis')) rendre(true); } });

rendre(); pret = true; synchroniser();
window.CodeDePoche = { idCourant, PLAN, ETAPES, pasLecon, etat: () => st, Q, PROCHES, examenAlea, quizPanneaux, LECON, question, examenFixe, nbExamens, juste, fusion };
if ('serviceWorker' in navigator && !dansCadre && window.PWA && location.protocol === 'https:' || (window.PWA && location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => { /* sans réseau */ }); } catch (e) { /* */ } }
}());
