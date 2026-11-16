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

/** true = cochée, false = vide, null = douteuse. */
export function kastenZustand(anteil) {
  if (anteil == null) return null;
  if (anteil >= ANTEIL_AN) return true;
  if (anteil <= ANTEIL_AUS) return false;
  return null;
}

function bildHolen(page, name) {
  const lager = name.startsWith("g_") ? page.commonObjs : page.objs;
  return new Promise((fertig) => {
    const uhr = setTimeout(() => fertig(null), 4000);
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

/**
 * Lit un PDF de SiPla.
 * @param {object} pdfjs   le module pdf.js déjà chargé
 * @param {Uint8Array|ArrayBuffer} bytes
 * @returns {Promise<{seiten: Array<{nr:number, breite:number, hoehe:number, drehung:number, zeilen:Array, bilder:Array, pfade:number, unklareKaestchen?:Array}>, unklareKaestchen: Array<{seite:number,x:number,y:number,ym:number,anteil:number|null}>}>}
 */
export async function siplaSeiten(pdfjs, bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    // Sans cela le navigateur rend des ImageBitmap, dont on ne lit pas les
    // pixels : on veut le tableau d'octets, ici comme sous Node.
    isOffscreenCanvasSupported: false,
    useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0,
  }).promise;
  const seiten = [];
  const unklar = [];
  for (let nr = 1; nr <= doc.numPages; nr += 1) {
    const page = await doc.getPage(nr);
    const [x0, y0, x1, y1] = page.view;
    const teile = [];
    const tc = await page.getTextContent();
    for (const it of tc.items) {
      const s = String(it.str || "");
      if (!s.trim()) continue;
      const [a, b, , d, e, f] = it.transform;
      // Texte incliné (annexes scannées, plans) : hors des lignes du formulaire.
      if (Math.abs(b) > 0.01 * Math.abs(a || 1)) continue;
      const hoehe = Math.abs(d) || it.height || 9;
      teile.push({ x0: e, x1: e + (it.width || 0), ym: f + hoehe * 0.33, text: s.replace(/\s+/g, " ").trim() });
    }

    const ops = await page.getOperatorList();
    const bilder = [];
    let pfade = 0;
    const zustand = new Map();
    const anteile = new Map();
    const seiteUnklar = [];
    let ctm = [1, 0, 0, 1, 0, 0];
    const stapel = [];
    for (let i = 0; i < ops.fnArray.length; i += 1) {
      const fn = ops.fnArray[i];
      const arg = ops.argsArray[i];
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
    seiten.push(blatt);
  }
  return { seiten, unklareKaestchen: unklar };
}
