// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°200 — LE VERLAUF DIT LA RÉPONSE GARDÉE.
//
//  La 2e réponse hors ligne d'un Mitarbeiter (même onglet) lève « Kollision (veraltet): state:conf2 » à l'écriture
//  de `kv.antwort` APRÈS avoir gardé la saisie dans la file. La ligne « schicht_<status> » (spure, juste après
//  sSet) n'était jamais écrite : ni au geste, ni au rejeu (ausstandSelbstErledigen ne renvoie que la VALEUR de
//  state:conf2 : ni la personne, ni la Schicht, ni l'ancien statut). La Disposition ne lisait que le refus de la
//  porte (« bestaetigung_verweigert », motif schreiben_fehlgeschlagen) pour une réponse qui arrivera.
//
//  Sous la clé `bestaetigung:gehalten_verlauf_1121` (AUS = aujourd'hui) : quand l'écriture lève et que la réponse
//  est GARDÉE (`gehalteneSchicht`, le même juge que l'écran du n°72 et la cloche du n°96), la ligne part AU GESTE,
//  même contenu que pour une réponse écrite, plus `details.gehalten = true` ; UNE fois par geste (les essais
//  rejoués d'un même geste repassent ici) ; en tâche de fond (le geste n'attend pas sa trace).
//  LIMITE : écrite au geste, la ligne reste même si la saisie est garée au rejeu (comme la cloche du n°96).
//  Le refus « schreiben_fehlgeschlagen » de la porte (lib/befehle.js) reste écrit, inchangé ; les deux lignes
//  portent l'heure de leur écriture (millisecondes d'écart).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gehalteneSchicht } from "./kollisionGehalten.js";

export const GEHALTEN_VERLAUF_SCHALTER = "bestaetigung:gehalten_verlauf_1121";
/** n°200 — seule la valeur « an » allume ; carte illisible : AUS. */
export function gehaltenVerlaufAn() {
  try { return schalterAn(GEHALTEN_VERLAUF_SCHALTER) === true; } catch { return false; }
}

let zuletzt = null;   // `<tag>|<schichtKey>|<status>|<gesteTs>` de la dernière ligne écrite

/** Appelée dans le `catch` de l'écriture de `kv.antwort`. `daten()` rend la ligne telle que la réponse écrite
 *  l'aurait posée. Rend true si la ligne part. Ne lève jamais, n'attend rien. */
export function gehalteneAntwortSpuren(err, g, spure, daten) {
  try {
    if (!gehaltenVerlaufAn()) return false;
    if (!g || !g.status || typeof spure !== "function" || typeof daten !== "function") return false;
    if (!gehalteneSchicht(err, g.tag, g.name, g.maId || null, g.schichtKey, g.status)) return false;
    const marke = [g.tag, g.schichtKey, g.status, g.gesteTs || ""].join("|");
    if (marke === zuletzt) return false;
    zuletzt = marke;
    const d = daten() || {};
    void Promise.resolve().then(() => spure({ ...d, details: { ...(d.details || {}), gehalten: true } })).catch(() => {});
    return true;
  } catch { return false; }
}
