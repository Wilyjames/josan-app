// ============================================================
//  TAGESBERICHT · NETZ — « Q-E ANLEGEN » (M9, 02.12, lot netz-qe-saisie ; clé netz:qe_saisie_1202, serveur 20261202000100).
//  La logique pure du bouton de l'onglet Abläufe : les textes (allemand), la lecture de la réponse du serveur, les refus.
//  « Fertig » se lit sur la réponse IDEMPOTENTE du serveur elle-même : aucune lecture neuve. Aucun uuid n'est affiché.
// ============================================================

import { nurAnsehen } from "../../lib/planspielRecht1223.js"; export const QE_TEXT = Object.freeze({
  knopf: "Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)",
  fertig: "Q-E angelegt",
  frage: "Jetzt anlegen: 12 Aufgaben im Stamm (mit ihren Fristen), 5 neue Abläufe und je einen letzten Schritt in 3 bestehenden Abläufen (neue Version; laufende Abläufe bleiben unverändert). Bereits Vorhandenes wird nicht überschrieben.",
  ja: "Ja, Q-E anlegen",
  nein: "Abbrechen",
  laeuft: "Wird angelegt …",
  aus: "Die Q-E-Erfassung ist ausgeschaltet. Es wurde nichts geschrieben.",
  kein_recht: "Keine Berechtigung — nur die Geschäftsführung kann Q-E anlegen. Es wurde nichts geschrieben.",
  vorbedingung: "Voraussetzungen nicht erfüllt — es wurde nichts geschrieben.",
  fehler: "Q-E nicht angelegt — bitte erneut versuchen.",
  fristen_aus: "Fristen nicht angelegt, weil die Fristen ausgeschaltet sind — nach dem Einschalten noch einmal klicken.",
  pruefen: "Bitte prüfen",
  pruefen_text: "Nicht alle 12 Aufgaben wurden jetzt neu angelegt: eine Aufgabe mit gleichem Titel (auch archiviert, z. B. „SONSTIGES“ oder „SPEZIALE AUFGABEN“) wird übersprungen. Bitte Stamm › Aufgaben kontrollieren.",
});

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const zahl = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/gi;

/** Le refus du serveur en clair : 55000 clé AUS, 42501 hors Leitung, 22023 précondition (rien écrit), sinon générique. */
export function qeFehlerText(r) {
  const code = r && r.code != null ? String(r.code) : "";
  if (code === "55000") return QE_TEXT.aus;
  if (code === "42501") return nurAnsehen(QE_TEXT.kein_recht);
  if (code === "22023") {
    const was = String((r && r.fehler) || "").replace(UUID, "").replace(/^Q-E:\s*/, "").trim();
    return was ? `${QE_TEXT.vorbedingung} (${was})` : QE_TEXT.vorbedingung;
  }
  return QE_TEXT.fehler;
}

const teil = (name, x) => `${name}: ${zahl(x && x.neu)} neu, ${zahl(x && x.schon_da)} schon vorhanden`;

/** La réponse du serveur → { zeilen, fertig, pruefen }. fertig = rien d'autre à faire (aucune Frist en attente de sa clé).
 *  pruefen (réserve (2) de M3, 02.12) : au PREMIER appel, aufgaben.neu ≠ 12 ou aufgaben.schon_da > 0 — une Aufgabe homonyme
 *  (archivée comprise) a été sautée sans bruit ; l'écran le dit en orange (« Bitte prüfen »). */
export function qeErgebnis(r, { erster = false } = {}) {
  if (!istObj(r)) return { zeilen: [QE_TEXT.fehler], fertig: false, pruefen: false };
  const a = istObj(r.aufgaben) ? r.aufgaben : {};
  // M9 (02.12) : « premier appel » = le premier de ce montage ET un appel qui a écrit quelque chose ; une relance idempotente
  // après rechargement (tout « schon_da ») n'alerte pas — les comptes restent affichés (hier : rien)
  const schrieb = zahl(a.neu) + zahl(r.ablaeufe && r.ablaeufe.neu) + zahl(r.ergaenzt && r.ergaenzt.neu) > 0;
  const pruefen = erster === true && schrieb && (zahl(a.neu) !== 12 || zahl(a.schon_da) > 0);
  const fristenAus = zahl(r.fristen && r.fristen.fristen_aus);
  const zeilen = [teil("Aufgaben", r.aufgaben), teil("Abläufe", r.ablaeufe), teil("Ergänzungen", r.ergaenzt),
    fristenAus ? `Fristen: ${fristenAus} ${QE_TEXT.fristen_aus}` : teil("Fristen", r.fristen)];
  return { zeilen, fertig: fristenAus === 0, pruefen };
}
