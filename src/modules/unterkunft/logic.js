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
    // ③ SANS BAUSTELLE ACTIVE : son chantier n'existe plus au plan.
    if (aktiv && clean(u.baustelle) && !aktiv.has(clean(u.baustelle).toLowerCase()))
      funde.push({ typ: "unnoetig", unterkunftId: u.id, name: u.name, baustelle: u.baustelle,
        text: `${u.name}: Baustelle „${u.baustelle}" ist nicht mehr im Plan` });
    // ③b Bloc 24 : INUTILE — vide ET sans chantier actif (ou sans chantier
    //     du tout) : elle ne sert à rien ni à personne.
    if (kosten > 0 && belegt === 0
      && (!clean(u.baustelle) || (aktiv && !aktiv.has(clean(u.baustelle).toLowerCase()))))
      funde.push({ typ: "nutzlos", unterkunftId: u.id, name: u.name,
        kostenMonat: kosten,
        text: `${u.name}: nutzlos — leer und ohne aktive Baustelle (${kosten} €/Monat)` });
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

/** L'Unterkunft du CHANTIER qui a encore une place ce jour-là — pour
 *  suggérer l'einquartierung depuis la table. */
export function unterkunftFuerBaustelle(unterkuenfte, baustelle, datum) {
  const ziel = clean(baustelle).toLowerCase();
  if (!ziel) return null;
  for (const u of unterkuenfte || []) {
    if (clean(u.baustelle).toLowerCase() !== ziel) continue;
    const frei = (+u.plaetze || 0) - belegungAm(u, datum).length;
    if (frei > 0 || !+u.plaetze) return u;
  }
  return null;
}

/** Le jour d'avant, en ISO — pour borner une période quand l'homme déménage. */
export function tagVorher(datum) {
  const d = new Date(tag(datum) + "T12:00:00");
  d.setDate(d.getDate() - 1);
  return isoDay(d);
}

// ============================================================
//  LE SUIVI DES PAIEMENTS (Wortlaut 45) — mois par mois, le loyer
//  attendu contre ce qui a été payé. Rien ne se devine : sans
//  kostenMonat, rien n'est « attendu ».
// ============================================================
/** Le premier mois de vie du logement : vertragsBeginn s'il est réglé,
 *  sinon la première occupation, sinon le premier paiement. */
export function aktivAb(u) {
  const kandidaten = [
    tag(u && u.vertragsBeginn),
    ...((u && u.belegungen) || []).map((b) => tag(b.von)),
    ...((u && u.zahlungen) || []).map((z) => (z.monat ? z.monat + "-01" : null)),
  ].filter(Boolean).sort();
  return kandidaten.length ? kandidaten[0].slice(0, 7) : null;
}

/** Les mois de vie du logement, du début jusqu'à `bisMonat` (ou au terme
 *  du contrat si plus tôt). */
export function monateVon(u, bisMonat) {
  const ab = aktivAb(u);
  if (!ab || !bisMonat) return [];
  const ende = u && u.vertragsEnde ? String(u.vertragsEnde).slice(0, 7) : null;
  const stop = ende && ende < bisMonat ? ende : bisMonat;
  const out = [];
  let [j, m] = ab.split("-").map(Number);
  for (let i = 0; i < 240; i++) { // borne dure : 20 ans
    const mm = `${j}-${String(m).padStart(2, "0")}`;
    if (mm > stop) break;
    out.push(mm);
    m++; if (m > 12) { m = 1; j++; }
  }
  return out;
}

/** L'état des paiements : par mois, l'attendu (kostenMonat) contre le payé.
 *  `status` : bezahlt · teilweise · offen. */
export function zahlungsStand(u, bisMonat) {
  const soll = +(u && u.kostenMonat) || 0;
  if (!soll) return { zeilen: [], summeOffen: 0 };
  const je = new Map();
  for (const z of (u && u.zahlungen) || []) {
    if (!z.monat) continue;
    je.set(z.monat, Math.round(((je.get(z.monat) || 0) + (+z.betrag || 0)) * 100) / 100);
  }
  const zeilen = monateVon(u, bisMonat).map((monat) => {
    const ist = je.get(monat) || 0;
    return { monat, soll, ist,
      status: ist >= soll ? "bezahlt" : ist > 0 ? "teilweise" : "offen" };
  });
  const summeOffen = Math.round(zeilen.reduce((s, z) => s + Math.max(0, z.soll - z.ist), 0) * 100) / 100;
  return { zeilen, summeOffen };
}

export function unterkunftFehler(u) {
  if (!clean(u && u.name)) return "Name ist Pflicht";
  if (u.plaetze != null && String(u.plaetze) !== "" && !(+u.plaetze > 0)) return "Plätze: positive Zahl";
  if (u.kostenMonat != null && String(u.kostenMonat) !== "" && !(+u.kostenMonat >= 0)) return "Kosten dürfen nicht negativ sein";
  return null;
}


// ============================================================
//  n°113 — L'IMPAKT des Unterkünfte : l'optimisation chiffrée.
//  Loyer total/mois, coût des logements VIDES (Leer-Kosten), coût moyen
//  par tête logée, et les contrats qui expirent (auslaufend/abgelaufen).
// ============================================================
export function unterkunftImpakt(unterkuenfte = [], datumIso) {
  const heute = datumIso || new Date().toISOString().slice(0, 10);
  let gesamtMiete = 0, leerKosten = 0, koepfe = 0;
  const auslaufend = [], abgelaufen = [];
  for (const u of unterkuenfte || []) {
    const miete = +u.kostenMonat || 0;
    const abg = u.vertragsEnde && String(u.vertragsEnde).slice(0, 10) < heute;
    if (abg) {
      abgelaufen.push({ id: u.id, name: u.name, ende: u.vertragsEnde, miete });
      continue; // un contrat fini ne coûte plus — mais il se signale
    }
    gesamtMiete += miete;
    const belegt = belegungAm(u, heute).length;
    koepfe += belegt;
    if (miete > 0 && belegt === 0) leerKosten += miete;
    if (u.vertragsEnde) {
      const rest = Math.round((new Date(String(u.vertragsEnde).slice(0, 10) + "T00:00:00")
        - new Date(heute + "T00:00:00")) / 86400000);
      if (rest >= 0 && rest <= 60) auslaufend.push({ id: u.id, name: u.name, tage: rest, miete });
    }
  }
  const r2 = (x) => Math.round(x * 100) / 100;
  return { gesamtMiete: r2(gesamtMiete), leerKosten: r2(leerKosten),
    jeKopf: koepfe > 0 ? r2(gesamtMiete / koepfe) : null, koepfe,
    auslaufend: auslaufend.sort((a, b) => a.tage - b.tage), abgelaufen };
}
