// ============================================================
//  PROJEKTIERUNG · LE DESSIN DU LAGEPLAN DANS UN PDF
//
//  Demande du propriétaire (16.11.2026) : le dessin fait à l'écran sur la
//  page de Lageplan du Sicherungsplan doit sortir dans le PDF. Jusqu'ici il
//  n'entrait dans aucun.
//
//  Une page par dessin (un dessin = une feuille posée sur une page du plan) :
//    (a) AVEC les octets du Sicherungsplan : la page d'origine est incrustée
//        (vectorielle, dans le sens où le lecteur la montre) et le dessin se
//        trace par-dessus ;
//    (b) SANS les octets (le PDF n'est jamais gardé), ou si la page ne se lit
//        pas : le dessin seul sur un quadrillage, et la page le DIT.
//
//  Le dessin n'est pas recalculé autrement qu'à l'écran : `zeichnen()` de
//  lageplan.js rend les objets, et ce fichier les trace avec les formes et
//  les couleurs de components/LageplanZeichnung.jsx (mêmes rapports à
//  l'unité du dessin). Un objet d'une espèce que ce fichier ne connaît pas
//  sort comme un repère générique étiqueté, jamais comme un échec.
//
//  `lageplanBlattPlan` est pur (un banc le joue sans pdf-lib) ;
//  `lageplanSeiten` ajoute les pages à un document, `lageplanPdf` en fait un
//  PDF à lui seul. pdf-lib est REÇU en paramètre, comme dans blatt.js.
// ============================================================
import { kmText } from "./schema.js";
import { istEntwurf } from "./ausgabeStatus.js";
import { LAGEPLAN_CODE as C, OBJEKT_ART, freieObjekte, hausSymbol, zeichnen } from "./lageplan.js";
import { METER_VERSATZ, dessinPlan } from "./lageplanEtiketten.js";
import { ansichtFeld, ansichtVorschlag, ansichtWahl, zeichnungUmsetzen } from "./lageplanAnsicht.js";
import { FORMAT_HOCH, FORMAT_QUER, W, elementeZeichnen, fussElemente, kopfzeile, schriftenLaden, umbruch, zeichner } from "./dossierPdfTeile.js";

/** Ce que ce fichier ne peut pas décider : des codes, et leur phrase imprimée. */
export const LAGEPLAN_PDF_CODE = Object.freeze({
  HINTERGRUND_FEHLT: "hintergrund_fehlt", HINTERGRUND_UNLESBAR: "hintergrund_unlesbar", HINTERGRUND_SEITE_FEHLT: "hintergrund_seite_fehlt",
  HINTERGRUND_ANDERES_FORMAT: "hintergrund_anderes_format", SEITE_OFFEN: "seite_offen", BILDMASS_FEHLT: "bildmass_fehlt", BLATT_FEHLT: "blatt_fehlt",
});
const P = LAGEPLAN_PDF_CODE;
const NUR_ZEICHNUNG = "Dargestellt ist nur die Zeichnung der Projektierung auf einem Raster ohne Maßstab.";
export const LAGEPLAN_PDF_TEXT = Object.freeze({
  [P.HINTERGRUND_FEHLT]: `Hintergrund nicht verfügbar: Die Datei des Sicherungsplans liegt nicht vor. ${NUR_ZEICHNUNG}`,
  [P.HINTERGRUND_UNLESBAR]: `Hintergrund nicht verfügbar: Die Datei des Sicherungsplans konnte nicht gelesen werden. ${NUR_ZEICHNUNG}`,
  [P.HINTERGRUND_SEITE_FEHLT]: `Hintergrund nicht verfügbar: Die Seite der Zeichnung gibt es in der Datei des Sicherungsplans nicht. ${NUR_ZEICHNUNG}`,
  [P.HINTERGRUND_ANDERES_FORMAT]: `Hintergrund nicht verfügbar: Die Seite der Datei hat ein anderes Seitenverhältnis als das Bild, auf dem gezeichnet wurde. ${NUR_ZEICHNUNG}`,
  [P.SEITE_OFFEN]: `Hintergrund nicht verfügbar: Zu dieser Zeichnung ist keine Seite des Sicherungsplans gespeichert. ${NUR_ZEICHNUNG}`,
  [P.BILDMASS_FEHLT]: "Zu dieser Zeichnung sind die Maße des Bildes nicht gespeichert, auf dem gezeichnet wurde: Ohne die Datei des Sicherungsplans kann sie nicht dargestellt werden.",
  [P.BLATT_FEHLT]: "Zu einer Zeichnung gibt es kein Projektierungsblatt mehr: Sie wird nicht ausgegeben.",
});

/** Les alertes du dessin, imprimées : les phrases de l'écran (LageplanZeichnung.jsx), mot pour mot. */
export const LAGEPLAN_DRUCK_TEXT = Object.freeze({
  [C.BILD_ANDERES_FORMAT]: "Die Zeichnung gehört zu einem Bild mit anderem Seitenverhältnis (andere Seite oder andere Drehung). Die Punkte werden nicht übertragen.",
  [C.ZU_WENIG_PUNKTE]: "Für die Eichung fehlen Referenzpunkte: mindestens zwei Punkte mit Kilometer.",
  [C.PUNKT_UNGUELTIG]: "Ein Referenzpunkt hat keine gültige Lage im Bild.",
  [C.KM_UNGUELTIG]: "Der Kilometer ist keine Zahl.",
  [C.KM_DOPPELT]: "Zwei Referenzpunkte tragen denselben Kilometer. Das geht nur bei einem Plan in mehreren Zeilen: am Ende einer Zeile und am Anfang der nächsten, mit je einem weiteren Punkt in beiden Zeilen.",
  [C.PUNKT_DOPPELT]: "Zwei Referenzpunkte liegen an derselben Stelle.",
  [C.KM_NICHT_MONOTON]: "Die Kilometer laufen entlang der Linie nicht in einer Richtung: Ein Kilometer ist falsch eingetragen oder ein Punkt falsch gesetzt. Bei einem Bogen von mehr als 90° einen Zwischenpunkt setzen.",
  [C.AUTO_VERALTET]: "Automatisch eingezeichnete Symbole passen nicht mehr zum Blatt oder zur Eichung und werden nicht gezeigt. Bitte „automatisch einzeichnen“ erneut ausführen.",
  [C.BLATT_KM_FEHLT]: "Im Projektierungsblatt fehlen Kilometer: Es kann nichts eingezeichnet werden.",
  [C.PUNKT_OHNE_KM]: "Ein Referenzpunkt hat noch keinen Kilometer und zählt nicht mit.",
  [C.PUNKT_AUSSERHALB_BILD]: "Ein Referenzpunkt liegt außerhalb des Bildes.",
  [C.MASSSTAB_UNGEPRUEFT]: "Mit zwei Punkten ist der Maßstab nicht geprüft. Ein dritter Punkt prüft die Eichung.",
  [C.MASSSTAB_ABWEICHUNG]: "Der Maßstab eines Abschnitts weicht um mehr als 15 % von den anderen ab: Die Eichung ist zweifelhaft.",
  [C.MASSSTAB_UNEINHEITLICH]: "Der Maßstab ändert sich entlang der Linie um mehr als 15 %: Der Plan ist nicht maßstäblich oder die Eichung ist zweifelhaft.",
  [C.ARBEITSSTELLE_AUSSERHALB]: "Die Arbeitsstelle liegt außerhalb des Bildes.",
  [C.BEGINN_AUSSERHALB]: "Der Beginn der Annäherungsstrecke liegt außerhalb des Bildes. Er wird am Bildrand mit Pfeil und Kilometer gezeigt, nicht an seinem wirklichen Ort.",
  [C.OBJEKT_NICHT_IM_BILD]: "Ein Warngeber oder die Zentrale liegt außerhalb des Bildes.",
  [C.EXTRAPOLIERT]: "Außerhalb der Referenzpunkte wird die Linie gerade verlängert: Die Lage dort ist unsicher.",
  [C.EINSCHALTUNG_FEHLT]: "Die Art der Einschaltung ist nicht festgelegt: Das Symbol am Beginn der Annäherungsstrecke trägt kein Kürzel.",
  [C.ANNAEHERUNG_PASST_NICHT]: "Die Länge der Annäherungsstrecke und die Kilometer des Blattes passen nicht zusammen.",
});
const OHNE_SATZ = "Hinweis ohne Beschreibung";

/** Le Wortlaut imprimé de la page. */
export const L = Object.freeze({
  TITEL: "Projektierung im Lageplan zum Sicherungsplan Nr.",
  BLATT_VON: (nr, von) => ` · Blatt ${nr} von ${von}`,
  SCHRIFTFELD: "Angaben", LEGENDE: "Legende", HINWEISE: "Hinweise zur Zeichnung",
  NR: "Sicherungsplan Nr.", GLEIS: "Gewarnt vor Fahrten in", SEITE: "Seite des Plans", ANLAGE_ZU: "Anlage zu", VERSION: "Zustand / Version", DATUM: "Datum",
  ARBEITSSTELLE: "Arbeitsstelle (Länge in m)", ANNAEHERUNG: "Annäherungsstrecke (Länge in m)", BEGINN: "Beginn der Annäherungsstrecke mit km",
  WARNGEBER: "WG = Warngeber", ZENTRALE: "Zentrale", POSTEN: "ZFS = Posten mit Handschalter", HANDSCHALTER: "HS = Handschalter",
  EINSCHALTPUNKT: "Einschaltpunkt", GRENZE: "Grenze des Warnbereichs", REFERENZ: "Referenzpunkt der Eichung mit km", SONSTIGES: "weiteres Objekt, beschriftet",
  GESTRICHELT: "gestrichelt: gerade verlängert oder verschoben, Lage unsicher", PFEIL: "Pfeil: liegt außerhalb des Bildes",
  MASSSTAB: (m) => `etwa ${m} m (aus der Eichung)`, KEINE_HINWEISE: "Keine Hinweise.",
  WEITERE: (n) => `… und ${n} weitere Hinweise`, KURZ: Object.freeze({ [OBJEKT_ART.WARNGEBER]: "WG", [OBJEKT_ART.ZENTRALE]: "Zentrale" }),
  SEITE_WORT: Object.freeze({ links: "links", rechts: "rechts" }),
});

/** La largeur à laquelle l'écran rend la page (LageplanAbschnitt.jsx) : un dessin sans dimensions gardées a été saisi sur cette image-là. */
export const ZIELBREITE_SCHIRM = 1600;

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const hatMass = (b) => Boolean(b) && endlich(b.breite) && endlich(b.hoehe) && b.breite > 0 && b.hoehe > 0;
// Un dessin qui ne porte que des symboles posés (à la main ou par « automatisch einzeichnen ») est un dessin : il sort aussi.
const istGezeichnet = (z) => Boolean(z) && ((Array.isArray(z.referenzen) && z.referenzen.length > 0) || (z.versatz && Object.keys(z.versatz).length > 0) || freieObjekte(z).length > 0);
/** Les espèces d'objets libres qui ont leur ligne de légende, dans l'ordre imprimé. */
const FREI_LEGENDE = [[OBJEKT_ART.POSTEN_HFE, "posten"], [OBJEKT_ART.HANDSCHALTER, "handschalter"], [OBJEKT_ART.EINSCHALTPUNKT, "einschaltpunkt"], [OBJEKT_ART.WARNBEREICH_GRENZE, "grenze"]];
const LEGENDE_ZEILE = 10.5;
const istLinie = (o) => Array.isArray(o.stuecke);

/** Les dessins à sortir, dans l'ordre des feuilles ; un dessin dont la feuille a disparu est signalé, pas tracé. */
export function lageplanEintraege(blaetter, zeichnungen) {
  const eintraege = [];
  const hinweise = [];
  for (const [schluessel, zeichnung] of Object.entries(zeichnungen || {}).sort((a, b) => Number(a[0]) - Number(b[0]))) {
    if (!istGezeichnet(zeichnung)) continue;
    const blatt = (blaetter || [])[Number(schluessel)];
    if (!blatt) { hinweise.push({ code: P.BLATT_FEHLT, zeichnung: schluessel }); continue; }
    eintraege.push({ blattNr: Number(schluessel), blatt, zeichnung });
  }
  return { eintraege, hinweise };
}

/** La place du plan et des cases d'information : la disposition qui laisse le plan le plus grand. */
function anordnung(verhaeltnis, mehr = 0) {
  // `mehr` : la hauteur que demandent les lignes de légende des symboles posés (0 : la page d'avant, au point près).
  const BAND = 138 + mehr;
  const kandidaten = [
    { format: FORMAT_QUER, plan: { x: 21, y: 64, w: 580, h: 502 }, info: { x: 607, y: 64, w: 214, h: 502 }, spalte: true },
    { format: FORMAT_QUER, plan: { x: 21, y: 64, w: 800, h: 502 - BAND - 6 }, info: { x: 21, y: 566 - BAND, w: 800, h: BAND }, spalte: false },
    { format: FORMAT_HOCH, plan: { x: 21, y: 64, w: 553, h: 749 - BAND - 6 }, info: { x: 21, y: 813 - BAND, w: 553, h: BAND }, spalte: false },
  ];
  const mass = (k) => Math.min(k.plan.w / verhaeltnis, k.plan.h);
  return kandidaten.reduce((a, k) => (mass(k) > mass(a) + 0.5 ? k : a));
}

const bezug = (h) => {
  const seite = L.SEITE_WORT[h.seite] || "";
  if (h.code === C.MASSSTAB_ABWEICHUNG) return `km ${kmText(h.kmVon)} – ${kmText(h.kmBis)}`;
  if (h.code === C.BEGINN_AUSSERHALB) return [seite, `km ${kmText(h.km)}`, h.ausserhalbM != null ? `${h.ausserhalbM} m` : null].filter(Boolean).join(" · ");
  if (h.code === C.ANNAEHERUNG_PASST_NICHT) return seite;
  if (h.code === C.EXTRAPOLIERT) return `${h.maxM} m`;
  return "";
};

/**
 * Le dessin, en éléments de page. Formes, couleurs et rapports à l'unité `e` :
 * ceux de LageplanZeichnung.jsx.
 * @param {object} stand  rendu par zeichnen()
 * @param {{x:number,y:number}} ort  coin haut gauche de l'image sur la page
 * @param {number} k  points par pixel de l'image
 */
function zeichnungElemente(z, stand, ort, k, bild) {
  const e = stand.einheit;
  const X = (x) => ort.x + x * k;
  const Y = (y) => ort.y + y * k;
  const pkt = (p) => [X(p.x), Y(p.y)];
  const strich = (an) => (an ? [e * 0.5 * k, e * 0.35 * k] : null);
  const halo = { size: e * 0.62 * k, fett: true, anker: "m", halo: e * 0.2 * k };
  const merkmale = { gestrichelt: false, pfeil: false, sonstiges: false };
  /** L'image de la maison centrée sur (x, y) du dessin ; rend sa demi-hauteur (unités du dessin × e). */
  const haus = (hs, x, y) => {
    z.el.push({ t: "bild", art: hs.bild, x: X(x - (hs.breite * e) / 2), y: Y(y - (hs.hoehe * e) / 2), w: hs.breite * e * k, h: hs.hoehe * e * k });
    return (hs.hoehe * e) / 2;
  };
  const eich = stand.eichung;
  // Ce qui se trace et où s'écrit chaque étiquette : les règles de l'écran (lageplanEtiketten.js).
  const dessin = dessinPlan(stand, bild, { mitBildern: true });
  const etikett = (key, o, halb) => { const p = dessin.ort.get(key) || { x: o.x, y: o.y + halb + e }; return [X(p.x), Y(p.y)]; };
  if (eich) for (const zeile of eich.zeilen || [eich.punkte]) z.pfad(zeile.map(pkt), { farbe: "planBlau", breite: e * 0.06 * k, deckkraft: 0.6, gestrichelt: [e * 0.3 * k, e * 0.3 * k] });

  for (const o of stand.objekte.filter(istLinie)) {
    const zone = o.art === OBJEKT_ART.ARBEITSSTELLE;
    for (const s of o.stuecke) {
      if (s.extrapoliert) merkmale.gestrichelt = true;
      z.pfad(s.punkte.map(pkt), { farbe: "planRot", breite: (zone ? e * 0.5 : e * 0.12) * k, deckkraft: zone ? 0.45 : 1, kappe: zone ? null : "rund", rund: true, gestrichelt: strich(s.extrapoliert) });
      if (!zone) [[s.punkte[0], s.anfangGekappt], [s.punkte[s.punkte.length - 1], s.endeGekappt]].forEach(([p, gekappt]) => { if (!gekappt) z.kreis(X(p.x), Y(p.y), e * 0.16 * k, { fill: "planRot" }); });
    }
    if (o.punktfoermig) z.kreis(X(o.x), Y(o.y), e * 0.35 * k, { fill: "planRot", fuellDeckkraft: 0.6 });
    if (o.sichtbar && o.meter != null) z.text(`${o.meter} m`, X(o.x), Y(o.y + (zone ? METER_VERSATZ.zone : METER_VERSATZ.linie) * e), { ...halo, farbe: "planRot" });
  }

  for (const o of dessin.fest) {
    const key = `o:${o.id}`;
    const r = e * 0.72;
    const anker = o.anker && endlich(o.anker.x) ? o.anker : { x: o.x, y: o.y };
    const lose = Boolean(o.ausserhalb || o.extrapoliert);
    if (lose || o.verschoben) merkmale.gestrichelt = true;
    z.linie(X(anker.x), Y(anker.y), X(o.x), Y(o.y), { farbe: "planDunkel", breite: e * 0.06 * k, deckkraft: 0.7, gestrichelt: strich(o.verschoben) });
    z.kreis(X(anker.x), Y(anker.y), e * 0.15 * k, { fill: "planDunkel" });
    const hs = dessin.haus.get(key) || null;
    const halb = hs ? (hs.hoehe * e) / 2 : r;
    const [tx, ty] = etikett(key, o, halb);
    const wort = dessin.text.get(key) || "";
    if (hs) {
      // Une image ne se met pas en pointillé : un cercle pointillé autour d'elle dit que la place est incertaine.
      if (lose) z.kreis(X(o.x), Y(o.y), (halb + e * 0.25) * k, { farbe: o.ausserhalb ? "planRot" : "planDunkel", breite: e * 0.08 * k, gestrichelt: strich(true) });
      haus(hs, o.x, o.y);
      z.text(wort, tx, ty, { ...halo, farbe: o.ausserhalb ? "planRot" : "planDunkel" });
    } else if (o.art === OBJEKT_ART.BEGINN) {
      z.kreis(X(o.x), Y(o.y), r * k, { fill: "weiss", farbe: o.ausserhalb ? "planRot" : "planDunkel", breite: e * 0.1 * k, gestrichelt: strich(lose) });
      z.text(o.kuerzel || "", X(o.x), Y(o.y + e * 0.2), { size: e * 0.52 * k, fett: true, anker: "m", farbe: "planDunkel" });
      z.text(wort, tx, ty, { ...halo, farbe: o.ausserhalb ? "planRot" : "planDunkel" });
    } else {
      // Une espèce que ce fichier ne connaît pas (un symbole ajouté ailleurs) : un losange, et son nom écrit.
      merkmale.sonstiges = true;
      z.pfad([[X(o.x), Y(o.y - r)], [X(o.x + r), Y(o.y)], [X(o.x), Y(o.y + r)], [X(o.x - r), Y(o.y)]], { geschlossen: true, fill: "weiss", farbe: "planDunkel", breite: e * 0.1 * k, rund: true, gestrichelt: strich(lose) });
      z.text(wort, tx, ty, { ...halo, farbe: "planDunkel" });
    }
    if (o.ausserhalb && o.pfeil && endlich(o.pfeil.winkel)) {
      merkmale.pfeil = true;
      const c = Math.cos(o.pfeil.winkel);
      const s = Math.sin(o.pfeil.winkel);
      const ab = hs ? halb + e * 0.25 : r;
      z.pfad([[ab + e * 0.15, -e * 0.3], [ab + e * 0.8, 0], [ab + e * 0.15, e * 0.3]].map(([px, py]) => [X(o.x + px * c - py * s), Y(o.y + px * s + py * c)]), { geschlossen: true, fill: "planRot" });
    }
  }

  // Les symboles posés par le planificateur ou par « automatisch einzeichnen » (zeichnung.objekte) :
  // les formes de l'écran (freiSymbol de LageplanZeichnung.jsx), les images de la maison où il y en a.
  merkmale.frei = new Set();
  // Le Beginn remplacé partout par le poste posé n'a plus sa ligne de légende.
  merkmale.beginn = dessin.fest.some((o) => o.art === OBJEKT_ART.BEGINN);
  for (const o of dessin.frei) {
    const r = e * 0.72;
    const hs = hausSymbol(o);
    const halb = hs ? (hs.hoehe * e) / 2 : r;
    merkmale.frei.add(o.art);
    if (o.anker && endlich(o.anker.x) && endlich(o.anker.y)) {
      if (o.verschoben || o.schematisch) merkmale.gestrichelt = true;
      z.linie(X(o.anker.x), Y(o.anker.y), X(o.x), Y(o.y), { farbe: "planDunkel", breite: e * 0.06 * k, deckkraft: 0.7, gestrichelt: strich(o.verschoben || o.schematisch) });
    }
    if (hs) haus(hs, o.x, o.y);
    else if (o.art === OBJEKT_ART.HANDSCHALTER) {
      z.pfad([[X(o.x - r * 0.9), Y(o.y - r * 0.65)], [X(o.x + r * 0.9), Y(o.y - r * 0.65)], [X(o.x + r * 0.9), Y(o.y + r * 0.65)], [X(o.x - r * 0.9), Y(o.y + r * 0.65)]], { geschlossen: true, fill: "weiss", farbe: "planDunkel", breite: e * 0.1 * k, rund: true });
      z.kreis(X(o.x), Y(o.y), r * 0.36 * k, { fill: "planRot", farbe: "planDunkel", breite: e * 0.06 * k });
    } else if (o.art === OBJEKT_ART.EINSCHALTPUNKT) {
      z.pfad([[X(o.x), Y(o.y - r * 0.6)], [X(o.x + r * 0.6), Y(o.y)], [X(o.x), Y(o.y + r * 0.6)], [X(o.x - r * 0.6), Y(o.y)]], { geschlossen: true, fill: "planRot", farbe: "weiss", breite: e * 0.06 * k });
    } else if (o.art === OBJEKT_ART.WARNBEREICH_GRENZE) {
      z.linie(X(o.x), Y(o.y - r), X(o.x), Y(o.y + r), { farbe: "planRot", breite: e * 0.16 * k, kappe: "rund" });
    }
    const wort = o.etikett || o.kuerzel || "";
    if (wort) { const [tx, ty] = etikett(`f:${o.id}`, o, halb); z.text(wort, tx, ty, { ...halo, farbe: o.ausserhalb ? "planRot" : "planDunkel" }); }
    if (o.ausserhalb && o.pfeil && endlich(o.pfeil.winkel)) {
      merkmale.pfeil = true;
      const c = Math.cos(o.pfeil.winkel);
      const s = Math.sin(o.pfeil.winkel);
      z.pfad([[halb + e * 0.45, -e * 0.3], [halb + e * 1.1, 0], [halb + e * 0.45, e * 0.3]].map(([px, py]) => [X(o.x + px * c - py * s), Y(o.y + px * s + py * c)]), { geschlossen: true, fill: "planRot" });
    }
  }

  const referenzen = (stand.zeichnung && stand.zeichnung.referenzen) || [];
  referenzen.forEach((r, i) => {
    if (!endlich(r.x) || !endlich(r.y)) return;
    z.kreis(X(r.x), Y(r.y), e * 0.42 * k, { fill: "weiss", fuellDeckkraft: 0.6, farbe: "planBlau", breite: e * 0.09 * k, gestrichelt: strich(r.km == null) });
    z.linie(X(r.x - e * 0.7), Y(r.y), X(r.x + e * 0.7), Y(r.y), { farbe: "planBlau", breite: e * 0.07 * k });
    z.linie(X(r.x), Y(r.y - e * 0.7), X(r.x), Y(r.y + e * 0.7), { farbe: "planBlau", breite: e * 0.07 * k });
    z.text(r.km == null ? `${i + 1} · km ?` : `${i + 1} · km ${kmText(r.km)}`, X(Math.min(bild.breite - e * 3, Math.max(e * 3, r.x))), Y(r.y < e * 2 ? r.y + e * 1.5 : r.y - e * 0.95), { ...halo, farbe: "planBlau" });
  });
  return merkmale;
}

const kasten = (z, r, titel) => { z.rect(r.x, r.y, r.w, r.h, { strich: 1 }); z.rect(r.x, r.y, r.w, 11, { fill: "grau", strich: 1 }); z.text(titel, r.x + r.w / 2, r.y + 8, { size: 7.5, fett: true, anker: "m" }); };

/**
 * Une page de Lageplan, mesurée avant d'être écrite.
 * @param {object} eintrag  { blatt, zeichnung, bild:{breite,hoehe}|null, hintergrund:boolean, grund:string|null, nr, von, anlage }
 * @param {(text:string,size:number,fett:boolean)=>number} messen
 * @param {object} optionen { nummer, status, version, datum }
 * @returns {{format:object, elemente:Array, hinweise:Array<{code:string}>, ueberlaeufe:Array}}
 */
export function lageplanBlattPlan(eintrag, messen, optionen = {}) {
  const z = zeichner(messen);
  const { blatt, zeichnung } = eintrag;
  const bild = hatMass(eintrag.bild) ? eintrag.bild : null;
  // Les lignes de légende qu'ajoutent les symboles posés : la page leur fait la place, le plan cède la sienne.
  const warnsystem = blatt.blattArt === "warnsystem";
  const freiArten = new Set(freieObjekte(zeichnung).map((o) => o.art));
  const freiZeilen = [
    ...FREI_LEGENDE.filter(([art]) => freiArten.has(art)).map(([, zeile]) => zeile),
    !warnsystem && freiArten.has(OBJEKT_ART.WARNGEBER) ? "wg" : null, !warnsystem && freiArten.has(OBJEKT_ART.ZENTRALE) ? "zentrale" : null,
  ].filter(Boolean);
  const mehr = freiZeilen.length * LEGENDE_ZEILE;
  const a = anordnung(bild ? bild.breite / bild.hoehe : 580 / 502, mehr);
  const entwurf = istEntwurf(optionen.status);
  kopfzeile(z, { titel: `${L.TITEL} ${optionen.nummer || blatt.sicherungsplanNr || ""}${eintrag.von > 1 ? L.BLATT_VON(eintrag.nr, eintrag.von) : ""}`, entwurf }, a.format);

  const hinweise = [];
  if (!eintrag.hintergrund) hinweise.push({ code: bild ? eintrag.grund || P.HINTERGRUND_FEHLT : P.BILDMASS_FEHLT });
  let merkmale = { gestrichelt: false, pfeil: false, sonstiges: false };
  let stand = null;
  let k = 0;
  const ort = { x: a.plan.x, y: a.plan.y, w: a.plan.w, h: a.plan.h };
  if (bild) {
    k = Math.min(a.plan.w / bild.breite, a.plan.h / bild.hoehe);
    ort.w = bild.breite * k;
    ort.h = bild.hoehe * k;
    ort.x = a.plan.x + (a.plan.w - ort.w) / 2;
    if (eintrag.hintergrund) z.el.push({ t: "hintergrund", x: ort.x, y: ort.y, w: ort.w, h: ort.h });
    else {
      z.rect(ort.x, ort.y, ort.w, ort.h, { fill: "weiss", ohneRand: true });
      const schritt = Math.max(ort.w, ort.h) / 24;
      for (let x = ort.x + schritt; x < ort.x + ort.w - 0.5; x += schritt) z.linie(x, ort.y, x, ort.y + ort.h, { breite: 0.3, farbe: "grau" });
      for (let y = ort.y + schritt; y < ort.y + ort.h - 0.5; y += schritt) z.linie(ort.x, y, ort.x + ort.w, y, { breite: 0.3, farbe: "grau" });
    }
    z.rect(ort.x, ort.y, ort.w, ort.h, { strich: 0.6, rand: "dunkelgrau" });
    stand = zeichnen(blatt, zeichnung, bild);
    if (stand.fehler) hinweise.push({ code: stand.fehler, ...(stand.detail || {}) });
    for (const h of stand.hinweise) hinweise.push(h);
    merkmale = zeichnungElemente(z, stand, ort, k, bild);
  } else z.rect(ort.x, ort.y, ort.w, ort.h, { strich: 0.6, rand: "dunkelgrau" });
  const satz = (h) => LAGEPLAN_PDF_TEXT[h.code] || LAGEPLAN_DRUCK_TEXT[h.code] || OHNE_SATZ;
  if (!eintrag.hintergrund) {
    const zeilen = umbruch(satz(hinweise[0]), Math.min(ort.w - 24, 430), 8, true, messen);
    z.rect(ort.x + 6, ort.y + 6, Math.min(ort.w - 12, 442), zeilen.length * 10.4 + 7, { fill: "weiss", strich: 0.8, rand: "rot" });
    zeilen.forEach((s, i) => z.text(s, ort.x + 12, ort.y + 16 + i * 10.4, { size: 8, fett: true, farbe: "rot" }));
  }

  // ── Les trois cases : cartouche, légende, alertes ──
  const i = a.info;
  const [feld, legende, liste] = a.spalte
    ? [{ x: i.x, y: i.y, w: i.w, h: 92 }, { x: i.x, y: i.y + 98, w: i.w, h: 152 + mehr }, { x: i.x, y: i.y + 256 + mehr, w: i.w, h: i.h - 256 - mehr }]
    : [{ x: i.x + i.w * 0.7 + 3, y: i.y, w: i.w * 0.3 - 3, h: i.h }, { x: i.x, y: i.y, w: i.w * 0.36 - 3, h: i.h }, { x: i.x + i.w * 0.36 + 3, y: i.y, w: i.w * 0.34 - 6, h: i.h }];

  kasten(z, feld, L.SCHRIFTFELD);
  const anlage = eintrag.anlage ? ` (${L.ANLAGE_ZU} ${eintrag.anlage.zu})` : "";
  const bL = Math.min(86, feld.w * 0.44);
  [[L.NR, optionen.nummer || blatt.sicherungsplanNr], [L.GLEIS, (blatt.schutzgleise || []).join(" / ")], [L.SEITE, zeichnung.seite != null ? `${zeichnung.seite}${anlage}` : "—"],
    [L.VERSION, [W.ZUSTAND[optionen.status] || W.ZUSTAND.entwurf, optionen.version != null ? `${W.VERSION} ${optionen.version}` : null].filter(Boolean).join(" · ")],
    [L.DATUM, optionen.datum]].forEach(([label, wert], n) => {
    const y = feld.y + 22 + n * 13;
    z.text(label, feld.x + 4, y, { size: 6.5, farbe: "dunkelgrau", max: bL - 6, feld: label });
    z.text(wert || "—", feld.x + bL, y, { size: 7.5, fett: true, max: feld.w - bL - 4, feld: label });
  });

  kasten(z, legende, L.LEGENDE);
  const u = 7;
  const FREI_WORT = { posten: L.POSTEN, handschalter: L.HANDSCHALTER, einschaltpunkt: L.EINSCHALTPUNKT, grenze: L.GRENZE, wg: L.WARNGEBER, zentrale: L.ZENTRALE };
  const beginnHaus = hausSymbol({ art: OBJEKT_ART.BEGINN, kuerzel: eintrag.kuerzel }, { postenGesetzt: freiArten.has(OBJEKT_ART.POSTEN_HFE) });
  /** Une image de la maison dans la légende : 9,6 points de haut, centrée sur (cx, cy). */
  const legendeBild = (art, cx, cy) => { const hs = hausSymbol({ art }); const h = 9.6; const w = (h * hs.breite) / hs.hoehe; z.el.push({ t: "bild", art: hs.bild, x: cx - w / 2, y: cy - h / 2, w, h }); };
  const zeilenL = [
    ["zone", L.ARBEITSSTELLE], ["as", L.ANNAEHERUNG], stand && !stand.fehler && merkmale.beginn === false ? null : ["beginn", L.BEGINN], warnsystem ? ["wg", L.WARNGEBER] : null, warnsystem ? ["zentrale", L.ZENTRALE] : null,
    ...freiZeilen.map((zeile) => [zeile, FREI_WORT[zeile]]),
    ["referenz", L.REFERENZ], merkmale.sonstiges ? ["sonstiges", L.SONSTIGES] : null, merkmale.gestrichelt ? ["gestrichelt", L.GESTRICHELT] : null, merkmale.pfeil ? ["pfeil", L.PFEIL] : null,
  ].filter(Boolean);
  let ly = legende.y + 16;
  const lBis = legende.y + legende.h - (stand && stand.eichung ? 22 : 3);
  for (const [art, wort] of zeilenL) {
    const zeilen = umbruch(wort, legende.w - 34, 6.3, false, messen);
    const h = Math.max(LEGENDE_ZEILE, zeilen.length * 7.6 + 2);
    if (ly + h > lBis) { z.ueberlaeufe.push({ feld: "legende", text: wort }); continue; }
    const cx = legende.x + 15;
    const cy = ly + 3.5;
    if (art === "zone") z.linie(cx - 9, cy, cx + 9, cy, { farbe: "planRot", breite: u * 0.5, deckkraft: 0.45 });
    if (art === "as") { z.linie(cx - 9, cy, cx + 9, cy, { farbe: "planRot", breite: 1 }); z.kreis(cx - 9, cy, 1.3, { fill: "planRot" }); z.kreis(cx + 9, cy, 1.3, { fill: "planRot" }); }
    if (art === "beginn" && beginnHaus) legendeBild(OBJEKT_ART.POSTEN_HFE, cx, cy);
    else if (art === "beginn") { z.kreis(cx, cy, 4.6, { fill: "weiss", farbe: "planDunkel", breite: 0.8 }); z.text(eintrag.kuerzel || "", cx, cy + 1.4, { size: 3.6, fett: true, anker: "m", farbe: "planDunkel" }); }
    if (art === "wg") legendeBild(OBJEKT_ART.WARNGEBER, cx, cy);
    if (art === "zentrale") legendeBild(OBJEKT_ART.ZENTRALE, cx, cy);
    if (art === "posten") legendeBild(OBJEKT_ART.POSTEN_HFE, cx, cy);
    if (art === "handschalter") { z.pfad([[cx - 5.6, cy - 3.6], [cx + 5.6, cy - 3.6], [cx + 5.6, cy + 3.6], [cx - 5.6, cy + 3.6]], { geschlossen: true, fill: "weiss", farbe: "planDunkel", breite: 0.8, rund: true }); z.kreis(cx, cy, 2, { fill: "planRot", farbe: "planDunkel", breite: 0.4 }); }
    if (art === "einschaltpunkt") z.pfad([[cx, cy - 3.6], [cx + 3.6, cy], [cx, cy + 3.6], [cx - 3.6, cy]], { geschlossen: true, fill: "planRot" });
    if (art === "grenze") z.linie(cx, cy - 4.4, cx, cy + 4.4, { farbe: "planRot", breite: 1.4, kappe: "rund" });
    if (art === "referenz") { z.kreis(cx, cy, 3, { fill: "weiss", farbe: "planBlau", breite: 0.7 }); z.linie(cx - 5, cy, cx + 5, cy, { farbe: "planBlau", breite: 0.5 }); z.linie(cx, cy - 5, cx, cy + 5, { farbe: "planBlau", breite: 0.5 }); }
    if (art === "sonstiges") z.pfad([[cx, cy - 4.4], [cx + 4.4, cy], [cx, cy + 4.4], [cx - 4.4, cy]], { geschlossen: true, fill: "weiss", farbe: "planDunkel", breite: 0.8 });
    if (art === "gestrichelt") z.linie(cx - 9, cy, cx + 9, cy, { farbe: "planRot", breite: 1, gestrichelt: [3, 2] });
    if (art === "pfeil") z.pfad([[cx - 3, cy - 3], [cx + 5, cy], [cx - 3, cy + 3]], { geschlossen: true, fill: "planRot" });
    zeilen.forEach((s, n) => z.text(s, legende.x + 30, ly + 6 + n * 7.6, { size: 6.3 }));
    ly += h;
  }
  // L'échelle : seulement si le dessin est calé, et seulement ce que le calage sait dire.
  if (stand && stand.eichung && k > 0 && stand.eichung.mProPx > 0) {
    const mProPt = stand.eichung.mProPx / k;
    const roh = Math.min(90, legende.w - 40) * mProPt;
    const zehner = 10 ** Math.floor(Math.log10(roh));
    const rund = [5, 2, 1].map((f) => f * zehner).find((m) => m <= roh) || zehner;
    const b = rund / mProPt;
    const y = legende.y + legende.h - 8;
    z.linie(legende.x + 8, y, legende.x + 8 + b, y, { breite: 1.2 });
    z.linie(legende.x + 8, y - 3, legende.x + 8, y + 3, { breite: 0.8 });
    z.linie(legende.x + 8 + b, y - 3, legende.x + 8 + b, y + 3, { breite: 0.8 });
    z.text(L.MASSSTAB(String(rund).replace(".", ",")), legende.x + 8, y - 5, { size: 6.3, max: legende.w - 14, feld: "massstab" });
  }

  kasten(z, liste, L.HINWEISE);
  let hy = liste.y + 19;
  const saetze = hinweise.map((h) => [satz(h), bezug(h)].filter(Boolean).join(" · "));
  if (!saetze.length) z.text(L.KEINE_HINWEISE, liste.x + 5, hy, { size: 6.5, farbe: "dunkelgrau" });
  let geschrieben = 0;
  for (const s of saetze) {
    const zeilen = umbruch(s, liste.w - 16, 6.3, false, messen);
    if (hy + zeilen.length * 7.6 > liste.y + liste.h - 10) break;
    z.text("–", liste.x + 4, hy, { size: 6.3 });
    zeilen.forEach((t, n) => z.text(t, liste.x + 11, hy + n * 7.6, { size: 6.3 }));
    hy += zeilen.length * 7.6 + 2.4;
    geschrieben += 1;
  }
  if (geschrieben < saetze.length) {
    z.text(L.WEITERE(saetze.length - geschrieben), liste.x + 11, liste.y + liste.h - 4, { size: 6.3, fett: true });
    z.ueberlaeufe.push({ feld: "hinweise", text: String(saetze.length - geschrieben) });
  }
  return { format: a.format, elemente: z.el, hinweise, ueberlaeufe: z.ueberlaeufe };
}

const drehungVon = (winkel) => (((Math.round((winkel || 0) / 90) * 90) % 360) + 360) % 360;

async function quelleLaden(pdfLib, planBytes) {
  const bytes = planBytes instanceof ArrayBuffer ? new Uint8Array(planBytes) : ArrayBuffer.isView(planBytes) ? new Uint8Array(planBytes.buffer, planBytes.byteOffset, planBytes.byteLength) : null;
  if (!bytes || !bytes.length) return { code: P.HINTERGRUND_FEHLT };
  try { return { doc: await pdfLib.PDFDocument.load(bytes, { updateMetadata: false }) }; } catch { return { code: P.HINTERGRUND_UNLESBAR }; }
}

/**
 * La page d'origine d'un dessin, incrustée dans `doc` — ou le code de ce qui l'empêche.
 * La page est prise DANS LA VUE du dessin (lageplanAnsicht.js) : tournée pour se lire droit, découpée au cadre
 * du plan. Un dessin d'avant (sans vue) est porté dans la vue proposée par le plan lu, comme à l'écran :
 * `zeichnung` rendu est alors ce dessin porté ; sans cela, le dessin reçu.
 */
async function hintergrundVon(doc, quelle, zeichnung, anlage = null) {
  if (quelle.code) return { code: quelle.code };
  const nr = zeichnung.seite;
  if (!Number.isInteger(nr)) return { code: P.SEITE_OFFEN };
  if (nr < 1 || nr > quelle.doc.getPageCount()) return { code: P.HINTERGRUND_SEITE_FEHLT };
  try {
    const page = quelle.doc.getPage(nr - 1);
    const box = page.getCropBox();
    const drehung = drehungVon(page.getRotation().angle);
    const quer = drehung === 90 || drehung === 270;
    const ganz = { breite: quer ? box.height : box.width, hoehe: quer ? box.width : box.height };
    if (!hatMass(ganz) || !page.node.Contents()) return { code: P.HINTERGRUND_UNLESBAR };
    const seitenMass = { breite: box.width, hoehe: box.height, drehung };
    const ansicht = ansichtWahl(zeichnung, seitenMass, ansichtVorschlag(anlage));
    const feld = ansichtFeld(seitenMass, ansicht);
    const mass = { breite: feld.breite, hoehe: feld.hoehe };
    // Le dessin d'avant doit d'abord tenir à sa page entière : une autre forme est refusée, rien n'est étiré.
    const alt = hatMass(zeichnung.bild) ? zeichnung.bild : null;
    const altMass = zeichnung.ansicht ? mass : ganz;
    if (alt && Math.abs((alt.breite / alt.hoehe) / (altMass.breite / altMass.hoehe) - 1) > 0.01) return { code: P.HINTERGRUND_ANDERES_FORMAT };
    const breite = zeichnung.ansicht && alt ? alt.breite : ZIELBREITE_SCHIRM;
    const getragen = zeichnungUmsetzen(zeichnung, seitenMass, ansicht, { breite, hoehe: zeichnung.ansicht && alt ? alt.hoehe : Math.round((breite * mass.hoehe) / mass.breite) });
    const seite = await doc.embedPage(page, { left: box.x + feld.links, bottom: box.y + feld.unten, right: box.x + feld.rechts, top: box.y + feld.oben });
    return { seite, drehung: feld.drehung, mass, zeichnung: getragen };
  } catch { return { code: P.HINTERGRUND_UNLESBAR }; }
}

/**
 * Ajoute à `doc` une page par dessin.
 * @param {object} pdfLib  le module pdf-lib déjà chargé
 * @param {object} doc     le PDFDocument qui reçoit les pages
 * @param {object} schrift rendu par schriftenLaden(pdfLib, doc)
 * @param {{blaetter:Array, zeichnungen:object, planBytes?:Uint8Array|ArrayBuffer|null, anlagen?:Array}} eingabe
 * @param {object} optionen { nummer, status, version, datum }
 * @returns {Promise<{seiten:Array<{page:object, format:object, blattNr:number}>, hinweise:Array, ueberlaeufe:Array}>}
 */
export async function lageplanSeiten(pdfLib, doc, schrift, eingabe, optionen = {}) {
  const { eintraege, hinweise } = lageplanEintraege(eingabe.blaetter, eingabe.zeichnungen);
  const seiten = [];
  const ueberlaeufe = [];
  if (!eintraege.length) return { seiten, hinweise, ueberlaeufe };
  const quelle = await quelleLaden(pdfLib, eingabe.planBytes);
  // Les symboles de la maison : incrustés une fois dans le document, seulement si une page en porte.
  const symbole = {};
  const symboleLaden = async (elemente) => {
    const arten = [...new Set(elemente.filter((e) => e.t === "bild").map((e) => e.art))].filter((art) => !(art in symbole));
    if (!arten.length) return;
    const { SYMBOL_BILD, symbolBytes } = await import("./symbolBilder.js");
    for (const art of arten) {
      try { symbole[art] = SYMBOL_BILD[art] ? (SYMBOL_BILD[art].typ === "png" ? await doc.embedPng(symbolBytes(art)) : await doc.embedJpg(symbolBytes(art))) : null; } catch { symbole[art] = null; }
    }
  };
  for (const [i, eintrag] of eintraege.entries()) {
    const anlage = (eingabe.anlagen || []).find((x) => x.seite === eintrag.zeichnung.seite) || null;
    const h = await hintergrundVon(doc, quelle, eintrag.zeichnung, anlage);
    const z = h.zeichnung || eintrag.zeichnung;
    const bild = hatMass(z.bild) ? z.bild : h.mass ? { breite: ZIELBREITE_SCHIRM, hoehe: Math.round((ZIELBREITE_SCHIRM * h.mass.hoehe) / h.mass.breite) } : null;
    const kuerzel = eintrag.blatt.blattArt === "postenplan" ? "Sipo" : { handschalter: "HFE", technisch: "TD", posten: "Sipo" }[eintrag.blatt.einschaltArt] || "";
    const plan = lageplanBlattPlan({
      ...eintrag, zeichnung: z, bild, hintergrund: Boolean(h.seite), grund: h.code || null, nr: i + 1, von: eintraege.length, kuerzel,
      anlage,
    }, schrift.messen, optionen);
    const page = doc.addPage([plan.format.breite, plan.format.hoehe]);
    await symboleLaden(plan.elemente);
    elementeZeichnen(pdfLib, page, plan.elemente, schrift, { hintergrund: h.seite ? { seite: h.seite, drehung: h.drehung } : null, symbole });
    seiten.push({ page, format: plan.format, blattNr: eintrag.blattNr });
    for (const x of plan.hinweise) hinweise.push({ ...x, blatt: eintrag.blattNr + 1 });
    for (const x of plan.ueberlaeufe) ueberlaeufe.push({ ...x, blatt: eintrag.blattNr + 1 });
  }
  return { seiten, hinweise, ueberlaeufe };
}

/**
 * Les Lagepläne seuls, en un PDF.
 * @returns {Promise<{bytes:Uint8Array, seiten:number, hinweise:Array, ueberlaeufe:Array}>}
 */
export async function lageplanPdf(pdfLib, eingabe, optionen = {}) {
  const doc = await pdfLib.PDFDocument.create();
  const schrift = await schriftenLaden(pdfLib, doc);
  doc.setTitle(`${L.TITEL} ${optionen.nummer || ""}`.trim());
  const r = await lageplanSeiten(pdfLib, doc, schrift, eingabe, optionen);
  r.seiten.forEach((s, i) => elementeZeichnen(pdfLib, s.page, fussElemente(schrift.messen, s.format, `${L.TITEL} ${optionen.nummer || ""}`.trim(), W.SEITE_VON(i + 1, r.seiten.length)), schrift));
  return { bytes: await doc.save(), seiten: r.seiten.length, hinweise: r.hinweise, ueberlaeufe: r.ueberlaeufe };
}
