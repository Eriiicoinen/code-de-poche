/* Dessins de l'interface : la mascotte D'Autagnan et le tapis de circuit du parcours. Expose window.Carte. */
(function () {
'use strict';
var L = 320, PAS = 132, TETE = 128; /* largeur de la colonne, écart entre deux arrêts, place de la pancarte */
var uid = 0;

/* ───────────── Mascotte vue de face ───────────── */
/* humeur : content, fier (yeux plissés), triste, malin (clin d'œil) */
function mascotte(humeur) {
  var i = 'ms' + (++uid), h = humeur || 'content';
  function oeil(x) {
    if (h === 'fier' || (h === 'malin' && x > 100)) return '<path d="M' + (x - 10) + ' 95q10-13 20 0" fill="none" stroke="#17213a" stroke-width="5" stroke-linecap="round"/>';
    var dy = h === 'triste' ? 4 : 0;
    return '<ellipse cx="' + x + '" cy="' + (91 + dy) + '" rx="8" ry="10" fill="#17213a"/><circle cx="' + (x + 3) + '" cy="' + (87 + dy) + '" r="3" fill="#fff"/>' + (h === 'triste' ? '<path d="M' + (x - 11) + ' ' + (x < 100 ? 82 : 76) + 'l22 ' + (x < 100 ? -6 : 6) + '" stroke="#17213a" stroke-width="4" stroke-linecap="round"/>' : '');
  }
  return '<svg class="mascotte" viewBox="0 -14 200 200" aria-hidden="true"><defs><linearGradient id="' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7cf0"/><stop offset="1" stop-color="#1b4fc4"/></linearGradient><clipPath id="' + i + 'c"><path d="M26 126c0-20 12-28 32-28h84c20 0 32 8 32 28v18c0 10-7 17-17 17H43c-10 0-17-7-17-17z"/></clipPath></defs>'
    + '<ellipse cx="100" cy="174" rx="78" ry="8" fill="#0b1530" opacity=".22"/><rect x="36" y="140" width="28" height="34" rx="9" fill="#1c2433"/><rect x="136" y="140" width="28" height="34" rx="9" fill="#1c2433"/>'
    /* habitacle et pare-brise */
    + '<path d="M46 112c3-34 12-52 34-55h40c22 3 31 21 34 55z" fill="#1b4fc4"/><path d="M58 108c3-27 10-39 25-41h34c15 2 22 14 25 41z" fill="#eef6ff"/><path d="M112 67h5c15 2 22 14 25 41h-14z" fill="#d3e6fb"/>'
    + oeil(82) + oeil(118)
    /* caisse, croix de la casaque */
    + '<path d="M26 126c0-20 12-28 32-28h84c20 0 32 8 32 28v18c0 10-7 17-17 17H43c-10 0-17-7-17-17z" fill="url(#' + i + ')"/><g clip-path="url(#' + i + 'c)"><path d="M26 148h148v14H26z" fill="#143f9f"/><path d="M96 96h8v66h-8z" fill="#fff" opacity=".92"/><path d="M26 101q74-12 148 0v4q-74-12-148 0z" fill="#7faaf8"/></g>'
    + '<circle cx="46" cy="122" r="11" fill="#fff"/><circle cx="46" cy="122" r="8" fill="#ffd34d"/><circle cx="154" cy="122" r="11" fill="#fff"/><circle cx="154" cy="122" r="8" fill="#ffd34d"/>'
    /* moustache et barbiche */
    + '<path d="M100 122c-9-8-24-5-31 5-4 6-10 6-12 1-3 13 10 20 23 14 8-3 15-7 20-12 5 5 12 9 20 12 13 6 26-1 23-14-2 5-8 5-12-1-7-10-22-13-31-5z" fill="#3a2418"/>'
    + (h === 'triste' ? '<path d="M92 150q8-7 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' : '<path d="M88 144q12 13 24 0z" fill="#fff"/><path d="M95 152h10l-5 13z" fill="#3a2418"/>')
    /* chapeau et plume */
    + '<path d="M122 42c20 4 52-6 62-46 12 26 2 58-30 64-14 2-26-6-32-18z" fill="#e5383b"/><path d="M124 45c22 6 46-6 58-40" fill="none" stroke="#ff9a94" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M68 54c-2-28 8-40 32-42 24-1 34 12 34 40-20 9-46 9-66 2z" fill="#22305a"/><path d="M68 44c20 8 46 8 66-1v11c-20 9-46 9-66 2z" fill="#ffc72c"/><path d="M34 58c18-8 26-6 35-5 20 6 44 6 64-1 12-3 24-2 35 6-22 17-108 18-134 0z" fill="#17213f"/><path d="M34 58c30 9 100 9 134 0-22 17-108 18-134 0z" fill="#2f4078"/></svg>';
}
/* Voiture vue de dessus, pointée vers le haut */
function voiture() {
  return '<svg viewBox="-24 -36 48 72" aria-hidden="true"><rect x="-17" y="-28" width="36" height="62" rx="12" fill="#0b1530" opacity=".25"/><path d="M-19-18h4v12h-4zM15-18h4v12h-4zM-19 10h4v13h-4zM15 10h4v13h-4z" fill="#1c2433"/><rect x="-16" y="-32" width="32" height="62" rx="12" fill="#2f6bea"/><path d="M-3-32h6v62h-6z" fill="#fff"/><path d="M-12-14q12-8 24 0l-2 9h-20z" fill="#cfe5fb"/><path d="M-11 17q11 6 22 0l-1 6q-10 4-20 0z" fill="#cfe5fb"/><circle cx="-9" cy="-29" r="3" fill="#ffd34d"/><circle cx="9" cy="-29" r="3" fill="#ffd34d"/><path d="M6 4c8 2 14 8 13 20-7 1-13-5-14-13z" fill="#e5383b"/><ellipse cx="0" cy="5" rx="14" ry="12" fill="#17213f"/><circle cx="0" cy="5" r="8" fill="#ffc72c"/><circle cx="0" cy="4.500" r="6.500" fill="#2f4078"/></svg>';
}

/* ───────────── Décors : origine au pied de l'objet ───────────── */
var OM = '<ellipse cx="3" cy="0" rx="19" ry="4.500" fill="#0b1530" opacity=".14"/>';
var OBJ = {
  arbre: OM + '<path d="M-3 0v-14h6V0z" fill="#8a5a35"/><circle cx="0" cy="-27" r="17" fill="#3f9d58"/><path d="M0-44a17 17 0 0 1 0 34 20 20 0 0 0 0-34z" fill="#2f8248"/><circle cx="-6" cy="-32" r="6" fill="#67bd79"/>',
  buisson: OM + '<path d="M-20 0c-4-12 6-18 11-14C-6-24 8-24 10-14c7-4 15 4 10 14z" fill="#4dab62"/><path d="M4 0c4-6 6-12 6-14 7-4 15 4 10 14z" fill="#37894b"/>',
  sapin: OM + '<path d="M-3 0v-8h6v8z" fill="#7b5030"/><path d="M0-52 12-34H7l11 14h-6L21-6h-42l9-14h-6l11-14h-5z" fill="#2f7d5b"/><path d="M0-52 12-34H7l11 14h-6L21-6H0z" fill="#226447"/>',
  sapinneige: OM + '<path d="M-3 0v-8h6v8z" fill="#7b5030"/><path d="M0-52 12-34H7l11 14h-6L21-6h-42l9-14h-6l11-14h-5z" fill="#3c8f7c"/><path d="M0-52l8 12-5 3-3-3-4 3-4-3zM-10-26l4-5 4 4 5-4 6 6-4 3-5-3-5 3z" fill="#fff"/>',
  maison: OM + '<path d="M-20 0v-24h40V0z" fill="#fff6e6"/><path d="M4 0v-24h16V0z" fill="#ecdcc0"/><path d="M-25-22 0-44l25 22z" fill="#e2603f"/><path d="M0-44l25 22H4z" fill="#c24a2d"/><path d="M-13 0v-13h9V0z" fill="#8a5a35"/><path d="M8-16h8v8H8z" fill="#8cc7ef"/>',
  maisonb: OM + '<path d="M-20 0v-24h40V0z" fill="#fff6e6"/><path d="M4 0v-24h16V0z" fill="#ecdcc0"/><path d="M-25-22 0-44l25 22z" fill="#3a73c9"/><path d="M0-44l25 22H4z" fill="#2a59a4"/><path d="M-13 0v-13h9V0z" fill="#b5402c"/><path d="M8-16h8v8H8z" fill="#ffe08a"/>',
  immeuble: OM + '<path d="M-17 0v-60h34V0z" fill="#fdeedb"/><path d="M5 0v-60h12V0z" fill="#e8d2b4"/><path d="M-19-64h38v6h-38z" fill="#d9573a"/><path d="M-12-52h6v7h-6zM-3-52h6v7h-6zM8-52h5v7H8zM-12-38h6v7h-6zM-3-38h6v7h-6zM8-38h5v7H8zM-12-24h6v7h-6zM-3-24h6v7h-6zM8-24h5v7H8z" fill="#6fb2e4"/><path d="M-7 0v-12h9V0z" fill="#7b5030"/>',
  foin: OM + '<rect x="-17" y="-24" width="34" height="24" rx="11" fill="#d99a26"/><circle cx="-7" cy="-12" r="11.500" fill="#efb743"/><path d="M-7-19a7 7 0 1 1-7 7 5 5 0 1 1 5 4" fill="none" stroke="#b97d14" stroke-width="2.200"/>',
  eolienne: OM + '<path d="M-2.500 0-1-50h2L2.500 0z" fill="#f4f7fb"/><g fill="#fff" stroke="#c5d0dd" stroke-width=".6"><path d="M0-52c-4-8-3-18 0-26 3 8 4 18 0 26zM0-50c8-2 17 2 22 9-8-1-17-3-22-9zM0-50c-2 8-10 13-19 13 4-7 11-13 19-13z"/></g><circle cx="0" cy="-51" r="3" fill="#d33a33"/>',
  etoile: '<path d="M0-22l2.500 6.500L9-13l-6.500 2.500L0-4l-2.500-6.500L-9-13l6.500-2.500z" fill="#ffe9a3"/>',
  flocon: '<path d="M0-24V-4M-8.700-19 8.700-9M8.700-19-8.700-9" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
  montagne: '<path d="M-42 0-8-56 6-36l8-12L46 0z" fill="#6f86c4"/><path d="M-8-56 6-36l8-12L46 0H4z" fill="#566cab"/><path d="M-8-56-21-35l7 4 6-6 7 7 5-8z" fill="#fff"/>',
  palmier: OM + '<path d="M-3 0c0-14 1-22 5-32l4 1C2-20 2-12 3 0z" fill="#a8713f"/><g fill="#3b9c5c"><path d="M4-33C-6-44-18-40-22-30c9-3 17-4 26-3zM4-33C2-46 14-52 24-46c-9 2-15 6-20 13zM4-33c12-6 22 0 22 11-7-6-13-10-22-11zM4-33c-8 0-14 8-13 18 3-8 7-14 13-18z"/></g>',
  parasol: OM + '<path d="M-1.500 0v-38h3V0z" fill="#fff"/><path d="M-24-24a24 20 0 0 1 48 0z" fill="#e5383b"/><path d="M-10-24c0-10 4-18 10-20 6 2 10 10 10 20z" fill="#fff"/>',
  bateau: '<path d="M-22-9h44L14 2h-28z" fill="#e2603f"/><path d="M-1-46v36h-18z" fill="#fff"/><path d="M2-40v30h15z" fill="#ffd34d"/><path d="M-26 4q7-5 13 0t13 0 13 0 13 0" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>',
  cone: OM + '<path d="M-14-4h28v5h-28z" fill="#d4551c"/><path d="M-3-32h6L10-4h-20z" fill="#ff7a2f"/><path d="M-5.500-22h11l2 8h-15z" fill="#fff"/>',
  pneu: OM + '<circle cx="0" cy="-18" r="18" fill="#2b3342"/><circle cx="0" cy="-18" r="10" fill="#cfd7e0"/><circle cx="0" cy="-18" r="4" fill="#7d8896"/><path d="M0-28v20M-10-18h20" stroke="#7d8896" stroke-width="2"/>',
  bidon: OM + '<path d="M-14 0v-28l7-7h21V0z" fill="#e5383b"/><path d="M6-35h8V0H6z" fill="#bd2629"/><path d="M-9-40h9v6h-9z" fill="#2b3342"/><path d="M-9-7 2-22M2-7-9-22" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>',
  hopital: OM + '<path d="M-24 0v-38h48V0z" fill="#fff"/><path d="M8 0v-38h16V0z" fill="#dfe8f1"/><path d="M-9-54H9v17H-9z" fill="#1b62c9"/><path d="M-4-50v9M4-50v9M-4-45.500h8" stroke="#fff" stroke-width="2.600"/><path d="M-18-30h7v7h-7zM11-30h7v7h-7zM-18-16h7v7h-7zM11-16h7v7h-7z" fill="#8cc7ef"/><path d="M-6 0v-16H6V0z" fill="#5a86b4"/>',
  lampadaire: '<ellipse cx="2" cy="0" rx="9" ry="3" fill="#0b1530" opacity=".14"/><path d="M-1.500 0v-46h12v3h-9V0z" fill="#4a5568"/><path d="M5-44h11l-2 6H7z" fill="#ffe28a"/>',
  fleur: '<path d="M0 0v-12" stroke="#37894b" stroke-width="2.500"/><g fill="#fff"><circle cx="0" cy="-20" r="4"/><circle cx="-5" cy="-15" r="4"/><circle cx="5" cy="-15" r="4"/><circle cx="-3" cy="-10" r="4"/><circle cx="3" cy="-10" r="4"/></g><circle cx="0" cy="-15" r="3" fill="#ffc72c"/>',
  drapeau: '<ellipse cx="2" cy="0" rx="9" ry="3" fill="#0b1530" opacity=".14"/><path d="M-1.500 0v-48h3V0z" fill="#5b4632"/><path d="M1.500-48h26l-7 9 7 9h-26z" fill="#1b4fc4"/><path d="M8-48h4v18H8zM1.500-41h23v4h-22z" fill="#fff"/>',
  chateau: '<ellipse cx="4" cy="0" rx="50" ry="6" fill="#0b1530" opacity=".14"/><path d="M-30 0v-36h60V0z" fill="#fff1d6"/><path d="M4 0v-36h26V0z" fill="#ecd6ab"/><path d="M-46 0v-52h22V0zM24 0v-52h22V0z" fill="#fdf6e6"/><path d="M-32 0v-52h8V0zM38 0v-52h8V0z" fill="#ecd6ab"/><path d="M-50-50l15-28 15 28zM20-50l15-28 15 28z" fill="#3a5fb8"/><path d="M-35-78l15 28h-11zM35-78l15 28H39z" fill="#2a478e"/><path d="M-9 0v-14a9 9 0 0 1 18 0V0z" fill="#6b4526"/><path d="M-39-40h6v9h-6zM31-40h6v9h-6zM-4-31h8v8h-8z" fill="#5b7fd0"/><path d="M-35-78v-13l11 4-11 4M35-78v-13l11 4-11 4" fill="#e5383b" stroke="#6b4526" stroke-width="1.500"/>'
};
/* champ clair, champ nuit, texte clair ou foncé, objets */
var DECOR = [
  { j: '#b9e38f', n: '#23412c', o: ['maison', 'arbre', 'buisson', 'maisonb', 'fleur'] },
  { j: '#ffdf8c', n: '#4a3b1a', o: ['immeuble', 'arbre', 'maison', 'immeuble', 'lampadaire'] },
  { j: '#f8c95a', n: '#4b3812', o: ['foin', 'arbre', 'eolienne', 'foin', 'maison'] },
  { j: '#a9e0cd', n: '#1d423c', o: ['immeuble', 'buisson', 'maisonb', 'arbre', 'cone'] },
  { j: '#ffb999', n: '#4c2b20', o: ['lampadaire', 'maison', 'arbre', 'maisonb', 'buisson'] },
  { j: '#2b3f78', n: '#1a2750', b: 1, o: ['sapinneige', 'flocon', 'montagne', 'etoile', 'sapinneige'] },
  { j: '#8fd9f0', n: '#173f52', o: ['palmier', 'bateau', 'parasol', 'bateau', 'palmier'] },
  { j: '#ffc4cf', n: '#4a2631', o: ['maisonb', 'arbre', 'fleur', 'maison', 'buisson'] },
  { j: '#ffbe73', n: '#4a3014', o: ['pneu', 'cone', 'bidon', 'pneu', 'cone'] },
  { j: '#ff9f8f', n: '#4e2420', o: ['hopital', 'arbre', 'cone', 'maison', 'arbre'] },
  { j: '#86d392', n: '#1d4427', o: ['sapin', 'eolienne', 'arbre', 'sapin', 'fleur'] },
  { j: '#ffd955', n: '#4a3c10', o: ['drapeau', 'arbre', 'chateau', 'drapeau', 'buisson'] }
];
function alea(s) { var h = s * 7919 + 13; return function () { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; }; }
function pose(o, x, y, k) { return '<use href="#o-' + o + '" transform="translate(' + Math.round(x) + ' ' + Math.round(y) + ')' + (k && k !== 1 ? ' scale(' + k + ')' : '') + '"/>'; }
/* les symboles, une seule fois par page */
function symboles() { return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Object.keys(OBJ).map(function (k) { return '<g id="o-' + k + '">' + OBJ[k] + '</g>'; }).join('') + '</defs></svg>'; }

var hauteur = function (n) { return TETE + n * PAS + 14; };
var arret = function (k, d) { return { x: (k + d) % 2 ? 232 : 88, y: TETE + PAS / 2 + k * PAS - 6 }; }; /* d : décalage pour alterner d'une étape à l'autre */
function route(n, d) {
  var p = 'M160-4V' + (TETE - 34), x = 160, y = TETE - 34, k, a, m;
  for (k = 0; k < n; k++) { a = arret(k, d); m = (a.y - y) * .52; p += 'C' + x + ' ' + (y + m) + ' ' + a.x + ' ' + (a.y - m) + ' ' + a.x + ' ' + a.y; x = a.x; y = a.y; }
  m = hauteur(n) + 4; return p + 'C' + x + ' ' + (y + 46) + ' 160 ' + (m - 40) + ' 160 ' + m;
}
/* fond d'une étape : i = numéro (0…), n = arrêts, d = décalage, large = décor des bords d'écran */
function fond(i, n, d, large) {
  var D = DECOR[i], H = hauteur(n), r = route(n, d), rnd = alea(i + 3), s = '', k, a, x, y, o = 0;
  var prend = function () { return D.o[o++ % D.o.length]; };
  if (i) s += '<path class="vague" style="--cj:' + DECOR[i - 1].j + ';--cn:' + DECOR[i - 1].n + '" d="M-1100-2v12q55 16 110 0' + new Array(22).join('t110 0') + 'V-2z"/>';
  /* taches de terrain */
  for (k = 0; k < (large ? 14 : 4); k++) s += '<ellipse class="tache" cx="' + Math.round((large ? -700 : 0) + rnd() * (large ? 1720 : 320)) + '" cy="' + Math.round(60 + rnd() * (H - 100)) + '" rx="' + Math.round(60 + rnd() * 70) + '" ry="' + Math.round(18 + rnd() * 20) + '"/>';
  s += '<path class="r0" d="' + r + '"/><path class="r1" id="rt-' + i + '" d="' + r + '"/><path class="r2" d="' + r + '"/>';
  if (large) for (y = 60; y < H - 10; y += 104) for (x = -640; x < 960; x += 108) if (x < -70 || x > 400) if (rnd() < .62) s += pose(prend(), x + rnd() * 60, y + rnd() * 50, 1.15);
  s += pose(prend(), 22, 70, .9) + pose(prend(), 300, 66, .9);
  for (k = 0; k < n; k++) { a = arret(k, d); s += pose(prend(), a.x < 160 ? 14 : 306, a.y + 20, .95) + (k < n - 1 ? pose(prend(), a.x < 160 ? 268 : 54, a.y + 76, .8) : ''); }
  return '<svg class="fond" viewBox="0 0 320 ' + H + '" width="320" height="' + H + '" aria-hidden="true"><g class="decor">' + s + '</g></svg>';
}
/* petites chaussées vues de dessus, pour les lignes au sol */
function ligne(k) {
  var b = '#fff', t = { discontinue: '<path d="M50-10v24M50 38v24M50 86v24"/>', dissuasion: '<path d="M50-14v26M50 20v26M50 54v26M50 88v26"/>', 'continue': '<path d="M50-4v108"/>', mixte: '<path d="M44-4v108M57-6v24M57 38v24M57 82v24"/>' }[k] || '';
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="14" fill="#4a556b"/><g stroke="' + b + '" stroke-width="7">' + t + '</g></svg>';
}
window.Carte = { ligne: ligne, mascotte: mascotte, voiture: voiture, symboles: symboles, fond: fond, hauteur: hauteur, arret: arret, DECOR: DECOR, OBJ: OBJ };
})();
