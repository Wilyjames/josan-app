// ============================================================
//  PROJEKTIERUNG · LE DESSIN SUR LE VRAI PLAN DE VOIES (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 7 (« Calage »).
//  Demande du propriétaire (16.11.2026) : le module trace la Projektierung
//  sur le plan réel — la page de Lageplan jointe au Sicherungsplan —, plus
//  seulement sur le schéma synthétique de schema.js.
//
//  POURQUOI UN CALAGE. Un Lageplan est une image : rien n'y dit où tombe le
//  km 12,345. Le planificateur pose donc des points de référence (« ici, c'est
//  le km 12,3 ») et le module en déduit le reste. Deux points : une droite.
//  Trois points ou plus : une ligne brisée, parce que la voie tourne et que
//  l'échelle d'un plan n'est pas la même partout.
//
//  CE QUE LE MODULE NE PRÉTEND PAS. Le calage ne vaut que ce que valent les
//  points : entre deux points on interpole, au-delà on prolonge TOUT DROIT le
//  dernier tronçon, et chaque objet ainsi placé le dit (`extrapoliert`). Un
//  Beginn der Annäherungsstrecke tombe le plus souvent HORS du plan : il n'est
//  alors pas inventé dans l'image, il se dessine au bord, là où la voie sort,
//  avec une flèche et son km. Avec trois points ou plus, un tronçon dont
//  l'échelle s'écarte des autres est signalé : calage douteux.
//
//  UN OBJET DÉPLACÉ GARDE SON KM. Le planificateur peut pousser un symbole
//  pour dégager une étiquette du plan : ce décalage est SEULEMENT GRAPHIQUE.
//  Le km de l'objet vient de la feuille (logic.js) et ne change jamais ici ;
//  l'ancre sur la voie reste rendue, pour que l'écran relie les deux.
//
//  Ce fichier ne dessine rien, ne connaît ni React ni pdf.js, et ne porte
//  aucun texte d'écran : seulement des codes, que l'écran met en phrases
//  (components/LageplanZeichnung.jsx). Le rendu de la page du PDF en image
//  est à part, dans lageplanBild.js, parce qu'il lui faut un canvas.
//
//  Les codes sortent de la table LAGEPLAN_CODE et non de chaînes écrites sur
//  place : ce sont des refus et des alertes de DESSIN, pas des alertes de
//  plan ; leurs phrases vivent avec l'écran du dessin, et le banc
//  lageplan.test.js vérifie que chacun en a une.
// ============================================================

export const LAGEPLAN_CODE = Object.freeze({
  // — refus : rien ne se calcule
  BILD_FEHLT: "bild_fehlt",
  BILD_ANDERES_FORMAT: "bild_anderes_format",
  ZU_WENIG_PUNKTE: "zu_wenig_punkte",
  PUNKT_UNGUELTIG: "punkt_ungueltig",
  KM_UNGUELTIG: "km_ungueltig",
  KM_DOPPELT: "km_doppelt",
  PUNKT_DOPPELT: "punkt_doppelt",
  KM_NICHT_MONOTON: "km_nicht_monoton",
  PUNKT_UNBEKANNT: "punkt_unbekannt",
  OBJEKT_UNBEKANNT: "objekt_unbekannt",
  VERSATZ_UNGUELTIG: "versatz_ungueltig",
  BLATT_KM_FEHLT: "blatt_km_fehlt",
  ZIELBREITE_UNGUELTIG: "zielbreite_ungueltig",
  SEITE_UNBEKANNT: "seite_unbekannt",
  LEINWAND_FEHLT: "leinwand_fehlt",
  DATEI_LEER: "datei_leer",
  PDF_UNLESBAR: "pdf_unlesbar",
  // — alertes : le dessin sort, avec sa réserve
  PUNKT_OHNE_KM: "punkt_ohne_km",
  PUNKT_AUSSERHALB_BILD: "punkt_ausserhalb_bild",
  MASSSTAB_UNGEPRUEFT: "massstab_ungeprueft",
  MASSSTAB_ABWEICHUNG: "massstab_abweichung",
  MASSSTAB_UNEINHEITLICH: "massstab_uneinheitlich",
  ARBEITSSTELLE_AUSSERHALB: "arbeitsstelle_ausserhalb",
  BEGINN_AUSSERHALB: "beginn_ausserhalb",
  OBJEKT_NICHT_IM_BILD: "objekt_nicht_im_bild",
  EXTRAPOLIERT: "extrapoliert",
  EINSCHALTUNG_FEHLT: "einschaltung_fehlt",
  ANNAEHERUNG_PASST_NICHT: "annaeherung_passt_nicht",
  // — objets libres (posés à la main ou par lageplanAuto.js)
  FREI_UNBEKANNT: "freies_objekt_unbekannt",
  FREI_UNGUELTIG: "freies_objekt_ungueltig",
  AUTO_VERALTET: "auto_objekte_veraltet",
});
const C = LAGEPLAN_CODE;

export const OBJEKT_ART = Object.freeze({
  ARBEITSSTELLE: "arbeitsstelle", ANNAEHERUNG: "annaeherung", BEGINN: "beginn", WARNGEBER: "warngeber", ZENTRALE: "zentrale",
  // Objets LIBRES (zeichnung.objekte) : Handschalter, poste avec HFE, point
  // d'enclenchement, limite du Warnbereich. Warngeber et Zentrale existent aussi en libre.
  HANDSCHALTER: "handschalter", POSTEN_HFE: "posten_hfe", EINSCHALTPUNKT: "einschaltpunkt", WARNBEREICH_GRENZE: "warnbereich_grenze",
});

/** Les arts qu'un objet libre peut porter (palette et pose automatique). */
export const FREI_ARTEN = Object.freeze(["handschalter", "posten_hfe", "einschaltpunkt", "warnbereich_grenze", "warngeber", "zentrale"]);

export const OBJEKT_ID = Object.freeze({
  ARBEITSSTELLE: "arbeitsstelle", AS_LINKS: "as_links", AS_RECHTS: "as_rechts",
  BEGINN_LINKS: "beginn_links", BEGINN_RECHTS: "beginn_rechts",
  WARNGEBER_LINKS: "warngeber_links", WARNGEBER_RECHTS: "warngeber_rechts", ZENTRALE: "zentrale",
});
const ALLE_IDS = new Set(Object.values(OBJEKT_ID));

/** Ce que le dessin écrit au Beginn der Annäherungsstrecke, selon ce qui
 *  déclenche le signal. COPIE de la table KUERZEL de schema.js, qui ne
 *  l'exporte pas : les deux doivent rester identiques. */
export const KUERZEL = Object.freeze({ handschalter: "HFE", technisch: "TD", posten: "Sipo" });

/**
 * Les symboles de la feuille de la maison dans le dessin (ordre du propriétaire, 17.11.2026 :
 * « exactement avec les mêmes symboles ») : hauteur en unités du dessin, largeur par rapport à
 * la hauteur (les proportions des images de symbolBilder.js — un banc les compare).
 */
export const HAUS_SYMBOL = Object.freeze({
  zfs: Object.freeze({ hoehe: 2.5, verhaeltnis: 87 / 147 }),
  wg: Object.freeze({ hoehe: 2.05, verhaeltnis: 82 / 128 }),
  zp: Object.freeze({ hoehe: 1.95, verhaeltnis: 92 / 125 }),
});

/**
 * Le symbole de la maison que porte un objet du dessin : le poste avec son émetteur (Beginn
 * der Annäherungsstrecke tenu par un homme, HFE ou Sipo ; poste libre), le Warngeber, la Zentrale.
 * null : l'objet garde sa forme tracée (détection technique, Handschalter, point, limite).
 * `wahl.postenGesetzt` : le dessin porte déjà le poste comme symbole posé (pose automatique ou
 * palette) — le Beginn garde alors son cercle au sigle, pour que l'homme ne soit pas dessiné deux fois.
 * @returns {{bild:"zfs"|"wg"|"zp", hoehe:number, breite:number}|null}  en unités du dessin
 */
export function hausSymbol(o, wahl = {}) {
  if (!o) return null;
  const bild = o.art === OBJEKT_ART.POSTEN_HFE ? "zfs"
    : o.art === OBJEKT_ART.BEGINN ? (!wahl.postenGesetzt && (o.kuerzel === KUERZEL.handschalter || o.kuerzel === KUERZEL.posten) ? "zfs" : null)
      : o.art === OBJEKT_ART.WARNGEBER ? "wg" : o.art === OBJEKT_ART.ZENTRALE ? "zp" : null;
  if (!bild) return null;
  const m = HAUS_SYMBOL[bild];
  return { bild, hoehe: m.hoehe, breite: Math.round(m.hoehe * m.verhaeltnis * 1000) / 1000 };
}

/** Largeur estimée d'une étiquette du dessin (gras, 0,62 unité de haut), en unités du dessin. */
export const etikettBreite = (text) => String(text || "").length * 0.37;

/** Écart d'échelle (m par pixel) au-delà duquel un tronçon est signalé. */
export const MASSSTAB_TOLERANZ = 0.15;
/** Deux points de référence plus proches que cela, en pixels, sont le même. */
const MIN_ABSTAND_PX = 1;
/** Un changement de rangée : la rangée suivante est à au moins tant d'unités du dessin à côté de la précédente. */
const ZEILEN_ABSTAND_MIN = 3;
/** Au-delà d'une fois la longueur calée, le prolongement est dit « lointain ». */
const EXTRAPOLATION_WEIT = 1;
/** Écart toléré, en mètres, entre la longueur écrite et les deux km d'un côté. */
const AS_TOLERANZ_M = 1;
/** Largeur maximale rendue : un canvas plus grand ne se peint pas partout. */
export const ZIELBREITE_MAX = 4000;

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const hatMass = (bild) => Boolean(bild) && endlich(bild.breite) && endlich(bild.hoehe) && bild.breite > 0 && bild.hoehe > 0;
const zwischen = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, km: a.km + (b.km - a.km) * t });
const mittelwert = (liste) => { const s = [...liste].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const verhaeltnis = (a, b) => Math.max(a, b) / Math.min(a, b) - 1;

/** Un point est-il dans l'image (bords compris) ? `null` sans dimensions. */
export function imBild(punkt, bild) {
  if (!hatMass(bild) || !punkt || !endlich(punkt.x) || !endlich(punkt.y)) return null;
  return punkt.x >= 0 && punkt.y >= 0 && punkt.x <= bild.breite && punkt.y <= bild.hoehe;
}

/** L'unité du dessin, en pixels de l'image : symboles et écarts en dépendent,
 *  pour qu'un plan rendu en 3000 px ne porte pas des symboles de fourmi. */
export function einheit(bild) {
  return hatMass(bild) ? Math.max(8, Math.round(Math.max(bild.breite, bild.hoehe) / 50)) : 8;
}

/** « 12,345 », « 12.345 », « km 12,3 » → 12.345 ; tout le reste → null. */
export function kmLesen(text) {
  if (endlich(text)) return text;
  const t = String(text ?? "").trim().replace(/^km\s*/i, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

// ────────────────────────────────────────────────────────────
//  LE CALAGE
// ────────────────────────────────────────────────────────────

/** Le contrôle d'échelle : chaque tronçon contre les autres. Avec deux
 *  tronçons, chacun se compare à l'autre (on ne sait pas lequel est faux) ;
 *  à partir de trois, chacun se compare à la médiane de tous, qu'un seul
 *  point mal posé ne déplace pas. Une dérive lente, où aucun tronçon ne sort
 *  de la médiane mais où les extrêmes s'écartent, est dite à part. */
function massstabPruefen(abschnitte) {
  if (abschnitte.length < 2) return [{ code: C.MASSSTAB_UNGEPRUEFT }];
  const werte = abschnitte.map((a) => a.mProPx);
  const mitte = mittelwert(werte);
  const hinweise = [];
  abschnitte.forEach((a, i) => {
    const bezug = abschnitte.length === 2 ? werte[1 - i] : mitte;
    const abweichung = verhaeltnis(a.mProPx, bezug);
    a.abweichung = abweichung;
    if (abweichung > MASSSTAB_TOLERANZ) hinweise.push({ code: C.MASSSTAB_ABWEICHUNG, abschnitt: i, kmVon: a.kmVon, kmBis: a.kmBis, abweichung });
  });
  const spanne = verhaeltnis(Math.max(...werte), Math.min(...werte));
  if (!hinweise.length && spanne > MASSSTAB_TOLERANZ) hinweise.push({ code: C.MASSSTAB_UNEINHEITLICH, abweichung: spanne });
  return hinweise;
}

/**
 * Le calage : des points de référence → km ↔ point de l'image.
 *
 * Les points se rangent PAR KM, quel que soit l'ordre des clics : la ligne
 * brisée les relie dans cet ordre. « Km non monotones le long de la ligne »
 * se lit alors sur la géométrie : si la ligne rebrousse chemin à un sommet
 * (elle tourne de 90° ou plus), un km est mal saisi ou un point mal posé.
 * Une vraie courbe de plus de 90° entre deux points demande un point de plus.
 *
 * Un point sans km (posé, pas encore renseigné) est ignoré et compté.
 *
 * LE PLAN EN PLUSIEURS RANGÉES (17.11.2026). Un plan de voies long se dessine
 * en deux rangées : la voie finit à droite de la rangée du haut et reprend, au
 * MÊME km, à gauche de la rangée du bas. Deux points qui portent le même km à
 * deux endroits écartés disent ce changement de rangée (`sprung`) : la ligne
 * ne les relie pas, rien ne se trace entre eux, et chaque rangée garde son
 * échelle. Pour que ce ne soit jamais une faute de saisie prise pour un plan,
 * il faut un point avant et un point après, deux rangées qui vont dans le même
 * sens, et la seconde nettement à côté de la première ; sinon « km_doppelt ».
 *
 * @param {Array<{x:number,y:number,km:number|null}>} referenzen
 * @param {{breite:number,hoehe:number}} [bild]  pour dire ce qui sort de l'image
 * @returns le calage, ou un refus {fehler, …} — jamais un calage deviné
 */
export function eichung(referenzen, bild) {
  const roh = Array.isArray(referenzen) ? referenzen : [];
  const offen = [];
  const punkte = [];
  for (let index = 0; index < roh.length; index += 1) {
    const r = roh[index];
    if (!r || !endlich(r.x) || !endlich(r.y)) return { fehler: C.PUNKT_UNGUELTIG, index };
    if (r.km == null) { offen.push(index); continue; }
    if (!endlich(r.km)) return { fehler: C.KM_UNGUELTIG, index };
    punkte.push({ x: r.x, y: r.y, km: r.km, index });
  }
  if (punkte.length < 2) return { fehler: C.ZU_WENIG_PUNKTE, anzahl: punkte.length, offen: offen.length };
  punkte.sort((a, b) => a.km - b.km);

  // Les changements de rangée : `spruenge` tient l'indice du point qui FINIT une rangée.
  const spruenge = new Set();
  const weg = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);
  for (let i = 0; i + 1 < punkte.length; i += 1) {
    if (punkte[i].km !== punkte[i + 1].km) continue;
    const doppelt = { fehler: C.KM_DOPPELT, km: punkte[i].km, indizes: [punkte[i].index, punkte[i + 1].index] };
    if (i === 0 || i + 2 >= punkte.length || punkte[i + 2].km === punkte[i].km) return doppelt;
    const vor = punkte[i - 1];
    const nach = punkte[i + 2];
    // Lequel des deux finit la rangée d'avant ? Celui qui laisse les deux rangées les plus longues.
    let [erst, zweit] = [punkte[i], punkte[i + 1]];
    if (weg(vor, zweit) + weg(erst, nach) > weg(vor, erst) + weg(zweit, nach)) [erst, zweit] = [zweit, erst];
    const r1 = { x: erst.x - vor.x, y: erst.y - vor.y };
    const r2 = { x: nach.x - zweit.x, y: nach.y - zweit.y };
    const l1 = Math.hypot(r1.x, r1.y);
    const l2 = Math.hypot(r2.x, r2.y);
    if (l1 < MIN_ABSTAND_PX || l2 < MIN_ABSTAND_PX) return doppelt;
    const daneben = Math.abs((zweit.x - vor.x) * r1.y - (zweit.y - vor.y) * r1.x) / l1;
    if (r1.x * r2.x + r1.y * r2.y <= 0 || daneben < ZEILEN_ABSTAND_MIN * einheit(bild)) return doppelt;
    punkte[i] = erst;
    punkte[i + 1] = zweit;
    spruenge.add(i);
  }
  /** La rangée de chaque point de référence (0 = la première). */
  let rang = 0;
  if (spruenge.size) punkte.forEach((p, i) => { p.zeile = rang; if (spruenge.has(i)) rang += 1; });

  const abschnitte = [];
  for (let i = 0; i + 1 < punkte.length; i += 1) {
    const a = punkte[i];
    const b = punkte[i + 1];
    const laengePx = Math.hypot(b.x - a.x, b.y - a.y);
    if (laengePx < MIN_ABSTAND_PX) return { fehler: C.PUNKT_DOPPELT, indizes: [a.index, b.index] };
    if (spruenge.has(i)) { abschnitte.push({ von: a, bis: b, kmVon: a.km, kmBis: b.km, laengePx, meter: 0, mProPx: null, tx: 0, ty: 0, sprung: true }); continue; }
    const meter = (b.km - a.km) * 1000;
    abschnitte.push({ von: a, bis: b, kmVon: a.km, kmBis: b.km, laengePx, meter, mProPx: meter / laengePx, tx: (b.x - a.x) / laengePx, ty: (b.y - a.y) / laengePx });
  }
  for (let i = 0; i + 1 < abschnitte.length; i += 1) {
    const s = abschnitte[i];
    const t = abschnitte[i + 1];
    if (s.sprung || t.sprung) continue;
    if (s.tx * t.tx + s.ty * t.ty <= 0) return { fehler: C.KM_NICHT_MONOTON, km: s.kmBis, index: s.bis.index };
  }
  const strecken = abschnitte.filter((a) => !a.sprung);

  // Le côté « positif » d'un décalage latéral : vers le HAUT de l'image (vers
  // la gauche pour une voie verticale), fixé une fois sur la corde de la ligne
  // pour qu'un symbole ne saute pas d'un côté à l'autre d'un tronçon au suivant.
  const erster = punkte[0];
  const letzter = punkte[punkte.length - 1];
  // (sur un plan en rangées, la corde se prend rangée par rangée : le retour à la ligne ne compte pas)
  const cx = spruenge.size ? strecken.reduce((x, a) => x + (a.bis.x - a.von.x), 0) : letzter.x - erster.x;
  const cy = spruenge.size ? strecken.reduce((y, a) => y + (a.bis.y - a.von.y), 0) : letzter.y - erster.y;
  const seite = cx > 0 ? 1 : cx < 0 ? -1 : cy > 0 ? -1 : 1;
  for (const a of abschnitte) { a.nx = a.ty * seite; a.ny = -a.tx * seite; }

  const kmVon = erster.km;
  const kmBis = letzter.km;
  const meter = (kmBis - kmVon) * 1000;
  const laengePx = strecken.reduce((s, a) => s + a.laengePx, 0);
  const letzterIndex = abschnitte.length - 1;
  const abschnittVon = (km) => {
    if (km <= kmVon) return 0;
    if (km >= kmBis) return letzterIndex;
    return abschnitte.findIndex((a) => km <= a.kmBis);
  };

  /** km → point. Hors des points de référence, le dernier tronçon est
   *  prolongé tout droit, à son échelle : c'est dit dans `extrapoliert`. */
  function kmZuPunkt(km) {
    if (!endlich(km)) return { fehler: C.KM_UNGUELTIG };
    const i = abschnittVon(km);
    const a = abschnitte[i];
    const t = (km - a.kmVon) / (a.kmBis - a.kmVon);
    const punkt = { x: a.von.x + (a.bis.x - a.von.x) * t, y: a.von.y + (a.bis.y - a.von.y) * t };
    const ueberM = km < kmVon ? (kmVon - km) * 1000 : km > kmBis ? (km - kmBis) * 1000 : 0;
    return { ...punkt, km, abschnitt: i, extrapoliert: ueberM > 0, extrapoliertM: ueberM, imBild: imBild(punkt, bild) };
  }

  /** point → km : le pied de la perpendiculaire sur la ligne. `abstandPx`
   *  dit à quelle distance de la ligne le point se trouvait. */
  function punktZuKm(punkt) {
    if (!punkt || !endlich(punkt.x) || !endlich(punkt.y)) return { fehler: C.PUNKT_UNGUELTIG };
    let beste = null;
    abschnitte.forEach((a, i) => {
      if (a.sprung) return;
      let t = ((punkt.x - a.von.x) * a.tx + (punkt.y - a.von.y) * a.ty) / a.laengePx;
      if (i > 0) t = Math.max(0, t);
      if (i < letzterIndex) t = Math.min(1, t);
      const fx = a.von.x + (a.bis.x - a.von.x) * t;
      const fy = a.von.y + (a.bis.y - a.von.y) * t;
      const abstandPx = Math.hypot(punkt.x - fx, punkt.y - fy);
      if (!beste || abstandPx < beste.abstandPx) beste = { km: a.kmVon + (a.kmBis - a.kmVon) * t, abstandPx, abschnitt: i, x: fx, y: fy, mProPx: a.mProPx };
    });
    return { ...beste, extrapoliert: beste.km < kmVon || beste.km > kmBis };
  }

  /** La normale de la voie à un km : le sens d'un décalage latéral positif.
   *  À un sommet, la bissectrice, allongée pour que la parallèle reste à
   *  distance constante des deux tronçons. */
  function normaleBei(km) {
    const i = abschnittVon(km);
    const a = abschnitte[i];
    const nachbar = km === a.kmBis && i < letzterIndex ? abschnitte[i + 1] : km === a.kmVon && i > 0 ? abschnitte[i - 1] : null;
    if (!nachbar || nachbar.sprung) return { nx: a.nx, ny: a.ny, tx: a.tx, ty: a.ty };
    const sx = a.nx + nachbar.nx;
    const sy = a.ny + nachbar.ny;
    const f = 2 / (sx * sx + sy * sy);
    return { nx: sx * f, ny: sy * f, tx: a.tx, ty: a.ty };
  }

  /** La voie entre deux km, dans l'ordre demandé : les deux bouts et, entre
   *  eux, les points de référence traversés. Chaque point porte son km. */
  function pfad(kmA, kmB) {
    const klein = Math.min(kmA, kmB);
    const gross = Math.max(kmA, kmB);
    if (!spruenge.size) {
      const innen = punkte.filter((p) => p.km > klein && p.km < gross).map((p) => ({ x: p.x, y: p.y, km: p.km }));
      const a = kmZuPunkt(klein);
      const b = kmZuPunkt(gross);
      const liste = [{ x: a.x, y: a.y, km: klein }, ...innen, { x: b.x, y: b.y, km: gross }];
      return kmA <= kmB ? liste : liste.reverse();
    }
    // En rangées : chaque point porte sa rangée ; le premier point d'une autre rangée porte `sprung`,
    // et linieKappen ne trace rien jusqu'à lui. Un km de changement de rangée finit la rangée d'avant
    // quand il termine le chemin, et commence la suivante quand il l'ouvre.
    const rangVon = (km, anfang) => [...spruenge].filter((i) => (anfang ? punkte[i].km <= km : punkte[i].km < km)).length;
    const beginn = [...spruenge].map((i) => punkte[i + 1]).find((p) => p.km === klein) || kmZuPunkt(klein);
    const ende = kmZuPunkt(gross);
    const liste = [
      { x: beginn.x, y: beginn.y, km: klein, zeile: rangVon(klein, true) },
      ...punkte.filter((p) => p.km > klein && p.km < gross).map((p) => ({ x: p.x, y: p.y, km: p.km, zeile: p.zeile })),
      { x: ende.x, y: ende.y, km: gross, zeile: rangVon(gross, false) },
    ];
    if (kmA > kmB) liste.reverse();
    return liste.map((p, i) => { const { zeile, ...rest } = p; return i > 0 && liste[i - 1].zeile !== zeile ? { ...rest, sprung: true } : rest; });
  }

  const hinweise = massstabPruefen(strecken);
  if (offen.length) hinweise.push({ code: C.PUNKT_OHNE_KM, anzahl: offen.length, indizes: offen });
  const draussen = punkte.filter((p) => imBild(p, bild) === false).map((p) => p.index);
  if (draussen.length) hinweise.push({ code: C.PUNKT_AUSSERHALB_BILD, indizes: draussen });

  return {
    punkte, abschnitte, kmVon, kmBis, meter, laengePx, mProPx: meter / laengePx,
    // Les rangées du plan, chacune avec ses points (une seule sur un plan d'un seul tenant).
    zeilen: spruenge.size ? Array.from({ length: rang + 1 }, (_, z) => punkte.filter((p) => p.zeile === z)) : [punkte],
    massstabGeprueft: strecken.length > 1, offen: offen.length,
    kmZuPunkt, punktZuKm, normaleBei, pfad, hinweise,
  };
}

/** Le km d'un point cliqué, arrondi à ce que le calage sait dire : au mètre
 *  si un pixel vaut moins d'un mètre, à la dizaine de mètres au-dessous de
 *  dix, et ainsi de suite. Jamais plus fin que le mètre. */
export function kmGerundet(km, mProPx) {
  if (!endlich(km) || !endlich(mProPx) || mProPx <= 0) return null;
  // Le « − 1e-9 » : un pixel qui vaut 1,0000000000000002 m vaut un mètre.
  const schrittM = Math.max(1, 10 ** Math.ceil(Math.log10(mProPx) - 1e-9));
  const stellen = Math.max(0, 3 - Math.round(Math.log10(schrittM)));
  return { km: Math.round((km * 1000) / schrittM) * schrittM / 1000, schrittM, stellen };
}

// ────────────────────────────────────────────────────────────
//  CE QUI SORT DE L'IMAGE
// ────────────────────────────────────────────────────────────

/** La part [t0, t1] d'un trait qui tient dans l'image (Liang–Barsky), ou null. */
function strichKappen(a, b, bild) {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const rand = (p, q) => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return rand(-dx, a.x) && rand(dx, bild.breite - a.x) && rand(-dy, a.y) && rand(dy, bild.hoehe - a.y) ? [t0, t1] : null;
}

/**
 * Une ligne brisée → ses morceaux visibles dans l'image, dans l'ordre.
 * `endeGekappt` : le morceau s'arrête parce que la ligne SORT de l'image
 * (son dernier point est alors sur le bord), pas parce qu'elle finit.
 * @param {Array<{x:number,y:number,km?:number}>} punkte
 */
export function linieKappen(punkte, bild) {
  const stuecke = [];
  if (!hatMass(bild)) return stuecke;
  let aktuell = null;
  for (let i = 0; i + 1 < (punkte || []).length; i += 1) {
    const a = punkte[i];
    const b = punkte[i + 1];
    if (b.sprung) { aktuell = null; continue; }      // changement de rangée (eichung) : rien ne relie les deux rangées
    const k = strichKappen(a, b, bild);
    if (!k) { aktuell = null; continue; }
    const [t0, t1] = k;
    if (!aktuell || t0 > 0) {
      aktuell = { punkte: [t0 > 0 ? zwischen(a, b, t0) : a], anfangGekappt: t0 > 0, endeGekappt: false };
      stuecke.push(aktuell);
    }
    aktuell.punkte.push(t1 < 1 ? zwischen(a, b, t1) : b);
    if (t1 < 1) { aktuell.endeGekappt = true; aktuell = null; }
  }
  return stuecke;
}

/** Le milieu d'une ligne brisée, mesuré le long de la ligne. */
function linienMitte(punkte) {
  let gesamt = 0;
  for (let i = 0; i + 1 < punkte.length; i += 1) gesamt += Math.hypot(punkte[i + 1].x - punkte[i].x, punkte[i + 1].y - punkte[i].y);
  let rest = gesamt / 2;
  for (let i = 0; i + 1 < punkte.length; i += 1) {
    const l = Math.hypot(punkte[i + 1].x - punkte[i].x, punkte[i + 1].y - punkte[i].y);
    if (rest <= l && l > 0) { const t = rest / l; return { x: punkte[i].x + (punkte[i + 1].x - punkte[i].x) * t, y: punkte[i].y + (punkte[i + 1].y - punkte[i].y) * t, laengePx: gesamt }; }
    rest -= l;
  }
  return { x: punkte[0].x, y: punkte[0].y, laengePx: gesamt };
}

// ────────────────────────────────────────────────────────────
//  LES OBJETS À DESSINER
// ────────────────────────────────────────────────────────────

/** Marges gardées autour d'un symbole, en unités du dessin (voir klemmen). */
const RAND_SEITE = 2.4;
const RAND_HOEHE = 1.8;

/** Écart latéral par défaut, en unités du dessin : la zone sur la voie, les
 *  Annäherungsstrecken en dessous, les symboles au-dessus. */
const SEITLICH_STANDARD = Object.freeze({ arbeitsstelle: 0, annaeherung: -1.2, beginn: 2.2, warngeber: 2.2, zentrale: 2.2 });

/**
 * Les objets de la Projektierung, posés sur le plan.
 *
 * Objet ponctuel (Beginn, Warngeber, centrale) : `anker` est le point SUR LA
 * VOIE à son km ; `x, y` est l'endroit où le symbole se dessine (écart latéral,
 * puis décalage du planificateur). S'il tombe hors de l'image, `ausserhalb`
 * vaut true : le symbole est posé au bord, là où la voie sort, avec `pfeil`
 * (l'angle de la flèche, vers l'extérieur) et `ausserhalbM` (ce qui manque,
 * arrondi à 10 m). Si la voie n'entre jamais dans l'image, `sichtbar` est faux.
 *
 * Objet linéaire (zone, Annäherungsstrecke) : `stuecke` sont les morceaux
 * visibles, chacun avec `extrapoliert` ; `x, y` est le point de l'étiquette.
 *
 * `verschoben` : le planificateur a déplacé l'objet. SON KM NE CHANGE PAS.
 * Un symbole et une Annäherungsstrecke se déplacent en entier ; de la zone de
 * chantier, qui reste sur la voie, seule l'étiquette se déplace.
 *
 * @param {object} blatt     une feuille de planen() : links, rechts, blattArt, einschaltArt
 * @param {object} eich      rendu par eichung()
 * @param {{bild:{breite:number,hoehe:number}, versatz?:object, seitlich?:object, einheit?:number}} optionen
 *        `seitlich` : écart latéral en pixels, par id d'objet ou par art
 *        (positif = vers le haut de l'image) ; l'id l'emporte sur l'art.
 */
export function lageplanObjekte(blatt, eich, optionen = {}) {
  const { bild } = optionen;
  if (!hatMass(bild)) return { fehler: C.BILD_FEHLT };
  if (!eich || eich.fehler || typeof eich.kmZuPunkt !== "function") return { fehler: (eich && eich.fehler) || C.ZU_WENIG_PUNKTE };
  const L = blatt && blatt.links;
  const R = blatt && blatt.rechts;
  if (!L || !R || ![L.km, R.km, L.beginnKm, R.beginnKm].every(endlich)) return { fehler: C.BLATT_KM_FEHLT };

  const e = endlich(optionen.einheit) && optionen.einheit > 0 ? optionen.einheit : einheit(bild);
  const versatz = optionen.versatz || {};
  const seitlichWahl = optionen.seitlich || {};
  const seitlich = (id, art) => (endlich(seitlichWahl[id]) ? seitlichWahl[id] : endlich(seitlichWahl[art]) ? seitlichWahl[art] : SEITLICH_STANDARD[art] * e);
  const verschiebung = (id) => { const v = versatz[id]; return v && endlich(v.dx) && endlich(v.dy) && (v.dx !== 0 || v.dy !== 0) ? v : null; };
  // Un symbole reste dans l'image AVEC ce qui l'entoure : sa flèche et son
  // étiquette de km, plus larges que lui. D'où une marge de côté plus grande.
  const klemmen = (p) => ({
    x: Math.min(Math.max(bild.breite - RAND_SEITE * e, bild.breite / 2), Math.max(Math.min(RAND_SEITE * e, bild.breite / 2), p.x)),
    y: Math.min(Math.max(bild.hoehe - RAND_HOEHE * e, bild.hoehe / 2), Math.max(Math.min(RAND_HOEHE * e, bild.hoehe / 2), p.y)),
  });
  const ausserhalbEichung = (km) => km < eich.kmVon || km > eich.kmBis;
  const hinweise = [];
  const objekte = [];
  const mitteKm = (L.km + R.km) / 2;

  /** Une portion de voie, décalée de côté, coupée à l'image ; le calage finit
   *  quelque part, et ce qui le dépasse est rendu à part (`extrapoliert`). */
  function linie(id, art, kmA, kmB, mehr) {
    const abstand = seitlich(id, art);
    const klein = Math.min(kmA, kmB);
    const gross = Math.max(kmA, kmB);
    // Un chantier ponctuel (les deux km égaux) n'a pas de longueur : aucun
    // morceau, une marque à son km.
    const grenzen = klein === gross ? [] : [klein, ...[eich.kmVon, eich.kmBis].filter((k) => k > klein && k < gross), gross];
    const stuecke = [];
    for (let i = 0; i + 1 < grenzen.length; i += 1) {
      const versetzt = eich.pfad(grenzen[i], grenzen[i + 1]).map((p) => { const n = eich.normaleBei(p.km); return { x: p.x + n.nx * abstand, y: p.y + n.ny * abstand, km: p.km, ...(p.sprung ? { sprung: true } : {}) }; });
      const extrapoliert = ausserhalbEichung((grenzen[i] + grenzen[i + 1]) / 2);
      for (const s of linieKappen(versetzt, bild)) stuecke.push({ ...s, extrapoliert });
    }
    const v = verschiebung(id);
    const laengstes = stuecke.reduce((a, s) => { const m = linienMitte(s.punkte); return !a || m.laengePx > a.laengePx ? m : a; }, null);
    const punkt = klein === gross ? eich.kmZuPunkt(klein) : null;
    const marke = punkt && punkt.imBild ? { x: punkt.x, y: punkt.y } : null;
    const ort = laengstes || marke;
    const dx = v ? v.dx : 0;
    const dy = v ? v.dy : 0;
    // La zone de chantier reste SUR la voie : seule son étiquette se déplace.
    // Une Annäherungsstrecke, cote tracée à côté de la voie, glisse tout entière.
    const fest = art === OBJEKT_ART.ARBEITSSTELLE;
    objekte.push({
      id, art, kmVon: kmA, kmBis: kmB, ...mehr,
      stuecke: fest ? stuecke : stuecke.map((s) => ({ ...s, punkte: s.punkte.map((p) => ({ x: p.x + dx, y: p.y + dy, km: p.km })) })),
      x: ort ? ort.x + dx : null, y: ort ? ort.y + dy : null,
      sichtbar: Boolean(ort), ausserhalb: !ort, punktfoermig: Boolean(marke) && !laengstes,
      gekappt: stuecke.some((s) => s.anfangGekappt || s.endeGekappt) || (!stuecke.length && !marke),
      extrapoliert: stuecke.some((s) => s.extrapoliert) || Boolean(marke && ausserhalbEichung(klein)),
      verschoben: Boolean(v),
    });
    return objekte[objekte.length - 1];
  }

  /** Un symbole à un km. Hors de l'image : on remonte la voie depuis la zone
   *  de chantier jusqu'à l'endroit où elle sort, et le symbole se pose là. */
  function symbol(id, art, km, mehr) {
    const abstand = seitlich(id, art);
    const v = verschiebung(id);
    const p = eich.kmZuPunkt(km);
    const basis = { id, art, km, ...mehr, verschoben: Boolean(v) };
    const fertig = (anker, ort, rest) => {
      objekte.push({ ...basis, anker, x: ort.x + (v ? v.dx : 0), y: ort.y + (v ? v.dy : 0), sichtbar: true, ...rest });
    };
    if (p.imBild) {
      const n = eich.normaleBei(km);
      fertig({ x: p.x, y: p.y }, klemmen({ x: p.x + n.nx * abstand, y: p.y + n.ny * abstand }), { ausserhalb: false, extrapoliert: p.extrapoliert, extrapoliertM: p.extrapoliertM });
      return;
    }
    const starts = [L.km, mitteKm, R.km].filter((k) => k !== km).sort((a, b) => Math.abs(a - km) - Math.abs(b - km));
    for (const start of starts) {
      const stuecke = linieKappen(eich.pfad(start, km), bild);
      const letztes = stuecke[stuecke.length - 1];
      if (!letztes || !letztes.endeGekappt) continue;
      const pkt = letztes.punkte;
      const aus = pkt[pkt.length - 1];
      const vor = pkt[pkt.length - 2];
      const l = Math.hypot(aus.x - vor.x, aus.y - vor.y) || 1;
      const rx = (aus.x - vor.x) / l;
      const ry = (aus.y - vor.y) / l;
      const n = eich.normaleBei(aus.km);
      const ueber = ausserhalbEichung(aus.km);
      fertig({ x: aus.x, y: aus.y }, klemmen({ x: aus.x + n.nx * abstand, y: aus.y + n.ny * abstand }), {
        ausserhalb: true, pfeil: { winkel: Math.atan2(ry, rx) }, randKm: aus.km,
        ausserhalbM: Math.round(Math.abs(km - aus.km) * 100) * 10,
        extrapoliert: ueber, extrapoliertM: ueber ? Math.max(eich.kmVon - aus.km, aus.km - eich.kmBis) * 1000 : 0,
      });
      return;
    }
    objekte.push({ ...basis, anker: null, x: null, y: null, sichtbar: false, ausserhalb: true, extrapoliert: p.extrapoliert, extrapoliertM: p.extrapoliertM });
  }

  const zone = linie(OBJEKT_ID.ARBEITSSTELLE, OBJEKT_ART.ARBEITSSTELLE, L.km, R.km, { meter: Math.round(Math.abs(R.km - L.km) * 1000) });
  if (!zone.sichtbar) hinweise.push({ code: C.ARBEITSSTELLE_AUSSERHALB });

  const istPostenplan = blatt.blattArt === "postenplan";
  const kuerzel = istPostenplan ? KUERZEL.posten : KUERZEL[blatt.einschaltArt] || null;
  if (!kuerzel) hinweise.push({ code: C.EINSCHALTUNG_FEHLT });

  for (const [seite, S, asId, beginnId] of [["links", L, OBJEKT_ID.AS_LINKS, OBJEKT_ID.BEGINN_LINKS], ["rechts", R, OBJEKT_ID.AS_RECHTS, OBJEKT_ID.BEGINN_RECHTS]]) {
    const meter = endlich(S.annaeherungsstreckeM) ? S.annaeherungsstreckeM : null;
    // La longueur écrite fait foi pour l'étiquette, les deux km pour le tracé :
    // s'ils ne disent pas la même chose, la feuille se contredit, et c'est dit.
    if (meter != null && Math.abs(Math.abs(S.km - S.beginnKm) * 1000 - meter) > AS_TOLERANZ_M) hinweise.push({ code: C.ANNAEHERUNG_PASST_NICHT, seite });
    linie(asId, OBJEKT_ART.ANNAEHERUNG, S.beginnKm, S.km, { seite, meter });
    symbol(beginnId, OBJEKT_ART.BEGINN, S.beginnKm, { seite, kuerzel });
    const beginn = objekte[objekte.length - 1];
    if (beginn.ausserhalb) hinweise.push({ code: C.BEGINN_AUSSERHALB, seite, km: S.beginnKm, sichtbar: beginn.sichtbar, ausserhalbM: beginn.ausserhalbM ?? null });
  }

  // Un plan de postes n'a ni centrale ni Warngeber (KONZEPT, section 12 bis).
  if (blatt.blattArt === "warnsystem") {
    symbol(OBJEKT_ID.WARNGEBER_LINKS, OBJEKT_ART.WARNGEBER, L.km, { seite: "links" });
    symbol(OBJEKT_ID.ZENTRALE, OBJEKT_ART.ZENTRALE, endlich(blatt.zentraleKm) ? blatt.zentraleKm : mitteKm, {});
    symbol(OBJEKT_ID.WARNGEBER_RECHTS, OBJEKT_ART.WARNGEBER, R.km, { seite: "rechts" });
    const fern = objekte.filter((o) => (o.art === OBJEKT_ART.WARNGEBER || o.art === OBJEKT_ART.ZENTRALE) && o.ausserhalb).map((o) => o.id);
    if (fern.length) hinweise.push({ code: C.OBJEKT_NICHT_IM_BILD, objekte: fern });
  }

  const verlaengert = objekte.filter((o) => o.sichtbar && o.extrapoliert);
  if (verlaengert.length) {
    // Arrondi à 10 m : c'est une réserve, pas une mesure.
    const maxM = Math.round(Math.max(...verlaengert.map((o) => {
      if (endlich(o.extrapoliertM)) return o.extrapoliertM;
      const kms = o.stuecke.filter((s) => s.extrapoliert).flatMap((s) => s.punkte.map((p) => p.km));
      return kms.length ? Math.max(...kms.map((k) => Math.max(eich.kmVon - k, k - eich.kmBis))) * 1000 : 0;
    })) / 10) * 10;
    hinweise.push({ code: C.EXTRAPOLIERT, objekte: verlaengert.map((o) => o.id), maxM, weit: maxM > eich.meter * EXTRAPOLATION_WEIT });
  }

  return { objekte, hinweise, einheit: e };
}

// ────────────────────────────────────────────────────────────
//  LE DESSIN DU PLANIFICATEUR : points de référence et décalages
//
//  zeichnung = { referenzen: [{x, y, km}], versatz: { [objektId]: {dx, dy} },
//                seite, bild?: {breite, hoehe} }
//  x, y, dx, dy sont en PIXELS de l'image sur laquelle ils ont été saisis ;
//  `bild` garde les dimensions de cette image, pour que les points suivent
//  si la page est un jour rendue à une autre largeur (zeichnungAnpassen).
//  Chaque fonction rend un NOUVEL objet, ou un refus : rien n'est muté.
// ────────────────────────────────────────────────────────────

export function leereZeichnung(seite = null) {
  return { referenzen: [], versatz: {}, seite };
}

function geordnet(zeichnung) {
  const z = zeichnung && typeof zeichnung === "object" ? zeichnung : {};
  return {
    ...z,
    referenzen: Array.isArray(z.referenzen) ? z.referenzen : [],
    versatz: z.versatz && typeof z.versatz === "object" ? z.versatz : {},
    seite: z.seite ?? null,
  };
}

/** Pose un point de référence. `km` peut manquer (null) : le point est posé,
 *  son km reste à saisir, et le calage l'ignore d'ici là. */
export function referenzSetzen(zeichnung, punkt) {
  const z = geordnet(zeichnung);
  if (!punkt || !endlich(punkt.x) || !endlich(punkt.y)) return { fehler: C.PUNKT_UNGUELTIG };
  const km = punkt.km ?? null;
  if (km != null && !endlich(km)) return { fehler: C.KM_UNGUELTIG };
  // Le même km deux fois dit un changement de rangée (eichung) ; trois fois, jamais.
  if (km != null && z.referenzen.filter((r) => r.km === km).length >= 2) return { fehler: C.KM_DOPPELT, km };
  return { ...z, referenzen: [...z.referenzen, { x: punkt.x, y: punkt.y, km }] };
}

/** Change le km ou la place d'un point déjà posé. */
export function referenzAendern(zeichnung, index, teil) {
  const z = geordnet(zeichnung);
  const alt = z.referenzen[index];
  if (!alt) return { fehler: C.PUNKT_UNBEKANNT };
  const neu = { x: alt.x, y: alt.y, km: alt.km ?? null, ...(teil || {}) };
  if (!endlich(neu.x) || !endlich(neu.y)) return { fehler: C.PUNKT_UNGUELTIG };
  if (neu.km != null && !endlich(neu.km)) return { fehler: C.KM_UNGUELTIG };
  if (neu.km != null && z.referenzen.filter((r, i) => i !== index && r.km === neu.km).length >= 2) return { fehler: C.KM_DOPPELT, km: neu.km };
  return { ...z, referenzen: z.referenzen.map((r, i) => (i === index ? { x: neu.x, y: neu.y, km: neu.km } : r)) };
}

export function referenzEntfernen(zeichnung, index) {
  const z = geordnet(zeichnung);
  if (!z.referenzen[index]) return { fehler: C.PUNKT_UNBEKANNT };
  return { ...z, referenzen: z.referenzen.filter((r, i) => i !== index) };
}

/** Déplace un objet : `versatz` est son écart TOTAL à la place calculée (et
 *  non un pas de plus). SEULEMENT GRAPHIQUE : le km de l'objet ne change pas.
 *  Un écart nul retire l'entrée. */
export function objektVerschieben(zeichnung, objektId, versatz) {
  const z = geordnet(zeichnung);
  if (!ALLE_IDS.has(objektId)) return { fehler: C.OBJEKT_UNBEKANNT };
  if (!versatz || !endlich(versatz.dx) || !endlich(versatz.dy)) return { fehler: C.VERSATZ_UNGUELTIG };
  const rest = { ...z.versatz };
  delete rest[objektId];
  if (versatz.dx !== 0 || versatz.dy !== 0) rest[objektId] = { dx: versatz.dx, dy: versatz.dy };
  return { ...z, versatz: rest };
}

/** Remet un objet à sa place calculée. */
export function objektZuruecksetzen(zeichnung, objektId) {
  return objektVerschieben(zeichnung, objektId, { dx: 0, dy: 0 });
}

/** Change de page : les points et les décalages appartenaient à l'autre
 *  image, ils ne se reportent pas. La même page ne change rien. */
export function seiteWaehlen(zeichnung, seite) {
  const z = geordnet(zeichnung);
  return z.seite === seite ? z : leereZeichnung(seite);
}

/** Ramène le dessin aux dimensions de l'image affichée. Sans `bild` gardé,
 *  les points sont pris pour des pixels de cette image-ci. Une image d'une
 *  autre forme (autre page, autre rotation) est refusée : rien n'est étiré. */
export function zeichnungAnpassen(zeichnung, bild) {
  const z = geordnet(zeichnung);
  if (!hatMass(bild)) return { fehler: C.BILD_FEHLT };
  const ziel = { breite: bild.breite, hoehe: bild.hoehe };
  if (!hatMass(z.bild) || (z.bild.breite === ziel.breite && z.bild.hoehe === ziel.hoehe)) return { ...z, bild: ziel };
  const fx = ziel.breite / z.bild.breite;
  const fy = ziel.hoehe / z.bild.hoehe;
  if (Math.abs(fx / fy - 1) > 0.01) return { fehler: C.BILD_ANDERES_FORMAT };
  const versatz = {};
  for (const [id, v] of Object.entries(z.versatz)) versatz[id] = { dx: v.dx * fx, dy: v.dy * fy };
  const objekte = freieObjekte(z).map((o) => ({ ...o, x: o.x * fx, y: o.y * fy, anker: o.anker ? { x: o.anker.x * fx, y: o.anker.y * fy } : null }));
  return { ...z, referenzen: z.referenzen.map((r) => ({ x: r.x * fx, y: r.y * fy, km: r.km ?? null })), versatz, bild: ziel, ...(Array.isArray(z.objekte) ? { objekte } : {}) };
}

// ────────────────────────────────────────────────────────────
//  LES OBJETS LIBRES : zeichnung.objekte = [{ id, art, x, y, auto, … }]
//
//  À côté des objets CALCULÉS d'une feuille (lageplanObjekte), le dessin garde
//  des objets POSÉS : par le planificateur (palette, `auto: false`) ou par la
//  pose automatique (lageplanAuto.js, `auto: true`). x, y en pixels de l'image ;
//  `anker` = le point sur la voie (ou null) ; `km` = le km de la feuille, qui
//  ne change pas quand on déplace le symbole. Un objet automatique déplacé
//  reste `auto: true` et porte `verschoben: true` : la régénération garde son
//  écart à l'ancre. Les objets manuels ne sont jamais touchés par elle.
// ────────────────────────────────────────────────────────────

const freiGueltig = (o) => Boolean(o) && typeof o.id === "string" && o.id !== "" && FREI_ARTEN.includes(o.art) && endlich(o.x) && endlich(o.y);

/** Les objets libres d'un dessin (les entrées abîmées sont écartées). */
export function freieObjekte(zeichnung) {
  return zeichnung && Array.isArray(zeichnung.objekte) ? zeichnung.objekte.filter(freiGueltig) : [];
}

/** Pose un objet libre, ou remplace celui du même id. `auto` vaut false sauf s'il est dit. */
export function freiesObjektSetzen(zeichnung, objekt) {
  const z = geordnet(zeichnung);
  if (!freiGueltig(objekt)) return { fehler: C.FREI_UNGUELTIG };
  const neu = { ...objekt, auto: objekt.auto === true, anker: objekt.anker && endlich(objekt.anker.x) && endlich(objekt.anker.y) ? { x: objekt.anker.x, y: objekt.anker.y } : null };
  const alt = freieObjekte(z);
  return { ...z, objekte: alt.some((o) => o.id === neu.id) ? alt.map((o) => (o.id === neu.id ? neu : o)) : [...alt, neu] };
}

/** Déplace un objet libre à (x, y). SEULEMENT GRAPHIQUE : son km et son ancre restent. */
export function freiesObjektVerschieben(zeichnung, id, ort) {
  const z = geordnet(zeichnung);
  const alt = freieObjekte(z);
  if (!alt.some((o) => o.id === id)) return { fehler: C.FREI_UNBEKANNT };
  if (!ort || !endlich(ort.x) || !endlich(ort.y)) return { fehler: C.VERSATZ_UNGUELTIG };
  return { ...z, objekte: alt.map((o) => (o.id === id ? { ...o, x: ort.x, y: ort.y, verschoben: true } : o)) };
}

export function freiesObjektEntfernen(zeichnung, id) {
  const z = geordnet(zeichnung);
  const alt = freieObjekte(z);
  if (!alt.some((o) => o.id === id)) return { fehler: C.FREI_UNBEKANNT };
  return { ...z, objekte: alt.filter((o) => o.id !== id) };
}

/**
 * La régénération : les objets `auto` sont remplacés par `neue`, les objets
 * manuels restent tels quels et à leur place dans la liste. Un objet auto que
 * le planificateur avait déplacé garde son écart à l'ancre (ou sa place, sans ancre).
 * @param {Array} neue  objets libres valides ; ils sortent tous `auto: true`
 */
export function autoObjekteErsetzen(zeichnung, neue) {
  const z = geordnet(zeichnung);
  const liste = Array.isArray(neue) ? neue : [];
  if (!liste.every(freiGueltig)) return { fehler: C.FREI_UNGUELTIG };
  const alt = freieObjekte(z);
  const manuell = alt.filter((o) => o.auto !== true);
  const belegt = new Set(manuell.map((o) => o.id));
  const auto = liste.filter((o) => !belegt.has(o.id)).map((o) => {
    const vor = alt.find((a) => a.auto === true && a.id === o.id && a.verschoben);
    if (!vor) return { ...o, auto: true };
    const ort = vor.anker && o.anker ? { x: o.anker.x + (vor.x - vor.anker.x), y: o.anker.y + (vor.y - vor.anker.y) } : { x: vor.x, y: vor.y };
    return { ...o, ...ort, auto: true, verschoben: true };
  });
  return { ...z, objekte: [...manuell, ...auto] };
}

/** Deux km sont le même endroit à 1,5 m près. */
const GLEICHER_KM = 0.0015;

/**
 * Un objet AUTOMATIQUE dit-il encore vrai ? Il garde le km et l'ancre du jour où il a été posé : si la
 * feuille (vitesse, limites, Zentrale, itinéraires) ou le calage ont changé depuis, il montre un ancien
 * endroit. Un objet posé à la main n'est jamais jugé ici ; un déplacement (`verschoben`) ne change pas l'ancre.
 */
export function autoObjektVeraltet(o, blatt, eich, einheit) {
  if (!o || o.auto !== true || !blatt || !endlich(o.km)) return false;
  const anders = (km) => endlich(km) && Math.abs(km - o.km) > GLEICHER_KM;
  const S = o.seite === "links" ? blatt.links : o.seite === "rechts" ? blatt.rechts : null;
  if (o.art === OBJEKT_ART.WARNBEREICH_GRENZE) { if (S && anders(S.km)) return true; }
  else if (o.art === OBJEKT_ART.ZENTRALE) { if (anders(blatt.zentraleKm)) return true; }
  else if ([OBJEKT_ART.POSTEN_HFE, OBJEKT_ART.HANDSCHALTER, OBJEKT_ART.EINSCHALTPUNKT].includes(o.art)) {
    if (o.fahrweg) {
      const f = (blatt.fahrwegPunkte || []).find((x) => x.fahrweg === o.fahrweg);
      if (f && anders(f.beginnKm)) return true;
    } else if (S && anders(S.beginnKm) && !(blatt.fahrwegPunkte || []).some((x) => endlich(x.beginnKm) && !anders(x.beginnKm))) return true;
  }
  if (!eich || !o.anker || !endlich(o.anker.x) || !endlich(o.anker.y)) return false;
  const p = eich.kmZuPunkt(o.km);
  if (o.ausserhalb) return Boolean(p && p.imBild);
  return !p || !p.imBild || Math.hypot(p.x - o.anker.x, p.y - o.anker.y) > einheit * 0.5;
}

/**
 * Tout d'un coup, pour l'écran : le dessin ramené à l'image, le calage, les
 * objets et les alertes. Un refus du calage n'empêche pas de rendre le
 * dessin (les points déjà posés se montrent) ; `fehler` dit ce qui manque.
 * @returns {{zeichnung:object|null, eichung:object|null, objekte:Array, hinweise:Array, einheit:number, fehler:string|null, detail?:object}}
 */
export function zeichnen(blatt, zeichnung, bild, optionen = {}) {
  const leer = { zeichnung: null, eichung: null, objekte: [], hinweise: [], einheit: einheit(bild) };
  const z = zeichnungAnpassen(zeichnung, bild);
  if (z.fehler) return { ...leer, fehler: z.fehler };
  const eich = eichung(z.referenzen, bild);
  if (eich.fehler) return { ...leer, zeichnung: z, fehler: eich.fehler, detail: eich };
  const o = lageplanObjekte(blatt, eich, { ...optionen, bild, versatz: z.versatz });
  if (o.fehler) return { ...leer, zeichnung: z, eichung: eich, hinweise: eich.hinweise, fehler: o.fehler };
  // Un symbole automatique périmé n'est pas dessiné : la place calculée le remplace, et l'alerte le dit.
  const alt = freieObjekte(z).filter((x) => autoObjektVeraltet(x, blatt, eich, o.einheit));
  const gezeigt = alt.length ? { ...z, objekte: z.objekte.filter((x) => !alt.includes(x)) } : z;
  const veraltet = alt.length ? [{ code: C.AUTO_VERALTET, anzahl: alt.length, objekte: alt.map((x) => x.id) }] : [];
  // `zeichnungVoll` : le dessin tel que gardé, pour l'écran qui l'édite (rien ne se perd, un écart posé à la main non plus).
  return { zeichnung: gezeigt, zeichnungVoll: z, eichung: eich, objekte: o.objekte, hinweise: [...veraltet, ...eich.hinweise, ...o.hinweise], einheit: o.einheit, fehler: null };
}

// ────────────────────────────────────────────────────────────
//  LA TAILLE DE L'IMAGE RENDUE (la part pure de lageplanBild.js)
// ────────────────────────────────────────────────────────────

/**
 * Dimensions en pixels d'une page rendue à `zielBreite`.
 * @param {number} breite   largeur de la page en points, rotation NON appliquée
 * @param {number} hoehe    hauteur de la page en points, rotation NON appliquée
 * @param {number} drehung  rotation de la page : 0, 90, 180, 270 (tout multiple de 90)
 * @param {number} zielBreite  largeur voulue de l'image, en pixels
 */
export function seitenMass(breite, hoehe, drehung, zielBreite) {
  if (!endlich(breite) || !endlich(hoehe) || breite <= 0 || hoehe <= 0) return { fehler: C.BILD_FEHLT };
  if (!endlich(zielBreite) || zielBreite < 1 || zielBreite > ZIELBREITE_MAX) return { fehler: C.ZIELBREITE_UNGUELTIG };
  const d = (((Math.round((drehung || 0) / 90) * 90) % 360) + 360) % 360;
  const quer = d === 90 || d === 270;
  const b = quer ? hoehe : breite;
  const h = quer ? breite : hoehe;
  const massstab = zielBreite / b;
  return { breite: Math.round(zielBreite), hoehe: Math.round(h * massstab), massstab, drehung: d };
}
