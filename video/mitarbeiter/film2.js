// Le moteur d'image, version par thèmes (clause 503). window.lade(daten)
// prépare, window.zeichne(t) pose la page à l'instant t. Rien ne bouge en
// dehors des transitions : deux images identiques se reconnaissent, rendern2.mjs
// ne photographie alors qu'une fois.
//
// Une scène « phone » porte des parties (teile) : chacune a son image, son
// rectangle et son instant (le mot de la voix). Entre deux parties : fondu de
// l'image s'il change, puis la caméra (recadrage de la capture) et, si la zone
// est en bas de l'écran, le téléphone glisse vers le haut. Une chose à la fois.
/* global document, window */
(function () {
  'use strict';
  var D, TL, L, ROOT;
  var groups = [];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var BW = 390, BH = 844;        // une capture, en pixels CSS du téléphone
  var SW = 844, SH = 1826;       // la zone de l'app dans l'écran du téléphone
  var S0 = SW / BW;              // 2,164
  var TOP0 = 150, APP_OFF = 18 + 92;           // téléphone posé en haut ; l'app commence à 110 px sous son bord
  var VIS_OBEN = TOP0 + APP_OFF, VIS_UNTEN = 1560; // la fenêtre visible de l'app (au-dessus de la bande des sous-titres)
  var TOP_MIN = VIS_UNTEN - APP_OFF - SH;      // le téléphone glissé au plus haut

  function clamp(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ease(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function win(t, a, b, fi, fo) { return Math.min(ease((t - a) / (fi || 0.4)), 1 - ease((t - b) / (fo || 0.4))); }
  function el(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined && html !== null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function css(e, o) { for (var k in o) e.style[k] = o[k]; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var WORTE = {
    de: { teil: 'Teil', von: 'von', merken: 'Das merkst du dir', inbox: 'Posteingang', alle: 'Alle', spam: 'Spam', betreff: 'Deine Zugangsdaten für Josan Cockpit' },
    tr: { teil: 'Bölüm', von: '/', merken: 'Bunu unutma', inbox: 'Gelen kutusu', alle: 'Tümü', spam: 'Spam', betreff: 'Josan Cockpit giriş bilgilerin' }
  };
  var GOLD = '#C9A227';

  // ------------------------------------------------------------ le téléphone
  function telefon(parent) {
    var p = el('div', 'phone', null, parent);
    el('i', 'knopf k1', null, p); el('i', 'knopf k2', null, p); el('i', 'knopf k3', null, p); el('i', 'knopf k4', null, p);
    var s = el('div', 'screen', null, p);
    el('div', 'status', '<span class="zeit">9:41</span><svg width="124" height="34" viewBox="0 0 124 34"><g fill="#fff"><rect x="0" y="20" width="8" height="11" rx="2"/><rect x="12" y="15" width="8" height="16" rx="2"/><rect x="24" y="9" width="8" height="22" rx="2"/><rect x="36" y="3" width="8" height="28" rx="2"/></g><rect x="62" y="5" width="50" height="25" rx="7" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="66.5" y="9.5" width="37" height="16" rx="3.5" fill="#fff"/><rect x="115" y="13" width="4" height="9" rx="2" fill="#fff"/></svg>', s);
    var app = el('div', 'app', null, s);
    el('div', 'home', '<i></i>', s);
    el('div', 'reflex', null, s);
    el('div', 'island', null, p);
    return { phone: p, app: app };
  }

  function flaeche(app, datei) {
    var wrap = el('div', 'shot', null, app);
    var img = el('img', null, null, wrap); img.src = ROOT + '/' + datei;
    var ring = el('div', 'ring', null, wrap);
    return { wrap: wrap, img: img, ring: ring };
  }

  // ------------------------------------------------------------ préparation
  function bauen() {
    var host = $('#layers'), cur = null;
    TL.plaene.forEach(function (p, i) {
      var g = p.v.k;
      if (!cur || cur.art !== g) { cur = { art: g, plaene: [], el: el('div', 'layer', null, host) }; groups.push(cur); }
      p.i = i; cur.plaene.push(p);
    });
    groups.forEach(function (g) {
      g.start = g.plaene[0].start; g.ende = g.plaene[g.plaene.length - 1].ende;
      (BAU[g.art] || function () {})(g);
    });
    var th = $('#thema');
    th.innerHTML = '<b>' + D.nr + '</b>' + esc(D.titel);
  }
  var BAU = {}, MAL = {};

  // ---- carte de titre
  BAU.kapitel = function (g) {
    var p = g.plaene[0], z = p.v[L];
    g.box = el('div', 'abs', '<div class="eyebrow">' + WORTE[L].teil + ' ' + p.v.nr + ' ' + WORTE[L].von + ' ' + D.anzahl + '</div>' +
      '<div class="nr">' + p.v.nr + '</div>' +
      '<div class="l1">' + esc(z[0]) + '</div><div class="l2">' + esc(z[1]) + '</div>', g.el);
    css(g.box, { position: 'absolute', left: '0', right: '0', top: '560px', textAlign: 'center' });
    css(g.box.querySelector('.nr'), { font: '200 300px/1 Inter', color: '#E6CB7A', margin: '40px 0 30px' });
    css(g.box.querySelector('.l1'), { font: '300 96px/1.1 Inter', color: '#F4F1EA' });
    css(g.box.querySelector('.l2'), { font: '700 104px/1.15 Inter', color: '#E6CB7A' });
  };
  MAL.kapitel = function (g, t) {
    var u = t - g.start, e = g.box.children;
    e[0].style.opacity = String(r3(ease(u / 0.6)));
    e[1].style.opacity = String(r3(ease((u - 0.15) / 0.8)));
    e[1].style.transform = 'scale(' + r3(lerp(0.92, 1, out((u - 0.15) / 1))) + ')';
    e[2].style.opacity = String(r3(ease((u - 0.6) / 0.7)));
    e[3].style.opacity = String(r3(ease((u - 0.85) / 0.7)));
    e[3].style.transform = 'translateY(' + r3(26 * (1 - out((u - 0.85) / 0.8))) + 'px)';
  };

  // ---- trois coches
  BAU.checks = function (g) {
    var p = g.plaene[0];
    g.box = el('div', 'abs', '<div class="eyebrow" style="margin-bottom:80px">' + esc(WORTE[L].merken) + '</div>', g.el);
    css(g.box, { position: 'absolute', left: '100px', right: '60px', top: '600px' });
    g.rows = p.v[L].map(function (s) {
      return el('div', 'check', '<svg class="c" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="rgba(201,162,39,.12)" stroke="' + GOLD + '" stroke-width="4"/><path d="M29 52l14 14 29-31" fill="none" stroke="#E6CB7A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="70" stroke-dashoffset="70"/></svg><div class="tx">' + esc(s) + '</div>', g.box);
    });
  };
  MAL.checks = function (g, t) {
    var p = g.plaene[0];
    g.box.firstChild.style.opacity = String(r3(ease((t - p.start) / 0.5)));
    g.rows.forEach(function (r, i) {
      var a = p.sprich + p.dauer_stimme * (0.22 + 0.27 * i) - 0.15;
      r.style.opacity = String(r3(ease((t - a) / 0.45)));
      r.style.transform = 'translateX(' + r3(-50 * (1 - out((t - a) / 0.6))) + 'px)';
      r.querySelector('path').setAttribute('stroke-dashoffset', String(r3(70 * (1 - ease((t - a - 0.15) / 0.5)))));
    });
  };

  // ---- la fin
  BAU.title = function (g) {
    var z = g.plaene[0].v[L];
    g.box = el('div', 'abs', '<img src="../../public/logo.png" style="width:300px;display:block;margin:0 auto 60px"><div class="l1">' + esc(z[0]) + '</div><div class="l2">' + esc(z[1]) + '</div>', g.el);
    css(g.box, { position: 'absolute', left: '0', right: '0', top: '560px', textAlign: 'center' });
    css(g.box.querySelector('.l1'), { font: '300 96px/1.1 Inter', color: '#F4F1EA' });
    css(g.box.querySelector('.l2'), { font: '700 112px/1.15 Inter', color: '#E6CB7A' });
  };
  MAL.title = function (g, t) {
    var u = t - g.start, e = g.box.children;
    e[0].style.opacity = String(r3(ease(u / 0.8)));
    e[1].style.opacity = String(r3(ease((u - 0.4) / 0.7)));
    e[2].style.opacity = String(r3(ease((u - 0.8) / 0.7)));
    e[2].style.transform = 'translateY(' + r3(26 * (1 - out((u - 0.8) / 0.8))) + 'px)';
  };

  // ---- la boîte de réception (illustration, sans fournisseur réel)
  BAU.mail = function (g) {
    var w = WORTE[L];
    g.tel = telefon(g.el);
    var inbox = el('div', 'inbox', '<div class="top">' + w.inbox + '</div><div class="tabs"><span class="tab on">' + w.alle + '</span><span class="tab sp">' + w.spam + '</span></div>', g.tel.app);
    g.neu = el('div', 'row neu', '<div class="av">J</div><div class="l"><div class="s">Josan Cockpit</div><div class="b">' + esc(w.betreff) + '</div></div>', inbox);
    for (var i = 0; i < 9; i++) el('div', 'row', '<div class="av"></div><div class="l"><i style="width:' + (50 + (i * 37) % 40) + '%"></i><i style="width:' + (70 + (i * 23) % 25) + '%"></i></div>', inbox);
    g.spam = inbox.querySelector('.sp');
  };
  MAL.mail = function (g, t) {
    var p = g.plaene[0], u = t - p.start;
    g.neu.style.opacity = String(r3(out((u - 0.6) / 0.6)));
    g.neu.style.transform = 'translateY(' + r3(-60 * (1 - out((u - 0.6) / 0.6))) + 'px)';
    var mitte = p.sprich + p.dauer_stimme * 0.45;
    g.spam.style.background = t > mitte ? 'rgba(201,162,39,' + r3(0.55 * ease((t - mitte) / 0.4)) + ')' : '';
  };

  // ---- la capture réelle : parties, caméra, halo, téléphone qui glisse
  function stationen(p) {
    var teile = p.v.teile && p.v.teile.length ? p.v.teile : [{ datei: null, focus: p.v.focus, t: p.start }];
    return teile.map(function (x, i) {
      var datei = x.datei ? (typeof x.datei === 'object' ? x.datei[L] : x.datei) : (L + '__' + p.v.shot + '.png');
      var r = x.focus && typeof x.focus === 'object' && !Array.isArray(x.focus) ? x.focus[L] : x.focus;
      return { t0: i === 0 ? p.start : (x.t || p.start), datei: datei, r: r || null };
    });
  }
  BAU.phone = function (g) {
    g.tel = telefon(g.el);
    g.flaechen = {};
    g.st = [];
    g.plaene.forEach(function (p) {
      stationen(p).forEach(function (s) {
        if (!g.flaechen[s.datei]) g.flaechen[s.datei] = flaeche(g.tel.app, s.datei);
        g.st.push(s);
      });
    });
  };
  // la caméra et la position du téléphone pour une station
  function ziel(s) {
    var r = s.r;
    if (!r) return { z: 1, cx: BW / 2, cy: BH / 2, top: TOP0, sc: 1, r: null };
    var fensterH = (VIS_UNTEN - VIS_OBEN) / S0;                 // hauteur visible, en px CSS, au zoom 1
    var z = Math.max(1, Math.min(1.55, 0.88 * BW / r[2], 0.86 * fensterH / r[3])); // 08.10 : 1,55 (petites icônes lisibles)
    var vw = BW / z, vh = BH / z;
    var cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
    var x0 = clamp(cx - vw / 2, 0, Math.max(0, BW - vw));
    var y0 = clamp(cy - vh / 2, 0, Math.max(0, BH - vh));
    // la zone sur l'écran (px du cadre, depuis le haut de l'app)
    var sy1 = (r[1] - y0) * S0 * z, sy2 = (r[1] + r[3] - y0) * S0 * z;
    // 08.10, 15 h 10 (coordination, thème 9 refusé) : « jamais une image sans le téléphone ».
    // Le téléphone ne glisse plus vers le haut (son cadre et la tête du film sortaient de
    // l image) : quand la zone tombe sous la bande des sous-titres, il se REPLIE un peu
    // sur place (échelle depuis son bord haut, 0,68 au plus petit), cadre et tête visibles.
    var sc = 1, besoin = APP_OFF + sy2 + 40;
    if (TOP0 + besoin > VIS_UNTEN) sc = Math.max(0.68, (VIS_UNTEN - TOP0) / besoin);
    return { z: z, cx: x0 + vw / 2, cy: y0 + vh / 2, top: TOP0, sc: sc, r: r };
  }
  function kamera(f, cam) {
    var z = cam.z, vw = BW / z, vh = BH / z;
    var x0 = clamp(cam.cx - vw / 2, 0, Math.max(0, BW - vw));
    var y0 = clamp(cam.cy - vh / 2, 0, Math.max(0, BH - vh));
    var k = S0 * z;
    f.wrap.style.transform = 'translate(' + r3(-x0 * k) + 'px,' + r3(-y0 * k) + 'px) scale(' + r3(k) + ')';
  }
  function ringSetzen(f, r, o) {
    if (!r || o <= 0) { f.ring.style.opacity = '0'; return; }
    css(f.ring, { left: (r[0] - 3) + 'px', top: (r[1] - 3) + 'px', width: (r[2] + 6) + 'px', height: (r[3] + 6) + 'px', opacity: String(r3(o)) });
  }
  MAL.phone = function (g, t) {
    var st = g.st, i = 0;
    for (var k = 0; k < st.length; k++) if (t >= st[k].t0) i = k;
    var A = st[i], B = st[i - 1] || null;
    var dt = t - A.t0;
    var zA = ziel(A), zB = B ? ziel(B) : { z: 1, cx: BW / 2, cy: BH / 2, top: TOP0, sc: 1, r: null };
    var gleich = !B || B.datei === A.datei;
    var x = gleich ? ease(dt / 0.75) : ease((dt - 0.4) / 0.9);
    var cam = { z: lerp(zB.z, zA.z, x), cx: lerp(zB.cx, zA.cx, x), cy: lerp(zB.cy, zA.cy, x) };
    var top = lerp(zB.top, zA.top, x);
    g.tel.phone.style.top = r3(top) + 'px';
    g.tel.phone.style.transformOrigin = '50% 0';
    g.tel.phone.style.transform = 'scale(' + r3(lerp(zB.sc, zA.sc, x)) + ')';
    var fA = g.flaechen[A.datei], fB = B ? g.flaechen[B.datei] : null;
    Object.keys(g.flaechen).forEach(function (d) { var f = g.flaechen[d]; if (f !== fA && f !== fB) { f.wrap.style.opacity = '0'; f.ring.style.opacity = '0'; } });
    kamera(fA, cam);
    fA.wrap.style.opacity = gleich ? '1' : String(r3(ease(dt / 0.45)));
    if (fB && !gleich) {
      kamera(fB, cam);
      fB.wrap.style.opacity = dt < 0.5 ? '1' : '0';
      ringSetzen(fB, zB.r, 1 - ease(dt / 0.25));
    }
    // le halo arrive quand la caméra est posée ; s'il change de place sur la même image, il glisse
    if (gleich && B && zB.r && zA.r) {
      var rr = [0, 1, 2, 3].map(function (j) { return lerp(zB.r[j], zA.r[j], x); });
      ringSetzen(fA, rr, 1);
    } else {
      ringSetzen(fA, zA.r, ease((dt - (gleich ? 0.55 : 1.15)) / 0.4));
    }
    // la tête du film s'efface quand le téléphone monte dessous
    g.kopf = clamp((top + 60) / 120);
  };

  // ------------------------------------------------------------ une image
  window.zeichne = function (t) {
    var kopfSicht = 1;
    groups.forEach(function (g, i) {
      var naechste = groups[i + 1];
      var fin = i === 0 ? 1 : ease((t - g.start) / 0.55);
      var fout = naechste ? 1 - ease((t - g.ende) / 0.45) : 1;
      var v = Math.min(fin, fout);
      var sichtbar = v > 0.001 && t >= g.start - 0.01;
      g.el.style.display = sichtbar ? 'block' : 'none';
      if (!sichtbar) return;
      g.el.style.opacity = String(r3(v));
      var rein = 1 - out((t - g.start) / 0.7), raus = naechste ? ease((t - g.ende) / 0.45) : 0;
      g.el.style.transform = i === 0 ? '' : 'translateY(' + r3(30 * rein) + 'px) scale(' + r3(1 - 0.02 * rein + 0.02 * raus) + ')';
      (MAL[g.art] || function () {})(g, t);
      if (g.kopf !== undefined && v > 0.5) kopfSicht = g.kopf;
    });
    var sub = $('#sub span'), txtNow = '', subV = 0;
    TL.plaene.forEach(function (q) {
      (q.untertitel || []).forEach(function (u) {
        if (t >= u.t - 0.08 && t < u.bis + 0.1) { txtNow = u.text; subV = win(t, u.t - 0.08, u.bis, 0.12, 0.12); }
      });
    });
    sub.textContent = txtNow;
    sub.style.opacity = txtNow ? String(r3(subV)) : '0';
    // la barre avance par crans de 0,4 s : entre deux crans, l'image ne change pas
    $('#bar i').style.width = r3(100 * clamp(Math.floor(t / 0.4) * 0.4 / TL.dauer)) + '%';
    var kopf = r3(ease((t - 0.3) / 0.6) * kopfSicht);
    $('#kopf').style.opacity = String(kopf);
    $('#schwarz').style.opacity = String(r3(Math.max(1 - ease(t / 0.6), ease((t - TL.dauer + 0.7) / 0.7))));
  };

  window.lade = function (daten) {
    D = daten; TL = daten.timeline; L = TL.lang; ROOT = daten.root;
    document.documentElement.lang = L;
    bauen();
    var imgs = Array.prototype.slice.call(document.images);
    return Promise.all(imgs.map(function (i) { return i.decode().catch(function () { return null; }); }))
      .then(function () { return document.fonts.ready; })
      .then(function () { return imgs.filter(function (i) { return !i.naturalWidth; }).map(function (i) { return i.src; }); });
  };
})();
