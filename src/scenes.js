/* Scenes : transforme une scène JSON (voir SPEC.md) en illustration SVG 640×400. */
(function () {
'use strict';
var W = 640, HT = 400, FONT = 'Overpass, Arial, sans-serif', uid = 0, K = null;

/* ───────────── outils de dessin ───────────── */
function n(v) { v = Math.round(v * 10) / 10; return isFinite(v) ? String(v) : '0'; }
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function un(v, l, d) { return l.indexOf(v) >= 0 ? v : d; }
function li(a, m) { return Array.isArray(a) ? a.filter(function (x) { return x !== null && x !== undefined; }).slice(0, m) : []; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function r(x, y, w, h, f, rx, e) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(Math.max(0, w)) + '" height="' + n(Math.max(0, h)) + '"' + (rx ? ' rx="' + n(rx) + '"' : '') + ' fill="' + f + '"' + (e ? ' ' + e : '') + '/>'; }
function p(d, f, e) { return '<path d="' + d + '" fill="' + f + '"' + (e ? ' ' + e : '') + '/>'; }
function c(x, y, q, f, e) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(q) + '" fill="' + f + '"' + (e ? ' ' + e : '') + '/>'; }
function el(x, y, a, b, f, e) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b) + '" fill="' + f + '"' + (e ? ' ' + e : '') + '/>'; }
function ln(d, s, w, e) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + n(w) + '" stroke-linecap="round" stroke-linejoin="round"' + (e ? ' ' + e : '') + '/>'; }
function tx(x, y, s, z, f, e) { return '<text x="' + n(x) + '" y="' + n(y) + '" font-family="' + FONT + '" font-weight="700" font-size="' + n(z) + '" fill="' + f + '" text-anchor="middle"' + (e ? ' ' + e : '') + '>' + esc(s) + '</text>'; }
function g(t, s, e) { return '<g' + (t ? ' transform="' + t + '"' : '') + (e ? ' ' + e : '') + '>' + s + '</g>'; }
function op(o) { return 'opacity="' + o + '"'; }
function deux(f) { return f(-1) + f(1); }
function poly(a) { return 'M' + a.map(function (q) { return n(q[0]) + ' ' + n(q[1]); }).join('L').replace(/ -/g, '-') + 'Z'; }
function polyE(a) { return poly(a.map(function (q) { return [Math.round(q[0]), Math.round(q[1])]; })); }
function hx(h) { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
function mix(a, b, t) { var A = hx(a), B = hx(b); return '#' + A.map(function (v, i) { return ('0' + Math.round(v + (B[i] - v) * t).toString(16)).slice(-2); }).join(''); }
function def(k, f) { if (!K.d[k]) { K.d[k] = 'sc' + K.id + '-' + (K.k++); var x = f(K.d[k]); K.defs += x; } return K.d[k]; }
/* dégradé linéaire : couleurs [c | [offset, c, opacité]] ; sens 'v' (défaut) ou 'h' */
function lg(st, h) {
  return 'url(#' + def('l' + JSON.stringify(st) + (h || ''), function (i) {
    return '<linearGradient id="' + i + '" x1="0" y1="0" ' + (h ? 'x2="1" y2="0"' : 'x2="0" y2="1"') + '>' + stops(st) + '</linearGradient>';
  }) + ')';
}
function rg(st) { return 'url(#' + def('r' + JSON.stringify(st), function (i) { return '<radialGradient id="' + i + '">' + stops(st) + '</radialGradient>'; }) + ')'; }
function stops(st) {
  return st.map(function (s, i) {
    var a = Array.isArray(s) ? s : [i / (st.length - 1), s];
    return '<stop offset="' + n(a[0] * 100) + '%" stop-color="' + a[1] + '"' + (a[2] !== undefined ? ' stop-opacity="' + a[2] + '"' : '') + '/>';
  }).join('');
}
function clip(k, s) { return 'clip-path="url(#' + def('c' + k, function (i) { return '<clipPath id="' + i + '">' + s + '</clipPath>'; }) + ')"'; }
function sym(k, f) { return def('s' + k, function (i) { return '<g id="' + i + '">' + f() + '</g>'; }); }
function use(i, x, y, s, sx) { return '<use href="#' + i + '" transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + (sx ? (sx * s).toFixed(3) + ' ' : '') + s.toFixed(3) + ')"/>'; }
function graine(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6D2B79F5 | 0; var t = Math.imul(h ^ (h >>> 13), 3266489909); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; }
function clign(s) { return '<g>' + s + (K.anim ? '<animate attributeName="opacity" values="1;.35" keyTimes="0;.55" calcMode="discrete" dur="1.1s" repeatCount="indefinite"/>' : '') + '</g>'; }
function lueur(x, y, q, col) { return c(x, y, q, rg([[0, mix(col, '#ffffff', .45), .95], [.3, col, .7], [1, col, 0]])); }
function ombre(rx, ry, y) { return el(rx * .06, y || 0, rx, ry, '#05080c', op(K.nuit ? .55 : .3)); }

/* ───────────── panneaux, voyants, icônes ───────────── */
function lire(raw) {
  var m = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(raw || '');
  if (!m) return null;
  var v = /viewBox\s*=\s*["']([^"']+)["']/.exec(m[1]), b = v ? v[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 100, 100];
  if (b.length !== 4 || b.some(function (x) { return !isFinite(x); }) || b[2] <= 0 || b[3] <= 0) b = [0, 0, 100, 100];
  var at = m[1].replace(/\s(?:x|y|width|height|viewBox|role|aria-[\w-]+|xmlns(?::\w+)?|preserveAspectRatio|class|id|focusable|style)\s*=\s*("[^"]*"|'[^']*')/g, '');
  return { b: b, a: at.trim(), s: m[2].replace(/<(title|desc)\b[^>]*>[\s\S]*?<\/\1>/g, ''), k: b[2] / b[3] };
}
function pose(o, x, y, w, h) { return '<svg x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" viewBox="' + o.b.join(' ') + '"' + (o.a ? ' ' + o.a : '') + '>' + o.s + '</svg>'; }
function repli(ref) {
  var cd = String(ref).split(':')[0], v = String(ref).split(':').slice(1).join(':') || cd, w = 100, s;
  if (/^(A\d|AK|AB1|AB2|AB25)/.test(cd)) s = p('M50,6L96,90H4Z', /^AK/.test(cd) ? '#f6c500' : '#fff', 'stroke="#d7191f" stroke-width="9" stroke-linejoin="round"') + tx(50, 74, v, 20, '#111');
  else if (/^AB3/.test(cd)) s = p('M50,94L96,10H4Z', '#fff', 'stroke="#d7191f" stroke-width="9" stroke-linejoin="round"');
  else if (/^AB4/.test(cd)) s = p('M30,3H70L97,30V70L70,97H30L3,70V30Z', '#d7191f', 'stroke="#fff" stroke-width="3"') + tx(50, 60, 'STOP', 28, '#fff');
  else if (/^AB[67]/.test(cd)) s = p('M50,3L97,50L50,97L3,50Z', '#fff', 'stroke="#999"') + p('M50,18L82,50L50,82L18,50Z', '#f6c500');
  else if (/^B(2[1-7])/.test(cd)) s = c(50, 50, 47, '#0b4ea2', 'stroke="#fff" stroke-width="3"') + tx(50, 58, v, 20, '#fff');
  else if (/^B/.test(cd)) s = c(50, 50, 43, '#fff', 'stroke="#d7191f" stroke-width="11"') + tx(50, 60, v, v.length > 3 ? 20 : 34, '#111');
  else if (/^M/.test(cd)) { w = 200; s = r(3, 3, 194, 94, '#fff', 8, 'stroke="#111" stroke-width="4"') + tx(100, 64, v, 38, '#111'); }
  else if (/^(D|E|KD)/.test(cd)) { w = 240; s = r(3, 3, 234, 94, '#0b4ea2', 8, 'stroke="#fff" stroke-width="4"') + tx(120, 64, v, 34, '#fff'); }
  else if (/^R/.test(cd)) s = r(26, 2, 48, 96, '#15181c', 10) + c(50, 50, 16, '#f6c500');
  else s = r(3, 3, 94, 94, '#0b4ea2', 8, 'stroke="#fff" stroke-width="4"') + tx(50, 60, v, 24, '#fff');
  return { b: [0, 0, w, 100], a: '', s: s, k: w / 100 };
}
function appel(f, ref, rp) { var o = null; try { o = lire(f(ref)); } catch (e) { o = null; } return o || rp(ref); }
function panneau(ref) { var P = window.Panneaux; return appel(function (x) { return P.svg(x); }, String(ref), repli); }
function repliRond(cd) { return { b: [0, 0, 100, 100], a: '', s: c(50, 50, 44, '#1b2836', 'stroke="#5b6b7c" stroke-width="3"') + tx(50, 56, String(cd).slice(0, 9), 15, '#f6c500'), k: 1 }; }
function voyant(cd) { var I = window.Illus; return appel(function (x) { return I.voyant(x); }, String(cd), repliRond); }
function icone(cd) { var I = window.Illus; return appel(function (x) { return I.icone(x); }, String(cd), repliRond); }
/* un « mât » : panneau seul ou pile panneau + panonceaux, ajusté à la boîte mw×mh */
function mat(ref, mw, mh) {
  var refs = (Array.isArray(ref) ? ref : [ref]).filter(function (x) { return x !== null && x !== undefined && !Array.isArray(x); }).slice(0, 4);
  if (!refs.length) refs = ['?'];
  var y = 0, wm = 0, w0 = 0, ps = refs.map(function (f, i) {
    var o = panneau(f), h = 100, w = 100 * o.k;
    if (w > 260) { h *= 260 / w; w = 260; }
    if (i === 0) w0 = Math.max(w, 70);
    else if (/^M/.test(String(f))) { w = w0 * (o.k < 1.2 ? .86 : .96); h = w / o.k; if (h > 58) { w *= 58 / h; h = 58; } }
    var q = { o: o, y: y, w: w, h: h }; y += h + 5; wm = Math.max(wm, w); return q;
  });
  y -= 5;
  var s = Math.min(mw / wm, mh / y);
  return { w: wm * s, h: y * s, d: function (cx, top) { return ps.map(function (q) { return pose(q.o, cx - q.w * s / 2, top + q.y * s, q.w * s, q.h * s); }).join(''); } };
}

/* ───────────── véhicules (unités : cm, origine au sol, y négatif vers le haut) ───────────── */
var TYPES = ['voiture', 'camion', 'bus', 'moto', 'scooter', 'velo', 'tracteur', 'trottinette', 'ambulance', 'police', 'camionnette', 'caravane'];
var DIM = { voiture: [182, 148, 420], camion: [252, 362, 760], bus: [254, 305, 960], moto: [92, 180, 215], scooter: [84, 180, 185], velo: [64, 185, 175], tracteur: [246, 292, 400], trottinette: [60, 190, 115], ambulance: [206, 262, 540], police: [184, 164, 430], camionnette: [200, 224, 520], caravane: [226, 254, 900] };
var CO = { rouge: '#d42b30', bleu: '#1f6fd0', blanc: '#eef1f4', gris: '#98a3ae', noir: '#343b44', jaune: '#f2be18', vert: '#2f9558' };
var DEF = { voiture: 'gris', camion: 'blanc', bus: 'vert', moto: 'rouge', scooter: 'jaune', velo: 'bleu', tracteur: 'vert', trottinette: 'gris', ambulance: 'blanc', police: 'blanc', camionnette: 'blanc', caravane: 'gris' };
var PNEU = '#14171b', ROUGE = '#ff2016', AMBRE = '#ffa400', BLEU = '#2f7bff';
function deuxRoues(t) { return t === 'moto' || t === 'scooter' || t === 'velo' || t === 'trottinette'; }
function leger(t) { return t === 'velo' || t === 'trottinette'; }
function teinte(t, coul, dk) {
  var b = CO[(t === 'police' || t === 'ambulance') ? 'blanc' : coul] || CO[DEF[t]] || CO.gris, N = '#0a1424';
  b = mix(b, N, dk || 0);
  var q = { b: b, l: mix(b, '#ffffff', dk ? .1 : .3), d: mix(b, '#000000', .3), dd: mix(b, '#000000', .5) };
  q.v = lg([q.l, q.b, mix(b, '#000000', .12)]);
  q.g = dk ? lg(['#2a3c50', '#0e1824']) : lg(['#7fa0b8', '#2c3f52']);
  q.gris = mix('#b9c0c7', N, dk || 0); q.blanc = mix('#ffffff', N, (dk || 0) * .8); q.sombre = mix('#2b3138', N, dk || 0);
  q.peau = mix('#e2ab86', N, (dk || 0) * .7); q.jean = mix('#33445c', N, dk || 0); q.gilet = '#d9ef3c';
  return q;
}
function plaque(y, w) { w = w || 50; return r(-w / 2, y, w, 12, '#f5f5ee', 2) + r(-w / 2, y, 5, 12, '#1c4fa5', 1) + r(w / 2 - 5, y, 5, 12, '#1c4fa5', 1); }
/* halo + cœur lumineux ; o.pc = pixels par cm (pour rester visible de loin) */
function rayon(o, base, px) { return Math.max(base, px / (o.pc || .5)); }
function allumeAmbre(x, y, w, h, o, sg) {
  var q = rayon(o, 34, 13), k = rayon(o, 0, 3.4), a = Math.max(w, k * 1.6), b = Math.max(h, k * 1.6), ray = '';
  [-50, -18, 18, 50].forEach(function (d) { var t = d * Math.PI / 180, u = Math.cos(t) * sg, v = Math.sin(t); ray += 'M' + n(x + u * q * .72) + ',' + n(y + v * q * .72) + 'L' + n(x + u * q * 1.12) + ',' + n(y + v * q * 1.12); });
  return clign(lueur(x, y, q, AMBRE) + r(x - a / 2, y - b / 2, a, b, '#ffc12e', Math.min(a, b) * .35, 'stroke="#fff3c4" stroke-width="' + n(Math.max(2, k * .5)) + '"') + ln(ray, '#ffb200', Math.max(4, k * .8)));
}
/* feux arrière : L = {x,y,w,h : bloc rouge ; ax,ay,aw,ah : clignotant ; sy : 3e feu stop} */
function feuxAR(o, L) {
  var st = o.feux === 'stop', on = o.on, s = '';
  s += deux(function (sg) { return r(sg * L.x - L.w / 2, L.y - L.h / 2, L.w, L.h, st ? '#ff3b2e' : on ? '#d5161c' : '#97161b', 4) + r(sg * L.ax - L.aw / 2, L.ay - L.ah / 2, L.aw, L.ah, '#a9611c', 3); });
  if (L.sy) s += r(-13, L.sy - 3, 26, 6, st ? '#ff4a3a' : '#5e1518', 3);
  if (on && !st) s += deux(function (sg) { return lueur(sg * L.x, L.y, rayon(o, 24, 6), '#e0181c'); });
  if (st) s += deux(function (sg) { var k = rayon(o, 0, 3.6); return lueur(sg * L.x, L.y, rayon(o, 40, 14), ROUGE) + r(sg * L.x - L.w / 2, L.y - L.h / 2, L.w, L.h, '#ff2d20', 4, 'stroke="#5c0a0c" stroke-width="2"') + el(sg * L.x, L.y, Math.max(L.w * .32, k), Math.max(L.h * .3, k), '#ffc9bf'); }) + (L.sy ? lueur(0, L.sy, rayon(o, 24, 8), ROUGE) : '');
  return s + cligAR(o, L);
}
function cligAR(o, L) {
  var s = '';
  if (o.feux === 'cligno-g' || o.feux === 'detresse') s += allumeAmbre(-L.ax, L.ay, L.aw * 1.25, L.ah * 1.4, o, -1);
  if (o.feux === 'cligno-d' || o.feux === 'detresse') s += allumeAmbre(L.ax, L.ay, L.aw * 1.25, L.ah * 1.4, o, 1);
  return s;
}
/* vus de face, la gauche du véhicule est à droite de l'image */
function feuxAV(o, L) {
  var s = deux(function (sg) { return el(sg * L.x, L.y, L.w / 2, L.h / 2, o.on ? '#fffbe2' : '#eaf3fa', 'stroke="#59636d" stroke-width="3"') + (L.ax ? r(sg * L.ax - L.aw / 2, L.ay - L.ah / 2, L.aw, L.ah, '#c98a34', 3) : ''); });
  if (o.on) s += deux(function (sg) { return lueur(sg * L.x, L.y, rayon(o, K.nuit ? 58 : 36, K.nuit ? 15 : 9), '#fff2c0'); });
  if (L.ax && (o.feux === 'cligno-g' || o.feux === 'detresse')) s += allumeAmbre(L.ax, L.ay, L.aw * 1.3, L.ah * 1.5, o, 1);
  if (L.ax && (o.feux === 'cligno-d' || o.feux === 'detresse')) s += allumeAmbre(-L.ax, L.ay, L.aw * 1.3, L.ah * 1.5, o, -1);
  return s;
}
function couleurGyro(t, coul) { return t === 'police' || t === 'ambulance' || t === 'voiture' || t === 'moto' || (t === 'camion' && coul === 'rouge') ? BLEU : AMBRE; }
function gyro(x, y, w, o, col) {
  var on = o.feux === 'gyrophare', s = r(x - w / 2, y - 14, w, 14, on ? mix(col, '#ffffff', .35) : mix(col, '#10203a', .35), 5, 'stroke="#1d2530" stroke-width="2"');
  if (!on) return s;
  var q = rayon(o, 62, 20), d = '';
  [-150, -120, -90, -60, -30].forEach(function (a) { var t = a * Math.PI / 180; d += 'M' + n(x + Math.cos(t) * q * .55) + ',' + n(y - 8 + Math.sin(t) * q * .55) + 'L' + n(x + Math.cos(t) * q) + ',' + n(y - 8 + Math.sin(t) * q); });
  return clign(lueur(x, y - 8, q, col)) + s + ln(d, col, Math.max(5, rayon(o, 0, 2)));
}
function pneus(x, w, h) { return deux(function (sg) { return r(sg * x - w / 2, -h, w, h, PNEU, w * .25); }); }
function etoile(x, y, q) { var s = ''; [0, 60, 120].forEach(function (a) { s += '<rect x="' + n(x - q * .22) + '" y="' + n(y - q) + '" width="' + n(q * .44) + '" height="' + n(q * 2) + '" fill="#1c55b5" transform="rotate(' + a + ' ' + n(x) + ' ' + n(y) + ')"/>'; }); return s; }

/* ── de dos ── */
function voitureAR(q, o, t) {
  var s = pneus(71, 26, 34) + p('M-76,-90Q-68,-134-54,-143Q0,-151 54,-143Q68,-134 76,-90Z', q.d)
    + p('M-63,-92Q-57,-126-47,-134Q0,-140 47,-134Q57,-126 63,-92Z', q.g)
    + deux(function (z) { return p('M' + z * 16 + ',-93v-18q' + z * 2 + ',-8 ' + z * 12 + ',-8t' + z * 12 + ',8v18Z', '#101820', op(.55)); })
    + p('M-44,-94L-30,-135L-10,-137L-22,-94Z', '#fff', op(.16))
    + deux(function (z) { return r(z * 95 - 8, -104, 16, 13, q.d, 5); })
    + p('M-89,-30L-91,-64Q-90,-88-78,-93Q0,-99 78,-93Q90,-88 91,-64L89,-30Q86,-20 76,-20L-76,-20Q-86,-20-89,-30Z', q.v)
    + p('M-90,-50Q0,-45 90,-50L89,-30Q86,-20 76,-20L-76,-20Q-86,-20-89,-30Z', q.d)
    + ln('M-58,-88Q0,-93 58,-88', q.l, 2.5) + r(48, -26, 20, 6, '#6d757d', 3);
  if (t === 'police') s += r(-62, -80, 124, 19, '#16408c', 2) + tx(0, -65, 'POLICE', 18, '#fff') + r(-90, -56, 180, 5, '#d7191f') + plaque(-44, 46) + gyro(0, -146, 96, o, BLEU);
  else s += plaque(-72, 52) + (o.feux === 'gyrophare' ? gyro(0, -146, 30, o, BLEU) : '');
  return s + feuxAR(o, { x: 77, y: -77, w: 25, h: 20, ax: 78, ay: -58, aw: 22, ah: 11, sy: -129 });
}
function utilitaireAR(q, o, t) {
  var am = t === 'ambulance', s = pneus(76, 28, 36) + p('M-98,-30L-100,-120Q-98,-196-84,-214Q0,-224 84,-214Q98,-196 100,-120L98,-30Q97,-22 88,-22L-88,-22Q-97,-22-98,-30Z', q.v)
    + deux(function (z) { return p('M' + z * 8 + ',-136V-198Q' + z * 40 + ',-201 ' + z * 72 + ',-197Q' + z * 82 + ',-180 ' + z * 83 + ',-136Z', q.g) + r(z * 105 - 8, -160, 16, 26, q.sombre, 5); })
    + p('M-60,-138L-44,-198L-30,-199L-46,-138Z', '#fff', op(.15)) + ln('M0,-216V-46', q.dd, 2.5, op(.7)) + r(-100, -46, 200, 22, q.sombre, 7) + r(4, -108, 14, 5, q.dd, 2);
  if (am) s += r(-88, -128, 176, 12, '#f6c500') + tx(0, -92, 'AMBULANCE', 24, '#c4161c') + etoile(-46, -70, 14) + etoile(46, -70, 14) + gyro(-60, -218, 46, o, BLEU) + gyro(60, -218, 46, o, BLEU);
  else if (o.feux === 'gyrophare') s += gyro(0, -218, 40, o, AMBRE);
  return s + plaque(-62, 52) + feuxAR(o, { x: 89, y: -100, w: 18, h: 34, ax: 89, ay: -72, aw: 18, ah: 16, sy: -207 });
}
function camionAR(q, o, t, coul) {
  var po = coul === 'rouge' && o.feux === 'gyrophare', s = pneus(94, 46, 62) + r(-118, -98, 236, 18, '#23282e') + r(-126, -362, 252, 268, q.v, 5) + r(-114, -350, 228, 244, q.b, 2, 'stroke="' + q.d + '" stroke-width="3"')
    + ln('M0,-350V-106', q.dd, 3) + ln('M-26,-346V-110M26,-346V-110M-88,-346V-110M88,-346V-110', q.gris, 5) + ln('M-40,-190H-12M12,-190H40', q.sombre, 6)
    + r(-126, -112, 252, 8, '#c9242a') + ln('M-108,-108H108', '#fff', 8, 'stroke-dasharray="1 34" stroke-linecap="butt"')
    + r(-116, -52, 232, 13, '#3a4149', 3) + plaque(-78, 52);
  if (po) s += r(-112, -262, 224, 34, '#fff') + tx(0, -236, 'POMPIERS', 30, '#c4161c') + gyro(-80, -360, 50, o, BLEU) + gyro(80, -360, 50, o, BLEU);
  else if (o.feux === 'gyrophare') s += gyro(-60, -360, 46, o, AMBRE);
  return s + feuxAR(o, { x: 98, y: -82, w: 36, h: 20, ax: 62, ay: -82, aw: 24, ah: 18 });
}
function busAR(q, o) {
  var s = pneus(92, 36, 44) + p('M-126,-36L-127,-270Q-124,-300-96,-305Q0,-310 96,-305Q124,-300 127,-270L126,-36Q125,-24 112,-24L-112,-24Q-125,-24-126,-36Z', q.v)
    + p('M-106,-196V-268Q-104,-282-90,-284Q0,-289 90,-284Q104,-282 106,-268V-196Z', q.g) + p('M-70,-198L-48,-285L-20,-287L-42,-198Z', '#fff', op(.14))
    + r(-34, -282, 68, 25, '#0b0f14', 4) + tx(0, -262, '12', 24, '#ffb52b') + r(-126, -188, 252, 9, q.blanc, 0, op(.85))
    + r(-72, -160, 144, 74, q.d, 6) + ln('M-60,-146H60M-60,-132H60M-60,-118H60M-60,-104H60', q.dd, 5) + r(-126, -62, 252, 30, q.dd, 6) + plaque(-56, 54);
  if (o.feux === 'gyrophare') s += gyro(0, -304, 44, o, AMBRE);
  return s + feuxAR(o, { x: 107, y: -140, w: 24, h: 40, ax: 107, ay: -104, aw: 24, ah: 22, sy: -296 });
}
function caravaneAR(q, o) {
  var s = pneus(84, 22, 42) + p('M-112,-46L-113,-200Q-110,-246-74,-252Q0,-258 74,-252Q110,-246 113,-200L112,-46Q110,-36 100,-36L-100,-36Q-110,-36-112,-46Z', lg([q.blanc, mix(q.blanc, '#8b8f94', .25)]))
    + r(-113, -128, 226, 16, q.b) + r(-113, -106, 226, 6, q.d) + r(-76, -222, 152, 74, q.g, 12, 'stroke="#7b838b" stroke-width="4"') + p('M-46,-150L-26,-220L-4,-220L-24,-150Z', '#fff', op(.16))
    + r(-112, -78, 224, 34, mix(q.blanc, '#6d747b', .35), 5) + deux(function (z) { return p('M' + (z * 66 - 12) + ',-50h24l-12,-21Z', '#d7191f'); }) + plaque(-68, 50);
  if (o.feux === 'gyrophare') s += gyro(0, -252, 40, o, AMBRE);
  return s + feuxAR(o, { x: 98, y: -68, w: 22, h: 16, ax: 98, ay: -88, aw: 22, ah: 14, sy: -240 });
}
function tracteurAR(q, o) {
  var s = r(-46, -128, 92, 78, q.d, 8) + p('M-60,-140L-54,-268H54L60,-140Z', q.g, 'stroke="' + q.sombre + '" stroke-width="8"')
    + c(0, -206, 17, q.peau) + p('M-17,-210Q-16,-228 0,-228T17,-210Z', '#a8432e') + p('M-30,-142Q-30,-186 0,-188T30,-142Z', '#42618a') + r(-68, -284, 136, 18, q.b, 7)
    + deux(function (z) { return r(z * 98 - 25, -152, 50, 152, PNEU, 13) + ln('M' + (z * 98 - 20) + ',-132l20,-8l20,8M' + (z * 98 - 20) + ',-104l20,-8l20,8M' + (z * 98 - 20) + ',-76l20,-8l20,8M' + (z * 98 - 20) + ',-48l20,-8l20,8M' + (z * 98 - 20) + ',-20l20,-8l20,8', '#3d444b', 6) + p('M' + z * 68 + ',-158h' + z * 56 + 'v14h' + z * -56 + 'Z', q.b); })
    + r(-26, -112, 52, 34, q.sombre, 4) + ln('M-34,-58L0,-86L34,-58', '#59626b', 8) + plaque(-128, 46) + gyro(-38, -284, 26, o, AMBRE);
  return s + feuxAR(o, { x: 86, y: -166, w: 24, h: 15, ax: 112, ay: -166, aw: 20, ah: 15 });
}
function motardAR(q, o, sc) {
  var ves = q.sombre, s = r(-9, sc ? -44 : -62, 18, sc ? 44 : 62, PNEU, 8);
  s += sc ? p('M-24,-94Q-28,-50-18,-34H18Q28,-50 24,-94Z', q.v) + r(14, -34, 10, 20, '#79828b', 4) : p('M-22,-98H22L15,-68H-15Z', q.b) + r(13, -52, 13, 38, '#8b949c', 6);
  s += r(-15, sc ? -58 : -70, 30, 19, '#f3f3ec', 3);
  s += deux(function (z) { return p('M' + z * 12 + ',-98Q' + z * 44 + ',-92 ' + z * 39 + ',-58L' + z * 34 + ',-26H' + z * 20 + 'L' + z * 22 + ',-60Q' + z * 14 + ',-76 ' + z * 8 + ',-88Z', q.jean) + r(z * 28 - 10, -30, 20, 12, '#171b20', 4) + ln('M' + z * 24 + ',-146Q' + z * 46 + ',-134 ' + z * 42 + ',-112', ves, 14) + ln('M' + z * 40 + ',-116L' + z * 46 + ',-134', '#4c555e', 4) + el(z * 49, -140, 9, 6, '#2a3036'); });
  s += p('M-27,-96Q-34,-140-22,-150Q0,-156 22,-150Q34,-140 27,-96Z', ves) + p('M-28,-122Q0,-116 28,-122L28,-113Q0,-107-28,-113Z', '#e8edf0')
    + c(0, -168, 17, q.b) + p('M-17,-170Q0,-162 17,-170L16,-162Q0,-153-16,-162Z', '#1a2027') + el(-6, -177, 5, 4, '#fff', op(.35)) + (o.feux === 'gyrophare' ? gyro(20, -98, 14, o, BLEU) : '');
  var st = o.feux === 'stop', y = sc ? -78 : -86;
  s += deux(function (z) { return r(z * 27 - 6, y - 4, 12, 8, '#b56a20', 3); }) + r(-14, y - 6, 28, 12, st ? '#ff3b2e' : o.on ? '#d5161c' : '#97161b', 5);
  if (st) s += lueur(0, y, rayon(o, 38, 13), ROUGE) + el(0, y, rayon(o, 11, 3.6), rayon(o, 5, 2.4), '#ff6d5e'); else if (o.on) s += lueur(0, y, rayon(o, 26, 7), '#e0181c');
  return s + cligAR(o, { ax: 29, ay: y, aw: 13, ah: 10 });
}
/* cycliste / trottinette, vus dans l'axe ; av = de face */
function cycliste(q, o, tr, av) {
  var ves = q.b, hy = tr ? -170 : -166, s = r(-4.5, tr ? -22 : -68, 9, tr ? 22 : 68, PNEU, 4);
  if (tr) s += r(-10, -27, 20, 7, '#5a636c', 3) + (av ? ln('M0,-24V-108', '#4c555e', 7) : '');
  else s += av ? ln('M0,-68V-104', '#4c555e', 6) : r(-12, -101, 24, 8, '#1a1f24', 4) + ln('M0,-94V-66', '#4c555e', 5);
  s += tr ? ln('M-7,-100L-6,-30M8,-100L7,-30', q.jean, 13) + r(-15, -31, 14, 7, '#e9ecef', 3) + r(2, -31, 14, 7, '#e9ecef', 3)
    : ln('M-9,-98L-15,-60L-12,-24M9,-98L16,-72L12,-42', q.jean, 13) + r(-20, -26, 16, 8, '#1d2228', 3) + r(5, -44, 16, 8, '#1d2228', 3);
  if (o.feux !== 'cligno-g' && o.feux !== 'cligno-d') s += ln('M-18,-140L-25,-110M18,-140L25,-110', ves, 10) + ln('M-30,-106H30', '#2a3036', 5);
  else {
    var z = (o.feux === 'cligno-g' ? -1 : 1) * (av ? -1 : 1);
    s += ln('M' + -z * 18 + ',-140L' + -z * 25 + ',-110', ves, 10) + ln('M-30,-106H30', '#2a3036', 5) + ln('M' + z * 16 + ',-140L' + z * 62 + ',-141', ves, 12) + c(z * 72, -141, 7, q.peau);
  }
  s += p('M-19,-98Q-25,-138-17,-148Q0,-154 17,-148Q25,-138 19,-98Z', ves) + (av ? '' : p('M-21,-122Q0,-117 21,-122V-113Q0,-108-21,-113Z', '#f3f6a0'));
  s += r(-5, hy + 8, 10, 14, q.peau) + c(0, hy, 13, av ? q.peau : '#5b3d2a') + p('M-15,' + (hy - 1) + 'Q-15,' + (hy - 19) + ' 0,' + (hy - 19) + 'T15,' + (hy - 1) + 'Z', '#f2f4f6') + ln('M-5,' + (hy - 17) + 'V' + (hy - 3) + 'M5,' + (hy - 17) + 'V' + (hy - 3), '#8b97a3', 2.5);
  if (av) s += c(-5, hy + 2, 1.8, '#222') + c(5, hy + 2, 1.8, '#222') + c(0, -98, 5, '#fffbe0', 'stroke="#59636d" stroke-width="2"') + (o.on ? lueur(0, -98, rayon(o, 26, 9), '#fff2c0') : '');
  else { var y = tr ? -34 : -84; s += c(0, y, 5, o.feux === 'stop' || o.on ? '#ff3427' : '#b3181d') + (o.feux === 'stop' ? lueur(0, y, rayon(o, 30, 12), ROUGE) : o.on ? lueur(0, y, rayon(o, 18, 6), ROUGE) : ''); }
  return s;
}
/* ── de face ── */
function conducteur(x, y, k, q) { return g('translate(' + x + ' ' + y + ') scale(' + k + ')', p('M-26,34Q-26,8 0,6T26,34Z', '#22303f') + c(0, -8, 13, '#b98a6c')); }
function voitureAV(q, o, t) {
  var s = pneus(72, 26, 34) + p('M-74,-90Q-64,-134-52,-143Q0,-151 52,-143Q64,-134 74,-90Z', q.d) + p('M-65,-92Q-56,-127-46,-135Q0,-141 46,-135Q56,-127 65,-92Z', q.g)
    + g('', conducteur(28, -112, .8, q), op(.75)) + p('M-46,-93L-28,-136L-6,-138L-22,-93Z', '#fff', op(.2)) + deux(function (z) { return p('M' + z * 72 + ',-102h' + z * 24 + 'q' + z * 6 + ',0 ' + z * 5 + ',7t' + z * -7 + ',9h' + z * -18 + 'Z', q.d); })
    + p('M-90,-30L-92,-62Q-90,-84-74,-92Q0,-101 74,-92Q90,-84 92,-62L90,-30Q87,-20 76,-20L-76,-20Q-87,-20-90,-30Z', q.v)
    + ln('M-50,-90Q-36,-76-34,-68M50,-90Q36,-76 34,-68', q.d, 2.5) + r(-37, -68, 74, 13, '#1f252c', 5) + ln('M-33,-61H33', '#8b949c', 2) + r(-62, -44, 124, 17, '#1f252c', 6) + plaque(-42, 50);
  if (t === 'police') s += tx(0, -76, 'POLICE', 17, '#16408c') + gyro(0, -146, 96, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(0, -146, 30, o, BLEU);
  return s + feuxAV(o, { x: 66, y: -65, w: 38, h: 17, ax: 78, ay: -46, aw: 17, ah: 10 });
}
function utilitaireAV(q, o, t) {
  var s = pneus(78, 28, 36) + p('M-97,-30L-100,-100Q-98,-190-84,-212Q0,-224 84,-212Q98,-190 100,-100L97,-30Q96,-22 86,-22L-86,-22Q-96,-22-97,-30Z', q.v)
    + p('M-88,-124Q-84,-178-74,-192Q0,-201 74,-192Q84,-178 88,-124Q0,-114-88,-124Z', q.g) + g('', conducteur(40, -150, .95, q), op(.75)) + p('M-60,-122L-38,-195L-12,-197L-32,-120Z', '#fff', op(.18))
    + deux(function (z) { return r(z * 108 - 9, -160, 18, 34, q.sombre, 6); }) + r(-52, -92, 104, 22, '#1f252c', 6) + r(-98, -48, 196, 24, q.sombre, 8) + plaque(-46, 52);
  if (t === 'ambulance') s += g('scale(-1 1)', tx(0, -99, 'AMBULANCE', 20, '#c4161c')) + gyro(-56, -216, 48, o, BLEU) + gyro(56, -216, 48, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(0, -216, 40, o, AMBRE);
  return s + feuxAV(o, { x: 77, y: -80, w: 34, h: 25, ax: 80, ay: -59, aw: 24, ah: 11 });
}
function camionAV(q, o, t, coul) {
  var po = coul === 'rouge' && o.feux === 'gyrophare', s = pneus(94, 46, 60) + r(-126, -362, 252, 250, mix(q.b, '#5b646d', .35), 5) + p('M-120,-50L-122,-270Q-118,-302-96,-306Q0,-314 96,-306Q118,-302 122,-270L120,-50Q118,-38 108,-38H-108Q-118,-38-120,-50Z', q.v)
    + p('M-108,-182V-262Q-106,-274-94,-276Q0,-283 94,-276Q106,-274 108,-262V-182Q0,-172-108,-182Z', q.g) + g('', conducteur(54, -216, 1.15, q), op(.75)) + p('M-80,-180L-54,-279L-20,-281L-44,-178Z', '#fff', op(.17))
    + deux(function (z) { return r(z * 136 - 10, -262, 20, 58, q.sombre, 6); }) + r(-74, -160, 148, 62, '#1f252c', 8) + ln('M-66,-146H66M-66,-130H66M-66,-114H66', '#6d767f', 4) + r(-121, -82, 242, 42, q.sombre, 9) + plaque(-62, 54);
  if (po) s += tx(0, -164, 'POMPIERS', 22, '#fff') + gyro(-70, -308, 56, o, BLEU) + gyro(70, -308, 56, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(0, -308, 46, o, AMBRE);
  return s + feuxAV(o, { x: 94, y: -66, w: 36, h: 22, ax: 58, ay: -66, aw: 24, ah: 14 });
}
function busAV(q, o) {
  var s = pneus(94, 36, 44) + p('M-126,-36L-127,-270Q-124,-300-96,-305Q0,-310 96,-305Q124,-300 127,-270L126,-36Q125,-24 112,-24H-112Q-125,-24-126,-36Z', q.v)
    + p('M-112,-124V-256Q0,-264 112,-256V-124Q0,-114-112,-124Z', q.g) + g('', conducteur(62, -166, 1.2, q), op(.8)) + p('M-86,-122L-54,-259L-16,-261L-46,-120Z', '#fff', op(.16)) + ln('M0,-261V-119', q.sombre, 4)
    + r(-84, -296, 168, 32, '#0b0f14', 5) + tx(0, -271, '12  GARE', 27, '#ffb52b') + deux(function (z) { return ln('M' + z * 122 + ',-276Q' + z * 146 + ',-280 ' + z * 142 + ',-252', q.sombre, 6) + r(z * 142 - 9, -254, 18, 44, q.sombre, 5); })
    + r(-126, -58, 252, 28, q.d, 6) + plaque(-54, 54);
  if (o.feux === 'gyrophare') s += gyro(0, -305, 44, o, AMBRE);
  return s + feuxAV(o, { x: 96, y: -84, w: 38, h: 24, ax: 60, ay: -84, aw: 22, ah: 14 });
}
function caravaneAV(q, o, t) { return p('M-112,-40L-113,-200Q-110,-246-74,-252Q0,-258 74,-252Q110,-246 113,-200L112,-40Z', lg([q.blanc, mix(q.blanc, '#7d8489', .4)])) + r(-80, -226, 160, 50, q.g, 10) + r(-112, -166, 224, 10, q.b) + voitureAV(q, o, t); }
function tracteurAV(q, o) {
  var s = deux(function (z) { return r(z * 98 - 25, -150, 50, 150, PNEU, 13); }) + p('M-60,-140L-54,-268H54L60,-140Z', q.g, 'stroke="' + q.sombre + '" stroke-width="8"') + c(0, -206, 17, q.peau) + p('M-17,-210Q-16,-228 0,-228T17,-210Z', '#a8432e') + p('M-30,-142Q-30,-186 0,-188T30,-142Z', '#42618a')
    + r(-68, -284, 136, 18, q.b, 7) + deux(function (z) { return r(z * 62 - 16, -88, 32, 88, PNEU, 9) + p('M' + z * 68 + ',-158h' + z * 56 + 'v14h' + z * -56 + 'Z', q.d); })
    + p('M-38,-44V-138Q-36,-162 0,-164T38,-138V-44Z', q.v) + r(-27, -138, 54, 74, '#1f252c', 7) + ln('M-20,-122H20M-20,-108H20M-20,-94H20M-20,-80H20', '#68717a', 4) + r(24, -236, 9, 74, '#4a525a', 4) + gyro(-38, -284, 26, o, AMBRE);
  return s + feuxAV(o, { x: 22, y: -146, w: 20, h: 14, ax: 102, ay: -166, aw: 22, ah: 13 });
}
function motardAV(q, o, sc) {
  var ves = q.sombre, s = r(-9, sc ? -40 : -62, 18, sc ? 40 : 62, PNEU, 8);
  s += deux(function (z) { return p('M' + z * 10 + ',-98Q' + z * 44 + ',-92 ' + z * 38 + ',-56L' + z * 32 + ',-24H' + z * 19 + 'L' + z * 20 + ',-60Z', q.jean) + r(z * 26 - 10, -28, 20, 12, '#171b20', 4); });
  s += p('M-26,-96Q-34,-140-22,-150Q0,-156 22,-150Q34,-140 26,-96Z', ves) + deux(function (z) { return ln('M' + z * 24 + ',-146Q' + z * 48 + ',-132 ' + z * 42 + ',-112', ves, 14) + ln('M' + z * 40 + ',-114L' + z * 47 + ',-134', '#4c555e', 4) + el(z * 49, -140, 9, 6, '#2a3036'); });
  s += ln('M-46,-111H46', '#262c32', 7) + (sc ? p('M-25,-112Q-30,-60-15,-34H15Q30,-60 25,-112Q0,-126-25,-112Z', q.v) : p('M-26,-92Q-26,-122 0,-128T26,-92L14,-62H-14Z', q.v) + ln('M-12,-62L-10,-34M12,-62L10,-34', '#8b949c', 6));
  s += c(0, -169, 17, q.b) + p('M-14,-174Q0,-179 14,-174Q15,-162 10,-160Q0,-157-10,-160Q-15,-162-14,-174Z', '#16202a') + p('M-9,-172L-3,-174L-6,-162L-10,-162Z', '#fff', op(.35));
  var on = { on: true, feux: o.feux, pc: o.pc }, y = sc ? -98 : -96;
  s += deux(function (z) { return r(z * 31 - 6, y - 5, 12, 9, '#c98a34', 3); }) + lueur(0, y, rayon(on, K.nuit ? 60 : 30, K.nuit ? 15 : 8), K.nuit ? '#fff2c0' : '#ffffff') + el(0, y, 16, 13, '#fffbe2', 'stroke="#3b444d" stroke-width="3"');
  if (o.feux === 'gyrophare') s += gyro(-24, -118, 14, o, BLEU);
  if (o.feux === 'cligno-g' || o.feux === 'detresse') s += allumeAmbre(32, y, 15, 12, o, 1);
  if (o.feux === 'cligno-d' || o.feux === 'detresse') s += allumeAmbre(-32, y, 15, 12, o, -1);
  return s;
}
/* ── de profil, avant à gauche ; o.fl = image retournée ── */
function roue(x, q) { return c(x, -q, q, PNEU) + c(x, -q, q * .62, '#a9b2ba') + c(x, -q, q * .44, '#7d8790') + c(x, -q, q * .16, '#e4e8eb'); }
function txp(x, y, s, z, f, o) { return o.fl ? g('translate(' + x + ' 0) scale(-1 1)', tx(0, y, s, z, f)) : tx(x, y, s, z, f); }
function feuxP(o, av, ar) {
  var s = '', cg = o.feux === 'detresse' || (o.feux === 'cligno-g' && !o.fl) || (o.feux === 'cligno-d' && o.fl);
  s += r(av[0], av[1] - 7, 15, 14, o.on ? '#fffbe0' : '#e6eff6', 4) + r(ar[0] - 12, ar[1] - 9, 12, 18, o.feux === 'stop' ? '#ff3b2e' : o.on ? '#d5161c' : '#97161b', 3);
  if (o.on) s += lueur(av[0] + 2, av[1], rayon(o, 44, 11), '#fff2c0') + p('M' + av[0] + ',' + av[1] + 'L' + (av[0] - 240) + ',-2L' + (av[0] - 40) + ',4Z', lg([[0, '#fff3bf', 0], [1, '#fff3bf', K.nuit ? .55 : .2]], 'h'));
  if (o.feux === 'stop') s += lueur(ar[0] - 5, ar[1], rayon(o, 36, 12), ROUGE);
  if (cg) s += allumeAmbre(av[0] + 5, av[1] + 14, 18, 12, o, -1) + allumeAmbre(ar[0] - 5, ar[1] + 16, 16, 13, o, 1);
  else if (/^cligno/.test(o.feux || '')) s += allumeAmbre(av[0] + 2, av[1] + 14, 9, 11, o, -1);
  return s;
}
function voitureP(q, o, t) {
  var s = p('M-206,-40Q-210,-64-196,-74L-122,-90Q-92,-128-62,-141Q-6,-151 58,-145Q116,-134 150,-99L194,-93Q208,-84 207,-42Q206,-26 192,-26H-192Q-205,-26-206,-40Z', q.v)
    + p('M-207,-48Q0,-40 207,-48L207,-42Q206,-26 192,-26H-192Q-205,-26-206,-40Z', q.d) + p('M-106,-92Q-84,-124-58,-134Q-32,-139-6,-140V-92Z', q.g) + p('M4,-92V-140Q32,-140 54,-137Q98,-128 128,-94Z', q.g) + p('M-70,-92L-46,-137L-30,-139L-52,-92Z', '#fff', op(.2))
    + ln('M-2,-90V-34M-112,-88Q-108,-60-90,-34M130,-92Q134,-70 112,-60', q.d, 2.5) + ln('M-34,-80H-14M72,-80H92', q.dd, 5) + p('M-104,-96l-14,-2q-4,-9 3,-11h13Z', q.d) + c(-128, -33, 39, '#14181d') + c(128, -33, 39, '#14181d') + roue(-128, 33) + roue(128, 33);
  if (t === 'police') s += r(-90, -76, 204, 20, '#16408c', 2) + txp(12, -60, 'POLICE', 19, '#fff', o) + r(-90, -54, 204, 5, '#d7191f') + gyro(-4, -147, 60, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(-20, -147, 28, o, BLEU);
  return s + feuxP(o, [-203, -66], [206, -78]);
}
function utilitaireP(q, o, t) {
  var s = p('M-258,-46Q-264,-94-238,-106L-196,-122L-150,-200Q-140,-215-118,-217L246,-220Q260,-216 260,-200L262,-46Q262,-34 248,-34H-246Q-258,-34-258,-46Z', q.v) + p('M-258,-54H262V-46Q262,-34 248,-34H-246Q-258,-34-258,-46Z', q.d)
    + p('M-182,-124L-142,-196H-84V-124Z', q.g) + p('M-150,-124L-120,-196H-104L-134,-124Z', '#fff', op(.2)) + ln('M-76,-206V-48M-184,-116V-50M70,-206V-48', q.d, 2.5) + r(-104, -108, 18, 6, q.dd, 3) + r(-190, -140, 16, 22, q.sombre, 5) + c(-176, -35, 41, '#14181d') + c(166, -35, 41, '#14181d') + roue(-176, 35) + roue(166, 35);
  if (t === 'ambulance') s += r(-76, -128, 336, 14, '#f6c500') + txp(80, -84, 'AMBULANCE', 34, '#c4161c', o) + etoile(-10, -166, 24) + gyro(-90, -218, 60, o, BLEU) + gyro(210, -218, 36, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(-70, -218, 36, o, AMBRE);
  return s + feuxP(o, [-256, -84], [260, -104]);
}
function camionP(q, o, t, coul) {
  var po = coul === 'rouge' && o.feux === 'gyrophare', s = r(-190, -100, 566, 22, '#23282e') + p('M-378,-60V-190Q-374,-226-356,-280Q-350,-292-336,-292H-204V-46H-366Q-378,-46-378,-60Z', q.v) + p('M-364,-184L-342,-264Q-340,-270-332,-270H-258V-184Z', q.g) + p('M-330,-184L-306,-270H-288L-312,-184Z', '#fff', op(.2))
    + ln('M-250,-280V-60', q.d, 3) + r(-246, -164, 20, 7, q.dd, 3) + r(-388, -232, 12, 50, q.sombre, 4) + r(-180, -362, 558, 262, q.v, 5) + r(-170, -352, 538, 242, q.b, 2, 'stroke="' + q.d + '" stroke-width="3"') + ln('M-60,-350V-112M60,-350V-112M180,-350V-112M290,-350V-112', q.d, 2.5) + ln('M-170,-106H366', '#f6c500', 6, 'stroke-dasharray="30 20"')
    + r(-100, -82, 220, 34, '#8f98a1', 5) + roue(-296, 47) + roue(196, 47) + roue(300, 47);
  if (po) s += r(-170, -262, 538, 44, '#fff') + txp(100, -228, 'POMPIERS', 42, '#c4161c', o) + gyro(-290, -292, 70, o, BLEU); else if (o.feux === 'gyrophare') s += gyro(-290, -292, 44, o, AMBRE);
  return s + feuxP(o, [-377, -84], [378, -92]);
}
function busP(q, o) {
  var s = p('M-478,-44V-250Q-474,-298-450,-302H456Q476,-300 478,-280V-44Q478,-32 466,-32H-466Q-478,-32-478,-44Z', q.v) + p('M-470,-150V-250Q-468,-280-448,-282H-404V-150Z', q.g), i;
  for (i = 0; i < 6; i++) s += r(-280 + i * 122, -274, 110, 104, q.g, 7) + p('M' + (-250 + i * 122) + ',-170l26,-104h20l-26,104Z', '#fff', op(.16));
  s += r(-396, -276, 100, 236, q.d, 5) + r(-390, -270, 42, 220, q.g, 4) + r(-344, -270, 42, 220, q.g, 4) + r(-280, -158, 758, 10, q.blanc, 0, op(.85)) + r(-478, -70, 956, 12, q.d) + roue(-252, 46) + roue(262, 46) + txp(60, -100, 'BUS 12', 36, q.blanc, o);
  if (o.feux === 'gyrophare') s += gyro(-380, -302, 44, o, AMBRE);
  return s + feuxP(o, [-477, -86], [478, -120]);
}
function caravaneP(q, o, t) {
  var a = {}, k; for (k in o) a[k] = o[k]; if (a.feux === 'stop') a.feux = '';
  return g('translate(-236 0)', voitureP(q, a, t)) + ln('M-30,-46H40', '#59626b', 9) + p('M20,-60Q14,-200 46,-236Q60,-250 90,-250H410Q442,-248 446,-216V-52Q446,-42 434,-42H40Q22,-42 20,-60Z', lg([q.blanc, mix(q.blanc, '#8b8f94', .25)])) + r(20, -128, 426, 16, q.b) + r(20, -106, 426, 6, q.d) + r(80, -214, 110, 64, q.g, 10) + r(220, -222, 62, 178, mix(q.blanc, '#7d8489', .25), 6) + r(312, -214, 100, 64, q.g, 10) + roue(232, 33)
    + r(434, -92, 12, 20, o.feux === 'stop' ? '#ff3b2e' : '#a5181d', 3) + (o.feux === 'stop' ? lueur(440, -82, rayon(o, 36, 12), ROUGE) : '') + (/^(cligno|detresse)/.test(o.feux || '') ? allumeAmbre(440, -66, 14, 12, o, 1) : '');
}
function tracteurP(q, o) {
  return p('M-20,-60V-150H70V-60Z', q.d) + p('M-10,-150L4,-264H112L118,-150Z', q.g, 'stroke="' + q.sombre + '" stroke-width="8"') + c(56, -208, 17, q.peau) + p('M36,-212Q38,-230 56,-230T74,-212Z', '#a8432e') + p('M28,-150Q28,-188 56,-190T86,-150Z', '#42618a') + r(-8, -282, 136, 18, q.b, 7)
    + p('M-186,-66V-128Q-184,-146-164,-148L-10,-156V-60H-176Q-186,-60-186,-66Z', q.v) + r(-172, -128, 40, 44, '#1f252c', 5) + ln('M-110,-134H-30M-110,-120H-30', q.d, 4) + r(-90, -222, 10, 74, '#4a525a', 4) + p('M20,-142Q28,-186 84,-186T160,-134L150,-130Q130,-168 86,-168T32,-138Z', q.b) + roue(-124, 50) + roue(88, 80) + c(88, -80, 34, q.b) + c(88, -80, 13, '#e4e8eb') + c(-124, -50, 20, q.b) + gyro(40, -282, 26, o, AMBRE) + feuxP(o, [-187, -112], [160, -150]);
}
function motardP(q, o, sc) {
  var ves = q.sombre, R1 = sc ? 24 : 33, s = roue(-74, R1) + roue(70, R1);
  if (sc) s += p('M-60,-28Q-58,-40-50,-44L-40,-104L-26,-106L-24,-40L10,-38Q20,-70 34,-78L94,-80Q100,-60 82,-46L70,-30H-20Q-50,-24-60,-28Z', q.v) + r(26, -90, 62, 12, '#20262c', 6);
  else s += ln('M-74,-33L-46,-108', '#8b949c', 8) + p('M-56,-98Q-40,-116-10,-106L20,-88L92,-100L82,-82L46,-66L30,-44H-26L-40,-70Z', q.v) + c(-4, -46, 21, '#6d767e') + ln('M0,-34L86,-30', '#8b949c', 9) + p('M12,-94L88,-104L84,-92L18,-84Z', '#20262c') + ln('M20,-60L70,-33', '#59626b', 7);
  s += ln('M-46,-108L-34,-120', '#262c32', 7) + ln('M22,-94L-12,-72L4,-28', q.jean, 19) + r(-18, -30, 30, 13, '#171b20', 5) + p('M6,-88Q-6,-130-4,-146Q14,-158 28,-146Q40,-116 40,-90Z', ves) + ln('M10,-140L-8,-114L-34,-116', ves, 13) + c(4, -168, 18, q.b) + p('M-15,-174L-2,-176V-160L-13,-159Q-17,-166-15,-174Z', '#16202a') + el(8, -179, 6, 4, '#fff', op(.35)) + p('M2,-122L38,-118V-108L4,-111Z', '#e8edf0');
  if (o.feux === 'gyrophare') s += gyro(84, -104, 16, o, BLEU);
  return s + feuxP({ on: true, feux: o.feux, pc: o.pc, fl: o.fl }, sc ? [-52, -92] : [-68, -98], sc ? [96, -72] : [94, -94]);
}
function cyclisteP(q, o, tr) {
  var s;
  if (tr) s = c(-46, -11, 11, PNEU) + c(42, -11, 11, PNEU) + r(-42, -20, 84, 7, '#5a636c', 3) + ln('M-46,-14L-34,-112L-20,-114', '#4c555e', 6) + ln('M0,-96L-6,-26M10,-96L16,-26', q.jean, 14) + r(-22, -28, 24, 8, '#e9ecef', 3) + r(2, -28, 24, 8, '#e9ecef', 3) + p('M-10,-92Q-14,-140-6,-148Q8,-154 18,-146Q24,-120 20,-92Z', q.b) + ln('M2,-138L-10,-114L-26,-114', q.b, 10) + g('translate(2 -168)', tete(q));
  else s = [-54, 54].map(function (x) { return '<circle cx="' + x + '" cy="-34" r="32" fill="none" stroke="' + PNEU + '" stroke-width="6"/>' + c(x, -34, 5, '#59626b'); }).join('') + ln('M-54,-34L-40,-90L24,-86L4,-36L-38,-82M54,-34L4,-36M54,-34L24,-86L20,-98', q.dd, 6) + ln('M-40,-90L-44,-102L-56,-102', '#2a3036', 6) + r(6, -104, 32, 8, '#1a1f24', 4)
    + ln('M20,-98L-10,-72L2,-30', q.jean, 14) + r(-14, -30, 24, 8, '#1d2228', 3) + p('M4,-96Q-14,-132-16,-142Q-4,-156 10,-146Q32,-122 34,-98Z', q.b) + ln('M-6,-138L-24,-114L-50,-104', q.b, 10) + g('translate(-12 -164)', tete(q)) + c(44, -88, 4, '#d5161c') + c(-52, -94, 4, '#fffbe0');
  if (o.on) s += lueur(tr ? -38 : -52, -94, rayon(o, 26, 9), '#fff2c0') + lueur(tr ? 44 : 46, tr ? -22 : -88, rayon(o, 16, 6), ROUGE);
  if (/^(cligno|detresse)/.test(o.feux || '')) s += ln('M0,-138L-6,-116', q.l, 12) + c(-7, -110, 7, q.peau);
  return s;
}
function tete(q) { return r(-4, 6, 9, 14, q.peau) + c(0, 0, 12, q.peau) + p('M-15,-1Q-14,-18 1,-18T15,0Z', '#f2f4f6') + ln('M-4,-15V-4M5,-15V-4', '#8b97a3', 2.5); }

/* ── vus de dessus, avant vers le haut ── */
function phT(x, y, w, col) { return r(x - w / 2, y - 5, w, 10, col, 4); }
function feuxT(o, w, l) {
  var s = deux(function (z) { return phT(z * (w / 2 - 20), -l / 2 + 8, 24, '#fff8d8') + phT(z * (w / 2 - 20), l / 2 - 7, 24, o.stop ? '#ff3b2e' : '#a5181d'); });
  if (o.stop) s += deux(function (z) { return lueur(z * (w / 2 - 20), l / 2, rayon(o, 50, 12), ROUGE); });
  return s;
}
function cligT(o, w, l) {
  var z = o.cl === 'g' ? -1 : o.cl === 'd' ? 1 : 0; if (!z) return '';
  return allumeAmbre(z * (w / 2 - 6), -l / 2 + 22, 20, 20, o, z) + allumeAmbre(z * (w / 2 - 6), l / 2 - 20, 20, 20, o, z);
}
function voitureT(q, o, t) {
  var s = deux(function (z) { return r(z * 97 - 9, -86, 18, 14, q.d, 5) + r(z * 84 - 8, -150, 16, 50, PNEU, 5) + r(z * 84 - 8, 96, 16, 50, PNEU, 5); })
    + p('M-74,-198Q0,-218 74,-198Q90,-184 88,-130L91,140Q91,198 74,206Q0,214-74,206Q-91,198-91,140L-88,-130Q-90,-184-74,-198Z', lg([q.d, q.b, q.l, q.b, q.d], 'h')) + p('M-80,-96Q0,-128 80,-96L74,140Q0,160-74,140Z', q.g) + p('M-62,-50Q0,-64 62,-50L60,98Q0,110-60,98Z', q.v)
    + ln('M-56,-178Q-44,-140-46,-112M56,-178Q44,-140 46,-112', q.d, 3) + p('M-66,-92L-30,-102L-44,-58L-62,-54Z', '#fff', op(.3));
  if (t === 'police') s += r(-60, 40, 120, 26, '#16408c') + r(-60, 66, 120, 6, '#d7191f') + g('translate(0 6)', gyro(0, 0, 92, o, BLEU));
  return s + feuxT(o, 182, 420) + cligT(o, 182, 420);
}
function utilitaireT(q, o, t) {
  var s = deux(function (z) { return r(z * 108 - 11, -176, 22, 16, q.sombre, 5); }) + p('M-80,-252Q0,-268 80,-252Q100,-236 100,-190V248Q98,262 84,262H-84Q-98,262-100,248V-190Q-100,-236-80,-252Z', lg([q.d, q.b, q.l, q.b, q.d], 'h')) + p('M-90,-184Q0,-214 90,-184L84,-136Q0,-152-84,-136Z', q.g) + p('M-70,-188L-34,-197L-46,-148L-66,-142Z', '#fff', op(.3)) + r(-86, -122, 172, 372, q.v, 10, 'stroke="' + q.d + '" stroke-width="3"') + ln('M-86,0H86M-86,120H86', q.d, 3);
  if (t === 'ambulance') s += etoile(0, 150, 46) + r(-86, -40, 172, 12, '#f6c500') + g('translate(0 -90)', gyro(-46, 0, 56, o, BLEU) + gyro(46, 0, 56, o, BLEU));
  return s + feuxT(o, 200, 524) + cligT(o, 200, 524);
}
function camionT(q, o) {
  return deux(function (z) { return r(z * 134 - 11, -330, 22, 20, q.sombre, 5); }) + r(-118, -378, 236, 176, lg([q.d, q.b, q.l, q.b, q.d], 'h'), 26) + p('M-106,-352Q0,-376 106,-352L98,-306Q0,-322-98,-306Z', q.g) + r(-90, -296, 180, 78, q.v, 10) + r(-60, -204, 120, 20, '#23282e') + r(-126, -186, 252, 560, q.v, 6, 'stroke="' + q.d + '" stroke-width="5"') + ln('M-122,-70H122M-122,50H122M-122,170H122M-122,290H122', q.d, 3) + feuxT(o, 252, 758) + cligT(o, 252, 758);
}
function busT(q, o) {
  return deux(function (z) { return r(z * 136 - 10, -470, 20, 26, q.sombre, 5); }) + r(-127, -480, 254, 960, lg([q.d, q.b, q.l, q.b, q.d], 'h'), 26) + p('M-116,-456Q0,-478 116,-456L110,-410Q0,-428-110,-410Z', q.g) + r(-108, -396, 216, 856, q.v, 12, 'stroke="' + q.d + '" stroke-width="4"') + r(-60, -300, 120, 90, q.d, 10, op(.6)) + r(-60, 250, 120, 120, q.d, 10, op(.6)) + r(-44, -80, 88, 70, q.blanc, 8, op(.6)) + feuxT(o, 254, 960) + cligT(o, 254, 960);
}
function caravaneT(q, o, t) { var a = { cl: o.cl, pc: o.pc, on: o.on }; return ln('M0,-40V40', '#59626b', 12) + g('translate(0 -240)', voitureT(q, a, t)) + r(-112, 20, 224, 430, lg([q.gris, q.blanc, q.gris], 'h'), 26) + r(-60, 80, 120, 80, q.gris, 10) + r(-112, 230, 224, 18, q.b) + r(-50, 300, 100, 70, q.gris, 10) + g('translate(0 240)', feuxT(o, 224, 420) + (o.cl ? allumeAmbre((o.cl === 'g' ? -1 : 1) * 106, 190, 20, 20, o, o.cl === 'g' ? -1 : 1) : '')); }
function tracteurT(q, o) {
  return deux(function (z) { return r(z * 98 - 25, 0, 50, 168, PNEU, 14) + ln('M' + (z * 98 - 20) + ',24h40M' + (z * 98 - 20) + ',54h40M' + (z * 98 - 20) + ',84h40M' + (z * 98 - 20) + ',114h40M' + (z * 98 - 20) + ',144h40', '#434b53', 7) + r(z * 72 - 15, -170, 30, 96, PNEU, 9); }) + ln('M-70,-122H70M-90,84H90', '#3b434b', 16) + r(-38, -196, 76, 190, lg([q.d, q.l, q.b, q.d], 'h'), 14) + r(-66, -16, 132, 150, q.g, 12) + r(-60, 2, 120, 124, q.v, 12) + g('translate(-34 28)', gyro(0, 0, 26, o, AMBRE)) + feuxT(o, 130, 330) + cligT(o, 200, 330);
}
function motardT(q, o, sc) {
  return r(-9, -104, 18, 60, PNEU, 8) + r(-9, 46, 18, 58, PNEU, 8) + p('M-20,-62Q0,-84 20,-62L24,10L14,84H-14L-24,10Z', q.v) + ln('M-46,-50Q0,-66 46,-50', '#262c32', 8) + (sc ? r(-22, 40, 44, 40, q.d, 8) : '')
    + p('M-42,8Q-40,-20 0,-22T42,8Q36,34 0,36T-42,8Z', q.sombre) + ln('M-36,2L-42,-42M36,2L42,-42', q.sombre, 14) + c(0, 2, 20, mix(q.b, '#ffffff', .15), 'stroke="#fff" stroke-width="3"') + p('M-15,-8Q0,-22 15,-8L10,-2Q0,-9-10,-2Z', '#16202a') + el(0, -92, 10, 7, '#fff8d8') + el(0, 90, 10, 6, o.stop ? '#ff3b2e' : '#b3181d') + (o.stop ? lueur(0, 92, rayon(o, 42, 11), ROUGE) : '')
    + (o.cl ? [-74, 84].map(function (y) { var z = o.cl === 'g' ? -1 : 1; return allumeAmbre(z * 40, y, 16, 16, { pc: o.pc * 1.35 }, z); }).join('') : '');
}
function cyclisteT(q, o, tr) {
  var z = o.cl === 'g' ? -1 : o.cl === 'd' ? 1 : 0;
  return (tr ? r(-6, -56, 12, 112, '#59626b', 5) : r(-5, -88, 10, 62, PNEU, 5) + r(-5, 28, 10, 60, PNEU, 5) + r(-4, -60, 8, 120, q.d, 3)) + ln('M-34,-44H34', '#262c32', 8) + (z === -1 ? '' : ln('M-30,4L-30,-40', q.b, 13)) + (z === 1 ? '' : ln('M30,4L30,-40', q.b, 13)) + p('M-38,8Q-36,-16 0,-18T38,8Q32,30 0,32T-38,8Z', q.b)
    + (z ? ln('M' + z * 32 + ',4L' + z * 92 + ',0', q.b, 15) + c(z * 102, 0, 9, q.peau) : '') + c(0, 0, 19, '#f2f4f6', 'stroke="#59636d" stroke-width="3"') + ln('M-6,-12V12M6,-12V12', '#8b97a3', 4) + (o.stop ? lueur(0, 80, rayon(o, 36, 10), ROUGE) : '');
}
var VUES = {
  ar: { voiture: voitureAR, police: voitureAR, camionnette: utilitaireAR, ambulance: utilitaireAR, camion: camionAR, bus: busAR, caravane: caravaneAR, tracteur: tracteurAR, moto: function (q, o) { return motardAR(q, o, 0); }, scooter: function (q, o) { return motardAR(q, o, 1); }, velo: function (q, o) { return cycliste(q, o, 0, 0); }, trottinette: function (q, o) { return cycliste(q, o, 1, 0); } },
  av: { voiture: voitureAV, police: voitureAV, camionnette: utilitaireAV, ambulance: utilitaireAV, camion: camionAV, bus: busAV, caravane: caravaneAV, tracteur: tracteurAV, moto: function (q, o) { return motardAV(q, o, 0); }, scooter: function (q, o) { return motardAV(q, o, 1); }, velo: function (q, o) { return cycliste(q, o, 0, 1); }, trottinette: function (q, o) { return cycliste(q, o, 1, 1); } },
  pr: { voiture: voitureP, police: voitureP, camionnette: utilitaireP, ambulance: utilitaireP, camion: camionP, bus: busP, caravane: caravaneP, tracteur: tracteurP, moto: function (q, o) { return motardP(q, o, 0); }, scooter: function (q, o) { return motardP(q, o, 1); }, velo: function (q, o) { return cyclisteP(q, o, 0); }, trottinette: function (q, o) { return cyclisteP(q, o, 1); } },
  de: { voiture: voitureT, police: voitureT, camionnette: utilitaireT, ambulance: utilitaireT, camion: camionT, bus: busT, caravane: caravaneT, tracteur: tracteurT, moto: function (q, o) { return motardT(q, o, 0); }, scooter: function (q, o) { return motardT(q, o, 1); }, velo: function (q, o) { return cyclisteT(q, o, 0); }, trottinette: function (q, o) { return cyclisteT(q, o, 1); } }
};
/* véhicule posé au sol en (x,y) ; e = pixels par mètre */
function vehicule(vue, t, x, y, e, o) {
  t = un(t, TYPES, 'voiture');
  var pc = e / 100, q = teinte(t, o.couleur, o.dk), D = DIM[t], fl = o.fl ? -1 : 1, lar = vue === 'pr' ? D[2] : D[0];
  return g('translate(' + n(x) + ' ' + n(y) + ') scale(' + (pc * fl).toFixed(4) + ' ' + pc.toFixed(4) + ')', ombre(lar * .56, vue === 'pr' ? 13 : 11, -2) + (K.pluie && vue !== 'pr' ? deux(function (z) { return r(z * D[0] * (deuxRoues(t) ? 0 : .4) - 11, 0, 22, 95, lg([[0, vue === 'ar' ? (o.feux === 'stop' ? '#ff3a2c' : '#d5161c') : '#fff2c0', .5], [1, '#d5161c', 0]]), 8); }) : '') + VUES[vue][t](q, { feux: o.feux, on: o.on, pc: pc, fl: o.fl }, t, o.couleur));
}

/* ───────────── personnes, animaux, obstacles (cm) ───────────── */
var HABITS = ['#c2453a', '#2b7a78', '#d58a1c', '#5a4a9c', '#2f6db3'];
function pieton(qui, pose, i, q) {
  var h = mix(HABITS[i % 5], '#0a1424', q.dk || 0), pt = q.jean, s = '', enf = qui === 'enfant';
  if (enf) {
    if (pose === 'marche') s = ln('M2,-56L15,-7', q.dd, 11) + ln('M-1,-56L-15,-7', pt, 11) + ln('M-19,-4H-9M11,-4H21', '#f4f4f4', 8) + r(8, -88, 16, 30, '#f2be18', 6) + p('M-13,-52Q-15,-84-7,-91Q3,-95 11,-90Q15,-74 13,-52Z', h) + ln('M-1,-84L-15,-62', mix(h, '#000000', .2), 8) + c(-2, -106, 14, q.peau) + p('M-17,-108Q-14,-124 0,-123T13,-104L-4,-110Z', '#2f6db3') + c(-10, -104, 1.6, '#222');
    else s = ln('M-6,-54V-7M6,-54V-7', pt, 11) + ln('M-10,-4H-3M3,-4H10', '#f4f4f4', 8) + ln('M-13,-84L-18,-56M13,-84L18,-56', mix(h, '#000000', .15), 8) + p('M-14,-50Q-16,-84-10,-90Q0,-94 10,-90Q16,-84 14,-50Z', h) + (pose === 'dos' ? r(-11, -86, 22, 28, '#f2be18', 6) : '') + c(0, -106, 14, pose === 'dos' ? '#5b3d2a' : q.peau) + p('M-15,-106Q-14,-124 0,-124T15,-106Q0,-114-15,-106Z', '#2f6db3') + (pose === 'dos' ? '' : c(-5, -104, 1.7, '#222') + c(5, -104, 1.7, '#222'));
    return ombre(26, 7) + s;
  }
  var av = qui === 'aveugle', chev = ['#4a3222', '#222427', '#8a5a33', '#6b6f75'][i % 4];
  if (pose === 'marche') {
    s = ln('M4,-86L24,-9', mix(pt, '#000000', .25), 15) + ln('M-2,-86L-22,-9', pt, 15) + ln('M-28,-5H-16M20,-5H31', '#20252b', 9) + p('M-16,-78Q-20,-134-10,-144Q4,-150 14,-143Q22,-118 19,-78Z', h) + p('M4,-147Q22,-140 19,-78H8Z', '#000', op(.14))
      + r(-5, -154, 10, 14, q.peau) + c(-2, -163, 13, q.peau) + p('M-10,-172Q2,-182 11,-172Q14,-160 8,-152Q4,-162-2,-168Z', chev);
    if (av) s += r(-17, -167, 13, 7, '#101418', 3) + ln('M-4,-167L8,-168', '#101418', 2.5) + ln('M2,-136L-10,-108L-30,-102', mix(h, '#000000', .18), 11) + ln('M-32,-104L-92,-4', '#1c2329', 11) + ln('M-32,-104L-92,-4', '#ffffff', 7) + ln('M-86,-14L-92,-4', '#d7191f', 7) + c(-32, -103, 6, q.peau);
    else if (qui === 'poussette') s += ln('M2,-136L-8,-108L-36,-100', mix(h, '#000000', .18), 11) + ln('M-36,-102L-62,-40L-112,-40M-62,-40L-104,-14', '#3a424a', 6) + p('M-120,-46Q-122,-92-84,-94Q-76,-70-58,-68L-62,-40Q-90,-34-120,-46Z', '#2f6db3') + p('M-84,-94Q-122,-92-120,-58L-84,-66Z', '#1d4e88') + c(-92, -70, 9, q.peau) + c(-108, -11, 11, PNEU) + c(-64, -11, 11, PNEU) + c(-36, -102, 5, q.peau);
    else s += ln('M2,-136L-14,-96', mix(h, '#000000', .18), 11) + c(-15, -91, 6, q.peau) + c(-12, -163, 1.6, '#222');
    return ombre(qui === 'poussette' ? 62 : 34, 8) + s;
  }
  s = ln('M-9,-84V-9M9,-84V-9', pt, 15) + ln('M-13,-5H-6M6,-5H13', '#20252b', 9) + ln('M-18,-136L-25,-90M18,-136L25,-90', mix(h, '#000000', .18), 11) + c(-26, -84, 6, q.peau) + c(26, -84, 6, q.peau) + p('M-20,-76Q-24,-134-17,-142Q0,-150 17,-142Q24,-134 20,-76Z', h) + r(-5, -154, 10, 12, q.peau) + c(0, -163, 13, pose === 'dos' ? chev : q.peau) + p('M-14,-161Q-14,-178 0,-178T14,-161Q8,-170 0,-170T-14,-161Z', chev);
  if (pose !== 'dos') s += av ? r(-11, -167, 22, 7, '#101418', 3) : c(-5, -162, 1.8, '#222') + c(5, -162, 1.8, '#222');
  if (av) s += ln('M-28,-86L-46,-4', '#1c2329', 11) + ln('M-28,-86L-46,-4', '#ffffff', 7) + ln('M-44,-13L-46,-4', '#d7191f', 7);
  if (qui === 'poussette') s += p('M-58,-20Q-60,-74-32,-76T-6,-20Z', '#2f6db3') + p('M-56,-46Q-54,-76-32,-76T-8,-46Z', '#1d4e88') + c(-32, -40, 9, q.peau) + c(-50, -10, 10, PNEU) + c(-14, -10, 10, PNEU);
  return ombre(34, 8) + s;
}
function agent(a, q) {
  var bl = mix('#1b2f55', '#0a1424', q.dk || 0), gi = '#dff02f', s = ombre(38, 9), casq = function (y, pr) { return pr ? p('M-15,' + y + 'Q-14,' + (y - 18) + ' 2,' + (y - 18) + 'T16,' + y + 'Z', '#14233f') + p('M-13,' + (y - 1) + 'L-25,' + (y + 4) + 'L-8,' + (y + 4) + 'Z', '#0a1220') : p('M-16,' + (y - 2) + 'Q-19,' + (y - 19) + ' 0,' + (y - 20) + 'T16,' + (y - 2) + 'Z', '#14233f') + p('M-15,' + (y - 3) + 'Q0,' + (y + 6) + ' 15,' + (y - 3) + 'Q0,' + (y - 6) + '-15,' + (y - 3) + 'Z', '#0a1220') + r(-4, y - 15, 8, 8, '#e8c33a', 2); };
  if (a === 'profil') return s + ln('M3,-86L8,-9M-3,-86L-6,-9', bl, 17) + ln('M-14,-5H-2M0,-5H12', '#101418', 10) + p('M-14,-80Q-18,-136-9,-148Q3,-154 12,-147Q19,-120 16,-80Z', gi) + r(-15, -112, 31, 8, '#c9d2da') + r(-5, -158, 11, 14, q.peau) + c(-1, -168, 13, q.peau) + p('M-13,-169l-6,6l6,2Z', q.peau) + casq(-170, 1) + ln('M2,-138L-6,-112', bl, 15) + ln('M-6,-112L-13,-140', bl, 12) + c(-14, -148, 9, '#ffffff', 'stroke="#8b97a3" stroke-width="2"');
  s += ln('M-10,-86L-13,-9M10,-86L13,-9', bl, 17) + ln('M-19,-5H-9M9,-5H19', '#101418', 10);
  if (a === 'bras-leve') s += ln('M-20,-138L-27,-92', bl, 13) + c(-28, -84, 8, '#ffffff', 'stroke="#8b97a3" stroke-width="2"') + ln('M19,-138L25,-172L24,-206', bl, 14) + c(24, -218, 10, '#ffffff', 'stroke="#8b97a3" stroke-width="2"') + ln('M21,-227V-222M25,-229V-222M29,-227V-222', '#fff', 5);
  else s += ln('M-18,-138H-62M18,-138H62', bl, 14) + ln('M-46,-138H-52M46,-138H52', gi, 14, 'stroke-linecap="butt"') + c(-73, -138, 9, '#ffffff', 'stroke="#8b97a3" stroke-width="2"') + c(73, -138, 9, '#ffffff', 'stroke="#8b97a3" stroke-width="2"');
  return s + p('M-22,-80Q-26,-136-18,-146Q0,-154 18,-146Q26,-136 22,-80Z', gi) + r(-23, -112, 46, 8, '#c9d2da') + ln('M0,-148V-82', '#8fa01c', 2) + r(-5, -158, 11, 14, q.peau) + c(0, -167, 13, q.peau) + c(-5, -165, 1.8, '#222') + c(5, -165, 1.8, '#222') + casq(-169);
}
function animal(a, q) {
  var N = '#0a1424', k = q.dk || 0;
  if (a === 'vache') { var b = mix('#f3efe8', N, k), t = mix('#3b2a22', N, k); return ombre(125, 13) + ln('M-66,-70V-6M-48,-70V-6M66,-74V-6M84,-74V-6', mix(b, '#000000', .16), 17) + ln('M-66,-5V-3M-48,-5V-3M66,-5V-3M84,-5V-3', '#2a2220', 17) + p('M-92,-128Q-60,-146 0,-142T94,-136Q110,-120 104,-84Q92,-58 50,-60Q0,-50-60,-62Q-96,-72-98,-100Z', b) + p('M-40,-143Q-10,-136-4,-112T-46,-86Q-66,-104-56,-140ZM30,-142Q70,-142 92,-136Q104,-122 98,-100Q74,-92 50,-108T30,-142Z', t) + el(38, -56, 20, 12, mix('#e6a79c', N, k)) + ln('M102,-130Q120,-104 112,-66', t, 6) + p('M-84,-130Q-112,-150-126,-146Q-150,-142-152,-120Q-152,-104-136,-102Q-112,-102-92,-92Z', b) + p('M-128,-147Q-112,-146-106,-134L-124,-124Q-136,-132-128,-147Z', t) + el(-146, -110, 11, 9, mix('#e6a79c', N, k)) + p('M-108,-146L-92,-156L-98,-138Z', t) + ln('M-122,-148Q-126,-162-118,-168', '#d9cfae', 6) + c(-133, -129, 3.4, '#111'); }
  var br = mix('#9a6236', N, k), cr = mix('#d9b68c', N, k), bd = mix('#6f4323', N, k);
  return ombre(100, 12) + ln('M-46,-92L-54,-48L-50,-4M52,-96L64,-52L58,-4', bd, 11) + ln('M-34,-92L-30,-48L-34,-4M66,-98L78,-54L74,-4', br, 12) + p('M-60,-118Q-30,-134 20,-130T84,-122Q96,-104 84,-88Q60,-76 20,-82T-44,-78Q-66,-92-60,-118Z', br) + p('M-44,-80Q0,-74 24,-82Q0,-92-40,-90Z', cr) + el(88, -112, 9, 12, cr) + p('M-38,-126Q-58,-150-70,-182L-88,-172Q-84,-130-60,-96Z', br) + p('M-66,-184Q-84,-194-98,-184L-116,-168Q-116,-158-104,-160Q-88,-162-78,-164Z', br) + c(-113, -164, 5, '#1c1410') + c(-88, -178, 3, '#111') + p('M-68,-184L-48,-190L-60,-174Z', cr)
    + ln('M-76,-188Q-92,-212-86,-244M-84,-212L-104,-226M-88,-228L-104,-246M-70,-188Q-58,-212-62,-248M-61,-212L-42,-224M-60,-230L-44,-246', '#e3d3b0', 6);
}
function cone() { return el(0, 0, 28, 6, '#05080c', op(.3)) + r(-24, -7, 48, 7, '#c7440f', 2) + p('M-17,-6L-5,-70H5L17,-6Z', '#f0641e') + p('M-13.5,-24L-10.5,-40H10.5L13.5,-24ZM-8,-52L-6,-62H6L8,-52Z', '#fff'); }
function balise() { return el(0, 0, 22, 5, '#05080c', op(.3)) + r(-16, -8, 32, 8, '#2b3036', 2) + r(-13, -108, 26, 100, '#fff', 3, 'stroke="#9aa3ab" stroke-width="2"') + p('M-13,-20L13,-46V-26L-7,-8H-13ZM-13,-60L13,-86V-66L-13,-40ZM-13,-100L-5,-108H13V-106L-13,-80Z', '#d7191f'); }
function barrage() { return el(0, 0, 130, 8, '#05080c', op(.3)) + ln('M-90,-6V-96M90,-6V-96M-108,-3H-72M72,-3H108', '#59626b', 9) + r(-120, -104, 240, 30, '#fff', 3, 'stroke="#9aa3ab" stroke-width="2"') + p('M-120,-74L-90,-104H-60L-90,-74ZM-60,-74L-30,-104H0L-30,-74ZM0,-74L30,-104H60L30,-74ZM60,-74L90,-104H120L90,-74Z', '#d7191f') + r(-120, -56, 240, 18, '#fff', 3, 'stroke="#9aa3ab" stroke-width="2"') + p('M-90,-38L-72,-56H-42L-60,-38ZM-30,-38L-12,-56H18L0,-38ZM30,-38L48,-56H78L60,-38Z', '#d7191f'); }
function triangle() { return el(0, 0, 34, 5, '#05080c', op(.3)) + ln('M-22,-2H22', '#2b3036', 6) + p('M0,-54L31,-4H-31Z', '#e0202a', 'stroke="#ff6a5c" stroke-width="3" stroke-linejoin="round"') + p('M0,-34L15,-12H-15Z', '#fff'); }
function arbreCouche(q) {
  var N = '#0a1424', k = q.dk || 0, b = mix('#7a5233', N, k), v = mix('#3e7a3b', N, k), w = mix('#5da24f', N, k), s = el(0, 0, 330, 16, '#05080c', op(.3));
  s += p('M330,-62Q200,-66 40,-44L-120,-30V-14Q60,-12 330,-8Q344,-34 330,-62Z', b) + p('M330,-62Q200,-66 40,-44L-120,-30L-118,-24Q80,-36 334,-44Z', mix(b, '#ffffff', .22)) + el(332, -35, 12, 27, mix('#d9b98c', N, k)) + el(332, -35, 6, 14, b) + ln('M120,-50L90,-120M30,-42L-14,-108M-40,-34L-80,-92', b, 10);
  [[-250, -46, 58], [-190, -84, 60], [-130, -46, 54], [-90, -100, 46], [-10, -114, 40], [88, -122, 34], [-170, -24, 44]].forEach(function (a) { s += c(a[0], a[1], a[2], v) + c(a[0] - a[2] * .2, a[1] - a[2] * .25, a[2] * .62, w); });
  return s;
}

/* ───────────── vue du conducteur ───────────── */
function route(s) {
  var lieu = un(s.lieu, ['ville', 'campagne', 'autoroute', 'montagne', 'tunnel'], 'campagne'), temps = un(s.temps, ['jour', 'nuit', 'pluie', 'brouillard', 'neige'], 'jour');
  var voies = un(s.voies, ['simple', 'trois', 'double', 'triple', 'unique', 'etroite'], lieu === 'autoroute' ? 'double' : 'simple');
  if (lieu === 'tunnel' && (temps === 'pluie' || temps === 'neige')) temps = 'jour'; /* il ne pleut pas sous un tunnel */
  var rnd = graine(JSON.stringify(s)), nuit = temps === 'nuit', tun = lieu === 'tunnel', NU = '#0a1424';
  var on = nuit || temps !== 'jour' || tun, dk = nuit ? .42 : tun ? .14 : 0;
  K.nuit = nuit; K.pluie = temps === 'pluie';
  var V = li(s.vehicules, 4).filter(function (v) { return v && typeof v === 'object'; }), PI = li(s.pietons, 3).filter(function (v) { return v && typeof v === 'object'; });
  var a = function (o) { return V.some(function (v) { return v.ou === o; }); };
  var tab = s.tableau && typeof s.tableau === 'object' ? s.tableau : null, port = li(s.portique, 3), retro = s.retro === 'vide' || (s.retro && typeof s.retro === 'object') ? s.retro : null;
  var inter = !!s.intersection || a('croise-droite') || a('croise-gauche'), sol = un(s.sol, ['stop', 'cedez'], ''), pass = !!s.passage;
  /* caméra */
  var F = 520, CX = 320, HZ = tab ? 150 : 172, CH = a('devant') && a('devant-loin') ? 2.45 : 1.7, k = s.virage === 'droite' ? .0036 : s.virage === 'gauche' ? -.0036 : 0;
  function P(x, z, y) { var e = F / z; return [CX + e * x + F * k * z, HZ + e * (CH - (y || 0)), e]; }
  function pt(x, z, y) { var q = P(x, z, y); return n(q[0]) + ',' + n(q[1]); }
  function ech(z0, z1) { var l = [z0], z = z0; if (k) while (z * 1.22 < z1) { z *= 1.22; l.push(z); } l.push(z1); return l; }
  function bande(x1, x2, z0, z1, h1, h2) { if (z1 <= z0) return ''; var L = ech(z0, z1); return 'M' + L.map(function (z) { return pt(x1, z, h1); }).join('L') + 'L' + L.reverse().map(function (z) { return pt(x2, z, h2); }).join('L') + 'Z'; }
  /* voies : m = rang de ma voie depuis la droite */
  var LV = voies === 'etroite' ? 4.6 : 3.5, nb = { simple: 1, trois: 2, double: 2, triple: 3, unique: 2, etroite: 1 }[voies], m = s.maVoie === 'gauche' ? nb - 1 : s.maVoie === 'milieu' ? Math.min(1, nb - 1) : 0;
  var xR = voies === 'etroite' ? 1.6 : 1.75 + 3.5 * m, xL = voies === 'etroite' ? xR - LV : xR - 3.5 * nb, sep = voies === 'double' || voies === 'triple', opp = voies === 'simple' || voies === 'trois';
  var ville = lieu === 'ville', auto = lieu === 'autoroute', mont = lieu === 'montagne';
  var insert = m === 0 && voies !== 'etroite' && V.some(function (v) { return v.ou === 'droite' && !deuxRoues(v.t); });
  var parkD = a('gare-droite') && !auto, parkG = a('gare-gauche');
  var xE = xR + (insert ? 3.5 : 0), eR = xE + (auto ? 3 : 0) + (parkD ? 2.3 : 0);
  var xO = opp ? xL - 3.5 : xL, tpG = sep ? xL - (parkG ? 2.3 : 0) - (auto ? .9 : .4) : 0, SEP = 2.2, tpD = tpG - SEP, eL = sep ? tpD - 3.5 * (voies === 'triple' ? 3 : 2) - (auto ? 3.4 : .4) : xO - (parkG ? 2.3 : 0);
  var bord = ville || tun ? 0 : .7;
  /* plan en profondeur : ligne, passage, intersection, files */
  var devant = a('devant') || a('gauche') || a('droite'), zLigne = tab ? 7.3 : 6.4, p0, p1, i0, i1, loinP = pass && !sol && (devant || a('gare-droite') || a('gare-gauche'));
  p0 = loinP ? 14.6 : zLigne + 1.2;
  if (pass && PI.some(function (q) { return q.ou === 'attend-gauche'; }) && !sep) p0 = Math.max(p0, F * Math.abs(eL - .6) / 292 - 1.7);
  p1 = p0 + (loinP ? 4.6 : 4);
  if (pass && p0 > zLigne + 1.3 && sol) zLigne = p0 - 1.4;
  if (s.feu && !sol && loinP) zLigne = p0 - 1.4; else if (s.feu && !sol && !pass && (a('devant') || a('gauche'))) zLigne = 14.4;
  var refs = JSON.stringify([s.panneaux || 0, s.panneauxG || 0]), voieF = !inter && !tun && (s.feu === 'rouge-clignotant' || /"G1/.test(refs)), zV = 0;
  if (voieF) zV = pass ? p1 + 2.6 : Math.max(zLigne + 3.4, a('devant') || a('gauche') ? 15 : 0);
  i0 = pass ? p1 + 1.6 : sol || s.feu ? zLigne + 2.6 : 10; i1 = i0 + 8;
  var zP = (p0 + p1) / 2;

  var fond = '', dec = [], act = [], faces = [];
  /* ciel et lointain */
  var CIEL = { jour: ['#4f9fdc', '#a9d5f2', '#e6f3fa'], nuit: ['#050b1a', '#0e1d38', '#23385a'], pluie: ['#6f7d8a', '#97a3ad', '#bcc5cb'], brouillard: ['#c3cacf', '#d3d9dc', '#dde1e3'], neige: ['#a4b2bf', '#c8d2da', '#e4eaee'] }[temps];
  var BR = { jour: '#cfe3f0', nuit: '#1a2b46', pluie: '#a9b3bb', brouillard: '#d9dee0', neige: '#dbe3e8' }[temps];
  function col(h, d) { var f = nuit ? mix(h, NU, .66) : temps === 'pluie' ? mix(h, '#6c7780', .3) : temps === 'brouillard' ? mix(h, BR, .15) : temps === 'neige' ? mix(h, '#eef3f6', .22) : h; return d ? mix(f, BR, d) : f; }
  if (!tun) {
    fond += r(0, 0, W, HZ + 6, lg(CIEL));
    if (nuit) { var et = ''; for (var i = 0; i < 34; i++) et += 'M' + n(rnd() * W) + ',' + n(rnd() * (HZ - 50)) + 'h.1'; fond += ln(et, '#dfe9ff', 1.6, op(.8)) + g(mont ? 'translate(290 -8)' : '', c(128, 46, 40, rg([[0, '#dfe8ff', .35], [1, '#dfe8ff', 0]])) + p('M128,33A13,13 0 1 0 141,48A11,11 0 0 1 128,33Z', '#f1f3e2')); }
    else if (temps === 'jour') fond += c(118, 42, 70, rg([[0, '#fffbe0', .95], [.22, '#fff6cc', .8], [1, '#fff6cc', 0]])) + nuage(420 + rnd() * 90, 44, 1) + nuage(210 + rnd() * 60, 72, .62) + nuage(590, 88, .5);
    else if (temps === 'pluie' || temps === 'neige') fond += g('', nuage(110, 34, 1.7, '#66727d') + nuage(330, 24, 2, '#6d7984') + nuage(540, 40, 1.7, '#66727d'), op(temps === 'pluie' ? .55 : .22));
    var y0 = HZ + 2;
    if (mont) {
      fond += p('M0,' + y0 + 'V96L58,58L96,92L150,30L214,104L262,70L330,128L396,64L446,104L520,38L584,100L640,66V' + y0 + 'Z', col('#6d86a3', .45)) + p('M58,58L96,92L80,88L66,98L48,82L36,88L20,84ZM150,30L190,76L172,72L160,86L146,70L130,78L116,66ZM262,70L284,90L266,88L246,94L240,86ZM396,64L424,86L404,84L388,94L372,84ZM520,38L562,80L542,74L526,88L510,70L492,80L482,72Z', col('#ffffff', .1)) + p('M150,30L214,104L262,70L330,128L396,64L446,104L520,38L584,100L640,66V' + y0 + 'H320Z', '#0a2540', op(.1))
        + p('M0,' + y0 + 'V126Q70,92 150,132T300,138T470,122T640,112V' + y0 + 'Z', col('#4d7a5c', .3)) + p('M0,' + y0 + 'V150Q90,128 190,152T420,150T640,140V' + y0 + 'Z', col('#3c6d47', .12));
    } else if (ville) {
      var bx = '', x = -10; while (x < W) { var lw = 26 + rnd() * 40, lh = 22 + rnd() * 34; bx += 'M' + n(x) + ',' + y0 + 'v' + n(-lh) + 'h' + n(lw) + 'v' + n(lh) + 'Z'; x += lw - 2; }
      fond += p(bx, col('#8fa0b0', .4)) + p('M190,' + y0 + 'Q230,' + (HZ - 20) + ' 262,' + (HZ - 12) + 'T330,' + (HZ - 16) + 'T400,' + (HZ - 13) + 'T460,' + y0 + 'Z', col('#527a52', .25));
    } else fond += p('M0,' + y0 + 'V' + (HZ - 26) + 'Q90,' + (HZ - 58) + ' 200,' + (HZ - 26) + 'T400,' + (HZ - 34) + 'T640,' + (HZ - 38) + 'V' + y0 + 'Z', col('#7f9fb8', .42)) + p('M0,' + y0 + 'V' + (HZ - 12) + 'Q120,' + (HZ - 34) + ' 250,' + (HZ - 11) + 'T470,' + (HZ - 18) + 'T640,' + (HZ - 12) + 'V' + y0 + 'Z', col('#6b9a5f', .25));
  }
  function nuage(x, y, e, f) { return g('translate(' + n(x) + ' ' + y + ') scale(' + e + ')', p('M-58,14Q-70,0-50,-4Q-46,-22-24,-16Q-10,-34 12,-20Q34,-28 40,-8Q62,-8 56,14Z', f || '#ffffff', op(f ? 1 : .85))); }

  /* sols */
  var solB = temps === 'neige' && !ville ? ['#e3eaee', '#f7fafb'] : ville ? [col('#a7adb3', .1), col('#c3c7cb')] : mont ? [col('#6f8f5f', .12), col('#7f9a5c')] : [col('#7fae5a', .16), col('#6a9d45')];
  if (!tun) {
    fond += r(0, HZ, W, HT - HZ, lg(solB));
    if (lieu === 'campagne' && temps !== 'neige') { var vp = CX + (k ? k * 26000 : 0); fond += p('M' + n(vp) + ',' + (HZ + 1) + 'L-420,330V280ZM' + n(vp) + ',' + (HZ + 1) + 'L-420,240V215Z', col('#cdb65a'), op(.75)) + p('M' + n(vp) + ',' + (HZ + 1) + 'L1060,300V256ZM' + n(vp) + ',' + (HZ + 1) + 'L1060,225V207Z', col('#9cc468'), op(.8)); }
  }
  var ZN = 3, ZF = k ? 130 : 260, asph = nuit ? ['#2b3340', '#1c222c'] : temps === 'pluie' ? ['#6d7780', '#3d444c'] : temps === 'neige' ? ['#8d979f', '#5e666e'] : tun ? ['#4c4a48', '#3a3d42'] : temps === 'brouillard' ? ['#8a9297', '#596067'] : ['#787f86', '#4a5058'], AS = lg(asph);
  if (tun) fond += voute();
  if (!ville && !tun) fond += p(bande(eL - .8, eR + .8, ZN, ZF), temps === 'neige' ? '#d3dbe0' : col('#a89f86', .05));
  if (ville) fond += p(bande(eL - .16, eR + .16, ZN, ZF), col('#dfe2e4'));
  fond += p(bande(eL, eR, ZN, ZF), AS);
  if (inter) {
    var xx = 70, rr = 2.6;
    if (ville) fond += p(poly([P(-xx, i0 - .16), P(xx, i0 - .16), P(xx, i1 + .16), P(-xx, i1 + .16)]), col('#dfe2e4'));
    else if (!tun) fond += p(poly([P(-xx, i0 - .6), P(xx, i0 - .6), P(xx, i1 + .6), P(-xx, i1 + .6)]), temps === 'neige' ? '#d3dbe0' : col('#a89f86', .05));
    var coin = function (X, z, dz, dx) { return 'M' + pt(X, z + dz) + 'Q' + pt(X, z) + ' ' + pt(X + dx, z) + 'L' + pt(X, z) + 'Z'; };
    var ca = nuit ? '#262d39' : mix(asph[0], asph[1], .45);
    fond += p(poly([P(-xx, i0), P(xx, i0), P(xx, i1), P(-xx, i1)]), ca) + [coin(eR, i0, -rr, rr), coin(eL, i0, -rr, -rr), coin(eR, i1, rr, rr), coin(eL, i1, rr, -rr)].map(function (d) { return p(d, ca); }).join('') + p(bande(eL, eR, i0 - 1, i1 + 1), ca);
  }
  if (sep) {
    var hb = ville ? .18 : 0, tp = ville ? col('#7fa865') : auto ? col('#b3b6b2') : tun ? '#8a867d' : col('#8fae6c'), seg = inter ? [[ZN, i0 - .3], [i1 + .3, ZF]] : [[ZN, ZF]];
    if (temps === 'neige') tp = '#eef3f5';
    seg.forEach(function (z) { fond += p(bande(tpD, tpG, z[0], z[1], hb, hb), tp) + (ville ? p(bande(tpG, tpG, z[0], z[1], 0, hb), col('#eceeef')) : ''); });
  }
  if (voieF) { /* voie ferrée en travers de la route */
    var q9 = function (x1, x2, z1, z2) { return poly([P(x1, z1), P(x2, z1), P(x2, z2), P(x1, z2)]); }, tvs = '';
    fond += p(q9(-60, 60, zV - .9, zV + 2.5), temps === 'neige' ? '#d9dfe3' : col('#8d8478'));
    for (var xt = -30; xt < 30; xt += .75) if (xt < eL - .6 || xt > eR + .3) tvs += q9(xt, xt + .3, zV - .5, zV + 2.1);
    fond += p(tvs, col('#5b4a3c')) + p(q9(eL - .4, eR + .4, zV - .8, zV + 2.4), mix(asph[0], '#8a8f94', .35)) + p(q9(-60, 60, zV, zV + .16) + q9(-60, 60, zV + 1.5, zV + 1.68), nuit ? '#6f7b88' : '#dfe6eb', 'stroke="#2f363d" stroke-width="1"');
  }
  /* reflets, neige, ornières */
  if (temps === 'pluie') { fond += r(0, HZ, W, 60, lg([[0, '#dfe8ee', .4], [1, '#dfe8ee', 0]]), 0, clip('ch', p(bande(eL, eR, ZN, ZF), '#000'))) + p(bande(-1.05, -.65, ZN, 60) + bande(.65, 1.05, ZN, 60), '#e6eef3', op(.16)); }
  if (temps === 'neige') fond += p(bande(eR - .55, eR + 1, ZN, ZF) + bande(eL - 1, eL + .55, ZN, ZF), '#f4f8fa', op(.92)) + p(bande(-.45, .45, ZN, 90) + (opp ? bande(xL - 2.2, xL - 1.3, ZN, 90) : ''), '#eef3f6', op(.42));

  /* marquages */
  var BL = nuit ? '#eef2f4' : '#ffffff', mq = '', trous = [];
  if (pass) trous.push([p0 - .9, p1 + .9]);
  if (inter) trous.push([i0 - 1.2, i1 + 1.2]);
  if (voieF) trous.push([zV - 1.1, zV + 2.7]);
  if (sol || s.feu) trous.push([zLigne - .1, zLigne + .7]);
  function trait(x, w, z0, z1) { /* découpe autour des passages et intersections */
    var l = [[z0, z1]]; trous.forEach(function (t) { var o = []; l.forEach(function (q) { if (q[1] <= t[0] || q[0] >= t[1]) o.push(q); else { if (q[0] < t[0]) o.push([q[0], t[0]]); if (q[1] > t[1]) o.push([t[1], q[1]]); } }); l = o; });
    l.forEach(function (q) { if (q[1] - q[0] > .12) mq += bande(x - w / 2, x + w / 2, q[0], q[1]); });
  }
  function tirets(x, w, plein, vide, fin, dep) { for (var z = dep || 3.9; z < fin; z += plein + vide) trait(x, w * (1 + z / 90), z, z + plein); }
  /* T1 : 3 m / 10 m et dissuasion 3 m / 1,33 m, au rapport exact (échelle 0,6 pour rester lisibles) */
  function T1(x) { tirets(x, .15, 1.8, 6, 110, tab ? 7.2 : 4.6); }
  function axe(x, ty) {
    if (ty === 'continue') trait(x, .17, ZN, ZF);
    else if (ty === 'discontinue') T1(x);
    else if (ty === 'dissuasion') tirets(x, .15, 1.8, .8, 62, 4);
    else if (ty === 'mixte-moi') { trait(x - .16, .15, ZN, ZF); T1(x + .16); }
    else if (ty === 'mixte-eux') { trait(x + .16, .15, ZN, ZF); T1(x - .16); }
  }
  var AX = un(s.axe, ['discontinue', 'continue', 'mixte-moi', 'mixte-eux', 'dissuasion', 'aucune'], voies === 'trois' ? 'continue' : 'discontinue');
  if (voies !== 'etroite') {
    if (opp) axe(xL, AX);
    for (var v = 1; v < nb; v++) {
      if (opp) T1(xR - 3.5 * v);
      else { var bx2 = xR - 3.5 * v; axe(bx2, AX); }
    }
    if (sep) for (v = 1; v < (voies === 'triple' ? 3 : 2); v++) T1(tpD - (auto ? .7 : .4) - 3.5 * v);
    if (insert) tirets(xR, .26, 1.8, 2, 90, 4);
    if (auto) { tirets(xE, .3, 23, 7.8, 200, 3.2); trait(xL, .2, ZN, ZF); trait(tpD - .6, .2, ZN, ZF); tirets(eL + 2.8, .3, 23, 7.8, 200, 6); }
    else if (!ville) { tirets(xE, .2, 1.8, 2.1, 100, 4.2); if (sep) trait(xL, .18, ZN, ZF); else tirets(xO, .2, 1.8, 2.1, 100, 4.2); }
    if (auto && !sep) trait(xO, .18, ZN, ZF);
  }
  if (parkD) { trait(xE, .09, ZN, 60); for (v = 8.3; v < 45; v += 5.8) trait2(xE, xE + 2.2, v); }
  if (parkG) { var xg = sep ? xL : xO; trait(xg, .09, ZN, 60); for (v = 8.3; v < 45; v += 5.8) trait2(xg - 2.2, xg, v); }
  function trait2(x1, x2, z) { if (!trous.some(function (t) { return z > t[0] && z < t[1]; })) mq += poly([P(x1, z), P(x2, z), P(x2, z + .12), P(x1, z + .12)]); }
  /* ligne transversale : toutes les voies de mon sens */
  if (sol === 'stop') mq += poly([P(xL + .15, zLigne), P(xE - .1, zLigne), P(xE - .1, zLigne + .62), P(xL + .15, zLigne + .62)]);
  else if (sol === 'cedez') for (v = xL + .2; v < xE - .3; v += .78) mq += poly([P(v, zLigne), P(v + .5, zLigne), P(v + .5, zLigne + .62), P(v, zLigne + .62)]);
  else if (s.feu) for (v = xL + .15; v < xE - .2; v += .55) mq += poly([P(v, zLigne), P(v + .3, zLigne), P(v + .3, zLigne + .24), P(v, zLigne + .24)]);
  if (pass) for (v = eL + .35; v < eR - .4; v += 1.05) if (!sep || v > tpG || v + .5 < tpD) mq += poly([P(v, p0), P(v + .55, p0), P(v + .55, p1), P(v, p1)]);
  if (inter) { var zm = (i0 + i1) / 2; for (v = -42; v < 42; v += 4.4) if (v + 1.6 < eL - 1 || v > eR + 1) mq += poly([P(v, zm - .09), P(v + 1.6, zm - .09), P(v + 1.6, zm + .09), P(v, zm + .09)]); }
  fond += p(mq, BL, nuit ? op(.86) : temps === 'neige' ? 'stroke="#59626a" stroke-width=".6"' : '');

  /* glissières */
  function rail(X, dir) {
    var z1 = k ? 60 : 150, zz = inter ? [[ZN, i0 - 1.5], [i1 + 2.2, z1]] : [[ZN, z1]], o = '';
    zz.forEach(function (q) { var po = ''; for (var z = Math.ceil(q[0] / 4) * 4; z < Math.min(q[1], 60); z += 4) { var e = P(X, z), t = P(X, z, .72); po += 'M' + n(e[0]) + ',' + n(e[1]) + 'L' + n(t[0]) + ',' + n(t[1]); }
      o += ln(po, col('#7d868e'), 3) + p(bande(X, X, q[0], q[1], .42, .8), col('#c4ccd2')) + p(bande(X, X, q[0], q[1], .55, .65), col('#8f999f')) + p(bande(X, X, q[0], q[1], .75, .8), col('#eef2f4')); });
    dec.push({ z: 3.2, s: o });
  }
  if (!tun) {
    if (auto) { rail(eR + .9); if (sep) { rail(tpG - .5); rail(tpD + .5); } rail(eL - .9); }
    else if (mont) rail(eL - .8);
    else if (sep && !ville) { rail((tpG + tpD) / 2); }
  }
  /* décor posé */
  function objet(X, z, sc, i) { var q = P(X, z); dec.push({ z: z, s: use(i, q[0], q[1], q[2] / 100 * sc) }); }
  function libre(z) { return !inter || z < i0 - 2 || z > i1 + 2; }
  var FE = col('#3f7f3c'), FC = col('#6cae4f'), TR = col('#6d4c33');
  function feuillu() { return sym('ar', function () { return el(30, 0, 150, 16, '#05080c', op(.22)) + r(-13, -160, 26, 162, TR) + c(0, -300, 128, FE) + c(-86, -225, 92, FE) + c(90, -228, 94, FE) + c(-34, -325, 86, FC) + c(-96, -250, 56, FC) + c(56, -262, 46, FC, op(.7)) + (temps === 'neige' ? p('M-118,-350Q0,-470 118,-350Q60,-392 0,-386T-118,-350Z', '#f7fafb') : ''); }); }
  function sapin() { return sym('sa', function () { var A = col('#2c5f46'), B = col('#3f7d58'); return el(20, 0, 110, 12, '#05080c', op(.22)) + r(-10, -50, 20, 52, TR) + p('M0,-460L62,-330H34L88,-210H46L112,-46H-112L-46,-210H-88L-34,-330H-62Z', A) + p('M0,-460L-62,-330H-34L-88,-210H-46L-112,-46H-20L0,-300Z', B) + (temps === 'neige' ? p('M0,-460L40,-376L8,-392L-40,-376ZM-34,-330L-80,-228L-30,-250L20,-234L64,-262L34,-330Z', '#f7fafb', op(.9)) : ''); }); }
  function buisson() { return sym('bu', function () { return c(-50, -38, 46, FE) + c(40, -46, 54, FE) + c(0, -66, 50, FC) + (temps === 'neige' ? p('M-60,-76Q0,-140 70,-84Q0,-104-60,-76Z', '#f7fafb') : ''); }); }
  function lampadaire() { return sym('la', function () { return ln('M0,0V-620Q0,-660-40,-664H-90', col('#59636d'), 12) + r(-130, -672, 62, 14, nuit ? '#fff4c8' : col('#cfd6db'), 6) + (nuit ? lueur(-98, -660, 150, '#ffdf94') : ''); }); }
  if (lieu === 'campagne' || auto) {
    var T = feuillu(), B2 = buisson();
    [15, 22, 31, 43, 60, 84].forEach(function (z) { [-1, 1].forEach(function (sg) { if (rnd() < .82) { var dz = z * (.9 + rnd() * .3), X = (sg > 0 ? eR : eL) + sg * ((auto ? 6 : 4.2) + rnd() * 7); if (libre(dz) || Math.abs(X) > 30) objet(X, dz, .8 + rnd() * .5, T); } }); });
    [12, 19, 27, 38].forEach(function (z) { [-1, 1].forEach(function (sg) { if (rnd() < .6 && libre(z)) objet((sg > 0 ? eR : eL) + sg * (auto ? 4 : 2.6 + rnd() * 2), z, .8 + rnd() * .5, B2); }); });
    if (lieu === 'campagne' && rnd() < .7) { var fx = (rnd() < .5 ? -1 : 1) * (22 + rnd() * 8), f = P(fx, 62); dec.push({ z: 62, s: g('translate(' + n(f[0]) + ' ' + n(f[1]) + ') scale(' + (f[2] / 100).toFixed(3) + ')', p('M-420,0V-300H420V0Z', col('#ead9bd', .08)) + p('M-460,-290L-340,-520H340L460,-290Z', col('#b5573c', .08)) + r(-300, -210, 90, 110, col('#5b7f9c')) + r(-60, -220, 120, 220, col('#7a5233')) + r(190, -210, 90, 110, nuit ? '#ffd877' : col('#5b7f9c'))) }); }
  }
  if (mont) {
    /* paroi rocheuse à droite, vide et sapins à gauche */
    var zr = 8, X0 = eR + 4.8, h1 = 5.5, ro = '', rc = '', rs = '';
    while (zr < 80) {
      var zq = zr * 1.17, h2 = cl(h1 + (rnd() - .45) * 2.6, 3.6, 9);
      if (libre(zr) && libre(zq)) { ro += 'M' + pt(X0, zr) + 'L' + pt(X0 + 1.3, zr, h1) + 'L' + pt(X0 + 1.3, zq, h2) + 'L' + pt(X0, zq) + 'Z'; rc += 'M' + pt(X0, zr) + 'L' + pt(X0 + .5, zr, h1 * .5) + 'L' + pt(X0 + 1.1, zq, h2 * .86) + 'L' + pt(X0 + .3, (zr + zq) / 2, h1 * .3) + 'Z'; rs += 'M' + pt(X0 + 1.3, zr, h1) + 'L' + pt(X0 + 1.3, zq, h2) + 'L' + pt(X0 + 1, zq, h2 * .84) + 'L' + pt(X0 + 1.1, zr, h1 * .9) + 'Z'; }
      zr = zq; h1 = h2;
    }
    dec.push({ z: 70, s: p(ro, col('#8f8a82', .06)) + p(rc, col('#aaa59b', .04)) + p(rs, temps === 'neige' ? '#f7fafb' : col('#7d9a5c')) });
    var Sp = sapin(); [13, 18, 26, 36, 50, 70].forEach(function (z) { if (libre(z)) objet(eL - 3.4 - rnd() * 5, z * (.95 + rnd() * .2), .9 + rnd() * .6, Sp); if (z > 20 && libre(z)) objet(eR + 7 + rnd() * 5, z, 1 + rnd() * .6, Sp); });
  }
  if (ville) {
    immeubles(1); immeubles(-1);
    var La = lampadaire(), Tv = feuillu();
    [21, 34, 55].forEach(function (z) { if (libre(z)) { var q = P(eR + 2.8, z); dec.push({ z: z - .5, s: use(La, q[0], q[1], q[2] / 100) }); q = P(eL - 2.8, z + 5); if (libre(z + 5)) dec.push({ z: z + 4.5, s: use(La, q[0], q[1], q[2] / 100, -1) }); } });
    [20, 35, 56].forEach(function (z) { if (libre(z)) objet(eR + 1.6, z, .75, Tv); if (libre(z - 2)) objet(eL - 1.6, z - 2, .75, Tv); if (sep && libre(z + 3)) objet((tpG + tpD) / 2, z + 3, .5, buisson()); });
  }
  function vu(l) { return l.some(function (q) { return q[0] > 0 && q[0] < W && q[1] > 0; }); }
  function immeubles(sg) {
    var X = (sg > 0 ? eR : eL) + sg * 3.3, z = 6, PAL = ['#e7d8bd', '#d9c3a0', '#cfd5da', '#e9e2d3', '#c98f72', '#dcc9b6'], ST = ['#b3402f', '#2f6b57', '#274e86', '#c28a1f'], ip = Math.floor(rnd() * 6);
    while (z < 95) {
      var L = 7 + rnd() * 5, fin = z + L;
      if (inter && z < i1 + 2 && fin > i0 - 2) { if (z < i0 - 5) fin = i0 - 2; else { z = i1 + 2.2; fin = z + L; } }
      var ha = (3 + Math.floor(rnd() * 3)) * 3 + 1, C0 = PAL[ip++ % 6], dz = cl((z - 20) / 160, 0, .4), Ca = col(sg > 0 ? C0 : mix(C0, '#2b3a4a', .2), dz), Cb = col(sg > 0 ? mix(C0, '#2b3a4a', .26) : C0, dz), o = '', fw = '', fl = '', x2 = X + sg * 11;
      o += p(poly([P(X, z), P(x2, z), P(x2, z, ha), P(X, z, ha)]), Cb) + p(poly([P(X, z), P(X, fin), P(X, fin, ha), P(X, z, ha)]), Ca) + p(poly([P(X, z, ha), P(X, fin, ha), P(X, fin, ha + 1.3), P(X, z, ha + 1.3)]), col('#5c6873', dz)) + p(poly([P(X, z, ha), P(x2, z, ha), P(x2, z, ha + 1.3), P(X, z, ha + 1.3)]), col('#4c5762', dz));
      if (z < 60) {
        for (var wz = z + .9; wz < fin - 1.3; wz += 2.5) for (var wy = 3.9; wy < ha - 1; wy += 3) { if (!vu([P(X, wz, wy), P(X, wz + 1.2, wy), P(X, wz + 1.2, wy + 1.7)])) continue; var w4 = (wz < 28 ? polyE : poly)([P(X, wz, wy), P(X, wz + 1.2, wy), P(X, wz + 1.2, wy + 1.7), P(X, wz, wy + 1.7)]); if (nuit && rnd() < .4) fl += w4; else fw += w4; }
        if (z > i1 && inter) for (wz = 1; wz < 10; wz += 2.7) for (wy = 3.9; wy < ha - 1; wy += 3) if (vu([P(X + sg * wz, z, wy), P(X + sg * (wz + 1.2), z, wy)])) fw += polyE([P(X + sg * wz, z, wy), P(X + sg * (wz + 1.2), z, wy), P(X + sg * (wz + 1.2), z, wy + 1.7), P(X + sg * wz, z, wy + 1.7)]);
        if (inter && z > i1) { var dv = '', st2 = col(ST[ip % 4], dz); for (wz = .8; wz < 10; wz += 3.1) dv += poly([P(X + sg * wz, z, .4), P(X + sg * (wz + 2.4), z, .4), P(X + sg * (wz + 2.4), z, 2.4), P(X + sg * wz, z, 2.4)]); o += p(dv, nuit ? '#8f7a43' : col('#48617a', dz)) + p(poly([P(X + sg * .4, z, 2.6), P(X + sg * 10.6, z, 2.6), P(X + sg * 10.6, z, 3.1), P(X + sg * .4, z, 3.1)]), st2); }
        o += p(poly([P(X, z + .5, .5), P(X, fin - .5, .5), P(X, fin - .5, 2.5), P(X, z + .5, 2.5)]), nuit ? '#8f7a43' : col('#48617a', dz)) + p(poly([P(X, z + .3, 2.5), P(X, fin - .3, 2.5), P(X - sg * .7, fin - .3, 2.3), P(X - sg * .7, z + .3, 2.3)]) + poly([P(X, z + .3, 2.5), P(X, fin - .3, 2.5), P(X, fin - .3, 3.1), P(X, z + .3, 3.1)]), col(ST[Math.floor(rnd() * 4)], dz)) + p(fw, col('#5c7892', dz)) + (fl ? p(fl, '#ffd877') : '');
      }
      dec.push({ z: z + 1000, s: o }); z = fin;
    }
  }
  function voute() {
    var a0 = eL - 3.4, b0 = eR + 3.4, o = '', L = [3.2, 5, 7.6, 11.5, 17, 26, 40, 62, 100], mid = (a0 + b0) / 2, hw = (b0 - a0) / 2;
    function arc(z) { var d = []; for (var i = 0; i <= 24; i++) { var t = Math.PI * i / 24; d.push(P(mid - hw * Math.cos(t), z, i === 0 || i === 24 ? 0 : 2.9 + 3.6 * Math.sin(t))); } return poly(d); }
    o += r(0, 0, W, HT, '#8a7f6c');
    L.forEach(function (z, i) { o += p(arc(z), i % 2 ? mix('#857a68', '#2f2d2b', i / 10) : mix('#776d5d', '#2a2928', i / 10)); });
    o += p(arc(120), nuit ? '#0e1d38' : '#dff0fa');
    [a0, b0].forEach(function (X) { o += p(bande(X, X, ZN, 100, .1, 1.7), '#c9c4b6', op(.42)) + p(bande(X, X, ZN, 100, 1.7, 1.85), '#e2b13a', op(.8)); });
    o += p(poly([P(a0, ZN), P(b0, ZN), P(b0, 120), P(a0, 120)]), '#6b6862') + p(bande(eL - .15, eR + .15, ZN, 120), '#b9b6ae');
    var lu = ''; for (var z = 5; z < 95; z *= 1.32) [-.42, .42].forEach(function (t) { var X = mid + hw * t; lu += poly([P(X - .35, z, 6), P(X + .35, z, 6), P(X + .35, z * 1.14, 6), P(X - .35, z * 1.14, 6)]); });
    return o + p(lu, '#ffe7a6', 'stroke="#ffd777" stroke-opacity=".35" stroke-width="7" stroke-linejoin="round"');
  }
  /* phares : lumière portée sur la chaussée */
  if (nuit || tun) { var xl2 = CX + F * k * 16; fond += g('', el(xl2, HZ + 74, 270, 74, rg([[0, '#fff0bd', nuit ? .5 : .16], [.45, '#fff0bd', nuit ? .28 : .08], [1, '#fff0bd', 0]]))); }

  /* ── panneaux et feu : rangés depuis le bord de l'image ── */
  var hautMin = port.length ? (retro ? 152 : 108) : 6;
  function zPour(px, X) { var b = 9, bd = 1e9; for (var z = 8.6; z < 90; z *= 1.03) { var d = Math.abs(P(X, z)[0] - px); if (d < bd) { bd = d; b = z; } else if (d > bd + 3) break; } return b; }
  function dansTrou(z) { return (voieF && z > zV - 1.2 && z < zV + 2.8) || (inter && z > i0 - .8 && z < i1 + .9) || (pass && z > p0 - .2 && z < p1 + .2); }
  function avantTrou(z) { while (dansTrou(z) && z > 6.2) z -= .3; return z; }
  function apresTrou(z) { while (dansTrou(z) && z < 80) z += .4; return z; }
  function rangee(refs, sg) {
    var tailles = [[150, 102], [104, 72], [76, 52]], bx = sg > 0 ? W - 8 : 8, X0 = sg > 0 ? eR + bord + .6 : (sep ? tpG - .55 : eL - bord - .6), rang = 0, l = [];
    refs.forEach(function (f, i) { l.push({ ref: f, t: tailles[i] }); });
    if (l.length === 1) l[0].t = [190, 104];
    if (sg > 0 && s.feu) l.splice(Math.min(1, l.length), 0, { feu: s.feu });
    if (l.length === 1 && l[0].feu) bx = W - 122;
    l.forEach(function (it) {
      var pile = Array.isArray(it.ref) && it.ref.length > 1, mt = it.feu ? null : mat(it.ref, it.t[0], it.t[1] * (pile ? 1.42 : 1)), w = it.feu ? 46 : mt.w, h = it.feu ? (it.feu === 'rouge-clignotant' ? 60 : 122) : mt.h;
      var px = bx - sg * w / 2, z = zPour(px, X0), z2;
      if (dansTrou(z)) { z2 = avantTrou(z); if (dansTrou(z2) || sg * ((px - CX - F * k * z2) * z2 / F - X0) < -.5) z2 = apresTrou(z); z = z2; }
      if (rang === 0 || it.feu) { z2 = avantTrou(inter ? Math.min(z, i0 - 1) : z); if (sg * ((px - CX - F * k * z2) * z2 / F - X0) > -.6) z = z2; }
      var q = P(0, z), py = HZ + q[2] * CH, bas = HZ - 16 + (pile ? 24 : 0), top = Math.max(retro && px - w / 2 < 454 && px + w / 2 > 186 ? Math.max(hautMin, 90) : hautMin, bas - h); if (top + h > py - 6) py = top + h + 6;
      var ep = Math.max(3, Math.min(6, q[2] * .11)), pot = el(px + 4, py, ep * 2.4, ep * .7, '#05080c', op(.3)) + r(px - ep / 2, top + h * .5, ep, py - top - h * .5, lg([col('#c3cad0'), col('#8b949c')], 'h'));
      faces.push({ x0: px - w / 2, x1: px + w / 2, y0: top, y1: top + h, z: z });
      act.push({ z: z, fs: [faces.length - 1], s: pot, face: it.feu ? feuTricolore(px, top, it.feu) : mt.d(px, top) });
      bx = px - sg * (w / 2 + 12); rang++;
    });
  }
  function feuTricolore(x, y, f) {
    var L = f === 'rouge-clignotant' ? [['#ff2a1d', 1]] : [['#ff2a1d', f === 'rouge'], ['#ffa200', f === 'orange' || f === 'orange-clignotant'], ['#17d267', f === 'vert']], o = '', h = L.length * 38 + 8, cg = /clignotant/.test(f);
    o += r(x - 23, y, 46, h, '#12161b', 11, 'stroke="#e9edf0" stroke-width="2"');
    L.forEach(function (q, i) {
      var cy = y + 23 + i * 38, hal = '';
      o += c(x, cy, 16.5, '#05070a') + c(x, cy, 14.5, mix(q[0], '#0b0e12', .8));
      if (q[1]) { hal = c(x, cy, 34, rg([[0, q[0], .75], [.45, q[0], .4], [1, q[0], 0]])) + c(x, cy, 15, q[0]) + c(x - 4, cy - 4, 7, '#ffffff', op(.4)); if (cg) { var d = ''; for (var t = 0; t < 8; t++) { var an = t * Math.PI / 4 + .39; d += 'M' + n(x + Math.cos(an) * 25) + ',' + n(cy + Math.sin(an) * 25) + 'L' + n(x + Math.cos(an) * 34) + ',' + n(cy + Math.sin(an) * 34); } hal = clign(hal + ln(d, q[0], 4)); } o += hal; }
      o += ln('M' + n(x - 17) + ',' + n(cy - 6) + 'Q' + n(x) + ',' + n(cy - 27) + ' ' + n(x + 17) + ',' + n(cy - 6), '#2b323a', 4);
    });
    return o;
  }
  rangee(li(s.panneaux, 3), 1); rangee(li(s.panneauxG, 3), -1);
  if (port.length) {
    var zg = 20, np = port.length, hp = retro ? 62 : 86, yp = retro ? 86 : 12, eg = F / zg, cen, pl = '';
    cen = port.map(function (f, i) { return np === nb ? xL + LV * (i + .5) : xL + (xR - xL) * (i + .5) / np; }).map(function (x) { return P(x, zg)[0]; });
    var mws = np === 1 ? 230 : np === 2 ? 180 : 146, mts = port.map(function (f) { return mat(f, mws, hp); });
    for (i = 1; i < np; i++) cen[i] = Math.max(cen[i], cen[i - 1] + mts[i - 1].w / 2 + mts[i].w / 2 + 6);
    var dep = Math.max(0, cen[np - 1] + mts[np - 1].w / 2 - (W - 6)); cen = cen.map(function (x) { return x - dep; });
    dep = Math.max(0, 6 - cen[0] + mts[0].w / 2); cen = cen.map(function (x) { return x + dep; });
    var gx = P(xL - (sep ? 1.2 : opp ? 4.4 : 1), zg), dx = P(eR + .9, zg), yb = yp + hp * .5, g0 = Math.max(4, Math.min(gx[0], cen[0] - mts[0].w / 2 + 4)), g1 = Math.min(W - 4, Math.max(dx[0], cen[np - 1] + mts[np - 1].w / 2 - 4));
    pl += [g0, g1].map(function (x) { return r(x - 4, yb - 10, 8, dx[1] - yb + 10, lg([col('#b7bfc6'), col('#7f8991')], 'h')); }).join('') + r(g0, yb - 10, g1 - g0, 20, col('#99a3ab')) + ln((function () { var d = ''; for (var x = g0; x < g1 - 18; x += 20) d += 'M' + n(x) + ',' + n(yb + 9) + 'l10,-18l10,18'; return d; })(), col('#6c767f'), 2.5) + r(g0, yb - 12, g1 - g0, 4, col('#cdd4d9'));
    var pf = '', fi0 = faces.length;
    mts.forEach(function (o, i) { var t = yp + (hp - o.h) / 2; faces.push({ x0: cen[i] - o.w / 2, x1: cen[i] + o.w / 2, y0: t, y1: t + o.h, z: zg }); pf += o.d(cen[i], t); });
    act.push({ z: 60, zf: zg, fs: mts.map(function (o, i) { return fi0 + i; }), s: pl, face: pf });
  }

  /* un panneau que quelque chose masquerait est redessiné par-dessus */
  function devantTout(l) { act.forEach(function (q) { if (q.fs && q.fs.some(function (i) { return l.indexOf(i) >= 0; })) q.d = 1; }); }
  function masques(x, z, larg, haut) { var q = P(x, z), w = q[2] * larg / 2, y = q[1] - q[2] * haut, l = []; faces.forEach(function (f, i) { if (f.z > z && f.x1 > q[0] - w && f.x0 < q[0] + w && f.y1 > y + 2 && f.y0 < q[1]) l.push(i); }); return l; }
  /* ── véhicules ── */
  var vus = {}, zAv = sol && pass ? p1 + 1.4 : sol ? zLigne + 3 : pass && !loinP ? p1 + 1.4 : 9.4;
  function largeur(v, vue) { var D = DIM[un(v.t, TYPES, 'voiture')]; return (vue === 'pr' ? D[2] : D[0]) / 100; }
  var pris = V.map(function (v) { return v.couleur; });
  function libreCoul() { var l = ['gris', 'bleu', 'blanc', 'rouge', 'vert', 'noir'].filter(function (x) { return pris.indexOf(x) < 0; }), x = l[0] || 'gris'; pris.push(x); return x; }
  V.forEach(function (v) {
    var t = un(v.t, TYPES, 'voiture'), ou = v.ou, vue = 'ar', x = 0, z = 9.4, rg2 = vus[ou] = (vus[ou] || 0) + 1, fl = false, larg = DIM[t][0] / 100, dr = deuxRoues(t), bouge = true;
    var haut = DIM[t][1] / 100;
    if (ou === 'devant') { z = zAv; if (haut > 2.8 && !loinP) z = Math.max(z, 11); if (dr) x = leger(t) ? .75 : .1; }
    else if (ou === 'devant-loin') { z = Math.max(24, a('devant') ? zAv + 12 : 0); if (leger(t)) x = .8; }
    else if (ou === 'gauche') { x = -3.5; z = Math.max(9.6, zAv); }
    else if (ou === 'droite') { x = m > 0 || insert ? 3.5 : leger(t) ? 1.15 : 1; z = m > 0 || insert ? Math.max(10, zAv) : Math.max(8.6, zAv - .8); if (!dr && voies === 'etroite') x = xR + 1.2; }
    else if (ou === 'face' || ou === 'face-loin') {
      vue = 'av'; z = ou === 'face' ? Math.max(14, pass ? p1 + 2.5 : 0) : 32;
      if (ou === 'face' && inter) z = Math.max(z, i1 + 1);
      x = sep ? tpD - (auto ? .7 : .4) - 1.75 : opp ? xL - 1.75 : voies === 'etroite' ? xL + larg / 2 + .15 : m === 0 ? xL + (dr ? .7 : 1.75) : (dr ? xL + .55 : xR - 1.75);
      if (opp && leger(t)) x = xO + .8;
    } else if (ou === 'gare-droite') { x = auto ? xE + 1.6 : xE + 1.18; z = loinP ? 8.8 : pass || sol ? Math.max(12.5, p1 + 2) : 11.5; if (inter && !loinP) z = i1 + 3; }
    else if (ou === 'gare-gauche') { x = (sep ? xL : xO) - 1.18; if (opp) vue = 'av'; z = loinP ? 10.5 : pass || sol ? Math.max(14, p1 + 2) : 13.5; if (inter && !loinP) z = i1 + 3; }
    else if (ou === 'croise-droite' || ou === 'croise-gauche') { vue = 'pr'; bouge = false; fl = ou === 'croise-gauche'; z = fl ? i0 + 2.1 : i0 + 5.9; var L2 = DIM[t][2] / 200; x = fl ? -(1.9 + L2 + (dr ? 1.3 : 0)) : 1.6 + L2 + (dr ? 1.8 : 0); if (fl) x = Math.max(x, -(300 * z / F) + L2 * .35); }
    if (vue !== 'pr') z = Math.max(z, F * (Math.abs(x) + larg * .35) / 302);
    if (rg2 > 1) { if (vue === 'pr') x += (fl ? -1 : 1) * (rg2 - 1) * (DIM[t][2] / 100 + 1.4); else z = z * (1 + .55 * (rg2 - 1)) + 2; }
    /* un véhicule haut ne masque ni panneau ni feu : on l'éloigne, sinon le panneau passe devant */
    function heurte(z) { return masques(x, z, larg, haut); }
    var h0 = heurte(z), zt = z;
    if (bouge && h0.length) { while (heurte(zt).length && zt < z * 2.1) zt *= 1.05; if (!heurte(zt).length) { z = zt; h0 = []; } }
    devantTout(h0);
    var q = P(x, z);
    act.push({ z: z, s: vehicule(vue, t, q[0], q[1], q[2], { feux: v.feux, couleur: v.couleur || (t === 'voiture' || t === 'caravane' ? libreCoul() : ''), on: on && !(/^gare/.test(ou) && !v.feux), fl: fl, dk: nuit ? (vue === 'ar' && z < 16 ? .25 : .5) : dk }) });
  });

  /* ── personnes, animaux, obstacles ── */
  var pq = teinte('voiture', 'gris', dk * .7); pq.dk = dk * .7;
  function poser(X, z, e, s, fl, lw, lh) { devantTout(masques(X, z, lw || .8, lh || 2)); var q = P(X, z), u = q[2] / 100 * e; act.push({ z: z, s: g('translate(' + n(q[0]) + ' ' + n(q[1]) + ') scale(' + (fl ? '-' : '') + u.toFixed(3) + ' ' + u.toFixed(3) + ')', s) }); }
  var nt = 0, nd = 0, ng = 0, ntr = 0, PX = [.75, -1.5, 2.1], cache = 0;
  V.forEach(function (v) { if (v.ou === 'devant') cache = Math.max(cache, largeur(v) / 2 / zAv); });
  PI.forEach(function (q, i) {
    var qui = un(q.qui, ['adulte', 'enfant', 'aveugle', 'poussette'], 'adulte');
    if (q.ou === 'traverse') { var X = PX[nt], zt = pass ? zP + (nt % 2 ? .7 : -.3) : 10.5; if (!pass && inter) zt = Math.min(zt, i0 - .8);
      if (cache && (!pass || zP > zAv)) { if (!pass) zt = zAv + 5; X = -(cache * zt + .5); if (nt === 1) X = Math.min(-X, eR + .3); else if (nt) X -= 1.1; } poser(X, zt, 1.06, pieton(qui, 'marche', i, pq), nt % 2 === 1); nt++; }
    else if (q.ou === 'attend-gauche') { var xg2 = (sep ? tpG - .7 : eL - .6), zg2 = pass ? zP : Math.max(11.5, F * Math.abs(xg2 - ng * .9) / 292); poser(xg2 - ng * .8, zg2 + ng * .4, 1.06, pieton(qui, 'attend', i, pq)); ng++; }
    else if (q.ou === 'trottoir') { var zz = 13 + ntr * 5, Xt = eR + (ville ? 1.7 : 1.1); poser(Xt, libre(zz) ? zz : i1 + 3 + ntr * 3, 1.06, pieton(qui, 'dos', i, pq)); ntr++; }
    else { var xd = (parkD && loinP ? xE + .55 : eR + .6) + nd * .85; poser(xd, (pass ? zP : inter ? Math.min(10.5, i0 - .6) : 10.5) + nd * .4, 1.06, pieton(qui, 'attend', i, pq)); nd++; }
  });
  if (s.agent) poser(a('devant') ? -1.85 : pass ? -1.3 : -.5, cl(inter ? (i0 + i1) / 2 - 1.8 : 9.2, 8.6, 11.5), 1.16, agent(un(s.agent, ['face', 'profil', 'bras-leve'], 'face'), pq), false, 1.8, 2.6);
  if (s.animal) poser(a('devant') ? -1.9 : a('devant-loin') ? -1.2 : .5, 12.4, 1.12, animal(un(s.animal, ['cerf', 'vache'], 'cerf'), pq), false, 3, 2.7);
  if (s.obstacle === 'ballon') { var zb = a('devant') ? 8 : 9.6; poser(a('devant') ? 1.5 : .75, zb, 1, el(4, 0, 34, 7, '#05080c', op(.35)) + c(0, -29, 29, rg([[0, '#ff7a6b'], [.7, '#d7191f'], [1, '#9b1015']])) + p('M-28,-34Q0,-46 28,-34L28,-22Q0,-34-28,-22Z', '#fff') + el(-9, -42, 7, 5, '#fff', op(.6))); }
  if (s.obstacle === 'arbre') poser(.3, a('devant') ? 15 : 13, 1, arbreCouche(pq), false, 6.4, 1.6);
  if (s.obstacle === 'vehicule-panne') { var xp = auto ? xE + 1.6 : xR + (a('devant') ? .7 : -.1), zq2 = Math.max(18, inter ? i1 + 2 : 0), qp = P(xp, zq2); act.push({ z: zq2, s: vehicule('ar', 'voiture', qp[0], qp[1], qp[2], { feux: 'detresse', couleur: 'gris', on: on, dk: dk }) }); if (!auto) poser(xR - .75, a('devant') || a('droite') ? 7.6 : 9.2, 1.25, triangle()); }
  if (s.travaux) {
    var Co = sym('co', cone), Ba = sym('ba', balise), X1 = xE - .15;
    [8.2, 11, 14.4, 18.6, 24, 31, 40].forEach(function (z, i) { if (libre(z) && !(pass && z > p0 - .5 && z < p1 + .5)) { var q = P(X1 + (i ? -.25 : .2), z); act.push({ z: z, s: use(i % 3 === 2 ? Ba : Co, q[0], q[1], q[2] / 100 * 1.1) }); } });
    var zk = inter ? i1 + 3 : 17, qk = P(eR + 1.4, zk); devantTout(masques(eR + 1.4, zk, 2.6, 1.2)); act.push({ z: zk, s: use(sym('bg', barrage), qk[0], qk[1], qk[2] / 100) });
    var qt = P(eR + 3.4, zk + 9); if (!tun) act.push({ z: zk + 9, s: g('translate(' + n(qt[0]) + ' ' + n(qt[1]) + ') scale(' + (qt[2] / 100).toFixed(3) + ')', p('M-190,0Q-100,-150 0,-160T200,0Z', col('#b98d55')) + p('M-190,0Q-100,-150 0,-160Q-30,-70-20,0Z', col('#d4ab70'))) });
  }

  /* ── composition : décor puis acteurs, du plus loin au plus près ── */
  function tri(l) { return l.sort(function (x, y) { return y.z - x.z; }); }
  function voile(z, o) { var y = P(0, z)[1]; return r(0, 0, W, y + 40, lg([[0, BR, o], [cl(y / (y + 40), 0, 1), BR, o], [1, BR, 0]])); }
  var out = fond, bru = temps === 'brouillard';
  if (bru) { var paliers = [[34, .62], [19, .42], [12, .24]], ip2 = 0; out += voile(60, .7); tri(dec).forEach(function (d) { while (ip2 < 3 && d.z % 1000 < paliers[ip2][0]) { out += voile(paliers[ip2][0], paliers[ip2][1]); ip2++; } out += d.s; }); while (ip2 < 3) { out += voile(paliers[ip2][0], paliers[ip2][1]); ip2++; } }
  else out += tri(dec).map(function (d) { return d.s; }).join('');
  function brume(d, x) { return bru ? g('', x, op(cl(d.fs ? 1.12 - (d.zf || d.z) / 90 : 1.12 - d.z / 44, .4, 1).toFixed(2))) : x; }
  tri(act).forEach(function (d) { out += brume(d, d.s + (d.face && !d.d ? d.face : '')); });
  act.forEach(function (d) { if (d.d) out += brume(d, d.face); });

  /* intempéries sur le pare-brise */
  var i2, dd = '';
  if (temps === 'pluie') { for (i2 = 0; i2 < 70; i2++) dd += 'M' + n(rnd() * W) + ',' + n(rnd() * 360) + 'l-4,' + n(12 + rnd() * 10); out += ln(dd, '#eaf2f7', 1.3, op(.42)); dd = ''; for (i2 = 0; i2 < 16; i2++) { var gx2 = rnd() * W, gy = 60 + rnd() * 290; dd += el(gx2, gy, 2.6 + rnd() * 2, 3.6 + rnd() * 2.6, '#dfeaf1', op(.5)) + el(gx2 - 1, gy - 1.5, 1, 1.3, '#fff', op(.9)); } out += dd; }
  if (temps === 'neige') { var f1 = '', f2 = ''; for (i2 = 0; i2 < 80; i2++) f1 += 'M' + n(rnd() * W) + ',' + n(rnd() * 370) + 'h.1'; for (i2 = 0; i2 < 34; i2++) f2 += 'M' + n(rnd() * W) + ',' + n(rnd() * 370) + 'h.1'; out += ln(f1, '#fff', 3.4, op(.85)) + ln(f2, '#fff', 6, op(.8)); }
  /* habillage */
  out += tab ? combine(tab) : p('M0,400V372Q160,358 320,357T640,372V400Z', '#11161c') + p('M0,372Q160,358 320,357T640,372V376Q480,362 320,361T0,376Z', '#3a444e') + p('M176,400Q200,376 320,374T464,400H440Q420,388 320,387T200,400Z', '#05080b');
  if (retro) out += retroviseur(retro, nuit, temps, on, tun, ville);
  return cadre(out, 'Vue du conducteur');
}
function retroviseur(o, nuit, temps, on, tun, ville) {
  var x = 198, y = 5, w = 244, h = 76, cx = x + w / 2, hz = y + 25, s = '', cp = clip('rv', r(x, y, w, h, '#000', 17)), CI = { jour: ['#6fb0e0', '#cfe6f4'], nuit: ['#060d1c', '#1b2d4a'], pluie: ['#8a96a0', '#b9c2c8'], brouillard: ['#c3cacf', '#dde1e3'], neige: ['#b4c1cc', '#e4eaee'] }[temps];
  s += r(cx - 9, -4, 18, 14, '#0c1014') + r(x - 6, y - 5, w + 12, h + 11, '#0c1014', 21) + r(x - 3, y - 3, w + 6, h + 6, '#2f3841', 19);
  var i = tun ? r(x, y, w, h, '#4a443c') + c(cx, hz, 13, '#dff0fa') + r(cx - 14, hz + 2, 28, 14, '#4a443c') + p('M' + (cx - 60) + ',' + (y + 6) + 'l24,8M' + (cx + 60) + ',' + (y + 6) + 'l-24,8', '#4a443c', 'stroke="#ffe7a6" stroke-width="5"') : r(x, y, w, 30, lg(CI)) + p('M' + x + ',' + hz + 'q60,-10 122,-3t122,1v8h-244Z', nuit ? '#12203a' : '#7d9a78') + r(x, hz + 2, w, 60, nuit ? '#1a2330' : temps === 'neige' ? '#dfe7eb' : '#86a56c');
  i += p('M' + (cx - 5) + ',' + (hz + 2) + 'h10L' + (cx + 116) + ',' + (y + h) + 'H' + (cx - 170) + 'Z', nuit ? '#2b3340' : '#5d656d') + p('M' + (cx - 1.5) + ',' + (hz + 3) + 'h1L' + (cx - 52) + ',' + (y + h) + 'h-9Z', '#fff', op(.9));
  if (ville && !tun) { var fa = nuit ? ['#2c3440', '#39424f', '#252d38'] : ['#d9c3a0', '#c98f72', '#cfd5da'], fb = ''; deux(function (z) { var X = function (d) { return n(cx + z * d); }; fb += p('M' + X(122) + ',' + y + 'H' + X(74) + 'V' + (hz + 20) + 'L' + X(122) + ',' + (hz + 38) + 'Z', fa[z > 0 ? 0 : 1]) + p('M' + X(74) + ',' + (y - 2) + 'H' + X(44) + 'V' + (hz + 11) + 'L' + X(74) + ',' + (hz + 20) + 'Z', fa[2]) + p('M' + X(44) + ',' + (y + 6) + 'L' + X(24) + ',' + (y + 13) + 'V' + (hz + 5) + 'L' + X(44) + ',' + (hz + 11) + 'Z', fa[z > 0 ? 1 : 0]) + p('M' + X(112) + ',' + (y + 8) + 'H' + X(98) + 'v16H' + X(112) + 'ZM' + X(90) + ',' + (y + 9) + 'H' + X(80) + 'v13H' + X(90) + 'ZM' + X(68) + ',' + (y + 9) + 'H' + X(60) + 'v11H' + X(68) + 'Z', nuit ? '#ffd877' : '#5c7892'); return ''; }); i += p('M' + (cx - 44) + ',' + (hz + 11) + 'L' + x + ',' + (hz + 38) + 'V' + (y + h) + 'H' + (x + w) + 'V' + (hz + 38) + 'L' + (cx + 44) + ',' + (hz + 11) + 'L' + (cx + 5) + ',' + (hz + 2) + 'H' + (cx - 5) + 'Z', nuit ? '#333b47' : '#b9bec3') + p('M' + (cx - 5) + ',' + (hz + 2) + 'h10L' + (cx + 116) + ',' + (y + h) + 'H' + (cx - 170) + 'Z', nuit ? '#2b3340' : '#5d656d') + p('M' + (cx - 1.5) + ',' + (hz + 3) + 'h1L' + (cx - 52) + ',' + (y + h) + 'h-9Z', '#fff', op(.9)) + fb; }
  if (o !== 'vide') {
    var t = un(o.t, TYPES, 'voiture'), loin = o.dist === 'loin', D = DIM[t], urg = t === 'ambulance' || t === 'police', e = loin ? Math.min(13, 34 / (D[1] / 100)) + (deuxRoues(t) ? 3 : 0) : deuxRoues(t) ? 36 : urg ? 66 / (D[1] / 100 + .32) : Math.min(46, 82 / (D[1] / 100)) + (D[1] > 200 ? 6 : 0);
    i += vehicule('av', t, cx + (loin ? 3 : leger(t) ? 46 : 8), loin ? hz + 19 : y + h - 5 + (D[1] > 200 && !deuxRoues(t) && !urg ? 6 : 0), e, { on: on, feux: urg ? 'gyrophare' : '', dk: nuit ? .4 : 0, couleur: t === 'voiture' ? 'rouge' : '' });
  }
  return s + g('', i + p('M' + (x + 24) + ',' + y + 'h30l-26,' + h + 'h-30Z', '#fff', op(.1)), cp) + r(x, y, w, h, 'none', 17, 'stroke="#05080b" stroke-width="2"');
}
function combine(t) {
  var s = p('M0,400V318Q150,286 320,284T640,318V400Z', '#0d1217') + p('M0,318Q150,286 320,284T640,318V325Q490,293 320,291T0,325Z', '#39434d') + p('M24,400V336Q160,302 320,301T616,336V400Z', '#05080b');
  var v = Number(t.vitesse), ok = t.vitesse !== undefined && t.vitesse !== null && isFinite(v), vy = li(t.voyants, 4), cx = 320, cy = 398, R = 84, i, d = '', a, max = v > 180 ? 240 : 180;
  if (ok) {
    v = Math.max(0, v); s += c(cx, cy, R + 7, '#18212a') + c(cx, cy, R + 2, rg([[0, '#1b2833'], [1, '#0a0f14']]));
    for (i = 0; i <= 18; i++) { a = Math.PI + Math.PI * i / 18; var q1 = i % 3 ? R - 8 : R - 13; d += 'M' + n(cx + Math.cos(a) * R) + ',' + n(cy + Math.sin(a) * R) + 'L' + n(cx + Math.cos(a) * q1) + ',' + n(cy + Math.sin(a) * q1); }
    var f = Math.PI + Math.PI * Math.min(v, max) / max, ax = function (q) { return n(cx + Math.cos(f) * q) + ',' + n(cy + Math.sin(f) * q); };
    s += ln(d, '#b8c4ce', 2) + (v > 0 ? '<path d="M' + (cx - R - 2) + ',' + cy + 'A' + (R + 2) + ',' + (R + 2) + ' 0 0 1 ' + ax(R + 2) + '" fill="none" stroke="#3aa0ff" stroke-width="5"/>' : '') + ln('M' + ax(R - 22) + 'L' + ax(R - 1), '#ff4136', 5) + tx(cx, cy - 16, String(Math.round(v)), 50, '#ffffff') + tx(cx, cy - 1, 'km/h', 15, '#a9b6c1');
  }
  /* flèches de clignotant */
  function fle(x, sg, on) { var q = p('M' + x + ',348l' + sg * 22 + ',-19v10h' + sg * 18 + 'v18h' + sg * -18 + 'v10Z', on ? '#1fe07a' : '#1c2a25', on ? '' : 'stroke="#2f443b" stroke-width="1.5"'); return on ? clign(c(x + sg * 20, 348, 36, rg([[0, '#1fe07a', .55], [1, '#1fe07a', 0]])) + q) : q; }
  s += fle(ok ? 184 : 270, 1, t.cligno === 'g') + fle(ok ? 456 : 370, -1, t.cligno === 'd');
  var g1 = vy.length > 2 ? vy.slice(0, Math.ceil(vy.length / 2)) : [], g2 = vy.slice(g1.length), T = 54;
  if (g1.length) g1.forEach(function (cd, i) { var o = voyant(cd); s += pose(o, (g1.length === 1 ? 76 : 32 + i * 62), 338, T, T); });
  if (g2.length) g2.forEach(function (cd, i) { var o = voyant(cd), z = g2.length === 1 ? 62 : T; s += pose(o, (g2.length === 1 ? 506 : 492 + i * 62), g2.length === 1 ? 333 : 338, z, z); });
  return s;
}
function cadre(s, lab) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="' + lab + '"><defs>' + K.defs + '</defs>' + s + '</svg>'; }

/* ───────────── vues de dessus : outils communs ───────────── */
var HERBE = '#8fbf6e', TROT = '#cdd1d5', BORD = '#eceef0';
function arbreT(x, y, q) { return el(x + q * .25, y + q * .3, q, q, '#0a1a10', op(.22)) + c(x, y, q, '#4d8f48') + c(x - q * .22, y - q * .24, q * .62, '#6fb35c') + c(x - q * .34, y - q * .4, q * .26, '#93cc78'); }
function maisonT(x, y, w, h, f) { return r(x + 6, y + 7, w, h, '#0a1a10', 3, op(.22)) + r(x, y, w, h, f, 3) + p('M' + x + ',' + y + 'h' + w + 'l' + -w / 2 + ',' + h / 2 + 'Z', mix(f, '#ffffff', .18)) + p('M' + x + ',' + (y + h) + 'h' + w + 'l' + -w / 2 + ',' + -h / 2 + 'Z', mix(f, '#000000', .18)) + ln('M' + (x + w * .25) + ',' + (y + h / 2) + 'h' + w * .5, mix(f, '#ffffff', .35), 2); }
function etiquette(x, y, id, z) { id = String(id).slice(0, 8); z = z || 19; var w = Math.max(z * 1.5, id.length * z * .62 + z * .55), moi = id === 'Moi'; return r(x - w / 2, y - z * .75, w, z * 1.5, moi ? '#0b4ea2' : '#ffffff', z * .75, 'stroke="' + (moi ? '#ffffff' : '#0a2540') + '" stroke-width="2.4"') + tx(x, y + z * .36, id, z, moi ? '#ffffff' : '#0a2540'); }
/* cap : 0 = vers le haut, 90 = vers la droite */
function dessusV(t, x, y, cap, u, o) {
  t = un(t, TYPES, 'voiture'); var f = fac(t), pc = u / 100 * f, D = DIM[t];
  var om = '<g transform="translate(' + n(x + 5) + ' ' + n(y + 6) + ') rotate(' + n(cap) + ') scale(' + pc.toFixed(4) + ')">' + r(-D[0] / 2, -D[2] / 2, D[0], D[2], '#05080c', deuxRoues(t) ? 40 : 30, op(.28)) + '</g>';
  return om + g('translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(cap) + ') scale(' + pc.toFixed(4) + ')', VUES.de[t](teinte(t, o.couleur, 0), { cl: o.cl, stop: o.stop, pc: pc, feux: o.feux }, t, o.couleur));
}
function fac(t) { return leger(t) ? K.dr * 1.2 : deuxRoues(t) ? K.dr : 1; }
function longueur(t, u) { t = un(t, TYPES, 'voiture'); return DIM[t][2] / 100 * u * fac(t); }
function largeurT(t, u) { t = un(t, TYPES, 'voiture'); return DIM[t][0] / 100 * u * fac(t); }
function fleche(d, x, y, a, col) { var b = col === '#ffffff' ? '#0a2540' : '#ffffff', T = 'translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')', h = 'M0,-17L14,8L0,3L-14,8Z'; return ln(d, b, 10.5, op(.95)) + g(T, p(h, b, 'stroke="' + b + '" stroke-width="6" stroke-linejoin="round"')) + ln(d, col, 6) + g(T, p(h, col)); }

/* ───────────── intersection vue de dessus ───────────── */
function croisement(s) {
  var forme = un(s.forme, ['croix', 'T-droite', 'T-gauche', 'T-face', 'giratoire'], 'croix'), gir = forme === 'giratoire', B = { 'T-droite': ['moi', 'face', 'droite'], 'T-gauche': ['moi', 'face', 'gauche'], 'T-face': ['moi', 'gauche', 'droite'] }[forme] || ['moi', 'gauche', 'droite', 'face'];
  var ROT = { moi: 0, droite: -90, face: 180, gauche: 90 }, CX = 320, CY = gir ? 188 : 184, hw = gir ? 45 : 54, lo = hw / 2, u = gir ? 13.2 : 14.6, RE = 100, RI = 45, rnd = graine(JSON.stringify(s)), RA = (RE + RI) / 2;
  var sg = s.signes && typeof s.signes === 'object' ? s.signes : {}, fx = s.feux && typeof s.feux === 'object' ? s.feux : {}, pas = li(s.passages, 4), pie = li(s.pietons, 4), bd = gir ? RE : hw;
  K.dr = 1.65;
  /* repère de branche : x vers la droite du conducteur qui arrive, d = distance au centre */
  function L(b, x, d) { var a = ROT[b] * Math.PI / 180, co = Math.cos(a), si = Math.sin(a); return [CX + x * co - d * si, CY + x * si + d * co]; }
  function pl(b, l) { return poly(l.map(function (q) { return L(b, q[0], q[1]); })); }
  function a2(b) { return b === 'moi' || b === 'face' ? 'v' : 'h'; }
  function lim(b) { return b === 'moi' ? HT - CY : b === 'face' ? CY : CX; }
  var d, out = r(0, 0, W, HT, lg(['#9cc97a', '#86b765'])), tr = '', as = '', mk = '', ASP = '#4f565e';
  /* décor de coin */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q, i) {
    var x = q[0] < 0 ? 20 + rnd() * 24 : 522 + rnd() * 24, y = q[1] < 0 ? 12 + rnd() * 10 : 318 + rnd() * 10, F = ['#b5573c', '#8a6f5c', '#a34a35', '#6f7b86'][i];
    out += maisonT(Math.round(x), Math.round(y), 74, 54, F) + arbreT(q[0] < 0 ? 128 : 500, q[1] < 0 ? 24 : 376, 13 + rnd() * 4) + arbreT(q[0] < 0 ? 18 : 624, q[1] < 0 ? 88 : 296, 12);
  });
  var tw = 13, rc = 20, D = 420;
  B.forEach(function (b) { tr += pl(b, [[-hw - tw, 0], [hw + tw, 0], [hw + tw, D], [-hw - tw, D]]); as += pl(b, [[-hw, 0], [hw, 0], [hw, D], [-hw, D]]); });
  out += p(tr, TROT); if (gir) out += c(CX, CY, RE + tw, TROT);
  if (!gir) { /* arrondis de trottoir */
    var arr = '', q3 = function (b1, sx) { var A = L(b1, sx * hw, hw + rc), Cc = L(b1, sx * hw, hw), E = L(b1, sx * (hw + rc), hw); return 'M' + n(A[0]) + ',' + n(A[1]) + 'Q' + n(Cc[0]) + ',' + n(Cc[1]) + ' ' + n(E[0]) + ',' + n(E[1]) + 'L' + n(Cc[0]) + ',' + n(Cc[1]) + 'Z'; };
    if (B.indexOf('droite') >= 0) arr += q3('moi', 1); if (B.indexOf('gauche') >= 0) arr += q3('moi', -1);
    if (B.indexOf('face') >= 0) { if (B.indexOf('gauche') >= 0) arr += q3('face', 1); if (B.indexOf('droite') >= 0) arr += q3('face', -1); }
    as += arr;
  }
  out += p(as, ASP, 'stroke="' + BORD + '" stroke-width="3"') + p(as, ASP) + (gir ? c(CX, CY, RE + 1.5, BORD) + p(as, ASP) + c(CX, CY, RE, ASP) : r(CX - hw, CY - hw, hw * 2, hw * 2, ASP));
  if (gir) out += c(CX, CY, RI + 2, BORD) + c(CX, CY, RI, rg(['#a7d584', '#7cb35d'])) + arbreT(CX - 10, CY - 8, 15) + arbreT(CX + 15, CY + 9, 11) + c(CX - 14, CY + 18, 5, '#e2574c') + c(CX + 6, CY - 22, 4.5, '#f6c500') + c(CX + 24, CY - 12, 4, '#fff');
  /* marquages de chaque branche */
  var girAB = gir && Object.keys(sg).some(function (b) { return /AB25|AB3/.test(JSON.stringify(sg[b])); });
  var zones = {};
  B.forEach(function (b) {
    var P0 = bd + (gir ? 7 : 16), aP = pas.indexOf(b) >= 0, x, d, sgn = JSON.stringify(sg[b] || ''), st = /"AB4/.test(sgn), ce = /"(AB3a|AB25)/.test(sgn) || girAB, z = { p0: P0, p1: P0 + 24, l: aP ? P0 + 29 : gir ? RE + 3 : hw + rc + 1 };
    z.f = z.l + 11; zones[b] = z;
    if (aP) for (x = -hw + 6; x < hw - 5; x += 13.5) mk += pl(b, [[x, z.p0], [x + 7.5, z.p0], [x + 7.5, z.p1], [x, z.p1]]);
    if (st) mk += pl(b, [[2, z.l], [hw - 2, z.l], [hw - 2, z.l + 8], [2, z.l + 8]]);
    else if (ce) for (x = 3; x < hw - 6; x += 12.6) mk += pl(b, [[x, z.l], [x + 8, z.l], [x + 8, z.l + 7], [x, z.l + 7]]);
    else if (fx[b]) for (x = 3; x < hw - 4; x += 8.4) mk += pl(b, [[x, z.l], [x + 5, z.l], [x + 5, z.l + 3], [x, z.l + 3]]);
    if (gir) { var E = L(b, -7, RE + 4), G = L(b, 7, RE + 4), Q = L(b, 0, RE + 42); if (!aP) out += p('M' + n(E[0]) + ',' + n(E[1]) + 'L' + n(Q[0]) + ',' + n(Q[1]) + 'L' + n(G[0]) + ',' + n(G[1]) + 'Z', '#d9dde0', 'stroke="#fff" stroke-width="2" stroke-linejoin="round"'); }
    if (st || ce) mk += pl(b, [[-1.6, z.l], [1.6, z.l], [1.6, z.l + 46], [-1.6, z.l + 46]]);
    for (d = z.l + (st || ce ? 58 : gir ? 46 : 8); d < lim(b) + 20; d += 30) mk += pl(b, [[-1.4, d], [1.4, d], [1.4, d + 11], [-1.4, d + 11]]);
  });
  if (forme !== 'croix' && !gir) { /* route qui continue tout droit sur un T */
    var axb = forme === 'T-face' ? 'gauche' : 'moi'; for (d = -hw + 6; d < hw - 8; d += 30) mk += pl(axb, [[-1.4, d], [1.4, d], [1.4, d + 11], [-1.4, d + 11]]);
  }
  out += p(mk, '#ffffff');
  /* véhicules et trajectoires */
  var CT = { rouge: '#ff5b52', bleu: '#35c6dc', blanc: '#ffffff', gris: '#c3ccd5', noir: '#1b2129', jaune: '#ffd02e', vert: '#43d17f' }, CD = ['rouge', 'jaune', 'vert'], cap = { moi: 0, droite: -90, face: 180, gauche: 90 }, sortie = { face: 0, droite: 90, moi: 180, gauche: -90 }, ang = { moi: 90, droite: 0, face: -90, gauche: 180 };
  var LV = [], nbs = {}, sor = {}, tj = '', vh = '', et = '';
  var mv = s.moi && typeof s.moi === 'object' ? s.moi : {};
  LV.push({ id: 'Moi', de: 'moi', vers: mv.vers, t: mv.t, couleur: 'bleu', tj: '#4aa3ff' });
  li(s.autres, 3).forEach(function (o, i) { if (!o || typeof o !== 'object') return; var cc = o.couleur || CD[i]; LV.push({ id: o.id === undefined ? 'ABC'[i] : o.id, de: o.de, vers: o.vers, t: o.t, couleur: cc, tj: (o.t === 'police' || o.t === 'ambulance') && !o.couleur ? '#ffffff' : CT[cc] || '#ff5b52' }); });
  var cpt = {}, vrs = {}; LV.forEach(function (v) { cpt[v.de] = (cpt[v.de] || 0) + 1; vrs[v.vers] = (vrs[v.vers] || 0) + 1; });
  LV.forEach(function (v, iv) {
    v.t = un(v.t, TYPES, 'voiture'); var de = v.de, x, y, a, l = longueur(v.t, u), br = v.vers && B.indexOf(v.vers) >= 0 ? v.vers : null, surA = gir && (de === 'anneau' || (de === 'moi' && iv > 0)), cg = '', lx, ly, dd = '', f;
    if (!surA && B.indexOf(de) < 0) de = B.filter(function (b) { return b !== 'moi'; })[iv % (B.length - 1)];
    if (surA) {
      a = (de === 'anneau' ? (br === 'moi' ? 172 : 158) : 34); if (nbs[de]) a += de === 'anneau' ? 62 : -60; nbs[de] = 1;
      var ar = a * Math.PI / 180; x = CX + RA * Math.cos(ar); y = CY + RA * Math.sin(ar); f = -a; /* cap tangent, sens anti-horaire */
      cg = br && ((a - ang[br] + 720) % 360) < 95 ? 'd' : br ? 'g' : '';
      if (br) { var df = a - (l / 2 + 4) / RA * 180 / Math.PI; dd = anneau(df, br); }
      lx = CX + 22 * Math.cos(ar); ly = CY + 22 * Math.sin(ar);
    } else {
      var z = zones[de], rg0 = nbs[de] || 0, off = (rg0 ? rg0 : 0), dist = z.f + l / 2 + off; nbs[de] = off + l + 9;
      var q = L(de, lo, dist), dep = L(de, lo, dist - l / 2 - 3); x = q[0]; y = q[1]; f = cap[de];
      if (br && br !== de) {
        var tour = ((sortie[br] - cap[de]) % 360 + 540) % 360 - 180; cg = gir ? (((ang[de] - ang[br] + 360) % 360) < 100 ? 'd' : ((ang[de] - ang[br] + 360) % 360) > 200 ? 'g' : '') : tour > 20 ? 'd' : tour < -20 ? 'g' : '';
        if (gir) { var e0 = L(de, lo, RE + 1), ctl = L(de, lo, RA + 3), a0 = ang[de] - 37; dd = 'M' + n(dep[0]) + ',' + n(dep[1]) + 'L' + n(e0[0]) + ',' + n(e0[1]) + 'Q' + n(ctl[0]) + ',' + n(ctl[1]) + ' ' + pa(a0) + anneau(a0, br).replace(/^M[^A]*/, ''); }
        else {
          var li0 = -lo + (vrs[br] > 1 ? (tour > 20 ? -10 : tour < -20 ? 10 : 0) : 0), rq = sor[br] || 0; sor[br] = rq + 1;
          var en = L(de, lo, hw + 4), ex = L(br, li0, hw + 4), fi = L(br, li0, Math.min(lim(br) - 24, hw + 84) - rq * 24), ct = a2(de) === 'v' ? [en[0], ex[1]] : [ex[0], en[1]];
          dd = 'M' + n(dep[0]) + ',' + n(dep[1]) + (Math.abs(tour) < 20 ? 'L' : 'L' + n(en[0]) + ',' + n(en[1]) + 'Q' + n(ct[0]) + ',' + n(ct[1]) + ' ' + n(ex[0]) + ',' + n(ex[1]) + 'L') + n(fi[0]) + ',' + n(fi[1]);
          dd = { d: dd, x: fi[0], y: fi[1], a: sortie[br] };
        }
      }
      /* étiquette : derrière le véhicule, sinon à côté */
      var dl = dist + l / 2 + 17, ql = dl < lim(de) - 13 && !(cpt[de] > 1) ? L(de, lo, dl) : L(de, hw + 16, cl(dist + l / 2 - 12, 0, lim(de) - 17)); lx = ql[0]; ly = ql[1];
    }
    if (gir && dd && typeof dd === 'string') { var fg = L(br, -lo, Math.min(lim(br) - 22, RE + 56)); dd = { d: dd, x: fg[0], y: fg[1], a: sortie[br] }; }
    if (dd) tj += fleche(dd.d, dd.x, dd.y, dd.a, v.tj);
    vh += dessusV(v.t, x, y, f, u, { couleur: v.couleur, cl: cg, feux: v.t === 'police' || v.t === 'ambulance' ? 'gyrophare' : '' });
    et += etiquette(lx, ly, v.id, 19);
  });
  function pa(a) { a *= Math.PI / 180; return n(CX + RA * Math.cos(a)) + ',' + n(CY + RA * Math.sin(a)); }
  function anneau(a0, br) { var a1 = ang[br] + 37, dl = ((a0 - a1) % 360 + 360) % 360, ct = L(br, -lo, RA + 3), e1 = L(br, -lo, RE + 1), fi = L(br, -lo, Math.min(lim(br) - 22, RE + 56)); if (dl > 345) dl = 0; return 'M' + pa(a0) + 'A' + n(RA) + ',' + n(RA) + ' 0 ' + (dl > 180 ? 1 : 0) + ' 0 ' + pa(a1) + 'Q' + n(ct[0]) + ',' + n(ct[1]) + ' ' + n(e1[0]) + ',' + n(e1[1]) + 'L' + n(fi[0]) + ',' + n(fi[1]); }
  out += tj + vh;
  /* piétons */
  var iq = teinte('voiture', 'gris', 0);
  pie.forEach(function (b, i) { if (B.indexOf(b) < 0) return; var z = zones[b], q = L(b, i % 2 ? 14 : -12, (z.p0 + z.p1) / 2), v = a2(b) === 'v'; out += g('translate(' + n(q[0]) + ' ' + n(q[1] + 17) + ') scale(.25)', pieton(i % 3 === 1 ? 'enfant' : 'adulte', 'marche', i, iq)) + ln(v ? 'M' + n(q[0] - 14) + ',' + n(q[1] + 9) + 'h-13m5,-5l-5,5l5,5' : 'M' + n(q[0] + 13) + ',' + n(q[1] - 6) + 'v16m-5,-5l5,5l5,-5', '#0a2540', 3); });
  /* panneaux et feux au bord de chaque branche, à droite de celui qui arrive */
  B.forEach(function (b) {
    var ref = sg[b], fe = un(fx[b], ['rouge', 'orange', 'vert', 'orange-clignotant'], ''), z = zones[b], v = a2(b) === 'v', o = '', e = 0;
    if (!ref && !fe) return;
    var pd = L(b, hw + 5, z.l + 4), mt = ref ? mat(ref, 84, Array.isArray(ref) && ref.length > 1 ? 80 : 58) : null, cx, cy, sx = b === 'moi' ? 1 : -1;
    if (v) { /* branche verticale : signes à l'extérieur, côte à côte */
      if (fe) { cx = CX + sx * (hw + tw + 18); cy = cl(pd[1], 40, HT - 40); o += ln('M' + n(pd[0]) + ',' + n(pd[1]) + 'L' + n(cx) + ',' + n(cy), '#59636d', 4) + petitFeu(cx, cy, fe); e = 38; }
      if (mt) { cx = CX + sx * (hw + tw + e + 6 + mt.w / 2); cy = cl(pd[1], mt.h / 2 + 6, HT - mt.h / 2 - 6); o += (fe ? '' : ln('M' + n(pd[0]) + ',' + n(pd[1]) + 'L' + n(cx) + ',' + n(cy), '#59636d', 4)) + socle(mt, cx, cy); }
    } else { var sy = b === 'gauche' ? 1 : -1, xx = pd[0], dirx = b === 'gauche' ? -1 : 1;
      if (fe) { cy = CY + sy * (hw + tw + 34); cx = xx + dirx * 14; o += ln('M' + n(cx) + ',' + n(pd[1]) + 'L' + n(cx) + ',' + n(cy), '#59636d', 4) + petitFeu(cx, cy, fe); e = 30; }
      if (mt) { cy = CY + sy * (hw + tw + 4 + mt.h / 2); cx = xx + dirx * (e + (e ? mt.w / 2 : mt.w / 2 - 12)); if (!fe) o += ln('M' + n(cx) + ',' + n(pd[1]) + 'L' + n(cx) + ',' + n(cy), '#59636d', 4); o += socle(mt, cx, cy); }
    }
    out += o;
  });
  function socle(mt, x, y) { return mt.d(x, y - mt.h / 2); }
  function petitFeu(x, y, f) { var i = { rouge: 0, orange: 1, vert: 2, 'orange-clignotant': 1 }[f], o = r(x - 12, y - 32, 24, 64, '#12161b', 6, 'stroke="#fff" stroke-width="2"'); ['#ff2a1d', '#ffa200', '#17d267'].forEach(function (q, j) { var cy = y - 20 + j * 20; o += c(x, cy, 8, mix(q, '#0b0e12', .8)); if (j === i) { var h = c(x, cy, 17, rg([[0, q, .8], [1, q, 0]])) + c(x, cy, 8.4, q) + c(x - 2, cy - 2, 3.4, '#fff', op(.45)); if (/clig/.test(f)) { var d = ''; for (var t = 0; t < 8; t++) { var an = t * Math.PI / 4; d += 'M' + n(x + Math.cos(an) * 13) + ',' + n(cy + Math.sin(an) * 13) + 'L' + n(x + Math.cos(an) * 18) + ',' + n(cy + Math.sin(an) * 18); } h = clign(h + ln(d, q, 2.6)); } o += h; } }); return o; }
  return cadre(out + et, 'Intersection vue du dessus');
}

/* ───────────── route vue de dessus ───────────── */
function dessus(s) {
  var voies = un(s.voies, ['simple', 'double', 'triple', 'unique'], 'simple'), nb = { simple: 1, double: 2, triple: 3, unique: 2 }[voies], sep = voies === 'double' || voies === 'triple', V = li(s.vehicules, 5).filter(function (v) { return v && typeof v === 'object'; }), rnd = graine(JSON.stringify(s));
  var park = un(s.parking, ['bataille', 'epi', 'creneau'], ''), aPl = V.some(function (v) { return v.voie === 'place'; }), bau = !!s.bau, piste = !!s.piste;
  /* bandes en mètres, du bas vers le haut */
  var H = [], tot = 0, add = function (k, h) { H.push({ k: k, h: h }); tot += h; };
  add('bas', s.trottoir || park ? .6 : 1.3); if (s.trottoir || park) add('trottoir', 2.4);
  if (park) add('park', { bataille: 5, epi: 4.7, creneau: 2.3 }[park]); else if (aPl && !bau) add('park', 2.3);
  if (bau) add('bau', 3); if (piste) add('piste', 1.9);
  for (var i = 1; i <= nb; i++) add('v' + i, 3.5);
  if (voies === 'simple') add('face', 3.5); else if (sep) { add('tp', 1.5); add('face', 3.5); }
  if (s.trottoir && !sep) add('trottoirH', 2.2); add('haut', 1.3);
  var u = Math.min(22, HT / tot), reste = HT - tot * u, y = HT, Y = {}; H[0].h += reste * .5 / u; H[H.length - 1].h += reste * .5 / u;
  H.forEach(function (b) { b.y1 = y; y -= b.h * u; b.y0 = y; b.c = (b.y0 + b.y1) / 2; Y[b.k] = b; });
  var out = r(0, 0, W, HT, lg(['#93c272', '#86b765'])), ASP = '#4f565e', yb = Y.v1.y1, yh = Y['v' + nb].y0, mk = '', d, q;
  for (i = 0; i < 6; i++) { out += arbreT(50 + i * 110 + rnd() * 40, Math.max(4, Y.haut.y1 - 20 - rnd() * 14) - (Y.haut.y1 < 40 ? 14 : 0), 13 + rnd() * 5); if (Y.bas.y1 - Y.bas.y0 > 26) out += arbreT(20 + i * 118 + rnd() * 40, Y.bas.y0 + 24 + rnd() * 12, 12 + rnd() * 5); }
  function trot(b, haut) { var o = r(0, b.y0, W, b.y1 - b.y0, TROT), l = ''; for (var x = 20; x < W; x += 40) l += 'M' + x + ',' + n(b.y0) + 'V' + n(b.y1); return o + ln(l, '#b5bbc1', 1.2) + r(0, haut ? b.y1 - 5 : b.y0, W, 5, BORD); }
  if (Y.trottoir) out += trot(Y.trottoir); if (Y.trottoirH) out += trot(Y.trottoirH, 1);
  var asB = (Y.park || Y.bau || Y.piste || Y.v1).y1, asH = (Y.face || Y['v' + nb]).y0;
  if (!Y.trottoir) out += r(0, asB - 1, W, 7, '#c9bfa3'); if (!Y.trottoirH) out += r(0, asH - 6, W, 7, '#c9bfa3');
  out += r(0, asH, W, asB - asH, ASP);
  if (Y.tp) { out += r(0, Y.tp.y0, W, Y.tp.y1 - Y.tp.y0, '#9fca80') + r(0, Y.tp.y0, W, 3, BORD) + r(0, Y.tp.y1 - 3, W, 3, BORD) + r(0, Y.tp.c - 4, W, 8, '#c4ccd2') + r(0, Y.tp.c - 1.5, W, 3, '#8f999f'); }
  if (Y.bau) out += r(0, Y.bau.y0, W, Y.bau.y1 - Y.bau.y0, '#5d656d');
  if (Y.piste) { out += r(0, Y.piste.y0, W, Y.piste.y1 - Y.piste.y0, '#3f7d62'); [70, 290, 510].forEach(function (x) { out += g('translate(' + x + ' ' + n(Y.piste.c) + ') scale(.3)', [-34, 34].map(function (a) { return '<circle cx="' + a + '" cy="12" r="22" fill="none" stroke="#fff" stroke-width="7"/>'; }).join('') + ln('M-34,12L-14,-24H18L34,12M-14,-24L2,12H34M2,12L18,-24M18,-24L14,-38H28M-14,-24L-18,-34M-28,-35H-8', '#fff', 6)); }); }
  function tirets(y, w, a, b, dep) { for (var x = dep || 8; x < W; x += a + b) mk += 'M' + n(x) + ',' + n(y - w / 2) + 'h' + n(a) + 'v' + w + 'h' + n(-a) + 'Z'; }
  function plein(y, w) { mk += 'M0,' + n(y - w / 2) + 'H640V' + n(y + w / 2) + 'H0Z'; }
  function axe(y, t) { if (t === 'continue') plein(y, 4.5); else if (t === 'discontinue') tirets(y, 4, 27, 90, 20); else if (t === 'dissuasion') tirets(y, 4, 40, 18); else if (t === 'mixte-moi') { plein(y - 4.5, 4); tirets(y + 4.5, 4, 27, 90, 20); } else if (t === 'mixte-eux') { plein(y + 4.5, 4); tirets(y - 4.5, 4, 27, 90, 20); } }
  var AX = un(s.axe, ['discontinue', 'continue', 'mixte-moi', 'mixte-eux', 'dissuasion', 'aucune'], 'discontinue');
  if (voies === 'simple') axe(yh, AX); else for (i = 1; i < nb; i++) axe(Y['v' + i].y0, AX);
  if (bau) tirets(yb, 8, 210, 70, -60); else if (piste) tirets(yb, 6, 26, 26, 4); else if (!Y.trottoir && !Y.park) tirets(yb - 4, 5, 27, 31, 4);
  if (sep) { plein(yh + 4, 4); plein(Y.tp.y0 - 4, 4); } else if (!Y.trottoirH) tirets(asH + 4, 5, 27, 31, 4);
  /* stationnement */
  var pas = 0, dpl = 0;
  if (Y.park) {
    var b0 = Y.park; if (park) { pas = park === 'creneau' ? 5.6 * u : park === 'bataille' ? 2.6 * u : 3.3 * u; dpl = park === 'epi' ? (b0.y1 - b0.y0) * .8 : 0; var tr = ''; for (d = -pas * 3 + 10; d < W + pas; d += pas) tr += 'M' + n(d) + ',' + n(b0.y0) + 'L' + n(d + dpl) + ',' + n(b0.y1 - 2); out += ln(tr, '#fff', 3.4) + (park === 'creneau' ? ln('M0,' + n(b0.y0) + 'H640', '#fff', 3, 'stroke-dasharray="14 12"') : ''); }
  }
  /* passage piéton : bandes parallèles à la chaussée */
  if (typeof s.passage === 'number' && isFinite(s.passage)) { var xp = 48 + cl(s.passage, 0, 100) * 5.44; out += r(xp - 34, asH, 68, (Y.piste || Y.v1).y1 - asH, ASP); var zb = ''; for (d = asH + 6; d < (Y.piste || Y.v1).y1 - 8; d += 20) if (!Y.tp || d + 10 < Y.tp.y0 || d > Y.tp.y1) zb += 'M' + n(xp - 28) + ',' + n(d) + 'h56v10.5h-56Z'; out += p(mk, '#fff') + r(xp - 34, asH, 68, (Y.piste || Y.v1).y1 - asH, ASP) + (Y.tp ? r(xp - 34, Y.tp.y0, 68, Y.tp.y1 - Y.tp.y0, '#b9bfc4') : '') + p(zb, '#fff'); } else out += p(mk, '#fff');

  /* véhicules : position, puis écartement si deux se chevauchent */
  var ob = V.map(function (v, i) {
    var t = un(v.t, TYPES, 'voiture'), id = v.id === undefined ? '' : String(v.id), o = { v: v, t: t, id: id, l: longueur(t, u), w: largeurT(t, u), cap: 90, x: 48 + cl(Number(v.pos) || 0, 0, 100) * 5.44 }, vo = v.voie;
    if (vo === 'face') { o.cap = -90; o.y = Y.face ? Y.face.c : Y['v' + nb].y0 + o.w * .5 + 8; if (Y.face && leger(t)) o.y = Y.face.y0 + o.w * .5 + 8; o.k = Y.face ? 'face' : 'v' + nb; }
    else if (vo === 'place') { var bb = Y.park || Y.bau; o.k = 'place'; o.y = bb.c; if (park === 'bataille' || park === 'epi') { var nn = Math.round((o.x - 10 - dpl / 2) / pas - .5); o.x = 10 + (nn + .5) * pas + dpl / 2; o.cap = park === 'epi' ? 180 - Math.atan2(dpl, b0.y1 - b0.y0) * 180 / Math.PI : 180; if (o.l > (b0.y1 - b0.y0) * 1.02) o.y = b0.y1 - o.l / 2; } else if (park === 'creneau') o.x = 10 + (Math.round((o.x - 10) / pas - .5) + .5) * pas; }
    else { var r0 = cl(Number(vo) || 1, 1, 3); if (r0 > nb) { if (voies === 'simple') { o.y = Y.face.c; o.k = 'face'; } else { r0 = nb; } } if (!o.y) { o.k = 'v' + r0; o.y = Y[o.k].c; if (leger(t)) { if (r0 === 1 && Y.piste) { o.y = Y.piste.c; o.k = 'piste'; } else o.y = Y[o.k].y1 - o.w * .5 - 7; } else if (deuxRoues(t)) o.y = Y[o.k].c; } }
    o.coul = id === 'Moi' ? v.couleur || 'bleu' : v.couleur || ['rouge', 'gris', 'jaune', 'vert', 'blanc'][i % 5]; if (id !== 'Moi' && !v.couleur && t !== 'voiture' && t !== 'caravane') o.coul = ''; if (o.cap === 90 && id !== 'Moi' && o.coul === '' && t === 'bus') o.coul = 'vert';
    return o;
  });
  var paire = function (e) { var a, b; ob.forEach(function (o) { if (e && o.id === String(e.de)) a = a || o; }); ob.forEach(function (o) { if (e && o.id === String(e.a) && o !== a) b = b || o; }); return a && b ? [a, b] : null; }, lat = s.lateral && paire(s.lateral);
  ob.forEach(function (o, i) { for (var j = 0; j < i; j++) { var o2 = ob[j]; if (o2.k !== o.k || o.k === 'place') continue; var g0 = (o.l + o2.l) / 2 + 6 - Math.abs(o.x - o2.x); if (g0 <= 0) continue;
    var a = deuxRoues(o.t) ? o : deuxRoues(o2.t) ? o2 : null, b = a === o ? o2 : o;
    if (a && !deuxRoues(b.t)) { a.y = Y[a.k].y1 - a.w * .5 - 5; b.y = Math.min(b.y, a.y - a.w / 2 - b.w / 2 - (lat ? 34 : 24)); }
    else { var sgx = o.x >= o2.x ? 1 : -1; o.x += sgx * g0; if (o.x > W - o.l * .4) { o2.x -= o.x - (W - o.l * .4); o.x = W - o.l * .4; } if (o.x < o.l * .4) { o2.x += o.l * .4 - o.x; o.x = o.l * .4; } } } });
  if (lat && Math.abs(lat[0].y - lat[1].y) - (lat[0].w + lat[1].w) / 2 < 22) { var hh = lat[0].y < lat[1].y ? lat[0] : lat[1], bb2 = hh === lat[0] ? lat[1] : lat[0]; hh.y = Math.max(asH + hh.w / 2 + 2, bb2.y - (lat[0].w + lat[1].w) / 2 - 32); }
  if (typeof s.passage === 'number' && isFinite(s.passage)) ob.forEach(function (o) { if (o.k === 'place') return; var xq = 48 + cl(s.passage, 0, 100) * 5.44, av = o.cap === -90 ? -1 : 1, dp = (xq - o.x) * av; if (dp > 0 && dp < o.l / 2 + 42) { o.x = xq - av * (o.l / 2 + 42); } });
  /* angles morts */
  var an = '';
  ob.forEach(function (o) {
    if (s.angles === undefined || o.id !== String(s.angles)) return;
    var x = o.x, y = o.y, l = o.l / 2, w = o.w / 2, sg = o.cap === -90 ? -1 : 1, grand = ['camion', 'bus', 'tracteur', 'caravane'].indexOf(o.t) >= 0, X = function (a) { return x + sg * a; }, Z = [];
    if (grand) { Z.push([[X(l + 3), y - w - 6], [X(l + 46), y - w - 14], [X(l + 46), y + w + 22], [X(l + 3), y + w + 6]], [[X(l * .8), y + sg * (w + 3)], [X(l * .95), y + sg * (w + 74)], [X(-l * 1.35), y + sg * (w + 92)], [X(-l * .8), y + sg * (w + 3)]], [[X(l * .45), y - sg * (w + 3)], [X(-l * .1), y - sg * (w + 40)], [X(-l * 1.4), y - sg * (w + 62)], [X(-l * .8), y - sg * (w + 3)]], [[X(-l - 3), y - w], [X(-l - 96), y - w - 10], [X(-l - 96), y + w + 10], [X(-l - 3), y + w]]); }
    else [-1, 1].forEach(function (z) { Z.push([[X(l * .22), y + z * (w + 2)], [X(-l * .5), y + z * (w + 66)], [X(-l * 2.5), y + z * (w + 82)], [X(-l * 1.35), y + z * (w + 6)]]); });
    an += p(Z.map(poly).join(''), '#ff3b2e', 'fill-opacity=".38" stroke="#ff6a5e" stroke-width="2.5" stroke-dasharray="7 5" stroke-linejoin="round"');
  });
  out += an;
  ob.forEach(function (o) { out += dessusV(o.t, o.x, o.y, o.cap, u, { couleur: o.coul, cl: o.v.cligno === 'g' || o.v.cligno === 'd' ? o.v.cligno : '', stop: !!o.v.stop }); });
  /* cotes */
  var co = '', etq = '';
  function pilule(x, y, t) { t = String(t); var w = t.length * 11.6 + 24; x = cl(x, w / 2 + 4, W - w / 2 - 4); y = cl(y, 20, HT - 20); return r(x - w / 2, y - 17, w, 34, '#ffffff', 9, 'stroke="#0a2540" stroke-width="2.5"') + tx(x, y + 7.5, t, 21, '#0a2540'); }
  function cote(x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = Math.min(13, L * .4), de = function (x, y, a) { return g('translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a * 180 / Math.PI) + ')', p('M0,0L' + n(h) + ',-8V8Z', '#ffe14a', 'stroke="#0a2540" stroke-width="1.6" stroke-linejoin="round"')); }; var dx = Math.cos(a) * h * .8, dy = Math.sin(a) * h * .8, dl = 'M' + n(x1 + dx) + ',' + n(y1 + dy) + 'L' + n(x2 - dx) + ',' + n(y2 - dy); return ln(dl, '#0a2540', 7) + ln(dl, '#ffe14a', 4) + de(x1, y1, a) + de(x2, y2, a + Math.PI); }
  function dx(o) { return o.cap === 180 || o.cap > 90 ? o.w / 2 : o.l / 2; }
  var niv = {};
  li(s.distances, 2).forEach(function (e, i) {
    var P = paire(e); if (!P) return; var A = P[0].x <= P[1].x ? P[0] : P[1], B = A === P[0] ? P[1] : P[0], x1 = A.x + dx(A) + 3, x2 = B.x - dx(B) - 3, yy = (A.y + B.y) / 2, rep = '';
    if (x2 - x1 < 26) { x1 = A.x; x2 = Math.max(B.x, x1 + 40); yy = Math.min(A.y - A.w / 2, B.y - B.w / 2) - 16; }
    else if (Math.abs(A.y - B.y) > 6) { yy = A.y; rep = ln('M' + n(x2 + 3) + ',' + n(yy - (yy < B.y ? 8 : -8)) + 'V' + n(B.y), '#ffe14a', 2.5, 'stroke-dasharray="5 5"'); }
    var kk = Math.round(yy / 20); if (niv[kk] && Math.abs(niv[kk] - (x1 + x2) / 2) < 110) { niv[kk] = 1; i = 2; }
    co += rep + cote(x1, yy, x2, yy); etq += pilule((x1 + x2) / 2, yy - (i === 2 || (i === 1 && yy < HT - 60) ? -30 : 30), e.x); niv[kk] = (x1 + x2) / 2;
  });
  if (lat) { var h1 = lat[0].y < lat[1].y ? lat[0] : lat[1], h2 = h1 === lat[0] ? lat[1] : lat[0], xl = (Math.max(h1.x - h1.l / 2, h2.x - h2.l / 2) + Math.min(h1.x + h1.l / 2, h2.x + h2.l / 2)) / 2; if (Math.abs(h1.x - h2.x) > (h1.l + h2.l) / 2) xl = (h1.x + h2.x) / 2; var ya = h1.y + h1.w / 2 + 1, yz = h2.y - h2.w / 2 - 1; if (yz - ya < 8) yz = ya + 8; co += cote(xl, ya, xl, yz); var tl = String(s.lateral.x).length * 5.8 + 12; etq += pilule(xl + (xl > W / 2 ? -1 : 1) * (tl + 26 + Math.min(40, h2.l * .3)), (ya + yz) / 2 + 2, s.lateral.x); }
  out += co;
  ob.forEach(function (o) { if (!o.id) return; if (deuxRoues(o.t)) out += etiquette(cl(o.x, 20, W - 20), o.y + (o.y + o.w / 2 + 34 > HT ? -1 : 1) * (o.w / 2 + 17), o.id, 18); else if (o.cap === 90 || o.cap === -90) out += etiquette(cl(o.x + (o.t === 'camion' || o.t === 'bus' ? 0 : o.cap === 90 ? -5 : 5), 20, W - 20), o.y, o.id, 18); else out += etiquette(cl(o.x, 20, W - 20), o.y + 4, o.id, 18); });
  return cadre(out + etq, 'Route vue du dessus');
}

/* ───────────── planches ───────────── */
function grille(l, f, fond, lab, marge) {
  var m = l.length, best = null; [[m, 1], [Math.ceil(m / 2), 2]].forEach(function (q) { if (q[1] > m) return; var cw = (W - 24) / q[0], ch = (HT - 24) / q[1], it = l.map(function (x) { return f(x, cw - marge, ch - marge); }), a = Math.min.apply(null, it.map(function (o) { return o.w * o.h; })); if (!best || a > best.a * 1.05) best = { a: a, q: q, cw: cw, ch: ch, it: it }; });
  var s = fond; best.it.forEach(function (o, i) { var row = Math.floor(i / best.q[0]), nr = Math.min(best.q[0], m - row * best.q[0]), cx = W / 2 + (i % best.q[0] - (nr - 1) / 2) * best.cw, cy = 12 + best.ch * (row + .5); s += o.d(cx, cy - o.h / 2); });
  return cadre(s, lab);
}
var CLAIR = function () { return r(0, 0, W, HT, lg(['#eef3f8', '#d3dde8'])) + p('M0,400V330Q320,300 640,330V400Z', '#c3cfdc', op(.6)); };
var SOMBRE = function () { return r(0, 0, W, HT, lg(['#16212d', '#0a1118'])) + p('M0,400V340Q320,312 640,340V400Z', '#05090d', op(.6)); };
function carre(get, max) { return function (cd, w, h) { var o = get(cd), z = Math.min(w, h, max), a = o.k >= 1 ? z : z * o.k, b = o.k >= 1 ? z / o.k : z; if (o.k > 1.2) { a = Math.min(w, h * o.k); b = a / o.k; } return { w: a, h: b, d: function (cx, t) { return pose(o, cx - a / 2, t, a, b); } }; }; }
function vPanneau(s) { var l = li(s.codes, 4); if (!l.length) l = ['?']; return grille(l, function (f, w, h) { var o = mat(f, w, Math.min(h, 316)); return { w: o.w, h: o.h, d: function (cx, t) { return el(cx + 4, t + o.h + 6, o.w * .42, 6, '#0a2540', op(.16)) + o.d(cx, t); } }; }, CLAIR(), 'Panneau de signalisation', 34); }
function vVoyant(s) { var l = li(s.codes, 4); if (!l.length) l = ['?']; return grille(l, carre(voyant, 270), SOMBRE(), 'Voyant du tableau de bord', 34); }
function vIcone(s) { var o = icone(s.code === undefined ? '?' : s.code); if (o.k > 1.5 && o.k < 1.7) return cadre(r(0, 0, W, HT, '#d3dde8') + pose(o, 0, 0, W, HT), 'Illustration'); return grille([s.code === undefined ? '?' : s.code], carre(icone, 352), CLAIR(), 'Illustration', 24); }

var MODES = { route: route, croisement: croisement, dessus: dessus, panneau: vPanneau, voyant: vVoyant, icone: vIcone };
function svg(scene) {
  var s = scene && typeof scene === 'object' ? scene : {}, an = true;
  try { an = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { an = true; }
  function init() { K = { id: ++uid, k: 0, d: {}, defs: '', nuit: false, dr: 1.35, anim: an }; }
  init();
  try { return MODES.hasOwnProperty(s.v) ? MODES[s.v](s) : vide(); }
  catch (e) { if (window.console && window.console.warn) window.console.warn('Scenes', e); if (window.SCENES_DEBUG) throw e; init(); return vide(); }
}
function vide() { return cadre(r(0, 0, W, HT, '#d3dde8') + c(320, 190, 60, '#9aa7b5') + tx(320, 216, '?', 76, '#ffffff'), 'Illustration'); }
window.Scenes = { svg: svg };
})();
