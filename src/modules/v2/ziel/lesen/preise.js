// ============================================================
//  V2 · ZIEL · lesen/preise.js (T-B, 16.12.2026) — LES SEULS PRIX QUE L'APP CONNAÎT DÉJÀ (lecture seule, aucune requête).
//  Reçoit des lignes déjà chargées par l'app ; ne lit rien lui-même, n'écrit rien.
//  · Lit (unterkunft_entscheidungen.daten) : prix par nuit = kostenEuro ÷ naechte (même règle que
//    src/modules/unterkunft/erfahrung.js:38 preisProNachtAus), sinon angebot.preisProNachtEuro
//    (src/modules/unterkunft/entscheidung.js:1053) ; frais d'annulation angebot.stornoEuro.
//  · Logement enregistré (unterkuenfte.kosten_monat) : coût DÉJÀ engagé au mois, aucun coût marginal par lit déduit.
//  · Renfort externe, location de véhicule : aucune table ni colonne de prix dans l'app → « nicht gemessen ».
//  Rend toujours { betrag: number|null, quelle } — null = « nicht gemessen », jamais 0 par défaut.
//  PUR : aucun import.
// ============================================================

const zahl = (v) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

export const QUELLE = Object.freeze({
  entscheidung: "unterkunft_entscheidungen.daten (kostenEuro ÷ naechte)",
  angebot: "unterkunft_entscheidungen.daten.angebot.preisProNachtEuro",
  storno: "unterkunft_entscheidungen.daten.angebot.stornoEuro",
  monat: "unterkuenfte.kosten_monat",
  keine: "keine Preisquelle in der App",
});

/** Prix par nuit d'une décision de logement déjà enregistrée. */
export function bettPreisAusEntscheidung(zeile) {
  const d = (zeile && zeile.daten) || zeile || {};
  const k = zahl(d.kostenEuro), n = zahl(d.naechte);
  if (k != null && k > 0 && n != null && n > 0) return { betrag: Math.round((k / n) * 100) / 100, quelle: QUELLE.entscheidung };
  const p = zahl(d.angebot && d.angebot.preisProNachtEuro);
  if (p != null && p > 0) return { betrag: p, quelle: QUELLE.angebot };
  return { betrag: null, quelle: QUELLE.angebot };
}

/** Frais d'annulation connus d'une offre de logement. */
export function stornoAusEntscheidung(zeile) {
  const d = (zeile && zeile.daten) || zeile || {};
  const s = zahl(d.angebot && d.angebot.stornoEuro);
  return s == null ? { betrag: null, quelle: QUELLE.storno, storno: "unbekannt" } : { betrag: s, quelle: QUELLE.storno, storno: s > 0 ? "voll" : "frei" };
}

/** Un lit d'un logement enregistré : coût déjà engagé, pas de surcoût mesurable par nuit. */
export function bettAusUnterkunft(u) {
  return { betrag: null, quelle: QUELLE.monat, gebunden: zahl(u && (u.kosten_monat ?? u.kostenMonat)) };
}

/** Renfort externe ou location : aucune source de prix dans l'app. */
export const ohnePreisquelle = () => ({ betrag: null, quelle: QUELLE.keine });
