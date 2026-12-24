// P1 · 24.12.2026 — PROJEKTE : « ✓ » se dit quand le serveur a la saisie, pas avant. Pendant une panne (503, réseau coupé), le magasin garde la
// saisie sur l'appareil et l'envoie seul au retour ; l'écran disait quand même « Nachtrag erfasst ✓ » ou « … wurde benachrichtigt ✓ ».
// Une seule porte pour tout le module : le toast passe par ici. Une erreur ou un avertissement passe tel quel ; une phrase de réussite devient
// WARTET_TEXT tant qu'une clé des Projekte attend. Ce qui n'écrit rien (liste fermée NUR_GESAGT) garde sa phrase.
import { tt } from "../../i18n.js";
import { WARTET_TEXT, wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";
import { KATALOG_KEY, NACHTRAG_KEY, PROJEKTE_KEY } from "./logic.js";
import { MEHRLEISTUNG_KEY } from "./nachtragTerrain.js";

export const PROJEKTE_SCHLUESSEL = Object.freeze([PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY, MEHRLEISTUNG_KEY]);
/** Kontrollbogen, QM-Freigabe, Nichtkonformitäten : les clés que la carte « Kontrolle » écrit. */
export const KONTROLLE_SCHLUESSEL = Object.freeze(["dokumente", "qm_freigaben", "nichtkonformitaeten"].map((k) => `state:${k}`));   // composées : ce module ne LIT pas ces clés (echtzeit-karte.mjs)
/** Les phrases sans écriture : elles restent vraies pendant la panne. */
export const NUR_GESAGT = Object.freeze(["PDF exportiert", "Keine Änderung", "Keine Änderung — dieser Nachweis ist schon beigefügt."]);

/** Le mot juste pour une phrase de réussite : { text, art }. */
export function ehrlichesWort(text, art, { schluessel = PROJEKTE_SCHLUESSEL, wartet = wartetInSchlange, t = tt } = {}) {
  if ((art && art !== "ok") || !wartet(schluessel) || NUR_GESAGT.some((s) => String(text).startsWith(t(s)))) return { text, art };
  return { text: t(WARTET_TEXT), art: "warn" };
}
/** Le toast d'un écran des Projekte, rendu honnête. Sans toast : null, comme avant. */
export const ehrlichToast = (toast, schluessel = PROJEKTE_SCHLUESSEL) => (typeof toast === "function" ? (text, art, ...mehr) => { const w = ehrlichesWort(text, art, { schluessel }); return toast(w.text, w.art, ...mehr); } : toast);
