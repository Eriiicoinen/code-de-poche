/* Code de poche — dessins des panneaux. Tracés originaux, conformes aux formes et couleurs réglementaires.
   API : Panneaux.liste, Panneaux.svg(ref, {label}) avec ref = "CODE" ou "CODE:valeur". */
(function () {
'use strict';
var ROUGE = '#d8231f', BLEU = '#0c4da2', NOIR = '#151515', BLANC = '#fff', JAUNE = '#ffd31a', VERT = '#00833e',
  GRIS = '#8b9299', ARGENT = '#b9bfc5', ORANGE = '#f49b1b', MARRON = '#7b4f26', ACIER = '#6b7278';
var FONTE = 'font-family="Overpass, Arial, sans-serif"';
var uid = 0;

/* ---------- outils ---------- */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
var LARG = { ' ': 278, '.': 278, ',': 278, ':': 278, '-': 333, '\'': 238, '’': 278, '%': 889, '+': 584, '/': 278, '(': 333, ')': 333,
  I: 278, J: 556, E: 667, F: 611, G: 778, L: 611, M: 833, O: 778, P: 667, Q: 778, S: 667, T: 611, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, c: 556, e: 556, f: 333, i: 278, j: 278, k: 556, l: 278, m: 889, r: 389, s: 556, t: 333, v: 556, w: 778, x: 556, y: 556, z: 500 };
function largeur(s, t, esp) {
  var n = 0, i, c, u = String(s).normalize ? String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '') : String(s);
  for (i = 0; i < u.length; i++) { c = u.charAt(i); n += LARG[c] || (/[A-Z]/.test(c) ? 722 : /[a-z]/.test(c) ? 611 : 556); }
  return n * t / 1000 + (esp || 0) * Math.max(0, u.length - 1);
}
/* texte centré en (x, y) ; o : f couleur, max largeur maximale, a ancrage, g graisse, i italique, e espacement */
function T(s, x, y, t, o) {
  o = o || {};
  var e = o.e || 0, l = largeur(s, t, e);
  if (o.max && l > o.max) { t = t * o.max / l; e = e * o.max / l; }
  return '<text x="' + x + '" y="' + r2(y + t * 0.357) + '" ' + FONTE + ' font-size="' + r2(t) + '" font-weight="' + (o.g || 700) + '"' +
    (o.i ? ' font-style="italic"' : '') + (e ? ' letter-spacing="' + r2(e) + '"' : '') +
    ' text-anchor="' + (o.a || 'middle') + '" fill="' + (o.f || NOIR) + '">' + esc(s) + '</text>';
}
function r2(n) { return Math.round(n * 100) / 100; }
function lignes(s, max) {
  var mots = String(s).split(/\s+/), res = [], cur = '';
  mots.forEach(function (m) { if (cur && (cur + ' ' + m).length > max) { res.push(cur); cur = m; } else cur = cur ? cur + ' ' + m : m; });
  if (cur) res.push(cur);
  return res;
}
function svg(vb, x) { return { vb: vb, x: x }; }
function P(d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x ? ' ' + x : '') + '/>'; }
function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (x === 'm' ? ' stroke-linejoin="miter" stroke-miterlimit="6"' : ' stroke-linecap="round" stroke-linejoin="round"') + '/>'; }
function LB(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }
function C(x, y, r, c, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (x2 ? ' ' + x2 : '') + '/>'; }
function A(x, y, r, c, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }
function R(x, y, w, h, c, rx, x2) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + c + '"' + (x2 ? ' ' + x2 : '') + '/>'; }
function G(t, x) { return '<g transform="' + t + '">' + x + '</g>'; }
function miroir(x, l) { return G('translate(' + (l || 100) + ' 0) scale(-1 1)', x); }
/* pointe de flèche pleine : sommet (x,y), angle en degrés (0 = haut, 90 = droite), longueur h, demi-largeur w */
function pointe(x, y, a, h, w, c) { return G('translate(' + x + ' ' + y + ') rotate(' + a + ')', P('M0 0L' + w + ' ' + h + 'H' + (-w) + 'Z', c)); }
/* flèche droite de (x1,y1) vers le sommet (x2,y2) */
function fleche(x1, y1, x2, y2, ep, h, w, c) {
  var l = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), a = Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI;
  return G('translate(' + x2 + ' ' + y2 + ') rotate(' + r2(a) + ')', P('M0 0L' + w + ' ' + h + 'H' + ep / 2 + 'V' + r2(l) + 'H' + (-ep / 2) + 'V' + h + 'H' + (-w) + 'Z', c));
}

/* ---------- formes de base ---------- */
var TRI = 'M50 9L92 81.7H8Z', TRI_INT = 'M50 17L85.1 77.75H14.9Z';
function triangle(x, ak) {
  var f = ak ? JAUNE : BLANC, j = 'stroke-linejoin="round"';
  return P(TRI, GRIS, 'stroke="' + GRIS + '" stroke-width="13.6" ' + j) + P(TRI, f, 'stroke="' + f + '" stroke-width="12.6" ' + j) +
    P(TRI, ROUGE, 'stroke="' + ROUGE + '" stroke-width="9" ' + j) + P(TRI_INT, f, 'stroke="' + f + '" stroke-width="1" ' + j) + x;
}
function danger(x) { return svg('0 0 100 90', triangle(x)); }
function chantier(x) { return svg('0 0 100 90', triangle(x, true)); }
function cedez() { return G('translate(0 90) scale(1 -1)', triangle('')); }
function rond(c, r) { return C(50, 50, 49.4, GRIS) + C(50, 50, 48.8, BLANC) + C(50, 50, r || 46, c); }
function interdit(x, ri) { return svg('0 0 100 100', rond(ROUGE) + C(50, 50, ri || 32, BLANC) + x); }
function barreInt(w) { return LB('M26 26L74 74', ROUGE, w || 7.5); }
function obligation(x) { return svg('0 0 100 100', rond(BLEU) + x); }
function barreRouge() { return LB('M18.5 81.5L81.5 18.5', ROUGE, 10); }
function bandeNoire() { return LB('M18 82L82 18', NOIR, 13); }
function finBlanc(x, bande) { return svg('0 0 100 100', C(50, 50, 49.4, GRIS) + C(50, 50, 48.8, BLANC) + A(50, 50, 45.4, NOIR, 2.4) + (bande || bandeNoire()) + x); }
function cadre(l, h, bord, fond, rx) {
  rx = rx || 5;
  return R(0.4, 0.4, l - 0.8, h - 0.8, GRIS, rx + 1) + R(1, 1, l - 2, h - 2, BLANC, rx + 0.6) + (bord ? R(3, 3, l - 6, h - 6, bord, rx) + R(6, 6, l - 12, h - 12, fond || BLANC, rx - 2) : R(3.6, 3.6, l - 7.2, h - 7.2, fond, rx - 1.5));
}
function carre(x, fond) { return svg('0 0 100 100', cadre(100, 100, null, fond || BLEU) + x); }
function finCarre(x) { return carre(x + P('M3.6 86V93Q3.6 96.4 7 96.4H14L96.4 14V7Q96.4 3.6 93 3.6H86Z', ROUGE)); }
function service(x) { return carre(R(13, 13, 74, 74, BLANC, 1.5) + x); }
function zone(x, noir) { return svg('0 0 78 100', cadre(78, 100, noir ? NOIR : ROUGE, BLANC) + x); }
function panonceau(l, h, x) { return svg('0 0 ' + l + ' ' + h, R(0.4, 0.4, l - 0.8, h - 0.8, GRIS, 7.4) + R(0.9, 0.9, l - 1.8, h - 1.8, BLANC, 7) + R(3, 3, l - 6, h - 6, 'none', 5.4, 'stroke="' + NOIR + '" stroke-width="1.8"') + x); }
function vignette(x, y, d, c) { return G('translate(' + x + ' ' + y + ') scale(' + d / 100 + ')', c); }

/* ---------- pictogrammes : [largeur, hauteur, function(c couleur, b couleur des évidements)] ---------- */
var PIC = {
  pieton: [60, 100, function (c) {
    return C(33, 9.5, 8.5, c) + P('M26 22Q33 18 40 22Q44 25 43.5 33L42 55Q34 59 26 55L23.5 32Q23 25 26 22Z', c) +
      L('M31 53L25.5 71L12 91L6 89', c, 9) + L('M37 53L42 72L51 93L46 95.5', c, 9) + L('M27.5 26.5L15 40L10.5 54', c, 6.6) + L('M39.5 26.5L48.5 40L55.5 51', c, 6.6);
  }],
  debout: [50, 100, function (c) {
    return C(25, 9.5, 8.5, c) + P('M14 24Q25 18 36 24L36 56Q25 60 14 56Z', c) + L('M19.6 54V92', c, 9.4) + L('M30.4 54V92', c, 9.4) + L('M14.5 27L9 54', c, 6.4) + L('M35.5 27L41 54', c, 6.4);
  }],
  adulteEnfant: [78, 100, function (c) {
    return C(25, 9.5, 8.6, c) + P('M13 24Q25 18 37 24L36.5 57Q25 61 13.5 57Z', c) + L('M19.4 55V92', c, 9.6) + L('M31 55V92', c, 9.6) + L('M13.6 27L7.5 54', c, 6.4) + L('M36.4 27L46 50', c, 6.4) +
      C(60, 41, 6.6, c) + P('M55.5 50Q60 47.5 64.5 50L71 75Q60 78.5 49 75Z', c) + L('M56.4 75V94', c, 5.4) + L('M63.6 75V94', c, 5.4) + L('M56 52.5L46.5 51', c, 4.6) + L('M64 52.5L71.5 66', c, 4.6);
  }],
  enfants: [112, 92, function (c) {
    return C(36, 10.5, 9, c) + P('M28.5 24Q36 19.5 44 24Q46 28 45.5 36L45 53Q37 56 30 53Z', c) + L('M34 51L20 59L18.5 76L11.5 77', c, 8.4) + L('M41 51L47 67L61 78L58 84', c, 8.4) + L('M30.5 28L16 38L6.5 32', c, 6) + L('M43 28L54 41L67 46', c, 6) +
      C(83, 27, 7.8, c) + P('M77.5 38Q83 34.5 88.5 38L98 65Q84 70 72 65Z', c) + L('M79 65L69.5 75L64.5 87L59.5 86.5', c, 6.4) + L('M89 65L95 77L106 82', c, 6.4) + L('M78.5 41L67 46', c, 5) + L('M88 41L99 50L107 45', c, 5);
  }],
  velo: [100, 62, function (c) {
    return A(20, 42, 17, c, 4) + A(80, 42, 17, c, 4) + L('M20 42L46 43L34 13M20 42L37 21L68 18M46 43L68.5 24M80 42L66 9', c, 4) + L('M26 11.5H41', c, 5.6) + L('M66 9L74 5.5Q82 6 80 13', c, 3.8) + C(46, 43, 5, c) + L('M46 43L50.5 53.5H56', c, 3.4);
  }],
  cycliste: [100, 100, function (c) {
    return A(20, 80, 16.5, c, 4) + A(80, 80, 16.5, c, 4) + L('M20 80L45 81L36 55M20 80L38 60L68 57M45 81L69 62M80 80L67 50', c, 3.8) + L('M67 50L75 47', c, 3.8) + L('M29 53.5H43', c, 5) +
      C(56, 10, 8.4, c) + P('M46 21Q53 17 59 23Q61 28 57 33L46 53Q38 56 32 50Q31 44 35 38Z', c) + L('M54 25L60 40L74 46', c, 6.2) + L('M39 50L58 62L52 86L58 89', c, 7.6);
  }],
  voitureFace: [100, 78, function (c, b) {
    return P('M13 34L23.5 9Q26 3 32.5 3H67.5Q74 3 76.5 9L87 34Q96 37 96 46V62Q96 65 93 65H7Q4 65 4 62V46Q4 37 13 34ZM24.5 32H75.5L68.5 13Q67.8 11 65.5 11H34.5Q32.2 11 31.5 13Z', c, 'fill-rule="evenodd"') +
      C(18, 48, 6, b) + C(82, 48, 6, b) + R(9, 60, 17, 17, c, 3.5) + R(74, 60, 17, 17, c, 3.5) + R(35, 46, 30, 4, b, 2);
  }],
  voiture: [100, 40, function (c, b) {
    return P('M2.5 27Q2.5 20 10 18.8L23 16.8L36 4.8Q38.5 2.6 42.5 2.6H64Q68 2.6 71 5.4L83 16.4L92.5 18Q98 19.4 98 26V30Q98 33.4 94.5 33.4H5.5Q2.5 33.4 2.5 30ZM30.5 16.4H51V7.2H42.5Q40.6 7.2 39 8.6ZM55 16.4H75.5L67.8 8.6Q66.4 7.2 64 7.2H55Z', c, 'fill-rule="evenodd"') +
      C(22, 31, 10, b) + C(78, 31, 10, b) + C(22, 31.4, 7.6, c) + C(78, 31.4, 7.6, c) + C(22, 31.4, 2.6, b) + C(78, 31.4, 2.6, b);
  }],
  moto: [100, 64, function (c, b) {
    return A(19, 46, 13.5, c, 6) + A(81, 46, 13.5, c, 6) + L('M81 46L67 13L58 10', c, 4.6) + C(72.5, 20, 5.4, c) + P('M38 25Q44 14 58 16Q67 18 68.5 24L62 33H42Z', c) + P('M7 23Q20 18 38 25L43 33L26 34Q17 30 7 27Z', c) +
      R(38, 33, 24, 19, c, 5) + L('M60 34L69 24', c, 4.6) + L('M19 46L42 42', c, 5) + L('M48 52H22', c, 5) + C(19, 46, 3.5, c) + C(81, 46, 3.5, c) + LB('M42 38.5H57M42 43H57', b, 1.6);
  }],
  cyclo: [100, 70, function (c, b) {
    return A(19, 52, 14, c, 4.6) + A(81, 52, 14, c, 4.6) + L('M81 52L66 11', c, 4.4) + L('M66 11L57 8M66 11Q72 7 76 11', c, 4) + C(73, 23, 4.6, c) + P('M20 23Q30 18 42 22Q43 26 40 28H22Z', c) + L('M32 27L42 50', c, 4.6) +
      P('M34 34Q46 44 56 39L69 25L72 33L60 49Q54 58 42 57L30 53Z', c) + L('M19 52L42 53', c, 4.6) + C(46, 52, 7.5, c) + C(46, 52, 2.6, b) + L('M46 52L41 63H36', c, 3.2) + P('M4 40Q18 27 34 40L32 43Q18 33 7 43Z', c);
  }],
  camion: [100, 62, function (c, b) {
    return R(35, 3, 63, 44, c, 1.5) + P('M3 47V29Q3 26 5.5 24.5L11 11.5Q12.2 9 15 9H33V47ZM10.5 25H25V14.5H15.6Z', c, 'fill-rule="evenodd"') + R(3, 43, 95, 8, c, 1.5) +
      C(19, 50, 11, b) + C(79, 50, 11, b) + C(19, 51, 8.6, c) + C(79, 51, 8.6, c) + C(19, 51, 3, b) + C(79, 51, 3, b);
  }],
  camionFace: [70, 100, function (c, b) {
    return P('M5 5Q5 2 8 2H62Q65 2 65 5V74H5Z', c) + R(3, 70, 64, 13, c, 2) + R(8, 82, 13, 16, c, 3) + R(49, 82, 13, 16, c, 3) + LB('M9 73.5H61', b, 1.8);
  }],
  bus: [100, 46, function (c, b) {
    var s = '', i; for (i = 0; i < 5; i++) s += 'M' + (17 + i * 14) + ' 8H' + (28.5 + i * 14) + 'V19H' + (17 + i * 14) + 'Z';
    return P('M2 13Q2.5 3 11 3H92Q98 3 98 9V35Q98 38 95 38H5Q2 38 2 35ZM7 20H13.5V8H11Q7.6 8 7.2 13ZM87 8V19H94V9.5Q94 8 92.5 8Z' + s, c, 'fill-rule="evenodd"') +
      LB('M3 26H97', b, 1.5) + C(24, 37, 9.4, b) + C(76, 37, 9.4, b) + C(24, 37.4, 7, c) + C(76, 37.4, 7, c) + C(24, 37.4, 2.4, b) + C(76, 37.4, 2.4, b);
  }],
  tram: [110, 54, function (c, b) {
    var s = '', i; for (i = 0; i < 5; i++) s += 'M' + (23 + i * 13.4) + ' 22.5H' + (33.4 + i * 13.4) + 'V32H' + (23 + i * 13.4) + 'Z';
    return LB('M14 2H96M0 52H110', c, 2) + L('M50 17L60 10L50 2.5', c, 2.2) + R(44, 15.5, 20, 3, c) + P('M3 38L11 21Q12.4 18 16 18H94Q97.6 18 99 21L107 38V43Q107 46 104 46H6Q3 46 3 43ZM11 32H19.5V22.5H16Q15 22.5 14.5 23.8ZM90.5 32H99L95.5 23.8Q95 22.5 94 22.5H90.5Z' + s, c, 'fill-rule="evenodd"') +
      R(16, 45, 24, 5, c, 2) + R(70, 45, 24, 5, c, 2) + LB('M4 38.5H106', b, 1.4);
  }],
  tracteur: [100, 74, function (c, b) {
    return P('M8 30Q8 27 11 27H49V22H54L58 40V52H20L8 44Z', c) + L('M22 27V14', c, 4) + C(17, 58, 14, b) + C(17, 58, 12, c) + C(17, 58, 4, b) + C(72, 47, 27, b) + C(72, 47, 24.6, c) + C(72, 47, 13.5, b) + C(72, 47, 7, c) +
      C(66, 7, 6, c) + P('M60 15Q66 12 71 16L73 34Q66 37 59 33Z', c) + L('M62 18L52 26L46 24', c, 4) + L('M50 28L43 19', c, 2.6) + L('M62 33L50 35L48 44', c, 5.4);
  }],
  vache: [104, 72, function (c) {
    return P('M25 16C30 13 36 15 44 16C58 18 72 14 84 14Q93 14 95 22Q97 30 93 38Q91 42 92 50L93 69H86L84 50Q81 44 77 43L76 47Q70 51 65 45Q52 47 42 43L41 52L43 69H36L33 51Q26 44 24 33L16 35L9 36Q3 36 3.5 31L10 17Q12 13 17 14Z', c) +
      P('M75 42L72 54L74 69H67.5L66 53L67 44ZM45 43L51 54L50 69H44L43 55Z', c) + L('M94 18Q100 22 99.5 34L100 46', c, 2.4) + C(100, 47, 2.8, c) + P('M17 15Q8 14 6.5 5Q12 10 20 9.5L25 5Q25.5 12 21 16Z', c) + P('M22 15L31 11Q31 18 24 20Z', c);
  }],
  cerf: [104, 92, function (c) {
    return P('M24 33L34 28Q40 31 45 39Q58 41 72 47Q84 49 92 57L99 55Q100 61 94 64L92 67L102 85L97 88L84 71Q74 71 66 66Q56 67 47 62L34 63L20 71L17 67L30 57L41 53Q35 48 32 41L23 42Q16 43 15 39Q17 35 24 33Z', c) +
      P('M88 66L93 78L89 90L84.5 89L87 78L80 69ZM44 60L30 72L27 82L22.5 81L25 69L40 57Z', c) + P('M33 30L42 26Q42 32 36 34Z', c) + L('M31 30Q34 20 27 8M31 22L20 17M31.5 16L38 9M29 13L22 9', c, 3) + L('M34 29Q41 21 39 6M39 19L48 13M40 12L46 5', c, 3);
  }],
  cavalier: [104, 104, function (c) {
    return P('M20 25L24 30Q34 34 39 47Q56 52 72 46Q86 44 92 54Q97 58 98 70L97 82Q92 78 92 70Q91 64 89 62L88 72L95 82L92 100H86L87 84L78 74Q75 71 73 67Q60 71 48 68L47 82L50 100H44L40 82L37 67Q31 62 29 47L23 44L15 52Q10 53 8 47L15 33Z', c) +
      L('M37 63L24 66L21 79L17 80', c, 5.6) + L('M81 70L73 82L78 95L74 97', c, 5.6) + C(57, 11, 7, c) + P('M47.5 8.5Q57 -1.5 66 8.5L67 10.5H46Z', c) + P('M51 21Q57 17 63 21Q66 32 64 47H50Q49 32 51 21Z', c) + L('M53 24L45 35L36 37', c, 4.8) + L('M57 45L49 56L52 70L46.5 71', c, 6.4);
  }],
  loco: [104, 88, function (c, b) {
    return LB('M0 85H104', c, 3.4) + R(17, 44, 50, 19, c, 6) + P('M20 45V35L16 27H33L29 35V45Z', c) + P('M42 45V39Q42 34 47 34Q52 34 52 39V45Z', c) + P('M61 33H60V28H97V33H94V72H61ZM69 48H86V37H69Z', c, 'fill-rule="evenodd"') + R(14, 62, 80, 7, c) + P('M4 79L16 63H22V79Z', c) +
      C(29, 75, 7.6, c) + C(51, 71, 11.6, c) + C(77, 71, 11.6, c) + C(29, 75, 2.4, b) + C(51, 71, 3.6, b) + C(77, 71, 3.6, b) + LB('M51 76H77', b, 2) +
      C(26, 18, 5.4, c) + C(34, 12, 7.4, c) + C(46, 10, 8.4, c) + C(58, 6.8, 6, c) + C(67, 8, 4, c);
  }],
  barriere: [104, 66, function (c) {
    var s = '', i; for (i = 0; i < 7; i++) s += 'M' + (4 + i * 14.4) + ' 64V11L' + (9 + i * 14.4) + ' 3L' + (14 + i * 14.4) + ' 11V64Z';
    return P(s, c) + R(0, 18, 104, 7, c) + R(0, 45, 104, 7, c);
  }],
  caravane: [100, 56, function (c, b) {
    return P('M14 40V15Q14 4 26 4H70Q92 4 94 24V40Q94 43 91 43H17Q14 43 14 40ZM24 24H44V13H28Q24 13 24 17ZM68 38H82V13H68Z', c, 'fill-rule="evenodd"') + L('M15 40H3', c, 3.6) + L('M8 40V48', c, 3.4) + C(52, 43, 10.6, b) + C(52, 44, 8.4, c) + C(52, 44, 2.8, b);
  }],
  klaxon: [100, 56, function (c) {
    return P('M4 4Q9 4 11 9L40 20H78V36H40L11 47Q9 52 4 52Z', c) + P('M78 17H84Q97 20 97 28Q97 36 84 39H78Z', c);
  }],
  essieu: [100, 34, function (c) { return R(14, 13, 72, 8, c) + R(4, 1, 15, 32, c, 4) + R(81, 1, 15, 32, c, 4) + C(50, 17, 10.5, c); }],
  chaines: [70, 100, function (c, b) {
    var s = '', i, a, y; for (i = 0; i < 7; i++) { y = 13 + i * 12.4; a = 5 * Math.sin(i * Math.PI / 6); s += L('M' + r2(41 + a) + ' ' + y + 'L' + r2(58 + a) + ' ' + (y + (i - 3) * 0.8), b, 2.6); s += C(r2(61 + a), y + (i - 3) * 0.8, 2.6, c) + C(r2(38 + a), y, 2.4, b); }
    return P('M27 3H44Q66 14 66 50Q66 86 44 97H27Z', c) + '<ellipse cx="27" cy="50" rx="23" ry="47" fill="' + c + '" stroke="' + b + '" stroke-width="2.6"/><ellipse cx="26" cy="50" rx="13" ry="31" fill="' + b + '"/><ellipse cx="26" cy="50" rx="17.6" ry="38.5" fill="none" stroke="' + b + '" stroke-width="2.4" stroke-dasharray="5 3.4"/>' + s;
  }],
  pneu: [70, 100, function (c, b) {
    var s = '', i; for (i = 0; i < 9; i++) s += LB('M' + r2(43 + 5 * Math.sin((i + 0.5) * Math.PI / 9)) + ' ' + (10 + i * 10) + 'L' + r2(50 + 7 * Math.sin((i + 0.5) * Math.PI / 9)) + ' ' + (5.5 + i * 10) + 'L' + r2(58 + 8 * Math.sin((i + 0.5) * Math.PI / 9)) + ' ' + (10 + i * 10), b, 3.2);
    return P('M27 3H44Q66 14 66 50Q66 86 44 97H27Z', c) + s + '<ellipse cx="27" cy="50" rx="23" ry="47" fill="' + c + '" stroke="' + b + '" stroke-width="2.4"/><ellipse cx="26" cy="50" rx="13" ry="30" fill="' + b + '"/><ellipse cx="26" cy="50" rx="6" ry="15" fill="' + c + '"/>';
  }],
  fauteuil: [80, 100, function (c) {
    return C(31, 10, 8.6, c) + L('M31.5 25L34 53H58L67 80L75 77', c, 8.6) + L('M33 37H52', c, 6.4) + L('M24 45Q9 54 11 71Q15 91 35 92Q51 92 57 76', c, 6.6);
  }],
  pompe: [80, 100, function (c, b) {
    return P('M12 12Q12 4 20 4H44Q52 4 52 12V88H12ZM20 34H44V14Q44 12 42 12H22Q20 12 20 14Z', c, 'fill-rule="evenodd"') + R(7, 86, 50, 10, c, 2) + L('M52 50H58Q63 50 63 56V72Q63 79 68.5 79Q74 79 74 72V32L62 18', c, 5) + P('M66 26H77V38H70Q66 38 66 33Z', c);
  }],
  prise: [100, 56, function (c, b) {
    return L('M25 40Q23 15 48 13Q64 12 74 27L90 31Q95 33 94 43H84M66 43H48M30 43H25', c, 5) + A(39, 44, 6.6, c, 5) + A(75, 44, 6.6, c, 5) + L('M25 32Q20 25 14 28', c, 3.6) + P('M15 33L6 29Q4 24 8 20L14 18Z', c) + L('M5 23L0 25M8 17L4 15', c, 2.6);
  }],
  couverts: [90, 100, function (c, b) {
    return G('rotate(45 45 50)', '<ellipse cx="45" cy="15" rx="12" ry="17" fill="' + c + '"/>' + L('M45 30V104', c, 8)) + G('rotate(-45 45 50)', L('M45 34V104', c, 8) + P('M31 -4H36V16H42V-4H48V16H54V-4H59V22Q59 36 45 38Q31 36 31 22Z', b, 'stroke="' + b + '" stroke-width="5"') + P('M31 -4H36V16H42V-4H48V16H54V-4H59V22Q59 36 45 38Q31 36 31 22Z', c));
  }],
  lit: [100, 62, function (c, b) {
    return R(3, 4, 7, 56, c, 2.5) + R(90, 26, 7, 34, c, 2.5) + R(6, 40, 88, 9, c) + C(22, 26, 7.4, c) + P('M33 37V28Q33 20 41 20H76Q88 21 89 37Z', c) + R(12, 34.6, 78, 3, b);
  }],
  telephone: [100, 80, function (c) {
    return P('M9 13Q22 1 32 7L38 24Q39 29 34 31L29 34Q35 50 52 55L57 50Q60 46 65 48L81 56Q87 66 73 77Q60 84 38 67Q14 48 9 13Z', c);
  }],
  disque: [60, 76, function (c, b) {
    return R(0, 0, 60, 76, c, 4) + P('M22 12H38L30 36Z', b) + P('M10 42Q30 60 50 42L52 52Q30 74 8 52Z', b);
  }],
  parcmetre: [50, 80, function (c, b) {
    return P('M4 12Q4 2 25 2Q46 2 46 12L39 52Q38 55 35 55H32V78H18V55H15Q12 55 11 52ZM12 24H38L40 12Q38 8 25 8Q12 8 10 12Z', c, 'fill-rule="evenodd"');
  }],
  arche: [100, 90, function (c, b) {
    var s = '', i, a; for (i = 1; i < 10; i++) { a = Math.PI * i / 10; s += 'M' + r2(50 - 25 * Math.cos(a)) + ' ' + r2(50 - 25 * Math.sin(a)) + 'L' + r2(50 - 50 * Math.cos(a)) + ' ' + r2(50 - 50 * Math.sin(a)); }
    return P('M3 88V50A47 47 0 0 1 97 50V88H74V50A24 24 0 0 0 26 50V88Z', c) + LB(s + 'M2 50H27M73 50H98M2 69H27M73 69H98', b, 3);
  }],
  autoroute: [100, 100, function (c, b) {
    return P('M31 3H45L43 27H25ZM69 3H55L57 27H75Z', c) + P('M0 34H100V42H94V50H86V42H14V50H6V42H0Z', c) + P('M22 50H42L39 98H7ZM78 50H58L61 98H93Z', c);
  }],
  depanneuse: [150, 60, function (c, b) {
    return P('M4 44V28L10 14H28V30H70V44Z', c) + P('M11 27H22V18H14Z', b) + R(14, 8, 9, 5, c, 2) + L('M50 31L70 10L78 16M50 31L70 18', c, 4) + L('M78 16V23', c, 2.6) + C(16, 45, 9, b) + C(56, 45, 9, b) + C(16, 46, 7, c) + C(56, 46, 7, c) + C(16, 46, 2.2, b) + C(56, 46, 2.2, b) +
      G('translate(78 13) rotate(14) scale(.7)', PIC.voiture[2](c, b));
  }],
  chateau: [100, 92, function (c, b) {
    return P('M6 90V22H12V30H18V22H24V30H30V22H36V44H42V36H47V44H53V36H58V44H64V22H70V30H76V22H82V30H88V22H94V90H60V72Q60 60 50 60Q40 60 40 72V90Z', c) + R(18, 44, 6, 14, b, 3) + R(76, 44, 6, 14, b, 3) + L('M21 21V4', c, 2.6) + P('M21 3L37 8L21 13Z', c);
  }],
  ouvrier: [100, 96, function (c) {
    return C(43, 10, 8.6, c) + P('M36 23Q43 17 51 23L63 44Q64 53 56 57Q47 58 43 51L34 32Q33 26 36 23Z', c) + L('M49 54L38 70L40 91H32', c, 8.6) + L('M57 53L67 70L68 91H60', c, 8.6) + L('M40 27L27 41L38 52', c, 6.2) + L('M49 27L40 40L30 44', c, 6.2) + L('M14 33L42 58', c, 3.8) + P('M3 21L16 26L19 37L9 40Q3 34 3 21Z', c) + P('M70 93Q78 72 86 76Q97 80 99 93Z', c);
  }]
};
/* pictogramme centré en (x, y), largeur l ; r rotation, m miroir */
function pic(n, x, y, l, c, b, r, m) {
  var p = PIC[n], s = l / p[0];
  return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + r2(s * 1000) / 1000 * (m ? -1 : 1) + ' ' + r2(s * 1000) / 1000 + ') translate(' + (-p[0] / 2) + ' ' + (-p[1] / 2) + ')">' + p[2](c || NOIR, b || BLANC) + '</g>';
}
function eau(x1, x2, y, c) {
  var s = '', i, x; for (i = 0; i < 3; i++) { s += 'M' + x1 + ' ' + (y + i * 4.4); for (x = x1; x < x2 - 1; x += 6) s += 'q1.5 -2.4 3 0t3 0'; }
  return L(s, c, 1.5);
}

/* ---------- morceaux communs ---------- */
function feu3(x, y, r, pas, on) { /* boîtier de feux miniature */
  return R(x - r - 2.6, y - pas - r - 2.6, 2 * r + 5.2, 2 * pas + 2 * r + 5.2, NOIR, r + 1.6) + C(x, y - pas, r, '#e02a22') + C(x, y, r, '#ffc81e') + C(x, y + pas, r, '#15994a');
}
function virage() { return L('M37 75V72Q37.5 56 53 51.5', NOIR, 8.4, 'm') + pointe(66.5, 48, 74, 14.5, 9.4, NOIR); }
function virages() { return L('M39 75V68Q39 62 45 60L50 58.4Q56 56.4 56 50V48', NOIR, 8, 'm') + pointe(56, 35, 0, 14.5, 8.8, NOIR); }
function bordG() { return P('M29 74.5V62L38.4 53V41H45.8V56L36.8 64.6V74.5Z', NOIR); }
function bordDroitG() { return R(37.6, 41, 7.8, 33.5, NOIR); }
function retrecie() { return bordG() + miroir(bordG()); }
function retrecieD() { return bordDroitG() + miroir(bordG()); }
function pietonPassage(c) {
  return P('M22 77L27 64H32.5L28.5 77ZM35 77L38 64H43.5L41.5 77ZM48 77L48.6 64H54L54.6 77ZM61 77L59 64H64.5L67.5 77ZM74 77L69.6 64H75L80 77Z', c || NOIR) + pic('pieton', 50, 51, 25.5, c || NOIR);
}
function dosAne(y) { return P('M20 ' + y + 'Q33 ' + (y - 2) + ' 39 ' + (y - 8) + 'Q50 ' + (y - 17) + ' 61 ' + (y - 8) + 'Q67 ' + (y - 2) + ' 80 ' + y + 'V' + (y + 4) + 'H20Z', NOIR); }
function glisse() { return pic('voitureFace', 52, 46, 25, NOIR, 'none', 12) + L('M42 58Q33 61 38 66Q46 70 37 75.5M60 60Q52 64 58 68Q70 71 69 75.5', NOIR, 3.4); }
function passageC(x) { return P('M50 11L91 88H9Z', BLANC, 'stroke="' + BLANC + '" stroke-width="3" stroke-linejoin="round"') + x; }
function bfleche(d, tetes, w) { return L(d, BLANC, w || 9.4, 'm') + L(tetes, BLANC, w || 9.4, 'm'); }
function hautB(x, y1, y2, c, ep) { return fleche(x, y1, x, y2, ep || 7, 14, 9.4, c || BLANC); }
function nombre(v, t, f, max) { return T(v, 50, 50, t, { f: f, max: max }); }
function ancre(v, d) { return v || d; }
function unite(v, d) { return String(v || d).replace(/(\d)\s*([a-zA-Z%])/, '$1 $2'); }
function ondes(x, y, r, n, pas, c, w) { var s = '', i, k; for (i = 0; i < n; i++) { k = r + i * pas; s += 'M' + r2(x + k * 0.62) + ' ' + r2(y - k * 0.78) + 'A' + k + ' ' + k + ' 0 0 1 ' + r2(x + k * 0.62) + ' ' + r2(y + k * 0.78); } return LB(s, c, w); }
function p30(v, n) { return T(v, 50, 50, n ? 40 : 50, { max: 50, f: NOIR }); }
function disqueVitesse(v, fin) { return rond(fin ? ARGENT : ROUGE) + C(50, 50, 33, BLANC) + p30(v); }
function disqueStat(fin) { return rond(fin ? ARGENT : ROUGE) + C(50, 50, 32.5, fin ? NOIR : BLEU) + LB('M27 27L73 73', fin ? ARGENT : ROUGE, 8); }
function finZone(t, y) { return T('FIN', 17.6, t, 11, { max: 18 }) + T('DE', 33, t + 1.4, 5.8, { max: 9 }) + T('ZONE', 54.4, t, 11, { max: 31 }); }
function bandeZone(y1, y2) { return P('M6 ' + (y1 - 9) + 'L72 ' + (y2 - 9) + 'V' + (y2 + 9) + 'L6 ' + (y1 + 9) + 'Z', NOIR); }
function montagnes() { return L('M20 22L31 11L36 16L42 8L58 22M36 16L40 20M42 8L45 14L43 18', NOIR, 2.2); }
function hivernal() { return pic('chaines', 23.5, 71, 25) + pic('pneu', 56, 71, 25); }
function rencontre() { return pic('voitureFace', 42, 19, 24, BLANC, BLEU) + pic('cycliste', 74, 37, 33, BLANC, BLEU) + pic('pieton', 28, 61, 33, BLANC) ; }
function verte() { return P('M8 9H52Q92 20 92 60V91H30Q46 62 34 46Q26 34 12 28Q8 20 8 9Z', '#2f9e44') + pic('pieton', 42, 28, 17, BLANC) + pic('cycliste', 67, 67, 36, BLANC); }
function voieRabat(x) { return LB('M' + x + ' 86V62L' + (x + 17) + ' 44', BLANC, 7); }
function cartouche(t, f, c) { var l = Math.max(64, largeur(t, 28, 1.5) + 26); return svg('0 0 ' + r2(l) + ' 42', R(0.4, 0.4, l - 0.8, 41.2, GRIS, 6.6) + R(1, 1, l - 2, 40, BLANC, 6) + R(3, 3, l - 6, 36, f, 4.4) + T(t, l / 2, 21, 28, { f: c, e: 1.5 })); }
function direction(t, f, c, ital) {
  var l = Math.min(230, Math.max(120, largeur(t, 27) + 58)), d = 'M4 4H' + r2(l - 27) + 'L' + r2(l - 4) + ' 28L' + r2(l - 27) + ' 52H4Z', j = 'stroke-linejoin="round"';
  return svg('0 0 ' + r2(l) + ' 56', P(d, GRIS, 'stroke="' + GRIS + '" stroke-width="7.4" ' + j) + P(d, c === NOIR ? NOIR : BLANC, 'stroke="' + BLANC + '" stroke-width="6.4" ' + j) + P(d, c === NOIR ? NOIR : BLANC, 'stroke="' + (c === NOIR ? NOIR : BLANC) + '" stroke-width="1.6" ' + j) +
    P('M6.4 6.4H' + r2(l - 28) + 'L' + r2(l - 7.4) + ' 28L' + r2(l - 28) + ' 49.6H6.4Z', f, j) + T(t, (l - 17) / 2, 28, 27, { f: c, i: ital, max: l - 44 }));
}
function agglo(nom, fin) {
  var t = String(nom).toUpperCase(), lg = t.length > 14 ? decoupe(t) : [t], l, h, x = '';
  l = Math.min(250, Math.max(130, Math.max.apply(null, lg.map(function (s) { return largeur(s, 28, 2.5); })) + 40)); h = lg.length > 1 ? 90 : 58;
  lg.forEach(function (s, i) { x += T(s, l / 2, lg.length > 1 ? 30 + i * 31 : 29, 28, { e: 2.5, max: l - 34 }); });
  l = r2(l);
  return svg('0 0 ' + l + ' ' + h, R(0.4, 0.4, l - 0.8, h - 0.8, GRIS, 7) + R(1, 1, l - 2, h - 2, BLANC, 6.4) + R(3, 3, l - 6, h - 6, fin ? NOIR : ROUGE, 5) + R(fin ? 6 : 8.4, fin ? 6 : 8.4, l - (fin ? 12 : 16.8), h - (fin ? 12 : 16.8), BLANC, 2.5) + x +
    (fin ? P('M6 ' + (h - 14) + 'V' + (h - 6) + 'H' + 26 + 'L' + (l - 6) + ' 14V6H' + (l - 26) + 'Z', ROUGE) : ''));
}
function decoupe(t) { /* coupe un nom long en deux lignes à l'espace ou au trait d'union le plus central */
  var i, b = -1, c; for (i = 1; i < t.length - 1; i++) { c = t.charAt(i); if ((c === ' ' || c === '-') && (b < 0 || Math.abs(i - t.length / 2) < Math.abs(b - t.length / 2))) b = i; }
  return b < 0 ? [t] : [t.slice(0, t.charAt(b) === '-' ? b + 1 : b), t.slice(b + 1)];
}
function poteau(x, y1, y2, l, c) { return R(x - l / 2, y1, l, y2 - y1, GRIS, 3) + R(x - l / 2 + 0.8, y1 + 0.8, l - 1.6, y2 - y1 - 1.6, c || BLANC, 2.4); }
function balise(bandes) {
  var i = ++uid, g = 'pjv' + i;
  return svg('0 0 50 110', '<defs><linearGradient id="' + g + '"><stop offset="0" stop-color="#cfd4d8"/><stop offset=".35" stop-color="#fff"/><stop offset=".7" stop-color="#f4f6f7"/><stop offset="1" stop-color="#b7bdc3"/></linearGradient></defs><ellipse cx="25" cy="104" rx="20" ry="4.4" fill="' + ACIER + '"/>' +
    '<path d="M12 103V12Q12 5 25 5Q38 5 38 12V103Q25 109 12 103Z" fill="url(#' + g + ')" stroke="' + GRIS + '" stroke-width="1.3"/>' + bandes);
}
function bandeBal(y, h, c) { return '<path d="M12.6 ' + y + 'Q25 ' + (y + 5) + ' 37.4 ' + y + 'V' + (y + h) + 'Q25 ' + (y + h + 5) + ' 12.6 ' + (y + h) + 'Z" fill="' + c + '" stroke="' + (c === ROUGE ? '#a81814' : ACIER) + '" stroke-width=".9"/>'; }
function boitier(n, x, large) { /* n feux verticaux */
  var h = n * 34 + 8; return svg((large ? '-16 0 76 ' : '0 0 44 ') + h, R(1, 1, 42, h - 2, ACIER, 10) + R(2.4, 2.4, 39.2, h - 4.8, '#0f1011', 8.8) + x);
}
var FEUX = { rouge: ['#ff2d22', '#4a1512'], orange: ['#ffab12', '#4a3410'], vert: ['#17c964', '#0e3d22'] };
function lampe(y, c, on) { return C(22, y, 14.4, '#2b2e31') + C(22, y, 13.2, FEUX[c][on ? 0 : 1]) + (on ? '<ellipse cx="18" cy="' + (y - 6) + '" rx="5" ry="3.2" fill="#fff" opacity=".45"/>' : ''); }
function rayons(y, c) { return L('M-3 ' + y + 'H-11M-2 ' + (y - 10) + 'L-9 ' + (y - 14) + 'M-2 ' + (y + 10) + 'L-9 ' + (y + 14) + 'M47 ' + y + 'H55M46 ' + (y - 10) + 'L53 ' + (y - 14) + 'M46 ' + (y + 10) + 'L53 ' + (y + 14), c, 3.2); }
function r11(on) { return boitier(3, lampe(21, 'rouge', on === 'rouge') + lampe(55, 'orange', on === 'orange') + lampe(89, 'vert', on === 'vert')); }
function carreNoir(x) { return svg('0 0 100 100', R(0.6, 0.6, 98.8, 98.8, ACIER, 9) + R(3, 3, 94, 94, '#0f1011', 7) + x); }
function empile(haut, bas, hb) { return svg('0 0 100 ' + (91 + hb), haut + G('translate(0 91)', bas)); }
function panoDist(t1, t2) { return R(14.4, 0.4, 71.2, t2 ? 37.2 : 24.2, GRIS, 5) + R(15, 1, 70, t2 ? 36 : 23, BLANC, 4.6) + R(16.6, 2.6, 66.8, t2 ? 32.8 : 19.8, 'none', 3.6, 'stroke="' + NOIR + '" stroke-width="1.4"') + (t2 ? T(t1, 50, 11.8, 15, { e: 1, max: 58 }) + T(t2, 50, 26.6, 15, { max: 58 }) : T(t1, 50, 12.6, 15.5, { max: 58 })); }

/* ---------- dessins par code : function(valeur) ---------- */
var D = {
  /* danger */
  A1a: function () { return danger(virage()); },
  A1b: function () { return danger(miroir(virage())); },
  A1c: function () { return danger(virages()); },
  A1d: function () { return danger(miroir(virages())); },
  A2a: function () { return danger(P('M22 74V67Q29 66 32.5 61Q38 54 43.5 61Q47 65.5 50 65.5Q53 65.5 56.5 61Q62 54 67.5 61Q71 66 78 67V74Z', NOIR)); },
  A2b: function () { return danger(dosAne(70)); },
  A3: function () { return danger(retrecie()); },
  A3a: function () { return danger(retrecieD()); },
  A3b: function () { return danger(miroir(retrecieD())); },
  A4: function () { return danger(glisse()); },
  A6: function () { return danger(P('M19.5 75.5L25.5 65H37V75.5ZM80.5 75.5L74.5 65H66V75.5Z', NOIR) + P('M35.5 60.5L58 37.5L63.5 43L41.5 65H35.5Z', NOIR) + eau(38.5, 65, 67.5, NOIR)); },
  A7: function () { return danger(pic('barriere', 50, 62.5, 41)); },
  A8: function () { return danger(pic('loco', 51, 57, 46)); },
  A9: function () { return danger(pic('tram', 50, 62.5, 54)); },
  A13a: function () { return danger(pic('enfants', 50.5, 58.5, 43)); },
  A13b: function () { return danger(pietonPassage()); },
  A14: function () { return danger(P('M44 37Q44 29.5 50 29.5Q56 29.5 56 37L53 61H47Z', NOIR) + C(50, 69.5, 4.9, NOIR)); },
  A15a: function () { return danger(pic('vache', 50.5, 60, 43)); },
  A15b: function () { return danger(pic('cerf', 50, 57, 42)); },
  A15c: function () { return danger(pic('cavalier', 50, 55, 39)); },
  A16: function (v) { return danger(P('M20.5 75.5L31 57L80 75.5Z', NOIR) + pic('voiture', 53.4, 58.9, 31, NOIR, BLANC, 20.6) + T(unite(v, '10 %').replace(' ', '\u00a0'), 40.5, 70.6, 10, { f: BLANC, max: 22 })); },
  A17: function () { return danger(feu3(50, 54, 5.6, 13)); },
  A18: function () { return danger(fleche(41, 41, 41, 74, 7, 13, 8, NOIR) + fleche(59, 74, 59, 41, 7, 13, 8, NOIR)); },
  A19: function () { return danger(P('M55 30L58 38L56 44L62 50L60 57L66 63L64 69L68 75.5H82L56.4 30.5Z', NOIR) + P('M52 37L48.6 39.6L51 43L54 41ZM50 48L45 49.4L46 54.4L51 53.6ZM55 58L49.6 58L48.6 63L54 64.6L57 61.6ZM41 57.6L37 60L39.4 64L43.4 62ZM46 68L39.4 68.6L38.4 74L45.4 75.5L49 72ZM33 68L28.6 70L30.6 74.6L35 73ZM57 69L52.6 71L54.6 75.5L60 74.4Z', NOIR)); },
  A20: function () { return danger(P('M20 75.5L28.6 60.5H47V75.5Z', NOIR) + pic('voiture', 52.8, 58.4, 28, NOIR, BLANC, 24) + eau(50.5, 78, 69, NOIR)); },
  A21: function () { return danger(pic('cycliste', 50, 54, 40)); },
  A24: function () { return danger(L('M64 75V46', ROUGE, 3.2) + P('M63 45.6V60.4L31 68L29.6 62.4Z', BLANC, 'stroke="' + ROUGE + '" stroke-width="1.6" stroke-linejoin="round"') + P('M56.8 48.8L63 45.6V60.4L56.8 61.9ZM44.6 55L50.8 51.8V63.3L44.6 64.8ZM32.4 61L38.6 57.8V66.2L32.4 67.7Z', ROUGE)); },
  /* priorité */
  AB1: function () { return danger(L('M36.6 42.6L63.4 72.4M63.4 42.6L36.6 72.4', NOIR, 9.4, 'm')); },
  AB2: function () { return danger(P('M50 32L58 44H54.6V74.5H45.4V44H42Z', NOIR) + R(33.5, 56, 33, 5, NOIR)); },
  AB3a: function () { return svg('0 0 100 90', cedez()); },
  AB3b: function (v) { return empile(cedez(), panoDist(unite(v, '150 m')), 25); },
  AB4: function () { var o = 'M31 4.5H69L95.5 31V69L69 95.5H31L4.5 69V31Z', j = 'stroke-linejoin="round" '; return svg('0 0 100 100', P(o, GRIS, j + 'stroke="' + GRIS + '" stroke-width="7.4"') + P(o, BLANC, j + 'stroke="' + BLANC + '" stroke-width="6.2"') + P('M32 7H68L93 32V68L68 93H32L7 68V32Z', ROUGE) +
    '<text x="50" y="63" ' + FONTE + ' font-size="37" font-weight="800" text-anchor="middle" textLength="75" lengthAdjust="spacingAndGlyphs" fill="#fff">STOP</text>'); },
  AB5: function (v) { return empile(cedez(), panoDist('STOP', unite(v, '150 m')), 38); },
  AB6: function () { return losange(''); },
  AB7: function () { return losange(LB('M28.5 71.5L71.5 28.5', NOIR, 17)); },
  AB25: function () { var a = L('M58.9 45.6A14.8 14.8 0 0 0 43 47.6', NOIR, 5.4, 'm') + pointe(37.6, 52.8, -133, 11, 7.6, NOIR); return danger(a + G('rotate(120 50 58.6)', a) + G('rotate(240 50 58.6)', a)); },
  B15: function () { return interdit(fleche(38, 27, 38, 75, 9.4, 18, 11.4, NOIR) + fleche(63, 72, 63, 28, 6, 14, 8.6, ROUGE), 33.5); },
  C18: function () { return carre(fleche(29, 14, 29, 86, 8, 18, 11, ROUGE) + fleche(66, 86, 66, 14, 14, 27, 19, BLANC)); },
  /* interdiction */
  B0: function () { return interdit('', 32); },
  B1: function () { return svg('0 0 100 100', rond(ROUGE) + R(14, 41.5, 72, 17, BLANC)); },
  B2a: function () { return interdit(L('M61 72V52Q61 42 51 42H42', NOIR, 9, 'm') + pointe(25, 42, -90, 18, 11.4, NOIR) + barreInt()); },
  B2b: function () { return interdit(miroir(L('M61 72V52Q61 42 51 42H42', NOIR, 9, 'm') + pointe(25, 42, -90, 18, 11.4, NOIR)) + barreInt()); },
  B2c: function () { return interdit(L('M62 73V43Q62 31 50.5 31Q39 31 39 43V56', NOIR, 9, 'm') + pointe(39, 73, 180, 18, 11.4, NOIR) + barreInt()); },
  B3: function () { return interdit(pic('voitureFace', 35, 50.5, 27, ROUGE) + pic('voitureFace', 65, 50.5, 27, NOIR), 33.5); },
  B3a: function () { return interdit(pic('camionFace', 36.5, 47, 25, ROUGE) + pic('voitureFace', 65, 54.6, 26, NOIR), 33.5); },
  B6a1: function () { return svg('0 0 100 100', disqueStat()); },
  B6a2: function () { return svg('0 0 100 100', disqueStat() + T('1 - 15', 60, 33.5, 13, { f: BLANC })); },
  B6a3: function () { return svg('0 0 100 100', disqueStat() + T('16 - 31', 41, 67, 13, { f: BLANC })); },
  B6d: function () { return svg('0 0 100 100', disqueStat() + LB('M73 27L27 73', ROUGE, 8)); },
  B7a: function () { return interdit(pic('voitureFace', 62, 36, 25) + pic('moto', 39.5, 65, 29) + barreInt(6), 34); },
  B7b: function () { return interdit(pic('voitureFace', 63, 34.5, 23) + pic('cyclo', 32, 53, 22.5) + pic('moto', 48, 71, 25) + barreInt(5.4), 34); },
  B8: function () { return interdit(pic('camion', 50, 50, 50), 33.5); },
  B9a: function () { return interdit(pic('pieton', 50, 50, 31), 33.5); },
  B9b: function () { return interdit(pic('velo', 50, 50, 52), 33.5); },
  B9d: function () { return interdit(pic('tracteur', 50, 50, 49), 33.5); },
  B9g: function () { return interdit(pic('cyclo', 50, 50, 50), 33.5); },
  B9i: function () { return interdit(pic('voiture', 34, 55.6, 29) + pic('caravane', 63.5, 51.6, 31, NOIR, BLANC, 0) , 34.5); },
  B10a: function (v) { return interdit(pic('camion', 50, 40, 41) + T(unite(v, '10 m'), 50, 64, 13.5, { max: 28 }) + P('M27 64L35 59V69ZM73 64L65 59V69Z', NOIR), 34); },
  B11: function (v) { return interdit(T(unite(v, '2,3 m'), 50, 50, 22, { max: 45 }) + P('M16.5 41V59L26.5 50ZM83.5 41V59L73.5 50Z', NOIR), 34); },
  B12: function (v) { return interdit(T(unite(v, '3,5 m'), 50, 50, 24, { max: 58 }) + P('M41 16.5H59L50 28.5ZM41 83.5H59L50 71.5Z', NOIR), 34); },
  B13: function (v) { return interdit(T(unite(v, '5,5 t'), 50, 50, 28, { max: 58 }), 34); },
  B13a: function (v) { return interdit(T(unite(v, '2 t'), 50, 38, 24, { max: 44 }) + pic('essieu', 50, 62, 48), 34); },
  B14: function (v) { return interdit(nombre(ancre(v, '50'), 46, NOIR, 56), 35); },
  B16: function () { return interdit(pic('klaxon', 51, 50, 52) + barreInt(), 33.5); },
  B17: function (v) { var i = 'pcv' + (++uid); return interdit('<clipPath id="' + i + '"><circle cx="50" cy="50" r="34"/></clipPath><g clip-path="url(#' + i + ')">' + pic('voiture', 17.6, 59, 38) + pic('voiture', 82.4, 59, 38) + '</g>' + T(unite(v, '70 m'), 50, 38, 18, { max: 46 }), 34); },
  B18a: function () { return interdit(P('M50 17L54 27L62 20L61.5 30.5L72 27L66 36L77 40L67 44L73 52.5L62 51L60 58H40L38 51L27 52.5L33 44L23 40L34 36L28 27L38.5 30.5L38 20L46 27Z', '#ee3124') + P('M50 28L53 35L60 32L57 39L63 44L56 46L55 52H45L44 46L37 44L43 39L40 32L47 35Z', ORANGE) + P('M31 60V55H69V60L73 64V74H27V64Z', NOIR) + C(33, 67, 2.8, BLANC) + C(67, 67, 2.8, BLANC) + R(28, 73, 9, 6, NOIR, 1.5) + R(63, 73, 9, 6, NOIR, 1.5), 34.5); },
  /* obligation */
  'B21-1': function () { return obligation(G('rotate(90 50 50)', haut())); },
  'B21-2': function () { return obligation(G('rotate(-90 50 50)', haut())); },
  B21a1: function () { return obligation(G('rotate(135 50 50)', haut())); },
  B21a2: function () { return obligation(G('rotate(-135 50 50)', haut())); },
  B21b: function () { return obligation(haut()); },
  B21c1: function () { return obligation(coude()); },
  B21c2: function () { return obligation(miroir(coude())); },
  B21d1: function () { return obligation(double1()); },
  B21d2: function () { return obligation(miroir(double1())); },
  B21e: function () { var m = bfleche('M50 80V62Q50 44 34 44H27', 'M37 30L23 44L37 58'); return obligation(m + miroir(m)); },
  B22a: function () { return obligation(pic('velo', 50, 50, 66, BLANC, BLEU)); },
  B22b: function () { return obligation(pic('adulteEnfant', 51, 50, 49, BLANC)); },
  B22c: function () { return obligation(pic('cavalier', 50, 49, 62, BLANC)); },
  B25: function (v) { return obligation(nombre(ancre(v, '30'), 48, BLANC, 62)); },
  B26: function () { return obligation(pic('chaines', 51, 50, 45, BLANC, BLEU)); },
  B27a: function () { return obligation(pic('bus', 50, 50, 68, BLANC, BLEU)); },
  B27b: function () { return obligation(pic('tram', 50, 50, 78, BLANC, BLEU)); },
  /* fins et zones */
  B30: function (v) { return zone(T('ZONE', 39, 20, 17, { e: 2 }) + vignette(12, 34, 54, disqueVitesse(ancre(v, '30')))); },
  B31: function () { return finBlanc(''); },
  B33: function (v) { var t = ancre(v, '50'); return finBlanc('<g stroke="#fff" stroke-width="7" stroke-linejoin="round">' + nombre(t, 46, BLANC, 64) + '</g>' + nombre(t, 46, NOIR, 64)); },
  B34: function () { var a = R(16, 37, 68, 28, BLANC, 6); return finBlanc(a + pic('voitureFace', 34, 50.5, 28) + pic('voitureFace', 66, 50.5, 28)); },
  B40: function () { return obligation(pic('velo', 50, 50, 66, BLANC, BLEU) + barreRouge()); },
  B43: function (v) { return obligation(nombre(ancre(v, '30'), 48, BLANC, 62) + barreRouge()); },
  B44: function () { return obligation(pic('chaines', 51, 50, 45, BLANC, BLEU) + barreRouge()); },
  B51: function (v) { return zone(bandeZone(83, 40) + finZone(15) + vignette(12, 34, 54, disqueVitesse(ancre(v, '30'), true)), true); },
  B52: function () { return carre(rencontre() + vignette(58, 58, 36, disqueVitesse('20'))); },
  B53: function () { return finCarre(rencontre() + vignette(58, 58, 36, disqueVitesse('20', true))); },
  B54: function () { return carre(pic('adulteEnfant', 51, 50, 58, BLANC)); },
  B55: function () { return finCarre(pic('adulteEnfant', 51, 50, 58, BLANC)); },
  B56: function () { return zone(T('ZONE', 39, 20, 17, { e: 2 }) + vignette(12, 34, 54, rond(ROUGE) + C(50, 50, 31, BLANC))); },
  B58: function () { return zone(montagnes() + T('ZONE', 39, 37, 16, { e: 2 }) + hivernal()); },
  B59: function () { return zone(montagnes() + hivernal() + P('M6 80V94H18L72 57V43Z', NOIR) + finZone(33), true); },
  B6b1: function () { return svg('0 0 100 100', cadre(100, 100, ROUGE, BLANC) + vignette(17, 17, 66, disqueStat())); },
  B50a: function () { return svg('0 0 100 100', cadre(100, 100, NOIR, BLANC) + P('M6 82V94H18L94 18V6H82Z', NOIR) + vignette(17, 17, 66, disqueStat(true))); },
  /* indication */
  C1a: function () { return carre(lettreP(50, 50, 1)); },
  C1b: function () { return carre(lettreP(43, 46, 0.94) + pic('disque', 81, 79, 18, BLANC, BLEU)); },
  C1c: function () { return carre(lettreP(43, 46, 0.94) + pic('parcmetre', 81, 79, 18, BLANC, BLEU)); },
  C4a: function (v) { return carre(nombre(ancre(v, '70'), 50, BLANC, 74)); },
  C4b: function (v) { return finCarre(nombre(ancre(v, '70'), 50, BLANC, 74)); },
  C5: function () { return carre(T('TAXIS', 50, 50, 27, { f: BLANC, max: 80, e: 0.5 })); },
  C6: function () { return carre(pic('bus', 50, 53, 78, BLANC, BLEU)); },
  C8: function () { return carre(LB('M37 9V22M37 31V44M37 53V66M37 75V92', BLANC, 6.4) + LB('M54 9V25L74 39V62L54 76V92', BLANC, 6.4)); },
  C12: function () { return carre(P('M50 12L79 46H61V88H39V46H21Z', BLANC)); },
  C13a: function () { return carre(R(43, 34, 14, 55, BLANC) + R(27, 13, 46, 23, BLANC) + R(29.5, 15.5, 41, 18, ROUGE)); },
  C13b: function () { return carre(R(17, 11, 13, 78, BLANC) + R(30, 44, 36, 12, BLANC) + R(63, 31, 22, 38, BLANC) + R(65.5, 33.5, 17, 33, ROUGE)); },
  C20a: function () { return carre(passageC(G('translate(-7.5 -8.6) scale(1.15)', P('M22 80L27.5 65.5H33L29 80ZM35.4 80L38 65.5H43.5L41.7 80ZM48 80L48.6 65.5H54L54.6 80ZM61 80L59.4 65.5H65L67.6 80ZM74 80L69.8 65.5H75.4L81 80Z', NOIR) + pic('pieton', 50.6, 50.5, 26.5)))); },
  C20c: function () { return carre(passageC(pic('tram', 50, 67, 62))); },
  C24a: function () { return carre(fleche(67, 88, 67, 12, 8, 19, 12, BLANC) + LB('M31 11V32M31 64V74', BLANC, 8) + pointe(31, 91, 180, 19, 12, BLANC) + pic('velo', 31, 48, 44, BLANC, BLEU)); },
  C26a: function () { return carre(P('M7 9H27Q37 42 61 62L62 92H50Q18 62 7 22Z', BLANC) + P('M52 58V36H64V92H52Z', BLANC) + damier(49, 12, 18, 26)); },
  C27: function () { return carre(passageC(G('translate(0 5)', dosAne(74)))); },
  C28: function () { return carre(LB('M22 90V64L48 44', BLANC, 8) + fleche(48, 90, 48, 12, 8, 19, 12, BLANC) + fleche(76, 90, 76, 12, 8, 19, 12, BLANC)); },
  C30: function (v) {
    if (/fin/i.test(v || '')) return carre(fleche(26, 12, 26, 88, 8, 19, 12, BLANC) + LB('M49 90V64L74 44', BLANC, 8) + fleche(74, 90, 74, 12, 8, 19, 12, BLANC));
    return carre(fleche(23, 12, 23, 88, 8, 19, 11.4, BLANC) + fleche(50, 88, 50, 12, 8, 19, 11.4, BLANC) + fleche(77, 88, 77, 12, 8, 19, 11.4, BLANC));
  },
  C107: function () { return carre(pic('voitureFace', 50, 50, 66, BLANC, BLEU)); },
  C108: function () { return finCarre(pic('voitureFace', 50, 50, 66, BLANC, BLEU)); },
  C111: function () { return carre(pic('arche', 50, 51, 80, BLANC, BLEU)); },
  C112: function () { return finCarre(pic('arche', 50, 51, 80, BLANC, BLEU)); },
  C113: function () { return carre(pic('velo', 50, 50, 76, BLANC, BLEU)); },
  C114: function () { return finCarre(pic('velo', 50, 50, 76, BLANC, BLEU)); },
  C115: function () { return carre(verte()); },
  C116: function () { return finCarre(verte()); },
  C207: function () { return carre(pic('autoroute', 50, 50, 78, BLANC, BLEU)); },
  C208: function () { return finCarre(pic('autoroute', 50, 50, 78, BLANC, BLEU)); },
  COVOIT: function () { return carre(P('M50 13L74 50L50 87L26 50Z', BLANC)); },
  SR3: function () { return svg('0 0 74 100', R(0.4, 0.4, 73.2, 99.2, GRIS, 5) + R(1, 1, 72, 98, JAUNE, 4.4) + R(3.4, 3.4, 67.2, 93.2, BLANC, 2.6) + P('M3.4 6Q3.4 3.4 6 3.4H68Q70.6 3.4 70.6 6V17H3.4Z', ACIER) + P('M3.4 83H70.6V94Q70.6 96.6 68 96.6H6Q3.4 96.6 3.4 94Z', ACIER) + T('POUR VOTRE SÉCURITÉ', 37, 10.6, 6, { f: BLANC, max: 60 }) + T('CONTRÔLES', 37, 87.4, 5.8, { f: BLANC, max: 60 }) + T('AUTOMATIQUES', 37, 93, 5.8, { f: BLANC, max: 60 }) +
    C(11, 50, 3.6, NOIR) + ondes(11, 50, 9, 3, 6.4, NOIR, 2.4) + pic('moto', 53, 33, 27) + pic('voitureFace', 53, 62, 27)); },
  /* services */
  CE1: function () { return service(P('M41.5 21H58.5V41.5H79V58.5H58.5V79H41.5V58.5H21V41.5H41.5Z', '#e1251b')); },
  CE2a: function () { return service(pic('telephone', 54, 40, 48, NOIR, BLANC, 6) + T('S.O.S.', 42, 76, 15.5, { e: 0.5 })); },
  CE14: function () { return service(pic('fauteuil', 50, 50, 50)); },
  CE15a: function () { return service(pic('pompe', 51, 50, 48)); },
  CE15e: function () { return service(pic('pompe', 51, 35.5, 31) + T('+', 24.5, 69, 17, { g: 800 }) + pic('prise', 56, 71, 41)); },
  CE16: function () { return service(pic('couverts', 50, 50, 58)); },
  CE17: function () { return service(pic('lit', 50, 51, 60)); },
  ID1: function () { return svg('0 0 100 100', cadre(100, 100, null, MARRON) + pic('chateau', 50, 50, 66, BLANC, MARRON)); },
  /* direction */
  EB10: function (v) { return agglo(ancre(v, 'Beaulieu')); },
  EB20: function (v) { return agglo(ancre(v, 'Beaulieu'), true); },
  D21: function (v) { return direction(ancre(v, 'Valmont'), BLANC, NOIR); },
  D21a: function (v) { return direction(ancre(v, 'Valmont'), BLEU, BLANC); },
  D21v: function (v) { return direction(ancre(v, 'Valmont'), VERT, BLANC); },
  D31: function (v) { var t = ancre(v, 'Valmont'); return svg('0 0 170 112', R(52.4, 0.4, 65.2, 34, GRIS, 5) + R(53, 1, 64, 33, BLANC, 4.6) + R(55, 3, 60, 28, ROUGE, 3.4) + T('N 7', 85, 17, 21, { f: BLANC, e: 1 }) + R(0.4, 33.4, 169.2, 78.2, GRIS, 7) + R(1, 34, 168, 77, BLANC, 6.4) + R(4, 37, 162, 71, VERT, 4.4) + T(t, 64, 72.5, 25, { f: BLANC, max: 106 }) + fleche(126, 94, 154, 52, 9, 20, 13, BLANC)); },
  E42: function (v) { return cartouche(ancre(v, 'N 7'), ROUGE, BLANC); },
  E43: function (v) { return cartouche(ancre(v, 'D 14'), JAUNE, NOIR); },
  E44: function (v) { return cartouche(ancre(v, 'C 6'), BLANC, NOIR); },
  E45: function (v) { return cartouche(ancre(v, 'E 15'), VERT, BLANC); },
  KD22: function (v) { return direction(ancre(v, 'Déviation'), JAUNE, NOIR, true); },
  /* balises et signaux temporaires */
  J1: function () { return balise(bandeBal(28, 17, '#e3e8ec')); },
  J3: function () { return balise(bandeBal(28, 17, ROUGE)); },
  J4: function (v) {
    var l = 'M26 12H50L80 50L50 88H26L56 50Z', x;
    if (/multi/i.test(v || '')) { x = svg('0 0 200 80', cadre(200, 80, null, BLEU) + G('translate(-4 0) scale(.8)', P(l, BLANC)) + G('translate(56 0) scale(.8)', P(l, BLANC)) + G('translate(116 0) scale(.8)', P(l, BLANC))); if (/gau/i.test(v)) x.x = miroir(x.x, 200); return x; }
    return carre(/gau/i.test(v || '') ? miroir(P(l, BLANC)) : P(l, BLANC));
  },
  J5: function () { return carre(P('M12 10H36V35L63 60L73 45L90 90L43 82L52 71L12 46Z', BLANC)); },
  J6: function () { return svg('0 0 50 110', '<ellipse cx="25" cy="105" rx="19" ry="4" fill="' + ACIER + '"/>' + P('M12 105V16L38 5V105Z', '#f5f7f8', 'stroke="' + GRIS + '" stroke-width="1.3" stroke-linejoin="round"') + P('M12.7 47L37.3 33V54L12.7 68Z', NOIR) + R(20, 42, 10, 16.5, '#eaf1f6', 1, 'stroke="' + GRIS + '" stroke-width=".8"')); },
  J10: function (v) { var n = Math.max(1, Math.min(3, parseInt(v, 10) || 3)), s = '', i, y; for (i = 0; i < n; i++) { y = 24 + i * 24; s += P('M5.6 ' + (y + 12) + 'L34.4 ' + (y - 5) + 'V' + (y + 8) + 'L5.6 ' + (y + 25) + 'Z', ROUGE); } return svg('0 0 40 130', R(0.8, 0.8, 38.4, 128.4, GRIS, 3.4) + R(1.6, 1.6, 36.8, 126.8, BLANC, 2.8) + s); },
  J11: function () { return balise(bandeBal(20, 11, '#dfe5ea') + bandeBal(42, 11, '#dfe5ea')); },
  G1: function () { function b(a, l, h, c) { return G('translate(60 40) rotate(' + a + ')', R(-l / 2, -h / 2, l, h, c, 1.4)); } return svg('0 0 120 80', b(33, 128, 21.6, GRIS) + b(-33, 128, 21.6, GRIS) + b(33, 127, 20.6, BLANC) + b(-33, 127, 20.6, BLANC) + b(33, 124.6, 18.4, ROUGE) + b(-33, 124.6, 18.4, ROUGE) + b(33, 116.6, 10.6, BLANC) + b(-33, 116.6, 10.6, BLANC)); },
  K2: function () { var s = '', i; for (i = 0; i < 5; i++) s += R(5 + i * 32, 13, 16, 24, ROUGE); return svg('0 0 154 84', P('M26 37H33V82H26ZM121 37H128V82H121Z', ACIER) + R(14, 78, 31, 5, ACIER, 2) + R(109, 78, 31, 5, ACIER, 2) + R(1, 9, 152, 32, GRIS, 4) + R(2, 10, 150, 30, BLANC, 3.4) + s); },
  K5a: function () { return svg('0 0 80 100', P('M35 6Q40 3 45 6L64 86H16Z', '#f04a23') + P('M31 24H49.4L53.4 41H26.8Z', BLANC) + P('M24 56H56.8L60.6 72H20.2Z', BLANC) + R(6, 84, 68, 12, '#d93d18', 3) + P('M35 6Q40 3 45 6L64 86H16Z', 'none', 'stroke="#b8300f" stroke-width=".8"')); },
  K8: function (v) { var s = '', i; for (i = 0; i < 4; i++) s += P('M' + (4 + i * 42) + ' 4H' + (25 + i * 42) + 'L' + (47 + i * 42) + ' 28L' + (25 + i * 42) + ' 52H' + (4 + i * 42) + 'L' + (26 + i * 42) + ' 28Z', ROUGE); s = R(0.4, 0.4, 179.2, 55.2, GRIS, 4.6) + R(1, 1, 178, 54, BLANC, 4) + s; return svg('0 0 180 56', /gau/i.test(v || '') ? miroir(s, 180) : s); },
  AK3: function () { return chantier(retrecie()); },
  AK4: function () { return chantier(glisse()); },
  AK5: function () { return chantier(pic('ouvrier', 49, 56, 42)); },
  AK14: function () { return chantier(P('M44 37Q44 29.5 50 29.5Q56 29.5 56 37L53 61H47Z', NOIR) + C(50, 69.5, 4.9, NOIR)); },
  AK17: function () { return chantier(feu3(50, 54, 5.6, 13)); },
  AK31: function (v) {
    if (/bouchon/i.test(v || '')) return chantier(pic('voitureFace', 50, 37.5, 11, NOIR, JAUNE) + pic('voitureFace', 41, 50.5, 16, NOIR, JAUNE) + pic('voitureFace', 60.5, 50.5, 16, NOIR, JAUNE) + pic('voitureFace', 35, 68, 22, NOIR, JAUNE) + pic('voitureFace', 64, 68, 22, NOIR, JAUNE));
    return chantier(pic('voiture', 50, 63, 45, NOIR, JAUNE, 194) + L('M22 75.6H78', NOIR, 2.4) + L('M41 48.6L38.6 44.6M50 47V41.6M59 49.6L61.6 45.8', NOIR, 2.6));
  },
  /* panonceaux */
  M1: function (v) { return panonceau(100, 40, T(unite(v, '150 m'), 50, 20, 25, { max: 84 })); },
  M2: function (v) { return panonceau(130, 42, T(unite(v, '500 m'), 65, 21, 24, { max: 78 }) + fleche(16, 35, 16, 7, 6, 11, 8, NOIR) + fleche(114, 35, 114, 7, 6, 11, 8, NOIR)); },
  M3a: function (v) { var x = fleche(62, 12, 34, 42, 8, 17, 12, NOIR); return panonceau(96, 54, /droi/i.test(v || '') ? miroir(x, 96) : x); },
  M3b1: function (v) {
    var g = /gau/i.test(v || ''), t = String(v || '').replace(/gauche|droite/i, '').trim(), x;
    if (t) return panonceau(120, 42, (g ? fleche(110, 21, 80, 21, 6, 13, 9, NOIR) + T(unite(t), 42, 21, 23, { max: 62 }) : fleche(12, 21, 42, 21, 6, 13, 9, NOIR) + T(unite(t), 80, 21, 23, { max: 62 })));
    x = fleche(22, 22, 78, 22, 8, 17, 12, NOIR); return panonceau(100, 44, g ? miroir(x) : x);
  },
  M4a: function () { return panonceau(100, 44, pic('voiture', 50, 22, 74)); },
  M4d1: function () { return panonceau(100, 54, pic('velo', 50, 27, 60)); },
  M4f: function (v) { return panonceau(100, 40, T(unite(v, '3,5 t'), 50, 20, 25, { max: 84 })); },
  M4g: function () { return panonceau(100, 58, pic('camion', 50, 29, 66)); },
  M5: function (v) { return panonceau(100, 60, T('STOP', 50, 20, 22, { e: 1.4 }) + T(unite(v, '150 m'), 50, 41.5, 21, { max: 80 })); },
  M6a: function () { return panonceau(130, 52, pic('depanneuse', 64, 27, 112)); },
  M6h: function () { return panonceau(132, 48, T('SAUF', 46, 24, 25, { e: 1.4, max: 68 }) + R(86, 7, 35, 34, BLEU, 3) + pic('fauteuil', 103.5, 24, 22, BLANC)); },
  M8a: function () { return panonceau(44, 84, fleche(22, 72, 22, 13, 7, 17, 12, NOIR)); },
  M9z: function (v) {
    var lg = lignes(ancre(v, 'Rappel'), 15), n = lg.length, t = n > 2 ? 17 : 19, l = Math.min(180, Math.max(100, Math.max.apply(null, lg.map(function (s) { return largeur(s, t); })) + 26)), h = n * (t + 5) + 16;
    return panonceau(r2(l), h, lg.map(function (s, i) { return T(s, l / 2, 8 + (t + 5) * (i + 0.5), t, { max: l - 16 }); }).join(''));
  },
  M12: function (v) {
    var j = '#f0a400', a, s = String(v || '');
    a = /face|droit$/i.test(s) && !/droite/i.test(s) ? fleche(50, 63, 50, 45, 5.4, 9.6, 8, j) : fleche(40, 51, 61, 51, 5.4, 9.6, 8, j);
    if (/gau/i.test(s)) a = miroir(a);
    return svg('0 0 100 90', cedez() + pic('velo', 50, 29, 37, j) + a);
  },
  /* feux */
  'R11-rouge': function () { return r11('rouge'); },
  'R11-orange': function () { return r11('orange'); },
  'R11-vert': function () { return r11('vert'); },
  'R11-oc': function () { return boitier(3, rayons(55, '#f59a00') + lampe(21, 'rouge') + lampe(55, 'orange', 1) + lampe(89, 'vert'), 1); },
  R14d: function (v) {
    var s = String(v || ''), on = /rouge/.test(s) ? 'rouge' : /orange/.test(s) ? 'orange' : 'vert', a = /droite/.test(s) ? 90 : /gauche/.test(s) ? -90 : 0;
    return boitier(3, ['rouge', 'orange', 'vert'].map(function (c, i) { var y = 21 + i * 34; return C(22, y, 14.4, '#2b2e31') + C(22, y, 13.2, '#070808') + G('rotate(' + a + ' 22 ' + y + ')', fleche(22, y + 9.6, 22, y - 10.4, 5, 10, 8, FEUX[c][c === on ? 0 : 1])); }).join(''));
  },
  'R17-stop': function () { return tc(0); },
  'R17-va': function () { return tc(2); },
  'R21-croix': function () { return carreNoir(L('M24 24L76 76M76 24L24 76', '#ff2d22', 12)); },
  'R21-fleche': function () { return carreNoir(fleche(50, 16, 50, 86, 15, 32, 24, '#17d169')); },
  'R21-oblique': function (v) { var x = fleche(24, 24, 78, 78, 14, 32, 24, '#ffc21a'); return carreNoir(/gau/i.test(v || '') ? miroir(x) : x); },
  R22: function (v) { var g = /vert/i.test(v || ''); return boitier(2, lampe(21, 'rouge', !g) + lampe(55, 'vert', g)); },
  R24: function () { return svg('-16 0 76 44', rayons(22, '#e1251b') + C(22, 22, 21, ACIER) + C(22, 22, 19.4, '#0f1011') + C(22, 22, 14, '#ff2d22') + '<ellipse cx="17.6" cy="15.6" rx="5" ry="3.2" fill="#fff" opacity=".45"/>'); },
  R25: function (v) {
    var g = /vert/i.test(v || '');
    return svg('0 0 50 100', R(1, 1, 48, 98, ACIER, 9) + R(2.4, 2.4, 45.2, 95.2, '#0f1011', 7.8) + pic('debout', 25, 27, 19.6, g ? FEUX.rouge[1] : FEUX.rouge[0]) + pic('pieton', 25, 73, 23.4, g ? FEUX.vert[0] : FEUX.vert[1]) + LB('M6 50H44', '#2f3336', 1.4));
  }
};
function haut() { return bfleche('M50 83V27', 'M27.5 45L50 22.5L72.5 45', 10.4); }
function coude() { return bfleche('M35 80V55Q35 42 48 42H70', 'M58 25.5L74.5 42L58 58.5'); }
function double1() { return bfleche('M38 82V28M38 78Q38 62 52 62H74', 'M21.5 40.5L38 24L54.5 40.5', 9) + L('M63.5 47L78.5 62L63.5 77', BLANC, 9, 'm'); }
function losange(x) {
  var d = 'M50 7L93 50L50 93L7 50Z', j = ' stroke-linejoin="round"';
  return svg('0 0 100 100', P(d, GRIS, 'stroke="' + GRIS + '" stroke-width="8.6"' + j) + P(d, BLANC, 'stroke="' + BLANC + '" stroke-width="7.4"' + j) + P(d, BLANC, 'stroke="' + NOIR + '" stroke-width="2.2"' + j) + P('M50 25L75 50L50 75L25 50Z', '#ffc60a', 'stroke="' + NOIR + '" stroke-width="1.6"' + j) + x);
}
function lettreP(x, y, s) { return G('translate(' + x + ' ' + y + ') scale(' + s + ')', P('M-22 -33H4Q25 -33 25 -12.5Q25 9 4 9H-7.5V33H-22ZM-7.5 -20.6V-3.6H2Q10.6 -3.6 10.6 -12Q10.6 -20.6 2 -20.6Z', BLANC, 'fill-rule="evenodd"')); }
function damier(x, y, l, h) { var s = R(x, y, l, h, BLANC), i, k, n = 3, m = 5; for (i = 0; i < m; i++) for (k = 0; k < n; k++) if ((i + k) % 2 === 0) s += R(r2(x + k * l / n), r2(y + i * h / m), r2(l / n), r2(h / m), ROUGE); return s; }
function tc(on) {
  var e = '#26292c', b = '#fff';
  return boitier(3, C(22, 21, 14.4, '#1c1e20') + C(22, 55, 14.4, '#1c1e20') + C(22, 89, 14.4, '#1c1e20') + R(11, 18, 22, 6, on === 0 ? b : e, 1) + C(22, 55, 6, on === 1 ? b : e) + R(19, 78, 6, 22, on === 2 ? b : e, 1));
}

/* ---------- textes : [code, nom, desc, astuce?] ---------- */
var TEXTES = {
danger: [
['A1a', 'Virage à droite', 'Ralentissez avant le virage, pas dedans, et serrez à droite. Placé à environ 150 m du virage hors agglomération, 50 m en agglomération.', 'La pointe de la flèche montre le côté où la route part.'],
['A1b', 'Virage à gauche', 'Ralentissez avant d’entrer dans le virage et restez bien à droite : la tentation est de couper la courbe. Placé à environ 150 m hors agglomération.'],
['A1c', 'Succession de virages dont le premier est à droite', 'Adaptez votre allure à toute la série, pas seulement au premier virage. Un panonceau peut préciser la longueur de la section.', 'Lisez la flèche en partant du bas : le premier coude donne le premier virage.'],
['A1d', 'Succession de virages dont le premier est à gauche', 'Ralentissez, gardez votre droite et ne dépassez pas sans visibilité. Ne le confondez pas avec le modèle dont le premier virage est à droite.'],
['A2a', 'Cassis ou dos-d’âne', 'Déformation de la chaussée : ralentissez pour garder l’adhérence et ménager la suspension. Placé à environ 150 m hors agglomération, 50 m en agglomération.', 'Deux bosses avec un creux : la route est déformée. Une seule bosse : c’est un ralentisseur.'],
['A2b', 'Ralentisseur de type dos-d’âne', 'Annonce un ralentisseur construit exprès : abordez-le à 30 km/h au plus. Le panneau carré bleu à triangle blanc se trouve ensuite à sa hauteur.'],
['A3', 'Chaussée rétrécie', 'La route se resserre des deux côtés : ralentissez, serrez à droite et préparez-vous à croiser difficilement. Placé à environ 150 m hors agglomération.'],
['A3a', 'Chaussée rétrécie par la droite', 'Le bord droit se rapproche : ralentissez et décalez-vous sans gêner ceux qui arrivent en face.', 'Le trait qui se tord est le côté qui se resserre.'],
['A3b', 'Chaussée rétrécie par la gauche', 'Le bord gauche se rapproche : l’usager d’en face peut se déporter vers vous. Ralentissez et serrez à droite.'],
['A4', 'Chaussée particulièrement glissante', 'Réduisez l’allure, augmentez les distances et évitez tout coup de frein ou de volant. Un panonceau peut préciser la cause : verglas, pluie, gravillons.'],
['A6', 'Pont mobile', 'Le pont peut s’ouvrir pour laisser passer un bateau : soyez prêt à vous arrêter. Au feu rouge clignotant, l’arrêt est absolu.'],
['A7', 'Passage à niveau muni de barrières', 'Ralentissez et ne vous engagez que si vous pouvez dégager les voies. N’essayez jamais de passer quand le feu clignote ou que les barrières bougent.', 'Je vois la barrière sur le panneau, je la verrai sur la route. Je vois le train : aucune barrière pour l’arrêter.'],
['A8', 'Passage à niveau sans barrière ni demi-barrière', 'Rien ne ferme la route : ralentissez, regardez et écoutez des deux côtés. Un feu rouge clignotant ou un panneau STOP peut compléter la protection.'],
['A9', 'Traversée de voies de tramway', 'Ralentissez et contrôlez des deux côtés : le tramway est prioritaire et freine sur une longue distance. Ne vous arrêtez jamais sur les rails.'],
['A13a', 'Endroit fréquenté par les enfants', 'École, parc ou aire de jeux : levez le pied, couvrez le frein et attendez-vous à voir surgir un enfant. Placé à environ 50 m en agglomération.', 'Deux enfants qui courent : imaginez un troisième caché derrière une voiture garée.'],
['A13b', 'Annonce d’un passage pour piétons', 'Le passage est devant vous, pas encore sous vos yeux : ralentissez et cherchez les piétons. À hauteur du passage, le panneau est carré et bleu.', 'Triangle : le passage arrive. Carré bleu : le passage est là.'],
['A14', 'Autres dangers', 'Danger qui n’a pas de symbole à lui : ralentissez et lisez le panonceau, qui en indique la nature. Placé à environ 150 m hors agglomération.'],
['A15a', 'Passage d’animaux domestiques', 'Des troupeaux peuvent traverser ou longer la route : roulez doucement, sans klaxonner, et arrêtez-vous si nécessaire.'],
['A15b', 'Passage d’animaux sauvages', 'Risque maximal à l’aube, au crépuscule et la nuit : ralentissez. Si un animal traverse, attendez-vous à en voir d’autres et freinez sans donner de coup de volant.'],
['A15c', 'Passage de cavaliers', 'Ralentissez, ne klaxonnez pas et laissez au moins 1,50 m en dépassant hors agglomération : un cheval effrayé fait des écarts.'],
['A16', 'Descente dangereuse', 'Rétrogradez avant la descente et servez-vous du frein moteur pour ne pas échauffer les freins. Le pourcentage donne la pente : 10 %, c’est 10 m de dénivelé pour 100 m.', 'Descendez avec le rapport que vous prendriez pour monter la même pente.'],
['A17', 'Annonce de feux tricolores', 'Feux peu visibles ou inattendus : ralentissez et soyez prêt à vous arrêter, même s’ils étaient verts la dernière fois.'],
['A18', 'Circulation dans les deux sens', 'Vous quittez une section à sens unique : des véhicules arrivent en face, tenez votre droite. Contrairement aux autres panneaux de danger, il est placé au début même de la zone.', 'La flèche qui monte, à droite, c’est vous. Celle qui descend, à gauche, arrive en face.'],
['A19', 'Risque de chute de pierres', 'Regardez surtout la chaussée : des pierres peuvent déjà s’y trouver. Ralentissez et évitez de vous arrêter dans la zone.'],
['A20', 'Débouché sur un quai ou une berge', 'La route finit au bord de l’eau : ralentissez franchement, surtout de nuit ou par brouillard.'],
['A21', 'Débouché de cyclistes', 'Des cyclistes peuvent venir de droite ou de gauche, souvent en sortie de piste cyclable : ralentissez et contrôlez les deux côtés.', 'Vélo dans un triangle : attention à eux. Vélo dans un rond rouge : ils n’ont pas le droit de passer.'],
['A24', 'Vent latéral', 'Tenez fermement le volant, ralentissez et laissez plus de place aux deux-roues et aux caravanes. Méfiez-vous en sortie de pont, de tunnel ou de forêt.']
],
priorite: [
['AB1', 'Intersection où la priorité à droite s’applique', 'Ralentissez et cédez le passage à tous les véhicules venant de votre droite. Placé à environ 150 m hors agglomération, 50 m en agglomération.', 'Une croix aux branches égales : personne n’est prioritaire d’avance, la droite décide.'],
['AB2', 'Priorité à la prochaine intersection', 'Les usagers des autres routes doivent vous céder le passage, mais à cette intersection seulement. Gardez l’œil sur eux : la priorité ne dispense pas de prudence.', 'Le trait épais, c’est votre route ; le trait fin, ceux qui attendent. Une seule croisée dessinée : une seule intersection.'],
['AB3a', 'Cédez le passage à l’intersection', 'Ralentissez et laissez passer les véhicules venant de droite et de gauche. L’arrêt n’est obligatoire que si quelqu’un arrive. Placé à l’intersection.', 'Seul triangle pointe en bas : on le reconnaît même de dos ou couvert de neige.'],
['AB3b', 'Annonce d’un cédez le passage', 'Le cédez le passage se trouve à la distance écrite sur le panonceau : commencez à ralentir. Vous n’avez pas encore à céder ici.'],
['AB4', 'Arrêt obligatoire à l’intersection', 'Marquez l’arrêt complet à la ligne, même si la route est libre, puis cédez le passage à droite et à gauche.', 'Huit côtés, zéro kilomètre-heure : les roues doivent être immobiles.'],
['AB5', 'Annonce d’un arrêt obligatoire', 'Un STOP se trouve à la distance indiquée : ralentissez pour pouvoir vous arrêter à la ligne. L’arrêt se marque au STOP, pas ici.', 'Le triangle prépare, l’octogone ordonne.'],
['AB6', 'Route à caractère prioritaire', 'Vous êtes prioritaire à toutes les intersections, jusqu’au panneau de fin. Hors agglomération, le stationnement est interdit sur la chaussée de ces routes.', 'Losange jaune : un effet qui dure. Triangle à flèche noire : un effet pour une seule intersection.'],
['AB7', 'Fin de route à caractère prioritaire', 'Votre priorité s’arrête : sans autre signal, c’est la priorité à droite qui reprend aux intersections suivantes.'],
['AB25', 'Carrefour à sens giratoire', 'Ralentissez : un giratoire approche. Cédez le passage aux véhicules déjà sur l’anneau, qui arrivent de votre gauche.', 'Les flèches tournent comme vous allez tourner : par la droite, dans le sens inverse des aiguilles d’une montre.'],
['B15', 'Cédez le passage à la circulation venant en sens inverse', 'Passage étroit : attendez si quelqu’un arrive en face. Vous ne passez que si vous ne gênez pas.', 'Votre flèche est celle qui monte. Rouge : j’attends. Blanche : je passe.'],
['C18', 'Priorité par rapport à la circulation venant en sens inverse', 'Passage étroit où vous êtes prioritaire : ceux d’en face doivent attendre. Ne vous engagez pas si un véhicule est déjà dans le passage.', 'Carré bleu et grosse flèche blanche vers le haut : l’avantage est pour vous.']
],
interdiction: [
['B0', 'Circulation interdite à tout véhicule dans les deux sens', 'Aucun véhicule ne passe, ni dans un sens ni dans l’autre. Cherchez une exception éventuelle sur le panonceau, par exemple pour les riverains.', 'Cercle vide : la rue doit rester vide de véhicules.'],
['B1', 'Sens interdit à tout véhicule', 'N’entrez pas : la voie est réservée au sens opposé. Les véhicules peuvent en sortir face à vous. À vélo, l’entrée est possible seulement si un panonceau l’autorise.'],
['B2a', 'Interdiction de tourner à gauche à la prochaine intersection', 'Continuez tout droit ou à droite. L’interdiction ne vaut qu’à la prochaine intersection : tourner à droite un peu plus loin permet souvent de repartir du bon côté.'],
['B2b', 'Interdiction de tourner à droite à la prochaine intersection', 'Continuez tout droit ou tournez à gauche. L’effet s’arrête après cette intersection.'],
['B2c', 'Interdiction de faire demi-tour', 'Valable jusqu’à la prochaine intersection incluse. Tourner à gauche reste permis si rien d’autre ne l’interdit.'],
['B3', 'Interdiction de dépasser les véhicules à moteur, sauf les deux-roues sans side-car', 'Restez derrière les voitures et les camions ; dépasser un vélo ou une moto reste possible si la manœuvre est sûre. L’effet dure jusqu’au panneau de fin ou à la distance indiquée.', 'La voiture rouge est celle qui double : rouge, donc interdit.'],
['B3a', 'Interdiction de dépasser pour les véhicules de transport de marchandises de plus de 3,5 t', 'S’adresse aux poids lourds. En voiture, vous pouvez encore dépasser si les autres règles le permettent.', 'Regardez qui est peint en rouge : c’est lui, et lui seul, qui n’a pas le droit de doubler.'],
['B6a1', 'Stationnement interdit', 'Vous pouvez vous arrêter le temps de déposer quelqu’un ou de charger, en restant au volant ou tout près. L’interdiction vaut du côté du panneau, jusqu’à la prochaine intersection.', 'Une barre : le stationnement est barré. Deux barres : l’arrêt l’est aussi.'],
['B6a2', 'Stationnement interdit du 1er au 15 du mois', 'Pendant la première quinzaine, garez-vous de l’autre côté. À partir du 16, le stationnement est permis de ce côté.', 'Les chiffres affichés sont les jours interdits, pas les jours autorisés.'],
['B6a3', 'Stationnement interdit du 16 à la fin du mois', 'Pendant la seconde quinzaine, le stationnement passe de l’autre côté. Le changement se fait le dernier jour de la quinzaine, entre 20 h 30 et 21 h.'],
['B6d', 'Arrêt et stationnement interdits', 'Même un arrêt de quelques secondes pour déposer un passager est interdit, du côté du panneau et jusqu’à la prochaine intersection.', 'Une croix pour tout interdire : ni stationnement, ni arrêt.'],
['B7a', 'Accès interdit aux véhicules à moteur, sauf les cyclomoteurs', 'Voitures, motos et camions n’entrent pas. Cyclomoteurs et vélos peuvent passer.'],
['B7b', 'Accès interdit à tous les véhicules à moteur', 'Aucun engin à moteur, cyclomoteur compris. Les cyclistes et les piétons peuvent passer.', 'Comptez les silhouettes : deux laissent passer le cyclomoteur, trois l’interdisent aussi.'],
['B8', 'Accès interdit aux véhicules de transport de marchandises', 'Concerne les véhicules affectés au transport de marchandises. Si un panonceau indique un tonnage, seuls ceux qui le dépassent sont visés.'],
['B9a', 'Accès interdit aux piétons', 'Les piétons doivent prendre un autre chemin. En voiture vous passez, mais restez attentif : certains ignorent le panneau.'],
['B9b', 'Accès interdit aux cycles', 'Les cyclistes ne peuvent pas emprunter cette voie. Cercle à bord rouge : interdiction ; disque bleu : piste obligatoire.'],
['B9d', 'Accès interdit aux véhicules agricoles à moteur', 'Tracteurs et engins agricoles doivent suivre un autre itinéraire. Les autres véhicules passent.'],
['B9g', 'Accès interdit aux cyclomoteurs', 'Vise les deux-roues de 50 cm³ au plus, ou électriques équivalents. Les motos plus puissantes ne sont pas concernées par ce panneau.'],
['B9i', 'Accès interdit aux véhicules tractant une caravane ou une remorque de plus de 250 kg', 'Avec une caravane ou une remorque dont le poids total autorisé dépasse 250 kg, cherchez un autre itinéraire. Une petite remorque légère passe.'],
['B10a', 'Accès interdit aux véhicules plus longs que la valeur indiquée', 'La longueur se mesure avec la remorque et le chargement. Avec une caravane, additionnez tout l’ensemble.'],
['B11', 'Accès interdit aux véhicules plus larges que la valeur indiquée', 'La largeur compte le chargement. Connaissez celle de votre véhicule avant un passage étroit.', 'Triangles sur les côtés : on serre la largeur. Triangles en haut et en bas : on serre la hauteur.'],
['B12', 'Accès interdit aux véhicules plus hauts que la valeur indiquée', 'Pensez aux vélos ou au coffre fixés sur le toit : c’est la hauteur chargement compris qui compte.'],
['B13', 'Accès interdit aux véhicules dont le poids total dépasse la valeur indiquée', 'C’est le poids total autorisé (véhicule ou ensemble) qui compte, même à vide. Fréquent avant un pont fragile.'],
['B13a', 'Accès interdit aux véhicules pesant plus que la valeur indiquée sur un essieu', 'Vise la charge portée par chaque essieu, pas le poids total. Concerne surtout les véhicules lourds.', 'Deux roues reliées par un axe sous le chiffre : le poids se compte par essieu.'],
['B14', 'Limitation de vitesse', 'Ne dépassez pas la valeur indiquée dès le panneau. L’effet dure jusqu’à une nouvelle limitation, un panneau de fin ou un changement de zone comme l’entrée ou la sortie d’agglomération.', 'Rond à bord rouge : un maximum. Disque bleu : un minimum. Carré bleu : un conseil.'],
['B16', 'Signaux sonores interdits', 'N’utilisez pas l’avertisseur, sauf danger immédiat. Prévenez plutôt par un appel de phares.'],
['B17', 'Intervalle minimal obligatoire entre deux véhicules', 'Gardez au moins la distance indiquée avec le véhicule qui vous précède. Courant dans les tunnels et sur certains ponts.'],
['B18a', 'Accès interdit aux véhicules transportant des marchandises explosives ou facilement inflammables', 'Au-dessus d’une quantité fixée par la réglementation, ces transports prennent un autre itinéraire. Une voiture ordinaire n’est pas concernée.']
],
obligation: [
['B21-1', 'Obligation de tourner à droite avant le panneau', 'Le panneau est en face de vous : tournez à droite avant de l’atteindre. Aucune autre direction n’est possible.', 'Flèche droite et couchée : on tourne avant le panneau. Flèche coudée : on tourne à la prochaine intersection.'],
['B21-2', 'Obligation de tourner à gauche avant le panneau', 'Tournez à gauche avant d’atteindre le panneau. Vérifiez que les véhicules d’en face ne sont pas prioritaires.'],
['B21a1', 'Contournement obligatoire par la droite', 'Passez à droite de l’îlot ou de l’obstacle où est posé le panneau, là où pointe la flèche.', 'Suivez la pointe comme une bille qui glisse : elle finit du côté où vous passez.'],
['B21a2', 'Contournement obligatoire par la gauche', 'Passez à gauche de l’obstacle ou de l’îlot. Plus rare : fréquent autour des chantiers.'],
['B21b', 'Direction obligatoire à la prochaine intersection : tout droit', 'Ne tournez ni à droite ni à gauche à la prochaine intersection. Ne le confondez pas avec le carré bleu à flèche, qui annonce un sens unique.', 'Rond bleu : un ordre. Carré bleu : une information.'],
['B21c1', 'Direction obligatoire à la prochaine intersection : à droite', 'Placez-vous à droite, clignotant mis, et tournez à droite à la prochaine intersection.'],
['B21c2', 'Direction obligatoire à la prochaine intersection : à gauche', 'Placez-vous pour tourner à gauche et cédez le passage à ceux qui arrivent en face.'],
['B21d1', 'Directions obligatoires à la prochaine intersection : tout droit ou à droite', 'Deux choix possibles ; tourner à gauche est donc interdit, tout comme faire demi-tour à cet endroit.', 'Ce qui n’est pas dessiné est interdit.'],
['B21d2', 'Directions obligatoires à la prochaine intersection : tout droit ou à gauche', 'Deux choix possibles ; tourner à droite est interdit à la prochaine intersection.'],
['B21e', 'Directions obligatoires à la prochaine intersection : à droite ou à gauche', 'Impossible de continuer tout droit : choisissez votre côté et signalez-le tôt.'],
['B22a', 'Piste ou bande obligatoire pour les cycles', 'Les cyclistes doivent l’emprunter et les autres véhicules n’ont pas à y circuler, s’y arrêter ni y stationner.', 'Vélo dans un rond bleu : obligé. Vélo dans un carré bleu : conseillé.'],
['B22b', 'Chemin obligatoire pour piétons', 'Les piétons doivent emprunter ce chemin, interdit aux véhicules. En carré, la même image signale une aire piétonne.'],
['B22c', 'Chemin obligatoire pour les cavaliers', 'Les cavaliers doivent emprunter ce chemin ; les autres usagers n’y circulent pas.'],
['B25', 'Vitesse minimale obligatoire', 'Roulez au moins à cette vitesse si les conditions le permettent. Se rencontre dans certains tunnels et sur certaines autoroutes. Prend fin au même panneau barré de rouge.', 'Bleu comme un ordre : on doit atteindre le chiffre. Bordé de rouge : on ne doit pas le dépasser.'],
['B26', 'Chaînes à neige obligatoires sur au moins deux roues motrices', 'Équipez votre véhicule avant de continuer. Les pneus neige ne suffisent que si un panonceau les admet.'],
['B27a', 'Voie réservée aux véhicules des services réguliers de transport en commun', 'N’y circulez pas et n’y stationnez pas en voiture. Taxis ou vélos n’y sont admis que si la signalisation le prévoit.'],
['B27b', 'Voie réservée aux tramways', 'Laissez cette voie entièrement libre, même en cas de bouchon.']
],
'fin-zones': [
['B30', 'Entrée d’une zone 30', 'Roulez à 30 km/h au plus dans toutes les rues, jusqu’à la sortie de zone, et pas seulement jusqu’à la prochaine intersection. Les cyclistes y circulent dans les deux sens, sauf indication contraire.', 'Un panneau rectangulaire vaut pour tout un quartier ; un panneau rond vaut pour une route.'],
['B31', 'Fin de toutes les interdictions précédemment signalées', 'Lève les interdictions imposées aux véhicules en mouvement, comme la vitesse ou le dépassement. Revenez aux limites générales de la route où vous êtes ; le stationnement interdit n’est pas concerné.', 'Rien d’écrit dans le rond barré : tout est terminé.'],
['B33', 'Fin de limitation de vitesse', 'La limite barrée ne s’applique plus : retrouvez la vitesse maximale normale de la route, sans jamais y être obligé. Les autres interdictions restent valables.'],
['B34', 'Fin d’interdiction de dépasser', 'Le dépassement redevient possible, à condition d’avoir la visibilité, la place et un marquage au sol qui le permet.'],
['B40', 'Fin de piste ou bande obligatoire pour cycles', 'Les cyclistes rejoignent la chaussée : attendez-vous à les voir s’insérer et laissez-leur de la place.'],
['B43', 'Fin de vitesse minimale obligatoire', 'Vous n’êtes plus tenu de rouler au moins à cette vitesse. Ce n’est pas la fin d’une limitation maximale.', 'Fond blanc barré de noir : fin d’un maximum. Fond bleu barré de rouge : fin d’un minimum.'],
['B44', 'Fin d’obligation de l’usage des chaînes à neige', 'Arrêtez-vous dans un endroit sûr pour les retirer : elles s’usent et abîment la route sur chaussée dégagée.'],
['B51', 'Sortie d’une zone 30', 'La limite de zone s’arrête : en agglomération, vous revenez en principe à 50 km/h, sauf autre panneau.'],
['B52', 'Entrée d’une zone de rencontre', 'Roulez à 20 km/h au plus et cédez le passage aux piétons, qui peuvent marcher sur la chaussée. Stationnez uniquement sur les emplacements marqués.', 'Tout le monde est sur l’image : tout le monde partage la rue, le piéton d’abord.'],
['B53', 'Sortie d’une zone de rencontre', 'La limite de 20 km/h et la priorité des piétons sur toute la chaussée prennent fin. Reprenez une allure adaptée, sans accélérer brusquement.'],
['B54', 'Entrée d’une aire piétonne', 'Espace réservé aux piétons. Les véhicules autorisés y roulent au pas et leur cèdent le passage.'],
['B55', 'Sortie d’une aire piétonne', 'Vous retrouvez les règles normales de circulation. Cédez le passage aux usagers de la voie que vous rejoignez.'],
['B56', 'Entrée d’une zone à faibles émissions', 'L’accès dépend de la vignette Crit’Air : lisez le panonceau, qui précise véhicules et horaires. Les règles sont locales, renseignez-vous avant le départ.', 'Un cercle vide surmonté du mot ZONE : interdiction de circuler, mais seulement pour certains véhicules.'],
['B58', 'Entrée d’une zone à équipements hivernaux obligatoires', 'Du 1er novembre au 31 mars, il faut quatre pneus hiver ou des chaînes ou chaussettes à neige à bord. L’obligation vaut même s’il n’y a pas de neige ce jour-là.'],
['B59', 'Sortie d’une zone à équipements hivernaux obligatoires', 'L’obligation d’équipement s’arrête ici. La prudence reste de mise si la route est enneigée.'],
['B6b1', 'Entrée d’une zone à stationnement interdit', 'Le stationnement est interdit dans toutes les rues, des deux côtés, jusqu’au panneau de sortie de zone, sauf emplacements aménagés.', 'Le rond posé dans un carré : l’interdiction ne s’arrête plus à la prochaine intersection.'],
['B50a', 'Sortie d’une zone à stationnement interdit', 'L’interdiction de zone prend fin. Vérifiez tout de même les panneaux et marquages de la rue où vous vous garez.']
],
indication: [
['C1a', 'Lieu aménagé pour le stationnement', 'Un parc ou des places vous attendent. Lisez le panonceau : il peut réserver les places ou limiter la durée.'],
['C1b', 'Stationnement gratuit à durée limitée, contrôlé par disque', 'Posez un disque européen bien visible derrière le pare-brise, réglé sur l’heure d’arrivée, et repartez avant la fin de la durée indiquée.'],
['C1c', 'Stationnement payant', 'Réglez à l’horodateur ou par application avant de quitter votre véhicule.'],
['C4a', 'Vitesse conseillée', 'La valeur est recommandée quand les conditions sont bonnes : ce n’est ni un minimum ni une limite. Allez moins vite si la situation l’exige.', 'Carré comme un carnet de conseils : le chiffre est recommandé, pas imposé.'],
['C4b', 'Fin de vitesse conseillée', 'La recommandation s’arrête : appliquez la limitation en vigueur sur la route.'],
['C5', 'Station de taxis', 'Emplacement réservé aux taxis en service : ni arrêt ni stationnement pour les autres véhicules.'],
['C6', 'Arrêt d’autobus', 'Ne vous y arrêtez pas. En agglomération, ralentissez ou arrêtez-vous pour laisser repartir le bus qui met son clignotant, et guettez les piétons qui traversent.'],
['C8', 'Emplacement d’arrêt d’urgence', 'À utiliser seulement en cas de panne ou de nécessité absolue, jamais pour une pause. Allumez les feux de détresse et mettez-vous à l’abri.', 'La ligne se creuse sur le côté comme une poche : on s’y glisse en cas de pépin.'],
['C12', 'Circulation à sens unique', 'Tous les véhicules vont dans votre sens : vous pouvez utiliser toute la largeur. Attention, des cyclistes peuvent être autorisés à venir en face.', 'Flèche fine dans un rond : ordre d’aller tout droit. Grosse flèche dans un carré : rue à sens unique.'],
['C13a', 'Impasse', 'La rue est sans issue pour les véhicules : vous devrez faire demi-tour. N’entrez que si vous y avez affaire.', 'Le bout rouge est un mur : la route s’arrête là.'],
['C13b', 'Annonce d’une impasse sur une voie latérale', 'C’est la rue sur le côté qui est sans issue, pas la vôtre. Poursuivez si vous cherchez un passage.'],
['C20a', 'Passage pour piétons', 'Le passage est à la hauteur du panneau : cédez à tout piéton engagé ou qui montre clairement qu’il veut traverser.'],
['C20c', 'Traversée de voies de tramway', 'Vous êtes à la hauteur des rails : cédez le passage au tramway et ne vous arrêtez pas dessus.'],
['C24a', 'Conditions particulières de circulation par voie', 'Chaque flèche représente une voie. Ici, une voie à contresens est ouverte aux cyclistes : gardez votre droite et contrôlez avant d’ouvrir une portière.', 'Les flèches qui montent vont dans votre sens, celles qui descendent viennent vers vous.'],
['C26a', 'Voie de détresse à droite', 'Freins défaillants dans une descente ? Engagez-vous dans ce couloir : ses graviers arrêtent le véhicule. Sinon, laissez-le toujours libre.', 'Un damier rouge et blanc signale l’issue de secours des freins.'],
['C27', 'Surélévation de chaussée', 'Le ralentisseur, le plateau ou le coussin est ici même : passez à 30 km/h au plus et surveillez ceux qui vous suivent.'],
['C28', 'Réduction du nombre de voies', 'Une voie se termine : rabattez-vous dans l’ordre, un véhicule de chaque file à la fois, clignotant mis.', 'Cherchez la flèche sans pointe : c’est la voie qui disparaît.'],
['C30', 'Créneau de dépassement à trois voies', 'Vous disposez de deux voies dans votre sens : dépassez, puis rabattez-vous bien avant la fin. Les usagers d’en face n’ont qu’une voie.'],
['C107', 'Route à accès réglementé', 'Interdite aux piétons, cyclistes, cyclomoteurs et véhicules lents. Ni arrêt, ni demi-tour, ni marche arrière. La vitesse est celle de la route, pas forcément celle d’une autoroute.', 'Une voiture seule sur le bleu : elle ne partage la route avec aucun usager lent.'],
['C108', 'Fin de route à accès réglementé', 'Les règles ordinaires reprennent : attendez-vous à des vélos, des tracteurs, des piétons et des intersections.'],
['C111', 'Entrée d’un tunnel', 'Allumez les feux de croisement, retirez vos lunettes de soleil et gardez vos distances. Demi-tour, marche arrière et arrêt sont interdits.'],
['C112', 'Sortie d’un tunnel', 'Adaptez l’éclairage à la luminosité et tenez bien le volant : le vent et l’éblouissement surprennent à la sortie.'],
['C113', 'Piste ou bande cyclable conseillée et réservée aux cycles', 'Les cyclistes peuvent rester sur la chaussée ; pour les autres, y circuler ou y stationner est interdit.'],
['C114', 'Fin d’une piste ou bande cyclable conseillée et réservée', 'Les cyclistes rejoignent la circulation générale : ralentissez et anticipez leur insertion.'],
['C115', 'Voie verte', 'Réservée aux piétons, aux véhicules non motorisés et aux cavaliers si un panonceau les admet. Vous n’y circulez pas en voiture.', 'Un ruban vert pour marcher et pédaler, sans moteur.'],
['C116', 'Fin de voie verte', 'Piétons et cyclistes reviennent sur la voie ordinaire : attendez-vous à les croiser.'],
['C207', 'Début d’une section d’autoroute', 'Limite de 130 km/h par temps sec, 110 par temps de pluie ou en permis probatoire. Interdit : piétons, vélos, cyclomoteurs, demi-tour et marche arrière.'],
['C208', 'Fin d’une section d’autoroute', 'Les règles de l’autoroute s’arrêtent : contrôlez votre compteur, vous roulez souvent plus vite que vous ne le croyez.'],
['COVOIT', 'Voie réservée au covoiturage et à certaines catégories', 'Réservée aux véhicules avec au moins deux occupants et aux catégories précisées sur place. Seul à bord, laissez cette voie libre.', 'Losange blanc : comptez les têtes, il en faut au moins deux.'],
['SR3', 'Zone de contrôle automatisé de la vitesse', 'Des radars peuvent se trouver dans les prochains kilomètres. Respectez la limite sans freiner brusquement.']
],
services: [
['CE1', 'Poste de secours', 'Lieu où des secours sont disponibles. À repérer en cas de blessé ou de malaise.'],
['CE2a', 'Poste d’appel d’urgence', 'Borne reliée directement aux services de dépannage et de secours, et qui permet de vous localiser. Sur autoroute, préférez-la au téléphone portable.'],
['CE14', 'Installations accessibles aux personnes handicapées ou à mobilité réduite', 'Signale un équipement accessible. Il accompagne toujours un autre panneau de service.'],
['CE15a', 'Poste de distribution de carburant', 'Une station est ouverte à proximité, 7 jours sur 7 et 24 heures sur 24. Faites le plein avant d’être sur la réserve.'],
['CE15e', 'Poste de carburant avec recharge pour véhicules électriques', 'La station propose du carburant et des bornes de recharge.'],
['CE16', 'Restaurant', 'Un restaurant est proche : profitez-en pour une vraie pause, au moins toutes les deux heures.'],
['CE17', 'Hôtel ou motel', 'Un hébergement est proche. En cas de somnolence, seul le sommeil est efficace.'],
['ID1', 'Lieu culturel ou patrimoine remarquable', 'Le fond marron signale un intérêt touristique, sans aucune obligation. Ne ralentissez pas brusquement pour le lire.', 'Marron comme la vieille pierre : culture et patrimoine.']
],
direction: [
['EB10', 'Entrée d’agglomération', 'Dès le panneau, roulez à 50 km/h au plus, sauf autre indication. L’avertisseur est interdit sauf danger immédiat.', 'Bord rouge : freinez, vous entrez en ville. Le panneau vaut 50 sans l’écrire.'],
['EB20', 'Fin d’agglomération', 'Les règles de la ville s’arrêtent : vous revenez à la limite de la route où vous roulez, par exemple 80 km/h sur une route à double sens.'],
['D21', 'Direction d’une localité, itinéraire local', 'Tournez du côté de la pointe pour rejoindre le lieu inscrit. Placé à l’intersection même : préparez la manœuvre avant.'],
['D21a', 'Direction par l’autoroute', 'Fond bleu : l’itinéraire passe par une autoroute. Évitez-le si votre véhicule n’y est pas admis.', 'Bleu comme le panneau d’autoroute : même couleur, même réseau.'],
['D21v', 'Direction par un grand itinéraire', 'Fond vert : liaison entre villes importantes par la route. Suivez les panneaux de la même couleur jusqu’à destination.', 'Vert pour les grandes villes, blanc pour les destinations locales.'],
['D31', 'Signalisation avancée de sortie', 'Annonce la voie à prendre pour la direction inscrite : mettez votre clignotant et déportez-vous dans la voie de sortie. Le cartouche donne le numéro de la route.'],
['E42', 'Numéro d’autoroute ou de route nationale', 'Fond rouge et lettre A ou N. Ce cartouche aide à suivre l’itinéraire et à indiquer votre position aux secours.', 'Les couleurs suivent la taille : rouge pour le réseau national, jaune pour le département, blanc pour la commune.'],
['E43', 'Numéro de route départementale', 'Fond jaune et lettre D. La route est gérée par le département.'],
['E44', 'Numéro de voie communale', 'Fond blanc et lettre C. Souvent une route étroite, à croisements difficiles.'],
['E45', 'Numéro d’itinéraire européen', 'Fond vert et lettre E. Il s’ajoute au numéro français de la même route et facilite les voyages à l’étranger.'],
['KD22', 'Direction de déviation', 'Suivez les panneaux jaunes jusqu’à la fin de la déviation : ils contournent la route fermée.', 'Jaune : c’est provisoire. La couleur est la même pour tous les panneaux de chantier.']
],
balises: [
['J1', 'Balise de virage', 'Posée à l’extérieur de la courbe, elle en dessine le tracé, surtout de nuit. Une série de balises blanches annonce un virage à prendre à allure réduite.'],
['J3', 'Balise d’intersection', 'Placée aux angles d’une intersection pour la rendre visible. Elle ne donne aucune priorité : cherchez les panneaux ou appliquez la priorité à droite.', 'Un anneau rouge sur un poteau blanc : une route coupe la vôtre.'],
['J4', 'Balise de virage à chevron', 'Le chevron pointe dans le sens du virage. Il renforce l’alerte quand la courbe est serrée : ralentissez franchement avant.'],
['J5', 'Balise de tête d’îlot', 'Elle marque le début d’un îlot ou d’un terre-plein : passez à droite, du côté de la flèche.'],
['J6', 'Délinéateur', 'Balises blanches à bande noire placées de chaque côté de la route pour en montrer les bords, de nuit ou par brouillard.'],
['J10', 'Balises d’approche d’un passage à niveau', 'Trois bandes à environ 150 m des voies, deux à 100 m, une à 50 m. Ralentissez dès la première.', 'Une bande vaut environ 50 m : comptez-les comme un compte à rebours, 3, 2, 1.'],
['J11', 'Balise de renforcement d’une ligne continue', 'Tige souple qui rend infranchissable, à la vue, une ligne continue. Ne passez pas entre deux balises.'],
['G1', 'Croix de Saint-André : position d’un passage à niveau', 'Placée juste avant les voies. Cédez toujours le passage au train et ne vous engagez que si la sortie est libre. Deux croix superposées signalent plusieurs voies.'],
['K2', 'Barrage de travaux', 'Il ferme tout ou partie de la chaussée : contournez-le en suivant le balisage, sans jamais le déplacer.'],
['K5a', 'Cône de chantier', 'Une rangée de cônes trace une nouvelle limite de voie : ne la franchissez pas, même si l’espace derrière semble libre.'],
['K8', 'Signal de position d’une déviation ou d’un rétrécissement temporaire', 'Les chevrons rouges montrent de quel côté partir. Ils se trouvent là où la trajectoire change : vous devez déjà avoir ralenti.', 'Chevron rouge : provisoire. Chevron bleu : virage permanent.'],
['AK3', 'Chaussée rétrécie temporairement', 'Chantier : la largeur diminue. Ralentissez, serrez du bon côté et respectez le sens prioritaire indiqué sur place.'],
['AK4', 'Chaussée glissante temporairement', 'Boue, gravillons ou liquide sur la route : réduisez l’allure et gardez de larges distances.'],
['AK5', 'Travaux', 'Des ouvriers et des engins sont proches : ralentissez, écartez-vous et obéissez aux agents qui règlent la circulation.', 'Fond jaune : le danger est temporaire, et le panneau passe avant la signalisation habituelle.'],
['AK14', 'Autre danger temporaire', 'Danger provisoire précisé par un panonceau. Souvent posé en urgence : attendez-vous à trouver des personnes ou un véhicule sur la chaussée.'],
['AK17', 'Feux tricolores temporaires', 'Un alternat par feux approche : préparez-vous à l’arrêt et à croiser une file. Arrêtez-vous avant le feu, même si la voie d’en face semble libre.'],
['AK31', 'Accident', 'Un accident encombre la route : ralentissez, allumez vos feux de détresse si le trafic s’arrête et ne freinez pas pour regarder.']
],
panonceaux: [
['M1', 'Panonceau de distance', 'Indique la distance entre le panneau et le début du danger ou de la règle : rien ne s’applique avant.', 'Un nombre seul : c’est dans. Un nombre entre deux flèches : c’est pendant.'],
['M2', 'Panonceau d’étendue', 'Indique la longueur de la section concernée : le danger ou la règle commence au panneau et dure sur cette distance.'],
['M3a', 'Panonceau de position', 'La flèche désigne la voie concernée par le panneau. Les autres voies suivent leurs propres règles.'],
['M3b1', 'Panonceau directionnel', 'Montre de quel côté se trouve ce que le panneau annonce. Une distance peut l’accompagner.'],
['M4a', 'Panonceau de catégorie : véhicules de 3,5 t au plus', 'Le panneau ne vise que ces véhicules, donc votre voiture. Un panonceau restreint le panneau, il ne l’étend pas.'],
['M4d1', 'Panonceau de catégorie : cycles', 'Le panneau placé au-dessus ne concerne que les cyclistes.'],
['M4f', 'Panonceau de catégorie : véhicules dépassant le poids indiqué', 'Le panneau ne vise que les véhicules ou ensembles dont le poids total autorisé dépasse ce chiffre.'],
['M4g', 'Panonceau de catégorie : véhicules de transport de marchandises', 'La règle ne vise que les véhicules affectés au transport de marchandises. En voiture particulière, vous n’êtes pas concerné.'],
['M5', 'Panonceau d’annonce d’un STOP', 'Placé sous un triangle, il annonce un arrêt obligatoire à la distance écrite. Préparez l’arrêt.'],
['M6a', 'Panonceau de stationnement ou d’arrêt gênant', 'Votre véhicule peut être enlevé et mis en fourrière, en plus de l’amende. Cherchez une autre place, même pour quelques minutes.', 'La dépanneuse sur l’image emmène la voiture : ce sera la vôtre.'],
['M6h', 'Emplacement réservé aux personnes handicapées', 'Seuls les véhicules affichant la carte de stationnement ou la carte mobilité inclusion peuvent s’y garer. S’y arrêter, même brièvement, est interdit aux autres.'],
['M8a', 'Panonceau d’application : début de la prescription', 'Flèche vers le haut : l’interdiction de stationner ou de s’arrêter commence au panneau. Flèche vers le bas : elle s’y termine.', 'La flèche montre la partie de rue concernée : devant vous, ou derrière vous.'],
['M9z', 'Panonceau d’indications diverses', 'Le texte précise le panneau : horaires, rappel, exception ou nature du danger. Lisez-le avant d’appliquer la règle.'],
['M12', 'Cédez-le-passage cycliste au feu', 'Autorise les cyclistes à franchir le feu rouge dans la direction de la flèche, en cédant le passage à tous, piétons compris. En voiture, vous restez arrêté.', 'Le triangle pointe en bas dit tout : le cycliste passe, mais il cède.']
],
feux: [
['R11-rouge', 'Feu rouge', 'Arrêtez-vous avant la ligne d’effet du feu, ou à hauteur du feu si elle n’existe pas. Ne dépassez pas la ligne, même de peu.'],
['R11-orange', 'Feu orange fixe', 'Arrêtez-vous, sauf si vous êtes trop près pour le faire en sécurité. Ce n’est pas une invitation à accélérer.', 'Il dure en général 3 secondes en ville : l’orange annonce le rouge, pas une dernière chance.'],
['R11-vert', 'Feu vert', 'Vous pouvez passer si l’intersection est libre. En tournant, cédez aux piétons ; à gauche, cédez aussi à ceux d’en face.'],
['R11-oc', 'Feu orange clignotant', 'Passage autorisé avec prudence : ralentissez et respectez les panneaux de priorité. Sans panneau, appliquez la priorité à droite.', 'Quand le feu cligne, les panneaux se réveillent.'],
['R14d', 'Feu à flèche directionnelle', 'Il ne concerne que les véhicules allant dans la direction de la flèche. Placez-vous dans la bonne voie avant le feu et suivez le feu qui vous correspond.'],
['R17-stop', 'Signal d’arrêt pour bus et tramways', 'La barre horizontale leur impose l’arrêt. En voiture, ignorez ce signal et suivez votre propre feu.', 'Une barre couchée ferme le passage, une barre debout l’ouvre.'],
['R17-va', 'Signal de passage pour bus et tramways', 'La barre verticale autorise le bus ou le tramway à passer : il peut démarrer avant vous. Votre feu à vous peut être encore rouge.'],
['R21-croix', 'Voie fermée à la circulation', 'Ne circulez pas sur la voie située sous cette croix rouge. Changez de voie dès que possible, en sécurité.'],
['R21-fleche', 'Voie ouverte à la circulation', 'Vous pouvez circuler sur la voie située sous la flèche verte. Au péage, elle indique une voie ouverte.'],
['R21-oblique', 'Voie bientôt fermée : rabattez-vous', 'Quittez cette voie du côté indiqué par la flèche : une croix rouge peut suivre. Clignotant, contrôle, puis changement de voie.'],
['R22', 'Feu bicolore de contrôle d’accès', 'Il régule l’entrée, par exemple à un péage ou sur une bretelle : arrêt au rouge, passage au vert. Souvent un seul véhicule passe à la fois.'],
['R24', 'Feu rouge clignotant', 'Arrêt absolu : un train, un pont mobile ou un autre danger arrive. Attendez l’extinction complète du feu, même si rien n’est en vue.', 'Orange qui cligne : prudence. Rouge qui cligne : personne ne passe.'],
['R25', 'Feu pour piétons', 'Bonhomme rouge : le piéton attend. Bonhomme vert : il peut s’engager. En tournant au vert, vous devez laisser passer les piétons, dont le feu peut être vert aussi.']
]
};

/* ---------- interface ---------- */
var liste = [];
Object.keys(TEXTES).forEach(function (cat) {
  TEXTES[cat].forEach(function (t) { var o = { code: t[0], nom: t[1], cat: cat, desc: t[2] }; if (t[3]) o.astuce = t[3]; liste.push(o); });
});
var CATS = {}; liste.forEach(function (o) { CATS[o.code] = o.cat; });
var LIBELLES = { balises: 'Balise ou signal temporaire', panonceaux: 'Panonceau', feux: 'Signal lumineux' };
function dessiner(ref, opts) {
  var s = String(ref === undefined || ref === null ? '' : ref), i = s.indexOf(':'), code = (i < 0 ? s : s.slice(0, i)).trim(), v = i < 0 ? '' : s.slice(i + 1).trim(), d = null, label;
  if (Object.prototype.hasOwnProperty.call(D, code)) { try { d = D[code](v); } catch (e) { d = null; } }
  label = (opts && opts.label) || (d ? LIBELLES[CATS[code]] || 'Panneau de signalisation' : 'Panneau inconnu');
  if (!d) d = svg('0 0 100 100', R(2, 2, 96, 96, '#c9ced3', 10) + T('?', 50, 50, 60, { f: '#5d646b' }));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + d.vb + '" role="img" aria-label="' + esc(label) + '">' + d.x + '</svg>';
}
window.Panneaux = { liste: liste, svg: dessiner };
})();
