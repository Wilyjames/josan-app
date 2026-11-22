// ============================================================
//  20.11.2026 · PLANUNG NACH VERTRAG — les réglages de l'écran : LIRE SANS
//  REQUÊTE, RELIRE AVANT D'ÉCRIRE (même voie que arbzgRegelungQuellen.js,
//  hf-rouge-stamm-1120 : le banc perf-stamm « GF ≤ 3 requêtes » ne monte pas).
//  · `karteLesen` : au montage, la carte read_from DÉJÀ chargée au démarrage
//    (backendFlag.readFromKarte), sans requête ;
//  · `umschalten` : au clic, la lecture FRAÎCHE (leseReadFrom) passe AVANT
//    l'écriture. Stand frais ≠ stand affiché → on rend le stand frais et on
//    N'ÉCRIT PAS (il faut un nouveau clic) ; sinon on écrit par la RPC
//    `vertrag_kontingent_regelung_setzen` (migration 20261120094200), qui
//    n'écrit que ces deux clés et juge le droit sonder.vollzugriff.
// ============================================================
import { KONTINGENT_SPERRE_SCHALTER, KONTINGENT_TOLERANZ_SCHLUESSEL, KONTINGENT_TOLERANZ_MAX, KONTINGENT_TOLERANZ_PROZENT,
  toleranzLesen, kontingentRegelungGesetzt, kontingentSperreAn, kontingentToleranz, kontingentBasis, basisLesen, KONTINGENT_BASIS_SCHLUESSEL, KONTINGENT_SCHALTER, KONTINGENT_MONAT_SCHALTER } from "../../lib/planung/vertragsKontingent.js";

export const PNV_TEXT = Object.freeze({
  titel: "Planung nach Vertrag",
  sub: "Wochenkontingent nach Vertrag: Sperre, Toleranz, Freigaben je Woche und das Wochenkontingent ohne Vertrag. Nur Planung, nie Lohn.",
  sperre: "Einplanung über der Toleranz sperren",
  toleranz: "Toleranz über Vertrag (%)",
  nurLesen: "Ändern dürfen nur Rollen mit dem Recht „Wochenkontingent überschreiten freigeben“ (Einsatzleitung, Geschäftsführung, Administrator). Sie sehen den Stand.",
  ohneRecht: "Recht „Wochenkontingent überschreiten freigeben“ fehlt",
  gespeichert: "Gespeichert. Jede Änderung steht im Verlauf.",
  geaendert: "Inzwischen anders gespeichert — hier steht jetzt der aktuelle Stand. Bitte erneut wählen.",
  toleranzFalsch: "Eine ganze Zahl von 0 bis 100 eingeben.",
  wocheZu: "Woche anzeigen",
  wocheAuf: "Woche ausblenden",
  nichtGeladen: "Diese Woche ist in der App nicht geladen: geplante Stunden 0. Im Wochenplan öffnen, dann hier ansehen.",
  freigeben: "Für diese Woche freigeben",
  zuruecknehmen: "Freigabe zurücknehmen",
});

export const REGELUNG_RPC = "vertrag_kontingent_regelung_setzen";
export const FELD_SCHLUESSEL = Object.freeze({ sperre: KONTINGENT_SPERRE_SCHALTER, toleranz: KONTINGENT_TOLERANZ_SCHLUESSEL, basis: KONTINGENT_BASIS_SCHLUESSEL });   // 22.11 (2) : « basis » = bloquer selon la semaine ou le mois (clé planung:vertrag_kontingent_monat_1122)

/** Le stand d'une carte read_from : `{ sperre: bool, toleranz: 0–100 }` (invalide ou absente → 15). */
export const regelungAusKarte = (karte) => ({ sperre: !!(karte && karte[KONTINGENT_SPERRE_SCHALTER] === "an"),
  toleranz: toleranzLesen(karte ? karte[KONTINGENT_TOLERANZ_SCHLUESSEL] : null), ...(karte && karte[KONTINGENT_SCHALTER] === "an" && karte[KONTINGENT_MONAT_SCHALTER] === "an" ? { basis: basisLesen(karte[KONTINGENT_BASIS_SCHLUESSEL]) } : {}) });

/** Une saisie de tolérance : un entier 0–100, sinon `null` (refusée à l'écran, rien n'est écrit). */
export function toleranzEingabe(v) {
  const s = String(v == null ? "" : v).trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n >= 0 && n <= KONTINGENT_TOLERANZ_MAX ? n : null;
}

/** Montage : la carte du démarrage, sans requête (avec ce que CET onglet vient d'enregistrer). */
export async function karteLesen() {
  const { konfigAusstehend, konfigWarten } = await import("../../data/backendFlag.js");
  if (konfigAusstehend()) await konfigWarten();
  const t = kontingentToleranz();
  const b = kontingentBasis(); return { sperre: kontingentSperreAn(), toleranz: t == null ? KONTINGENT_TOLERANZ_PROZENT : t, ...(b ? { basis: b } : {}) };
}
/** Le clic : la carte fraîche (une requête). */
export async function frischLesen() {
  const { leseReadFrom } = await import("../../data/backendFlag.js");
  return regelungAusKarte(await leseReadFrom());
}
/** L'écriture d'UNE clé (RPC). `wert` : "an"/"aus" (sperre), un entier (toleranz). */
export async function regelungSetzen(feld, wert) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(REGELUNG_RPC, { p_schluessel: FELD_SCHLUESSEL[feld], p_wert: wert == null ? null : String(wert) });
  if (error) throw new Error(error.message || String(error));
  if (!data) throw new Error("Planung nach Vertrag ist aus.");
  return data;
}

/** Le clic : relire frais AVANT d'écrire. Une lecture fraîche tombée lève : rien n'est écrit. */
export async function umschalten({ angezeigt, feld, neu, lesen = frischLesen, setzen = regelungSetzen }) {
  const frisch = await lesen();
  if (!angezeigt || frisch[feld] !== angezeigt[feld]) return { stand: frisch, geschrieben: false, geaendert: true };
  await setzen(feld, feld === "sperre" ? (neu ? "an" : "aus") : feld === "basis" ? (neu === "vertrag" ? null : neu) : neu);
  kontingentRegelungGesetzt({ [feld]: neu });   // cet onglet juge tout de suite avec le nouveau réglage (la carte se relit toutes les 5 min)
  return { stand: { ...frisch, [feld]: neu }, geschrieben: true, geaendert: false };
}

// ---------- 22.11 (2) · le réglage « Sperre nach Woche oder Monat » (clé planung:vertrag_kontingent_monat_1122) ----------
export const PNV_BASIS_TEXT = Object.freeze({
  name: "Gezählt wird nach",
  wahl: Object.freeze([
    ["vertrag", "Vertrag", "Monatsvertrag nach Monat, Wochenvertrag nach Woche (empfohlen)."],
    ["woche", "Woche", "Alle nach den Stunden der Woche."],
    ["monat", "Monat", "Alle nach den Stunden des Monats."],
    ["beide", "Woche und Monat", "Beides wird geprüft, das strengere Ergebnis gilt."],
  ]),
});
export const basisSatz = (basis) => { const w = PNV_BASIS_TEXT.wahl.find((x) => x[0] === basis); return w ? w[2] : ""; };
