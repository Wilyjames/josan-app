// ============================================================
//  PROJEKTIERUNG · LA PLACE DES ÉTIQUETTES DU DESSIN (pur)
//
//  Le propriétaire, 17.11.2026, devant la capture du Lageplan : des
//  étiquettes écrites l'une sur l'autre, des textes coupés au bord, le même
//  homme dessiné deux fois. Trois règles, les mêmes pour l'écran
//  (components/LageplanZeichnung.jsx) et pour le PDF (lageplanPdf.js) :
//
//    1. UN SYMBOLE PAR CHOSE. Un symbole fixe de la feuille (Beginn der
//       Annäherungsstrecke, Warngeber, Zentrale) ne se trace pas quand un
//       symbole posé (palette ou « automatisch einzeichnen ») dit la même
//       chose : le poste posé au même km remplace le Beginn, les Warngeber
//       posés remplacent les deux Warngeber fixes, la Zentrale posée
//       remplace la Zentrale fixe. Rien n'est effacé du dessin gardé : c'est
//       seulement ce qui se peint.
//    2. CHAQUE ÉTIQUETTE CHERCHE UNE PLACE LIBRE : du côté opposé à la voie
//       d'abord, puis de l'autre, à droite, à gauche, plus loin. Une place
//       est libre si elle ne touche ni un symbole, ni une étiquette déjà
//       posée, ni les cotes et les points de référence.
//    3. RIEN NE SORT DE L'IMAGE : une étiquette longue près d'un bord se
//       décale.
//
//  Aucune de ces règles ne change un km, une place de symbole ou une donnée
//  du dossier : seules les étiquettes bougent.
// ============================================================
import { kmText } from "./schema.js";
import { OBJEKT_ART, etikettBreite, freieObjekte, hausSymbol } from "./lageplan.js";

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const istLinie = (o) => Array.isArray(o.stuecke) || o.art === OBJEKT_ART.ARBEITSSTELLE || o.art === OBJEKT_ART.ANNAEHERUNG;
/** Le sigle écrit sous un symbole fixe (le Beginn porte le sien, pris à la feuille). */
export const FEST_KURZ = Object.freeze({ [OBJEKT_ART.WARNGEBER]: "WG", [OBJEKT_ART.ZENTRALE]: "Zentrale" });
/** Où s'écrit la longueur d'une ligne, en unités du dessin à partir de son milieu : au-dessus de la bande de la zone
 *  (sans mordre dessus), sous une Annäherungsstrecke. La même place à l'écran, dans le PDF et pour les obstacles. */
export const METER_VERSATZ = Object.freeze({ zone: -0.8, linie: 0.85 });
/** Deux km sont « le même endroit » à un mètre près. */
const GLEICHER_KM = 0.0015;

/**
 * Le symbole fixe `o` est-il remplacé par un symbole posé ?
 * @param {object} o     un objet de zeichnen() (art, km)
 * @param {Array} frei   freieObjekte(zeichnung)
 */
export function ersetztDurchFrei(o, frei) {
  if (!o || !Array.isArray(frei) || !frei.length) return false;
  if (o.art === OBJEKT_ART.WARNGEBER) return frei.some((f) => f.art === OBJEKT_ART.WARNGEBER);
  if (o.art === OBJEKT_ART.ZENTRALE) return frei.some((f) => f.art === OBJEKT_ART.ZENTRALE);
  if (o.art === OBJEKT_ART.BEGINN) {
    return endlich(o.km) && frei.some((f) => (f.art === OBJEKT_ART.POSTEN_HFE || f.art === OBJEKT_ART.EINSCHALTPUNKT) && endlich(f.km) && Math.abs(f.km - o.km) <= GLEICHER_KM);
  }
  return false;
}

const schneidet = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) * Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
/** La boîte d'une étiquette centrée sur cx, de ligne de base y (gras, 0,62 unité, liseré compris). */
const etikettBox = (cx, y, b, e) => ({ x1: cx - b / 2 - e * 0.1, x2: cx + b / 2 + e * 0.1, y1: y - e * 0.62, y2: y + e * 0.2 });

/**
 * Pose les étiquettes l'une après l'autre, chacune à la première place libre.
 * @param {Array<{key:string, x:number, y:number, halbB:number, halbH:number, text:string, oben?:boolean}>} eintraege
 *        symboles (centre, demi-largeur, demi-hauteur en pixels de l'image) et leur texte ; `oben` : dessus d'abord
 * @param {number} e      l'unité du dessin
 * @param {{breite:number, hoehe:number}} bild
 * @param {Array<{x1:number,y1:number,x2:number,y2:number}>} [hindernisse]  ce qui est déjà écrit (cotes, points de référence)
 * @returns {Map<string,{x:number,y:number}>}  milieu et ligne de base de chaque étiquette
 */
export function etikettenSetzen(eintraege, e, bild, hindernisse = []) {
  const ort = new Map();
  const symbole = eintraege.map((s) => ({ key: s.key, x1: s.x - s.halbB, x2: s.x + s.halbB, y1: s.y - s.halbH, y2: s.y + s.halbH }));
  const belegt = [...hindernisse];
  for (const s of eintraege) {
    if (!s.text) continue;
    const b = etikettBreite(s.text) * e;
    const rand = b / 2 + e * 0.3;
    const klemmX = (cx) => (bild.breite > 2 * rand ? Math.min(bild.breite - rand, Math.max(rand, cx)) : bild.breite / 2);
    const klemmY = (y) => Math.min(bild.hoehe - e * 0.3, Math.max(e * 0.8, y));
    const unten = (k) => [s.x, s.y + s.halbH + (1.0 + 0.85 * k) * e];
    const oben = (k) => [s.x, s.y - s.halbH - (0.3 + 0.85 * k) * e];
    const rechts = (dy) => [s.x + s.halbB + e * 0.45 + b / 2, s.y + e * 0.22 + dy * e];
    const links = (dy) => [s.x - s.halbB - e * 0.45 - b / 2, s.y + e * 0.22 + dy * e];
    const [erst, zweit] = s.oben ? [oben, unten] : [unten, oben];
    const kandidaten = [erst(0), zweit(0), rechts(0), links(0), erst(1), zweit(1), rechts(0.9), links(0.9), rechts(-0.9), links(-0.9),
      erst(2), zweit(2), rechts(1.8), links(1.8), rechts(-1.8), links(-1.8), erst(3), zweit(3), erst(4), zweit(4)];
    let beste = null;
    for (const [cx0, y0] of kandidaten) {
      const cx = klemmX(cx0);
      const y = klemmY(y0);
      const box = etikettBox(cx, y, b, e);
      let flaeche = 0;
      for (const h of symbole) flaeche += schneidet(box, h);
      for (const h of belegt) flaeche += schneidet(box, h);
      if (!beste || flaeche < beste.flaeche) beste = { cx, y, box, flaeche };
      if (flaeche === 0) break;
    }
    ort.set(s.key, { x: beste.cx, y: beste.y });
    belegt.push(beste.box);
  }
  return ort;
}

/**
 * Ce qui se peint d'un dessin, et où s'écrit chaque étiquette.
 * @param {object} stand  rendu par zeichnen()
 * @param {{breite:number, hoehe:number}} bild
 * @param {{mitBildern?:boolean}} [wahl]  `mitBildern` : les images de la maison sont là (écran : une fois chargées ; PDF : toujours)
 * @returns {{fest:Array, frei:Array, postenGesetzt:boolean, haus:Map<string,object|null>, text:Map<string,string>, ort:Map<string,{x:number,y:number}>}}
 *          clés : « o:<id> » pour un symbole fixe, « f:<id> » pour un symbole posé
 */
export function dessinPlan(stand, bild, wahl = {}) {
  const mitBildern = wahl.mitBildern !== false;
  const e = stand.einheit;
  const r = e * 0.72;
  const frei = freieObjekte(stand.zeichnung);
  const postenGesetzt = frei.some((o) => o.art === OBJEKT_ART.POSTEN_HFE);
  const fest = (stand.objekte || []).filter((o) => !istLinie(o) && o.sichtbar && endlich(o.x) && endlich(o.y) && !ersetztDurchFrei(o, frei));
  const haus = new Map();
  const text = new Map();
  const eintraege = [];
  const eintrag = (key, o, hs, wort, oben) => {
    haus.set(key, hs);
    text.set(key, wort);
    eintraege.push({ key, x: o.x, y: o.y, halbB: hs ? (hs.breite * e) / 2 : r, halbH: hs ? (hs.hoehe * e) / 2 : r, text: wort, oben });
  };
  for (const o of fest) {
    const hs = mitBildern ? hausSymbol(o, { postenGesetzt }) : null;
    const anker = o.anker && endlich(o.anker.y) ? o.anker : { x: o.x, y: o.y };
    const wort = o.art === OBJEKT_ART.BEGINN ? (hs && o.kuerzel ? `${o.kuerzel} · km ${kmText(o.km)}` : `km ${kmText(o.km)}`)
      : FEST_KURZ[o.art] || [o.kuerzel || o.name || o.art || o.id, endlich(o.km) ? `km ${kmText(o.km)}` : null].filter(Boolean).join(" · ");
    // du côté opposé à la voie : le trait fin ne barre pas l'étiquette
    eintrag(`o:${o.id}`, o, hs, wort, anker.y >= o.y);
  }
  for (const o of frei) eintrag(`f:${o.id}`, o, mitBildern ? hausSymbol(o) : null, o.etikett || o.kuerzel || "", false);

  // Ce qui est déjà écrit à place fixe : les cotes des lignes, les points de référence et leur km.
  const hindernisse = [];
  for (const o of (stand.objekte || []).filter(istLinie)) {
    if (!o.sichtbar || o.meter == null || !endlich(o.x) || !endlich(o.y)) continue;
    const zone = o.art === OBJEKT_ART.ARBEITSSTELLE;
    hindernisse.push(etikettBox(o.x, o.y + (zone ? METER_VERSATZ.zone : METER_VERSATZ.linie) * e, etikettBreite(`${o.meter} m`) * e, e));
  }
  // Ce qui est TRACÉ : la voie calée (le tireté), la bande de la zone et les Annäherungsstrecken. Une étiquette ne
  // s'écrit pas dessus (remarque de la coordinatrice, 17.11.2026 : « km … chevauche le trait tireté »).
  const entlang = (punkte, halb) => {
    for (let i = 0; i + 1 < (punkte || []).length; i += 1) {
      const a = punkte[i]; const b = punkte[i + 1];
      if (!endlich(a.x) || !endlich(a.y) || !endlich(b.x) || !endlich(b.y) || b.sprung) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (e * 0.9)));
      for (let k = 0; k <= n; k += 1) {
        const x = a.x + ((b.x - a.x) * k) / n; const y = a.y + ((b.y - a.y) * k) / n;
        hindernisse.push({ x1: x - e * 0.45, x2: x + e * 0.45, y1: y - halb, y2: y + halb });
      }
    }
  };
  for (const o of (stand.objekte || []).filter(istLinie)) if (o.sichtbar) for (const s of o.stuecke || []) entlang(s.punkte, o.art === OBJEKT_ART.ARBEITSSTELLE ? e * 0.3 : e * 0.14);
  if (stand.eichung) for (const zeile of stand.eichung.zeilen || [stand.eichung.punkte]) entlang(zeile, e * 0.1);
  const referenzen = (stand.zeichnung && stand.zeichnung.referenzen) || [];
  referenzen.forEach((p, i) => {
    if (!endlich(p.x) || !endlich(p.y)) return;
    hindernisse.push({ x1: p.x - e * 0.7, x2: p.x + e * 0.7, y1: p.y - e * 0.7, y2: p.y + e * 0.7 });
    const wort = p.km == null ? `${i + 1} · km ?` : `${i + 1} · km ${kmText(p.km)}`;
    hindernisse.push(etikettBox(Math.min(bild.breite - e * 3, Math.max(e * 3, p.x)), p.y < e * 2 ? p.y + e * 1.5 : p.y - e * 0.95, etikettBreite(wort) * e, e));
  });
  return { fest, frei, postenGesetzt, haus, text, ort: etikettenSetzen(eintraege, e, bild, hindernisse) };
}
