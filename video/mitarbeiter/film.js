// Le moteur d'image : window.lade(daten) prépare les plans, window.zeichne(t)
// pose la page à l'instant t. Aucune animation CSS, aucun minuteur : tout se
// calcule depuis t, pour que chaque image soit reproductible.
/* global document, window */
(function () {
  'use strict';

  var W = 1080, H = 1920;
  var D, TL, L, ROOT;           // données, minutage, langue, racine des captures
  var groups = [];              // couches : un décor continu par groupe de plans
  var $ = function (s, el) { return (el || document).querySelector(s); };

  // ------------------------------------------------------------ outils
  function clamp(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ease(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function back(x) { x = clamp(x); var c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function win(t, a, b, fi, fo) { // 0 → 1 → 0 sur [a, b] avec fondus fi et fo
    return Math.min(ease((t - a) / (fi || 0.4)), 1 - ease((t - b) / (fo || 0.4)));
  }
  function el(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined && html !== null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function css(e, o) { for (var k in o) e.style[k] = o[k]; }
  function txt(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o[L] : o; }
  function shotUrl(name, pc) { return ROOT + '/' + L + '__' + name + '__' + (pc ? 'pc' : 'tel') + '.webp'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var FLAGGEN = {
    de: '<svg viewBox="0 0 30 30"><rect width="30" height="10" fill="#141414"/><rect y="10" width="30" height="10" fill="#DD0000"/><rect y="20" width="30" height="10" fill="#FFCE00"/></svg>',
    fr: '<svg viewBox="0 0 30 30"><rect width="10" height="30" fill="#0055A4"/><rect x="10" width="10" height="30" fill="#fff"/><rect x="20" width="10" height="30" fill="#EF4135"/></svg>',
    en: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#012169"/><path d="M0 0l30 30M30 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l30 30M30 0L0 30" stroke="#C8102E" stroke-width="2.2"/><path d="M15 0v30M0 15h30" stroke="#fff" stroke-width="10"/><path d="M15 0v30M0 15h30" stroke="#C8102E" stroke-width="6"/></svg>',
    tr: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#E30A17"/><circle cx="12.5" cy="15" r="7.5" fill="#fff"/><circle cx="14.4" cy="15" r="6" fill="#E30A17"/><polygon fill="#fff" points="21,11.7 21.78,13.93 24.14,13.98 22.26,15.41 22.94,17.67 21,16.32 19.06,17.67 19.75,15.41 17.86,13.98 20.22,13.93"/></svg>',
    pl: '<svg viewBox="0 0 30 30"><rect width="30" height="15" fill="#fff"/><rect y="15" width="30" height="15" fill="#DC143C"/></svg>',
    ro: '<svg viewBox="0 0 30 30"><rect width="10" height="30" fill="#002B7F"/><rect x="10" width="10" height="30" fill="#FCD116"/><rect x="20" width="10" height="30" fill="#CE1126"/></svg>'
  };
  var SPRACHEN = [['de', 'Deutsch'], ['fr', 'Français'], ['en', 'English'], ['tr', 'Türkçe'], ['pl', 'Polski'], ['ro', 'Română']];
  var ICONS = ['✅', '📅', '⏱️', '💬', '📦', '📝', '👤'];
  var TABKEYS = ['heute', 'plan', 'stunden', 'chat', 'material', 'antraege', 'profil'];
  var GOLD = '#C9A227';
  var SVG_GERAET = {
    iphone: '<svg viewBox="0 0 100 100" fill="none" stroke="#E6CB7A" stroke-width="4"><rect x="30" y="8" width="40" height="84" rx="10"/><rect x="43" y="14" width="14" height="4" rx="2" fill="#E6CB7A"/></svg>',
    android: '<svg viewBox="0 0 100 100" fill="none" stroke="#E6CB7A" stroke-width="4"><rect x="28" y="8" width="44" height="84" rx="8"/><circle cx="50" cy="16" r="2.5" fill="#E6CB7A"/><path d="M44 84h12"/></svg>',
    windows: '<svg viewBox="0 0 100 100" fill="none" stroke="#E6CB7A" stroke-width="4"><rect x="10" y="16" width="80" height="52" rx="5"/><path d="M38 84h24M50 68v16"/><path d="M40 32h9v9h-9zM51 32h9v9h-9zM40 43h9v9h-9zM51 43h9v9h-9z" fill="#E6CB7A" stroke="none"/></svg>',
    mac: '<svg viewBox="0 0 100 100" fill="none" stroke="#E6CB7A" stroke-width="4"><rect x="16" y="18" width="68" height="46" rx="5"/><path d="M6 72h88l-6 8H12z"/></svg>'
  };
  var FAN = {
    de: [['iphone', 'iPhone · iPad', 'Safari'], ['android', 'Android', 'Chrome'], ['windows', 'Windows', 'Programm oder Browser'], ['mac', 'Mac', 'Chrome, Edge, Safari']],
    tr: [['iphone', 'iPhone · iPad', 'Safari'], ['android', 'Android', 'Chrome'], ['windows', 'Windows', 'Program veya tarayıcı'], ['mac', 'Mac', 'Chrome, Edge, Safari']]
  };
  var WORTE = {
    de: { inbox: 'Posteingang', alle: 'Alle', spam: 'Spam', betreff: 'Deine Zugangsdaten für Josan Cockpit', vorschau: 'Hallo Emre, hier ist dein Zugang …', frage: 'Nichts bekommen?', antwort: 'Melde dich direkt bei uns.', merken: 'Das merkst du dir', teil: 'Teil', jetzt: 'jetzt' },
    tr: { inbox: 'Gelen kutusu', alle: 'Tümü', spam: 'Spam', betreff: 'Josan Cockpit giriş bilgilerin', vorschau: 'Merhaba Emre, işte giriş bilgilerin …', frage: 'Hiçbir şey gelmedi mi?', antwort: 'Doğrudan bize haber ver.', merken: 'Bunu unutma', teil: 'Bölüm', jetzt: 'şimdi' }
  };

  // ------------------------------------------------------------ le téléphone
  function telefon(parent) {
    var p = el('div', 'phone', null, parent);
    var s = el('div', 'screen', null, p);
    el('div', 'island', null, p);
    var sw = el('div', 'sweep', null, p);
    return { phone: p, screen: s, sweep: sw };
  }

  // une capture dans un écran, avec sa caméra, ses halos et ses gestes
  function bildFlaeche(screen, url, bw, bh, sw) {
    var wrap = el('div', 'shot', null, screen);
    var img = el('img', null, null, wrap);
    img.src = url;
    css(img, { width: bw + 'px', height: bh + 'px' });
    return { wrap: wrap, img: img, bw: bw, bh: bh, s0: sw / bw };
  }

  function kamera(f, cam, sw, sh) {
    // cam : {z, cx, cy} en coordonnées de capture (956 ou 2000 de large)
    var z = cam.z, vw = f.bw / z, vh = (sh / sw) * f.bw / z;
    var x0 = clamp(cam.cx - vw / 2, 0, Math.max(0, f.bw - vw));
    var y0 = clamp(cam.cy - vh / 2, 0, Math.max(0, f.bh - vh));
    var k = f.s0 * z;
    f.wrap.style.transform = 'translate(' + (-x0 * k) + 'px,' + (-y0 * k) + 'px) scale(' + k + ')';
  }

  // ------------------------------------------------------------ préparation
  function gruppenArt(k) { return ({ logo: 'intro', bubbles: 'intro', flags: 'intro' })[k] || k; }

  function bauen() {
    var host = $('#layers');
    var cur = null;
    TL.plaene.forEach(function (p, i) {
      var g = gruppenArt(p.v.k);
      if (!cur || cur.art !== g) {
        cur = { art: g, plaene: [], el: el('div', 'layer', null, host) };
        groups.push(cur);
      }
      p.i = i;
      cur.plaene.push(p);
    });
    groups.forEach(function (g) {
      g.start = g.plaene[0].start;
      g.ende = g.plaene[g.plaene.length - 1].ende;
      (BAU[g.art] || function () {})(g);
    });
    // points des sept onglets
    var dots = $('#dots');
    for (var i = 0; i < 7; i++) el('i', null, null, dots);
  }

  var BAU = {}, MAL = {};

  // ---- l'ouverture : le téléphone qui se dessine, les modules, les langues
  BAU.intro = function (g) {
    var t = telefon(g.el);
    g.tel = t;
    var svg = el('div', 'abs', '<svg width="640" height="1256" viewBox="0 0 640 1256"><rect x="20" y="20" width="600" height="1216" rx="92" fill="none" stroke="' + GOLD + '" stroke-width="5" stroke-dasharray="3400" stroke-dashoffset="3400"/></svg>', g.el);
    css(svg, { left: '220px', top: '180px' });
    g.outline = svg.querySelector('rect');
    g.bild = bildFlaeche(t.screen, shotUrl('login'), 956, 2000, 564);
    kamera(g.bild, { z: 1, cx: 478, cy: 1000 }, 564, 1180);
    g.chips = D.TABS[L].map(function (name, i) {
      var c = el('div', 'chip', '<span class="ico">' + ICONS[i] + '</span>' + esc(name), g.el);
      var links = i % 2 === 0;
      css(c, { top: (300 + i * 150) + 'px' });
      if (links) c.style.left = '50px'; else c.style.right = '50px';
      c._links = links;
      return c;
    });
    g.flags = SPRACHEN.map(function (s, i) {
      var f = el('div', 'flag', '<div class="rund">' + FLAGGEN[s[0]] + '</div><div class="n">' + s[1] + '</div>', g.el);
      var dx = (i - 2.5) / 2.5; // de -1 à 1
      css(f, { left: (540 + dx * 420 - 66) + 'px', top: (1150 - 70 * (1 - dx * dx)) + 'px' });
      f._lang = s[0];
      return f;
    });
  };
  MAL.intro = function (g, t) {
    var p0 = g.plaene[0];
    var d = clamp((t - p0.start - 0.15) / 1.9);
    g.outline.setAttribute('stroke-dashoffset', String(3400 * (1 - ease(d))));
    g.outline.parentNode.style.opacity = String(1 - ease((t - p0.start - 2.4) / 0.8));
    var body = ease((t - p0.start - 1.3) / 0.8);
    g.tel.phone.style.opacity = String(body);
    g.bild.wrap.style.opacity = String(ease((t - p0.start - 1.8) / 0.9));
    var sweepX = ((t - p0.start - 2.2) % 6) / 1.4;
    g.tel.sweep.style.backgroundPosition = (100 - clamp(sweepX) * 100) * 3 + '% 0';
    g.tel.sweep.style.opacity = sweepX >= 0 && sweepX <= 1 ? '1' : '0';

    var pb = g.plaene.filter(function (p) { return p.v.k === 'bubbles'; })[0];
    var pf = g.plaene.filter(function (p) { return p.v.k === 'flags'; })[0];
    // le téléphone recule pour laisser la place aux drapeaux
    var rueck = pf ? ease((t - pf.start) / 0.9) : 0;
    g.tel.phone.style.transform = 'translateY(' + (-70 * rueck) + 'px) scale(' + lerp(1, 0.82, rueck) + ')';
    g.tel.phone.style.transformOrigin = '50% 30%';
    var lit = 0;
    if (pb) {
      g.chips.forEach(function (c, i) {
        var a = pb.sprich + 0.15 + i * 0.42;
        var v = out((t - a) / 0.5) * (1 - ease((t - pb.ende + 0.1) / 0.5));
        if (t >= a) lit = i + 1;
        c.style.opacity = String(v);
        c.style.transform = 'translateX(' + ((c._links ? -60 : 60) * (1 - out((t - a) / 0.5))) + 'px) scale(' + lerp(0.9, 1, out((t - a) / 0.5)) + ')';
      });
      if (t > pb.ende) lit = 0;
    }
    window.__lit = lit;
    if (pf) {
      g.flags.forEach(function (f, i) {
        var a = pf.sprich + 0.1 + i * 0.16;
        var v = out((t - a) / 0.45);
        f.style.opacity = String(v);
        var mein = f._lang === L;
        var hi = mein ? ease((t - (pf.sprich + pf.dauer_stimme * 0.72)) / 0.4) : 0;
        f.style.transform = 'translateY(' + (40 * (1 - v)) + 'px) scale(' + (lerp(0.7, 1, v) * (1 + 0.22 * hi)) + ')';
        f.querySelector('.rund').style.borderColor = hi > 0 ? 'rgba(230,203,122,' + (0.85 + 0.15 * hi) + ')' : 'rgba(255,255,255,.85)';
        f.querySelector('.rund').style.boxShadow = hi > 0 ? '0 0 ' + (40 * hi) + 'px rgba(230,203,122,.8)' : '0 14px 30px rgba(0,0,0,.45)';
        f.style.zIndex = mein ? 3 : 2;
      });
    }
  };

  // ---- un titre en deux lignes, la seconde dorée
  BAU.title = function (g) {
    var p = g.plaene[0], z = p.v[L];
    g.box = el('div', 'abs', '<div class="eyebrow">Josan Cockpit</div><div class="serif l1">' + esc(z[0]) + '</div><div class="serif gold l2">' + esc(z[1]) + '</div><div class="strich"></div>', g.el);
    css(g.box, { left: '0', right: '0', top: '640px', textAlign: 'center' });
    css(g.box.querySelector('.l1'), { font: '500 104px/1.1 ' + "'Palatino Linotype',Palatino,serif", marginTop: '40px' });
    css(g.box.querySelector('.l2'), { font: 'italic 500 178px/1.05 ' + "'Palatino Linotype',Palatino,serif", marginTop: '6px' });
    css(g.box.querySelector('.strich'), { height: '4px', width: '0', margin: '50px auto 0', background: 'linear-gradient(90deg,transparent,' + GOLD + ',transparent)' });
    var logo = el('img', null, null, g.el); logo.src = '../../public/logo.png';
    css(logo, { position: 'absolute', left: '50%', top: '330px', width: '300px', marginLeft: '-150px', opacity: 0 });
    g.logo = logo;
  };
  MAL.title = function (g, t) {
    var p = g.plaene[0], u = t - p.start;
    var e = g.box.children;
    e[0].style.opacity = String(ease((u - 0.1) / 0.6));
    e[1].style.opacity = String(ease((u - 0.3) / 0.7));
    e[1].style.transform = 'translateY(' + (30 * (1 - out((u - 0.3) / 0.8))) + 'px)';
    e[2].style.opacity = String(ease((u - 0.8) / 0.8));
    e[2].style.transform = 'translateY(' + (40 * (1 - out((u - 0.8) / 1))) + 'px) scale(' + lerp(0.94, 1, out((u - 0.8) / 1.2)) + ')';
    e[3].style.width = (700 * ease((u - 1.4) / 1.2)) + 'px';
    g.logo.style.opacity = String(0.9 * ease((u - 0.2) / 1));
    g.box.style.transform = 'scale(' + (1 + 0.012 * u) + ')';
  };

  // ---- carte de chapitre
  BAU.kapitel = function (g) {
    var p = g.plaene[0], z = p.v[L];
    g.box = el('div', 'abs', '<div class="eyebrow">' + WORTE[L].teil + '</div>' +
      '<svg width="380" height="380" viewBox="0 0 380 380" style="display:block;margin:40px auto 0"><circle cx="190" cy="190" r="176" fill="none" stroke="' + GOLD + '" stroke-width="5" stroke-dasharray="1106" stroke-dashoffset="1106"/><text x="190" y="262" text-anchor="middle" font-family="Palatino Linotype,Palatino,serif" font-size="240" fill="#E6CB7A" font-style="italic">' + esc(p.v.nr) + '</text></svg>' +
      '<div class="serif l1">' + esc(z[0]) + ' <span class="gold">' + esc(z[1]) + '</span></div>', g.el);
    css(g.box, { left: '0', right: '0', top: '520px', textAlign: 'center' });
    css(g.box.querySelector('.l1'), { font: '500 110px/1.1 ' + "'Palatino Linotype',Palatino,serif", marginTop: '50px' });
    g.kreis = g.box.querySelector('circle');
  };
  MAL.kapitel = function (g, t) {
    var u = t - g.start, e = g.box.children;
    e[0].style.opacity = String(ease(u / 0.6));
    g.kreis.setAttribute('stroke-dashoffset', String(1106 * (1 - ease((u - 0.2) / 1.4))));
    e[1].style.opacity = String(ease((u - 0.2) / 0.6));
    e[1].style.transform = 'scale(' + lerp(0.85, 1, out((u - 0.2) / 0.9)) + ')';
    e[2].style.opacity = String(ease((u - 0.9) / 0.7));
    e[2].style.transform = 'translateY(' + (30 * (1 - out((u - 0.9) / 0.9))) + 'px)';
  };

  // ---- la boîte de réception (illustration, pas un vrai fournisseur)
  BAU.mail = function (g) {
    var w = WORTE[L];
    g.tel = telefon(g.el);
    var inbox = el('div', 'inbox', '<div class="top">' + w.inbox + '</div><div class="tabs"><span class="tab on">' + w.alle + '</span><span class="tab sp">' + w.spam + '</span></div><div class="liste"></div>', g.tel.screen);
    var liste = inbox.querySelector('.liste');
    css(liste, { position: 'relative' });
    for (var i = 0; i < 8; i++) el('div', 'row', '<div class="av"></div><div class="l"><i style="width:' + (50 + (i * 37) % 40) + '%"></i><i style="width:' + (70 + (i * 23) % 25) + '%"></i></div>', liste);
    g.neu = el('div', 'row neu', '<div class="av">J</div><div class="l"><div class="s">Josan Cockpit</div><div class="b">' + esc(w.betreff) + '</div></div><div class="z">19:00</div>', liste);
    css(g.neu, { top: '0' });
    g.liste = liste;
    g.spam = inbox.querySelector('.sp');
    g.notif = el('div', 'notif', '<div class="av">J</div><div><div class="s">Josan Cockpit · ' + w.jetzt + '</div><div class="b">' + esc(w.betreff) + '</div></div>', g.tel.screen);
    g.frage = el('div', 'frage', '<div class="ic"><svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#E6CB7A" stroke-width="1.8"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg></div><div class="q">' + esc(w.frage) + '</div><div class="a">' + esc(w.antwort) + '</div>', g.tel.screen);
    g.halo = el('div', 'halo', null, g.tel.screen);
  };
  MAL.mail = function (g, t) {
    var p0 = g.plaene[0];
    var u = t - p0.start;
    // la notification tombe, puis le courrier entre dans la liste
    var nIn = out((u - 0.9) / 0.5), nOut = ease((u - 3.4) / 0.5);
    g.notif.style.top = lerp(-200, 70, nIn * (1 - nOut)) + 'px';
    var rein = out((u - 3.2) / 0.6);
    g.neu.style.transform = 'translateY(' + lerp(-140, 0, rein) + 'px)';
    g.neu.style.opacity = String(rein);
    g.liste.querySelectorAll('.row:not(.neu)').forEach(function (r) { r.style.transform = 'translateY(' + (129 * rein) + 'px)'; });
    var p1 = g.plaene[1], p2 = g.plaene[2];
    // halo : le courrier, puis le dossier Spam
    var hv = 0, rect = null;
    if (p1 && t >= p1.start && t < p1.ende) {
      var mitte = p1.sprich + p1.dauer_stimme * 0.48;
      if (t < mitte) { rect = [10, 268, 544, 128]; hv = win(t, p1.start + 0.4, mitte - 0.2, 0.4, 0.3); }
      else { rect = [168, 160, 136, 66]; hv = win(t, mitte, p1.ende, 0.4, 0.3); }
      if (t >= mitte) g.spam.style.background = 'rgba(201,162,39,' + (0.5 * ease((t - mitte) / 0.3)) + ')';
    } else g.spam.style.background = '';
    if (rect) css(g.halo, { left: rect[0] + 'px', top: rect[1] + 'px', width: rect[2] + 'px', height: rect[3] + 'px' });
    g.halo.style.opacity = String(hv);
    var fv = p2 ? win(t, p2.start + 0.2, p2.ende + 1, 0.5, 0.3) : 0;
    g.frage.style.opacity = String(fv);
    g.frage.style.transform = 'scale(' + lerp(0.9, 1, out((t - p2.start - 0.2) / 0.6)) + ')';
  };

  // ---- le navigateur : on tape l'adresse, la page se charge
  BAU.browser = function (g) {
    g.tel = telefon(g.el);
    g.page = bildFlaeche(g.tel.screen, shotUrl('login'), 956, 2000, 564);
    kamera(g.page, { z: 1, cx: 478, cy: 1000 }, 564, 1180);
    g.page.wrap.style.top = '200px';
    g.bar = el('div', 'bbar', '<div class="url"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#5a6672" stroke-width="2.4"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span class="ad"></span><span class="cur"></span></div><div class="prog"></div>', g.tel.screen);
  };
  MAL.browser = function (g, t) {
    var p = g.plaene[0];
    var adr = 'josan-cockpit.de';
    var n = Math.round(adr.length * clamp((t - p.sprich - 0.1) / 1.5));
    g.bar.querySelector('.ad').textContent = adr.slice(0, n);
    g.bar.querySelector('.cur').style.opacity = (Math.floor(t * 2.5) % 2 === 0 || n < adr.length) ? '1' : '0';
    var lade = clamp((t - p.sprich - 1.8) / 0.7);
    g.bar.querySelector('.prog').style.width = (100 * lade) + '%';
    g.bar.querySelector('.prog').style.opacity = String(1 - ease((t - p.sprich - 2.6) / 0.3));
    g.page.wrap.style.opacity = String(ease((t - p.sprich - 2.2) / 0.6));
  };

  // ---- quatre appareils en éventail
  BAU.fan = function (g) {
    g.cards = FAN[L].map(function (f) {
      var c = el('div', 'card', SVG_GERAET[f[0]] + '<div class="t">' + esc(f[1]) + '</div><div class="h">' + esc(f[2]) + '</div>', g.el);
      css(c, { left: '315px', top: '620px' });
      return c;
    });
  };
  MAL.fan = function (g, t) {
    var p = g.plaene[0];
    var pos = [[70, 420], [560, 420], [70, 860], [560, 860]];
    g.cards.forEach(function (c, i) {
      var a = p.start + 0.3 + i * 0.12;
      var v = out((t - a) / 0.8);
      var x = lerp(315, pos[i][0], v), y = lerp(620, pos[i][1], v);
      var rot = lerp((i - 1.5) * 8, 0, v);
      // chaque appareil s'allume quand la voix le nomme
      var nenn = p.sprich + p.dauer_stimme * (0.6 + i * 0.1);
      var hi = win(t, nenn, nenn + 0.9, 0.25, 0.5);
      css(c, { left: x + 'px', top: y + 'px', opacity: String(ease((t - a) / 0.4)),
        transform: 'rotate(' + rot + 'deg) scale(' + (1 + 0.06 * hi) + ')',
        borderColor: 'rgba(201,162,39,' + (0.35 + 0.65 * hi) + ')',
        boxShadow: '0 30px 60px rgba(0,0,0,.45), 0 0 ' + (50 * hi) + 'px rgba(230,203,122,' + (0.5 * hi) + ')' });
    });
  };

  // ---- la capture réelle dans un téléphone ou un ordinateur
  function geraetBauen(g, pc) {
    var screen, sw, sh;
    if (pc) {
      var lap = el('div', 'laptop', '<div class="lid"><div class="lscreen"></div></div><div class="lbase"></div>', g.el);
      screen = lap.querySelector('.lscreen'); sw = 952; sh = 595;
      g.geraet = lap;
    } else {
      g.tel = telefon(g.el); screen = g.tel.screen; sw = 564; sh = 1180;
      g.geraet = g.tel.phone;
    }
    g.sw = sw; g.sh = sh;
    g.flaechen = {};
    var bw = pc ? 2000 : 956, bh = pc ? 1250 : 2000;
    g.plaene.forEach(function (p) {
      var s = p.v.shot;
      if (!g.flaechen[s]) g.flaechen[s] = bildFlaeche(screen, shotUrl(s, pc), bw, bh, sw);
      var f = g.flaechen[s];
      var r = txt(p.v.focus);
      if (r) {
        p._halo = el('div', 'halo', null, f.wrap);
        css(p._halo, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' });
        if (p.tap) {
          p._tap = el('div', 'tap', '<div class="ring"></div><div class="dot"></div>', f.wrap);
          css(p._tap, { left: (r[0] + r[2] / 2) + 'px', top: (r[1] + r[3] / 2) + 'px' });
        }
      }
    });
  }
  function ziel(g, p) {
    var f = g.flaechen[p.v.shot];
    var r = txt(p.v.focus);
    if (!r) return { z: 1, cx: f.bw / 2, cy: f.bh / 2 };
    // la zone montrée doit tenir en entier, avec une marge : jamais de ligne coupée
    var vh = (g.sh / g.sw) * f.bw;
    var z = Math.max(1, Math.min(p.v.zoom || 1.3, 0.92 * f.bw / r[2], 0.9 * vh / r[3]));
    return { z: z, cx: r[0] + r[2] / 2, cy: r[1] + r[3] / 2 };
  }
  function geraetMalen(g, t) {
    var cams = {}, opak = {};
    Object.keys(g.flaechen).forEach(function (s) { opak[s] = 0; });
    g.plaene.forEach(function (p, j) {
      var vor = g.plaene[j - 1];
      var gleich = vor && vor.v.shot === p.v.shot;
      var f = g.flaechen[p.v.shot];
      var ganz = { z: 1, cx: f.bw / 2, cy: f.bh / 2 };
      var von = gleich ? ziel(g, vor) : ganz;
      var bis = ziel(g, p);
      var verz = gleich ? 0.1 : 0.9;
      p._camStart = p.start + verz;
      if (t >= p.start && t < p.ende + (j === g.plaene.length - 1 ? 5 : 0)) {
        var x = ease((t - p._camStart) / 1.1);
        cams[p.v.shot] = { z: lerp(von.z, bis.z, x), cx: lerp(von.cx, bis.cx, x), cy: lerp(von.cy, bis.cy, x) };
        // fondu de la capture quand elle change
        opak[p.v.shot] = gleich ? 1 : ease((t - p.start) / 0.45);
        if (vor && !gleich && t < p.start + 0.45) {
          opak[vor.v.shot] = 1;
          cams[vor.v.shot] = ziel(g, vor);
        }
      }
      if (p._halo) {
        var hs = p._camStart + 0.75;
        p._halo.style.opacity = String(win(t, hs, p.ende, 0.4, 0.3));
        var puls = 1 + 0.03 * Math.sin((t - hs) * 4.2);
        p._halo.style.transform = 'scale(' + puls + ')';
      }
      if (p._tap) {
        var tt = Math.max(p.tap, p._camStart + 1.2);
        var vorher = clamp((t - (tt - 0.5)) / 0.5), nachher = t - tt;
        var vis = t < tt - 0.5 || nachher > 0.9 ? 0 : 1;
        p._tap.style.opacity = String(vis * (nachher > 0 ? 1 - clamp(nachher / 0.9) : ease(vorher)));
        var dot = p._tap.querySelector('.dot'), ring = p._tap.querySelector('.ring');
        var k = 1 / (g.flaechen[p.v.shot].s0 * (cams[p.v.shot] ? cams[p.v.shot].z : 1));
        dot.style.transform = 'scale(' + (k * (nachher < 0 ? lerp(1.4, 1, ease(vorher)) : lerp(0.85, 1, clamp(nachher / 0.3)))) + ')';
        ring.style.transform = 'scale(' + (k * (nachher > 0 ? 1 + 2.4 * out(nachher / 0.8) : 0.01)) + ')';
        ring.style.opacity = String(nachher > 0 ? 1 - clamp(nachher / 0.8) : 0);
      }
    });
    Object.keys(g.flaechen).forEach(function (s) {
      var f = g.flaechen[s];
      f.wrap.style.opacity = String(opak[s]);
      if (cams[s]) kamera(f, cams[s], g.sw, g.sh);
    });
    // le téléphone respire à peine
    var u = t - g.start;
    g.geraet.style.transform = 'translateY(' + (6 * Math.sin(u * 0.6)) + 'px) rotate(' + (0.4 * Math.sin(u * 0.35)) + 'deg)';
  }
  BAU.phone = function (g) { geraetBauen(g, false); };
  MAL.phone = geraetMalen;
  BAU.pc = function (g) { geraetBauen(g, true); };
  MAL.pc = geraetMalen;

  // ---- l'écran d'accueil où tombe l'icône
  BAU.home = function (g) {
    g.tel = telefon(g.el);
    var h = el('div', 'home', null, g.tel.screen);
    var slots = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 4; c++) slots.push([46 + c * 126, 130 + r * 168]);
    var frei = 9;
    slots.forEach(function (s, i) {
      if (i === frei || i > 13) return;
      var a = el('div', 'app n', null, h);
      css(a, { left: s[0] + 'px', top: s[1] + 'px', opacity: String(0.5 + 0.5 * ((i * 7) % 5) / 5) });
    });
    g.ziel = slots[frei];
    g.icon = el('div', 'josan', '<img src="../../public/icon-512.png">', h);
    g.label = el('div', 'jlabel', 'Josan', h);
    css(g.label, { left: (g.ziel[0] - 28) + 'px', top: (g.ziel[1] + 116) + 'px' });
    g.app = bildFlaeche(g.tel.screen, shotUrl('login'), 956, 2000, 564);
    kamera(g.app, { z: 1, cx: 478, cy: 1000 }, 564, 1180);
    g.tap = el('div', 'tap', '<div class="ring"></div><div class="dot"></div>', g.tel.screen);
    css(g.tap, { left: (g.ziel[0] + 52) + 'px', top: (g.ziel[1] + 52) + 'px' });
  };
  MAL.home = function (g, t) {
    var u = t - g.start;
    var fall = clamp((u - 0.6) / 0.65);
    var y = lerp(-260, g.ziel[1], out(fall));
    var sq = u > 1.25 ? 1 + 0.12 * Math.sin(Math.min(1, (u - 1.25) / 0.35) * Math.PI) * Math.exp(-(u - 1.25) * 3) : 1;
    css(g.icon, { left: g.ziel[0] + 'px', top: y + 'px', opacity: String(ease((u - 0.6) / 0.2)), transform: 'scale(' + (sq * (1 + 0.04 * Math.sin(u * 3) * clamp((u - 1.6) / 0.5))) + ')', boxShadow: '0 10px 24px rgba(0,0,0,.4), 0 0 ' + (50 * win(u, 1.25, 3.2, 0.3, 0.6)) + 'px rgba(230,203,122,.9)' });
    g.label.style.opacity = String(ease((u - 1.4) / 0.4));
    // un doigt ouvre l'app
    var tt = 3.6;
    var n = u - tt;
    g.tap.style.opacity = String(u < tt - 0.5 || n > 0.8 ? 0 : (n > 0 ? 1 - clamp(n / 0.8) : ease((u - tt + 0.5) / 0.5)));
    g.tap.querySelector('.ring').style.transform = 'scale(' + (n > 0 ? 1 + 2 * out(n / 0.7) : 0.01) + ')';
    g.tap.querySelector('.ring').style.opacity = String(n > 0 ? 1 - clamp(n / 0.7) : 0);
    var auf = ease((u - tt - 0.1) / 0.7);
    var k = lerp(104 / 564, 1, auf);
    g.app.wrap.style.opacity = String(auf);
    var cx = lerp(g.ziel[0] + 52, 282, auf), cy = lerp(g.ziel[1] + 52, 590, auf);
    g.app.wrap.parentNode && (g.app.wrap.style.transform = 'translate(' + (cx - 282 * k) + 'px,' + (cy - 590 * k) + 'px) scale(' + (g.app.s0 * k) + ')');
  };

  // ---- trois coches dorées
  BAU.checks = function (g) {
    var p = g.plaene[0];
    g.box = el('div', 'abs', '<div class="eyebrow" style="margin-bottom:80px">' + esc(WORTE[L].merken) + '</div>', g.el);
    css(g.box, { left: '90px', right: '60px', top: '520px' });
    g.rows = p.v[L].map(function (s) {
      return el('div', 'check', '<svg class="c" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="rgba(201,162,39,.12)" stroke="' + GOLD + '" stroke-width="4"/><path d="M29 52l14 14 29-31" fill="none" stroke="#E6CB7A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="70" stroke-dashoffset="70"/></svg><div class="tx">' + esc(s) + '</div>', g.box);
    });
  };
  MAL.checks = function (g, t) {
    var p = g.plaene[0];
    g.box.firstChild.style.opacity = String(ease((t - p.start) / 0.5));
    g.rows.forEach(function (r, i) {
      var a = p.sprich + p.dauer_stimme * (0.22 + 0.27 * i) - 0.15;
      r.style.opacity = String(ease((t - a) / 0.45));
      r.style.transform = 'translateX(' + (-50 * (1 - out((t - a) / 0.6))) + 'px)';
      r.querySelector('path').setAttribute('stroke-dashoffset', String(70 * (1 - ease((t - a - 0.15) / 0.5))));
    });
  };

  // ---- la fin de la semaine : les sept onglets, puis trois phrases
  BAU.finale = function (g) {
    g.tel = telefon(g.el);
    g.bild = bildFlaeche(g.tel.screen, shotUrl('plan'), 956, 2000, 564);
    kamera(g.bild, { z: 1, cx: 478, cy: 1000 }, 564, 1180);
    g.chips = D.TABS[L].map(function (name, i) {
      var c = el('div', 'chip', '<span class="ico">' + ICONS[i] + '</span>' + esc(name), g.el);
      var links = i % 2 === 0;
      css(c, { top: (300 + i * 150) + 'px' });
      if (links) c.style.left = '50px'; else c.style.right = '50px';
      c._links = links;
      return c;
    });
    var s = { de: ['Weniger Papier.', 'Weniger Suchen.', 'Mehr Überblick.'], tr: ['Daha az kağıt.', 'Daha az arama.', 'Daha fazla düzen.'] }[L];
    g.zeilen = s.map(function (z, i) {
      var e = el('div', 'serif' + (i === 2 ? ' gold' : ''), esc(z), g.el);
      css(e, { position: 'absolute', left: '0', right: '0', top: (600 + i * 170) + 'px', textAlign: 'center', font: (i === 2 ? 'italic ' : '') + '500 ' + (i === 2 ? 128 : 104) + 'px/1.1 ' + "'Palatino Linotype',Palatino,serif", opacity: 0 });
      return e;
    });
  };
  MAL.finale = function (g, t) {
    var p2 = g.plaene.filter(function (p) { return p.v.stufe === 2; })[0];
    var weg = p2 ? ease((t - p2.start) / 0.7) : 0;
    g.tel.phone.style.opacity = String(1 - weg);
    g.tel.phone.style.transform = 'scale(' + lerp(1, 0.9, weg) + ')';
    g.chips.forEach(function (c, i) {
      var a = g.start + 0.6 + i * 0.3;
      var v = out((t - a) / 0.5) * (1 - weg);
      c.style.opacity = String(v);
      c.style.transform = 'translateX(' + ((c._links ? -60 : 60) * (1 - out((t - a) / 0.5))) + 'px)';
    });
    if (p2) g.zeilen.forEach(function (z, i) {
      var a = p2.sprich + p2.dauer_stimme * (i / 3) - 0.1;
      z.style.opacity = String(ease((t - a) / 0.5));
      z.style.transform = 'translateY(' + (40 * (1 - out((t - a) / 0.7))) + 'px)';
    });
  };

  // ---- la suite
  BAU.next = function (g) {
    var s = txt(g.plaene[0].v).split(':');
    g.box = el('div', 'abs', '<div class="eyebrow">' + esc(s[0]) + '</div><div class="serif gold" style="font:italic 500 100px/1.15 \'Palatino Linotype\',Palatino,serif;margin-top:40px">' + esc((s[1] || '').trim()) + '</div>', g.el);
    css(g.box, { left: '0', right: '0', top: '760px', textAlign: 'center' });
    var logo = el('img', null, null, g.el); logo.src = '../../public/logo.png';
    css(logo, { position: 'absolute', left: '50%', top: '1180px', width: '240px', marginLeft: '-120px' });
    g.logo = logo;
  };
  MAL.next = function (g, t) {
    var u = t - g.start;
    g.box.children[0].style.opacity = String(ease(u / 0.5));
    g.box.children[1].style.opacity = String(ease((u - 0.3) / 0.6));
    g.box.children[1].style.transform = 'translateY(' + (30 * (1 - out((u - 0.3) / 0.7))) + 'px)';
    g.logo.style.opacity = String(0.85 * ease((u - 0.7) / 0.6));
  };

  // ------------------------------------------------------------ une image
  function aktuell(t) {
    var ps = TL.plaene;
    for (var i = ps.length - 1; i >= 0; i--) if (t >= ps[i].start) return ps[i];
    return ps[0];
  }

  window.zeichne = function (t) {
    // fond vivant : la brume dorée dérive lentement
    css($('#haze'), { transform: 'translate(' + (120 * Math.sin(t * 0.05)) + 'px,' + (200 * Math.sin(t * 0.037 + 1)) + 'px)' });

    groups.forEach(function (g, i) {
      var naechste = groups[i + 1];
      var fin = i === 0 ? 1 : ease((t - g.start) / 0.55);
      var fout = naechste ? 1 - ease((t - g.ende) / 0.45) : 1;
      var v = Math.min(fin, fout);
      var sichtbar = v > 0.001 && t >= g.start - 0.01;
      g.el.style.display = sichtbar ? 'block' : 'none';
      if (!sichtbar) return;
      g.el.style.opacity = String(v);
      var rein = 1 - out((t - g.start) / 0.7), raus = naechste ? ease((t - g.ende) / 0.45) : 0;
      g.el.style.transform = i === 0 ? '' : 'translateY(' + (40 * rein) + 'px) scale(' + (1 - 0.03 * rein + 0.03 * raus) + ')';
      (MAL[g.art] || function () {})(g, t);
    });

    var p = aktuell(t);
    // sous-titres : la narratrice en bas ; Emre pense en haut
    var sub = $('#sub span'), txtNow = '', subV = 0;
    var th = $('#thought'), thV = 0;
    TL.plaene.forEach(function (q) {
      if (q.who === 'e' && q.text) {
        var v = win(t, q.sprich - 0.35, q.ende - 0.15, 0.35, 0.35);
        if (v > thV) { thV = v; th.querySelector('.txt').textContent = '« ' + q.text + ' »'; }
        return;
      }
      (q.untertitel || []).forEach(function (u) {
        if (t >= u.t - 0.08 && t < u.bis + 0.1) { txtNow = u.text; subV = win(t, u.t - 0.08, u.bis, 0.12, 0.12); }
      });
    });
    sub.textContent = txtNow;
    sub.style.opacity = txtNow ? String(subV) : '0';
    th.style.opacity = String(thV);
    th.style.transform = 'translateY(' + (20 * (1 - thV)) + 'px)';

    // le mot qui reste
    var wort = $('#wort'), wv = 0, wtxt = null;
    TL.plaene.forEach(function (q) {
      var w = q.v.wort && q.v.wort[L];
      if (!w) return;
      var a = q.sprich + (q.dauer_stimme || 2) * 0.45;
      var v = win(t, a, q.ende, 0.5, 0.4);
      if (v > wv) { wv = v; wtxt = w; wort._a = a; }
    });
    if (wtxt) {
      if (wort._k !== wtxt.join('|')) { wort.innerHTML = '<b>' + esc(wtxt[0]) + '</b> <b class="gold">' + esc(wtxt[1]) + '</b>'; wort._k = wtxt.join('|'); }
      var bs = wort.querySelectorAll('b');
      bs[0].style.transform = 'translateY(' + (30 * (1 - out((t - wort._a) / 0.6))) + 'px)';
      bs[1].style.transform = 'translateY(' + (30 * (1 - out((t - wort._a - 0.2) / 0.6))) + 'px)';
      bs[1].style.opacity = String(ease((t - wort._a - 0.2) / 0.5));
    }
    wort.style.opacity = String(wv);

    // l'appareil dont on parle
    var mk = $('#marke'), mv = 0, mt = '';
    TL.plaene.forEach(function (q) {
      if (!q.v.marke) return;
      var v = win(t, q.start + 0.2, q.ende, 0.4, 0.3);
      var n = TL.plaene[q.i + 1];
      if (n && n.v.marke === q.v.marke) v = Math.max(v, t >= q.start + 0.2 && t < q.ende + 0.5 ? ease((t - q.start - 0.2) / 0.4) : 0);
      var vor = TL.plaene[q.i - 1];
      if (vor && vor.v.marke === q.v.marke && t >= q.start && t < q.ende) v = Math.max(v, 1 - ease((t - q.ende) / 0.3));
      if (v > mv) { mv = v; mt = q.v.marke; }
    });
    mk.textContent = mt;
    mk.style.opacity = String(mv);

    // horloge de la semaine, points des onglets, barre de progression
    var uhr = $('#uhr');
    if (TL.uhr) { uhr.querySelector('span').textContent = TL.uhr; uhr.style.opacity = String(ease((t - 0.8) / 0.6) * (1 - ease((t - TL.dauer + 1.6) / 0.6))); }
    // un onglet utilisé pour la première fois allume son point, pour le reste de la semaine
    var an = {};
    (D.vorLit || []).forEach(function (k) { an[k] = -99; });
    TL.plaene.forEach(function (q) { if (q.v.tab && an[q.v.tab] === undefined && t >= q.start + 0.6) an[q.v.tab] = q.start + 0.6; });
    var lit = window.__lit || 0;
    Array.prototype.forEach.call(document.querySelectorAll('#dots i'), function (d, i) {
      var seit = an[TABKEYS[i]];
      var on = lit ? i < lit : seit !== undefined;
      var neu = !lit && seit !== undefined ? 1 - clamp((t - seit) / 0.9) : 0;
      d.style.background = on ? '#C9A227' : 'rgba(201,162,39,0)';
      d.style.boxShadow = on ? '0 0 ' + (12 + 30 * neu) + 'px rgba(230,203,122,' + (0.8 + 0.2 * neu) + ')' : 'none';
      d.style.transform = 'scale(' + (1 + 0.8 * neu * Math.sin(neu * Math.PI)) + ')';
    });
    $('#dots').style.opacity = String(ease((t - 0.8) / 0.6) * (1 - ease((t - TL.dauer + 1.6) / 0.6)));
    $('#bar i').style.width = (100 * clamp(t / TL.dauer)) + '%';
    $('#bar').style.opacity = String(ease((t - 0.5) / 0.5) * (1 - ease((t - TL.dauer + 0.8) / 0.5)));

    // noir d'entrée et de sortie
    $('#schwarz').style.opacity = String(Math.max(1 - ease(t / 0.6), ease((t - TL.dauer + 0.7) / 0.7)));
  };

  window.lade = function (daten) {
    D = daten; TL = daten.timeline; L = TL.lang; ROOT = daten.root;
    document.documentElement.lang = L;
    bauen();
    var imgs = Array.prototype.slice.call(document.images);
    return Promise.all(imgs.map(function (i) { return i.decode().catch(function () { return null; }); }))
      .then(function () { return document.fonts.ready; })
      .then(function () {
        return imgs.filter(function (i) { return !i.naturalWidth; }).map(function (i) { return i.src; });
      });
  };
})();
