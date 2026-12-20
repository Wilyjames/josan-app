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
//  22.11 (8) : puis le SERVEUR est relu une fois (un autre appareil a pu retirer la Schicht). N'écrit rien.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { namensSchluessel, clean } from "../../lib/format.js";
import { DAYS_S } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { planBasis, planungRepository } from "../../data/repositories/planung.js";

export const SENDEN_NUR_GESPEICHERT_SCHALTER = "planung:senden_nur_gespeichert_1122";
export function sendenNurGespeichertAn() { try { return schalterAn(SENDEN_NUR_GESPEICHERT_SCHALTER) === true; } catch { return false; } }

// AUDIT A1 (30.11.2026) : la case et la personne ne suffisaient pas — une heure, une Baustelle ou une fonction
// changées à l'écran et pas encore au serveur passaient : la Mitteilung partait avec le texte de l'écran, le
// compte du Mitarbeiter portait la version du serveur. Le contenu de la Schicht entre dans la clé.
// La forme ne compte pas, seul le contenu : l'heure sans AUCUN espace et avec un seul tiret (« 07:00-15:00 » =
// « 07:00 - 15:00 » = « 07:00 – 15:00 »), la Baustelle et la fonction sans espaces en trop ni casse — sinon une
// différence d'écriture entre l'écran et le serveur bloquerait « Plan senden » à tort.
const uhrNorm = (u) => clean(u).replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, "").toLowerCase();
const textNorm = (t) => clean(t).toLocaleLowerCase("de-DE");
const schluessel = (e) => `${e.id}|${namensSchluessel(e.name)}|${uhrNorm(e.uhrzeit)}|${textNorm(e.baustelle)}|${textNorm(e.funktion)}`;

/** Les Schichten (case + personne + heure, Baustelle, fonction) que `ecran` porte et que `server` n'a pas : `[{ name, tag }]`. */
export function nichtGespeicherteSchichten(ecran, server) {
  const da = new Set(weekEinsaetze(server).filter((e) => e && e.name).map(schluessel));
  return weekEinsaetze(ecran).filter((e) => e && e.name && !da.has(schluessel(e))).map((e) => ({ name: e.name, tag: e.tag }));
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 *  La porte de « Plan senden ». Rend "" (on envoie) ou le motif (rien ne part).
 *  `basis(tag)` : la semaine tenue du serveur ; `warten(ms)` : l'attente entre deux regards (banc).
 */
export async function planNichtGespeichert(week, { basis = planBasis, warten = pause, runden = 8, schritt = 400,
  lesen = (tag) => planungRepository.readWeek(tag, { basis: false }) } = {}) {
  if (!sendenNurGespeichertAn() || !week || !week.tag) return "";
  try {
    let offen = [];
    for (let i = 0; i < runden; i++) {
      const server = basis(week.tag);
      if (!server) { offen = []; break; }
      offen = nichtGespeicherteSchichten(week, server);
      if (!offen.length) break;
      await warten(schritt);
    }
    // 22.11 (8) : la base de la page dit « pareil » (ou n'existe pas) — la vérité est le SERVEUR, relu une fois
    // (sans toucher la base de fusion). Un autre appareil a pu retirer la Schicht. Relecture tombée ou vide : la base décide.
    if (!offen.length) { try { const frisch = await lesen(week.tag); if (frisch) offen = nichtGespeicherteSchichten(week, frisch); } catch { /* la base a décidé */ } }
    if (!offen.length) return "";
    const liste = offen.slice(0, 6).map((o) => `${o.name} (${tt(DAYS_S[o.tag])})`).join(", ");
    return `${tt("Der Plan ist noch nicht gespeichert — es wurde nichts gesendet.")} ${offen.length} ${tt(offen.length === 1 ? "Schicht ist auf dem Server noch nicht gespeichert" : "Schichten sind auf dem Server noch nicht gespeichert")}: ${liste}${offen.length > 6 ? " …" : ""}. ${tt("Bitte die Seite neu laden und die Planung prüfen.")}`;
  } catch { return ""; }
}
