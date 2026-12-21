// ============================================================
//  PROJEKTIERUNG · LE TEXTE BARRÉ D'UN PDF (calcul pur, sans pdf.js)
//
//  Une « Berichtigung » de Betra (DB InfraGO) est la Betra réécrite : ce qui
//  ne vaut plus y est BARRÉ, ce qui le remplace est en gras souligné, juste
//  à côté. Le texte extrait d'un PDF ne dit pas ce qui est barré : « 08.03.
//  2026 09.03.2026 » se lit comme deux dates. Le trait, lui, est dessiné :
//  un rectangle fin, rempli, à mi-hauteur des lettres (le souligné passe
//  SOUS la ligne de base).
//
//  Ce fichier relit la liste d'opérateurs d'une page (pdf.js
//  `getOperatorList()`), y retrouve la place exacte de CHAQUE caractère
//  (largeur du glyphe, corps, espacements, matrices) et les traits fins, et
//  retire d'un morceau de texte les caractères barrés. Trois règles :
//    · un caractère est barré si le trait couvre son milieu ;
//    · le texte barré disparaît comme s'il n'avait jamais eu de largeur : ce
//      qui le suit sur la ligne se rapproche d'autant (le remplaçant touche
//      alors ce qui précédait, « 16./17.02. » + « 2026 ») ;
//    · un morceau dont les caractères ne se retrouvent pas un à un dans les
//      glyphes n'est PAS touché : il sort « unsicher », et celui qui lit
//      décide (betraLesen.js ne reprend alors que le numéro).
// ============================================================

const IDENT = [1, 0, 0, 1, 0, 0];
/** m1 appliquée d'abord, puis m2 (convention PDF : [a b c d e f]). */
const mal = (m1, m2) => [
  m1[0] * m2[0] + m1[1] * m2[2], m1[0] * m2[1] + m1[1] * m2[3],
  m1[2] * m2[0] + m1[3] * m2[2], m1[2] * m2[1] + m1[3] * m2[3],
  m1[4] * m2[0] + m1[5] * m2[2] + m2[4], m1[4] * m2[1] + m1[5] * m2[3] + m2[5],
];
const punkt = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const liste = (x) => (Array.isArray(x) ? x : x && typeof x.length === "number" ? Array.from(x) : []);

/** Épaisseur maximale d'un trait, en part du corps ; et la bande où un trait BARRE (au-dessus de la ligne de base). */
export const STRICH = Object.freeze({
  dickeMax: 0.2, bandVon: 0.15, bandBis: 0.6, laengeMin: 1,
  // Un trait qui barre est couvert de lettres : un filet de tableau dépasse son texte de partout.
  deckungMin: 0.7,
  // Une branche de croix : au moins 40 points dans les deux sens ; deux branches se recouvrent à 60 % au moins.
  kreuzMin: 40, kreuzDeckung: 0.6,
});

/**
 * Les caractères d'une page, chacun à sa place, et ses traits fins horizontaux.
 * @param {{fnArray:number[], argsArray:any[]}} ol  `page.getOperatorList()`
 * @param {object} OPS  `pdfjs.OPS`
 * @returns {{glyphen:Array<{c:string, x0:number, x1:number, y:number, groesse:number}>,
 *   striche:Array<{x0:number, x1:number, y:number, dicke:number}>}}  coordonnées de la page (points PDF)
 */
export function glyphenUndStriche(ol, OPS) {
  const glyphen = [];
  const striche = [];
  const diagonalen = [];
  if (!ol || !ol.fnArray || !OPS) return { glyphen, striche, diagonalen };
  const name = {};
  for (const [k, v] of Object.entries(OPS)) name[v] = k;
  let ctm = IDENT;
  const stapel = [];
  let tm = IDENT; let tlm = IDENT;
  let groesse = 0; let zeichenAbstand = 0; let wortAbstand = 0; let hSkala = 1; let leading = 0; let hub = 0;
  const FUELLEN = new Set(["fill", "eoFill", "fillStroke", "eoFillStroke", "closeFillStroke", "closeEOFillStroke", "stroke", "closeStroke"]);

  const pfad = (args, danach) => {
    // pdf.js ≥ 4 : [op, [coords], [x0, y0, x1, y1]] ; l'opération de peinture est dans args[0].
    const op = zahl(args && args[0]) ? name[args[0]] : danach;
    if (!FUELLEN.has(op)) return;
    const bb = liste(args && args[2]);
    if (bb.length !== 4 || !bb.every(zahl)) return;
    const [ax, ay] = punkt(ctm, bb[0], bb[1]); const [bx, by] = punkt(ctm, bb[2], bb[3]);
    const x0 = Math.min(ax, bx); const x1 = Math.max(ax, bx); const y0 = Math.min(ay, by); const y1 = Math.max(ay, by);
    // Un seul segment oblique et long : une branche d'une croix qui annule un bloc (tableau barré en X).
    const k = liste(liste(args[1])[0]);
    if (k.length === 6 && k[0] === 0 && k[3] === 1 && x1 - x0 >= STRICH.kreuzMin && y1 - y0 >= STRICH.kreuzMin) {
      const [px, py] = punkt(ctm, k[1], k[2]); const [qx, qy] = punkt(ctm, k[4], k[5]);
      diagonalen.push({ x0, x1, y0, y1, steigt: (qx - px) * (qy - py) > 0 });
      return;
    }
    if (x1 - x0 < STRICH.laengeMin || y1 - y0 > 3) return;      // ni un point, ni une surface
    striche.push({ x0, x1, y: (y0 + y1) / 2, dicke: y1 - y0 });
  };

  const zeigen = (teile) => {
    const m = mal(tm, ctm);
    // Texte incliné ou retourné : hors lecture.
    const gerade = Math.abs(m[1]) < 0.01 * Math.abs(m[0] || 1) && m[0] > 0;
    const skala = Math.hypot(m[0], m[1]);
    let x = 0;
    for (const g of liste(teile)) {
      if (zahl(g)) { x -= (g / 1000) * groesse * hSkala; continue; }
      if (!g || typeof g !== "object") continue;
      const breite = zahl(g.width) ? g.width : 0;
      const vor = (breite / 1000) * groesse * hSkala;
      const c = typeof g.unicode === "string" ? g.unicode : "";
      if (gerade && c) {
        const [x0, y] = punkt(m, x, hub); const [x1] = punkt(m, x + vor, hub);
        glyphen.push({ c, x0, x1, y, groesse: Math.abs(groesse) * skala });
      }
      x += vor + (zeichenAbstand + (g.isSpace ? wortAbstand : 0)) * hSkala;
    }
    tm = mal([1, 0, 0, 1, x, 0], tm);
  };

  for (let i = 0; i < ol.fnArray.length; i += 1) {
    const f = name[ol.fnArray[i]];
    const a = ol.argsArray[i] || [];
    switch (f) {
      case "save": stapel.push({ ctm, groesse, zeichenAbstand, wortAbstand, hSkala, leading, hub }); break;
      case "restore": { const s = stapel.pop(); if (s) ({ ctm, groesse, zeichenAbstand, wortAbstand, hSkala, leading, hub } = s); break; }
      // Un formulaire incorporé (tableau collé) : son repère vaut jusqu'à sa fin.
      case "paintFormXObjectBegin": {
        stapel.push({ ctm, groesse, zeichenAbstand, wortAbstand, hSkala, leading, hub });
        const t = liste(a[0]);
        if (t.length === 6 && t.every(zahl)) ctm = mal(t, ctm);
        break;
      }
      case "paintFormXObjectEnd": { const e = stapel.pop(); if (e) ({ ctm, groesse, zeichenAbstand, wortAbstand, hSkala, leading, hub } = e); break; }
      case "transform": { const t = liste(a.length === 1 ? a[0] : a); if (t.length === 6 && t.every(zahl)) ctm = mal(t, ctm); break; }
      case "beginText": tm = IDENT; tlm = IDENT; break;
      case "setFont": groesse = zahl(a[1]) ? a[1] : groesse; break;
      case "setCharSpacing": zeichenAbstand = zahl(a[0]) ? a[0] : 0; break;
      case "setWordSpacing": wortAbstand = zahl(a[0]) ? a[0] : 0; break;
      case "setHScale": hSkala = zahl(a[0]) ? a[0] / 100 : 1; break;
      case "setLeading": leading = zahl(a[0]) ? -a[0] : 0; break;
      case "setTextRise": hub = zahl(a[0]) ? a[0] : 0; break;
      case "setTextMatrix": { const t = liste(a.length === 1 ? a[0] : a); if (t.length === 6 && t.every(zahl)) { tm = t; tlm = t; } break; }
      case "moveText": tlm = mal([1, 0, 0, 1, a[0] || 0, a[1] || 0], tlm); tm = tlm; break;
      case "setLeadingMoveText": leading = a[1] || 0; tlm = mal([1, 0, 0, 1, a[0] || 0, a[1] || 0], tlm); tm = tlm; break;
      case "nextLine": tlm = mal([1, 0, 0, 1, 0, leading], tlm); tm = tlm; break;
      case "showText": zeigen(a[0]); break;
      case "showSpacedText": zeigen(a[0]); break;
      case "constructPath": pfad(a, name[ol.fnArray[i + 1]]); break;
      default: break;
    }
  }
  return { glyphen, striche, diagonalen };
}

/**
 * Marque les caractères barrés : le trait est fin pour leur corps, passe dans
 * la bande au-dessus de la ligne de base et couvre leur milieu.
 * @param {Array} [diagonalen]  les branches de croix de `glyphenUndStriche()`
 * @returns {{gestrichen:number, einzelneDiagonalen:number}}  caractères marqués (`g.gestrichen = true`) ;
 *   une branche oblique SANS sa jumelle ne barre rien et se compte : celui qui lit ne peut pas conclure.
 */
export function gestricheneMarkieren(glyphen, striche, diagonalen = []) {
  let n = 0;
  const liste_ = glyphen || [];
  const nimm = (g) => { if (!g.gestrichen) { g.gestrichen = true; n += 1; } };
  for (const s of striche || []) {
    const unter = liste_.filter((g) => g.groesse > 0 && s.dicke <= STRICH.dickeMax * g.groesse
      && s.y >= g.y + STRICH.bandVon * g.groesse && s.y <= g.y + STRICH.bandBis * g.groesse
      && (g.x0 + g.x1) / 2 >= s.x0 - 0.05 && (g.x0 + g.x1) / 2 <= s.x1 + 0.05);
    if (!unter.length) continue;
    const gedeckt = unter.reduce((m, g) => m + Math.max(0, Math.min(g.x1, s.x1) - Math.max(g.x0, s.x0)), 0);
    if (gedeckt < STRICH.deckungMin * (s.x1 - s.x0)) continue;      // filet de tableau, pas un trait sur du texte
    unter.forEach(nimm);
  }
  // Les croix : deux branches de pentes opposées sur le même bloc annulent tout ce qu'il contient.
  const d = diagonalen || [];
  let einzeln = 0;
  const gepaart = new Set();
  for (let i = 0; i < d.length; i += 1) {
    for (let j = i + 1; j < d.length; j += 1) {
      if (d[i].steigt === d[j].steigt) continue;
      const x0 = Math.max(d[i].x0, d[j].x0); const x1 = Math.min(d[i].x1, d[j].x1);
      const y0 = Math.max(d[i].y0, d[j].y0); const y1 = Math.min(d[i].y1, d[j].y1);
      if (x1 <= x0 || y1 <= y0) continue;
      const flaeche = (q) => (q.x1 - q.x0) * (q.y1 - q.y0);
      const schnitt = (x1 - x0) * (y1 - y0);
      if (schnitt < STRICH.kreuzDeckung * flaeche(d[i]) || schnitt < STRICH.kreuzDeckung * flaeche(d[j])) continue;
      gepaart.add(i); gepaart.add(j);
      const bx0 = Math.min(d[i].x0, d[j].x0); const bx1 = Math.max(d[i].x1, d[j].x1);
      const by0 = Math.min(d[i].y0, d[j].y0); const by1 = Math.max(d[i].y1, d[j].y1);
      for (const g of liste_) {
        const mx = (g.x0 + g.x1) / 2; const my = g.y + 0.3 * g.groesse;
        if (mx >= bx0 && mx <= bx1 && my >= by0 && my <= by1) nimm(g);
      }
    }
  }
  for (let i = 0; i < d.length; i += 1) if (!gepaart.has(i)) einzeln += 1;
  return { gestrichen: n, einzelneDiagonalen: einzeln };
}

const glatt = (s) => String(s || "").normalize("NFKC").replace(/\s+/g, "");

/**
 * Un morceau de texte (un « item » de `getTextContent()`) sans ses caractères
 * barrés. Les glyphes de la page doivent déjà être marqués.
 * @param {{text:string, x0:number, x1:number, y:number}} teil  `y` = ligne de base
 * @param {Array} glyphen
 * @returns {{text:string, entfernt:number, unsicher:boolean, roheEnde:number}}
 *   `roheEnde` : la fin du dernier caractère gardé, avant tout glissement.
 */
export function ohneGestrichenes(teil, glyphen) {
  const roh = String(teil.text || "");
  const eigene = (glyphen || []).filter((g) => Math.abs(g.y - teil.y) <= Math.max(0.6, 0.12 * g.groesse)
    && (g.x0 + g.x1) / 2 >= teil.x0 - 0.6 && (g.x0 + g.x1) / 2 <= teil.x1 + 0.6).sort((a, b) => a.x0 - b.x0);
  if (!eigene.some((g) => g.gestrichen)) return { text: roh, entfernt: 0, unsicher: false, roheEnde: teil.x1 };
  // Les caractères du morceau et ceux des glyphes, un à un (blancs à part).
  const zeichen = [];
  for (const g of eigene) for (const c of glatt(g.c)) zeichen.push({ c, g });
  const ziel = [...roh.normalize("NFKC")];
  let zi = 0;
  let aus = "";
  let entfernt = 0;
  for (const ch of ziel) {
    if (/\s/.test(ch)) { aus += ch; continue; }
    const z = zeichen[zi];
    if (!z || z.c !== ch) return { text: roh, entfernt: 0, unsicher: true, roheEnde: teil.x1 };
    zi += 1;
    if (z.g.gestrichen) entfernt += 1; else aus += ch;
  }
  if (zi !== zeichen.length) return { text: roh, entfernt: 0, unsicher: true, roheEnde: teil.x1 };
  // La fin BRUTE du morceau : son dernier caractère gardé (le glissement se fait ensuite, pour toute la ligne).
  const bleiben = eigene.filter((g) => !g.gestrichen && glatt(g.c));
  const letzter = bleiben[bleiben.length - 1];
  return { text: aus.replace(/\s+/g, " ").trim(), entfernt, unsicher: false, roheEnde: letzter ? letzter.x1 : teil.x0 };
}

/**
 * Les morceaux d'une page, sans leur texte barré, et rapprochés : ce qui
 * suit une étendue barrée sur la même ligne glisse à gauche de sa largeur.
 * @param {Array<{text:string, x0:number, x1:number, y:number, ym:number}>} teile
 * @param {Array} glyphen  déjà marqués
 * @returns {{teile:Array, entfernt:number, unsicher:number, stellen:number}}
 */
export function teileBereinigen(teile, glyphen) {
  let entfernt = 0;
  let unsicher = 0;
  const neu = [];
  for (const t of teile || []) {
    const r = ohneGestrichenes(t, glyphen);
    if (r.unsicher) { unsicher += 1; neu.push({ ...t }); continue; }
    entfernt += r.entfernt;
    if (r.entfernt && !r.text) continue;                       // morceau entièrement barré
    neu.push({ ...t, text: r.text, x1: r.entfernt ? Math.max(t.x0, r.roheEnde) : t.x1 });
  }
  // Les passages barrés : des étendues d'un seul tenant sur une ligne, blancs barrés compris (une date, un mot, une ligne).
  const luecken = gestricheneBereiche(glyphen);
  const stellen = luecken.length;
  if (!luecken.length) return { teile: neu, entfernt, unsicher, stellen };
  // Glissement : chaque bord d'un morceau recule de la somme des étendues barrées qui le précèdent sur sa ligne.
  const weg = (x, y) => luecken.reduce((n, l) => (Math.abs(l.y - y) <= 0.6 && l.x1 <= x + 0.6 ? n + (l.x1 - l.x0) : n), 0);
  const verschoben = neu.map((t) => ({ ...t, x0: t.x0 - weg(t.x0, t.y), x1: t.x1 - weg(t.x1, t.y) }));
  return { teile: verschoben, entfernt, unsicher, stellen };
}

/**
 * Les étendues barrées d'une page : caractères barrés voisins sur la même
 * ligne de base, réunis. Une étendue COLLÉE à ce qui la précède (« 21.02. »
 * + « 2025 » barré) avale le blanc qui la suit : son remplaçant (« 2026 »)
 * prend sa place, collé lui aussi. Précédée d'un blanc, elle le garde.
 */
export function gestricheneBereiche(glyphen) {
  const aus = [];
  const alle = glyphen || [];
  const barre = alle.filter((g) => g.gestrichen).sort((a, b) => b.y - a.y || a.x0 - b.x0);
  for (const g of barre) {
    const letzte = aus[aus.length - 1];
    if (letzte && Math.abs(letzte.y - g.y) <= 0.6 && g.x0 - letzte.x1 <= 0.3 * g.groesse + 0.5) letzte.x1 = Math.max(letzte.x1, g.x1);
    else aus.push({ x0: g.x0, x1: g.x1, y: g.y, groesse: g.groesse });
  }
  const schwarz = alle.filter((g) => !g.gestrichen && glatt(g.c));
  for (const l of aus) {
    const zeile = schwarz.filter((g) => Math.abs(g.y - l.y) <= 0.6);
    const haftet = zeile.some((g) => g.x1 <= l.x0 + 0.3 && l.x0 - g.x1 <= 0.8);
    if (!haftet) continue;
    const danach = zeile.filter((g) => g.x0 >= l.x1 - 0.3).sort((p, q) => p.x0 - q.x0)[0];
    if (danach && danach.x0 - l.x1 <= l.groesse) l.x1 = Math.max(l.x1, danach.x0);
  }
  return aus;
}
