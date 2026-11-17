// ============================================================
//  PROJEKTIERUNG · LE PDF DU SIPLA → DES LIGNES
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 6.
//
//  Le PDF du SiPla-Workflow est un vrai PDF texte. Deux choses ne sont
//  pourtant pas du texte et se lisent ici :
//    · les cases cochées sont des IMAGES (une case vide et une case cochée,
//      répétées). Mesuré sur les deux éditions du formulaire : la case vide
//      est un cadre noir (≈ 20 % de la surface encrée), la case cochée porte
//      une croix bleue (≈ 50 %). On juge donc par la part d'encre, pas par
//      le nom de l'image, qui change à chaque page ;
//    · les pages des tableaux 2.8, 2.9 et 3.1 portent une rotation, mais leur
//      texte est horizontal dans l'espace de la page : on lit cet espace-là,
//      sans redresser.
//
//  Ce fichier ne comprend rien au contenu : il rend des lignes, chacune avec
//  ses morceaux et leur abscisse. Le sens se construit dans siplaModell.js,
//  qui est du calcul pur et porte les bancs.
//
//  pdf.js est REÇU en paramètre : l'app le charge par lib/pdfjsLaden.js
//  (une seule règle pour le worker), les bancs par la version de Node.
// ============================================================

export const KASTEN_AN = "[X]";
export const KASTEN_AUS = "[ ]";
/** Case dont la part d'encre ne tranche pas : jamais comptée comme vide. */
export const KASTEN_UNKLAR = "[?]";

/** Part d'encre au-dessus de laquelle une case est cochée, au-dessous de
 *  laquelle elle est vide. Entre les deux : douteuse, donc signalée.
 *  Exportées (16.11.2026) pour que le Lesebericht dise le seuil. */
export const ANTEIL_AN = 0.38;
export const ANTEIL_AUS = 0.30;
/** Une case mesure ≈ 9 points de côté sur la page. */
const KASTEN_MAX_PT = 14;
/** Deux morceaux sont sur la même ligne si leurs milieux diffèrent de moins. */
const ZEILE_TOLERANZ = 3.5;

function mal(m, n) {
  return [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

/** Part des pixels opaques et non blancs d'une image décodée par pdf.js. */
export function tintenAnteil(bild) {
  if (!bild || !bild.data || !bild.width || !bild.height) return null;
  const d = bild.data;
  const n = bild.width * bild.height;
  const schritt = Math.round(d.length / n);
  if (schritt !== 3 && schritt !== 4) return null;
  let tinte = 0;
  for (let k = 0; k < d.length; k += schritt) {
    const deckend = schritt === 4 ? d[k + 3] > 128 : true;
    if (deckend && (d[k] < 200 || d[k + 1] < 200 || d[k + 2] < 200)) tinte += 1;
  }
  return tinte / n;
}

/** Les pixels d'une image de pdf.js : ses octets, ou (navigateur) son bitmap peint sur un canvas réduit. */
function bildPixel(bild) {
  if (!bild || !bild.width || !bild.height) return null;
  if (bild.data) return { data: bild.data, width: bild.width, height: bild.height };
  if (bild.bitmap && typeof OffscreenCanvas === "function") {
    try {
      const k = Math.min(1, 700 / Math.max(bild.width, bild.height));
      const w = Math.max(1, Math.round(bild.width * k)); const h = Math.max(1, Math.round(bild.height * k));
      const ctx = new OffscreenCanvas(w, h).getContext("2d");
      ctx.drawImage(bild.bitmap, 0, 0, w, h);
      return { data: ctx.getImageData(0, 0, w, h).data, width: w, height: h };
    } catch { return null; }
  }
  return null;
}

/**
 * Le cadre de l'ENCRE d'une grande image (17.11.2026) : un plan de voies numérisé occupe une bande de sa
 * page, le reste est blanc. Rendu en parts (0 à 1) de la largeur et de la hauteur de l'image, origine en
 * haut à gauche. Par axe, c'est la suite de colonnes encrées la plus lourde, les blancs de moins de 9 %
 * comptés dedans (le titre du plan se tient un peu à l'écart des voies) : une marque isolée au bord
 * (perforation, pli) reste dehors. Une marge de 4 % garde ce qu'un calque non lu porterait au bord.
 * null : rien à resserrer.
 * @param {{data:Uint8Array|Uint8ClampedArray, width:number, height:number}} bild
 */
export function tintenKasten(bild) {
  if (!bild || !bild.data || !bild.width || !bild.height) return null;
  const { data: d, width: B, height: H } = bild;
  const schritt = Math.round(d.length / (B * H));
  if (schritt !== 3 && schritt !== 4) return null;
  const nx = Math.min(B, 420); const ny = Math.min(H, 420);
  const spalten = new Uint32Array(nx); const zeilen = new Uint32Array(ny);
  for (let j = 0; j < ny; j += 1) {
    const y = Math.min(H - 1, Math.floor(((j + 0.5) * H) / ny));
    for (let i = 0; i < nx; i += 1) {
      const x = Math.min(B - 1, Math.floor(((i + 0.5) * B) / nx));
      const k = (y * B + x) * schritt;
      const deckend = schritt === 4 ? d[k + 3] > 128 : true;
      if (deckend && (d[k] < 200 || d[k + 1] < 200 || d[k + 2] < 200)) { spalten[i] += 1; zeilen[j] += 1; }
    }
  }
  const lauf = (z) => {
    const luecke = Math.max(2, Math.round(z.length * 0.09));
    let best = null; let von = -1; let bis = -1; let summe = 0;
    const schliessen = () => { if (von >= 0 && (!best || summe > best.summe)) best = { von, bis, summe }; von = -1; summe = 0; };
    for (let i = 0; i < z.length; i += 1) {
      if (z[i] > 0) { if (von < 0) von = i; bis = i; summe += z[i]; }
      else if (von >= 0 && i - bis > luecke) schliessen();
    }
    schliessen();
    return best;
  };
  const sx = lauf(spalten); const sy = lauf(zeilen);
  if (!sx || !sy) return null;
  const rand = 0.04;
  const k = { x0: Math.max(0, sx.von / nx - rand), x1: Math.min(1, (sx.bis + 1) / nx + rand), y0: Math.max(0, sy.von / ny - rand), y1: Math.min(1, (sy.bis + 1) / ny + rand) };
  return k.x1 - k.x0 > 0.97 && k.y1 - k.y0 > 0.97 ? null : k;
}

/** true = cochée, false = vide, null = douteuse. */
export function kastenZustand(anteil) {
  if (anteil == null) return null;
  if (anteil >= ANTEIL_AN) return true;
  if (anteil <= ANTEIL_AUS) return false;
  return null;
}

function bildHolen(page, name, warten = 4000) {
  const lager = name.startsWith("g_") ? page.commonObjs : page.objs;
  return new Promise((fertig) => {
    const uhr = setTimeout(() => fertig(null), warten);
    try {
      lager.get(name, (o) => { clearTimeout(uhr); fertig(o); });
    } catch {
      clearTimeout(uhr);
      fertig(null);
    }
  });
}

/**
 * Des morceaux épars → des lignes, du haut de la page vers le bas.
 * Exporté pour les bancs : c'est la seule logique de ce fichier.
 * @param {Array<{x0:number,x1:number,ym:number,text:string}>} teile
 */
/** En dessous de ce nombre de lignes, la page n'est pas une page du formulaire (la plus courte en porte une vingtaine). */
export const ANLAGE_ZEILEN_MAX = 12;

/**
 * Retire les lignes faites d'une seule marque de case douteuse, sans texte.
 * @param {Array<{y:number, text:string}>} zeilen
 * @returns {{zeilen:Array, verworfen:number[]}}  `verworfen` : la hauteur de chaque ligne retirée
 */
export function ohneEinzelneKaestchen(zeilen) {
  const verworfen = [];
  // Seulement sur une page presque vide de texte (annexe, plan joint) : sur
  // une page du formulaire, une case douteuse reste signalée, même seule.
  if ((zeilen || []).length >= ANLAGE_ZEILEN_MAX) return { zeilen: zeilen || [], verworfen };
  const rest = (zeilen || []).filter((z) => {
    if (String(z.text || "").trim() !== KASTEN_UNKLAR) return true;
    verworfen.push(z.y);
    return false;
  });
  return { zeilen: rest, verworfen };
}

/** L'en-tête (« Sicherungsplan Nr. … ») et le pied (« Seite n ») du Vordruck, en points depuis le bord. */
export const VORDRUCK_RAND = Object.freeze({ oben: 70, unten: 40 });

/**
 * De combien tourner une page (sens horaire, 90 ou 270) pour lire son contenu
 * droit, d'après le nombre de lettres écrites dans chaque sens ; 0 si le
 * texte droit domine ou s'il n'y a presque rien à lire couché.
 * @param {{gerade:number, auf:number, ab:number}} lettern  `auf` : texte qui se lit de bas en haut
 */
export function inhaltDrehungVon(lettern) {
  const { gerade = 0, auf = 0, ab = 0 } = lettern || {};
  const gedreht = Math.max(auf, ab);
  if (gedreht < 20 || gedreht <= gerade) return 0;
  return auf >= ab ? 90 : 270;
}

export function zeilenBilden(teile) {
  const sortiert = [...teile].sort((a, b) => b.ym - a.ym || a.x0 - b.x0);
  const zeilen = [];
  let aktuell = null;
  for (const t of sortiert) {
    if (aktuell && Math.abs(aktuell.ym - t.ym) <= ZEILE_TOLERANZ) aktuell.teile.push(t);
    else { aktuell = { ym: t.ym, teile: [t] }; zeilen.push(aktuell); }
  }
  return zeilen.map((z) => {
    z.teile.sort((a, b) => a.x0 - b.x0);
    let text = "";
    let ende = null;
    let davor = null;
    // Une case est toujours détachée de ses voisins, des deux côtés : le
    // modèle cherche « [X] texte », même quand l'image touche la lettre.
    const istKasten = (m) => m != null && /^\[.\]$/.test(m.text);
    for (const t of z.teile) {
      if (ende != null) {
        const luecke = t.x0 - ende;
        text += luecke > 25 ? "  |  " : luecke > 0.8 || istKasten(t) || istKasten(davor) ? " " : "";
      }
      text += t.text;
      ende = Math.max(ende ?? t.x1, t.x1);
      davor = t;
    }
    return { y: Math.round(z.ym * 10) / 10, text: text.replace(/\s+$/, ""), teile: z.teile.map((t) => ({ x0: t.x0, x1: t.x1, text: t.text })) };
  });
}

/** Les réglages de pdf.js pour lire un plan. Sans `isOffscreenCanvasSupported: false` le navigateur rend des
 *  ImageBitmap, dont on ne lit pas les pixels : on veut le tableau d'octets, ici comme sous Node. */
const LESE_OPTIONEN = Object.freeze({ isOffscreenCanvasSupported: false, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 });

/** Pages demandées à la fois au même document. pdf.js les lit dans UN fil (son worker) : les demander
 *  d'avance lui évite d'attendre notre réponse entre deux pages (mesuré dans le navigateur : 21 pages en
 *  0,25 s au lieu de 0,34 s). Borné, pour ne pas garder tous les tracés d'un gros plan en mémoire à la fois. */
export const SEITEN_ZUGLEICH = 6;

/**
 * Lit un PDF de SiPla.
 * Les pages sont indépendantes : elles sont demandées à la file (au plus `SEITEN_ZUGLEICH` en cours) et le
 * résultat est rangé par numéro de page — le même, à l'octet près, que page après page.
 * Le document est refermé à la fin, lecture réussie ou non. Le worker, lui, peut être GARDÉ d'une lecture à
 * l'autre (`optionen.worker`, voir pdfWorker.js) : pdf.js en démarre sinon un neuf à chaque lecture
 * (mesuré : 0,43 s par plan), et ne le rend jamais.
 * (Mesuré aussi, et écarté : plusieurs documents ouverts sur les mêmes octets, un worker chacun — plus LENT,
 * chaque worker de plus coûte son démarrage et relit les polices.)
 * @param {object} pdfjs   le module pdf.js déjà chargé
 * @param {Uint8Array|ArrayBuffer} bytes
 * @param {{worker?: object|null, zugleich?: number}} [optionen]  le worker gardé ; le nombre de pages en cours (bancs)
 * @returns {Promise<{seiten: Array<{nr:number, breite:number, hoehe:number, drehung:number, zeilen:Array, bilder:Array, pfade:number, unklareKaestchen?:Array}>, unklareKaestchen: Array<{seite:number,x:number,y:number,ym:number,anteil:number|null}>}>}
 */
export async function siplaSeiten(pdfjs, bytes, { worker = null, zugleich = SEITEN_ZUGLEICH } = {}) {
  // Une COPIE des octets : pdf.js cède les siens à son worker, et l'appelant peut avoir à relire le même fichier.
  const daten = bytes instanceof ArrayBuffer ? new Uint8Array(bytes.slice(0)) : new Uint8Array(bytes);
  const aufgabe = pdfjs.getDocument({ data: daten, ...LESE_OPTIONEN, ...(worker ? { worker } : {}) });
  try {
    const doc = await aufgabe.promise;
    const n = doc.numPages;
    const gelesen = new Array(n);
    let naechste = 1;
    const faden = async () => {
      for (;;) {
        const nr = naechste; naechste += 1;
        if (nr > n) return;
        gelesen[nr - 1] = await seiteLesen(pdfjs, doc, nr);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(Number.isInteger(zugleich) ? zugleich : SEITEN_ZUGLEICH, n)) }, faden));
    return { seiten: gelesen.map((g) => g.blatt), unklareKaestchen: gelesen.flatMap((g) => g.unklar) };
  } finally {
    try { await aufgabe.destroy(); } catch { /* déjà refermé */ }
  }
}

/** Une page d'un plan : ses lignes, ses cases, ce qui y est dessiné. Ne dépend d'aucune autre page. */
async function seiteLesen(pdfjs, doc, nr) {
  const unklar = [];
  {
    const page = await doc.getPage(nr);
    const [x0, y0, x1, y1] = page.view;
    const teile = [];
    // Le texte et les tracés se demandent ensemble : le worker enchaîne, sans attendre notre réponse entre les deux.
    const [tc, ops] = await Promise.all([page.getTextContent(), page.getOperatorList()]);
    const lettern = { gerade: 0, auf: 0, ab: 0 };
    for (const it of tc.items) {
      const s = String(it.str || "");
      if (!s.trim()) continue;
      const [a, b, , d, e, f] = it.transform;
      // Le sens du texte : un plan de voies joint est souvent dessiné couché sur sa page.
      if (Math.abs(b) > 2 * Math.abs(a)) { if (b > 0) lettern.auf += s.trim().length; else lettern.ab += s.trim().length; } else if (a > 0) lettern.gerade += s.trim().length;
      // Texte incliné (annexes scannées, plans) : hors des lignes du formulaire.
      if (Math.abs(b) > 0.01 * Math.abs(a || 1)) continue;
      const hoehe = Math.abs(d) || it.height || 9;
      teile.push({ x0: e, x1: e + (it.width || 0), ym: f + hoehe * 0.33, text: s.replace(/\s+/g, " ").trim() });
    }

    const bilder = [];
    let pfade = 0;
    const zustand = new Map();
    const anteile = new Map();
    const seiteUnklar = [];
    let ctm = [1, 0, 0, 1, 0, 0];
    const stapel = [];
    // Le cadre de ce qui est DESSINÉ (tracés et grandes images), repère des formulaires incorporés compris,
    // hors en-tête et pied du Vordruck : il dit où est le plan sur sa page, et s'il y est couché.
    let voll = [1, 0, 0, 1, 0, 0];
    const vollStapel = [];
    const kasten = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, n: 0 };
    // 17.11.2026 : le cadre des seules IMAGES de la page. Un plan de voies collé comme image y tient au plus
    // juste ; le cadre de tout le dessin, lui, s'élargit des marques de perforation et des traits isolés.
    const bildKasten = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    let bildDrehung = 0; let bildFlaeche = 0;
    // La découpe du formulaire incorporé en cours (son BBox, dans le repère de la page) : ce qui est tracé
    // hors d'elle n'est pas peint — un plan posé hors de sa découpe laisse une page blanche, pas un dessin.
    let schnitt = null;
    const schnittStapel = [];
    const merke = (ax, ay, bx, by, bild = false) => {
      if (schnitt) {
        const [cx, dx, cy, dy] = [Math.max(Math.min(ax, bx), schnitt.x0), Math.min(Math.max(ax, bx), schnitt.x1), Math.max(Math.min(ay, by), schnitt.y0), Math.min(Math.max(ay, by), schnitt.y1)];
        if (cx > dx || cy > dy) return;
        ax = cx; bx = dx; ay = cy; by = dy;
      }
      let lx = Math.min(ax, bx) - x0; let rx = Math.max(ax, bx) - x0; let uy = Math.min(ay, by) - y0; let oy = Math.max(ay, by) - y0;
      const B = x1 - x0; const H = y1 - y0;
      if (!(rx > lx || oy > uy) || rx - lx > 0.97 * B && oy - uy > 0.97 * H) return;            // rien, ou le cadre de la page (découpe)
      // Une grande image (le plan collé) peut mordre sur l'en-tête : elle est ramenée dans la page, pas écartée.
      if (bild) { lx = Math.max(0, lx); rx = Math.min(B, rx); uy = Math.max(VORDRUCK_RAND.unten, uy); oy = Math.min(H - VORDRUCK_RAND.oben, oy); if (rx - lx < 40 || oy - uy < 40) return; }
      if (oy > H - VORDRUCK_RAND.oben || uy < VORDRUCK_RAND.unten || lx < 0 || rx > B) return;      // en-tête, pied, hors page
      kasten.x0 = Math.min(kasten.x0, lx); kasten.x1 = Math.max(kasten.x1, rx); kasten.y0 = Math.min(kasten.y0, uy); kasten.y1 = Math.max(kasten.y1, oy); kasten.n += bild ? 3 : 1;
    };
    const merkeBild = (ax, ay, bx, by) => {
      const lx = Math.max(0, Math.min(ax, bx) - x0); const rx = Math.min(x1 - x0, Math.max(ax, bx) - x0);
      const uy = Math.max(VORDRUCK_RAND.unten, Math.min(ay, by) - y0); const oy = Math.min(y1 - y0 - VORDRUCK_RAND.oben, Math.max(ay, by) - y0);
      if (rx - lx < 40 || oy - uy < 40) return;
      bildKasten.x0 = Math.min(bildKasten.x0, lx); bildKasten.x1 = Math.max(bildKasten.x1, rx); bildKasten.y0 = Math.min(bildKasten.y0, uy); bildKasten.y1 = Math.max(bildKasten.y1, oy);
    };
    const ecke = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    for (let i = 0; i < ops.fnArray.length; i += 1) {
      const fn = ops.fnArray[i];
      const arg = ops.argsArray[i];
      if (fn === pdfjs.OPS.save) vollStapel.push(voll);
      else if (fn === pdfjs.OPS.restore) voll = vollStapel.pop() || voll;
      else if (fn === pdfjs.OPS.transform) voll = mal(voll, arg);
      else if (fn === pdfjs.OPS.paintFormXObjectBegin) {
        vollStapel.push(voll); schnittStapel.push(schnitt);
        if (arg && arg[0] && arg[0].length === 6) voll = mal(voll, Array.from(arg[0]));
        const bb = arg && arg[1] && arg[1].length === 4 ? Array.from(arg[1]) : null;
        if (bb && bb.every(Number.isFinite)) {
          const e = [ecke(voll, bb[0], bb[1]), ecke(voll, bb[2], bb[1]), ecke(voll, bb[0], bb[3]), ecke(voll, bb[2], bb[3])];
          const neu = { x0: Math.min(...e.map((q) => q[0])), x1: Math.max(...e.map((q) => q[0])), y0: Math.min(...e.map((q) => q[1])), y1: Math.max(...e.map((q) => q[1])) };
          schnitt = schnitt ? { x0: Math.max(schnitt.x0, neu.x0), x1: Math.min(schnitt.x1, neu.x1), y0: Math.max(schnitt.y0, neu.y0), y1: Math.min(schnitt.y1, neu.y1) } : neu;
        }
      } else if (fn === pdfjs.OPS.paintFormXObjectEnd) { voll = vollStapel.pop() || voll; schnitt = schnittStapel.pop() || null; }
      else if (fn === pdfjs.OPS.constructPath && arg && arg[0] !== pdfjs.OPS.endPath && arg[2] && arg[2].length === 4) {
        const [ax, ay] = ecke(voll, arg[2][0], arg[2][1]); const [bx, by] = ecke(voll, arg[2][2], arg[2][3]);
        merke(ax, ay, bx, by);
      } else if (fn === pdfjs.OPS.paintImageXObject) {
        const [ax, ay] = ecke(voll, 0, 0); const [bx, by] = ecke(voll, 1, 1);
        // Une image d'un point étirée sur la page (le calque vide d'une annexe sans plan) n'est pas un dessin.
        const punkte = (Number(arg && arg[1]) || 0) * (Number(arg && arg[2]) || 0);
        if ((Math.abs(bx - ax) > 40 || Math.abs(by - ay) > 40) && !(punkte > 0 && punkte < 64)) {
          merke(ax, ay, bx, by, true);
          // Une image qui tient la page (un plan numérisé) : seule sa part encrée compte pour le cadre du plan.
          // Une image illisible ici (un calque que pdf.js ne rend pas hors du navigateur) n'élargit pas le cadre trouvé.
          const gross = Math.abs(bx - ax) * Math.abs(by - ay) > 0.5 * (x1 - x0) * (y1 - y0);
          const pixel = gross ? bildPixel(await bildHolen(page, arg[0], 700)) : null;
          const tinte = pixel ? tintenKasten(pixel) : null;
          if (tinte) { const [cx, cy] = ecke(voll, tinte.x0, 1 - tinte.y1); const [dx, dy] = ecke(voll, tinte.x1, 1 - tinte.y0); merkeBild(cx, cy, dx, dy); }
          else if (!gross || pixel) merkeBild(ax, ay, bx, by);
          // La plus grande image dit le sens du plan : collée tournée, son axe des x monte ou descend.
          const flaeche = Math.abs(bx - ax) * Math.abs(by - ay);
          if (flaeche > bildFlaeche) { bildFlaeche = flaeche; bildDrehung = Math.abs(voll[1]) > 2 * Math.abs(voll[0]) ? (voll[1] > 0 ? 90 : 270) : 0; }
        }
      }
      if (fn === pdfjs.OPS.save) stapel.push(ctm);
      else if (fn === pdfjs.OPS.restore) ctm = stapel.pop() || ctm;
      else if (fn === pdfjs.OPS.transform) ctm = mal(ctm, arg);
      else if (fn === pdfjs.OPS.constructPath) pfade += 1;
      else if (fn === pdfjs.OPS.paintImageXObject) {
        const name = arg[0];
        const w = Math.abs(ctm[0]) || Math.abs(ctm[1]);
        const h = Math.abs(ctm[3]) || Math.abs(ctm[2]);
        const klein = w <= KASTEN_MAX_PT && h <= KASTEN_MAX_PT && w > 4 && h > 4;
        if (!klein) {
          if (w > 40 || h > 40) bilder.push({ x: ctm[4], y: ctm[5], breite: w, hoehe: h });
          continue;
        }
        if (!zustand.has(name)) {
          const anteil = tintenAnteil(await bildHolen(page, name));
          zustand.set(name, kastenZustand(anteil));
          anteile.set(name, anteil);
        }
        const an = zustand.get(name);
        if (an == null) {
          // Ce qui a été vu, pour le Lesebericht : la part d'encre (null =
          // image illisible) et le milieu de la case, à comparer aux lignes.
          const roh = anteile.get(name);
          const fall = { seite: nr, x: Math.round(ctm[4]), y: Math.round(ctm[5]), ym: Math.round((ctm[5] + h / 2) * 10) / 10, anteil: roh == null ? null : Math.round(roh * 1000) / 1000 };
          unklar.push(fall);
          seiteUnklar.push(fall);
        }
        teile.push({ x0: ctm[4], x1: ctm[4] + w, ym: ctm[5] + h / 2, text: an == null ? KASTEN_UNKLAR : an ? KASTEN_AN : KASTEN_AUS });
      }
    }
    // Une case du formulaire partage toujours sa ligne avec son libellé. Une
    // petite image SEULE sur sa ligne (un pictogramme d'un plan joint) n'en
    // est pas une : elle ne compte ni comme ligne ni comme case douteuse.
    const { zeilen: zeilenDerSeite, verworfen } = ohneEinzelneKaestchen(zeilenBilden(teile));
    for (const y of verworfen) {
      for (const liste of [seiteUnklar, unklar]) {
        const k = liste.findIndex((f) => f.seite === nr && Math.abs(f.ym - y) < 2);
        if (k >= 0) liste.splice(k, 1);
      }
    }
    const blatt = { nr, breite: x1 - x0, hoehe: y1 - y0, drehung: page.rotate || 0, zeilen: zeilenDerSeite, bilder, pfade };
    // 16.11.2026 (Lesebericht) : champ NEUF, présent seulement s'il y a une
    // case douteuse sur la page — siplaModell(…, { mitLesung }) le relie aux lignes.
    if (seiteUnklar.length) blatt.unklareKaestchen = seiteUnklar;
    // 17.11.2026 : champ NEUF, présent seulement quand le contenu de la page est couché — de combien la
    // tourner (sens horaire) pour le lire droit. Sert au Lageplan repris sur le Projektierungsblatt.
    const gezeichnet = kasten.n >= 3 && kasten.x1 - kasten.x0 > 60 && kasten.y1 - kasten.y0 > 60
      ? { x0: Math.round(kasten.x0), y0: Math.round(kasten.y0), x1: Math.round(kasten.x1), y1: Math.round(kasten.y1) } : null;
    if (gezeichnet) blatt.inhaltKasten = gezeichnet;
    // Champ NEUF (17.11.2026), présent seulement quand des images tiennent une vraie part du dessin : leur cadre.
    const bB = bildKasten.x1 - bildKasten.x0; const bH = bildKasten.y1 - bildKasten.y0;
    if (gezeichnet && bB > 100 && bH > 100 && bB * bH >= 0.2 * (gezeichnet.x1 - gezeichnet.x0) * (gezeichnet.y1 - gezeichnet.y0)) {
      blatt.bildKasten = { x0: Math.round(bildKasten.x0), y0: Math.round(bildKasten.y0), x1: Math.round(bildKasten.x1), y1: Math.round(bildKasten.y1) };
    }
    // Sans texte couché lisible : un dessin nettement plus haut que large sur sa page est un plan couché.
    const gedreht = inhaltDrehungVon(lettern) || bildDrehung || (gezeichnet && lettern.gerade < 400 && gezeichnet.y1 - gezeichnet.y0 > 1.25 * (gezeichnet.x1 - gezeichnet.x0) ? 90 : 0);
    if (gedreht) blatt.inhaltDrehung = gedreht;
    return { blatt, unklar };
  }
}
