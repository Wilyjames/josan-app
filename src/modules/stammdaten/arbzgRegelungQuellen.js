// ============================================================
//  HF-ROUGE-STAMM 20.11 — L'INTERRUPTEUR « ARBEITSZEITREGELUNG » : LIRE SANS REQUÊTE, RELIRE AVANT D'ÉCRIRE.
//
//  Banc perf-stamm-1111 (« GF ≤ 3 ») : au montage, l'écran relisait app_config
//  (GET read_from) — une requête de plus à l'ouverture des Stammdaten (GF).
//  · `karteLesen` : au montage, la carte read_from DÉJÀ chargée au démarrage
//    (backendFlag.ladeKonfig → readFromKarte, la même carte que `schalterAn`),
//    sans requête. Si la lecture du démarrage n'est pas encore rentrée, on
//    l'attend (konfigWarten ne lance rien).
//  · `umschalten` : au clic, la lecture FRAÎCHE passe AVANT l'écriture. État
//    frais ≠ état affiché → on rend l'état frais et on N'ÉCRIT PAS (il faut un
//    nouveau clic) ; sinon on écrit.
//  Le composant (ArbzgRegelungSchalter.jsx) garde l'écriture (RPC
//  arbzg_regelung_setzen) et la lecture fraîche (leseReadFrom).
// ============================================================

/** « an » seulement si la clé vaut « an » (même règle que regelungAusKarte). */
const regelungAn = (karte) => !!(karte && karte["planung:arbzg_streng"] === "an");

/** Montage : la carte du démarrage, sans requête. */
export async function karteLesen() {
  const { readFromKarte, konfigAusstehend, konfigWarten } = await import("../../data/backendFlag.js");
  if (konfigAusstehend()) await konfigWarten();
  return regelungAn(readFromKarte());
}

/** Le clic : relire frais AVANT d'écrire. Une lecture fraîche tombée lève : rien n'est écrit. */
export async function umschalten({ angezeigt, neu, lesen, setzen }) {
  const frisch = !!(await lesen());
  if (frisch !== angezeigt) return { an: frisch, geschrieben: false, geaendert: true };
  return { an: !!(await setzen(neu)), geschrieben: true, geaendert: false };
}
