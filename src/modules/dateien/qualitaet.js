// ============================================================
//  DOKUMENTE — Konzept Optimierung 08.08 §12.1/§12.2, logique PURE.
//    Doublons : hash, montant, date, référence, fournisseur, OCR
//    Qualité   : illisible, page manquante, signature absente, OCR
//                incertain, orientation, incomplet
//    §12.2     : Vollständigkeit par Baustelle
//
//  Un doublon détecté par le seul hash ne trouve que les copies exactes.
//  Or la même facture arrive photographiée deux fois, scannée puis
//  renvoyée par mail : jamais le même octet, toujours le même argent.
//  D'où deux niveaux : « identique » (le hash) et « très probablement le
//  même document » (l'identité économique).
// ============================================================
import { clean, euro } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase().replace(/\s+/g, " ");
const tag = (d) => String(d || "").slice(0, 10);
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// ---------- §12.1 les doublons ----------
export const DUBLETTE_SICHER = "identisch";
export const DUBLETTE_WAHRSCHEINLICH = "sehr wahrscheinlich";

/**
 * `dateien` : [{ id, name, hash?, betragCt?, datum?, referenz?,
 *                lieferant?, ocrText? }]
 * Rend les GROUPES de doublons — jamais une décision : le module ne
 * supprime rien, il rapproche.
 */
export function dubletten(dateien = []) {
  const liste = (dateien || []).filter(Boolean);
  const gruppen = new Map();
  const merken = (schluessel, art, grund, d) => {
    const k = art + "|" + schluessel;
    if (!gruppen.has(k)) gruppen.set(k, { art, grund, dateien: [] });
    gruppen.get(k).dateien.push(d);
  };

  for (const d of liste) {
    // ① le même octet : aucun doute
    if (clean(d.hash)) merken(clean(d.hash), DUBLETTE_SICHER, "identische Datei (Prüfsumme)", d);
    // ② la même identité économique : fournisseur + référence
    else if (clean(d.lieferant) && clean(d.referenz))
      merken(`${norm(d.lieferant)}#${norm(d.referenz)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Lieferant und gleiche Belegnummer", d);
    // ③ à défaut de référence : fournisseur + montant + date
    else if (clean(d.lieferant) && +d.betragCt > 0 && tag(d.datum))
      merken(`${norm(d.lieferant)}#${d.betragCt}#${tag(d.datum)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Lieferant, gleicher Betrag, gleicher Tag", d);
    // ④ un document sans fournisseur ni montant — le cas ordinaire du
    //   Datencenter : le même nom, sur le même dossier, le même jour.
    else if (clean(d.name) && clean(d.referenz) && tag(d.datum))
      merken(`${norm(d.name)}#${norm(d.referenz)}#${tag(d.datum)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Name, gleiche Zuordnung, gleicher Tag", d);
  }

  return [...gruppen.values()]
    .filter((g) => g.dateien.length > 1)
    .map((g) => ({ ...g, anzahl: g.dateien.length,
      betragCt: +((g.dateien[0] || {}).betragCt) || 0,
      text: `${g.dateien.length}× ${clean(g.dateien[0].name) || "Dokument"}`
        + (+g.dateien[0].betragCt ? ` (${euro(R2(g.dateien[0].betragCt / 100))})` : "")
        + ` — ${g.grund}` }))
    // le certain d'abord, puis le plus gros montant
    .sort((a, b) => (a.art === DUBLETTE_SICHER ? -1 : 1) - (b.art === DUBLETTE_SICHER ? -1 : 1)
      || b.betragCt - a.betragCt);
}

// ---------- §12.1 la qualité ----------
export const QUALITAET_MAENGEL = ["unlesbar", "seite_fehlt", "unterschrift_fehlt",
  "ocr_unsicher", "gedreht", "unvollstaendig"];
export const MANGEL_WORT = {
  unlesbar: "unlesbar", seite_fehlt: "Seite fehlt", unterschrift_fehlt: "Unterschrift fehlt",
  ocr_unsicher: "Texterkennung unsicher", gedreht: "gedreht", unvollstaendig: "unvollständig",
};
export const QUALITAET_REGELN_STANDARD = {
  ocrMindestSicherheit: 0.75,  // en dessous, le texte lu ne se croit pas
  mindestSeiten: 1,
};
export const qualitaetRegelnMitStandard = (r) => ({ ...QUALITAET_REGELN_STANDARD, ...(r || {}) });

/**
 * `datei` : { seiten?, seitenErwartet?, ocrSicherheit?, ocrText?,
 *             unterschriftNoetig?, unterschriftGefunden?, drehung?,
 *             lesbar? }
 * Ce qui n'est pas mesuré n'est pas reproché : sans indice de qualité,
 * le document est simplement « nicht geprüft ».
 */
export function qualitaet(datei = {}, regeln = null) {
  const R = qualitaetRegelnMitStandard(regeln);
  const d = datei || {};
  const maengel = [];
  const M = (art, text) => maengel.push({ art, wort: MANGEL_WORT[art], text });

  if (d.lesbar === false) M("unlesbar", "die Datei lässt sich nicht lesen");
  if (+d.seitenErwartet > 0 && +d.seiten > 0 && +d.seiten < +d.seitenErwartet)
    M("seite_fehlt", `${d.seiten} von ${d.seitenErwartet} Seiten`);
  else if (+d.seiten > 0 && +d.seiten < R.mindestSeiten)
    M("unvollstaendig", "zu wenige Seiten");
  if (d.unterschriftNoetig && d.unterschriftGefunden === false)
    M("unterschrift_fehlt", "auf dem Dokument ist keine Unterschrift zu finden");
  if (d.ocrSicherheit != null && +d.ocrSicherheit < R.ocrMindestSicherheit)
    M("ocr_unsicher", `Texterkennung nur ${Math.round(+d.ocrSicherheit * 100)} % sicher — Werte von Hand prüfen`);
  if (+d.drehung && Math.abs(+d.drehung) >= 45)
    M("gedreht", `um ${Math.round(+d.drehung)}° gedreht`);

  const geprueft = d.lesbar != null || +d.seiten > 0 || d.ocrSicherheit != null
    || d.unterschriftNoetig != null || d.drehung != null;
  return {
    maengel, geprueft,
    brauchbar: maengel.every((m) => m.art === "gedreht" || m.art === "ocr_unsicher"),
    stufe: !geprueft ? "ungeprueft"
      : !maengel.length ? "gut"
        : maengel.some((m) => m.art === "unlesbar" || m.art === "seite_fehlt") ? "schlecht" : "brauchbar",
    text: !geprueft ? "nicht geprüft"
      : maengel.length ? maengel.map((m) => m.wort).join(", ") : "in Ordnung",
  };
}

// ---------- §12.2 la complétude par Baustelle ----------
export const VOLLSTAENDIG_ZUSTAND = ["vorhanden", "fehlt", "abgelaufen", "abgelehnt", "pruefung"];
export const ZUSTAND_WORT = { vorhanden: "Vorhanden", fehlt: "Fehlt", abgelaufen: "Abgelaufen",
  abgelehnt: "Abgelehnt", pruefung: "In Prüfung" };

/**
 * §12.2 — « Vollständigkeit par Baustelle ». Pour chaque type de document
 * attendu, son état. Ce qui manque se voit d'abord ; ce qui est là ne
 * demande rien.
 *  erwartet : [{ typ, bisDatum? }]
 *  vorhanden: [{ typ, status?, gueltigBis? }]
 */
export function vollstaendigkeit({ baustelle, erwartet = [], vorhanden = [],
  heute = new Date() } = {}) {
  const h = tag(heute instanceof Date ? heute.toISOString() : heute);
  const zeilen = (erwartet || []).map((e) => {
    const treffer = (vorhanden || []).filter((v) => v && norm(v.typ) === norm(e.typ));
    if (!treffer.length) return { typ: e.typ, zustand: "fehlt" };
    // l'état le plus favorable gagne : un document refusé puis remplacé
    // n'est pas un document refusé.
    const rang = { vorhanden: 0, pruefung: 1, abgelaufen: 2, abgelehnt: 3 };
    const zustaende = treffer.map((v) => {
      if (clean(v.status) === "abgelehnt") return "abgelehnt";
      if (clean(v.status) === "pruefung") return "pruefung";
      if (tag(v.gueltigBis) && tag(v.gueltigBis) < h) return "abgelaufen";
      return "vorhanden";
    }).sort((a, b) => rang[a] - rang[b]);
    return { typ: e.typ, zustand: zustaende[0] };
  }).map((z) => ({ ...z, wort: ZUSTAND_WORT[z.zustand] }));

  const zaehler = Object.fromEntries(VOLLSTAENDIG_ZUSTAND.map((z) => [z, 0]));
  for (const z of zeilen) zaehler[z.zustand] += 1;
  const offen = zeilen.filter((z) => z.zustand !== "vorhanden");
  return {
    baustelle: clean(baustelle), zeilen, ...zaehler,
    vollstaendig: offen.length === 0,
    quote: zeilen.length ? Math.round((zaehler.vorhanden / zeilen.length) * 100) : 100,
    // ce qui manque en premier — c'est la seule partie qu'on va traiter
    offen: offen.sort((a, b) => VOLLSTAENDIG_ZUSTAND.indexOf(a.zustand) - VOLLSTAENDIG_ZUSTAND.indexOf(b.zustand)),
    text: offen.length
      ? `${zaehler.vorhanden}/${zeilen.length} — offen: ${offen.map((z) => `${z.typ} (${z.wort})`).join(", ")}`
      : `${zeilen.length}/${zeilen.length} vollständig`,
  };
}
