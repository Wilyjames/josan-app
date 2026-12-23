// A1 · 23.12.2026 — « gesendet » / « gespeichert » se dit quand le serveur a répondu, pas avant. Une phrase, une porte : rueckmeldung
// (lib/ehrlicheRueckmeldung.js) juge ; ici on parle. `lauf` : ce que rend l'écriture (setMsgs, setLnState, setStammdaten …).
//   refusé (false) → l'écran l'a déjà dit, pas un mot de plus · tombé → dit en clair · hors ligne → « Noch nicht gesendet — wird übertragen … »
// Rend true quand la saisie est écrite ou gardée sur l'appareil, false quand elle est refusée ou perdue (l'appelant remet alors le texte tapé).
import { tt } from "../../i18n.js";
import { WARTET_TEXT, rueckmeldung } from "../../lib/ehrlicheRueckmeldung.js";

export async function erstNachAntwort(lauf, toast, text, schluessel = "state:msgs") {
  let r;
  try { r = await rueckmeldung(lauf, schluessel); }
  catch (e) { console.warn("[rueckmeldung]", schluessel, e); if (toast) toast(tt("Nicht gesendet: der Server hat nicht geantwortet. Bitte erneut versuchen."), "err"); return false; }
  if (r.ok && toast) toast(r.wartet ? tt(WARTET_TEXT) : text, r.wartet ? "warn" : undefined);
  return r.ok;
}
