/* Illus — voyants du tableau de bord et illustrations pédagogiques (dessins originaux).
   window.Illus = {voyants, voyant(code), icones, icone(code)} — ES2018, sans dépendance. */
(function () {
'use strict';

/* ───────────── Socle ───────────── */
var compteur = 0, defs = [], memo = {};
var FONT = 'Overpass, Arial, sans-serif';
var BLEU = '#0b4ea2', NUIT = '#0a2540', ROUGE = '#d7191f', JAUNE = '#f6c500', BLANC = '#ffffff',
    ASPH = '#3a4048', VERT = '#6fae5b', ORANGE = '#f08a24', CREME = '#f7f2e6', GRIS = '#9aa7b4', ACIER = '#c9d3dc', NOIR = '#1a2029';
var PEAU = ['#f2c39b', '#c68a5b', '#8b5a3b', '#e3aa80'];

function f(v) { return Math.round(v * 10) / 10; }
function rgb(c) {
  c = c.replace('#', '');
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}
function mix(a, b, t) {
  var x = rgb(a), y = rgb(b), o = '#';
  for (var i = 0; i < 3; i++) { var v = Math.round(x[i] + (y[i] - x[i]) * t).toString(16); o += v.length < 2 ? '0' + v : v; }
  return o;
}
function fonce(c, t) { return mix(c, '#0a1a33', t === undefined ? 0.2 : t); }
function clair(c, t) { return mix(c, '#ffffff', t === undefined ? 0.25 : t); }
function nid() { compteur++; return 'il' + compteur; }
function def(cle, fab) {
  if (memo[cle]) return memo[cle];
  var id = nid(); defs.push(fab(id)); memo[cle] = 'url(#' + id + ')';
  return memo[cle];
}
/* dégradé linéaire : dir 'v' (défaut), 'h', 'd' */
function lg(a, b, dir) {
  var xy = dir === 'h' ? 'x1="0" y1="0" x2="1" y2="0"' : dir === 'd' ? 'x1="0" y1="0" x2="1" y2="1"' : 'x1="0" y1="0" x2="0" y2="1"';
  return def('l' + a + b + dir, function (id) {
    return '<linearGradient id="' + id + '" ' + xy + '><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
  });
}
/* dégradé d'opacité d'une même couleur */
function lo(c, o1, o2, dir) {
  var xy = dir === 'h' ? 'x1="0" y1="0" x2="1" y2="0"' : dir === 'hi' ? 'x1="1" y1="0" x2="0" y2="0"' : dir === 'vi' ? 'x1="0" y1="1" x2="0" y2="0"' : 'x1="0" y1="0" x2="0" y2="1"';
  return def('o' + c + o1 + o2 + dir, function (id) {
    return '<linearGradient id="' + id + '" ' + xy + '><stop offset="0" stop-color="' + c + '" stop-opacity="' + o1 + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="' + o2 + '"/></linearGradient>';
  });
}
function rg(a, b, oa, ob) {
  return def('r' + a + b + oa + ob, function (id) {
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + a + '" stop-opacity="' + (oa === undefined ? 1 : oa) + '"/><stop offset="1" stop-color="' + b + '" stop-opacity="' + (ob === undefined ? 1 : ob) + '"/></radialGradient>';
  });
}
function clip(forme, contenu, tr) {
  var id = nid();
  defs.push('<clipPath id="' + id + '">' + forme + '</clipPath>');
  return '<g clip-path="url(#' + id + ')"' + (tr ? ' transform="' + tr + '"' : '') + '>' + contenu + '</g>';
}
function x_(x) { return x ? ' ' + x : ''; }
function R(x, y, w, h, c, r, x2) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"' + (r ? ' rx="' + f(r) + '"' : '') + ' fill="' + c + '"' + x_(x2) + '/>'; }
function C(x, y, r, c, x2) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"' + x_(x2) + '/>'; }
function E(x, y, a, b, c, x2) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(a) + '" ry="' + f(b) + '" fill="' + c + '"' + x_(x2) + '/>'; }
function P(d, c, x2) { return '<path d="' + d + '" fill="' + c + '"' + x_(x2) + '/>'; }
function S(d, c, w, x2) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + f(w) + '" stroke-linecap="round" stroke-linejoin="round"' + x_(x2) + '/>'; }
function SB(d, c, w, x2) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + f(w) + '"' + x_(x2) + '/>'; }
function G(tr, s, x2) { return '<g transform="' + tr + '"' + x_(x2) + '>' + s + '</g>'; }
function T(x, y, t, s, c, x2) { return '<text x="' + f(x) + '" y="' + f(y) + '" font-family="' + FONT + '" font-size="' + s + '" font-weight="700" text-anchor="middle" fill="' + c + '"' + x_(x2) + '>' + t + '</text>'; }
function op(o) { return 'opacity="' + o + '"'; }
function tr(x, y, s, r, fl) {
  return 'translate(' + f(x) + ' ' + f(y) + ')' + (r ? ' rotate(' + f(r) + ')' : '') + (fl ? ' scale(' + (-(s || 1)) + ' ' + (s || 1) + ')' : s && s !== 1 ? ' scale(' + s + ')' : '');
}
function pol(cx, cy, r, a) { a = a * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
/* arc de cercle (angles en degrés, 0 = droite, sens horaire) */
function arc(cx, cy, r, a, b) {
  var p = pol(cx, cy, r, a), q = pol(cx, cy, r, b), g = Math.abs(b - a) > 180 ? 1 : 0;
  return 'M' + f(p[0]) + ' ' + f(p[1]) + 'A' + r + ' ' + r + ' 0 ' + g + ' ' + (b > a ? 1 : 0) + ' ' + f(q[0]) + ' ' + f(q[1]);
}
function O(x, y, r, c, w) { return C(x, y, r, 'none', 'stroke="' + c + '" stroke-width="' + w + '"'); }
function poly(pts) { var s = ''; for (var i = 0; i < pts.length; i += 2) s += (i ? 'L' : 'M') + f(pts[i]) + ' ' + f(pts[i + 1]); return s; }
/* flèche pleine */
function fleche(x1, y1, x2, y2, w, c, x) {
  var a = Math.atan2(y2 - y1, x2 - x1), l = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), t = Math.min(w * 1.7, l * .6), h = w / 2;
  return P('M0 ' + f(-h) + 'H' + f(l - t) + 'V' + f(-w * 1.2) + 'L' + f(l) + ' 0L' + f(l - t) + ' ' + f(w * 1.2) + 'V' + f(h) + 'H0Z', c, 'transform="translate(' + f(x1) + ' ' + f(y1) + ') rotate(' + f(a * 180 / Math.PI) + ')"' + x_(x));
}

/* ───────────── Décors ───────────── */
function ciel(a, b) { return R(0, 0, 640, 400, lg(a || '#8cc8ee', b || '#e8f5fb')); }
function nuage(x, y, s, o) {
  return G(tr(x, y, s), P('M-44 14C-58 14 -58 -6 -40 -7C-38 -24 -12 -28 -4 -14C6 -26 32 -20 30 -4C48 -6 50 14 36 14Z', BLANC) +
    P('M-44 14C-52 14 -55 8 -53 2C-40 8 20 9 44 3C45 9 42 14 36 14Z', '#cfe3ef'), op(o || .92));
}
function soleil(x, y, r) { return C(x, y, r * 1.7, '#fff3c0', op(.35)) + C(x, y, r, '#ffe071'); }
function collines(y, a, b) {
  a = a || '#a9cf97'; b = b || '#8abf74';
  return P('M0 ' + y + 'C90 ' + (y - 52) + ' 190 ' + (y - 46) + ' 290 ' + (y - 12) + 'C400 ' + (y - 60) + ' 520 ' + (y - 58) + ' 640 ' + (y - 22) + 'V400H0Z', a) +
    P('M0 ' + (y - 6) + 'C120 ' + (y - 34) + ' 230 ' + (y + 12) + ' 340 ' + (y + 4) + 'C450 ' + (y - 26) + ' 560 ' + (y - 4) + ' 640 ' + (y + 6) + 'V400H0Z', b);
}
function arbre(x, y, s, c) {
  c = c || '#5b9a49';
  return G(tr(x, y, s), E(4, 1, 30, 5, NUIT, op(.16)) + P('M-5 0L-3 -34H3L6 0Z', '#7a5638') + P('M1 0L1 -34H3L6 0Z', '#5f4129') +
    P('M0 -98C22 -100 32 -80 26 -68C40 -58 32 -30 6 -32C-18 -28 -38 -40 -28 -62C-34 -80 -18 -98 0 -98Z', c) +
    P('M10 -96C26 -92 31 -78 26 -68C40 -58 32 -30 6 -32C0 -31 -6 -31 -11 -32C18 -36 24 -60 10 -96Z', fonce(c, .2)));
}
function sapin(x, y, s, c, neige) {
  c = c || '#3f7f5a';
  var o = R(-4, -12, 8, 12, '#6b4a32');
  [[-10, 30, 34], [-36, 25, 32], [-60, 19, 30]].forEach(function (q) {
    o += P('M0 ' + (q[0] - q[2]) + 'L' + q[1] + ' ' + q[0] + 'H' + (-q[1]) + 'Z', c) + P('M0 ' + (q[0] - q[2]) + 'L' + q[1] + ' ' + q[0] + 'H6Z', fonce(c, .22));
    if (neige) o += P('M0 ' + (q[0] - q[2]) + 'L' + f(q[1] * .6) + ' ' + f(q[0] - q[2] * .4) + 'L' + f(q[1] * .2) + ' ' + f(q[0] - q[2] * .5) + 'L' + f(-q[1] * .15) + ' ' + f(q[0] - q[2] * .32) + 'L' + f(-q[1] * .6) + ' ' + f(q[0] - q[2] * .4) + 'Z', BLANC);
  });
  return G(tr(x, y, s), o);
}
function ville(y, a, b) {
  a = a || '#a9c3d6'; b = b || '#8dadc4';
  var o = '', h1 = [70, 110, 84, 130, 96, 74, 118, 88, 140, 100, 78, 122], h2 = [46, 72, 54, 88, 60, 80, 50, 92, 58, 70], i, j;
  for (i = 0; i < 12; i++) o += R(i * 54 - 4, y - h1[i], 50, h1[i] + 4, a);
  for (i = 0; i < 10; i++) {
    o += R(i * 66 - 10, y - h2[i], 58, h2[i] + 4, b);
    for (j = 0; j < 3; j++) o += R(i * 66 - 1 + j * 16, y - h2[i] + 11, 8, 11, clair(b, .42)) + (h2[i] > 56 ? R(i * 66 - 1 + j * 16, y - h2[i] + 32, 8, 11, clair(b, .42)) : '');
  }
  return o;
}
function montagnes(y, a, b) {
  a = a || '#9db6cc'; b = b || '#7f9db8';
  return P('M-10 ' + y + 'L90 ' + (y - 120) + 'L170 ' + (y - 40) + 'L270 ' + (y - 150) + 'L370 ' + (y - 40) + 'L480 ' + (y - 130) + 'L650 ' + y + 'Z', a) +
    P('M270 ' + (y - 150) + 'L370 ' + (y - 40) + 'L340 ' + y + 'H290L300 ' + (y - 70) + 'Z M480 ' + (y - 130) + 'L650 ' + y + 'H500L510 ' + (y - 60) + 'Z M90 ' + (y - 120) + 'L170 ' + (y - 40) + 'L150 ' + y + 'H105L112 ' + (y - 60) + 'Z', b) +
    P('M270 ' + (y - 150) + 'l30 33 -14 -4 -14 12 -12 -10 -18 6Z M480 ' + (y - 130) + 'l32 24 -16 -3 -14 13 -12 -10 -16 7Z M90 ' + (y - 120) + 'l24 24 -12 -3 -12 11 -10 -9 -10 4Z', BLANC);
}
/* chaussée horizontale vue de côté / en légère plongée */
function chaussee(y, h, ligne) {
  var o = R(0, y, 640, h, lg('#4a515a', '#343a42')) + R(0, y, 640, 4, '#7d858e') + R(0, y + h - 4, 640, 4, '#262b31');
  if (ligne !== 0) for (var i = -20; i < 640; i += 92) o += P('M' + i + ' ' + (y + h * .5 + 3) + 'h48l-6 7h-48Z', '#f1f4f6');
  return o;
}
function glissiere(y, x0, x1) {
  var o = '';
  for (var i = x0 + 20; i < x1; i += 90) o += R(i, y + 4, 8, 34, '#7c8791') + R(i + 5, y + 4, 3, 34, '#5e6872');
  return o + R(x0, y, x1 - x0, 18, lg('#dfe6ec', '#9eabb7')) + R(x0, y + 7, x1 - x0, 4, '#7f8d9a');
}
/* fond d'objet en gros plan : dégradé, disque clair, plan de pose */
function fondObjet(a, b, sol, y) {
  var o = R(0, 0, 640, 400, lg(a, b)) + C(320, 190, 215, BLANC, op(.13)) + C(320, 190, 160, BLANC, op(.1));
  if (sol) o += R(0, y || 320, 640, 400, lg(sol, fonce(sol, .16))) + R(0, y || 320, 640, 3, BLANC, 0, op(.3));
  return o;
}
function ombre(x, y, a, b, o) { return E(x, y, a, b, NUIT, op(o || .2)); }

/* ───────────── Véhicules ───────────── */
/* roue vue de profil */
function roue(x, y, r, o) {
  o = o || {};
  var s = C(0, 0, 100, '#20252b') + SB(arc(0, 0, 91, -200, -70), '#4b535c', 5, 'stroke-linecap="round"') + C(0, 0, 70, '#0f1216') + C(0, 0, 66, lg('#eef2f5', '#8b98a5', 'd')) + C(0, 0, 58, '#5b6670');
  var i, a, n = o.n || 5;
  for (i = 0; i < n; i++) { a = i * 360 / n; s += G('rotate(' + f(a) + ')', P('M-11 -12L-9 -61H9L11 -12Z', lg('#f2f5f7', '#b3bfca', 'h')) + P('M2 -12L3 -61H9L11 -12Z', '#94a2af')); }
  s += C(0, 0, 18, '#dbe2e8') + C(0, 0, 10, '#7a8794');
  return G(tr(x, y, r / 100), s);
}
/* silhouette d'occupant dans une vitre */
function occupant(x, y, p, c, h) {
  return P('M' + (x - 15) + ' ' + (y + 27) + 'C' + (x - 15) + ' ' + (y + 10) + ' ' + (x + 13) + ' ' + (y + 10) + ' ' + (x + 13) + ' ' + (y + 27) + 'Z', c) +
    C(x, y, 9.5, p) + P('M' + (x + 7) + ' ' + (y - 5) + 'C' + (x + 5) + ' ' + (y - 15) + ' ' + (x - 11) + ' ' + (y - 14) + ' ' + (x - 11) + ' ' + (y + 1) + 'C' + (x - 11) + ' ' + (y + 4) + ' ' + (x - 9) + ' ' + (y + 7) + ' ' + (x - 7) + ' ' + (y + 6) + 'C' + (x - 6) + ' ' + (y - 1) + ' ' + (x - 3) + ' ' + (y - 5) + ' ' + (x + 7) + ' ' + (y - 5) + 'Z', h || '#3b2a20');
}
/* voiture de profil, avant à droite ; origine : sol, milieu ; longueur 296 */
function auto(x, y, s, c, o) {
  o = o || {};
  var corps = 'M-146 -34C-151 -52 -149 -68 -141 -77C-132 -94 -118 -112 -104 -118C-70 -131 -2 -131 24 -122C46 -113 64 -99 82 -83C112 -80 137 -73 145 -58C150 -48 150 -38 147 -28Q145 -19 136 -19H-136Q-145 -20 -146 -34Z';
  var g = ombre(2, 1, 152, 8, .28);
  g += P(corps, c);
  var inter = R(-160, -140, 320, 26, clair(c, .22)) + P('M-160 -58C-60 -66 60 -66 160 -52V0H-160Z', fonce(c, .16)) + P('M-160 -36H160V0H-160Z', '#2b3138') + P('M82 -83C112 -80 137 -73 145 -58L136 -62C118 -72 100 -76 74 -78Z', clair(c, .3));
  g += clip(P(corps, c), inter);
  var vitre = 'M-115 -84C-106 -100 -98 -108 -89 -111C-68 -117 -46 -118 -31 -118V-84Z M-23 -84V-118C0 -118 13 -117 20 -113C37 -105 50 -95 61 -84Z';
  g += P(vitre, lg('#dff1fb', '#8fb7d2'));
  var dedans = '';
  (o.occ || []).forEach(function (q) { dedans += occupant(q[0], -101, q[1], q[2], q[3]); });
  dedans += P('M-72 -120L-96 -80H-82L-58 -120Z M8 -120L-14 -80H2L24 -120Z', BLANC, op(.35));
  g += clip(P(vitre, c), dedans);
  g += S('M-27 -83V-30M64 -82C68 -62 62 -46 56 -32M-116 -83C-110 -68 -108 -60 -100 -56', fonce(c, .38), 1.8) + R(-52, -74, 16, 4, fonce(c, .45), 2) + R(30, -74, 16, 4, fonce(c, .45), 2);
  g += P('M118 -75C134 -72 143 -66 146 -57L127 -60Z', o.feux ? '#fff3b0' : '#eef6fb') + P('M-141 -77L-127 -79L-131 -63L-148 -61Z', '#c8161c') + R(140, -47, 9, 7, '#ffd9a0', 2);
  g += P('M52 -92C56 -98 68 -96 68 -88C66 -84 56 -84 53 -86Z', fonce(c, .25));
  [-92, 93].forEach(function (cx) { g += P('M' + (cx - 34) + ' -19C' + (cx - 38) + ' -74 ' + (cx + 38) + ' -74 ' + (cx + 34) + ' -19Z', '#14181d'); });
  g += roue(-92, -27, 27) + roue(93, -27, 27);
  if (o.detresse) g += C(141, -66, 20, rg('#ffc04a', '#ffb02e', .8, 0)) + C(141, -66, 5, '#ff9a10') + C(-143, -70, 20, rg('#ffc04a', '#ffb02e', .8, 0)) + C(-143, -70, 5, '#ff9a10');
  if (o.stop) g += C(-143, -70, 24, rg('#ff5a48', '#ff3a30', .7, 0)) + P('M-141 -77L-127 -79L-131 -63L-148 -61Z', '#ff4a3c');
  if (o.dessus) g += o.dessus;
  return G(tr(x, y, s, o.rot || 0, o.g), g);
}
/* voiture vue de dessus, avant vers le haut ; 92 × 200 */
function autoHaut(x, y, s, c, rot, o) {
  o = o || {};
  var b = 'M-40 -82C-38 -97 -22 -100 0 -100C22 -100 38 -97 40 -82L45 -40V72C45 92 37 99 24 100H-24C-37 99 -45 92 -45 72V-40Z';
  var g = P(b, NUIT, 'transform="translate(6 7)" ' + op(.28)) + P('M-45 -36L-56 -32C-59 -26 -54 -22 -45 -24Z M45 -36L56 -32C59 -26 54 -22 45 -24Z', fonce(c, .3)) + P(b, c) +
    P('M8 -100C24 -99 38 -96 40 -82L45 -40V72C45 92 37 99 24 100H10C28 90 30 60 30 0C30 -50 26 -84 8 -100Z', fonce(c, .15)) +
    S('M-27 -90C-31 -70 -34 -58 -35 -44M27 -90C31 -70 34 -58 35 -44', fonce(c, .3), 1.6) +
    P('M-37 -36C-20 -50 20 -50 37 -36L31 -10C14 -17 -14 -17 -31 -10Z', lg('#cfe6f4', '#6f9ab8')) + P('M-22 -42L-8 -46L-16 -14L-28 -11Z', BLANC, op(.4)) +
    P('M-30 58C-14 63 14 63 30 58L36 80C16 87 -16 87 -36 80Z', lg('#6f9ab8', '#a9cbe0')) +
    P('M-40 -26L-34 -6V52L-40 66Z M40 -26L34 -6V52L40 66Z', '#5f88a4') +
    P('M-31 -8C-14 -15 14 -15 31 -8V54C14 60 -14 60 -31 54Z', clair(c, .16)) + P('M10 -13C18 -12 25 -10 31 -8V54C25 56 18 57 10 58Z', c) +
    P('M-38 -84C-37 -92 -30 -96 -21 -97L-24 -87Z M38 -84C37 -92 30 -96 21 -97L24 -87Z', '#fff4c4') + P('M-43 84C-41 94 -34 98 -24 99V93Z M43 84C41 94 34 98 24 99V93Z', '#d8232a');
  return G(tr(x, y, s, rot || 0), g);
}
/* voiture vue de face ; origine : sol, milieu ; largeur 224, hauteur 166 */
function autoFace(x, y, s, c, o) {
  o = o || {};
  var g = ombre(0, 0, 122, 9, .3) + R(-100, -44, 36, 44, '#1b2026', 7) + R(64, -44, 36, 44, '#1b2026', 7) + R(-86, -44, 22, 44, '#0f1216', 5) + R(64, -44, 14, 44, '#0f1216', 5);
  g += E(-97, -112, 14, 9, fonce(c, .15)) + E(97, -112, 14, 9, fonce(c, .3)) + R(-88, -112, 10, 6, fonce(c, .3)) + R(78, -112, 10, 6, fonce(c, .3));
  g += P('M-82 -96C-68 -140 -60 -157 -44 -161C-16 -167 16 -167 44 -161C60 -157 68 -140 82 -96Z', c) + P('M26 -164C32 -163 38 -162 44 -161C60 -157 68 -140 82 -96H66C60 -130 48 -152 26 -164Z', fonce(c, .22));
  var v = 'M-72 -98C-61 -134 -53 -149 -42 -152C-14 -157 14 -157 42 -152C53 -149 61 -134 72 -98Z';
  g += P(v, lg('#cfe8f6', '#7ba6c2'));
  g += clip(P(v, c), (o.dedans || (P('M-52 -98C-52 -122 -20 -122 -20 -98Z M20 -98C20 -122 52 -122 52 -98Z', '#4d6c82') + R(-44, -136, 16, 18, '#4d6c82', 6) + R(28, -136, 16, 18, '#4d6c82', 6))) + P('M-14 -160L-46 -96H-18L14 -160Z M26 -160L-6 -96H4L36 -160Z', BLANC, op(.28)));
  g += P('M-110 -30C-115 -62 -112 -84 -96 -94C-50 -108 50 -108 96 -94C112 -84 115 -62 110 -30C108 -20 100 -18 92 -18H-92C-100 -18 -108 -20 -110 -30Z', c);
  g += P('M-94 -94C-50 -108 50 -108 94 -94C80 -80 60 -74 0 -74C-60 -74 -80 -80 -94 -94Z', clair(c, .2)) + S('M-52 -100C-48 -88 -46 -82 -44 -75M52 -100C48 -88 46 -82 44 -75', fonce(c, .12), 1.6);
  g += P('M60 -74C90 -78 106 -86 109 -66C113 -50 112 -40 110 -30C108 -20 100 -18 92 -18H60Z', fonce(c, .16));
  g += P('M-56 -68H56L48 -52H-48Z', '#1c2229') + S('M-50 -63H50M-48 -57H48', '#4a545f', 1.6);
  g += P('M-98 -38C-60 -44 60 -44 98 -38L92 -18H-92Z', '#262c33') + R(-34, -47, 68, 17, '#f7f8f9', 2.5) + R(-34, -47, 8, 17, BLEU, 2) + R(26, -47, 8, 17, BLEU, 2) + (o.plaque === 0 ? '' : S('M-19 -38.5H19', '#5b6670', 4, 'stroke-dasharray="7 6"'));
  var ph = o.feux ? '#fffbe0' : '#e6f0f6';
  g += P('M-104 -86C-94 -82 -78 -76 -64 -74L-68 -56C-86 -56 -100 -60 -107 -66Z', '#28303a') + P('M104 -86C94 -82 78 -76 64 -74L68 -56C86 -56 100 -60 107 -66Z', '#28303a') + C(-87, -69, 9, ph) + C(87, -69, 9, ph) + C(-72, -65, 5, o.feux ? '#fff1a8' : '#bccad5') + C(72, -65, 5, o.feux ? '#fff1a8' : '#bccad5');
  return G(tr(x, y, s), g);
}
/* voiture vue de l'arrière */
function autoArriere(x, y, s, c, o) {
  o = o || {};
  var g = ombre(0, 0, 122, 9, .3) + R(-100, -44, 36, 44, '#1b2026', 7) + R(64, -44, 36, 44, '#1b2026', 7) + R(-86, -44, 22, 44, '#0f1216', 5) + R(64, -44, 14, 44, '#0f1216', 5);
  g += E(-95, -112, 13, 8, fonce(c, .2)) + E(95, -112, 13, 8, fonce(c, .35));
  g += P('M-86 -90C-72 -140 -64 -158 -48 -163C-18 -170 18 -170 48 -163C64 -158 72 -140 86 -90Z', c) + P('M28 -167C35 -166 42 -165 48 -163C64 -158 72 -140 86 -90H68C62 -128 50 -154 28 -167Z', fonce(c, .22));
  g += P('M-110 -30C-115 -62 -113 -86 -96 -98C-50 -104 50 -104 96 -98C113 -86 115 -62 110 -30C108 -20 100 -18 92 -18H-92C-100 -18 -108 -20 -110 -30Z', c) + P('M66 -101C80 -100 90 -99 96 -98C113 -86 115 -62 110 -30C108 -20 100 -18 92 -18H60C74 -40 76 -80 66 -101Z', fonce(c, .16));
  if (!o.ouvert) {
    g += P('M-68 -100C-60 -134 -53 -149 -43 -152C-14 -157 14 -157 43 -152C53 -149 60 -134 68 -100C30 -104 -30 -104 -68 -100Z', lg('#a9cde2', '#4f7490')) + P('M-16 -154L-44 -102H-22L6 -154Z', BLANC, op(.25));
    g += S('M0 -103L-34 -111', '#1b2026', 4.5) + S('M-12 -108L-58 -113', '#1b2026', 3) + C(0, -102, 5, '#1b2026');
    g += R(-24, -163, 48, 6, o.stop ? '#ff4a3c' : '#a5151a', 3);
    g += S('M-70 -97C-72 -70 -66 -54 -60 -48H60C66 -54 72 -70 70 -97', fonce(c, .28), 1.8);
    g += R(-34, -76, 68, 18, '#f7f8f9', 2.5) + R(-34, -76, 8, 18, BLEU, 2) + R(26, -76, 8, 18, BLEU, 2) + S('M-19 -67H19', '#5b6670', 4, 'stroke-dasharray="7 6"') + R(-20, -84, 40, 5, fonce(c, .4), 2.5);
  } else g += o.ouvert;
  g += P('M-100 -38C-60 -43 60 -43 100 -38L92 -18H-92Z', '#262c33') + R(-92, -33, 18, 6, '#c8161c', 2) + R(74, -33, 18, 6, '#c8161c', 2);
  var f1 = o.stop ? '#ff4a3c' : '#c8161c';
  [-1, 1].forEach(function (k) {
    g += G('scale(' + k + ' 1)', P('M74 -97C84 -98 92 -98 97 -96C108 -88 112 -76 112 -62L78 -60C74 -72 72 -84 74 -97Z', '#7c0f14') + P('M78 -93C86 -95 92 -95 96 -92C104 -86 107 -80 108 -76L77 -78Z', f1) + P('M77 -75L108 -73L109 -68H78Z', '#ffa62b') + P('M78 -66H109V-63H78Z', '#eef3f6'));
    if (o.stop) g += C(k * 92, -80, 34, rg('#ff5a48', '#ff3a30', .55, 0));
  });
  return G(tr(x, y, s), g);
}

/* ───────────── Personnages ───────────── */
/* membre articulé : pts à plat, largeur, couleur ; un plan d'ombre décalé */
function mb(pts, w, c, x) {
  var d = poly(pts), q = [], i;
  for (i = 0; i < pts.length; i += 2) q.push(pts[i] + w * .2, pts[i + 1] + w * .22);
  return S(d, c, w, x) + S(poly(q), fonce(c, .17), w * .4);
}
/* tête : v 'face' | 'profil' (regard à droite), g = miroir ; st = coiffure */
function tete(x, y, s, o) {
  o = o || {};
  var p = o.p || PEAU[0], h = o.h || '#4a3020', po = fonce(p, .13), t = '', st = o.st || 'court', tr2 = '#2a2320';
  if (o.v === 'profil') {
    if (st === 'long') t += P('M10 -26C-16 -40 -36 -18 -30 14C-30 30 -26 38 -14 40C-6 34 -4 20 -6 6Z', fonce(h, .2));
    if (st === 'chignon') t += C(-24, -20, 11, fonce(h, .15));
    t += P('M-16 -25C4 -33 20 -24 20 -10C20 -6 21 -4 26 3C26 6 23 6 21 7C22 9 22 11 20 12C21 14 21 15 20 17C19 24 13 28 5 27L-4 24C-15 20 -20 8 -20 -6Z', p);
    t += P('M-14 -4C-4 2 0 12 5 27L-4 24C-15 20 -20 8 -20 -6Z', po);
    if (o.barbe) t += P('M-9 4C-8 14 6 12 13 15C17 16 21 14 20 17C19 26 12 31 4 30C-6 28 -12 20 -12 6Z', h);
    if (st !== 'chauve') t += P('M19 -14C18 -35 -12 -40 -24 -22C-31 -8 -26 10 -17 17C-13 12 -15 4 -11 -1C-6 -6 -8 -12 -2 -15C6 -13 12 -13 19 -14Z', h) + P('M-24 -22C-31 -8 -26 10 -17 17C-13 12 -15 4 -11 -1C-16 -6 -20 -12 -24 -22Z', fonce(h, .28));
    t += C(-5, 2, 5, p) + C(-4.4, 2.6, 2.6, po);
    if (o.exp === 'clos') t += S('M10 -3Q13 0 17 -3', tr2, 2); else t += E(14, -4, 2, 3, tr2);
    t += S('M9 -11Q13 -14 18 -11', fonce(h, .1), 2.2) + S(o.exp === 'ouvert' ? 'M19 14Q14 15 13 17' : 'M20 13Q16 15 12 13.5', '#9a4a3c', 2);
  } else {
    if (st === 'long') t += P('M-27 -8C-34 20 -34 34 -29 42C-22 47 -13 42 -12 30V0H12V30C13 42 22 47 29 42C34 34 34 20 27 -8Z', fonce(h, .22));
    if (st === 'chignon') t += C(0, -34, 11, fonce(h, .15));
    t += C(-22, 1, 5.5, p) + C(22, 1, 5.5, po);
    t += P('M-22 -8C-22 -33 22 -33 22 -8C22 14 13 29 0 29C-13 29 -22 14 -22 -8Z', p) + P('M7 -26C17 -25 22 -18 22 -8C22 14 13 29 0 29C11 18 14 -6 7 -26Z', po);
    if (o.barbe) t += P('M-22 0C-20 6 -16 10 -10 10C-4 7 4 7 10 10C16 10 20 6 22 0C22 18 12 32 0 32C-12 32 -22 18 -22 0Z', h);
    if (st !== 'chauve') t += P('M-24 -3C-31 -40 31 -42 24 -3C22 -12 18 -18 10 -19C-4 -15 -14 -17 -18 -14C-21 -11 -23 -8 -24 -3Z', h) + P('M8 -31C22 -28 28 -20 24 -3C22 -12 18 -18 10 -19Z', fonce(h, .28));
    if (o.exp === 'clos' || o.exp === 'baille') t += S('M-13 -1Q-9 2 -5 -1M5 -1Q9 2 13 -1', tr2, 2.2);
    else if (o.exp === 'fatigue') t += E(-9, 1, 4.6, 3, BLANC) + E(9, 1, 4.6, 3, BLANC) + C(-9, 2, 2, tr2) + C(9, 2, 2, tr2) + P('M-14.5 1.5Q-9 -5 -3.5 1.5Z M3.5 1.5Q9 -5 14.5 1.5Z', po) + S('M-14 1H-4M4 1H14', tr2, 1.8) + S('M-13 7Q-9 9 -5 7M5 7Q9 9 13 7', fonce(p, .28), 1.6);
    else t += E(-9, 0, 2.2, 3.1, tr2) + E(9, 0, 2.2, 3.1, tr2);
    t += S('M-14 -8Q-9 -11 -5 -8.5M5 -8.5Q9 -11 14 -8', fonce(h, .1), 2.2) + S('M0 3Q3 8 -1 9', fonce(p, .3), 1.8);
    if (o.exp === 'baille') t += E(0, 18, 6.5, 8, '#6d2320') + E(0, 22, 4, 3, '#d3756a');
    else if (o.exp === 'sourire') t += P('M-8 14Q0 24 8 14Z', BLANC) + S('M-8 14Q0 23 8 14', '#9a4a3c', 1.8);
    else t += S(o.exp === 'fatigue' ? 'M-6 18Q0 15 6 18' : 'M-6 16Q0 20 6 16', '#9a4a3c', 2);
  }
  return G(tr(x, y, s, o.rot || 0, o.g), t);
}
/* gilet haute visibilité posé sur un tracé de torse */
function bandes(d) { return S(d, '#fffdf0', 9) + S(d, '#c9d0d4', 3); }
var GILET = '#dfe819';

/* ───────────── Mains ───────────── */
/* index tendu vers le haut : bout du doigt à l'origine, poignet vers (14,170) */
function mainIndex(x, y, s, rot, p, manche, fl) {
  p = p || PEAU[0]; var o = fonce(p, .16), l = fonce(p, .34);
  var g = P('M-2 92C-8 120 0 140 2 190H50C50 150 62 130 60 92Z', p) + P('M34 96C38 130 34 150 36 190H50C50 150 62 130 60 92Z', o) +
    S('M0 9V84', p, 18) + S('M4.5 12V80', o, 5) + P('M-6 4Q0 -5 6 4L5 13Q0 16 -5 13Z', clair(p, .55)) +
    S('M20 66V90', p, 17) + S('M36 68V92', p, 17) + S('M51 74V94', p, 15) + S('M28.5 64V94M43.7 68V96', l, 2) +
    S('M-3 108C6 98 20 98 30 104', p, 17) + S('M-2 115C8 107 22 107 34 111', l, 2);
  if (manche) g += R(-6, 168, 64, 60, manche, 8) + R(34, 168, 24, 60, fonce(manche, .2), 8) + R(-9, 164, 70, 14, clair(manche, .15), 6);
  return G(tr(x, y, s, rot || 0, fl), g);
}
/* main à plat vue de dessus, doigts vers le haut, paume centrée à l'origine */
function mainPlat(x, y, s, rot, p, manche, fl, serre) {
  p = p || PEAU[0]; var o = fonce(p, .14), l = fonce(p, .32), k = serre ? 0 : 1;
  var g = P('M-24 -12C-27 14 -20 34 -17 74H17C20 34 27 14 24 -12Z', p) + P('M8 -12C12 14 6 40 7 74H17C20 34 27 14 24 -12Z', o) +
    S('M-18 -14L' + (-18 - 5 * k) + ' -46', p, 13) + S('M-6 -16L' + (-6 - 1 * k) + ' -57', p, 13) + S('M6.5 -16L' + (6.5 + 2 * k) + ' -54', p, 13) + S('M18.5 -12L' + (18.5 + 7 * k) + ' -40', p, 12) +
    S('M-20 14C-32 6 -36 -4 ' + (-37) + ' -16', p, 13) + S('M-12 -12L' + (-12 - 2 * k) + ' -40M0 -14V-46M12.5 -12L' + (12.5 + 4 * k) + ' -38', l, 1.8);
  if (manche) g += R(-23, 58, 46, 80, manche, 7) + R(6, 58, 17, 80, fonce(manche, .2), 7) + R(-26, 54, 52, 13, clair(manche, .16), 6);
  return G(tr(x, y, s, rot || 0, fl), g);
}
/* main fermée sur une barre horizontale passant par l'origine, avant-bras vers le bas */
function mainPoing(x, y, s, rot, p, manche, fl) {
  p = p || PEAU[0]; var o = fonce(p, .15), l = fonce(p, .32);
  var g = P('M-27 0C-30 26 -22 44 -19 84H19C22 44 30 26 27 0Z', p) + P('M10 4C14 28 6 48 7 84H19C22 44 30 26 27 0Z', o) +
    S('M-20 -9V12M-6.5 -12V14M7 -12V14M20 -9V11', p, 13.5) + S('M23 -6V10', o, 5) + S('M-13.3 -12V12M.2 -13V13M13.5 -12V12', l, 2) + S('M-24 26C-12 20 0 20 9 25', p, 13) + S('M-22 33C-10 28 2 28 12 31', l, 1.8);
  if (manche) g += R(-26, 68, 52, 90, manche, 8) + R(8, 68, 18, 90, fonce(manche, .2), 8) + R(-29, 64, 58, 14, clair(manche, .16), 6);
  return G(tr(x, y, s, rot || 0, fl), g);
}
/* triangle de présignalisation ; origine : base, milieu ; largeur 100 */
function triangle(x, y, s) {
  return G(tr(x, y, s), ombre(4, 1, 58, 6, .25) + S('M-34 0H34M-20 0L-28 -8M20 0L28 -8', '#454d56', 5) + P('M0 -96L54 -4Q55 0 50 0H-50Q-55 0 -54 -4Z', '#e0242a') + P('M0 -96L54 -4Q55 0 50 0H42L-4 -89Z', '#b3141a') +
    P('M0 -64L30 -13H-30Z', '#f7d9d2') + P('M0 -56L23 -17H-23Z', '#ff7a5c') + S('M0 -84L42 -8H-42Z', '#ff8f86', 2.5));
}

/* ───────────── Enveloppes ───────────── */
function svg(vb, label, contenu) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" role="img" aria-label="' + label + '">' + (defs.length ? '<defs>' + defs.join('') + '</defs>' : '') + contenu + '</svg>';
}
function raz() { defs = []; memo = {}; }
function inconnu(vb, w, h) {
  return svg(vb, 'Image indisponible', R(0, 0, w, h, '#c4ccd4', w * .04) + T(w / 2, h / 2 + h * .17, '?', f(h * .5), '#7d8893'));
}

/* ───────────── Voyants ───────────── */
var CV = { rouge: '#ff3b30', orange: '#ffa31a', vert: '#38d565', bleu: '#4a93ff' };
/* s(d) : trait normalisé ; p(d) : plein */
var DV = (function () {
  var c = 'currentColor', N = '#0c0f13';
  function s(d, w, x) { return S(d, c, w || 4.5, x); }
  function p(d) { return P(d, c); }
  function excl(x, y, k) { return G(tr(x, y, k || 1), P('M-4 -15.5Q0 -18 4 -15.5L2.5 4.5H-2.5Z', c) + C(0, 11, 3.6, c)); }
  function vague(x, y, d) { return G(tr(x, y, 1, 0, d), s('M0 20C-7 13 7 7 0 0C-7 -7 7 -13 0 -20', 4) + p('M-6.5 -17L1.5 -29L7 -16Z')); }
  /* projecteur : cuvette à droite, glace à gauche */
  function proj(x) { return s('M' + x + ' 28C' + (x + 34) + ' 24 ' + (x + 34) + ' 76 ' + x + ' 72C' + (x - 6) + ' 58 ' + (x - 6) + ' 42 ' + x + ' 28Z', 5); }
  var cad = s('M29.2 66.9A27 27 0 1 1 70.8 66.9', 4.5) + s('M50 23V29M29 34L33.5 38M71 34L66.5 38M23 55H29M77 55H71', 3.2);
  return {
    huile: p('M27 46H57L64 53L83 41.5L86 45.5L66 68H33C29 68 27 66 27 62Z') + s('M27 50L14 44.5L17 58L27 62', 4) + p('M39 38H45V46H39Z M32 33.5H52V38.5H32Z') + p('M88 55C92 62 93.5 64 93.5 67A5.3 5.3 0 0 1 82.5 67C82.5 64 84 62 88 55Z'),
    temperature: s('M50 18V58', 7) + C(50, 60, 9, c) + s('M54 22H66M54 33H66M54 44H66', 4) + s('M12 62C17 56 22 56 26 62C30 67 34 66 37 63M88 62C83 56 78 56 74 62C70 67 66 66 63 63', 4.2) + s('M12 80C18 74 24 74 31 80C38 86 44 86 50 80C56 74 62 74 69 80C76 86 82 86 88 80', 4.2),
    batterie: s('M16 36H84V76H16Z', 5) + p('M23 26H38V36H23Z M62 26H77V36H62Z') + s('M25 55H37M63 55H77M70 48V62', 5),
    frein: SB('M50 28A22 22 0 1 1 49.9 28Z', c, 5) + s(arc(50, 50, 33, -48, 48) + arc(50, 50, 33, 132, 228), 5) + excl(50, 52, .92),
    airbag: C(70, 23, 8.5, c) + s('M70 41L67 65', 13) + s('M66 68H45L38 84', 8.5) + s('M67 44L52 54', 6) + C(36, 40, 16, 'none', 'stroke="currentColor" stroke-width="5"'),
    ceinture: C(50, 22, 10, c) + p('M29 82V56C29 42 36 37 50 37C64 37 71 42 71 56V82Z') + SB('M75 32L24 84', N, 15) + SB('M75 32L24 84', c, 6),
    direction: C(41, 52, 25, 'none', 'stroke="currentColor" stroke-width="5.5"') + C(41, 53, 7, c) + s('M17 49H35M65 49H47M41 58V76', 5) + excl(83, 51, 1.25),
    moteur: s('M31 37H61L69 46H75V39H84V71H75V64H69L62 72H42L34 64H31Z', 4.8) + s('M46 37V27M35 26H57M31 52H19M18 42V64', 4.8),
    abs: SB('M50 26A24 24 0 1 1 49.9 26Z', c, 4.6) + s(arc(50, 50, 34, -48, 48) + arc(50, 50, 34, 132, 228), 4.8) + T(50, 56.3, 'ABS', 17.5, c, 'textLength="35" lengthAdjust="spacingAndGlyphs"'),
    esp: p('M33 20C34 16 37 14 41 14H59C63 14 66 16 67 20L71 32C75 33 76 36 76 39V52H24V39C24 36 25 33 29 32Z') + P('M38 20H62L65 31H35Z', N) + C(33, 41, 3.4, N) + C(67, 41, 3.4, N) + p('M27 52H37V58H27Z M63 52H73V58H63Z') + s('M34 65C22 72 46 78 34 87M66 65C54 72 78 78 66 87', 5),
    plaquettes: C(50, 50, 20, 'none', 'stroke="currentColor" stroke-width="5.5"') + SB(arc(50, 50, 33, -56, 56) + arc(50, 50, 33, 124, 236), c, 5.5, 'stroke-dasharray="11.5 6"'),
    pneu: s('M31 21C14 40 16 58 28 71H72C84 58 86 40 69 21', 5) + s('M30 74V81M40 74V81M50 74V81M60 74V81M70 74V81', 5) + excl(50, 46, 1.15),
    essence: p('M22 24C22 20 24 18 28 18H52C56 18 58 20 58 24V78H22Z M17 78H63V84H17Z') + P('M29 26H51V43H29Z', N) + s('M58 50H63C67 50 68 52 68 56V69C68 77 80 77 80 69V42L68 29', 4.5) + p('M71 36L82 40V52H76C73 52 71 50 71 47Z'),
    prechauffage: s('M9 66H22C39 66 43 31 32 31C21 31 25 66 42 66C59 66 63 31 52 31C41 31 45 66 62 66C79 66 81 31 71 31C61 31 65 66 79 66H91', 5),
    'lave-glace': s('M13 37C36 21 64 21 87 37L77 74C60 65 40 65 23 74Z', 4.8) + s('M50 84V47', 4.5) + s('M47 41C40 32 30 36 28 50M53 41C60 32 70 36 72 50', 4.2, 'stroke-dasharray=".1 7"') + s('M50 40V38', 4.5),
    porte: s('M37 16C43 12 57 12 63 16L66 32V80C60 87 40 87 34 80V32Z', 4.5) + s('M36 35C44 31 56 31 64 35M37 72C44 76 56 76 63 72', 4) + s('M34 38L13 52M66 38L87 52', 5) + s('M34 56L18 67M66 56L82 67', 5),
    'feux-position': s('M36 30C58 27 58 73 36 70C32 58 32 42 36 30Z M64 30C42 27 42 73 64 70C68 58 68 42 64 30Z'.replace('C58 27 58 73', 'C52 28 52 72').replace('C42 27 42 73', 'C48 28 48 72'), 4.8) + s('M24 36L12 31M23 50H9M24 64L12 69M76 36L88 31M77 50H91M76 64L88 69', 4.6),
    'feux-croisement': proj(56) + s('M44 30L15 38M42 41L13 49M42 52L13 60M42 63L13 71M44 73L17 80', 4.8),
    'feux-route': proj(56) + s('M44 29H14M42 39.5H12M42 50H12M42 60.5H12M44 71H14', 4.8),
    'brouillard-av': proj(60) + s('M47 34L14 43M46 49L13 58M47 64L14 73', 4.8) + s('M31 25C22 34 40 42 31 51C22 60 40 68 31 78', 4.6),
    'brouillard-ar': G('translate(100 0) scale(-1 1)', proj(60)) + s('M53 35H87M54 50H88M53 65H87', 4.8) + s('M70 23C61 32 79 41 70 50C61 59 79 68 70 77', 4.6),
    cligno: p('M7 50L29 28V40H45V60H29V72Z M93 50L71 28V40H55V60H71V72Z'),
    detresse: s('M50 15L88 80H12Z', 5.5) + s('M50 38L68 69H32Z', 5.5),
    'degivrage-av': s('M12 36C36 18 64 18 88 36L77 78C60 68 40 68 23 78Z', 4.8) + vague(33, 58) + vague(50, 55) + vague(67, 58),
    'degivrage-ar': s('M18 24H82Q87 24 87 29V71Q87 76 82 76H18Q13 76 13 71V29Q13 24 18 24Z', 4.8) + vague(32, 54) + vague(50, 54) + vague(68, 54),
    limiteur: cad + s('M50 56L62 40', 4.5) + C(50, 56, 4.5, c) + s('M76.5 24L86 32', 5.5) + T(50, 84, 'LIM', 18, c),
    regulateur: cad + s('M50 56L62 40', 4.5) + C(50, 56, 4.5, c) + p('M68 36L73 19L77.5 24L89 13L94 18L82.5 29L87 33.5Z'),
    stop: p('M34 14H66L87 35V65L66 86H34L13 65V35Z') + T(50, 58, 'STOP', 23, N, 'textLength="60" lengthAdjust="spacingAndGlyphs"'),
    'start-stop': T(50, 64, 'A', 38, c) + s(arc(50, 50, 33, -35, 236), 5) + p('M27 13L51 19L35 37Z'),
    adblue: p('M50 12C60 26 64 32 64 39A14 14 0 0 1 36 39C36 32 40 26 50 12Z') + s('M14 44V74Q14 80 20 80H80Q86 80 86 74V44', 4.8) + s('M20 58C26 53 32 53 38 58C44 63 56 63 62 58C68 53 74 53 80 58', 4.2) + T(50, 75, 'AdBlue', 12.5, c)
  };
})();
var ARRET = 'S’arrêter immédiatement en sécurité, couper le moteur et faire appel à un dépanneur.';
var VOY = [
  ['huile', 'Pression d’huile moteur', 'rouge', 'La pression d’huile est insuffisante : le moteur n’est plus correctement lubrifié et peut casser.', 'S’arrêter immédiatement en sécurité et couper le moteur. Contrôler le niveau à froid ; si le voyant reste allumé, ne pas redémarrer et faire remorquer.'],
  ['temperature', 'Température du liquide de refroidissement', 'rouge', 'Le liquide de refroidissement est trop chaud : le moteur surchauffe.', 'S’arrêter immédiatement en sécurité, couper le moteur et laisser refroidir. Ne jamais ouvrir le bouchon à chaud : risque de brûlure.'],
  ['batterie', 'Charge de la batterie', 'rouge', 'La batterie n’est plus rechargée (alternateur ou courroie défaillants).', 'S’arrêter dès que possible en sécurité, couper les équipements électriques inutiles et faire dépanner : le véhicule peut tomber en panne.'],
  ['frein', 'Frein de stationnement ou défaut de freinage', 'rouge', 'Le frein de stationnement est serré, ou le niveau de liquide de frein est trop bas, ou le circuit de freinage est défaillant.', 'Desserrer complètement le frein de stationnement. Si le voyant reste allumé, s’arrêter immédiatement : le freinage n’est plus sûr.'],
  ['airbag', 'Défaut d’airbag', 'rouge', 'Un airbag ou un prétensionneur de ceinture est défaillant : il peut ne pas fonctionner en cas de choc.', 'Faire vérifier rapidement par un professionnel. La ceinture reste indispensable.'],
  ['ceinture', 'Ceinture non bouclée', 'rouge', 'Au moins un occupant n’a pas attaché sa ceinture de sécurité.', 'Faire attacher toutes les ceintures avant de rouler.'],
  ['direction', 'Défaut de direction assistée', 'rouge', 'L’assistance de direction est défaillante : le volant devient dur à tourner.', 'S’arrêter dès que possible en sécurité et faire dépanner.'],
  ['moteur', 'Défaut moteur ou antipollution', 'orange', 'Le système d’injection, d’allumage ou de dépollution présente une anomalie.', 'Rouler à allure modérée et faire vérifier rapidement. S’il clignote, réduire fortement l’allure et s’arrêter dès que possible.'],
  ['abs', 'Défaut du système antiblocage (ABS)', 'orange', 'L’ABS ne fonctionne plus : le freinage reste possible, mais les roues peuvent se bloquer.', 'Conduire avec prudence, augmenter les distances et faire vérifier rapidement.'],
  ['esp', 'Contrôle de trajectoire (ESP)', 'orange', 'Clignotant : le système corrige une perte d’adhérence. Fixe : il est désactivé ou en panne.', 'S’il clignote, réduire l’allure en douceur. S’il reste fixe, le réactiver ou faire vérifier.'],
  ['plaquettes', 'Usure des plaquettes de frein', 'orange', 'Les plaquettes de frein ont atteint leur limite d’usure.', 'Faire remplacer les plaquettes rapidement par un professionnel.'],
  ['pneu', 'Pression des pneus', 'orange', 'Au moins un pneu est sous-gonflé ou crevé.', 'S’arrêter en lieu sûr, contrôler les pneus, puis rétablir la pression à froid ou changer la roue.'],
  ['essence', 'Niveau minimum de carburant', 'orange', 'Le réservoir est sur la réserve.', 'Faire le plein dès que possible.'],
  ['prechauffage', 'Préchauffage du moteur diesel', 'orange', 'Les bougies de préchauffage chauffent avant le démarrage d’un moteur diesel.', 'Attendre l’extinction du voyant pour démarrer. S’il s’allume en roulant, faire vérifier.'],
  ['lave-glace', 'Niveau minimum de lave-glace', 'orange', 'Le réservoir de lave-glace est presque vide.', 'Compléter le niveau avec un produit adapté à la saison.'],
  ['porte', 'Porte ou coffre mal fermé', 'rouge', 'Une porte, le coffre ou le capot n’est pas correctement fermé.', 'S’arrêter en sécurité et refermer l’ouvrant concerné.'],
  ['feux-position', 'Feux de position', 'vert', 'Les feux de position sont allumés.', 'Rien à signaler : fonctionnement normal. Seuls, ils ne suffisent pas pour éclairer la route de nuit.'],
  ['feux-croisement', 'Feux de croisement', 'vert', 'Les feux de croisement sont allumés ; ils éclairent à 30 m au moins sans éblouir.', 'Rien à signaler : fonctionnement normal.'],
  ['feux-route', 'Feux de route', 'bleu', 'Les feux de route sont allumés ; ils éclairent à 100 m au moins mais éblouissent les autres.', 'Repasser en feux de croisement avant de croiser ou de suivre un usager.'],
  ['brouillard-av', 'Feux de brouillard avant', 'vert', 'Les feux de brouillard avant sont allumés.', 'Les utiliser par brouillard, neige ou forte pluie, puis les éteindre.'],
  ['brouillard-ar', 'Feux de brouillard arrière', 'orange', 'Les feux de brouillard arrière sont allumés ; ils sont très éblouissants.', 'Les utiliser seulement par brouillard ou chute de neige, jamais par temps de pluie, puis les éteindre.'],
  ['cligno', 'Indicateurs de changement de direction', 'vert', 'Un clignotant est en fonctionnement.', 'Vérifier qu’il s’arrête après la manœuvre. Un clignotement très rapide indique une ampoule grillée.'],
  ['detresse', 'Feux de détresse', 'rouge', 'Tous les clignotants fonctionnent en même temps.', 'Les utiliser en cas de panne, d’accident, de ralentissement brusque ou d’allure très réduite, puis les éteindre.'],
  ['degivrage-av', 'Désembuage du pare-brise', 'orange', 'Le désembuage ou le dégivrage du pare-brise est en marche.', 'Rien à signaler. L’arrêter lorsque la vitre est claire.'],
  ['degivrage-ar', 'Dégivrage de la lunette arrière', 'orange', 'Le chauffage de la lunette arrière est en marche.', 'Rien à signaler. L’arrêter lorsque la vitre est claire, car il consomme de l’énergie.'],
  ['limiteur', 'Limiteur de vitesse', 'vert', 'Le limiteur est actif : la vitesse choisie ne peut pas être dépassée en accélérant normalement.', 'Rien à signaler. Le conducteur reste maître de sa vitesse et doit freiner si nécessaire.'],
  ['regulateur', 'Régulateur de vitesse', 'vert', 'Le régulateur est actif : il maintient la vitesse choisie.', 'Ne pas l’utiliser en circulation dense, en virage ou sur chaussée glissante. Freiner le désactive.'],
  ['stop', 'Arrêt impératif', 'rouge', 'Une anomalie grave a été détectée ; ce voyant accompagne souvent un autre voyant rouge.', ARRET],
  ['start-stop', 'Arrêt et redémarrage automatiques du moteur', 'vert', 'Le moteur s’est coupé automatiquement à l’arrêt et redémarrera seul.', 'Rien à signaler : fonctionnement normal.'],
  ['adblue', 'Niveau d’AdBlue (additif antipollution diesel)', 'orange', 'Le réservoir de l’additif qui réduit les oxydes d’azote est presque vide.', 'Compléter rapidement le niveau : réservoir vide, le moteur ne pourra plus redémarrer.']
];
function voyant(code) {
  raz();
  var v = null, i;
  for (i = 0; i < VOY.length; i++) if (VOY[i][0] === code) v = VOY[i];
  if (!v || !Object.prototype.hasOwnProperty.call(DV, code)) return inconnu('0 0 100 100', 100, 100);
  var c = CV[v[2]];
  return svg('0 0 100 100', 'Voyant du tableau de bord',
    R(0, 0, 100, 100, lg('#1b2027', '#07090c'), 16) + R(1.5, 1.5, 97, 97, 'none', 15, 'stroke="#38414c" stroke-width="1.5"') +
    C(50, 50, 48, rg(c, c, .3, 0)) + '<g color="' + c + '">' + G('translate(6 6) scale(.88)', DV[code]) + '</g>');
}

/* ───────────── Illustrations ───────────── */
var IC = {}, ORDRE = [];
function ic(code, nom, d) { ORDRE.push(code); IC[code] = { nom: nom, d: d }; }

/* personne debout ; origine : sol entre les pieds ; hauteur ≈ 268 */
function main_(x, y, p, r) { return C(x, y, r || 10.5, p) + P('M' + f(x + 2) + ' ' + f(y - 10) + 'A10 10 0 0 1 ' + f(x + 2) + ' ' + f(y + 10) + 'A14 14 0 0 0 ' + f(x + 2) + ' ' + f(y - 10) + 'Z', fonce(p, .16)); }
function pied(x, y, g, c) { c = c || '#2a2f37'; var k = g ? -1 : 1; return P('M' + (x - 11 * k) + ' ' + (y - 16) + 'H' + (x + 9 * k) + 'C' + (x + 12 * k) + ' ' + (y - 9) + ' ' + (x + 27 * k) + ' ' + (y - 8) + ' ' + (x + 27 * k) + ' ' + y + 'H' + (x - 12 * k) + 'Z', c) + R(k > 0 ? x - 12 : x - 27, y - 3, 39, 4, clair(c, .4), 2); }
function personne(x, y, s, o) {
  o = o || {};
  var p = o.p || PEAU[0], h = o.haut || BLEU, b = o.bas || '#31435c', prof = o.v === 'profil', g = '';
  var j1 = o.j1 || (prof ? [4, -112, 6, -58, -4, -8] : [14, -112, 15, -58, 16, -8]), j2 = o.j2 || (prof ? [-4, -112, 2, -58, 8, -8] : [-14, -112, -15, -58, -16, -8]);
  var e1 = prof ? [0, -186] : [31, -184], e2 = prof ? [0, -186] : [-31, -184];
  var b1 = o.b1 || (prof ? [-6, -146, 6, -108] : [40, -142, 38, -104]), b2 = o.b2 || (prof ? [6, -146, 16, -110] : [-40, -142, -38, -104]);
  var mch = o.manche || h, l = 20;
  function bras(e, q) { return mb(e.concat(q), l, mch) + main_(q[q.length - 2], q[q.length - 1], o.gant || p); }
  if (o.ombre !== 0) g += ombre(2, 0, 46, 7, .22);
  g += mb(j1, 25, prof ? fonce(b, .12) : b) + pied(j1[4], j1[5] + 8, prof ? 0 : 0, o.chaus) + (prof || o.dos1 ? bras(e1, b1) : '') + mb(j2, 25, b) + pied(j2[4], j2[5] + 8, prof ? 0 : 1, o.chaus);
  g += R(-9, -218, 18, 26, fonce(p, .15), 6);
  var t = prof ? 'M-23 -184C-22 -205 18 -207 23 -186C27 -160 24 -130 24 -102H-22C-20 -130 -26 -160 -23 -184Z' : 'M-37 -180C-38 -198 -18 -204 0 -204C18 -204 38 -198 37 -180L28 -102H-28Z';
  var u = o.gilet ? GILET : h, dt = P(t, u) + clip(P(t, u), P(prof ? 'M6 -210C12 -170 8 -130 8 -100H40V-210Z' : 'M12 -210C16 -170 10 -130 10 -100H50V-210Z', fonce(u, .15)) + (o.gilet ? R(-50, -150, 100, 9, '#f4f7f8') + R(-50, -128, 100, 9, '#f4f7f8') + R(-50, -146, 100, 2, '#b9c4cb') + R(-50, -124, 100, 2, '#b9c4cb') + (prof ? '' : P('M-13 -206H13L0 -176Z', h) + R(-1.2, -178, 2.4, 80, fonce(GILET, .4))) : (prof ? '' : P('M-10 -206H10L0 -194Z', p)) + (o.motif || '')));
  g += dt;
  if (!prof && !o.dos1) g += bras(e1, b1);
  if (o.objet) g += o.objet;
  g += bras(e2, b2);
  if (o.objet2) g += o.objet2;
  var tt = o.t || {}; tt.p = p; tt.v = tt.v || o.v;
  g += tete(prof ? 3 : 0, -238, 1, tt) + (o.apres || '');
  return G(tr(x, y, s, 0, o.g), g);
}
/* moto de profil, avant à droite ; origine : sol, milieu ; longueur ≈ 210 */
function moto(x, y, s, c, o) {
  o = o || {};
  var g = (o.ombre === 0 ? '' : ombre(0, 0, 108, 7, .25)) + roue(-70, -33, 33, { n: 6 }) + roue(74, -33, 33, { n: 6 }) +
    S('M74 -33L50 -98', '#aab5bf', 7) + S('M-70 -33L-18 -40', '#59636d', 9) + S('M-20 -26H-84', '#aeb8c1', 9) + S('M-20 -23H-84', '#7d8993', 3) +
    P('M-28 -62H34L26 -22H-20Z', '#4a535d') + C(4, -42, 15, '#79858f') + C(4, -42, 8, '#4a535d') +
    P('M-92 -92C-70 -92 -50 -84 -22 -82L-10 -66H-40C-60 -72 -80 -80 -92 -92Z', '#22282f') +
    P('M-20 -84C-8 -106 30 -108 44 -96L56 -70L34 -58H-14Z', c) + P('M-14 -58H34L56 -70L50 -82C30 -74 6 -72 -16 -74Z', fonce(c, .22)) +
    P('M44 -104L66 -98L72 -78L54 -72Z', c) + C(68, -86, 7, '#fff3c0') + S('M50 -100L36 -112', '#22282f', 6) + P('M48 -108L62 -126L68 -100Z', '#cfe6f4', op(.8)) + P('M44 -62C54 -78 92 -78 104 -56C90 -64 70 -64 52 -56Z', c) + R(-98, -90, 8, 8, ROUGE, 2);
  return G(o.mat || tr(x, y, s, o.rot || 0, o.g), g);
}
/* vélo + cycliste de profil */
function velo(x, y, s, c, o) {
  o = o || {};
  function r(cx) { return C(cx, -32, 31, 'none', 'stroke="#252a31" stroke-width="5"') + S('M' + cx + ' -62V-2M' + (cx - 30) + ' -32H' + (cx + 30) + 'M' + (cx - 21) + ' -53L' + (cx + 21) + ' -11M' + (cx + 21) + ' -53L' + (cx - 21) + ' -11', '#98a4af', 1.2) + C(cx, -32, 5, '#59636d'); }
  var g = ombre(0, 0, 92, 6, .22) + r(-54) + r(56);
  if (o.cyc) g += mb([-14, -112, 24, -84, 4, -32], 17, fonce(o.bas || '#31435c', .2));
  g += S('M-54 -32L-26 -78H34L4 -32Z M4 -32L-28 -84M56 -32L30 -92', c, 6) + S('M30 -92L38 -98H46', '#252a31', 5) + S('M-38 -86H-16', '#252a31', 7) + C(4, -32, 8, '#59636d') + S('M4 -32L8 -14H14', '#252a31', 4);
  if (o.cyc) g += mb([-20, -108, 20, -76, 6, -16], 18, o.bas || '#31435c') + pied(6, -8, 0) + mb([-18, -110, 6, -164], 36, o.haut || ORANGE) + mb([6, -168, 28, -132, 44, -102], 15, o.haut || ORANGE) + C(45, -101, 8, o.p || PEAU[0]) + R(8, -192, 13, 22, fonce(o.p || PEAU[0], .15), 5) + tete(20, -204, .82, { v: 'profil', p: o.p }) + P('M-4 -212C-4 -238 38 -240 42 -212Z', o.casque || BLANC) + P('M2 -212C6 -228 14 -232 26 -232L20 -212Z', '#cfd8df');
  return G(tr(x, y, s, 0, o.g), g);
}
function cou(pts, w, p) { return S(poly(pts), fonce(p, .16), w); }
/* siège vu de profil, regard à droite ; origine : creux de l’assise */
function siege(c, tetiere) {
  var t = tetiere === undefined ? 0 : tetiere;
  return R(-20, 24, 130, 14, '#2a313a', 4) + S('M-52 -160L-55 ' + f(-184 + t) + 'M-40 -162L-43 ' + f(-184 + t), '#98a4af', 4) +
    G('translate(-50 ' + f(-206 + t) + ') rotate(-6)', R(-19, -28, 36, 56, c, 14) + P('M2 -28C13 -28 17 -22 17 -14V14C17 22 13 28 2 28C10 10 10 -10 2 -28Z', clair(c, .14))) +
    P('M-36 20C-46 -40 -66 -110 -74 -156C-78 -178 -36 -184 -28 -164C-16 -118 -2 -60 16 -14Z', c) + P('M-36 20C-46 -40 -66 -110 -74 -156C-76 -168 -64 -174 -54 -175C-48 -120 -30 -40 -14 10Z', fonce(c, .25)) +
    P('M-36 20C-30 -4 0 -14 20 -12L112 -26C134 -28 140 -4 126 8L112 28H-22C-32 28 -37 26 -36 20Z', c) + P('M-36 20C-10 6 60 4 131 -6C131 0 130 4 126 8L112 28H-22C-32 28 -37 26 -36 20Z', fonce(c, .25)) + S('M-20 -40C-28 -80 -40 -120 -46 -150', clair(c, .2), 2.5);
}
/* occupant assis de profil sur « siege » */
function assis(o) {
  var p = o.p || PEAU[0], h = o.haut || BLEU, b = o.bas || '#31435c', q = o.tete || [4, -198, 0], sh = o.ep || [-8, -140];
  var g = mb([22, -30, 118, -48, 146, 34], 38, fonce(b, .15)) + pied(152, 48, 0) +
    (o.b2 ? mb(sh.concat(o.b2), 23, fonce(h, .15)) + main_(o.b2[2], o.b2[3], p, 11) : '') +
    cou([sh[0] + 2, sh[1] - 14, q[0] - 2, q[1] + 18], 24, p) +
    P('M' + (sh[0] - 26) + ' ' + (sh[1] - 4) + 'C' + (sh[0] - 24) + ' ' + (sh[1] - 28) + ' ' + (sh[0] + 26) + ' ' + (sh[1] - 26) + ' ' + (sh[0] + 30) + ' ' + (sh[1]) + 'C' + (sh[0] + 42) + ' ' + (sh[1] + 50) + ' 48 -40 44 -14H-4C-14 -50 ' + (sh[0] - 28) + ' ' + (sh[1] + 40) + ' ' + (sh[0] - 26) + ' ' + (sh[1] - 4) + 'Z', h) +
    P('M' + (sh[0] - 26) + ' ' + (sh[1] - 4) + 'C' + (sh[0] - 25) + ' ' + (sh[1] - 16) + ' ' + (sh[0] - 14) + ' ' + (sh[1] - 22) + ' ' + (sh[0]) + ' ' + (sh[1] - 23) + 'C' + (sh[0] - 6) + ' ' + (sh[1] + 40) + ' 8 -50 18 -14H-4C-14 -50 ' + (sh[0] - 28) + ' ' + (sh[1] + 40) + ' ' + (sh[0] - 26) + ' ' + (sh[1] - 4) + 'Z', fonce(h, .2)) +
    mb([20, -28, 112, -44, 138, 40], 40, b) + pied(142, 54, 0) + (o.ceinture ? S('M' + (sh[0] - 14) + ' ' + (sh[1] - 18) + 'C' + (sh[0] + 14) + ' ' + (sh[1] + 10) + ' 40 -80 40 -40M0 -36C20 -46 40 -46 46 -52', '#1d232b', 9) + S('M' + (sh[0] - 14) + ' ' + (sh[1] - 18) + 'C' + (sh[0] + 14) + ' ' + (sh[1] + 10) + ' 40 -80 40 -40', '#59646f', 2) : '');
  var t = o.t || {}; t.v = 'profil'; t.p = p; t.rot = q[2];
  g += tete(q[0], q[1], 1.1, t);
  if (o.b1) g += mb(sh.concat(o.b1), 24, clair(h, .08)) + main_(o.b1[2], o.b1[3], p, 11.5);
  return g;
}
/* pneu vu de face : l = demi-largeur, h = demi-hauteur, ev = renflement bas, bo = bombé de la bande */
function pneuFace(x, y, l, h, ev, bo) {
  var b = 'M' + (-l) + ' ' + (-h + 24) + 'C' + (-l) + ' ' + (-h) + ' ' + (-l + 14) + ' ' + (-h - bo) + ' 0 ' + (-h - bo) + 'C' + (l - 14) + ' ' + (-h - bo) + ' ' + l + ' ' + (-h) + ' ' + l + ' ' + (-h + 24) + 'V' + (h - 60) + 'C' + (l + ev) + ' ' + (h - 40) + ' ' + (l + ev) + ' ' + h + ' ' + (l - 8 + ev * .5) + ' ' + h + 'C' + (l * .5) + ' ' + (h + bo) + ' ' + (-l * .5) + ' ' + (h + bo) + ' ' + (-l + 8 - ev * .5) + ' ' + h + 'C' + (-l - ev) + ' ' + h + ' ' + (-l - ev) + ' ' + (h - 40) + ' ' + (-l) + ' ' + (h - 60) + 'Z';
  var m = R(-l * 2, -h - 20, l * 4, h * 2 + 40, '#2a3037') + R(l * .45, -h - 20, l * 2, h * 2 + 40, '#1a1f25'), i;
  for (i = -h - 10; i < h + 10; i += 20) m += S('M' + (-l - 12) + ' ' + (i + 10) + 'L' + f(-l * .56) + ' ' + i + 'M' + (l + 12) + ' ' + (i + 10) + 'L' + f(l * .56) + ' ' + i, '#0d1013', 5) + S('M' + f(-l * .36) + ' ' + (i + 6) + 'L0 ' + (i + 13) + 'L' + f(l * .36) + ' ' + (i + 6), '#0d1013', 3);
  m += R(-l * .54, -h - 20, 8, h * 2 + 40, '#0b0d10') + R(l * .54 - 8, -h - 20, 8, h * 2 + 40, '#0b0d10') + R(-3.5, -h - 20, 7, h * 2 + 40, '#0b0d10') + S('M' + (-l + 5) + ' ' + (-h + 20) + 'V' + (h - 62), '#59636d', 3);
  return G(tr(x, y), clip(P(b, '#000'), m));
}
/* flocon */
function flocon(x, y, r, c, w) { var o = '', i; for (i = 0; i < 6; i++) o += G('rotate(' + i * 60 + ')', S('M0 0V' + f(-r) + 'M0 ' + f(-r * .62) + 'L' + f(-r * .28) + ' ' + f(-r * .86) + 'M0 ' + f(-r * .62) + 'L' + f(r * .28) + ' ' + f(-r * .86), c, w)); return G(tr(x, y), o); }
/* cadran de manomètre : a = angle de l'aiguille */
function mano(x, y, r, a, z) {
  return G(tr(x, y, r / 40), C(2, 3, 42, NUIT, op(.2)) + C(0, 0, 42, NUIT) + C(0, 0, 36, BLANC) + SB(arc(0, 0, 27, 150, 220), '#e8a020', 8) + SB(arc(0, 0, 27, 220, 320), '#3da55a', 8) + SB(arc(0, 0, 27, 320, 390), ROUGE, 8) + G('rotate(' + a + ')', P('M-6 -4L30 0L-6 4Z', NUIT)) + C(0, 0, 6, NUIT));
}
/* habitacle : fenêtre latérale sur paysage */
function habitacle(o) {
  o = o || {};
  return ciel('#9fd2f0', '#eef8fc') + nuage(420, 70, .8) + collines(210) + arbre(500, 226, .8) + P('M0 0H640V400H0Z M70 212C72 120 130 40 210 36H470C540 44 590 120 612 212Q612 226 598 226H84Q70 226 70 212Z', o.c || '#59697a', 'fill-rule="evenodd"') + S('M70 212C72 120 130 40 210 36H470C540 44 590 120 612 212Q612 226 598 226H84Q70 226 70 212Z', '#1c232b', 7) +
    R(0, 246, 640, 154, lg('#46535f', '#333d47')) + R(0, 244, 640, 5, '#75848f') + R(400, 276, 130, 14, '#2a323a', 7) + R(400, 276, 130, 5, '#75848f', 2.5);
}
/* deux-roues vus de dessus, avant vers le haut */
function deuxRouesHaut(x, y, s, c, rot, o) {
  o = o || {}; var k = o.velo ? .62 : 1;
  return G(tr(x, y, s, rot || 0), E(5, 6, 26, 54, NUIT, op(.22)) + R(-5 * k, -58, 10 * k, 34, '#1d232b', 5 * k) + R(-5 * k, 26, 10 * k, 34, '#1d232b', 5 * k) +
    (o.velo ? S('M0 -40V40', c, 5) : P('M-11 -36C-10 -52 10 -52 11 -36L13 -10L9 44H-9L-13 -10Z', c) + P('M3 -47C8 -46 11 -42 11 -36L13 -10L9 44H1Z', fonce(c, .22)) + R(-6, 42, 12, 6, ROUGE, 2)) +
    S(o.velo ? 'M-20 -30H20' : 'M-26 -26L-10 -32H10L26 -26', '#2a323a', 5) +
    mb([-17, 4, -25, -12, o.velo ? -19 : -24, -26], 11, o.haut || '#2b3440') + mb([17, 4, 25, -12, o.velo ? 19 : 24, -26], 11, o.haut || '#2b3440') +
    P('M-21 6C-20 -6 20 -6 21 6C20 22 12 28 0 28C-12 28 -20 22 -21 6Z', o.haut || '#2b3440') + P('M6 -3C14 -2 20 1 21 6C20 22 12 28 0 28C10 18 12 8 6 -3Z', fonce(o.haut || '#2b3440', .25)) +
    C(0, -4, 13, o.casque || BLANC) + P('M4 -16A13 13 0 0 1 2 9C8 2 8 -10 4 -16Z', '#b9c5cf') + S('M-7 -12Q0 -17 7 -12', '#1d232b', 4));
}
/* route vue dans un rétroviseur (derrière soi) : rectangle local w × h */
function vueArriere(w, h, dedans) {
  return R(0, 0, w, h, lg('#a9d6ee', '#eaf5fa')) + R(0, h * .42, w, h * .6, '#7dbb66') + P('M0 ' + f(h * .42) + 'C' + f(w * .2) + ' ' + f(h * .28) + ' ' + f(w * .4) + ' ' + f(h * .34) + ' ' + f(w * .5) + ' ' + f(h * .42) + 'C' + f(w * .7) + ' ' + f(h * .26) + ' ' + f(w * .9) + ' ' + f(h * .3) + ' ' + w + ' ' + f(h * .42) + 'Z', '#a9cf97') +
    P('M' + f(w * .46) + ' ' + f(h * .42) + 'H' + f(w * .54) + 'L' + f(w * 1.02) + ' ' + h + 'H' + f(-w * .02) + 'Z', '#59616b') + S('M' + f(w * .5) + ' ' + f(h * .46) + 'V' + h, BLANC, 2.5, 'stroke-dasharray="8 8"') + (dedans || '');
}

/* ── Premiers secours ── */
function paysage(yr, hr) {
  return ciel('#8fcbef', '#eaf6fb') + nuage(120, 60, .9) + nuage(500, 44, .7) + collines(yr - 10) + arbre(40, yr + 4, .8) + arbre(92, yr + 2, .6, '#4f8f43') + arbre(612, yr + 4, .8) + chaussee(yr, hr) + R(0, yr + hr, 640, 400, lg('#7dbb66', '#569544')) + R(0, yr + hr, 640, 5, '#93cb7d');
}
ic('pls', 'Victime allongée sur le côté et secouriste', function () {
  var P1 = PEAU[0], P2 = PEAU[1], jean = '#3b5b86', pull = '#e06a3a', pant = '#26364d';
  var g = paysage(166, 48) + auto(560, 206, .52, '#e9edf0', { detresse: 1 });
  /* secouriste */
  g += ombre(400, 268, 110, 12, .22) + mb([424, 222, 356, 262, 452, 270], 42, pant) + pied(466, 282, 0) +
    mb([372, 156, 352, 214, 330, 262], 25, fonce(BLEU, .15)) +
    P('M322 140C336 112 378 114 396 140L452 214C452 246 404 250 382 236C362 204 326 178 322 140Z', GILET) + P('M372 120C384 126 390 132 396 140L452 214C452 246 404 250 388 240C426 226 404 170 372 120Z', fonce(GILET, .16)) +
    S('M346 186L412 146M368 220L438 184', '#f6f8f8', 10) + S('M347 190L413 150M369 224L439 188', '#b5c0c8', 2) +
    cou([356, 128, 336, 104], 23, P2) + tete(322, 86, 1.05, { v: 'profil', g: 1, rot: -14, p: P2, h: '#241a16' });
  /* victime */
  g += ombre(330, 350, 270, 26, .24);
  g += mb([196, 316, 214, 360, 140, 366], 24, pull) + main_(126, 366, P1, 12);
  g += mb([346, 312, 452, 324, 556, 330], 40, fonce(jean, .12)) + P('M552 310C576 306 598 316 604 332C606 344 598 350 590 350H556Z', '#e9edf0') + P('M556 343H596C600 343 598 351 590 351H556Z', '#aab4bd');
  g += P('M166 268C184 248 300 250 352 262C372 272 374 322 352 332C300 340 200 342 176 330C158 312 156 284 166 268Z', pull) + P('M164 300C230 318 310 318 367 300C366 316 362 328 352 332C300 340 200 342 176 330C168 322 164 312 164 300Z', fonce(pull, .18));
  g += mb([344, 284, 418, 356, 520, 364], 44, jean) + P('M514 342C538 340 562 350 568 368C570 380 562 386 554 386H518Z', '#e9edf0') + P('M518 379H560C564 379 562 387 554 387H518Z', '#aab4bd');
  g += cou([176, 292, 146, 296], 27, P1) + tete(122, 294, 1.12, { rot: -97, p: P1, h: '#5a3a24', exp: 'clos' });
  g += mb([192, 274, 236, 314, 166, 322], 25, clair(pull, .08)) + main_(150, 322, P1, 12) + S('M144 318L134 316M145 325L134 326', P1, 7);
  /* bras avant du secouriste */
  g += mb([344, 148, 286, 190, 226, 246], 26, BLEU) + main_(214, 256, P2, 13) + S('M208 252L194 262M212 260L200 272M218 264L208 276', P2, 8);
  return g;
});
ic('massage', 'Compressions thoraciques par un secouriste', function () {
  var P1 = PEAU[2], P2 = PEAU[0], haut = '#2f7fc4', pant = '#26364d', tee = '#d9dfe4', jean = '#46546b';
  var g = R(0, 0, 640, 400, lg('#dbe7ee', '#c3d5e0')) + P('M0 0H300L180 262H0Z', BLANC, op(.25)) + R(0, 262, 640, 138, lg('#b99c7e', '#9b7f63')) + R(0, 256, 640, 8, '#f1f4f6') + S('M0 310H640M0 356H640', '#a58a6e', 2);
  /* secouriste */
  g += P('M150 262C120 270 92 300 96 322H200L214 270Z', pant) + P('M300 262C330 270 358 300 354 322H250L236 270Z', fonce(pant, .2));
  g += P('M150 172C152 140 190 134 225 134C260 134 298 140 300 172L276 292H174Z', haut) + P('M240 134C270 136 298 142 300 172L276 292H232C262 240 262 180 240 134Z', fonce(haut, .16)) + P('M206 134H244L225 156Z', fonce(P2, .15));
  g += R(211, 108, 28, 34, fonce(P2, .16), 8) + tete(225, 84, 1.3, { p: P2, h: '#2d211b', st: 'chignon' });
  /* victime */
  g += ombre(320, 366, 300, 16, .26);
  g += mb([330, 326, 450, 328, 574, 336], 46, jean) + P('M556 362V326C556 308 568 298 584 296C598 294 602 302 601 314L600 362Z', '#2a2f37') + P('M588 296C598 294 602 302 601 314L600 362H592Z', '#6b7681');
  g += P('M116 316C146 290 270 286 344 304C356 318 356 344 344 354C262 364 150 364 122 356C108 344 108 328 116 316Z', tee) + P('M111 336C190 348 290 348 353 330C352 342 348 350 344 354C262 364 150 364 122 356C114 350 111 344 111 336Z', fonce(tee, .16));
  g += mb([146, 334, 214, 360, 286, 362], 25, tee) + main_(298, 362, P1, 12);
  g += cou([124, 332, 98, 333], 28, P1) + tete(74, 330, 1.18, { v: 'profil', rot: -90, p: P1, h: '#17120f', exp: 'clos' });
  /* bras tendus */
  g += mb([170, 176, 214, 288], 34, haut) + mb([280, 176, 236, 288], 34, haut) + mb([203, 262, 217, 292], 25, P2) + mb([247, 262, 233, 292], 25, P2);
  g += S('M204 302H246', P2, 24) + S('M206 308H244', fonce(P2, .16), 10) + S('M196 306L186 312M202 311L193 319M254 306L264 312M248 311L257 319', P2, 9) + S('M210 293V303M219 292V304M228 292V304M237 292V303', fonce(P2, .34), 2);
  /* médaillon */
  g += C(512, 142, 116, NUIT, op(.25)) + C(508, 136, 116, BLANC);
  g += clip(C(508, 136, 108, tee), R(390, 20, 240, 240, lg('#e8edf1', '#cdd7de')) + S('M508 24V250', '#b9c5ce', 3) + P('M430 24C440 60 470 74 508 74C546 74 576 60 586 24Z', P1) + S('M448 118C470 134 490 134 504 124M568 118C546 134 526 134 512 124', '#b9c5ce', 3) +
    ombre(512, 168, 56, 44, .2) + mainPlat(508, 146, 1.28, -34, fonce(P2, .06), haut) + mainPlat(508, 146, 1.28, 34, P2, haut));
  return g;
});
ic('dae', 'Défibrillateur et électrodes sur une victime', function () {
  var p = PEAU[0], c = '#3f6fae';
  var g = R(0, 0, 640, 400, lg('#d7e2e8', '#b4c5cf')) + S('M0 90H640M0 230H640M160 0V400M480 0V400', '#c3d1da', 3);
  g += P('M150 58C110 86 40 84 20 128L-10 400H392L380 128C360 84 290 86 250 58Z', NUIT, 'transform="translate(8 10)" ' + op(.18));
  g += P('M160 -10H240V92H160Z', fonce(p, .16)) + P('M130 -40C130 40 160 68 200 68C240 68 270 40 270 -40Z', p) + P('M230 -40C232 20 216 56 200 68C240 68 270 40 270 -40Z', fonce(p, .13)) + S('M182 30Q200 40 218 30', '#9a4a3c', 4);
  g += P('M160 62C130 86 84 90 66 118V400H334V118C316 90 270 86 240 62C226 78 174 78 160 62Z', p) + P('M240 62C270 86 316 90 334 118V400H288C318 280 306 130 240 62Z', fonce(p, .12));
  g += S('M92 206C120 232 170 230 192 206M308 206C280 232 230 230 208 206', fonce(p, .2), 4) + S('M200 104V300M170 92C184 100 216 100 230 92', fonce(p, .14), 4);
  g += P('M160 62C110 84 40 84 20 128L-10 400H98C88 300 70 170 118 96L150 78Z', c) + P('M240 62C290 84 360 84 380 128L396 400H302C312 300 330 170 282 96L250 78Z', fonce(c, .16)) + P('M118 96L150 78L140 122L92 400H98C88 300 70 170 118 96Z', fonce(c, .25)) + P('M282 96L250 78L262 122L308 400H302C312 300 330 170 282 96Z', fonce(c, .32));
  function elec(x, y, r) { return G(tr(x, y, 1, r), R(-33, -42, 70, 88, NUIT, 16, op(.2)) + R(-35, -45, 70, 88, '#fbfcfd', 16) + R(-27, -37, 54, 72, '#dbe6ee', 11) + P('M4 -26L-13 4H-2L-6 26L14 -6H2Z', '#f0a020') + C(0, -45, 7, '#5b6670')); }
  g += S('M146 104C150 40 330 20 392 60C430 84 420 150 452 176', '#2a2f37', 7) + S('M262 226C330 190 392 210 452 206', '#2a2f37', 7);
  g += elec(146, 150, 12) + elec(268, 270, -22);
  /* appareil */
  g += R(446, 92, 178, 240, NUIT, 24, op(.22)) + S('M486 96V74Q486 60 500 60H560Q574 60 574 74V96', '#2c7a46', 14) + R(438, 82, 178, 240, lg('#3ea562', '#2a8049'), 24) + P('M592 82Q616 82 616 106V298Q616 322 592 322H566C600 260 600 150 566 82Z', '#1f6a3b') +
    R(456, 100, 142, 118, '#f3f7f5', 14) + P('M527 200C486 172 476 150 486 132C496 116 518 118 527 136C536 118 558 116 568 132C578 150 568 172 527 200Z', ROUGE) + P('M534 128L512 162H526L518 190L546 152H531Z', BLANC) +
    C(494, 270, 30, '#1f6a3b') + C(494, 267, 26, lg('#ffb04a', '#ee7d15')) + P('M499 250L484 270H493L488 285L505 264H495Z', BLANC) + R(540, 240, 54, 16, '#1f6a3b', 5) + R(540, 264, 54, 8, '#1f6a3b', 4) + R(540, 280, 54, 8, '#1f6a3b', 4) + C(552, 248, 4, '#a8f0b5');
  return g;
});
ic('garrot', 'Bande serrée sur un membre blessé', function () {
  var pant = '#4a5f82', gant = '#3b9ad8', p = PEAU[3];
  var g = R(0, 0, 640, 400, lg('#cfe0c4', '#a9c996')) + R(0, 262, 640, 138, lg('#8dbb78', '#6a9d57')) + ombre(330, 322, 360, 28, .28);
  g += P('M-20 138C120 128 300 128 420 148C480 156 520 170 660 214V336C540 304 470 292 400 292C280 296 120 300 -20 304Z', pant) + P('M-20 244C160 254 320 238 430 246C520 254 580 270 660 290V336C540 304 470 292 400 292C280 296 120 300 -20 304Z', fonce(pant, .2)) + S('M428 162C446 176 452 200 446 224M448 162C462 178 468 196 464 214', fonce(pant, .25), 4) + S('M30 160C100 154 130 154 150 156', clair(pant, .18), 5);
  /* pansement sur la plaie */
  g += P('M300 146L322 138L346 148L372 136L404 146L412 200L402 268L372 284L344 274L318 286L298 270L292 206Z', p) + P('M296 240C330 250 372 250 408 236L402 268L372 284L344 274L318 286L298 270Z', fonce(p, .15));
  g += P('M310 172Q312 160 326 160H380Q394 160 394 172V244Q394 258 380 258H324Q310 258 310 244Z', '#fbfcfc') + P('M310 226H394V244Q394 258 380 258H324Q310 258 310 244Z', '#dbe3e8') + P('M334 196C340 184 366 182 372 198C380 214 366 230 350 228C334 226 326 212 334 196Z', '#c4232a', op(.75)) + S('M318 170H386M318 248H386', '#d2dbe1', 2);
  /* garrot */
  g += P('M158 122C190 116 214 118 236 124C246 180 246 250 234 306C208 312 184 312 158 306C168 250 168 180 158 122Z', '#1d232b') + P('M212 120L236 124C246 180 246 250 234 306L208 309C222 250 224 180 212 120Z', '#0e1216') + S('M166 132C176 190 176 246 167 298', '#4d5966', 3) + P('M174 312L222 312L228 350L198 362L170 346Z', '#1d232b') + P('M170 346L198 362L228 350L230 366L200 380L168 364Z', ROUGE);
  g += R(166, 176, 72, 48, '#39434f', 8) + R(166, 176, 72, 12, '#566371', 6) + G('rotate(-24 202 184)', R(102, 175, 200, 17, lg('#eef2f5', '#9aa7b3'), 8.5) + R(102, 185, 200, 5, '#7c8995', 2.5));
  /* mains gantées */
  g += mainPoing(286, 144, 1.25, 208, gant, '#dfe819') + mainPoing(122, 222, 1.25, 38, gant, '#dfe819');
  /* heure */
  g += C(545, 86, 60, NUIT, op(.2)) + C(541, 81, 60, NUIT) + C(541, 81, 51, BLANC) + P('M541 30A51 51 0 0 1 541 132A66 66 0 0 0 541 30Z', '#e3eaef');
  for (var i = 0; i < 12; i++) { var a = pol(541, 81, 45, i * 30), b = pol(541, 81, i % 3 ? 41 : 36, i * 30); g += S(poly([a[0], a[1], b[0], b[1]]), NUIT, i % 3 ? 2.5 : 4); }
  g += S('M541 81L520 66', NUIT, 6) + S('M541 81L562 48', NUIT, 4) + C(541, 81, 5, ROUGE);
  return g;
});
ic('compression', 'Appui de la main sur une plaie', function () {
  var p = PEAU[1], gant = '#3b9ad8', c = '#7b4b94';
  var g = R(0, 0, 640, 400, lg('#e9dfcf', '#d8c6ac')) + C(330, 190, 230, BLANC, op(.2)) + R(0, 306, 640, 94, lg('#7b8c9b', '#5f6f7d')) + R(0, 306, 640, 4, '#a3b1bd') + ombre(330, 322, 310, 18, .28);
  /* bras de la victime */
  g += G('translate(112 246) rotate(-90)', mainPlat(0, 0, 1.75, 0, p)) + P('M186 216C260 206 350 186 470 182V310C350 306 260 288 186 276Z', p) + P('M186 257C260 270 380 278 470 270V310C350 306 260 288 186 276Z', fonce(p, .14));
  g += P('M450 164C520 158 590 156 660 154V336C590 336 520 334 450 328C440 280 440 210 450 164Z', c) + P('M444 274C520 288 590 288 660 282V336C590 336 520 334 450 328C446 310 444 292 444 274Z', fonce(c, .22)) + P('M450 164L474 162C464 210 464 280 474 330L450 328C440 280 440 210 450 164Z', clair(c, .16));
  /* linge */
  g += P('M250 176C290 160 370 160 408 174L418 262C412 296 390 306 360 298C336 308 308 306 290 296C262 300 246 284 244 262Z', '#fbfcfc') + P('M244 254C300 274 366 274 417 252L418 262C412 296 390 306 360 298C336 308 308 306 290 296C262 300 246 284 244 262Z', '#d5dee4') + S('M262 186C266 220 262 250 268 280M396 184C392 214 398 246 390 284', '#cbd6dd', 3) + P('M286 262C300 250 318 266 336 258C356 252 366 264 372 274C360 288 334 280 320 288C304 288 288 280 286 262Z', '#c4232a', op(.62));
  /* deux mains gantées superposées */
  g += ombre(334, 236, 62, 34, .16) + mainPlat(334, 178, 1.55, 200, fonce(gant, .14), '#dfe819', 1) + mainPlat(330, 170, 1.55, 158, gant, '#dfe819');
  return g;
});
ic('proteger', 'Balisage d’un accident', function () {
  var g = ciel('#7fb7dd', '#e6f1f6') + nuage(330, 58, .9) + collines(196) + arbre(300, 214, .9) + arbre(352, 212, .7, '#4f8f43') + arbre(24, 214, .8) + glissiere(188, 0, 640) + R(0, 214, 640, 40, '#7dbb66') + R(0, 244, 640, 156, lg('#59616b', '#3a4048')) + R(0, 250, 640, 5, '#eef2f4');
  g += P('M0 344h70l-10 12H-12Z M150 344h100l-12 12H138Z M330 344h100l-12 12H318Z M510 344h100l-12 12H498Z', '#eef2f4');
  g += auto(462, 318, 1.12, '#3178b9', { detresse: 1 });
  g += personne(176, 326, .92, { v: 'profil', g: 1, gilet: 1, haut: '#8a3d3d', p: PEAU[0], t: { h: '#5a3a24' }, j1: [6, -112, 34, -62, 44, -8], j2: [-4, -112, -8, -58, -34, -10], b1: [22, -156, 58, -132], b2: [20, -152, 58, -126] });
  g += triangle(72, 346, 1.08);
  return g;
});
ic('alerter', 'Témoin au téléphone près d’un accident', function () {
  var g = ciel('#86bfe3', '#eaf4f8') + ville(214, '#b7cfde', '#9dbbcf') + R(0, 210, 640, 26, '#c9ced2') + chaussee(232, 200, 0);
  g += auto(560, 262, .56, '#c8ced4', { g: 1, detresse: 1 }) + auto(410, 264, .56, '#c23a35', { detresse: 1 }) + P('M484 218l8 -16 6 14 14 -8 -4 16 14 4 -14 8 4 14 -14 -8 -8 12 -4 -16 -14 0 10 -10Z', JAUNE);
  /* bulle */
  g += P('M300 34Q300 14 320 14H606Q626 14 626 34V150Q626 170 606 170H336L268 196L300 146Z', NUIT, 'transform="translate(5 6)" ' + op(.2)) + P('M300 34Q300 14 320 14H606Q626 14 626 34V150Q626 170 606 170H336L268 196L300 146Z', BLANC);
  /* lieu */
  g += E(360, 138, 26, 7, '#c9d6e0') + P('M360 136C336 104 328 90 328 74A32 32 0 0 1 392 74C392 90 384 104 360 136Z', ROUGE) + P('M360 136C384 104 392 90 392 74A32 32 0 0 0 368 43C384 66 380 100 360 136Z', fonce(ROUGE, .2)) + C(360, 74, 12, BLANC);
  g += S('M412 44V140M518 44V140', '#d5dfe7', 3);
  /* véhicules */
  g += auto(465, 128, .3, BLEU, { ombre: 0 }) + P('M438 62l6 -12 5 10 11 -5 -3 11 11 5 -11 5 3 10 -10 -5 -7 9 -3 -12 -11 -1 9 -7Z', ORANGE);
  /* victimes */
  g += personne(550, 146, .36, { ombre: 0, haut: '#5a86b8', t: { h: '#5a3a24' } }) + personne(592, 146, .36, { ombre: 0, haut: '#5aa06a', p: PEAU[2], t: { h: '#1b1512' } }) + C(604, 60, 12, ROUGE) + S('M604 54V66M598 60H610', BLANC, 3.5);
  /* témoin */
  g += personne(152, 590, 1.86, { gilet: 1, haut: '#345f91', p: PEAU[1], ombre: 0, t: { st: 'long', h: '#2a1c16', exp: 'neutre' }, b1: [66, -142, 32, -226], b2: [-46, -140, -36, -96], objet: '' });
  g += G('translate(212 154) rotate(8)', R(-9, -34, 18, 64, '#1a2029', 5) + R(4, -30, 4, 56, '#4b5966', 2)) + S('M204 158H216M204 168H216M205 178H215', PEAU[1], 9);
  g += S('M236 118C246 128 246 142 238 152M248 106C264 124 264 146 250 162', BLANC, 5);
  return g;
});
ic('casque-motard', 'Motard casqué au sol et secouriste', function () {
  var p = PEAU[0], cuir = '#2b3440', c = '#c8232a', pant = '#31435c';
  var g = paysage(150, 78);
  g += G('translate(520 214) rotate(-6) scale(1 .62)', moto(0, 0, 1.05, '#2f7fc4', { ombre: 0 })) + ombre(520, 218, 116, 8, .24);
  /* secouriste à genoux derrière la tête */
  g += ombre(110, 352, 110, 14, .25) + mb([76, 270, 156, 336, 60, 346], 46, pant) + pied(38, 362, 1);
  g += P('M62 166C78 140 124 142 138 168C146 210 128 260 112 292C92 304 58 300 46 284C40 240 44 200 62 166Z', GILET) + P('M112 148C126 152 134 160 138 168C146 210 128 260 112 292L92 298C120 250 126 200 112 148Z', fonce(GILET, .16)) + S('M50 220L136 226M46 254L126 262', '#f6f8f8', 10) + S('M50 224L136 230M46 258L126 266', '#b5c0c8', 2);
  g += cou([102, 158, 118, 134], 24, p) + tete(130, 112, 1.12, { v: 'profil', rot: 20, p: p, h: '#7a4a26', st: 'chignon' });
  g += mb([112, 180, 168, 222, 214, 250], 25, fonce('#345f91', .15)) + main_(224, 256, p, 13);
  /* motard sur le dos */
  g += ombre(400, 364, 240, 18, .28);
  g += mb([436, 320, 520, 316, 592, 334], 46, cuir) + P('M572 360V318C572 302 584 290 600 288C614 286 619 294 618 308L617 360Z', '#12161b') + P('M605 288C614 286 619 294 618 308L617 360H609Z', '#59636d') + S('M452 312L516 308', c, 7);
  g += P('M284 300C320 282 410 284 446 300C458 316 456 344 444 356C390 364 320 364 292 356C278 342 276 316 284 300Z', cuir) + P('M280 332C340 344 410 342 454 326C454 340 450 350 444 356C390 364 320 364 292 356C284 348 281 340 280 332Z', '#1a2029') + S('M300 302C340 294 390 294 432 302', c, 9);
  g += mb([306, 326, 370, 352, 440, 354], 29, cuir) + S('M328 332L366 348', c, 6) + main_(458, 354, '#14181d', 14);
  /* casque */
  g += P('M282 312C284 284 262 262 230 262C196 262 172 286 172 316C172 346 192 362 218 362H262C276 362 288 346 286 330Z', c) + P('M172 322C180 344 212 350 286 336C286 350 276 362 262 362H218C192 362 172 346 172 322Z', fonce(c, .22)) + P('M218 262C240 258 266 268 276 288L262 304C250 292 232 288 214 292C206 282 208 268 218 262Z', '#141a22') + P('M226 268C240 266 254 270 264 280L256 286C246 280 236 278 224 280Z', '#7fa8c4') + S('M180 300C196 288 206 300 208 330', BLANC, 6);
  /* mains du secouriste de part et d'autre du casque */
  g += mb([92, 184, 116, 268, 176, 314], 27, '#345f91') + main_(186, 320, p, 14) + S('M190 312L212 306M192 321L216 319M190 330L212 332', p, 9);
  return g;
});
/* ── Documents ── */
function lignes(x, y, w, n, pas, c, h) { var o = ''; for (var i = 0; i < n; i++) o += R(x, y + i * pas, w * (i % 3 === 1 ? .82 : i % 3 === 2 ? .62 : 1), h || 5, c, (h || 5) / 2); return o; }
ic('constat', 'Formulaire rempli après un accrochage', function () {
  var g = R(0, 0, 640, 400, lg('#b8574f', '#8f322e')) + P('M0 120C160 60 480 60 640 120V0H0Z', lg('#a9cde2', '#5c86a3')) + S('M0 122C160 62 480 62 640 122', '#20252b', 9) + P('M0 126C160 66 480 66 640 126V150C480 92 160 92 0 150Z', '#c96a61', op(.6)) + S('M120 400C130 290 150 190 170 112M520 400C510 290 490 190 470 112', '#7d2a27', 3);
  var d = R(-150, -172, 320, 350, NUIT, 6, op(.25)) + R(-160, -182, 320, 350, '#fdfdfa', 6) + P('M120 -182H154Q160 -182 160 -176V162Q160 168 154 168H96C130 60 134 -80 120 -182Z', '#eceee8');
  d += R(-160, -182, 320, 34, '#dfe6ea', 6) + T(0, -159, 'CONSTAT', 18, NUIT, 'letter-spacing="3"') + lignes(-146, -138, 132, 2, 11, '#b9c5ce') + lignes(14, -138, 132, 2, 11, '#b9c5ce');
  d += R(-148, -112, 104, 168, '#cfe1f5', 4) + R(44, -112, 104, 168, '#fbeeae', 4) + R(-148, -112, 104, 22, '#4d86c6', 4) + R(44, -112, 104, 22, '#e8bf1c', 4) + T(-96, -95, 'A', 18, BLANC) + T(96, -95, 'B', 18, NUIT);
  d += lignes(-140, -80, 88, 6, 14, '#8db0d6', 6) + lignes(52, -80, 88, 6, 14, '#d8b944', 6) + autoHaut(-96, 32, .2, '#4d86c6', 90) + autoHaut(96, 32, .2, '#d8a91a', -90);
  for (var i = 0; i < 9; i++) d += R(-36, -110 + i * 18, 11, 11, '#fff', 2, 'stroke="#6d7c89" stroke-width="1.8"') + R(25, -110 + i * 18, 11, 11, '#fff', 2, 'stroke="#6d7c89" stroke-width="1.8"') + R(-18, -107 + i * 18, 36, 4, '#c5cfd7', 2);
  d += S('M-35 -86l4 5 8 -11M26 -32l4 5 8 -11', ROUGE, 3.5);
  d += R(-90, 64, 180, 78, '#fff', 3, 'stroke="#8c9aa6" stroke-width="2"') + P('M-88 92H88V116H-88Z M-12 66H12V140H-12Z', '#d5dce2') + autoHaut(-30, 104, .2, '#4d86c6', 90) + autoHaut(1, 86, .2, '#e3b41b', 180) + S('M-80 104H-54M1 134V112', NUIT, 2, 'stroke-dasharray="4 4"') + S('M-146 128c8 -16 12 8 20 -4s8 -10 24 0M100 128c10 -18 10 10 20 -4s10 -6 22 -2', BLEU, 2.5);
  g += G('translate(296 214) rotate(-5)', d);
  /* stylo */
  g += G('translate(464 330) rotate(38)', R(2, -190, 20, 176, NUIT, 9, op(.25)) + R(-10, -196, 20, 172, lg('#2f7fd0', '#0b4ea2', 'h'), 9) + R(-10, -196, 20, 26, '#e4eaef', 8) + R(9, -190, 5, 62, '#cfd8df', 2.5) + P('M-10 -28H10L2 0H-2Z', '#e4eaef') + P('M2 -28H10L2 0H0Z', '#9fadb9'));
  return g;
});
function cle(x, y, s, r) {
  return G(tr(x, y, s, r), R(4, 5, 60, 104, NUIT, 24, op(.25)) + S('M30 0C10 -34 60 -40 46 -4', '#aab6c0', 6) + R(0, 0, 60, 104, lg('#3a444f', '#1c2229'), 24) + P('M36 0C54 2 60 12 60 24V80C60 96 50 104 40 104C52 70 52 30 36 0Z', '#12161b') + C(30, 30, 13, '#56626e') + C(30, 64, 13, '#56626e') + S('M24 30v-3a6 6 0 0 1 12 0v3M23 31h14v7H23Z', BLANC, 2.2) + S('M24 63v-3a6 6 0 0 1 12 0M23 64h14v7H23Z', BLANC, 2.2) + R(18, 88, 24, 5, '#8896a3', 2.5) + P('M22 104H38V160L30 170L22 160Z', lg('#e9eef2', '#a5b2bd', 'h')) + S('M30 112V156', '#8b98a4', 3));
}
ic('carte-grise', 'Certificat d’immatriculation (schéma)', function () {
  var g = fondObjet('#8fb3cf', '#5d86a8') + R(0, 330, 640, 70, lg('#8a6a4e', '#6d523b')) + R(0, 330, 640, 4, '#a98667');
  var d = R(-222, -136, 460, 280, NUIT, 8, op(.24)) + R(-230, -144, 460, 280, lg('#e9efe2', '#f3dfdc', 'h'), 8);
  for (var i = 0; i < 9; i++) d += S('M-226 ' + (-124 + i * 32) + 'c40 -16 76 16 114 0s76 16 114 0 76 16 114 0 76 16 108 0', '#d5dfd0', 1.6);
  d += R(-230, -144, 460, 38, '#d3ddd6', 8) + R(-218, -137, 34, 24, BLEU, 3) + T(-201, -119, 'F', 17, BLANC) + T(18, -119, 'CERTIFICAT D’IMMATRICULATION', 17, NUIT) + S('M-76 -104V136M78 -104V136', '#b9c6bb', 2, 'stroke-dasharray="7 6"');
  function ch(x, y, k, w, v) { return T(x, y + 5, k, 14, '#5a6b62', 'style="text-anchor:start"') + (v ? T(x + 38, y + 6, v, 17, NUIT, 'style="text-anchor:start"') : R(x + 38, y - 6, w, 11, '#8fa096', 3)); }
  d += ch(-218, -80, 'A', 0, 'AA-000-AA') + ch(-218, -50, 'B', 70) + ch(-218, -20, 'C.1', 92) + R(-180, -8, 74, 9, '#b4c0b7', 3) + R(-180, 7, 84, 9, '#b4c0b7', 3) + ch(-218, 44, 'C.3', 86) + ch(-218, 74, 'I', 64) + ch(-218, 104, 'D.1', 90);
  d += ch(-64, -80, 'D.2', 74) + ch(-64, -50, 'D.3', 58) + ch(-64, -20, 'E', 88) + ch(-64, 10, 'F.2', 46) + ch(-64, 40, 'G', 50) + ch(-64, 70, 'J.1', 34) + ch(-64, 104, 'P.3', 40);
  d += ch(90, -80, 'S.1', 26) + ch(90, -50, 'V.7', 42) + ch(90, -20, 'V.9', 62) + ch(90, 10, 'X.1', 78) + R(96, 38, 120, 84, '#f9fbf7', 5, 'stroke="#a9b8ac" stroke-width="2"') + auto(156, 104, .36, '#8fa096');
  d += T(0, 26, 'SPÉCIMEN', 66, '#c46a6a', 'transform="rotate(-22)" opacity=".22" letter-spacing="6"');
  g += G('translate(306 188) rotate(-3)', d) + cle(552, 236, .95, 28);
  return g;
});
ic('permis', 'Permis de conduire (schéma)', function () {
  var g = fondObjet('#2f6fb5', '#154a88') + P('M0 330C160 300 480 300 640 330V400H0Z', '#0f3c72', op(.6));
  var d = R(-218, -132, 452, 284, NUIT, 24, op(.35)) + R(-226, -142, 452, 284, lg('#f9d3dc', '#d9d6ee', 'd'), 24);
  var m = ''; for (var i = 0; i < 12; i++) m += C(150, 60, 24 + i * 22, 'none', 'stroke="#e8a9bb" stroke-width="1.5" opacity=".6"');
  d += clip(R(-226, -142, 452, 284, '#fff', 24), m + P('M-226 90C-60 40 120 170 226 70V142H-226Z', '#c9b9de', op(.35)) + P('M60 -142H140L-60 142H-140Z', BLANC, op(.22)));
  d += R(-208, -126, 46, 34, BLEU, 5) + T(-185, -101, 'F', 24, BLANC) + T(30, -102, 'PERMIS DE CONDUIRE', 27, '#8a2440') + R(-208, -80, 124, 160, '#eef2f6', 8);
  d += clip(R(-208, -80, 124, 160, '#fff', 8), R(-208, -80, 124, 160, lg('#dce6ee', '#b8c8d4')) + P('M-206 90C-206 40 -178 30 -146 30C-114 30 -86 40 -86 90Z', '#3f618a') + P('M-130 32C-108 36 -86 46 -86 90H-116C-112 66 -118 46 -130 32Z', fonce('#3f618a', .2)) + R(-158, 8, 24, 34, fonce(PEAU[3], .15), 8) + tete(-146, -14, 1.3, { p: PEAU[3], h: '#4a3020', st: 'court' }));
  ['1.', '2.', '3.', '4a.', '4b.', '5.'].forEach(function (k, j) { d += T(-68, -66 + j * 26, k, 15, '#8a2440', 'style="text-anchor:start"') + R(-34, -77 + j * 26, [128, 96, 150, 80, 80, 112][j], 12, NUIT, 4, op(.62)); });
  d += T(-68, 94, '9.', 15, '#8a2440', 'style="text-anchor:start"') + R(-34, 80, 34, 20, '#fff', 4, op(.7)) + T(-17, 96, 'B', 17, NUIT) + S('M-190 116c14 -26 20 14 32 -6s14 -12 26 0 18 4 30 -4', BLEU, 3) + C(164, 72, 34, BLANC, op(.35)) + C(164, 72, 26, 'none', 'stroke="#fff" stroke-width="4" stroke-dasharray="3 6"') + auto(164, 86, .16, '#a05a78');
  d += T(20, 46, 'SPÉCIMEN', 62, '#8a2440', 'transform="rotate(-20)" opacity=".16" letter-spacing="6"');
  return g + G('translate(320 194) rotate(-5) scale(1.06)', d);
});
ic('controle-technique', 'Inspection d’un véhicule sur un pont élévateur', function () {
  var g = R(0, 0, 640, 330, lg('#dfe8ee', '#b9cad6')) + R(0, 0, 640, 26, '#8fa3b2');
  var i; for (i = 0; i < 4; i++) g += R(40 + i * 160, 26, 90, 9, '#fdfbe6', 3) + P('M' + (40 + i * 160) + ' 35H' + (130 + i * 160) + 'L' + (170 + i * 160) + ' 330H' + (i * 160) + 'Z', BLANC, op(.13));
  g += R(0, 236, 640, 94, '#8ea7b8') + R(0, 236, 640, 5, '#f6c500') + R(0, 330, 640, 70, lg('#7a858f', '#5a646e')) + S('M0 330H640', '#4d5862', 4);
  g += R(20, 84, 96, 92, '#6f8ba0', 6) + S('M36 104v42M54 100v52M72 106v34M90 100v48', '#dbe4ea', 7) + S('M54 100h8M90 100h-8', '#dbe4ea', 7);
  /* pont */
  g += ombre(420, 366, 230, 12, .3);
  [226, 590].forEach(function (x) { g += R(x - 14, 60, 30, 300, lg('#e8b80a', '#c99700', 'h'), 4) + R(x + 6, 60, 10, 300, '#a57c00', 4) + R(x - 30, 352, 62, 14, '#39424c', 4); });
  g += R(212, 208, 392, 14, '#4b5560', 5) + R(212, 216, 392, 6, '#2f373f', 3) + R(300, 196, 34, 14, '#2f373f', 3) + R(480, 196, 34, 14, '#2f373f', 3);
  g += auto(408, 214, 1.12, '#2f86c9', { ombre: 0 });
  g += P('M326 366L352 222H470L500 366Z', '#fff6c8', op(.28));
  /* contrôleur */
  g += personne(140, 382, 1.06, { haut: '#24508a', bas: '#24508a', p: PEAU[1], t: { h: '#231916', st: 'court', barbe: 1 }, b1: [58, -146, 40, -128], b2: [-46, -146, -8, -132], motif: R(-60, -128, 120, 6, '#1a3b68') + R(14, -172, 14, 12, JAUNE, 2),
    objet: G('translate(18 -132) rotate(6)', R(-30, -40, 60, 78, '#8a5f3c', 5) + R(-25, -33, 50, 66, '#fdfdfa', 3) + R(-12, -45, 24, 10, '#aab6c0', 3) + S('M-19 -20l3 4 6 -8M-19 -4l3 4 6 -8M-19 12l3 4 6 -8', '#2f9a4a', 3) + S('M-3 -19H17M-3 -3H17M-3 13H12', '#a9b6c0', 4)) });
  return g;
});

/* ── Stationnement, vignette, équipements ── */
ic('disque', 'Disque de stationnement européen', function () {
  var g = ciel('#a9d4ec', '#eaf5fa') + ville(214) + R(0, 210, 640, 40, '#8a939c') + auto(110, 246, .5, '#d9dee3') + auto(560, 246, .5, '#c23a35') + P('M0 0H640V260H0Z', '#bfe0f0', op(.16)) + P('M70 0H170L20 260H-80Z M560 0H600L450 260H410Z', BLANC, op(.22));
  g += P('M0 262C180 226 460 226 640 262V400H0Z', lg('#4b5661', '#2a323a')) + S('M0 262C180 226 460 226 640 262', '#1b2128', 7) + S('M60 330C200 306 440 306 580 330', '#5d6a76', 4);
  var d = R(-122, -160, 260, 316, NUIT, 16, op(.35)) + R(-130, -168, 260, 316, lg('#1d66bd', BLEU), 16) + P('M96 -168H114Q130 -168 130 -152V132Q130 148 114 148H70C116 60 120 -80 96 -168Z', '#083b7c') + R(-122, -160, 244, 300, 'none', 11, 'stroke="#fff" stroke-width="4"');
  d += P('M-34 -146H8C42 -146 58 -128 58 -102C58 -74 40 -57 8 -57H-6V-24H-34Z M-6 -121V-82H4C20 -82 28 -88 28 -102C28 -115 20 -121 4 -121Z', BLANC, 'fill-rule="evenodd"');
  var w = 'M-100 96C-96 36 -52 0 0 0C52 0 96 36 100 96Q100 108 88 108H-88Q-100 108 -100 96Z', m = R(-110, -10, 220, 130, '#fbfcfd'), h = [8, 9, 10, 11], i;
  m += C(0, 150, 96, '#e3ebf1') + SB(arc(0, 150, 96, 180, 360), '#a9b8c4', 2);
  for (i = 0; i < 29; i++) { var a = -174 + i * 6 - 0, p1 = pol(0, 150, 147, a), p2 = pol(0, 150, i % 4 ? 139 : 133, a); m += S(poly([p1[0], p1[1], p2[0], p2[1]]), NUIT, i % 4 ? 2 : 3.5); }
  h.forEach(function (v, k) { var a2 = -126 + k * 24; var q = pol(0, 150, 112, a2); m += G('translate(' + f(q[0]) + ' ' + f(q[1]) + ') rotate(' + (a2 + 90) + ')', T(0, 9, v, 27, BLEU)); });
  d += clip(P(w, '#fff'), m) + P(w, 'none', 'stroke="#083b7c" stroke-width="4"') + P('M-13 -14H13L0 14Z', ROUGE);
  return g + G('translate(320 214) rotate(-4)', d);
});
ic('critair', 'Vignette ronde sur un pare-brise', function () {
  function v(x, y, r, c, t, tc) { return G(tr(x, y, r / 50), C(2, 3, 50, NUIT, op(.22)) + C(0, 0, 50, BLANC) + C(0, 0, 46, c) + P('M12 -44.4A46 46 0 0 1 12 44.4C34 24 34 -24 12 -44.4Z', fonce(c, .16)) + C(0, 0, 37, 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="2 4"') + T(0, 17, t, 50, tc || BLANC)); }
  var g = ciel('#8fc4e4', '#e6f3f8') + ville(230) + R(0, 226, 640, 60, '#8a939c') + P('M150 0H270L70 300H-50Z M330 0H370L170 300H130Z', BLANC, op(.2));
  g += P('M0 286C200 250 440 250 640 286V400H0Z', lg('#4b5661', '#2a323a')) + S('M0 286C200 250 440 250 640 286', '#1b2128', 9) + P('M600 0H640V300L620 290Z', '#2a323a') + P('M600 0H612L632 296L620 290Z', '#59656f');
  g += v(456, 136, 108, '#7a4d9e', '1');
  g += R(44, 306, 556, 82, NUIT, 41, op(.3)) + R(40, 300, 556, 82, '#f7f9fa', 41);
  [['#3f9b57', 'E'], ['#7a4d9e', '1'], ['#f2c21a', '2', NUIT], ['#ee8120', '3'], ['#8c1f2c', '4'], ['#6f7a84', '5']].forEach(function (q, i) { g += v(88 + i * 92, 341, 33, q[0], q[1], q[2]); });
  /* balayage : essuie-glace */
  g += S('M20 280L196 128', '#1b2128', 6) + S('M94 214L260 70', '#1b2128', 9) + S('M96 210L258 70', '#5a6671', 2.5);
  return g;
});
ic('triangle-gilet', 'Triangle de présignalisation et gilet', function () {
  var g = R(0, 0, 640, 400, lg('#7fa6c2', '#51799a')) + C(320, 170, 240, BLANC, op(.1)) + R(0, 306, 640, 94, lg('#4a525b', '#343a42')) + R(0, 306, 640, 4, '#8a949e');
  g += C(176, 26, 9, '#39424c') + S('M176 28V52', '#dfe6ec', 7) + S('M176 54L96 92M176 54L256 92', '#dfe6ec', 8);
  var t = 'M114 78C128 74 138 70 146 66C152 96 168 116 178 130C188 116 204 96 210 66C218 70 228 74 242 78C262 92 256 150 266 176V290Q266 300 256 300H100Q90 300 90 290V176C100 150 94 92 114 78Z';
  g += P(t, NUIT, 'transform="translate(8 8)" ' + op(.16)) + P(t, GILET) + clip(P(t, GILET), P('M214 60H280V340H200C224 260 226 150 214 60Z', fonce(GILET, .16)) + R(80, 180, 200, 32, '#eef3f6') + R(80, 240, 200, 32, '#eef3f6') + R(80, 190, 200, 5, '#b8c4cd') + R(80, 201, 200, 5, '#b8c4cd') + R(80, 250, 200, 5, '#b8c4cd') + R(80, 261, 200, 5, '#b8c4cd') + P('M212 180H280V212H209Z M205 240H280V272H202Z', '#a9b7c2', op(.45)) + S('M178 130V300', fonce(GILET, .45), 4)) + S('M146 66C152 96 168 116 178 130C188 116 204 96 210 66', fonce(GILET, .35), 5);
  g += triangle(452, 350, 2.72);
  return g;
});
/* ── Ceinture, appui-tête, sièges enfant, airbag ── */
function sangle(d, w) { return S(d, '#161b21', w || 24) + S(d, '#3b4651', (w || 24) - 5) + S(d, '#566471', 3, 'stroke-dasharray="7 6"'); }
function siegeFace(c, x, y, s) {
  return G(tr(x, y, s), S('M-14 -196V-168M14 -196V-168', '#98a4af', 6) + R(-44, -246, 88, 62, c, 22) + P('M14 -246H22Q44 -246 44 -224V-206Q44 -184 22 -184H14C28 -200 28 -230 14 -246Z', fonce(c, .22)) +
    P('M-78 -150C-76 -172 -50 -178 0 -178C50 -178 76 -172 78 -150L92 40H-92Z', c) + P('M44 -175C64 -172 76 -168 78 -150L92 40H52C66 -40 62 -120 44 -175Z', fonce(c, .24)) + S('M-52 -160C-58 -90 -62 -30 -64 30M52 -160C58 -90 62 -30 64 30', fonce(c, .35), 3));
}
ic('ceinture', 'Conductrice attachée dans son siège', function () {
  var p = PEAU[1], c = '#2f8f7a';
  var g = R(0, 0, 640, 400, lg('#5b6b7a', '#38434e')) + P('M0 40C140 20 500 20 640 40V190C500 170 140 170 0 190Z', lg('#a9d6ee', '#e4f2f8')) + P('M0 150C120 130 220 150 320 140C440 130 560 150 640 140V190C500 170 140 170 0 190Z', '#8abf74') + P('M560 0H640V400H590C566 270 560 130 560 0Z', '#4a5763') + P('M560 0H578C578 130 586 270 612 400H590C566 270 560 130 560 0Z', '#66757f');
  g += siegeFace('#3a4654', 300, 330, 1.38);
  g += R(276, 112, 48, 60, fonce(p, .16), 12);
  g += P('M160 400C164 330 160 262 172 210C182 170 240 160 300 160C360 160 418 170 428 210C440 262 436 330 440 400Z', c) + P('M352 163C392 168 422 184 428 210C440 262 436 330 440 400H380C400 320 392 220 352 163Z', fonce(c, .18)) + P('M266 160H334C330 188 270 188 266 160Z', p);
  g += mb([184, 226, 146, 316, 196, 396], 52, c) + mb([416, 226, 458, 318, 420, 400], 52, c);
  g += tete(300, 88, 1.72, { p: p, st: 'long', h: '#2b1c15', exp: 'sourire' });
  /* sangle : épaule côté portière → bassin → boucle */
  g += sangle('M566 96L404 172L214 384', 26) + sangle('M212 384C280 366 360 366 430 392', 26) + R(552, 74, 34, 44, '#1d242c', 8) + R(560, 84, 18, 24, '#59656f', 5);
  g += G('translate(208 382) rotate(-46)', R(-24, -30, 48, 60, '#1a2027', 9) + R(-16, -22, 32, 20, ROUGE, 5) + R(-16, -22, 32, 7, '#f0574f', 4));
  return g;
});
ic('appui-tete', 'Position de l’appui-tête', function () {
  var g = habitacle({ c: '#66788a' });
  g += G('translate(286 336) scale(1.24)', siege('#2f3a46', 2) + assis({ p: PEAU[2], haut: '#d9772f', bas: '#2f4766', t: { h: '#17110e' }, b1: [44, -88, 104, -104], b2: [54, -92, 106, -110], ceinture: 1 }));
  g += G('translate(286 336) scale(1.24)', G('translate(118 -112) rotate(24)', R(-6, -50, 12, 100, '#14191e', 6) + R(-4, -46, 4, 92, '#4a5662', 2) + R(4, -8, 46, 16, '#1d242b', 5)));
  g += S('M150 46H372', BLANC, 5, 'stroke-dasharray="14 10"') + fleche(172, 128, 172, 62, 12, JAUNE) + fleche(172, 116, 172, 176, 12, JAUNE);
  g += P('M452 250C520 232 600 236 640 244V400H470C450 350 446 290 452 250Z', lg('#2d3741', '#1c232a')) + S('M452 250C520 232 600 236 640 244', '#5e6c78', 4);
  return g;
});
ic('siege-bebe', 'Coque pour bébé installée dans une voiture', function () {
  var g = habitacle({ c: '#66788a' }), c = '#c8323c';
  g += R(0, 372, 640, 28, '#232a32');
  /* siège avant (à droite) */
  g += G('translate(560 344) scale(1.12)', siege('#3b4754', 0));
  g += G('translate(186 338) scale(1.24)', siege('#2f3a46', 0));
  var b = PEAU[0];
  var q = S('M96 -4V34M84 34H110', '#8f9ca8', 8) + P('M-6 -22H112L122 2H4Z', '#20272e') + P('M-6 -22H112L116 -12H-2Z', '#4b5864');
  /* coque : dossier côté avant de la voiture */
  q += P('M-10 -44C24 -26 62 -24 86 -46C108 -72 118 -112 124 -152C128 -172 154 -168 152 -148C150 -92 136 -44 108 -20C78 0 16 -4 -20 -28C-28 -36 -20 -48 -10 -44Z', c) + P('M138 -166C148 -166 153 -158 152 -148C150 -92 136 -44 108 -20C78 0 16 -4 -20 -28C-24 -32 -24 -38 -22 -41C16 -18 76 -14 100 -40C126 -72 134 -120 138 -166Z', fonce(c, .26));
  q += P('M0 -44C30 -30 62 -30 82 -52C100 -76 110 -110 114 -140L98 -146C90 -112 74 -76 56 -66C36 -58 20 -58 4 -62Z', '#f3e6d3');
  /* bébé, regard vers le dossier (gauche) */
  q += mb([62, -66, 28, -84, 4, -72], 19, '#7fb6dd') + E(-2, -72, 12, 10, '#7fb6dd') + mb([92, -106, 66, -66], 40, '#a8d2ee') + mb([88, -108, 58, -96, 40, -104], 14, '#a8d2ee') + main_(36, -106, b, 7.5) +
    G('translate(96 -140) rotate(16)', C(0, 0, 27, b) + P('M-6 26A27 27 0 0 0 20 -18C18 4 8 18 -6 26Z', fonce(b, .12)) + C(10, 3, 6, fonce(b, .1)) + P('M-14 -23C4 -36 30 -22 27 4C20 0 16 -14 4 -16C-4 -16 -10 -18 -14 -23Z', '#8a5a34') + E(-13, -1, 2.4, 3.2, '#2a2320') + S('M-19 -9Q-14 -12 -9 -9', '#6d4527', 2) + S('M-20 12Q-14 17 -9 13', '#a34a40', 2.4) + C(-12, 8, 4.5, '#ec9a86', op(.5)));
  q += S('M100 -112L62 -74M76 -60L66 -78', '#1d232b', 7) + R(58, -84, 13, 13, ROUGE, 3);
  g += G('translate(186 338) scale(1.24)', q);
  g += fleche(226, 84, 352, 84, 26, BLANC, op(.95));
  return g;
});
ic('siege-enfant', 'Enfant sur un siège rehausseur', function () {
  var p = PEAU[3], c = '#2f7fc4', t = '#e9a51f';
  var g = R(0, 0, 640, 400, lg('#6d7f8f', '#4a5864')) + P('M60 0H580L548 104H92Z', lg('#a9d6ee', '#e4f2f8')) + P('M84 78C200 60 420 60 556 78L548 104H92Z', '#8abf74') + P('M250 0H330L298 104H218Z', BLANC, op(.25));
  g += siegeFace('#3a4654', 110, 330, 1.2) + siegeFace('#3a4654', 540, 330, 1.2) + R(0, 330, 640, 70, lg('#465362', '#2d3742')) + R(0, 330, 640, 5, '#66757f') + sangle('M600 130L590 336', 18) + R(568, 318, 40, 22, '#1a2027', 5);
  g += siegeFace('#3f4c5b', 325, 330, 1.2);
  /* rehausseur avec dossier */
  g += P('M232 90C232 40 262 24 325 24C388 24 418 40 418 90L426 150C446 170 452 220 454 330H196C198 220 204 170 224 150Z', c) + P('M376 30C404 38 418 56 418 90L426 150C446 170 452 220 454 330H400C408 200 400 100 376 30Z', fonce(c, .22)) + P('M258 92C258 60 276 48 325 48C374 48 392 60 392 92L398 330H252Z', '#24455f') + P('M196 316C196 294 224 290 325 290C426 290 454 294 454 316V366Q454 378 440 378H210Q196 378 196 366Z', c) + P('M196 340H454V366Q454 378 440 378H210Q196 378 196 366Z', fonce(c, .22));
  /* enfant */
  g += R(309, 142, 32, 36, fonce(p, .16), 8) + P('M262 320C264 260 258 214 268 186C276 168 300 166 325 166C350 166 374 168 382 186C392 214 386 260 388 320Z', t) + P('M346 166C366 168 380 174 382 186C392 214 386 260 388 320H356C368 260 362 200 346 166Z', fonce(t, .18));
  g += mb([274, 196, 250, 254, 284, 296], 28, t) + mb([376, 196, 400, 254, 366, 296], 28, t);
  g += mb([298, 306, 280, 344, 280, 420], 48, '#3a5a86') + mb([352, 306, 370, 344, 370, 420], 48, '#3a5a86');
  g += sangle('M414 118L372 178L266 312', 20) + sangle('M262 316C300 304 350 304 392 320', 20) + main_(290, 302, p, 14) + main_(360, 302, p, 14);
  g += tete(325, 106, 1.62, { p: p, h: '#6b4122', exp: 'sourire' });
  return g;
});
ic('airbag', 'Coussin gonflable déployé devant un conducteur', function () {
  var g = R(0, 0, 640, 400, lg('#91a6b7', '#5f7587')) + P('M150 0H520L640 176V210H0V60C40 20 90 0 150 0Z', lg('#a9d6ee', '#eaf5fa')) + P('M0 180C160 160 420 170 640 190V210H0Z', '#8abf74') + P('M484 0H540L640 150V190Z', '#38434e') + P('M524 0H540L640 150V166Z', '#5f6f7c');
  g += R(0, 208, 640, 192, lg('#4a5763', '#333d47')) + R(0, 206, 640, 5, '#75848f') + R(0, 380, 640, 20, '#232a32');
  /* planche de bord */
  g += P('M452 210C500 176 580 176 640 188V400H520C500 340 470 290 452 250Z', lg('#2d3741', '#171c22')) + S('M452 214C500 180 580 178 640 190', '#66757f', 5) + S('M400 262L520 300', '#171c22', 26);
  g += G('translate(210 346) scale(1.24)', siege('#2f3a46', 2) + assis({ p: PEAU[0], haut: '#4a78b0', bas: '#39424e', tete: [34, -188, 14], ep: [10, -134], t: { h: '#6b4a2c', exp: 'clos' }, ceinture: 1, b2: [58, -84, 114, -86] }));
  /* volant et coussin */
  g += G('translate(394 236) rotate(24)', R(-9, -72, 18, 144, '#14191e', 9) + R(-6, -66, 5, 132, '#4a5662', 2.5));
  g += P('M392 228C340 262 288 236 284 178C280 120 322 84 362 96C404 108 428 160 420 200C414 216 404 222 392 228Z', '#f4f7f9') + P('M392 228C350 256 306 244 290 208C340 232 396 190 390 112C416 134 426 170 420 200C414 216 404 222 392 228Z', '#c9d5de') + S('M390 226C376 190 350 150 318 122M394 222C396 190 392 150 382 118', '#b4c3ce', 3) + S('M300 130C308 114 322 104 338 102', BLANC, 6);
  g += G('translate(210 346) scale(1.24)', mb([14, -132, 52, -76, 116, -62], 24, '#5b89c0') + main_(122, -62, PEAU[0], 11.5));
  g += S('M442 150l26 -16M448 180l30 -4M430 122l16 -26', BLANC, 5, op(.85)) + C(462, 158, 4, BLANC, op(.7)) + C(446, 104, 5, BLANC, op(.6)) + C(490, 150, 3, BLANC, op(.6));
  return g;
});
/* ── Pneus ── */
ic('pneu-usure', 'Gros plan sur la sculpture d’un pneu', function () {
  var g = fondObjet('#a9bccb', '#7690a5', '#59636d', 336), i, y, m = '';
  var b = 'M36 -20H336V420H36Z';
  m += R(36, -20, 300, 440, lg('#343b43', '#20252b')) + R(36, -20, 34, 440, '#4a535d') + R(300, -20, 36, 440, '#171b20');
  for (y = -40; y < 420; y += 58) m += S('M30 ' + (y + 40) + 'L98 ' + (y + 14) + 'M342 ' + (y + 40) + 'L274 ' + (y + 14), '#0c0f12', 11) + S('M128 ' + (y + 16) + 'L186 ' + (y + 40) + 'L244 ' + (y + 16), '#0c0f12', 8) + S('M126 ' + (y + 46) + 'L160 ' + (y + 58) + 'M246 ' + (y + 46) + 'L212 ' + (y + 58), '#0c0f12', 4) + S('M36 ' + (y + 58) + 'L84 ' + (y + 40), '#0c0f12', 4);
  [100, 178, 256].forEach(function (x) { m += R(x, -20, 22, 440, '#0a0d10') + R(x, -20, 5, 440, '#000') + R(x + 22, -20, 3, 440, '#59646f'); [112, 292].forEach(function (yy) { m += R(x, yy, 22, 26, '#e9a51f') + R(x, yy, 22, 6, '#ffd069') + R(x, yy + 20, 22, 6, '#b2760c'); }); });
  g += R(46, -20, 300, 440, NUIT, 0, op(.2)) + clip(P(b, '#000'), m) + P('M36 -20H54V420H36Z M318 -20H336V420H318Z', '#000', op(.25));
  /* loupe : coupe d'une rainure */
  g += S('M430 290L380 372', '#1b2128', 26) + S('M430 290L380 372', '#4b5864', 9) + C(480, 180, 138, NUIT, op(.25)) + C(474, 172, 138, lg('#eef2f5', '#8a98a5', 'd')) + C(474, 172, 122, '#dcebf3');
  g += clip(C(474, 172, 122, '#fff'), R(340, 40, 270, 270, lg('#dff0f8', '#b5d2e2')) + P('M340 112H432V214H520V112H620V320H340Z', '#2b323a') + P('M340 112H432V120H340Z M520 112H620V120H520Z', '#566370') + P('M432 112H440V214H432Z', '#14181d') + P('M432 186H520V214H432Z', '#e9a51f') + R(432, 186, 88, 7, '#ffd069') + S('M340 262H620', '#c2872f', 7, 'stroke-dasharray="3 8"') + S('M340 282H620', '#8d98a3', 4)) + S('M392 96C406 74 430 60 452 58', BLANC, 8, op(.8));
  g += S('M280 126L352 152', JAUNE, 5, 'stroke-dasharray="2 10"') + C(267, 125, 24, 'none', 'stroke="#f6c500" stroke-width="5"');
  return g;
});
ic('pneu-pression', 'Trois pneus gonflés différemment', function () {
  var g = R(0, 0, 640, 400, lg('#bcd3e2', '#8fb0c6')) + R(0, 0, 214, 400, BLANC, 0, op(.1)) + R(427, 0, 213, 400, NUIT, 0, op(.06)) + R(0, 268, 640, 132, lg('#5a636d', '#3a4048')) + R(0, 268, 640, 5, '#8c97a1') + S('M213 20V252M427 20V252', BLANC, 3, op(.6));
  [[107, 26, 0, -158], [320, 5, 1, -90], [533, -4, 9, -20]].forEach(function (q, k) {
    g += ombre(q[0], 274, 74, 10, .35) + pneuFace(q[0], 180 - (k === 0 ? -5 : 0), 52, k === 0 ? 85 : 90, q[1], q[2]) + mano(q[0], 38, 30, q[3]);
    /* empreinte au sol */
    g += R(q[0] - 74, 300, 148, 82, '#eef2f5', 12) + R(q[0] - 74, 370, 148, 12, '#c4ced6', 6);
    var z = k === 0 ? [[-60, 34], [26, 34]] : k === 1 ? [[-52, 104]] : [[-21, 42]], o = '', y;
    z.forEach(function (w) { o += R(q[0] + w[0], 310, w[1], 56, '#262c33', 6); for (y = 320; y < 366; y += 12) o += S('M' + (q[0] + w[0] + 5) + ' ' + (y + 4) + 'L' + (q[0] + w[0] + w[1] - 5) + ' ' + y, '#7d8994', 2.5); });
    g += o;
  });
  return g;
});
ic('pneu-hiver', 'Pneu à flancs marqués sur route enneigée', function () {
  var g = ciel('#9cc2dc', '#e9f3f8') + montagnes(232, '#b2c8d9', '#94afc4') + sapin(420, 244, 1, '#47806a', 1) + sapin(604, 250, 1.2, '#3f7560', 1) + sapin(486, 240, .7, '#47806a', 1) + P('M0 236C160 216 420 226 640 240V400H0Z', lg('#f7fbfd', '#cfe0ea')) + P('M200 400C230 330 300 270 380 238H410C400 280 420 350 460 400Z', '#b9cdd9');
  g += ombre(196, 374, 170, 14, .25) + roue(150, 222, 150, { n: 5 });
  /* bande de roulement à lamelles, à droite de la roue */
  var m = R(214, 60, 140, 330, lg('#363e47', '#1e2329')) + R(330, 60, 30, 330, '#15191d'), y, x;
  for (y = 50; y < 390; y += 34) { m += S('M284 ' + (y + 22) + 'L226 ' + y + 'M284 ' + (y + 22) + 'L342 ' + y, '#0b0e11', 9); for (x = 232; x < 276; x += 13) m += S('M' + x + ' ' + (y + 14) + 'l4 5 -4 5 4 5', '#0b0e11', 2) + S('M' + (x + 66) + ' ' + (y + 14) + 'l4 5 -4 5 4 5', '#0b0e11', 2); }
  m += R(280, 60, 8, 330, '#0b0e11');
  g += clip(R(222, 74, 124, 298, '#000', 34), m) + S('M232 104V342', '#5a6671', 3);
  g += P('M206 362C240 346 330 346 364 362C376 378 340 384 286 384C230 384 196 378 206 362Z', '#eef5f9');
  /* médaillon : marquage du flanc */
  g += C(508, 140, 104, NUIT, op(.22)) + C(503, 134, 104, BLANC) + C(503, 134, 94, lg('#3a424b', '#1f242a', 'd')) + S('M430 178L462 116L480 140L503 88L528 140L546 116L576 178Z', '#eef3f6', 7) + flocon(503, 152, 25, '#eef3f6', 4.5);
  [[60, 40], [120, 90], [330, 40], [380, 110], [610, 60], [580, 300], [440, 300], [30, 330], [390, 190]].forEach(function (q) { g += C(q[0], q[1], 4.5, BLANC, op(.95)); });
  return g;
});
ic('chaines', 'Chaînes montées sur une roue', function () {
  var c = '#c23a35', i, a, b, d;
  var g = ciel('#a9cade', '#e6f1f7') + montagnes(150, '#c0d3e0', '#a4bccd') + P('M0 150C160 136 420 140 640 152V400H0Z', '#f3f8fb');
  g += P('M-10 -10H650V120C640 130 640 300 632 316H498C500 150 430 72 320 72C210 72 140 150 142 316H-10Z', c) + P('M-10 210H150C142 244 142 280 142 316H-10Z M490 210H638C636 260 634 310 632 316H498C498 280 498 244 490 210Z', fonce(c, .18)) + P('M-10 -10H650V26C440 8 200 8 -10 26Z', clair(c, .22)) + S('M142 316C140 150 210 72 320 72C430 72 500 150 498 316', fonce(c, .4), 8) + P('M142 316C140 150 210 72 320 72C430 72 500 150 498 316V340H142Z', '#14181d') + S('M20 120H96M20 126H96', fonce(c, .4), 4);
  g += P('M0 330C140 300 480 300 640 326V400H0Z', lg('#ffffff', '#cfdfe9'));
  g += ombre(320, 372, 180, 12, .3) + roue(320, 226, 142, { n: 5 });
  function ch(dd, w) { return S(dd, '#4b5660', w) + S(dd, '#f3f6f8', w - 3.5, 'stroke-dasharray="8 9"') + S(dd, '#9aa8b4', w - 6, 'stroke-dasharray="1 16" stroke-dashoffset="-12"'); }
  for (i = 0; i < 12; i++) { a = pol(320, 226, 99, i * 30); b = pol(320, 226, 145, i * 30 + 15); d = pol(320, 226, 99, i * 30 + 30); g += ch(poly([a[0], a[1], b[0], b[1], d[0], d[1]]), 11); }
  g += ch(arc(320, 226, 99, 0, 359.9), 12);
  for (i = 0; i < 12; i++) { b = pol(320, 226, 145, i * 30 + 15); g += C(b[0], b[1], 7.5, '#dfe6eb') + C(b[0], b[1], 3.5, '#6b7783'); }
  g += S('M320 325C312 296 340 262 330 232', '#e8a01e', 6) + C(320, 325, 9, '#e8a01e');
  g += P('M150 380C180 340 230 352 270 362C320 350 380 350 420 364C450 350 490 346 512 380V400H150Z', '#f7fbfd');
  [[40, 60], [110, 170], [560, 60], [600, 180], [40, 250], [580, 280], [250, 40], [430, 34]].forEach(function (q) { g += C(q[0], q[1], 5, BLANC, op(.95)); });
  return g;
});

/* ── Mécanique ── */
ic('jauge-huile', 'Jauge à huile du moteur', function () {
  var p = PEAU[1], i;
  var g = R(0, 0, 640, 400, lg('#5b6a78', '#2c353f')) + R(0, 250, 640, 150, lg('#3a4550', '#1c2229'));
  g += R(330, 268, 330, 150, lg('#4d5966', '#2a323b'), 16) + R(330, 268, 330, 10, '#76838f', 5); for (i = 0; i < 5; i++) g += R(520 + i * 26, 292, 12, 120, '#1c2229', 6);
  g += C(430, 344, 46, '#12161b') + C(430, 340, 44, lg('#2f3943', '#161b20')) + C(430, 340, 34, '#232b34') + G('translate(404 316) scale(.5)', P('M27 46H57L64 53L83 41.5L86 45.5L66 68H33C29 68 27 66 27 62Z M39 38H45V46H39Z M32 33.5H52V38.5H32Z M88 55C92 62 93.5 64 93.5 67A5.3 5.3 0 0 1 82.5 67C82.5 64 84 62 88 55Z', '#e6ecf0') + S('M27 50L14 44.5L17 58L27 62', '#e6ecf0', 5));
  g += P('M0 24C160 0 480 0 640 24V0H0Z', '#1c2229', op(.5));
  /* chiffon */
  g += P('M22 268C58 226 118 228 150 250C196 232 252 250 264 292C278 334 262 372 240 420H10C-10 360 -6 304 22 268Z', NUIT, 'transform="translate(8 6)" ' + op(.3)) + P('M22 268C58 226 118 228 150 250C196 232 252 250 264 292C278 334 262 372 240 420H10C-10 360 -6 304 22 268Z', '#e8784a') + P('M150 250C196 232 252 250 264 292C278 334 262 372 240 420H146C190 360 188 304 150 250Z', '#bf5430') +
    S('M56 276C78 306 68 352 56 400M116 262C126 304 122 352 108 400M206 268C222 310 214 356 196 400', '#a84626', 5) + S('M32 276C62 240 112 240 148 262C190 246 240 262 252 296C262 330 250 368 232 410', '#ffd9c4', 2.5, 'stroke-dasharray="8 6"') + P('M164 296C184 284 214 292 218 312C206 326 184 328 168 318Z', '#5e3a16', op(.6));
  /* jauge */
  g += G('translate(0 8)', S('M190 160H330', NUIT, 12, op(.3)) + S('M160 148H330', '#aeb9c3', 11) + S('M160 145H330', '#eef2f5', 3));
  g += P('M322 130H596Q612 130 616 156Q612 182 596 182H322Q314 182 314 156Q314 130 322 130Z', NUIT, 'transform="translate(5 10)" ' + op(.3)) + P('M322 130H596Q612 130 616 156Q612 182 596 182H322Q314 182 314 156Q314 130 322 130Z', lg('#f4f7f9', '#a7b4bf'));
  g += P('M444 130H596Q612 130 616 156Q612 182 596 182H438C446 168 436 150 444 130Z', lg('#d99a2e', '#8f5a12')) + P('M446 136H594Q604 137 608 146H443Z', '#f3c56d', op(.8));
  for (i = 0; i < 10; i++) g += S('M' + (392 + i * 14) + ' 176L' + (404 + i * 14) + ' 136', '#4b5864', 2, op(.5));
  g += R(372, 122, 9, 68, NUIT, 3) + R(548, 122, 9, 68, NUIT, 3) + T(376, 108, 'MAX', 30, BLANC) + T(552, 108, 'MIN', 30, BLANC);
  g += P('M606 196C616 214 620 220 620 228A13 13 0 0 1 594 228C594 220 598 214 606 196Z', '#b8771c') + P('M600 222C600 218 603 213 606 208', '#f3c56d') + S('M600 230A7 7 0 0 0 605 236', '#f3c56d', 3);
  /* anneau et main */
  g += S('M160 156H128', '#e8a01e', 18) + C(98, 156, 32, 'none', 'stroke="#e8a01e" stroke-width="17"') + SB(arc(98, 156, 39, -200, -40), '#ffd069', 4);
  g += G('translate(140 158) rotate(84)', mainPoing(0, 0, 1.5, 0, p, '#2f6fb5'));
  return g;
});
function num(x, y, n) { return C(x + 2, y + 3, 19, NUIT, op(.35)) + C(x, y, 19, BLANC) + C(x, y, 16, BLEU) + T(x, y + 8, n, 23, BLANC); }
ic('compartiment-moteur', 'Compartiment moteur vu de dessus', function () {
  var c = '#2f7fc4', i;
  var g = R(0, 0, 640, 400, lg(clair(c, .1), c)) + P('M40 0H600L622 300C600 372 520 392 320 392C120 392 40 372 18 300Z', '#1b2128') + P('M600 0H640V400H560C600 380 616 350 622 300Z', fonce(c, .2));
  g += P('M52 0H588L606 296C586 356 510 372 320 372C130 372 54 356 34 296Z', lg('#4a555f', '#2c343c')) + P('M52 0H588L590 44H50Z', '#1d242b') + S('M70 30H570M70 18H570', '#39434d', 5);
  g += R(170, 336, 300, 26, '#151a1f', 6); for (i = 0; i < 28; i++) g += R(176 + i * 10.4, 340, 4, 18, '#54616d');
  /* moteur */
  g += R(208, 92, 236, 214, '#12161a', 18) + R(202, 84, 236, 214, lg('#3a4550', '#1d242b'), 18) + R(202, 84, 236, 12, '#61707d', 6);
  for (i = 0; i < 4; i++) g += R(222 + i * 34, 116, 20, 90, '#161b20', 8) + R(222 + i * 34, 116, 6, 90, '#4b5864', 3);
  g += R(222, 226, 116, 50, '#28313a', 8) + S('M236 242H324M236 256H300', '#4b5864', 5);
  g += S('M438 130C470 120 474 90 500 96M202 250C180 252 176 280 150 290M202 150C186 150 180 140 164 140', '#0f1317', 13) + S('M438 127C468 117 474 88 500 93', '#424e59', 3);
  /* huile : bouchon et jauge */
  g += C(396, 156, 31, '#0d1013') + C(394, 152, 30, lg('#39444f', '#171c21')) + G('translate(372 129) scale(.45)', P('M27 46H57L64 53L83 41.5L86 45.5L66 68H33C29 68 27 66 27 62Z M39 38H45V46H39Z M32 33.5H52V38.5H32Z M88 55C92 62 93.5 64 93.5 67A5.3 5.3 0 0 1 82.5 67C82.5 64 84 62 88 55Z', '#f3c56d') + S('M27 50L14 44.5L17 58L27 62', '#f3c56d', 5));
  g += S('M392 262V318', '#aeb9c3', 5) + C(392, 250, 15, 'none', 'stroke="#f2b51d" stroke-width="8"');
  /* refroidissement */
  g += R(58, 78, 112, 112, '#12161a', 18) + R(54, 72, 112, 112, lg('#f3f6f2', '#d3dbd2'), 18) + P('M56 124H164V168Q164 182 150 182H70Q56 182 56 168Z', '#e27fa6') + P('M130 124H164V168Q164 182 150 182H118C130 166 134 146 130 124Z', '#c65e88') + S('M62 112H82M62 158H82', NUIT, 3.5) + T(104, 117, 'MAX', 14, NUIT) + T(103, 163, 'MIN', 14, NUIT) + C(138, 78, 25, '#0d1013') + C(136, 75, 24, lg('#4a5662', '#1f262d')) + S('M126 75c4 -6 8 6 12 0s8 6 10 0M136 60V70', '#ffffff', 3);
  /* lave-glace */
  g += R(58, 238, 104, 88, '#12161a', 16) + R(54, 232, 104, 88, lg('#e3f0f8', '#b7d3e6'), 16) + P('M56 278H156V304Q156 318 142 318H70Q56 318 56 304Z', '#4aa3e0') + P('M128 278H156V304Q156 318 142 318H112C124 306 128 292 128 278Z', '#2e83c0') + C(88, 252, 28, '#0d3a66') + C(86, 249, 27, lg('#2f8fdc', '#125a9e')) + G('translate(68 229) scale(.38)', S('M13 37C36 21 64 21 87 37L77 74C60 65 40 65 23 74Z', BLANC, 8) + S('M50 84V44M47 41C40 32 30 36 28 50M53 41C60 32 70 36 72 50', BLANC, 6));
  /* frein */
  g += R(492, 62, 86, 72, '#12161a', 12) + R(488, 56, 86, 72, lg('#fbf7e6', '#ddd7bd'), 12) + P('M490 100H572V116Q572 126 562 126H500Q490 126 490 116Z', '#dcb45a') + C(531, 74, 26, '#7a6000') + C(529, 71, 25, lg('#ffd83d', '#dba800')) + O(529, 71, 9, NUIT, 3) + SB(arc(529, 71, 15, -45, 45) + arc(529, 71, 15, 135, 225), NUIT, 3) + S('M529 67V72M529 76V76.1', NUIT, 3);
  /* batterie */
  g += R(470, 178, 122, 134, '#0d1013', 10) + R(464, 170, 122, 134, lg('#39434e', '#1a2026'), 10) + R(464, 170, 122, 16, '#59656f', 8) + R(480, 226, 90, 58, '#e8edf1', 5) + P('M528 234L508 260H522L516 278L540 250H526Z', JAUNE) + R(476, 190, 30, 26, ROUGE, 5) + R(544, 190, 30, 26, '#12161a', 5) + S('M484 203H498M491 196V210M552 203H566', BLANC, 4) + S('M491 190C500 160 470 150 450 170', ROUGE, 7);
  g += num(38, 74, '1') + num(38, 236, '2') + num(444, 116, '3') + num(424, 268, '4') + num(596, 62, '5') + num(604, 178, '6');
  return g;
});
ic('plaquettes-disque', 'Disque de frein, étrier et plaquettes', function () {
  var g = fondObjet('#7d95a8', '#4a6073', '#39434d', 344), i, a;
  g += C(250, 196, 176, NUIT, op(.25)) + C(238, 184, 172, lg('#f0f4f7', '#8594a2', 'd')) + C(238, 184, 162, lg('#c9d3db', '#9fadb9', 'd'));
  for (i = 0; i < 4; i++) g += C(238, 184, 150 - i * 16, 'none', 'stroke="#8d9ba8" stroke-width="1.5" opacity=".7"');
  g += P('M238 184L330 40A172 172 0 0 1 392 108Z M238 184L150 332A172 172 0 0 1 84 262Z', BLANC, op(.28));
  for (i = 0; i < 24; i++) { a = pol(238, 184, i % 2 ? 142 : 116, i * 15); g += C(a[0], a[1], 5, '#4b5864') + C(a[0] + 1, a[1] + 1.5, 3.5, '#1d242b'); }
  g += C(238, 184, 88, '#5d6b78') + C(236, 181, 84, lg('#aab6c1', '#6d7c8a', 'd')) + C(238, 184, 34, '#39434d') + C(236, 181, 31, lg('#dfe6eb', '#8594a2', 'd'));
  for (i = 0; i < 5; i++) { a = pol(237, 183, 59, i * 72 - 90); g += C(a[0] + 2, a[1] + 2, 12, '#4b5864') + P(poly([0, 1, 2, 3, 4, 5].reduce(function (l, k) { var z = pol(a[0], a[1], 11, k * 60); return l.concat(z); }, [])) + 'Z', '#e6ecf0') + C(a[0], a[1], 5, '#7d8b98'); }
  /* étrier */
  var e = arc(238, 184, 186, -52, 52), e2 = arc(238, 184, 112, 52, -52);
  var et = e + 'L' + e2.slice(1) + 'Z';
  g += P(et, NUIT, 'transform="translate(7 9)" ' + op(.3)) + SB(arc(238, 184, 122, -44, 44), '#8a5a2b', 16) + SB(arc(238, 184, 109, -44, 44), '#2a323a', 11) + P(et, lg('#e2383e', '#a5151a'), 'stroke="#7c0f14" stroke-width="3" stroke-linejoin="round"') + P(arc(238, 184, 186, 10, 52) + 'L' + arc(238, 184, 112, 52, 10).slice(1) + 'Z', '#7c0f14', op(.35)) + SB(arc(238, 184, 178, -48, 4), '#ff8f8a', 5, 'stroke-linecap="round"');
  g += P(arc(238, 184, 160, -20, 20) + 'L' + arc(238, 184, 130, 20, -20).slice(1) + 'Z', '#7c0f14');
  [-38, 38].forEach(function (z) { a = pol(238, 184, 150, z); g += C(a[0], a[1], 13, '#5d0a0e') + C(a[0] - 1, a[1] - 1, 10, '#cfd8df') + C(a[0] - 1, a[1] - 1, 4.5, '#6d7c8a'); });
  /* deux plaquettes vues de chant */
  function pl(x, y, ep) { return ombre(x + 10, y + 138, 46, 7, .3) + R(x, y, 15, 134, lg('#a9b5c0', '#6d7c8a', 'h'), 4) + R(x + 15, y + 12, ep, 110, lg('#8f6238', '#5f3e1f', 'h'), 3) + R(x + 15, y + 12, ep, 7, '#b98a5a', 3) + (ep > 20 ? R(x + 15 + ep * .4, y + 60, ep * .6, 7, '#3b2612') : ''); }
  return g + pl(482, 216, 46) + pl(576, 216, 9);
});
/* ── Visibilité et éclairage ── */
ic('essuie-glace', 'Pare-brise sous la pluie et balais en action', function () {
  var i, s = 7, d = '', scene, net;
  function alea() { s = (s * 7919 + 13) % 10007; return s / 10007; }
  function decor(a, b, c1, v, r, l) { return R(0, 0, 640, 330, lg(a, b)) + P('M0 176C100 130 220 140 320 172C430 130 540 136 640 170V340H0Z', c1) + R(0, 190, 640, 150, v) + P('M296 176H344L600 340H40Z', r) + P('M316 186h8l5 24h-18Z M308 222h24l8 38h-40Z M296 274h48l12 56h-72Z', l); }
  scene = decor('#8d9dab', '#b9c4cd', '#8c9f92', '#7f9884', '#6c757e', '#aab3ba');
  net = decor('#7fa9c6', '#d3e3ec', '#86b083', '#5f9a52', '#474f58', '#f4f7f9') + autoArriere(394, 262, .42, '#c23a35') + arbre(150, 200, .8) + arbre(520, 206, 1);
  var g = scene + C(394, 230, 40, '#a55a58', op(.35)) + E(150, 160, 34, 40, '#6d8b70', op(.5)) + E(520, 150, 40, 46, '#6d8b70', op(.5));
  for (i = 0; i < 120; i++) { var x = alea() * 640, y = alea() * 320, r = 3 + alea() * 6; g += E(x, y, r, r * 1.3, '#e9f2f7', op(.55)) + E(x + r * .25, y + r * .35, r * .55, r * .7, '#6d8495', op(.45)); }
  var z1 = arc(150, 356, 266, -152, -36) + 'L' + arc(150, 356, 70, -36, -152).slice(1) + 'Z', z2 = arc(400, 356, 268, -146, -36) + 'L' + arc(400, 356, 70, -36, -146).slice(1) + 'Z';
  g += clip(P(z1, '#000') + P(z2, '#000'), net);
  function balai(cx, a) { var p = pol(cx, 356, 74, a), q = pol(cx, 356, 170, a), t = pol(cx, 356, 266, a); return S(poly([cx, 356, q[0], q[1]]), '#14181d', 11) + S(poly([p[0], p[1], t[0], t[1]]), '#14181d', 8) + S(poly([p[0] + 2, p[1] + 2, t[0] + 2, t[1] + 2]), '#5c6975', 2.5) + C(cx, 356, 13, '#2a323a'); }
  g += balai(150, -36) + balai(400, -36);
  for (i = 0; i < 26; i++) { x = alea() * 640; y = alea() * 260; g += S('M' + f(x) + ' ' + f(y) + 'l-7 22', '#eaf3f8', 2, op(.45)); }
  g += P('M0 338C180 312 460 312 640 338V400H0Z', lg('#39434d', '#171c22')) + S('M0 338C180 312 460 312 640 338', '#0f1317', 8) + P('M0 0H640V10H0Z M0 0H26L12 340H0Z M640 0H614L628 340H640Z', '#232a32');
  return g;
});
ic('phares', 'Voiture de face, feux allumés à la tombée du jour', function () {
  var g = R(0, 0, 640, 400, lg('#1d2f5c', '#e08a5a')) + C(110, 60, 2, BLANC) + C(190, 30, 2.5, BLANC) + C(540, 50, 2, BLANC) + C(460, 24, 2.5, BLANC) + C(586, 104, 2, BLANC) + P('M0 230C120 170 260 190 340 220C450 170 560 180 640 214V400H0Z', '#2a3a55') + P('M0 246C140 222 260 238 360 248C470 226 560 234 640 246V400H0Z', '#1f2d42');
  g += P('M250 244H390L700 400H-60Z', lg('#3a4250', '#232a34')) + P('M312 252h16l5 20h-26Z M302 286h36l8 32h-52Z', '#aab3bd');
  g += P('M206 262L-60 330V420H250Z M434 262L700 330V420H390Z', lo('#fff1b8', .6, .05)) + P('M196 262L90 400H300L222 262Z M444 262L550 400H340L418 262Z', lo('#fff6d0', .65, .05));
  g += autoFace(320, 352, 1.62, '#c23a35', { feux: 1 });
  [[179, 240], [461, 240]].forEach(function (q) { g += C(q[0], q[1], 58, rg('#fffbe0', '#ffe28a', .95, 0)) + C(q[0], q[1], 17, '#fffef4'); });
  g += C(203, 247, 26, rg('#fffbe0', '#ffe28a', .8, 0)) + C(437, 247, 26, rg('#fffbe0', '#ffe28a', .8, 0));
  return g;
});
ic('balai-feux-arriere', 'Arrière d’une voiture : feux et lunette', function () {
  var g = R(0, 0, 640, 400, lg('#7c93a6', '#c3d1da')) + ville(206, '#8fa6b6', '#7c95a7') + R(0, 202, 640, 30, '#8d979f') + chaussee(226, 180, 0) + P('M0 330H640V400H0Z', '#2a3038', op(.4));
  g += autoArriere(320, 372, 1.95, '#e6eaed', { stop: 1 });
  g += E(150, 382, 70, 8, '#ff4a3c', op(.25)) + E(490, 382, 70, 8, '#ff4a3c', op(.25));
  return g;
});
/* ── Poste de conduite, rétroviseurs ── */
function volant(x, y, r) {
  return G(tr(x, y, r / 100), C(0, 0, 100, 'none', 'stroke="#12161b" stroke-width="24"') + SB(arc(0, 0, 104, 190, 350), '#4b5763', 5, 'stroke-linecap="round"') + P('M-94 -14C-60 -22 -50 -34 -30 -36H30C50 -34 60 -22 94 -14L90 18C62 14 48 28 36 40L18 94H-18L-36 40C-48 28 -62 14 -90 18Z', '#1b2128') + P('M-30 -36H30C46 -34 48 -10 42 14C38 32 24 42 0 42C-24 42 -38 32 -42 14C-48 -10 -46 -34 -30 -36Z', lg('#39444f', '#232a32')) + C(0, 2, 14, '#59656f') + C(0, 2, 10, '#39444f') + R(-80, -10, 28, 15, '#4b5763', 5) + R(52, -10, 28, 15, '#4b5763', 5) + C(-73, -2.5, 3, '#cfd8df') + C(-60, -2.5, 3, '#cfd8df') + C(60, -2.5, 3, '#cfd8df') + C(73, -2.5, 3, '#cfd8df'));
}
function cadran(x, y, r, a, n) {
  var o = C(x, y, r, '#0c1014') + C(x, y, r, 'none', 'stroke="#4b5763" stroke-width="3"'), i, p, q;
  for (i = 0; i <= n; i++) { p = pol(x, y, r - 5, 140 + i * 260 / n); q = pol(x, y, r - (i % 2 ? 9 : 13), 140 + i * 260 / n); o += S(poly([p[0], p[1], q[0], q[1]]), '#e6ecf0', 2); }
  p = pol(x, y, r - 10, a); return o + S(poly([x, y, p[0], p[1]]), '#ff5a3c', 3.5) + C(x, y, 5, '#cfd8df');
}
ic('poste-conduite', 'Poste de conduite d’une voiture', function () {
  var g = ciel('#8fcbef', '#eaf6fb') + collines(92) + P('M286 84H354L560 150H80Z', '#59616b') + P('M316 88h8l3 14h-14Z M308 110h24l6 24h-36Z', '#f1f4f6') + P('M0 0H640V12H0Z M0 0H30L0 120Z M640 0H610L640 120Z', '#38434e');
  g += R(268, 8, 104, 30, '#1b2128', 9) + R(274, 13, 92, 20, lg('#a9d6ee', '#6f9ab8'), 6);
  g += P('M0 118C120 92 520 92 640 118V262H0Z', lg('#4b5763', '#2c353e')) + S('M0 118C120 92 520 92 640 118', '#76848f', 4) + R(0, 252, 640, 148, '#171c21') + P('M0 252H640V266H0Z', '#0f1317');
  /* combiné */
  g += P('M112 176C112 118 316 118 316 176V206H112Z', '#1b2128') + cadran(170, 170, 35, 230, 10) + cadran(258, 170, 35, 200, 8) + R(202, 158, 24, 30, '#0c1014', 3) + S('M207 178V170M213 178V166M219 178V168', '#38d565', 3);
  /* écran, aérateurs, commandes */
  g += R(372, 118, 142, 82, '#0f1317', 9) + R(379, 125, 128, 68, lg('#1f5f9a', '#123a63'), 5) + P('M379 193L430 150L452 172L507 132V193Z', '#4a9bd8', op(.5)) + S('M392 184L434 158L456 176L500 140', '#ffffff', 5) + C(434, 158, 7, ROUGE);
  g += R(372, 210, 66, 26, '#171c21', 5) + R(448, 210, 66, 26, '#171c21', 5) + S('M378 218H432M378 227H432M454 218H508M454 227H508', '#5c6975', 3) + R(530, 140, 96, 60, '#2a323a', 8) + R(530, 140, 96, 8, '#5c6975', 4) + R(16, 150, 60, 30, '#171c21', 5) + S('M22 159H70M22 170H70', '#5c6975', 3);
  /* pédales : embrayage, frein, accélérateur */
  g += P('M60 266H350L380 400H30Z', '#20262d') + S('M128 262V304M212 262V300M296 262V308', '#7d8b98', 9);
  g += P('M98 300H158L154 352H102Z', '#cfd8df') + P('M98 300H158L157 312H99Z', '#eef2f5') + S('M108 322H148M108 332H147M109 342H147', '#59656f', 4) + P('M178 298H246L242 350H182Z', '#cfd8df') + P('M178 298H246L245 310H179Z', '#eef2f5') + S('M188 320H236M188 330H235M189 340H235', '#59656f', 4) + P('M278 296H316L324 380H286Z', '#cfd8df') + P('M278 296H316L317 308H279Z', '#eef2f5') + S('M288 322H312M289 336H313M290 350H315M291 364H316', '#59656f', 4);
  /* console et levier */
  g += P('M398 252H520L548 400H388Z', lg('#4b5763', '#2c353e')) + P('M500 252H520L548 400H520Z', '#1f262d') + P('M422 344C432 318 494 318 504 344L512 384H414Z', '#171c21') + S('M462 346L456 292', '#aeb9c3', 11) + P('M436 288C434 264 448 254 460 254C474 254 484 266 480 288C476 300 440 300 436 288Z', '#1b2128') + S('M448 268V282M458 268V282M468 268V282M448 275H468', '#e6ecf0', 2.5) + G('translate(560 300) rotate(-14)', R(0, 0, 60, 20, '#1b2128', 10) + R(48, 3, 16, 14, '#aeb9c3', 5));
  g += S('M124 190L70 176M306 190L352 178', '#14191e', 10) + volant(214, 206, 96);
  return g;
});
ic('retroviseurs', 'Rétroviseur intérieur et rétroviseurs extérieurs', function () {
  var g = ciel('#8fcbef', '#eaf6fb') + nuage(150, 60, .8) + collines(190) + P('M288 178H352L620 330H20Z', '#59616b') + P('M316 186h8l5 24h-18Z M306 224h28l10 44h-48Z', '#f1f4f6') + P('M0 0H640V14H0Z', '#38434e');
  g += P('M0 0H64L20 210H0Z M640 0H576L620 210H640Z', '#4b5763') + P('M52 0H64L20 210H8Z M588 0H576L620 210H632Z', '#6b7984');
  g += P('M0 300C160 268 480 268 640 300V400H0Z', lg('#4b5763', '#232a32')) + S('M0 300C160 268 480 268 640 300', '#76848f', 5) + volant(320, 420, 118);
  /* intérieur */
  g += S('M320 0V40', '#2a323a', 14) + G('translate(194 26)', R(4, 7, 252, 92, NUIT, 28, op(.28)) + R(0, 0, 252, 92, '#1b2128', 28) + clip(R(9, 9, 234, 74, '#000', 21), G('translate(9 9)', vueArriere(234, 74, autoFace(150, 66, .26, '#c23a35') + autoFace(98, 44, .1, '#e6eaed'))) + P('M60 0L20 92H60L100 0Z', BLANC, op(.18))));
  /* extérieurs */
  function ext(x, fl, v) {
    return G('translate(' + x + ' 206)', G(fl ? 'translate(184 0) scale(-1 1)' : '', P('M150 90L190 112L190 140L140 124Z', '#2a323a') + P('M22 6C60 -8 130 -4 160 8C176 18 176 92 162 112C136 132 50 134 22 118C4 104 4 22 22 6Z', NUIT, 'transform="translate(4 6)" ' + op(.3)) + P('M22 6C60 -8 130 -4 160 8C176 18 176 92 162 112C136 132 50 134 22 118C4 104 4 22 22 6Z', '#2f7fc4') + P('M10 80C60 100 130 100 171 80C170 96 168 106 162 112C136 132 50 134 22 118C14 110 11 96 10 80Z', fonce('#2f7fc4', .25))) +
      G(fl ? 'translate(16 0)' : '', clip(P('M26 16C60 5 124 6 152 16C164 26 164 84 152 100C126 114 56 116 26 104C14 92 14 28 26 16Z', '#000'), G('translate(12 6)', vueArriere(150, 112, v)) + P('M50 0L10 120H44L84 0Z', BLANC, op(.2))) + S('M26 16C60 5 124 6 152 16C164 26 164 84 152 100C126 114 56 116 26 104C14 92 14 28 26 16Z', '#12161b', 5)));
  }
  g += ext(-2, 0, autoFace(52, 98, .36, '#e9a51f')) + ext(458, 1, G('translate(92 104) scale(.42)', deuxFace()));
  return g;
});
/* motard vu de face */
function deuxFace() {
  return ombre(0, 0, 40, 6, .3) + R(-9, -50, 18, 50, '#14181d', 8) + mb([-22, -74, -26, -40], 17, '#2b3440') + mb([22, -74, 26, -40], 17, '#2b3440') + P('M-22 -96C-20 -118 20 -118 22 -96L14 -50H-14Z', '#2f7fc4') + C(0, -88, 11, '#fff3c0') + S('M-44 -116H44', '#1d232b', 7) + P('M-28 -140C-28 -160 28 -160 28 -140L22 -100H-22Z', '#2b3440') + mb([-26, -146, -46, -128, -40, -114], 14, '#2b3440') + mb([26, -146, 46, -128, 40, -114], 14, '#2b3440') + C(0, -174, 22, BLANC) + P('M4 -196A22 22 0 0 1 4 -152C14 -164 14 -184 4 -196Z', '#c4ced6') + P('M-17 -182H17C20 -168 12 -162 0 -162C-12 -162 -20 -168 -17 -182Z', '#1d232b');
}
/* ── Angles morts, portière ── */
function secteur(cx, cy, r, a, b, c, o) { return P('M' + f(cx) + ' ' + f(cy) + 'L' + arc(cx, cy, r, a, b).slice(1) + 'Z', c, op(o)); }
ic('angle-mort', 'Zones autour d’une voiture vue de dessus', function () {
  var g = R(0, 0, 640, 400, '#6fae5b') + R(0, 22, 640, 356, lg('#545d67', '#454d56')) + R(0, 28, 640, 5, BLANC) + R(0, 367, 640, 5, BLANC), i;
  for (i = -10; i < 640; i += 84) g += R(i, 138, 46, 5, '#e6ecf0') + R(i, 257, 46, 5, '#e6ecf0');
  g += R(0, 0, 640, 22, lo('#4d8f43', .6, 0));
  var ex = 352, ey = 186;
  g += clip(R(0, 0, 640, 400, '#000'), secteur(ex, ey, 420, -74, 74, '#6cc4ff', .4) +
    P('M268 176L-20 120V280L268 224Z', '#6cc4ff', op(.42)) +
    P('M386 150L-20 40V130Z', '#6cc4ff', op(.42)) + P('M386 250L-20 360V270Z', '#6cc4ff', op(.42)) +
    P('M388 146L354 30H70V62Z', '#ff3b30', op(.55)) + P('M388 254L354 370H70V338Z', '#ff3b30', op(.55)));
  g += SB('M388 146L354 30H70V62Z M388 254L354 370H70V338Z', '#ff8a80', 2.5, 'stroke-dasharray="8 6"');
  g += deuxRouesHaut(236, 74, 1.05, ROUGE, 90, { haut: '#2b3440' }) + autoHaut(214, 322, .84, '#e6eaed', 90) + autoHaut(330, 200, 1.06, '#2f7fc4', 90);
  return g;
});
ic('portiere', 'Ouverture d’une portière côté circulation', function () {
  var g = R(0, 0, 640, 400, lg('#59626c', '#474f58')), i;
  g += R(0, 326, 640, 74, '#c9ced2') + R(0, 318, 640, 12, '#eef1f3') + R(0, 328, 640, 3, '#8f99a2'); for (i = 0; i < 9; i++) g += S('M' + (i * 80 + 20) + ' 330V400', '#b2bac1', 2.5); g += S('M0 364H640', '#b2bac1', 2.5);
  for (i = -20; i < 640; i += 100) g += R(i, 26, 58, 6, '#eef2f4');
  g += S('M96 214V314H604V214', BLANC, 5, op(.75));
  /* zone de débattement */
  g += secteur(414, 219, 118, -180, -104, '#ff3b30', .35) + SB(arc(414, 219, 118, -180, -104), '#ffd0cc', 3, 'stroke-dasharray="7 7"');
  g += autoHaut(362, 266, 1.42, '#2f7fc4', 90);
  /* portière ouverte et main */
  g += G('translate(414 214) rotate(28)', P('M0 -5L-112 -7Q-120 -4 -116 6L0 8Z', NUIT, 'transform="translate(4 7)" ' + op(.3)) + P('M0 -6L-112 -9Q-122 -4 -116 6L0 7Z', '#2f7fc4') + P('M0 1L-117 -1Q-119 3 -116 6L0 7Z', fonce('#2f7fc4', .35)) + R(-86, -4, 60, 4, '#a9cbe0', 2));
  g += R(330, 214, 104, 62, '#5f88a4', 12) + R(334, 218, 96, 54, '#1d242b', 10) + R(340, 224, 30, 44, '#3f4c5b', 9) + S('M408 226V262', '#76848f', 5) + E(380, 246, 15, 25, '#e06a3a') + E(377, 254, 12, 17, fonce('#e06a3a', .2));
  g += mb([376, 230, 352, 206, 338, 188], 17, '#e06a3a') + main_(333, 180, PEAU[1], 11) + mb([382, 264, 396, 264, 406, 256], 13, '#e06a3a') + C(384, 246, 17, '#3b281f') + P('M389 230A17 17 0 0 1 386 263C395 255 396 240 389 230Z', '#1d120d') + P('M396 240L404 246L396 252Z', '#2b1c15');
  /* cycliste */
  g += deuxRouesHaut(120, 128, 1.35, JAUNE, 90, { velo: 1, haut: ORANGE, casque: BLANC });
  g += S('M214 128C300 128 320 92 390 84C450 80 500 80 552 80', BLANC, 6, 'stroke-dasharray="16 13"') + P('M548 62L586 80L548 98Z', BLANC);
  return g;
});
/* ── Chargement ── */
function valise(x, y, w, h, c) { return R(x + w / 2 - w * .16, y - 9, w * .32, 14, 'none', 4, 'stroke="#2a323a" stroke-width="5"') + R(x, y, w, h, c, 7) + P('M' + (x + w * .72) + ' ' + y + 'H' + (x + w - 7) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 7) + 'V' + (y + h - 7) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - 7) + ' ' + (y + h) + 'H' + (x + w * .72) + 'Z', fonce(c, .2)) + S('M' + (x + w * .18) + ' ' + (y + 7) + 'V' + (y + h - 7) + 'M' + (x + w * .82) + ' ' + (y + 7) + 'V' + (y + h - 7), fonce(c, .38), 3) + S('M' + (x + 8) + ' ' + (y + 5) + 'H' + (x + w * .6), clair(c, .35), 2.5); }
ic('chargement', 'Coffre ouvert rempli de bagages', function () {
  var g = ciel('#9fd2f0', '#eef8fc') + nuage(90, 70, .8) + nuage(560, 60, .7) + collines(250) + arbre(60, 268, 1.2) + arbre(590, 268, 1.1) + R(0, 264, 640, 136, lg('#8c949c', '#6c757e')) + R(0, 264, 640, 5, '#d5dbe0');
  var c = '#2f86c9';
  var o = P('M-70 -100L-62 -138C-58 -150 -50 -156 -40 -157C-14 -160 14 -160 40 -157C50 -156 58 -150 62 -138L70 -100L72 -48H-72Z', '#151a1f') + P('M-58 -120L-52 -146C-30 -152 30 -152 52 -146L58 -120Z', '#38434e') + R(-46, -149, 26, 16, '#59656f', 5) + R(20, -149, 26, 16, '#59656f', 5) + R(-66, -120, 132, 5, '#4b5763');
  o += valise(-64, -92, 66, 43, '#c8323c') + valise(6, -90, 58, 41, '#e9a51f') + valise(-58, -118, 46, 24, '#3f8f6b') + P('M-6 -92C-10 -108 0 -116 22 -116C46 -116 58 -108 56 -92Z', '#7a4d9e') + P('M34 -115C50 -114 58 -106 56 -92H34C40 -100 40 -108 34 -115Z', fonce('#7a4d9e', .25)) + S('M10 -114C14 -124 36 -124 40 -114', '#4c2c66', 4);
  o += P('M-74 -50H74L72 -40H-72Z', '#59656f') + P('M-74 -50H74V-46H-74Z', '#8f9ca8');
  /* hayon relevé */
  o += S('M-58 -150L-66 -186M58 -150L66 -186', '#8f9ca8', 4) + P('M-62 -162C-30 -168 30 -168 62 -162L82 -222C84 -234 76 -238 64 -240C24 -245 -24 -245 -64 -240C-76 -238 -84 -234 -82 -222Z', fonce(c, .3)) + P('M-56 -170C-26 -175 26 -175 56 -170L66 -202C26 -207 -26 -207 -66 -202Z', lg('#bfe0f0', '#86aec8')) + P('M-82 -222C-84 -234 -76 -238 -64 -240C-24 -245 24 -245 64 -240C76 -238 84 -234 82 -222L79 -214C30 -222 -30 -222 -79 -214Z', c) + S('M-30 -172L-36 -203', BLANC, 6, op(.4));
  g += autoArriere(320, 380, 1.52, c, { ouvert: o });
  return g;
});
ic('coffre-toit', 'Voiture avec coffre de toit', function () {
  var g = ciel('#7fbfe8', '#e8f5fb') + montagnes(220) + collines(228) + sapin(48, 244, 1) + sapin(600, 246, 1.1) + sapin(560, 240, .7) + glissiere(230, 0, 640) + chaussee(262, 138);
  var d = R(-72, -139, 8, 14, '#2a323a', 2) + R(4, -139, 8, 14, '#2a323a', 2) + S('M-90 -140H34', '#59656f', 5) + P('M-112 -144C-116 -160 -104 -174 -84 -176C-40 -180 10 -178 34 -168C50 -160 58 -150 60 -142Z', '#2f3943') + P('M-112 -144C-114 -154 -110 -162 -104 -168C-40 -164 20 -162 52 -152C56 -148 59 -145 60 -142Z', '#1b2128') + S('M-100 -168C-60 -176 0 -174 30 -165', '#76848f', 3) + S('M-112 -150H56', '#59656f', 2) + R(-34, -154, 14, 8, '#aeb9c3', 2);
  g += auto(318, 346, 1.62, '#e9edf0', { dessus: d, occ: [[14, PEAU[0], '#c8323c', '#4a3020'], [-52, PEAU[1], '#2f8f7a', '#241a16']] });
  return g;
});

ic('remorque', 'Voiture attelée à une remorque', function () {
  var i, g = ciel('#8fcbef', '#eaf6fb') + nuage(560, 60, .8) + collines(214) + arbre(596, 232, .9) + arbre(30, 232, .8) + glissiere(214, 0, 640) + chaussee(248, 152);
  /* remorque */
  g += ombre(142, 344, 130, 9, .3) + S('M232 296H300', '#59656f', 10) + S('M232 293H300', '#9aa8b4', 3) + S('M252 300V326', '#7d8b98', 6) + C(252, 332, 9, '#1b2026');
  g += P('M36 206Q36 190 52 190H222Q238 190 238 206V262H36Z', lg('#5b7f9c', '#3f6381')) + P('M200 190H222Q238 190 238 206V262H200Z', fonce('#4d718e', .22)) + S('M86 194V260M136 194V260M186 194V260', fonce('#4d718e', .3), 3) + P('M44 196H190V202H40Z', BLANC, op(.3));
  g += R(32, 258, 210, 40, lg('#dfe6eb', '#a9b6c1'), 4) + R(32, 258, 210, 5, '#f7f9fa') + S('M86 266V294M136 266V294M186 266V294', '#8d9ba8', 3) + R(32, 270, 12, 16, '#c8161c', 2) + R(228, 270, 10, 12, '#ffa62b', 2);
  g += P('M98 300C98 254 178 254 178 300Z', '#1b2026') + roue(138, 312, 30, { n: 6 });
  g += auto(448, 342, 1.04, '#c8323c', { occ: [[14, PEAU[1], '#e9edf0', '#231916']] });
  /* médaillon : tête d'attelage sur boule */
  g += S('M290 288L300 196', JAUNE, 4, 'stroke-dasharray="2 9"') + C(293, 298, 15, 'none', 'stroke="#f6c500" stroke-width="4.5"');
  g += C(313, 107, 94, NUIT, op(.25)) + C(308, 101, 94, BLANC);
  g += clip(C(308, 101, 86, '#000'), R(210, 0, 200, 200, lg('#dcebf3', '#a9c3d3')) + P('M386 40H420V160H370C380 130 384 80 386 40Z', '#c8323c') + R(360, 118, 60, 16, '#2a323a', 4) +
    P('M330 134H384V116H344C332 116 330 124 330 134Z', '#59656f') + R(318, 104, 24, 30, '#7d8b98', 5) + C(330, 92, 20, lg('#f4f7f9', '#8594a2', 'd')) +
    P('M200 82H290C296 66 312 60 330 60C350 60 358 74 358 94H346C344 84 340 78 330 78C318 78 314 86 314 98H296L286 108H200Z', '#39444f') + P('M200 82H290C296 66 312 60 330 60C340 60 346 63 350 68C330 66 312 74 304 90H200Z', '#6d7c8a') + S('M276 72L240 48H214', '#c8323c', 11) +
    S('M214 122C246 160 300 164 352 128', '#e8a01e', 5) + C(354, 127, 6, 'none', 'stroke="#e8a01e" stroke-width="4"') + S('M214 134C260 186 330 178 374 146', '#1b2026', 8) + R(364, 134, 22, 20, '#1b2026', 4));
  return g;
});
/* ── Le conducteur ── */
ic('alcool', 'Verres de boissons alcoolisées', function () {
  var i, g = R(0, 0, 640, 400, lg('#3a2a3f', '#6b3f3a')) + C(130, 60, 120, rg('#ffd58a', '#ffb060', .4, 0)) + C(500, 60, 130, rg('#ffd58a', '#ffb060', .4, 0));
  g += R(0, 92, 640, 10, '#2a1c22') + R(0, 102, 640, 4, '#8a5a4a');
  [[20, 46, '#5d8a5a'], [58, 60, '#a5563f'], [98, 40, '#5a7a9a'], [250, 56, '#a5563f'], [290, 44, '#c99a45'], [330, 60, '#5d8a5a'], [560, 58, '#5a7a9a'], [600, 44, '#c99a45']].forEach(function (q) { g += R(q[0], 92 - q[1], 24, q[1], q[2], 5, op(.55)) + R(q[0] + 8, 92 - q[1] - 18, 8, 20, q[2], 2, op(.55)); });
  g += R(0, 312, 640, 88, lg('#a86b42', '#6f4227')) + R(0, 312, 640, 6, '#d09a6b') + S('M0 346H640M0 376H640', '#8a5534', 2);
  function om(x, l) { return E(x + 8, 336, l, 8, '#2a120a', op(.35)); }
  var V = '#f2f8fb';
  /* bière */
  g += om(110, 56) + P('M68 112H152L142 334Q142 340 134 340H86Q78 340 78 334Z', V, op(.35)) + P('M71 150H149L140 326H80Z', lg('#f7c63c', '#dc8f14')) + P('M124 150H149L140 326H118Z', '#c97c0d', op(.55)) + P('M66 128C64 108 86 102 96 110C104 98 126 100 130 110C146 104 158 114 153 130C154 142 150 154 146 156C140 166 130 156 124 158C114 168 104 156 98 158C88 166 76 160 72 152C66 146 66 136 66 128Z', '#fff9ec') + P('M130 110C146 104 158 114 153 130C154 142 150 154 146 156C142 162 136 160 130 158C142 146 144 126 130 110Z', '#e8dcc2');
  for (i = 0; i < 9; i++) g += C(88 + (i * 17) % 44, 300 - i * 14, 2.5, '#fff1c0', op(.8));
  g += S('M82 172L88 310', BLANC, 5, op(.55));
  /* vin */
  g += om(262, 44) + E(258, 334, 40, 7, '#dfeaf0') + E(258, 332, 40, 6, V) + R(254, 246, 8, 86, '#dfeaf0') + P('M218 148H298C306 206 290 246 258 250C226 246 210 206 218 148Z', V, op(.4)) + P('M214 194H302C300 224 284 246 258 248C232 246 216 224 214 194Z', '#8c1730') + P('M278 194H302C300 224 284 246 258 248C274 236 282 214 278 194Z', '#5e0d20') + E(258, 194, 44, 6, '#b23350') + S('M226 160C222 184 224 204 230 218', BLANC, 5, op(.6)) + SB('M218 148H298', BLANC, 3, op(.7));
  /* champagne */
  g += om(398, 38) + E(394, 334, 34, 6.5, '#dfeaf0') + E(394, 332, 34, 5.5, V) + R(390.5, 254, 7, 78, '#dfeaf0') + P('M368 110H420C424 180 416 242 394 258C372 242 364 180 368 110Z', V, op(.4)) + P('M367 146H421C422 196 414 242 394 256C374 242 366 196 367 146Z', lg('#fbe58f', '#eec04a')) + P('M405 146H421C422 196 414 242 394 256C404 230 408 186 405 146Z', '#d9a52c', op(.7)) + E(394, 146, 27, 4, '#fff6cf');
  for (i = 0; i < 9; i++) g += C(388 + (i % 3) * 5, 238 - i * 10, 2.2, BLANC, op(.9));
  g += S('M375 122L377 196', BLANC, 4, op(.6));
  /* spiritueux */
  g += om(530, 60) + P('M480 214H580L570 330Q569 340 560 340H500Q491 340 490 330Z', V, op(.42)) + P('M487 282H573L568 328Q567 332 560 332H500Q493 332 492 328Z', lg('#e0913a', '#a85714')) + P('M546 282H573L568 328Q567 332 560 332H540Z', '#7e3d0b', op(.6)) + G('translate(512 276) rotate(-14)', R(-16, -16, 32, 32, '#f7fcff', 6, op(.8)) + P('M6 -16H10Q16 -16 16 -10V10Q16 16 10 16H6Z', '#bcd3df', op(.8))) + G('translate(548 280) rotate(18)', R(-14, -14, 28, 28, '#f7fcff', 6, op(.7))) + S('M491 226L497 306', BLANC, 5, op(.6)) + SB('M480 214H580', BLANC, 3, op(.75));
  return g;
});
ic('ethylotest', 'Souffle dans un éthylotest', function () {
  var p = PEAU[3], g = R(0, 0, 640, 400, lg('#1d3658', '#3f6590')) + ville(330, '#2a4a70', '#223f61') + C(520, 80, 200, rg('#8fb8dd', '#8fb8dd', .3, 0)) + R(0, 326, 640, 80, '#1b2c42');
  g += C(600, 70, 26, '#f3edd2') + C(590, 62, 24, '#36597f');
  /* personne */
  g += P('M-20 420C-20 330 40 286 120 280C200 286 236 330 240 420Z', '#2f8f7a') + P('M150 284C206 296 236 336 240 420H160C176 370 176 320 150 284Z', fonce('#2f8f7a', .2)) + cou([112, 296, 122, 230], 62, p) + tete(136, 150, 2.9, { v: 'profil', p: p, h: '#4a2c1c', st: 'court' });
  /* bras et main */
  var fond = g; g = mb([220, 470, 348, 430, 390, 348], 58, '#2f8f7a');
  /* appareil */
  g += G('translate(330 196) rotate(-10)', S('M-120 2H-20', '#9fb0bd', 21) + S('M-118 -1H-20', '#eef4f7', 13) + R(-24, -46, 128, 196, NUIT, 24, op(.3)) + R(-32, -54, 128, 196, lg('#eef2f5', '#b9c5cf'), 24) + P('M66 -54H72Q96 -54 96 -30V118Q96 142 72 142H66C84 90 84 0 66 -54Z', '#93a2af') + R(-20, -40, 104, 62, '#141a20', 8) + R(-14, -34, 92, 50, lg('#c9f0c9', '#93cf9a'), 5) + T(32, 5, '0,00', 38, '#123a1c') +
    C(32, 62, 22, '#8d9ba8') + C(32, 60, 20, lg('#3f8fd8', '#0b4ea2')) + S('M27 53a10 10 0 1 0 10 0M32 49V59', BLANC, 3) + C(-4, 40, 5, '#38d565') + C(14, 40, 5, '#7a8794') + C(50, 40, 5, '#7a8794'));
  g += S('M404 268C420 262 436 262 448 268', p, 1) + S('M330 330C340 306 352 296 364 290', p, 34) + S('M440 214L404 224M446 244L408 254M448 274L412 284M442 302L410 310', p, 24) + S('M424 232L446 226M426 262L450 256M428 291L448 286', fonce(p, .3), 2.5) + P('M356 300C380 330 420 330 450 306L446 330C430 366 390 380 352 360Z', p) + P('M380 344C420 344 440 320 450 306L446 330C430 366 390 380 352 360Z', fonce(p, .16)) + S('M322 268L340 300', p, 27);
  return fond + G('translate(-18 -29)', g);
});
ic('medicaments', 'Boîtes de médicaments avec pictogrammes', function () {
  var g = R(0, 0, 640, 400, lg('#d3e7ea', '#a3c6cd')) + R(0, 40, 640, 12, '#8fb5bd') + R(0, 52, 640, 6, '#7aa2ab'), i;
  g += R(20, 6, 40, 34, '#f7f9fa', 4) + R(20, 14, 40, 12, '#4a9bd8') + R(70, 0, 26, 40, '#d98b3a', 5) + R(68, -4, 30, 12, BLANC, 3) + R(560, 4, 56, 36, '#f7f9fa', 4) + R(560, 14, 56, 10, '#3f8f6b') + R(520, 0, 28, 40, '#6fb0a0', 5);
  g += R(0, 330, 640, 70, lg('#8aa9b0', '#668790')) + R(0, 330, 640, 4, '#c3dbe0');
  [['#f6c500', '1', '#4a86c0'], ['#f07f1a', '2', '#3f8f6b'], ['#d7191f', '3', '#7a4d9e']].forEach(function (q, k) {
    var x = 112 + k * 208;
    var b = ombre(8, 178, 100, 9, .25) + P('M86 -108L104 -122V160L86 176Z', '#b7c4cc') + P('M-88 -108L-70 -122H104L86 -108Z', '#f1f5f7') + R(-88, -108, 174, 284, lg('#ffffff', '#e6ecf0')) + R(-88, -108, 174, 34, q[2]) + R(-88, -108, 12, 284, q[2]) + R(-62, -98, 80, 13, BLANC, 4) + R(-62, -62, 118, 8, '#a9b8c3', 4) + R(-62, -46, 84, 8, '#c5d0d8', 4);
    /* pictogramme */
    b += P('M4 -30L80 104Q84 114 72 114H-64Q-76 114 -72 104Z', NOIR) + P('M4 -13L66 98Q69 105 62 105H-54Q-61 105 -58 98Z', q[0]);
    b += P('M-34 82V62C-34 57 -30 55 -26 54L-16 38C-14 35 -11 34 -8 34H16C20 34 23 35 25 38L35 54C40 55 43 57 43 62V82H33V90H22V82H-13V90H-24V82Z', NOIR) + P('M-10 40H18L26 54H-18Z', q[0]) + C(-22, 68, 5, q[0]) + C(31, 68, 5, q[0]);
    b += R(-70, 124, 138, 40, '#eef2f5', 5) + T(4, 154, q[1], 32, NOIR) + R(-58, 141, 34, 7, '#a9b8c3', 3) + R(32, 141, 26, 7, '#a9b8c3', 3);
    g += G('translate(' + x + ' 152)', b);
  });
  g += G('translate(36 372) rotate(-24)', R(-24, -11, 48, 22, BLANC, 11) + P('M0 -11H13A11 11 0 0 1 13 11H0Z', ROUGE)) + G('translate(610 370) rotate(30)', R(-22, -10, 44, 20, BLANC, 10) + P('M0 -10H12A10 10 0 0 1 12 10H0Z', BLEU));
  return g;
});
ic('fatigue', 'Conducteur qui bâille au volant la nuit', function () {
  var p = PEAU[0], c = '#5a6b9a', i;
  var g = R(0, 0, 640, 400, lg('#0d1b3a', '#2a3f6b'));
  [[60, 60], [110, 110], [170, 40], [60, 150], [470, 60], [520, 130], [600, 50], [580, 160], [420, 30], [220, 90]].forEach(function (q, k) { g += C(q[0], q[1], k % 3 ? 2 : 3, '#eaf0ff', op(.9)); });
  g += C(548, 92, 40, '#f5eccb') + C(530, 80, 37, '#17284d') + P('M0 220C120 180 230 190 320 214C430 180 550 190 640 214V400H0Z', '#14233f');
  g += P('M0 0H640V16H0Z M0 0H58L14 230H0Z M640 0H582L626 230H640Z', '#1b242e') + P('M46 0H58L14 230H4Z M594 0H582L626 230H636Z', '#3a4754');
  g += siegeFace('#2c3744', 300, 350, 1.32);
  g += P('M150 420C150 300 170 226 230 212C260 204 340 204 370 212C430 226 450 300 450 420Z', c) + P('M350 208C420 220 450 300 450 420H390C400 320 390 250 350 208Z', fonce(c, .24)) + R(274, 164, 52, 56, fonce(p, .16), 14) + P('M256 206H344L300 250Z', '#eef2f5') + P('M300 250L344 206C350 214 352 222 350 232L322 256Z', '#c4ced6');
  g += tete(300, 128, 1.85, { p: p, h: '#6b4a2c', exp: 'baille', rot: 7 });
  g += R(0, 332, 640, 80, lg('#2c353e', '#141a20')) + S('M0 332C200 312 440 312 640 332', '#5c6975', 5);
  g += volant(300, 404, 128) + mb([206, 262, 150, 330, 188, 350], 44, c) + mb([394, 262, 452, 330, 412, 350], 44, c);
  g += mainPoing(196, 342, 1.12, 38, p) + mainPoing(404, 342, 1.12, -38, p, '', 1);
  /* horloge */
  g += R(462, 336, 128, 50, '#0b1016', 9) + R(462, 336, 128, 50, 'none', 9, 'stroke="#4b5763" stroke-width="3"') + T(526, 373, '03:12', 34, '#6fd0ff');
  g += T(414, 116, 'z', 34, '#cfe0ff', op(.9)) + T(446, 84, 'z', 46, '#cfe0ff', op(.75)) + T(484, 50, 'z', 58, '#cfe0ff', op(.5));
  return g;
});
ic('telephone', 'Téléphone tenu en main au volant', function () {
  var p = PEAU[1], g = ciel('#8fcbef', '#eaf6fb') + ville(172) + P('M0 168H640V300H0Z', '#8d979f') + P('M286 168H354L640 300H0Z', '#4d5660') + P('M314 178h12l5 22h-22Z M304 212h32l10 40h-52Z', '#f1f4f6') + autoArriere(368, 232, .5, '#e6eaed', { stop: 1 });
  g += P('M0 0H640V14H0Z M0 0H44L0 190Z', '#38434e');
  g += P('M0 262C160 232 480 232 640 262V400H0Z', lg('#4b5763', '#1f262d')) + S('M0 262C160 232 480 232 640 262', '#76848f', 5);
  g += P('M96 300C96 236 292 236 292 300V330H96Z', '#1b2128') + cadran(150, 296, 34, 250, 10) + cadran(238, 296, 34, 200, 8) + volant(194, 372, 142);
  g += mainPoing(66, 330, 1.35, 62, p, '#c8323c');
  /* téléphone tenu */
  g += mb([640, 440, 560, 360], 74, '#c8323c') + S('M536 338L516 300', p, 60);
  g += G('translate(478 196) rotate(9)', R(-66, -120, 144, 244, NUIT, 22, op(.3)) + R(-74, -128, 144, 244, '#12171c', 22) + R(-66, -120, 128, 228, lg('#f7fafc', '#dfe8ee'), 15) + R(-22, -116, 40, 9, '#12171c', 4.5) +
    R(-54, -92, 82, 32, '#cfd9e1', 12) + R(-46, -83, 60, 5, '#8d9ba8', 2) + R(-46, -73, 40, 5, '#8d9ba8', 2) + R(-26, -50, 78, 32, '#3f9b57', 12) + R(-18, -41, 58, 5, BLANC, 2) + R(-18, -31, 36, 5, BLANC, 2) + R(-54, -8, 66, 26, '#cfd9e1', 12) + C(-38, 5, 4, '#7d8b98') + C(-22, 5, 4, '#7d8b98') + C(-6, 5, 4, '#7d8b98') +
    R(-58, 34, 112, 66, '#c4cfd8', 8) + [0, 1, 2].map(function (r) { var o = ''; for (var k = 0; k < 8; k++) o += R(-54 + k * 13.4, 39 + r * 19, 10.5, 14, BLANC, 3); return o; }).join(''));
  g += S('M556 208L532 214M556 240L528 246M552 272L524 278', p, 23) + S('M540 227L560 222M538 259L558 254', fonce(p, .3), 2.5) + P('M530 292C560 280 574 240 566 204C590 230 596 290 566 336L524 330Z', p) + P('M560 300C578 270 580 236 566 204C590 230 596 290 566 336L524 330C540 326 552 316 560 300Z', fonce(p, .15)) + S('M516 316C480 300 456 270 462 232', p, 27) + S('M459 226C460 221 465 220 468 224', clair(p, .5), 9);
  /* notifications */
  g += C(556, 70, 32, NUIT, op(.2)) + C(553, 66, 32, ROUGE) + P('M553 48C542 48 539 57 539 66L534 76H572L567 66C567 57 564 48 553 48Z', BLANC) + C(553, 80, 5, BLANC) + S('M592 50C598 60 598 72 592 82M606 42C616 58 616 76 606 90', ROUGE, 5);
  return g;
});
ic('champ-visuel', 'Champ de vision à deux allures', function () {
  function pan(x0, demi, c, aig) {
    var i, cx = 160, y0 = 318;
    var dec = R(0, 0, 320, 400, '#7dbb66') + R(92, -10, 136, 420, '#565f69') + R(97, -10, 5, 420, BLANC) + R(218, -10, 5, 420, BLANC);
    for (i = 0; i < 9; i++) dec += R(157, 10 + i * 48, 6, 28, BLANC);
    function haut(x, y, r, k) { return C(x + 5, y + 6, r, NUIT, op(.2)) + C(x, y, r, k || '#4f9142') + C(x - r * .25, y - r * .25, r * .6, clair(k || '#4f9142', .16)); }
    dec += haut(40, 60, 24) + haut(36, 150, 20) + haut(48, 236, 24) + haut(282, 40, 22) + haut(286, 214, 24) + haut(40, 340, 22) + haut(284, 330, 24);
    /* piétons au bord (vus de dessus) */
    dec += [[72, 104], [250, 128]].map(function (q) { return E(q[0] + 3, q[1] + 4, 15, 9, NUIT, op(.25)) + E(q[0], q[1], 15, 9, '#e06a3a') + C(q[0], q[1], 8, '#3b281f'); }).join('') + autoHaut(192, 60, .46, '#c8323c', 0);
    var a = -90 - demi, b = -90 + demi, cone = 'M' + cx + ' ' + y0 + 'L' + arc(cx, y0, 330, a, b).slice(1) + 'Z';
    var o = dec + R(0, 0, 320, 400, '#0a1a33', 0, op(.62)) + clip(P(cone, '#000'), dec + P(cone, '#ffe88a', op(.2))) + S('M' + cx + ' ' + y0 + 'L' + arc(cx, y0, 330, a, a + .1).slice(1).split('A')[0] + 'M' + cx + ' ' + y0 + 'L' + arc(cx, y0, 330, b, b + .1).slice(1).split('A')[0], JAUNE, 4);
    o += autoHaut(cx, 344, .62, c, 0);
    o += C(282, 362, 30, '#0c1014') + SB(arc(282, 362, 22, 150, 390), '#4b5763', 6) + SB(arc(282, 362, 22, 150, aig), aig > 300 ? '#ff5a3c' : '#38d565', 6);
    var q2 = pol(282, 362, 19, aig); o += S(poly([282, 362, q2[0], q2[1]]), BLANC, 4) + C(282, 362, 4.5, BLANC);
    return G('translate(' + x0 + ' 0)', clip(R(0, 0, 318, 400, '#000'), o));
  }
  return R(0, 0, 640, 400, BLANC) + pan(0, 50, '#2f7fc4', 215) + pan(322, 15, '#2f7fc4', 372);
});
ic('lunettes', 'Lunettes de vue et route', function () {
  function scene() { return ciel('#8fcbef', '#eaf6fb') + collines(196) + arbre(96, 226, 1.3) + arbre(540, 226, 1.3) + arbre(430, 210, .7) + P('M296 190H344L640 400H0Z', '#4d5660') + P('M314 200h12l5 26h-22Z M304 240h32l12 50h-56Z M286 310h68l22 90H264Z', '#f1f4f6') + autoFace(236, 296, .5, '#c8323c') + R(478, 170, 8, 110, '#8d9ba8') + P('M482 96L528 176H436Z', ROUGE, 'stroke="#d7191f" stroke-width="8" stroke-linejoin="round"') + P('M482 116L510 166H454Z', BLANC) + S('M482 130V146', NOIR, 7) + C(482, 158, 4, NOIR); }
  var fl = def('flou', function (id) { return '<filter id="' + id + '" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="9"/></filter>'; });
  var g = '<g filter="' + fl + '">' + G('translate(-20 -12) scale(1.06)', scene()) + '</g>' + R(0, 0, 640, 400, BLANC, 0, op(.1));
  var vg = 'M62 138C62 116 80 108 118 106C170 102 230 104 262 112C286 118 290 132 286 164C280 220 252 256 190 258C120 260 84 240 72 196C66 172 62 156 62 138Z', vd = 'M578 138C578 116 560 108 522 106C470 102 410 104 378 112C354 118 350 132 354 164C360 220 388 256 450 258C520 260 556 240 568 196C574 172 578 156 578 138Z';
  g += clip(P(vg, '#000') + P(vd, '#000'), scene() + P('M130 90L70 280H120L190 90Z M450 90L390 280H440L510 90Z', BLANC, op(.2)));
  var m = 'M286 150C300 130 340 130 354 150';
  g += G('translate(4 8)', SB(vg + vd + m, NUIT, 17, op(.25))) + SB(vg + vd, '#1b2128', 17) + SB(m, '#1b2128', 15) + S('M62 128L10 104M578 128L630 104', '#1b2128', 16) + S('M74 126C84 114 150 110 220 114M566 126C556 114 490 110 420 114', '#6d7c8a', 4) + C(66, 128, 4, '#cfd8df') + C(574, 128, 4, '#cfd8df');
  return g;
});
ic('distance-arret', 'Voiture qui freine devant un obstacle', function () {
  var g = ciel('#8fcbef', '#eaf6fb') + soleil(90, 44, 22) + nuage(250, 42, .9) + nuage(520, 34, .7) + ville(196) + R(0, 192, 640, 34, '#c9ced2') + R(0, 222, 640, 6, '#eef1f3') + chaussee(226, 92, 0), i;
  for (i = 0; i < 640; i += 70) g += P('M' + i + ' 302h40l-4 6h-40Z', '#eef2f4');
  g += S('M322 282H452', '#1b2026', 7, op(.7) + ' stroke-dasharray="26 5"') + S('M312 290H446', '#1b2026', 7, op(.7) + ' stroke-dasharray="26 5"');
  g += G('scale(1)', auto(84, 288, .52, '#2f7fc4'), op(.4)) + G('scale(1)', auto(240, 288, .52, '#2f7fc4', { stop: 1 }), op(.6)) + auto(478, 288, .56, '#2f7fc4', { stop: 1, occ: [[14, PEAU[1], '#e06a3a', '#231916']] });
  g += personne(608, 286, .44, { v: 'profil', g: 1, haut: '#e9a51f', bas: '#3a5a86', p: PEAU[0], t: { h: '#6b4122' }, j1: [6, -112, 26, -62, 30, -8], b1: [22, -150, 48, -140] }) + C(576, 280, 9, ROUGE) + P('M568 276Q576 284 585 279', 'none', 'stroke="#fff" stroke-width="3"');
  g += R(0, 318, 640, 82, '#0f2c50');
  g += S('M163 236V352M318 236V352M560 236V352', BLANC, 3, 'stroke-dasharray="6 7" ' + op(.8));
  g += R(165, 352, 151, 26, lg('#ffb347', '#ee8a1c'), 5) + R(320, 352, 238, 26, lg('#f0474c', '#c4161c'), 5);
  function med(x, s) { return C(x, 345, 23, '#0f2c50') + C(x, 345, 20, BLANC) + s; }
  g += med(240, P('M226 345C232 335 248 335 254 345C248 355 232 355 226 345Z', NUIT) + C(240, 345, 5.5, BLANC) + C(240, 345, 2.8, NUIT));
  g += med(439, O(439, 345, 9.5, ROUGE, 3.5) + SB(arc(439, 345, 14.5, -45, 45) + arc(439, 345, 14.5, 135, 225), ROUGE, 3.2) + S('M439 340V346M439 350V350.1', ROUGE, 3.2));
  return g;
});
/* ── Équipements de la route ── */
ic('borne-appel', 'Borne d’appel au bord de l’autoroute', function () {
  var g = ciel('#7fbfe8', '#e8f5fb') + nuage(480, 56, .9) + collines(188) + arbre(596, 200, .8) + R(0, 196, 640, 70, lg('#59626c', '#474f58')) + R(0, 200, 640, 4, '#eef2f4') + R(0, 256, 640, 4, '#eef2f4');
  for (var i = 0; i < 640; i += 80) g += R(i, 226, 44, 4, '#eef2f4');
  g += auto(470, 222, .42, '#c8323c', { g: 1 }) + auto(560, 252, .5, '#e6eaed') + glissiere(262, 0, 640) + R(0, 300, 640, 100, lg('#7dbb66', '#569544'));
  /* borne */
  g += ombre(222, 384, 96, 11, .28) + P('M150 372H286L296 388H140Z', '#9aa7b2') + R(164, 74, 110, 302, lg('#ff9a2e', '#ec7a10'), 14) + P('M250 74H260Q274 74 274 88V376H238C258 280 262 160 250 74Z', '#c25f06') + R(164, 74, 110, 12, '#ffc27a', 6);
  g += R(152, 14, 134, 70, NUIT, 9, op(.2)) + R(148, 8, 134, 70, '#1d66bd', 9) + R(154, 14, 122, 58, 'none', 6, 'stroke="#fff" stroke-width="3.5"') + T(215, 59, 'SOS', 46, BLANC);
  g += R(180, 108, 78, 100, '#2a323a', 8) + R(186, 114, 66, 88, '#eef2f5', 5); for (i = 0; i < 5; i++) for (var j = 0; j < 4; j++) g += C(198 + i * 10.5, 126 + j * 10, 3, '#59656f');
  g += C(219, 184, 14, '#8a1015') + C(219, 182, 12.5, ROUGE) + S('M213 177c4 -4 8 -4 12 0', '#ff8f8a', 2.5);
  g += R(182, 226, 74, 54, '#ffffff', 5) + G('translate(219 253) scale(.8)', P('M-22 -16C-14 -22 -8 -16 -8 -8C-8 -4 -12 -2 -11 2C-7 10 0 14 6 16C10 16 12 11 16 11C24 12 30 18 24 26C16 34 -6 24 -16 10C-24 -2 -28 -10 -22 -16Z', NUIT) + S('M4 -14A16 16 0 0 1 18 0M6 -24A26 26 0 0 1 28 -2', NUIT, 4));
  g += personne(356, 386, 1.16, { v: 'profil', g: 1, gilet: 1, haut: '#345f91', p: PEAU[2], t: { h: '#17110e' }, b1: [38, -178, 82, -176], b2: [4, -146, 26, -118], j1: [4, -112, 6, -58, -2, -8], j2: [-4, -112, -6, -58, -16, -8], apres: '' });
  g += S('M258 176L236 180', PEAU[2], 10);
  return g;
});
ic('borne-recharge', 'Voiture électrique en charge', function () {
  var g = ciel('#8fd0e8', '#ecf8f6') + ville(226, '#b5d3d8', '#98bfc6') + arbre(604, 236, 1) + arbre(36, 236, .8) + R(0, 228, 640, 40, '#c9d2d3') + R(0, 264, 640, 136, lg('#5f7f73', '#456357')) + R(0, 262, 640, 6, '#eef2f3');
  g += P('M150 400L196 268H206L166 400Z M600 268H610L650 400H634Z', BLANC, op(.9));
  g += auto(420, 346, 1.24, '#f3f6f8', { g: 1, ombre: 1 });
  /* prise : trappe à l'avant gauche */
  g += P('M96 366H214L222 382H88Z', '#8c989f') + ombre(156, 384, 84, 9, .25);
  g += R(102, 84, 106, 284, lg('#ffffff', '#d9e2e6'), 16) + P('M178 84H192Q208 84 208 100V368H168C190 280 192 160 178 84Z', '#b2c0c7') + R(102, 84, 106, 16, '#2f9a5a', 8) + R(116, 114, 78, 62, '#12201a', 8) + R(121, 119, 68, 52, lg('#1f7a4a', '#0f4a2b'), 5) + P('M160 122L138 150H153L147 168L172 138H157Z', '#b9ffcf') + R(116, 190, 78, 12, '#12201a', 6) + R(118, 192, 52, 8, '#38d565', 4) + C(155, 232, 20, '#59656f') + C(155, 230, 17, '#2a323a') + C(149, 226, 2.5, '#aeb9c3') + C(161, 226, 2.5, '#aeb9c3') + C(155, 236, 2.5, '#aeb9c3') + R(120, 318, 70, 8, '#9fb0b8', 4) + R(120, 332, 70, 8, '#9fb0b8', 4);
  g += S('M156 252C150 330 206 352 222 300C232 266 238 262 252 262', '#0f1a15', 13) + S('M154 254C150 326 204 346 219 298C229 262 238 259 252 259', '#4bbf78', 4);
  g += R(246, 246, 34, 30, '#1b2128', 7) + R(246, 246, 34, 8, '#59656f', 4) + R(276, 250, 16, 22, '#2f9a5a', 4);
  g += C(452, 92, 47, NUIT, op(.15)) + C(449, 88, 47, BLANC) + C(449, 88, 40, '#2f9a5a') + P('M456 54L426 96H446L438 122L472 80H452Z', BLANC);
  return g;
});
ic('extincteur', 'Extincteur portatif', function () {
  var g = ciel('#9cc3dc', '#eaf3f7') + collines(210) + arbre(40, 232, .9) + R(0, 228, 640, 172, lg('#59626c', '#3a4048')) + R(0, 228, 640, 5, '#eef2f4');
  g += [[262, 186, 22], [240, 150, 32], [268, 112, 38], [218, 90, 36], [262, 46, 46], [200, 30, 42]].map(function (q, i) { return C(q[0], q[1], q[2], i % 2 ? '#5b6670' : '#78838d', op(.75)); }).join('') + auto(150, 344, 1, '#2f7fc4', { g: 0, detresse: 1 }) + G('translate(16 25)', P('M232 232C222 214 236 208 234 192C250 200 256 214 252 224C262 220 262 210 262 204C274 222 270 240 254 244H238Z', '#ff9a2e') + P('M242 238C238 228 246 224 246 216C254 224 256 234 250 240Z', '#ffe071'));
  /* extincteur */
  var r = ombre(16, 172, 76, 10, .32) + R(-62, -96, 124, 266, lg('#e8333a', '#b3141a'), 34) + P('M22 -96H28Q62 -96 62 -62V136Q62 170 28 170H16C44 100 46 -20 22 -96Z', '#8c0d12') + P('M-50 -66C-50 -80 -42 -86 -34 -86V150C-44 150 -50 144 -50 132Z', '#ff8f86', op(.6));
  r += R(-62, 152, 124, 22, '#1b2026', 8) + R(-18, -122, 36, 30, '#2a323a', 5) + R(-24, -132, 48, 14, '#aeb9c3', 4) + P('M-20 -132H18L66 -158L72 -148L30 -118H-20Z', '#1b2026') + P('M-14 -138L56 -184L66 -178L62 -168L8 -132Z', '#d7191f') + C(-26, -136, 12, 'none', 'stroke="#e8b80a" stroke-width="5"') + S('M-16 -134H10', '#e8b80a', 4);
  r += C(0, -106, 13, NOIR) + C(0, -106, 10.5, BLANC) + SB(arc(0, -106, 7, 200, 340), '#3da55a', 4) + S('M0 -106L3 -113', ROUGE, 2.5);
  r += S('M-22 -118C-96 -122 -104 -40 -92 60', '#14181d', 13) + S('M-24 -121C-92 -124 -100 -40 -94 56', '#4b5763', 3) + P('M-104 56H-80L-74 124H-112Z', '#1b2026') + P('M-90 56H-80L-74 124H-88Z', '#0b0e11');
  r += R(-44, -40, 88, 142, BLANC, 6) + P('M20 -40H38Q44 -40 44 -34V96Q44 102 38 102H14C28 60 32 0 20 -40Z', '#dde4e9') + R(-44, -40, 88, 24, ROUGE, 6);
  [['#ff9a2e', 0], ['#4a9bd8', 1], ['#e8b80a', 2]].forEach(function (q) { r += R(-36 + q[1] * 25, -8, 21, 26, '#f1f4f6', 3, 'stroke="#c4ced6" stroke-width="1.5"') + P('M' + (-26 + q[1] * 25) + ' -4C' + (-18 + q[1] * 25) + ' 4 ' + (-19 + q[1] * 25) + ' 13 ' + (-26 + q[1] * 25) + ' 14C' + (-33 + q[1] * 25) + ' 13 ' + (-34 + q[1] * 25) + ' 5 ' + (-26 + q[1] * 25) + ' -4Z', q[0]); });
  r += lignes(-34, 32, 68, 5, 13, '#a9b8c3', 6);
  return g + G('translate(446 204)', r);
});

/* silhouette « sortie de secours » en marche ; hauteur ≈ 56 */
function coureur(x, y, s, c, fl) { return G(tr(x, y, s, 0, fl), C(9, -26, 6, c) + S('M4 -14L-4 4M4 -14L-10 -10L-15 0M4 -14L13 -5L21 -8M-4 4L8 12L6 27M-4 4L-9 16L-22 19', c, 7)); }
function eolienne(x, y, s, r) { var o = P('M-3 0L-1.5 -110H1.5L3 0Z', '#eef3f6') + P('M.5 0V-110H1.5L3 0Z', '#c4d0d8'); for (var i = 0; i < 3; i++) o += G('translate(0 -110) rotate(' + (r + i * 120) + ')', P('M-2 0C-5 -18 -2 -40 0 -56C2 -40 3 -18 2 0Z', '#f7fafb')); return G(tr(x, y, s), o + C(0, -110, 4, '#c4d0d8')); }
function feuille(x, y, s, r, c) { return G(tr(x, y, s, r), P('M0 0C-26 -14 -30 -52 0 -84C30 -52 26 -14 0 0Z', c) + P('M0 0C26 -14 30 -52 0 -84Z', fonce(c, .16)) + S('M0 12V-66M0 -18L-12 -30M0 -18L12 -30M0 -38L-10 -49M0 -38L10 -49', clair(c, .5), 2.5)); }
ic('station-service', 'Station de distribution de carburant', function () {
  var g = ciel('#8fcbef', '#eaf6fb') + nuage(90, 44, .8) + collines(206) + arbre(606, 232, 1) + R(0, 228, 640, 172, lg('#b5bcc3', '#8b949c')) + R(0, 228, 640, 5, '#dfe4e8');
  /* boutique */
  g += R(420, 128, 170, 102, '#eef2f5') + R(420, 118, 170, 16, '#2f9a8a') + R(432, 148, 96, 62, lg('#bfe0f0', '#7fb0cc')) + R(540, 148, 38, 82, lg('#bfe0f0', '#7fb0cc')) + S('M480 148V210M559 148V230', '#eef2f5', 4) + R(570, 118, 20, 112, NUIT, 0, op(.12));
  /* auvent */
  g += R(66, 86, 20, 200, lg('#f4f7f9', '#b9c5cf', 'h')) + R(372, 86, 20, 200, lg('#f4f7f9', '#b9c5cf', 'h'));
  g += P('M40 38H500L480 92H60Z', '#d5dde3') + R(28, 30, 484, 36, lg('#3fb09d', '#2a8575'), 4) + R(28, 56, 484, 10, '#1f6a5d', 3) + R(28, 38, 484, 5, '#a9e0d5') + [90, 210, 330, 430].map(function (x) { return R(x, 80, 40, 7, '#fffbe0', 3) + P('M' + x + ' 87H' + (x + 40) + 'L' + (x + 74) + ' 250H' + (x - 34) + 'Z', BLANC, op(.12)); }).join('');
  g += R(56, 300, 384, 16, '#d5dde3', 6) + R(56, 308, 384, 10, '#8f9aa4', 4);
  /* pompes */
  function pompe(x, c, l, rond) {
    return ombre(x + 40, 304, 54, 6, .25) + R(x, 138, 78, 164, lg('#f9fbfc', '#d3dce3'), 10) + P('M' + (x + 58) + ' 138H' + (x + 68) + 'Q' + (x + 78) + ' 138 ' + (x + 78) + ' 148V302H' + (x + 56) + 'C' + (x + 68) + ' 240 ' + (x + 68) + ' 190 ' + (x + 58) + ' 138Z', '#a9b7c2') + R(x, 138, 78, 18, c, 8) + R(x + 9, 164, 54, 34, '#14191e', 5) + S('M' + (x + 16) + ' 174H' + (x + 54) + 'M' + (x + 16) + ' 186H' + (x + 44), '#8fe0a5', 5) +
      (rond ? C(x + 36, 230, 19, BLANC, 'stroke="#14191e" stroke-width="3.5"') : R(x + 18, 212, 37, 37, BLANC, 3, 'stroke="#14191e" stroke-width="3.5"')) + T(x + 36, 236, l, 16, NOIR) + R(x + 9, 262, 54, 7, '#b9c5cf', 3) + R(x + 9, 276, 40, 7, '#b9c5cf', 3) +
      S('M' + (x + 74) + ' 178H' + (x + 92) + 'V200', '#14191e', 9);
  }
  g += pompe(126, '#2f9a5a', 'E10', 1) + pompe(222, '#e9a51f', 'B7', 0);
  g += auto(472, 372, 1.12, '#2f7fc4');
  g += S('M300 178H314V206C314 250 340 236 346 262C350 276 350 280 352 294', '#14191e', 6) + G('translate(352 292) rotate(14)', P('M-8 -10H26L32 -2H12L4 20H-10Z', '#e9a51f') + P('M-8 -10H26L28 -7H-9Z', '#ffd069'));
  g += personne(324, 392, .74, { v: 'profil', haut: '#c8323c', bas: '#2f4766', p: PEAU[1], t: { h: '#231916' }, b1: [18, -152, 38, -136], b2: [0, -146, 10, -108] });
  return g;
});
ic('eco-conduite', 'Voiture sur une route verdoyante', function () {
  var g = ciel('#8fd5ee', '#f0fbf4') + soleil(548, 62, 30) + nuage(280, 50, .8) + P('M0 230C120 150 260 170 350 214C450 150 560 160 640 200V400H0Z', '#bfe0a8') + eolienne(120, 206, 1.15, 20) + eolienne(196, 200, .85, 55) + eolienne(444, 194, .95, 80) + collines(246, '#97cd80', '#79b865') + arbre(48, 266, 1.1) + arbre(600, 266, 1.2) + arbre(534, 260, .8) + chaussee(270, 86) + R(0, 356, 640, 50, lg('#7dbb66', '#569544'));
  /* feuilles */
  [[40, 312, .42, 70, '#58a84a'], [82, 268, .5, 48, '#7cc25f'], [24, 238, .5, 20, '#4a9a50'], [92, 214, .42, 66, '#8fd06b'], [130, 330, .38, 98, '#7cc25f']].forEach(function (q) { g += feuille(q[0], q[1], q[2], q[3], q[4]); });
  g += S('M8 300C60 290 90 330 150 318M4 262C50 250 80 290 128 288', BLANC, 5, op(.6));
  g += auto(372, 346, 1.48, '#f5f8f9', { occ: [[14, PEAU[0], '#2f9a5a', '#6b4122']], dessus: G('translate(28 -36)', feuille(0, 0, .5, 38, '#58a84a') + feuille(-4, 0, .5, -38, '#7cc25f')) });
  for (var i = 0; i < 14; i++) g += S('M' + (20 + i * 48) + ' 392l-5 -14M' + (20 + i * 48) + ' 392l1 -18M' + (20 + i * 48) + ' 392l7 -13', '#458a3a', 3);
  return g;
});
ic('compte-tours', 'Compte-tours du moteur', function () {
  var i, p, q, g = R(0, 0, 640, 400, lg('#2a333c', '#0c1014')) + P('M0 0H640V60C480 20 160 20 0 60Z', '#3b4651') + S('M0 62C160 22 480 22 640 62', '#5c6975', 4);
  g += G('translate(-14 40) scale(.9)', cadran(60, 200, 110, 200, 10)) + G('translate(70 40) scale(.9)', cadran(570, 200, 110, 250, 8)) + R(0, 0, 640, 400, '#0c1014', 0, op(.42));
  var x = 320, y = 206;
  g += C(x, y + 6, 184, '#000', op(.45)) + C(x, y, 182, lg('#8d9ba8', '#2b343d')) + C(x, y, 172, '#0c1014') + C(x, y, 166, lg('#1f2830', '#0f1419'));
  function an(v) { return 140 + v * 260 / 7; }
  g += SB(arc(x, y, 152, an(5.5), an(7)), '#e0262c', 18) + SB(arc(x, y, 160, an(0), an(5.5)), '#5c6975', 3);
  for (i = 0; i <= 28; i++) { p = pol(x, y, 160, an(i / 4)); q = pol(x, y, i % 4 ? (i % 2 ? 150 : 144) : 134, an(i / 4)); g += S(poly([p[0], p[1], q[0], q[1]]), BLANC, i % 4 ? 2.5 : 6); }
  for (i = 0; i <= 7; i++) { p = pol(x, y, 112, an(i)); g += T(p[0], p[1] + 13, i, 38, i > 5 ? '#ff6a5c' : BLANC); }
  g += T(x, y + 72, 'tr/min', 22, '#cfd8df') + T(x, y + 100, '× 1000', 22, '#cfd8df');
  g += G('translate(' + x + ' ' + y + ') rotate(' + an(2.5) + ')', P('M-20 -7L128 -2.5V2.5L-20 7Z', '#000', 'transform="translate(3 6)" ' + op(.4)) + P('M-20 -7L128 -2.5V2.5L-20 7Z', '#ff5a3c') + P('M-20 0H128V2.5L-20 7Z', '#c93317')) + C(x, y, 25, '#0c1014') + C(x, y, 21, lg('#5c6975', '#1f262d'));
  g += P('M206 98A160 160 0 0 1 330 48A300 300 0 0 0 190 190A170 170 0 0 1 206 98Z', BLANC, op(.06));
  return g;
});
ic('covoiturage', 'Quatre personnes dans une même voiture', function () {
  var g = ciel('#8fcbef', '#eaf6fb') + ville(226) + R(0, 222, 640, 40, '#c9ced2') + R(0, 256, 640, 6, '#eef1f3') + arbre(30, 250, 1) + arbre(618, 250, 1) + chaussee(260, 140);
  /* trajet */
  g += R(150, 14, 340, 78, NUIT, 39, op(.18)) + R(146, 9, 340, 78, BLANC, 39) + S('M200 54C250 20 290 78 336 48C366 30 400 40 430 52', BLEU, 5, 'stroke-dasharray="3 12"');
  function pin(x, y, c) { return P('M' + x + ' ' + y + 'C' + (x - 16) + ' ' + (y - 21) + ' ' + (x - 21) + ' ' + (y - 29) + ' ' + (x - 21) + ' ' + (y - 39) + 'A21 21 0 0 1 ' + (x + 21) + ' ' + (y - 39) + 'C' + (x + 21) + ' ' + (y - 29) + ' ' + (x + 16) + ' ' + (y - 21) + ' ' + x + ' ' + y + 'Z', c) + C(x, y - 39, 8, BLANC); }
  g += pin(186, 80, '#2f9a5a') + pin(446, 80, ROUGE) + [250, 316, 380].map(function (x, i) { return C(x, [50, 57, 38][i], 9, BLANC, 'stroke="' + BLEU + '" stroke-width="5"'); }).join('');
  g += auto(320, 372, 1.98, '#e9a51f', { occ: [[-92, PEAU[2], '#7a4d9e', '#17110e'], [-52, PEAU[0], '#c8323c', '#8a5a34'], [0, PEAU[3], '#2f8f7a', '#4a2c1c'], [32, PEAU[1], '#2f5f9a', '#231916']] });
  return g;
});
function rails(y) { var o = '', i; for (i = -10; i < 640; i += 34) o += P('M' + i + ' ' + (y - 5) + 'h14l-5 18h-14Z', '#7a6a5c'); return o + R(0, y - 3, 640, 4, '#e6ecf0') + R(0, y + 1, 640, 2, '#7d8b98') + R(0, y + 8, 640, 4, '#e6ecf0') + R(0, y + 12, 640, 2, '#7d8b98'); }
/* autobus de profil, avant à droite ; longueur 330 */
function autobus(x, y, s, c) {
  var i, g = ombre(0, 1, 168, 8, .28) + R(-164, -138, 328, 120, lg(clair(c, .1), c), 16) + P('M-164 -62H164V-34Q164 -18 148 -18H-148Q-164 -18 -164 -34Z', fonce(c, .2)) + R(-164, -30, 328, 14, '#2a323a', 6) + R(-156, -126, 312, 50, '#1b2128', 9);
  for (i = 0; i < 5; i++) g += R(-152 + i * 52, -122, 48, 42, lg('#cfe8f6', '#8fb7d2'), 4) + P('M' + (-138 + i * 52) + ' -122h14l-16 42h-10v-10Z', BLANC, op(.3));
  [[-128, 0], [-84, 1], [-30, 2], [24, 3]].forEach(function (q) { g += occupant(q[0], -100, PEAU[q[1]], ['#c8323c', '#2f8f7a', '#7a4d9e', '#e9a51f'][q[1]], '#2b1c15'); });
  g += R(110, -122, 44, 58, lg('#cfe8f6', '#8fb7d2'), 5) + occupant(130, -92, PEAU[3], '#2f4766', '#4a2c1c') + R(46, -124, 56, 100, '#1b2128', 4) + R(50, -120, 23, 92, lg('#cfe8f6', '#8fb7d2'), 3) + R(75, -120, 23, 92, lg('#cfe8f6', '#8fb7d2'), 3) + R(-60, -150, 120, 14, fonce(c, .15), 6) + R(154, -50, 10, 14, '#fff3c0', 3) + R(-164, -58, 7, 20, ROUGE, 2);
  [-100, 116].forEach(function (cx) { g += P('M' + (cx - 32) + ' -16C' + (cx - 34) + ' -68 ' + (cx + 34) + ' -68 ' + (cx + 32) + ' -16Z', '#14181d') + roue(cx, -25, 25, { n: 8 }); });
  return G(tr(x, y, s), g);
}
ic('transports', 'Tramway, autobus et vélo en ville', function () {
  var i, g = ciel('#8fd0e8', '#eef8f6') + soleil(66, 50, 22) + nuage(400, 40, .8) + ville(196) + R(0, 192, 640, 60, lg('#d5dbe0', '#bcc5cc'));
  g += S('M0 58C160 66 480 66 640 58', '#59656f', 2.5) + [60, 580].map(function (x) { return R(x - 4, 50, 8, 180, '#7d8b98') + R(x, 50, 4, 180, '#59656f'); }).join('') + rails(228);
  /* tramway */
  g += S('M300 92L324 74L300 62M300 92L276 74L300 62', '#39434d', 4);
  g += P('M20 226V118Q20 94 44 94H520C566 94 592 150 600 206Q602 226 584 226Z', lg('#f4f7f9', '#cdd7de')) + P('M20 184H594C598 192 600 200 600 206Q602 226 584 226H20Z', '#2f9a8a') + P('M20 210H600Q601 226 584 226H20Z', '#1f6a5d') + P('M30 112H516C544 114 562 140 572 172H30Z', '#1b2128');
  for (i = 0; i < 6; i++) g += R(36 + i * 78, 117, i % 2 ? 40 : 70, 50, lg('#cfe8f6', '#8fb7d2'), 5);
  g += P('M508 117C536 118 552 142 562 167H508Z', lg('#cfe8f6', '#8fb7d2')) + [[70, 140, 1], [220, 140, 0], [248, 140, 2], [380, 140, 3]].map(function (q) { return occupant(q[0], q[1], PEAU[q[2]], ['#c8323c', '#e9a51f', '#7a4d9e', '#2f5f9a'][q[2]], '#2b1c15'); }).join('') + S('M176 100V224M332 100V224', '#7d8b98', 5) + S('M178 100V224M334 100V224', '#4b5763', 2) + C(590, 200, 6, '#fff3c0');
  g += R(0, 248, 640, 8, '#eef1f3') + chaussee(254, 146);
  g += autobus(204, 366, 1.12, '#2f7fc4') + velo(520, 376, 1.02, '#c8323c', { cyc: 1, haut: '#e9a51f', p: PEAU[0], bas: '#3a5a86' });
  return g;
});
/* ── Commandes et aides ── */
ic('bouton-detresse', 'Bouton à triangle rouge sur la planche de bord', function () {
  var g = R(0, 0, 640, 400, lg('#4b5763', '#1f262d')) + P('M0 0H640V54C480 34 160 34 0 54Z', '#2c353e') + S('M0 56C160 36 480 36 640 56', '#76848f', 4), i;
  function aer(x) { var o = R(x, 88, 148, 116, '#10151a', 16) + R(x + 6, 94, 136, 104, '#232b33', 12); for (var k = 0; k < 5; k++) o += R(x + 14, 104 + k * 18, 120, 8, '#10151a', 4) + R(x + 14, 104 + k * 18, 120, 3, '#59656f', 1.5); return o + R(x + 66, 98, 16, 96, '#39434d', 8) + R(x + 70, 134, 8, 24, '#8d9ba8', 4); }
  g += aer(28) + aer(464);
  g += R(28, 246, 584, 200, '#0f1419', 18) + R(40, 258, 560, 180, lg('#1f5f9a', '#123a63'), 10) + P('M40 400L180 320L280 350L420 280L600 330V400Z', '#4a9bd8', op(.35)) + S('M70 388L190 334L290 360L420 294', BLANC, 7, op(.8));
  g += R(204, 66, 232, 162, NUIT, 26, op(.35)) + R(200, 60, 232, 162, '#0c1014', 26) + R(208, 68, 216, 146, lg('#39434d', '#1b2128'), 20) + R(216, 74, 200, 8, '#6d7c8a', 4);
  g += C(316, 142, 92, rg('#ff4a3c', '#ff3a30', .55, 0)) + P('M316 82L378 188Q381 194 374 194H258Q251 194 254 188Z', '#ff3b30') + P('M316 112L351 174H281Z', '#1b2128') + P('M316 128L337 166H295Z', '#ff3b30') + P('M316 82L378 188Q381 194 374 194H346L312 96Z', '#a5151a', op(.35));
  g += S('M196 116L172 108M190 144H164M196 172L172 180M436 116L460 108M442 144H468M436 172L460 180', '#ff8a80', 5, op(.0));
  g += mainIndex(352, 178, 1.5, -24, PEAU[3], '#2f7fc4');
  /* répétiteurs du combiné */
  g += P('M40 28L62 10V20H78V36H62V46Z M600 28L578 10V20H562V36H578V46Z', '#38d565');
  return g;
});
ic('regulateur-volant', 'Commandes de vitesse au volant', function () {
  var g = R(0, 0, 640, 400, lg('#39434d', '#12171c')), i;
  /* combiné */
  g += P('M60 176C60 30 480 10 560 120V210H60Z', '#0c1014') + R(196, 34, 196, 104, '#141b22', 12) + R(196, 34, 196, 104, 'none', 12, 'stroke="#39434d" stroke-width="3"') + G('translate(204 46) scale(.78)', '<g color="#38d565">' + DV.regulateur + '</g>') + T(332, 98, '110', 44, BLANC) + T(332, 122, 'km/h', 17, '#aeb9c3') + G('translate(20 6)', cadran(86, 116, 62, 250, 10)) + cadran(478, 116, 62, 210, 8);
  /* volant en gros plan */
  g += C(250, 560, 392, 'none', 'stroke="#14191e" stroke-width="78"') + SB(arc(250, 560, 418, -150, -30), '#4b5763', 9) + SB(arc(250, 560, 362, -150, -30), '#2a323a', 6);
  g += P('M0 290C60 256 150 244 250 244C400 244 520 268 640 340V420H0Z', '#1b2128') + P('M0 292C60 258 150 246 250 246C400 246 520 270 640 342', 'none', 'stroke="#4b5763" stroke-width="4"');
  g += P('M-20 300C30 270 90 262 130 274C160 300 170 360 160 420H-20Z', lg('#39444f', '#1f262d')) + C(52, 372, 34, '#59656f') + C(52, 372, 27, '#2f3943');
  /* bloc de commandes */
  g += R(206, 276, 300, 112, '#0c1014', 30) + R(212, 280, 288, 102, lg('#2f3943', '#1b2128'), 26);
  function bt(x, y, w, h, s) { return R(x, y + 3, w, h, '#0c1014', 11) + R(x, y, w, h, lg('#59656f', '#39434d'), 11) + s; }
  g += bt(226, 292, 72, 78, G('translate(233 303) scale(.58)', '<g color="#ffffff">' + DV.regulateur + '</g>')) + bt(308, 292, 88, 36, T(352, 317, 'RES', 21, BLANC)) + bt(308, 334, 88, 36, O(352, 352, 10, BLANC, 3) + S('M345.5 358.5L358.5 345.5', BLANC, 3)) + bt(406, 292, 80, 36, S('M436 310H456M446 300V320', BLANC, 5)) + bt(406, 334, 80, 36, S('M436 352H456', BLANC, 5));
  /* pouce sur la commande */
  var p = PEAU[2];
  g += S('M650 398C600 350 540 316 478 308', NUIT, 54, op(.3) + ' transform="translate(6 12)"') + P('M560 420C590 380 610 350 660 330V420Z', p) + S('M660 390C610 346 545 312 474 304', p, 50) + S('M660 404C610 362 545 328 480 318', fonce(p, .16), 14) + S('M462 291C474 290 486 293 496 298L492 312C482 308 472 306 460 306C454 300 456 292 462 291Z', clair(p, .5), 3) + P('M462 291C474 290 486 293 496 298L492 312C482 308 472 306 460 306C454 300 456 292 462 291Z', clair(p, .5)) + S('M548 322C552 330 552 336 548 344', fonce(p, .3), 3);
  return g;
});
ic('aide-stationnement', 'Écran de caméra de recul', function () {
  var g = R(0, 0, 640, 400, lg('#4b5763', '#1f262d')) + P('M0 0H640V26C480 10 160 10 0 26Z', '#2c353e') + R(24, 32, 600, 336, NUIT, 24, op(.35)) + R(20, 26, 600, 336, '#0c1014', 24) + R(20, 26, 600, 336, 'none', 24, 'stroke="#59656f" stroke-width="3"');
  /* image de la caméra */
  var c = ciel('#a9d6ee', '#e4f2f8') + ville(128, '#b7cfde', '#9dbbcf') + R(0, 122, 640, 300, lg('#7d868f', '#59626c')) + R(0, 122, 640, 9, '#d5dbe0') + P('M150 130H162L60 400H26Z M290 130H302L424 400H388Z M430 130H442L640 340V390Z M20 130H32L-120 400H-160Z', '#f4f7f9');
  c += autoFace(82, 206, .62, '#c8323c') + autoFace(374, 206, .62, '#e6eaed');
  c = G('translate(36 42)', c);
  g += clip(R(36, 42, 424, 304, '#000', 12), c + P('M120 346L196 190H298L376 346Z', '#ffffff', op(.08)) +
    S('M196 190L180 222M298 190L314 222M196 190H298', '#38d565', 8) + S('M176 230L156 272M318 230L339 272M172 236H322', '#f6c500', 8) + S('M152 280L126 334M343 280L370 334M146 292H349', '#ff3b30', 9));
  g += R(36, 318, 424, 28, '#0c1014', 0, op(.0));
  /* vue de dessus et capteurs */
  g += R(472, 42, 132, 304, lg('#1d2730', '#141b22'), 12) + autoHaut(538, 162, .74, '#aeb9c3', 0);
  function ar(cx, cy, r, a, b, k, w) { return SB(arc(cx, cy, r, a, b), k, w || 9, 'stroke-linecap="round"'); }
  g += ar(538, 214, 40, 55, 125, '#ff3b30') + ar(538, 214, 57, 55, 84, '#f6c500') + ar(538, 214, 57, 96, 125, '#f6c500') + ar(538, 214, 74, 55, 84, '#38d565') + ar(538, 214, 74, 96, 125, '#4b5763') + ar(538, 214, 91, 58, 84, '#4b5763') + ar(538, 214, 91, 96, 122, '#4b5763');
  g += ar(538, 112, 40, -125, -55, '#4b5763', 6) + ar(538, 112, 54, -125, -55, '#4b5763', 6);
  g += R(296, 374, 48, 12, '#59656f', 6) + C(250, 380, 8, '#59656f') + C(390, 380, 8, '#59656f');
  return g;
});
ic('climatisation', 'Commandes de ventilation et de climatisation', function () {
  var i, k, g = R(0, 0, 640, 400, lg('#59656f', '#262e36')) + P('M0 0H640V30C480 14 160 14 0 30Z', '#39434d') + S('M0 32C160 16 480 16 640 32', '#8d9ba8', 3);
  function aer(x) {
    var o = R(x + 5, 53, 250, 124, NUIT, 24, op(.3)) + R(x, 46, 250, 124, '#0f1419', 24) + R(x + 8, 54, 234, 108, '#1f262d', 18);
    for (var j = 0; j < 5; j++) o += P('M' + (x + 18) + ' ' + (64 + j * 19) + 'H' + (x + 232) + 'L' + (x + 226) + ' ' + (74 + j * 19) + 'H' + (x + 24) + 'Z', lg('#6d7c8a', '#39434d'));
    return o + R(x + 114, 58, 22, 100, '#39434d', 10) + R(x + 119, 94, 12, 28, '#aeb9c3', 5);
  }
  g += aer(56) + aer(334);
  /* flux d'air */
  [96, 146, 216, 266].forEach(function (x, j) { g += S('M' + x + ' 150C' + (x - 12) + ' 172 ' + (x + 12) + ' 190 ' + x + ' 212', '#8fd6ff', 8, op(.9)) + P('M' + (x - 13) + ' 208L' + (x + 1) + ' 232L' + (x + 13) + ' 210Z', '#8fd6ff', op(.9)); });
  [374, 424, 494, 544].forEach(function (x, j) { g += S('M' + x + ' 150C' + (x - 12) + ' 172 ' + (x + 12) + ' 190 ' + x + ' 212', '#8fd6ff', 8, op(.9)) + P('M' + (x - 13) + ' 208L' + (x + 1) + ' 232L' + (x + 13) + ' 210Z', '#8fd6ff', op(.9)); });
  g += R(36, 246, 568, 136, '#0f1419', 26) + R(42, 250, 556, 126, lg('#2f3943', '#1b2128'), 22);
  function mol(x, a, d) { return d + C(x + 2, 318, 41, '#0c1014') + C(x, 314, 40, lg('#8d9ba8', '#39434d')) + C(x, 314, 32, lg('#4b5763', '#242c34')) + G('translate(' + x + ' 314) rotate(' + a + ')', R(-3, -31, 6, 20, BLANC, 3)); }
  var d1 = '', d2 = '', p, q;
  for (i = 0; i < 6; i++) { p = pol(130, 314, 52, 150 + i * 48); d1 += C(p[0], p[1], 2.5 + i * .9, i < 3 ? '#8fd6ff' : '#59656f'); }
  for (i = 0; i < 16; i++) d2 += SB(arc(510, 314, 52, 150 + i * 15, 164.5 + i * 15), mix('#3f8fe8', '#e8383c', i / 15), 9);
  g += mol(130, -24, d1) + mol(510, -62, d2);
  /* touches centrales */
  function to(x, on, s) { return R(x, 270, 66, 84, '#0c1014', 12) + R(x, 266, 66, 84, lg(on ? '#2f7fc4' : '#59656f', on ? '#0b4ea2' : '#39434d'), 12) + s + R(x + 18, 336, 30, 6, on ? '#8fe0ff' : '#1b2128', 3); }
  g += to(208, 1, flocon(241, 300, 24, BLANC, 4.5)) + to(287, 0, S('M299 306V292Q299 286 305 284L313 278H330Q338 280 341 292V306Z', BLANC, 4) + S('M333 300C318 300 308 294 308 300M308 300l7 -6M308 300l7 6', BLANC, 3.5)) + to(366, 0, G('translate(371 270) scale(.56)', '<g color="#ffffff">' + DV['degivrage-av'] + '</g>'));
  return g;
});
/* ── Tunnel, passage à niveau, autoroute ── */
ic('tunnel-securite', 'Équipements de sécurité dans un tunnel', function () {
  var i, g = R(0, 0, 640, 400, lg('#39434d', '#7d868e')) + P('M0 0H640V46H0Z', '#1f262d');
  for (i = 0; i < 5; i++) g += R(20 + i * 132, 26, 84, 13, '#fff3b8', 4) + P('M' + (20 + i * 132) + ' 39H' + (104 + i * 132) + 'L' + (150 + i * 132) + ' 300H' + (-26 + i * 132) + 'Z', '#fff3c8', op(.12));
  g += R(0, 110, 640, 190, lg('#d9d4c4', '#b3ae9f')) + R(0, 110, 640, 5, '#f4f0e2') + S('M0 172H640M0 236H640M92 115V300M330 115V300M560 115V300', '#a39e8f', 2) + R(0, 286, 640, 16, '#8d887b');
  /* niche SOS */
  g += R(112, 90, 176, 214, '#c25f06', 6) + R(106, 84, 176, 214, '#f58a1f', 6) + R(120, 128, 148, 170, '#2a2f35') + P('M120 128H268L250 144H138Z', '#14181d') + P('M120 128L138 144V298H120Z', '#1d2228') + R(138, 144, 112, 154, lg('#5b636b', '#3d454d')) + T(194, 118, 'SOS', 34, BLANC);
  g += R(148, 164, 44, 74, '#f2f5f7', 6) + R(184, 164, 8, 74, '#c4ced6', 3) + S('M160 178C152 190 152 208 160 220', '#d7191f', 11) + S('M160 178H168M160 220H168', '#d7191f', 11) + C(178, 186, 2.5, NOIR) + C(178, 196, 2.5, NOIR) + C(178, 206, 2.5, NOIR) + S('M160 226C160 250 176 250 172 238', '#14181d', 3);
  g += G('translate(222 246) scale(.34)', R(-40, -70, 80, 190, lg('#ff4a4a', '#b3141a'), 26) + P('M14 -70Q40 -70 40 -44V94Q40 120 14 120C30 60 30 -10 14 -70Z', '#8c0d12') + R(-14, -92, 28, 26, '#14181d', 5) + S('M-16 -98L40 -112', '#14181d', 13) + S('M-14 -86C-66 -86 -62 0 -58 50', '#14181d', 13) + R(-30, -20, 60, 80, BLANC, 5));
  /* issue de secours */
  g += R(366, 96, 160, 206, '#0f5e33', 5) + R(360, 90, 160, 210, '#1f9a55', 5) + R(376, 144, 128, 156, lg('#3fbf78', '#1f8a4c')) + S('M440 144V300', '#0f5e33', 4) + R(378, 212, 58, 9, '#eef2f5', 4) + R(444, 212, 58, 9, '#eef2f5', 4) + R(390, 160, 36, 40, lg('#e9fff2', '#a9e6c4'), 3) + R(454, 160, 36, 40, lg('#e9fff2', '#a9e6c4'), 3) + P('M376 300H504L540 320H350Z', '#fffbe0', op(.4));
  g += R(396, 94, 88, 46, '#0f7a40', 4, 'stroke="#fff" stroke-width="3"') + coureur(424, 118, .66, BLANC) + S('M446 117H470M462 109L471 117L462 125', BLANC, 5);
  /* plaque d'évacuation */
  g += R(566, 176, 64, 40, '#0f7a40', 4, 'stroke="#fff" stroke-width="3"') + coureur(608, 196, .56, BLANC, 1) + S('M592 196H574M581 189L573 196L581 203', BLANC, 4) + R(14, 176, 64, 40, '#0f7a40', 4, 'stroke="#fff" stroke-width="3"') + coureur(36, 196, .56, BLANC) + S('M52 196H70M63 189L71 196L63 203', BLANC, 4);
  /* trottoir et chaussée */
  g += R(0, 300, 640, 16, '#c9c5b8') + R(0, 314, 640, 8, '#8d887b') + R(0, 320, 640, 80, lg('#454e57', '#2c333a')) + R(0, 326, 640, 4, '#eef2f4'); for (i = 0; i < 7; i++) g += P('M' + (10 + i * 96) + ' 376h52l-6 7h-52Z', '#eef2f4');
  return g;
});
ic('passage-niveau', 'Passage à niveau avec barrières', function () {
  var i, g = ciel('#8fcbef', '#eaf6fb') + nuage(150, 50, .9) + collines(160) + arbre(60, 178, .9) + arbre(560, 176, .8) + arbre(20, 180, .7);
  g += R(0, 172, 640, 228, lg('#8cc474', '#569544')) + P('M286 172H354L600 400H40Z', lg('#6c757e', '#474f58')) + P('M290 172H296L78 400H54Z M344 172H350L586 400H562Z', '#eef2f4') + P('M317 300h6l4 26h-14Z M311 340h18l5 60h-28Z', '#eef2f4');
  /* voie ferrée */
  g += P('M0 236H640V262H0Z', '#9a8f83'); for (i = -6; i < 640; i += 30) if (i < 214 || i > 400) g += P('M' + i + ' 238h14l-4 22h-14Z', '#6d5b4c');
  g += R(216, 236, 208, 26, '#7a838b') + R(0, 240, 640, 4, '#dfe6eb') + R(0, 254, 640, 4, '#dfe6eb') + R(0, 244, 640, 2, '#59656f') + R(0, 258, 640, 2, '#59656f');
  g += S('M0 58H640', '#59656f', 2.5) + R(120, 44, 7, 194, '#8d9ba8') + S('M124 50L170 58', '#8d9ba8', 4);
  /* train */
  g += S('M250 104L274 80L250 58M250 104L226 80L250 58', '#39434d', 4) + P('M-10 246V120Q-10 104 6 104H424C480 106 512 160 520 214Q524 246 500 246Z', lg('#f4f7f9', '#c4d0d8')) + P('M-10 196H514C518 206 520 212 520 214Q524 246 500 246H-10Z', '#2f6fb5') + P('M-10 222H521Q521 246 500 246H-10Z', '#1f4c80') + P('M-10 126H410C446 128 466 152 478 182H-10Z', '#1b2128');
  for (i = 0; i < 6; i++) if (i !== 3) g += R(8 + i * 62, 132, 52, 42, lg('#cfe8f6', '#8fb7d2'), 5); g += R(194, 118, 44, 122, '#e9a51f', 4) + R(200, 132, 32, 44, lg('#cfe8f6', '#8fb7d2'), 4) + P('M388 132H410C438 134 454 152 464 175H388Z', lg('#cfe8f6', '#8fb7d2')) + C(506, 212, 7, '#fff3c0');
  /* demi-barrière opposée */
  function barr(x, y, l, s) { var o = R(0, -s * .5, l, s, BLANC, 3), k; for (k = 0; k < l; k += s * 3.2) o += R(k, -s * .5, Math.min(s * 1.6, l - k), s, ROUGE, 1); return G('translate(' + x + ' ' + y + ')', o + R(0, s * .15, l, s * .35, NUIT, 0, op(.18))); }
  g += R(186, 204, 14, 44, '#59656f', 3) + barr(196, 218, 124, 9);
  /* barrière de mon côté */
  g += ombre(400, 340, 90, 6, .25) + R(484, 250, 34, 100, lg('#7d8b98', '#4b5763'), 5) + R(476, 344, 50, 12, '#39434d', 3) + G('translate(826 0) scale(-1 1)', barr(330, 284, 182, 17)) + S('M330 292V314M384 292V320M438 292V326', '#c4ced6', 3) + S('M330 314L438 326', '#c4ced6', 3);
  /* signal : croix et feu */
  var sg = ombre(596, 372, 34, 6, .25) + R(588, 120, 12, 252, lg('#eef2f5', '#8d9ba8', 'h')) + G('translate(594 92)', G('rotate(28)', R(-64, -11, 128, 22, ROUGE, 2) + R(-59, -6.5, 118, 13, BLANC)) + G('rotate(-28)', R(-64, -11, 128, 22, ROUGE, 2) + R(-59, -6.5, 118, 13, BLANC)));
  sg += C(594, 186, 32, '#14181d') + C(594, 186, 32, 'none', 'stroke="#fff" stroke-width="3"') + C(594, 186, 40, rg('#ff4a3c', '#ff3a30', .75, 0)) + C(594, 186, 17, '#ff3b30') + C(589, 181, 5, '#ffb3ab') + P('M572 178A24 24 0 0 1 616 178L612 182A20 20 0 0 0 576 182Z', '#000');
  g += G('translate(-26 0)', sg);
  return g;
});
ic('autoroute-bretelle', 'Voie d’insertion sur autoroute', function () {
  var i, g = R(0, 0, 640, 400, lg('#7fbe69', '#66a653'));
  function haut(x, y, r) { return C(x + 6, y + 8, r, NUIT, op(.2)) + C(x, y, r, '#4f9142') + C(x - r * .25, y - r * .25, r * .62, '#69ab59'); }
  g += haut(30, 28, 20) + haut(150, 22, 16) + haut(300, 30, 22) + haut(470, 22, 18) + haut(600, 30, 22);
  /* autoroute */
  g += R(0, 56, 640, 166, lg('#59626c', '#4d5660')) + R(0, 62, 640, 5, BLANC) + R(0, 52, 640, 6, '#c4ced6');
  for (i = -30; i < 640; i += 104) g += R(i, 137, 60, 5, BLANC);
  /* bretelle et voie d'insertion */
  g += P('M-30 372C70 350 120 262 230 218H640V226C600 230 570 246 540 264C520 276 500 281 476 281H290C180 281 120 420 -30 460Z', '#4d5660') + P('M96 218H240L156 260Z', '#5f6973') + S('M124 224L146 254M150 224L166 247M176 224L188 238', BLANC, 6, op(.9));
  g += S('M-30 372C70 350 120 262 230 219', BLANC, 6) + S('M-30 460C120 420 180 281 290 281H476C500 281 520 276 540 264C570 246 600 226 660 220', BLANC, 6) + R(0, 215, 232, 6, BLANC);
  for (i = 246; i < 590; i += 50) g += R(i, 213, 28, 9, BLANC);
  g += haut(40, 278, 20) + haut(300, 352, 26) + haut(380, 340, 18) + haut(470, 356, 26) + haut(560, 318, 22) + haut(612, 366, 20) + haut(218, 376, 16);
  /* flèches de rabattement au sol */
  [[404, 254], [474, 252]].forEach(function (q) { g += S('M' + q[0] + ' ' + (q[1] + 6) + 'H' + (q[0] + 26) + 'L' + (q[0] + 42) + ' ' + (q[1] - 8), BLANC, 5) + P('M' + (q[0] + 34) + ' ' + (q[1] - 12) + 'L' + (q[0] + 52) + ' ' + (q[1] - 18) + 'L' + (q[0] + 46) + ' ' + q[1] + 'Z', BLANC); });
  g += autoHaut(120, 178, .6, '#e6eaed', 90) + autoHaut(572, 178, .6, '#c8323c', 90) + autoHaut(330, 100, .6, '#e9a51f', 90);
  g += autoHaut(300, 251, .6, '#2f7fc4', 84) + C(348, 221, 13, rg('#ffd069', '#ffb02e', .95, 0)) + C(244, 233, 13, rg('#ffd069', '#ffb02e', .95, 0));
  g += S('M374 236C414 218 420 184 472 179', JAUNE, 6, 'stroke-dasharray="14 11"') + P('M470 166L496 178L471 191Z', JAUNE);
  return g;
});

function icone(code) {
  raz();
  if (typeof code !== 'string' || !Object.prototype.hasOwnProperty.call(IC, code)) return inconnu('0 0 640 400', 640, 400);
  var c = IC[code].d();
  return svg('0 0 640 400', 'Illustration', c);
}

window.Illus = {
  voyants: VOY.map(function (v) { return { code: v[0], nom: v[1], couleur: v[2], desc: v[3], action: v[4] }; }),
  voyant: voyant,
  icones: ORDRE.map(function (c) { return { code: c, nom: IC[c].nom }; }),
  icone: icone
};
})();
