// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LES FRISTEN AGISSENT (clé zwilling:fristen_wirken_1213 ; concept ch. 4
//  « Aucun délai n'est figé dans le code »).
//  `fristWirkt(art, element, hier, opt)` rend la valeur RÉGLÉE (zwilling_frist, la portée la plus précise : profil, puis
//  projet, puis firma) quand la clé est allumée et que la Frist existe dans la bonne unité ; sinon `hier`, la valeur codée
//  d'hier — à l'identique. Les Fristen sont lues une fois (zwilling_fristen_wirksam) puis gardées 10 minutes ; tant
//  qu'elles ne sont pas lues, la valeur d'hier vaut (jamais un délai inventé).
//  Lecteurs branchés : le moteur des Abläufe (tagesbericht/ablauf.js, échéance d'une étape : sorte « schritt »,
//  élément « <modèle>#<n° d'étape> », jours ouvrés) et la file de décisions (lib/entscheidungen.js, fenêtre d'urgence avant
//  le départ d'une Schicht : sorte « vorwarnung », élément « abfahrt », heures). Les objectifs du ch. 11 lisent les
//  Fristen « objektiv » (leitstand/ziele.js).
// ============================================================
import { fristenWirkenAn } from "./schalter.js";

export const FRISTEN_HALTEN_MS = 10 * 60 * 1000;
let FRISTEN = null;
let GELESEN_AM = 0;
let LAEUFT = null;

/** Pose les Fristen lues (bancs, ou après une lecture) ; null les oublie. */
export function fristenSetzen(liste, jetzt = Date.now()) {
  FRISTEN = Array.isArray(liste) ? liste.filter((f) => f && f.art && f.element) : null;
  GELESEN_AM = FRISTEN ? jetzt : 0;
}
export const fristenStand = () => FRISTEN;

async function lesen() {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc("zwilling_fristen_wirksam", {});
    if (!error && data && Array.isArray(data.fristen)) fristenSetzen(data.fristen);
  } catch { /* la valeur d'hier reste */ }
  finally { LAEUFT = null; }
}

/** Lance une lecture en arrière-plan si la clé est allumée et que le cache est vide ou trop vieux. */
export function fristenAuffrischen(jetzt = Date.now()) {
  if (!fristenWirkenAn() || LAEUFT) return;
  if (FRISTEN && jetzt - GELESEN_AM < FRISTEN_HALTEN_MS) return;
  if (typeof window === "undefined") return;
  LAEUFT = lesen();
}

/** La Frist réglée qui vaut, ou null. */
export function fristGefunden(art, element, { projekt = null, profil = null } = {}, liste = FRISTEN) {
  const l = (Array.isArray(liste) ? liste : []).filter((f) => f.art === art && f.element === element && f.aktiv !== false);
  return (profil && l.find((f) => f.portee === "profil" && f.portee_ref === profil))
    || (projekt && l.find((f) => f.portee === "projekt" && f.portee_ref === projekt))
    || l.find((f) => f.portee === "firma") || null;
}

/**
 * @param hier   la valeur codée d'hier (rendue telle quelle clé AUS, Frist absente, unité différente)
 * @param opt    { einheit: "werktage" | "tage" | "stunden" (attendue), projekt, profil }
 */
export function fristWirkt(art, element, hier, { einheit = "werktage", projekt = null, profil = null } = {}) {
  if (!fristenWirkenAn()) return hier;
  fristenAuffrischen();
  const f = fristGefunden(art, element, { projekt, profil });
  if (!f || f.einheit !== einheit) return hier;
  const w = Number(f.wert);
  return Number.isFinite(w) && w > 0 ? w : hier;
}

/** Les Fristen connues (sorte, élément, unité attendue, valeur d'hier, où elles agissent) — l'onglet « Fristen » du Regler. */
export const FRISTEN_KATALOG = Object.freeze([
  { art: "schritt", element: "<modell>#<nr>", einheit: "werktage", hier: null, wo: "Abläufe: Frist eines Schritts (sonst die des Modells)" },
  { art: "vorwarnung", element: "abfahrt", einheit: "stunden", hier: 72, wo: "Entscheidungen: Dringlichkeit vor Schichtbeginn" },
  { art: "objektiv", element: "entscheidung_2t", einheit: "werktage", hier: 2, wo: "Ziel Geschäftsführung: Entscheidungen" },
  { art: "objektiv", element: "blockiert_2t", einheit: "tage", hier: 2, wo: "Ziel Teamleiter: blockierte Aufgaben" },
  { art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, wo: "Ziel Einsatzleitung: Plan vor Wochenbeginn" },
  { art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, wo: "Ziel Einsatzleitung: Abwesenheit qualifiziert" },
  { art: "objektiv", element: "vorschuss_2t", einheit: "werktage", hier: 2, wo: "Ziel Lohn: Vorschüsse" },
  { art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, wo: "Ziel LN: Versand nach der Woche" },
  { art: "objektiv", element: "ruecklauf_2t", einheit: "werktage", hier: 2, wo: "Ziel LN: Rücklauf geprüft" },
  { art: "objektiv", element: "beleg_48h", einheit: "stunden", hier: 48, wo: "Ziel Kraftstoff: Tankbeleg geprüft" },
  { art: "objektiv", element: "nk_5t", einheit: "werktage", hier: 5, wo: "Ziel QM: Nichtkonformität bewertet" },
]);

/** HF1 ligne 12 (13.12) : la Stellschraube des huit conditions — combien de jours à l'avance elles bloquent des heures.
 *  Hors de FRISTEN_KATALOG (la liste de l'onglet Fristen reste celle d'hier) ; montrée sur la page des Glieder, réglée par
 *  la même porte (l'onglet Fristen, élément libre). */
export const BEDINGUNG_FRISTEN = Object.freeze([
  { art: "vorwarnung", element: "bedingung_vorlauf", einheit: "tage", hier: 28, wo: "Bedingungen: Vorlauf der Prüfung (alle acht)" },
]);

/** HF1 ligne 12 : le Vorlauf des conditions en jours (Frist « vorwarnung / bedingung_vorlauf », 1 à 90) ; clé AUS : 28. */
export const BEDINGUNG_VORLAUF_HIER = 28;
export function bedingungVorlauf() {
  const w = fristWirkt("vorwarnung", "bedingung_vorlauf", BEDINGUNG_VORLAUF_HIER, { einheit: "tage" });
  return Math.min(90, Math.max(1, Math.round(w)));
}
