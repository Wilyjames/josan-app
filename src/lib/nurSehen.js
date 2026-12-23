// WER EINEN FALL SIEHT, ABER NICHT ENTSCHEIDET (A2-TERRAIN n° 63, 23.12.2026).
// Le Teamleiter voit les absences (sa vue reste), mais il ne les écrit plus depuis le 24.10.2026 (roles.js, domaine « abwesenheit ») :
// une absence non tranchée ne peut pas être sa première action. Ici, une seule question : ce fait est-il à regarder, ou à faire ?
// Aucun droit n'est lu ailleurs ni changé : la réponse suit l'écran des droits. Pure.
import { ALLE_PROFILE, DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "./roles.js";
import { rechtOderStandard } from "./rechteSpeicher.js";

const BEREICH = Object.freeze({ abwesenheit_offen: "abwesenheit" });
const schreibt = (bereich, profil) => { try { return darfSchreiben(bereich, profil, schreibRechteAktuell()); } catch { return true; } };

/** Ce profil voit ce fait sans pouvoir le régler. Une règle inconnue : non (rien ne recule). */
export function nurSehen(profil, regel) { const b = BEREICH[String(regel || "")]; return !!b && !!profil && !schreibt(b, String(profil)); }

/** Pour un tri : ce que le profil peut régler d'abord. */
export const nurSehenRang = (a) => (a && a.nurSehen ? 1 : 0);

/** « Einsatzleitung oder Geschäftsführung » : qui tranche, d'après les droits d'aujourd'hui ; l'administrateur seulement s'il est seul. */
export function entscheiderWort(regel) {
  const b = BEREICH[String(regel || "")]; if (!b) return "";
  const alle = ALLE_PROFILE.filter((p) => schreibt(b, p) && rechtOderStandard("sonder.antrag_krank", p, ["einsatzleiter", "chefin", "teamleiter", "master"]));
  const ohne = alle.filter((p) => p !== "master"), n = (ohne.length ? ohne : alle).map((p) => DROLE_LABEL[p] || p).sort((x, y) => x.localeCompare(y, "de"));
  return n.length <= 1 ? (n[0] || "") : `${n.slice(0, -1).join(", ")} oder ${n[n.length - 1]}`;
}

/** L'ajout d'une ligne : « · entscheidet: Einsatzleitung oder Geschäftsführung » ; rien pour un fait que le profil règle. `tt` : la langue de l'écran. */
export function werEntscheidet(a, tt = (x) => x) {
  if (!a || !a.nurSehen) return "";
  const wer = entscheiderWort(a.regel); return wer ? ` · ${tt("entscheidet")}: ${wer.split(/(, | oder )/).map((x) => (/^(, | oder )$/.test(x) ? (x === ", " ? x : ` ${tt("oder")} `) : tt(x))).join("")}` : "";
}
