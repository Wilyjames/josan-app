// ============================================================
//  TAGESBERICHT · RELAIS V2 (RACCORD A52 (b), AUDIT-11 n°25, 19.12.2026) — hôte HORS V2.
//  Ce que l'app lit déjà pour la leitung — le Vertretungsplan (tagesbericht_vertretungsplan) et la semaine des Fristen
//  (tagesbericht_fristen_woche) — est DÉPOSÉ, tel quel, dans le relais de la V2 (anschluss/appStand.js
//  appStandTeilMelden), pour les quatre listes du bureau. Clé concept:v2_buero_listen_1219 :
//  AUS (défaut, absente, toute autre valeur, carte illisible) → rien n'est chargé ni déposé, la réponse passe telle quelle.
//  Une réponse en erreur ({ fehler }) n'est jamais déposée. La réponse rendue à l'appelant est TOUJOURS la même référence.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

const SCHALTER = "concept:v2_buero_listen_1219";   // = v2/anschluss/bueroListen.js V2_BUERO_LISTEN (banc : égalité)
const an = () => { try { return schalterAn(SCHALTER) === true; } catch { return false; } };

/** `.then(v2BueroRelais("vertretungsplanServer"))` : dépose (clé AN) puis rend la même réponse. */
export const v2BueroRelais = (feld) => (antwort) => {
  if (an() && antwort && typeof antwort === "object" && !antwort.fehler) {
    import("../v2/anschluss/appStand.js").then((m) => m.appStandTeilMelden({ [feld]: antwort })).catch(() => {});
  }
  return antwort;
};
