// ============================================================
//  HOTFIX 22.11.2026 (7) · « PLAN SENDEN » N'ENVOIE QUE CE QUI EST ENREGISTRÉ.
//  Ordre du propriétaire (22.11) : « Beaucoup de personnes ont eu des problèmes pour confirmer
//  leur Schicht. Corrige tout, même Plan senden. »
//
//  Constat : `planAnAlleSenden` envoie la semaine DE L'ÉCRAN. Quand une écriture a été refusée
//  (blocage, autre appareil, droit) ou n'est pas encore partie, l'écran porte des Schichten que
//  le serveur n'a pas : l'homme reçoit « bitte bestätigen » pour une Schicht qui n'existe pas
//  dans son compte, et ne peut pas la confirmer.
//
//  Sous read_from["planung:senden_nur_gespeichert_1122"] === "an" (AUS par défaut ; fiche
//  docs/schalter/planung-senden-nur-gespeichert-1122.md) : avant d'envoyer, l'écran est comparé
//  à la semaine que CETTE page tient du serveur (`planBasis` : lue du serveur ou écrite avec
//  succès). Une Schicht de l'écran (case + personne) absente de cette base, encore après une
//  courte attente (l'écriture part 400 ms après le geste) : rien ne part, le message dit
//  lesquelles. Base inconnue ou lecture tombée : on envoie comme hier (jamais un blocage inventé).
//  Ne lit aucun réseau, n'écrit rien.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { namensSchluessel } from "../../lib/format.js";
import { DAYS_S } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { planBasis } from "../../data/repositories/planung.js";

export const SENDEN_NUR_GESPEICHERT_SCHALTER = "planung:senden_nur_gespeichert_1122";
export function sendenNurGespeichertAn() { try { return schalterAn(SENDEN_NUR_GESPEICHERT_SCHALTER) === true; } catch { return false; } }

const schluessel = (e) => `${e.id}|${namensSchluessel(e.name)}`;

/** Les Schichten (case + personne) que `ecran` porte et que `server` n'a pas : `[{ name, tag }]`. */
export function nichtGespeicherteSchichten(ecran, server) {
  const da = new Set(weekEinsaetze(server).filter((e) => e && e.name).map(schluessel));
  return weekEinsaetze(ecran).filter((e) => e && e.name && !da.has(schluessel(e))).map((e) => ({ name: e.name, tag: e.tag }));
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 *  La porte de « Plan senden ». Rend "" (on envoie) ou le motif (rien ne part).
 *  `basis(tag)` : la semaine tenue du serveur ; `warten(ms)` : l'attente entre deux regards (banc).
 */
export async function planNichtGespeichert(week, { basis = planBasis, warten = pause, runden = 8, schritt = 400 } = {}) {
  if (!sendenNurGespeichertAn() || !week || !week.tag) return "";
  try {
    let offen = [];
    for (let i = 0; i < runden; i++) {
      const server = basis(week.tag);
      if (!server) return "";
      offen = nichtGespeicherteSchichten(week, server);
      if (!offen.length) return "";
      await warten(schritt);
    }
    const liste = offen.slice(0, 6).map((o) => `${o.name} (${tt(DAYS_S[o.tag])})`).join(", ");
    return `${tt("Der Plan ist noch nicht gespeichert — es wurde nichts gesendet.")} ${offen.length} ${tt(offen.length === 1 ? "Schicht fehlt auf dem Server" : "Schichten fehlen auf dem Server")}: ${liste}${offen.length > 6 ? " …" : ""}. ${tt("Bitte die Seite neu laden und die Planung prüfen.")}`;
  } catch { return ""; }
}
