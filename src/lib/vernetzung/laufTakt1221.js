// ============================================================
//  C2-PS-EING paquet 4 (21.12.2026) — LES ABLÄUFE SE DÉCLENCHENT SEULS, sans ouvrir « Mein Zwilling ».
//  Ordre du Chef : « tout fonctionne automatiquement jusqu'au niveau 4 ». Aujourd'hui le lanceur commun (lauf.js
//  vernetzungLauf) ne passe qu'à l'ouverture de Mein Zwilling (ZwillingAuftraege.jsx). Clé planspiel:ablaeufe_takt_1221 AN :
//  à chaque carte des clés (leserRpc.js, l'oreille déjà posée) et au plus une fois par TAKT_MS, le même passage que
//  Mein Zwilling : wirkungLaden → vernetzungLauf → faelligeAusfuehren. Chaque geste garde son niveau, ses plafonds et
//  ses protections (stufeHandeln). Navigateur seulement ; onglet caché : rien. Clé AUS : rien n'est chargé ni appelé.
// ============================================================
import { taktDarf } from "./bueroTor1222.js";   // fix:auftrag_nur_buero_1222 (AUS : toujours true)

export const TAKT_SCHALTER = "planspiel:ablaeufe_takt_1221";
export const TAKT_MS = 5 * 60 * 1000;
/** Le premier passage attend que l'app soit à l'écran : au démarrage il prenait le réseau et le processeur aux premiers chiffres (23.12.). */
export const START_RUHE_MS = 20000;

let zuletzt = 0; let laeuft = null;
const LADEN = () => Promise.all([import("./lauf.js"), import("./ausfuehren.js")]);

/** Pur : faut-il passer maintenant ? */
export function taktFaellig(karte, jetzt, letzter = zuletzt) {
  try { if (!karte || typeof karte !== "object" || karte[TAKT_SCHALTER] !== "an") return false; } catch { return false; }
  return !(Number.isFinite(letzter) && letzter > 0 && jetzt - letzter < TAKT_MS);
}

/** Appelé à chaque carte. `laden` / `umgebung` : bancs. → la promesse du passage, ou null. */
export function laufTaktKarte(karte, { laden = LADEN, umgebung = typeof window !== "undefined" ? window : null, jetzt = Date.now(), ruhe = laden === LADEN && !zuletzt ? START_RUHE_MS : 0 } = {}) {
  if (!umgebung || laeuft || !taktFaellig(karte, jetzt) || !taktDarf()) return null;
  try { if (umgebung.document && umgebung.document.hidden) return null; } catch { /* sans document : on passe */ }
  zuletzt = jetzt;
  laeuft = (async () => {
    try {
      if (ruhe > 0) await new Promise((r) => { setTimeout(r, ruhe); });
      const [lauf, aus] = await laden();
      await lauf.wirkungLaden();
      const r = await lauf.vernetzungLauf();
      if (aus && typeof aus.faelligeAusfuehren === "function") await aus.faelligeAusfuehren({});
      return r;
    } catch { return null; }
  })().finally(() => { laeuft = null; });
  return laeuft;
}
/** Bancs seulement. */
export function _bancTaktLeeren() { zuletzt = 0; laeuft = null; }
