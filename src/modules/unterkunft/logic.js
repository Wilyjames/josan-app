// ============================================================
//  UNTERKUNFT — cahier §9 (Bloc 3.1), logique PURE.
//
//  « Adresse, Baustelle, distance, occupants, périodes, fin de contrat,
//    coût, capacité, taux d'occupation. Une colonne 🏠 à côté de chaque
//    Mitarbeiter dans le plan. Et le repérage de ce qui coûte pour rien :
//    logements vides, sous-occupés, devenus inutiles après un changement
//    de planning, contrats qui expirent. »
//
//  Forme d'une Unterkunft :
//    { id, name, adresse, baustelle, entfernungKm, plaetze, kostenMonat,
//      vertragsEnde,                    — "YYYY-MM-DD" ou "" (sans terme)
//      belegungen: [{ maId, name, von, bis }] }   — périodes d'occupation
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";

const tag = (d) => (d instanceof Date ? isoDay(d) : String(d || "").slice(0, 10));

/** Une période couvre-t-elle ce jour ? Bornes incluses ; sans `bis` : ouvert. */
export const deckt = (b, datum) => {
  const t = tag(datum);
  return !!(b && b.von && t >= b.von && (!b.bis || t <= b.bis));
};

/** Les occupants d'une Unterkunft à une date. */
export function belegungAm(u, datum) {
  return ((u && u.belegungen) || []).filter((b) => deckt(b, datum));
}

/** Taux d'occupation (0–1) à une date — null sans capacité renseignée. */
export function auslastungAm(u, datum) {
  const plaetze = +(u && u.plaetze) || 0;
  if (!plaetze) return null;
  return Math.min(1, belegungAm(u, datum).length / plaetze);
}

/** La 🏠 d'un Mitarbeiter à une date — pour la colonne du plan. */
export function maUnterkunftAm(unterkuenfte, maIdOderName, datum) {
  for (const u of unterkuenfte || []) {
    const b = ((u.belegungen) || []).find((x) =>
      (x.maId === maIdOderName || clean(x.name) === clean(maIdOderName)) && deckt(x, datum));
    if (b) return { unterkunft: u, belegung: b };
  }
  return null;
}

/** Coût par occupant et par mois — l'argument massue du repérage. */
export function kostenJeKopf(u, datum) {
  const n = belegungAm(u, datum).length;
  const k = +(u && u.kostenMonat) || 0;
  return n ? Math.round((k / n) * 100) / 100 : k;
}

// ============================================================
//  LE REPÉRAGE : ce qui coûte pour rien.
//  `baustellenAktiv` : les noms de chantiers encore actifs au plan — une
//  Unterkunft rattachée à un chantier disparu est « devenue inutile après
//  un changement de planning ».
// ============================================================
export const VERTRAG_WARNUNG_TAGE = 60;

export function verschwendung(unterkuenfte, { datum = new Date(), baustellenAktiv = null, warnTage = VERTRAG_WARNUNG_TAGE } = {}) {
  const heute = tag(datum);
  const aktiv = baustellenAktiv ? new Set([...baustellenAktiv].map((x) => clean(x).toLowerCase())) : null;
  const funde = [];
  for (const u of unterkuenfte || []) {
    const kosten = +u.kostenMonat || 0;
    const belegt = belegungAm(u, heute).length;
    const quote = auslastungAm(u, heute);
    // ① VIDE : ça coûte, personne n'y dort.
    if (kosten > 0 && belegt === 0)
      funde.push({ typ: "leer", unterkunftId: u.id, name: u.name, kostenMonat: kosten,
        text: `${u.name}: leer — ${kosten} €/Monat für niemanden` });
    // ② SOUS-OCCUPÉE : moins de la moitié des places.
    else if (quote != null && quote < 0.5 && belegt > 0)
      funde.push({ typ: "unterbelegt", unterkunftId: u.id, name: u.name,
        belegt, plaetze: +u.plaetze, kostenJeKopf: kostenJeKopf(u, heute),
        text: `${u.name}: ${belegt}/${u.plaetze} belegt — ${kostenJeKopf(u, heute)} € je Kopf` });
    // ③ INUTILE : son chantier n'existe plus au plan.
    if (aktiv && clean(u.baustelle) && !aktiv.has(clean(u.baustelle).toLowerCase()))
      funde.push({ typ: "unnoetig", unterkunftId: u.id, name: u.name, baustelle: u.baustelle,
        text: `${u.name}: Baustelle „${u.baustelle}" ist nicht mehr im Plan` });
    // ④ CONTRAT QUI EXPIRE : décider avant l'échéance, pas après.
    if (u.vertragsEnde) {
      const rest = Math.round((new Date(u.vertragsEnde + "T00:00:00") - new Date(heute + "T00:00:00")) / 86400000);
      if (rest >= 0 && rest <= warnTage)
        funde.push({ typ: "vertrag_endet", unterkunftId: u.id, name: u.name,
          vertragsEnde: u.vertragsEnde, tage: rest,
          text: `${u.name}: Vertrag endet in ${rest} Tagen (${u.vertragsEnde})` });
      else if (rest < 0 && (kosten > 0 || belegt > 0))
        funde.push({ typ: "vertrag_abgelaufen", unterkunftId: u.id, name: u.name,
          vertragsEnde: u.vertragsEnde, text: `${u.name}: Vertrag ist am ${u.vertragsEnde} abgelaufen` });
    }
  }
  return funde;
}

/** Chevauchement : le même Mitarbeiter dans DEUX logements le même jour est
 *  une erreur de saisie qui coûte double — signalée, jamais absorbée. */
export function doppelBelegungen(unterkuenfte, datum = new Date()) {
  const heute = tag(datum);
  const je = new Map();
  for (const u of unterkuenfte || [])
    for (const b of belegungAm(u, heute)) {
      const k = b.maId || clean(b.name);
      if (!k) continue;
      (je.get(k) || je.set(k, []).get(k)).push({ unterkunft: u.name, belegung: b });
    }
  return [...je.entries()].filter(([, l]) => l.length > 1)
    .map(([ma, orte]) => ({ ma, orte: orte.map((o) => o.unterkunft) }));
}

export function unterkunftFehler(u) {
  if (!clean(u && u.name)) return "Name ist Pflicht";
  if (u.plaetze != null && String(u.plaetze) !== "" && !(+u.plaetze > 0)) return "Plätze: positive Zahl";
  if (u.kostenMonat != null && String(u.kostenMonat) !== "" && !(+u.kostenMonat >= 0)) return "Kosten dürfen nicht negativ sein";
  return null;
}
