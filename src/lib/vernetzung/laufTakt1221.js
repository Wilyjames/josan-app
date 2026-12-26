// ============================================================
//  C2-PS-EING paquet 4 (21.12.2026) — LES ABLÄUFE SE DÉCLENCHENT SEULS, sans ouvrir « Mein Zwilling ».
//  Ordre du Chef : « tout fonctionne automatiquement jusqu'au niveau 4 ». Aujourd'hui le lanceur commun (lauf.js
//  vernetzungLauf) ne passe qu'à l'ouverture de Mein Zwilling (ZwillingAuftraege.jsx). Clé planspiel:ablaeufe_takt_1221 AN :
//  à chaque carte des clés (leserRpc.js, l'oreille déjà posée) et au plus une fois par TAKT_MS, le même passage que
//  Mein Zwilling : wirkungLaden → vernetzungLauf → faelligeAusfuehren. Chaque geste garde son niveau, ses plafonds et
//  ses protections (stufeHandeln). Navigateur seulement ; onglet caché : rien. Clé AUS : rien n'est chargé ni appelé.
//
//  23.12.2026 (défaut trouvé par Z1) — LE PREMIER PASSAGE SE PERDAIT. À l'ouverture la carte des clés arrive avant que l'app
//  connaisse le compte ; le passage attendait alors la carte SUIVANTE, 5 min plus tard, puis encore 20 s. Maintenant :
//   · compte pas encore connu, ou onglet caché : on regarde encore, sur place, sans aucune demande au serveur ;
//   · les ordres échus partent d'abord, dès que les droits sont lus (BEREIT_MAX_MS au plus après la carte) ;
//   · la recherche de nouveaux faits (lourde) garde ses 20 s de repos ; les échus ne sont relus après elle que s'il y a du neuf.
// ============================================================
import { taktDarf, sicherNichtBuero } from "./bueroTor1222.js";   // fix:auftrag_nur_buero_1222 (AUS : toujours true)
import { rechteGeladen } from "../rechteSpeicher.js";
import { wilySteht } from "../nachDerLage.js";

export const TAKT_SCHALTER = "planspiel:ablaeufe_takt_1221";
export const TAKT_MS = 5 * 60 * 1000;
/** La carte revient elle aussi toutes les 5 min : arrivée un instant trop tôt, elle ne doit pas coûter un tour entier. */
export const TAKT_SPIEL_MS = 30000;
/** La RECHERCHE du premier passage attend que l'app soit à l'écran : au démarrage elle prenait le réseau et le processeur aux premiers chiffres (23.12.). */
export const START_RUHE_MS = 20000;
/** Les ordres échus attendent les droits, pas plus longtemps que cela après la carte. */
export const BEREIT_MAX_MS = 8000;
const BLICK_MS = 250; const BLICK_RUHIG_MS = 5000; const BLICK_ENDE_MS = 60000;

let zuletzt = 0; let laeuft = null; let blick = null;
const LADEN = () => Promise.all([import("./lauf.js"), import("./ausfuehren.js")]);
const schlafen = (ms) => new Promise((r) => { setTimeout(r, ms); });
const versteckt = (u) => { try { return !!(u.document && u.document.hidden); } catch { return false; } };
const blickEnde = () => { if (blick) clearTimeout(blick); blick = null; };

/** Pur : faut-il passer maintenant ? */
export function taktFaellig(karte, jetzt, letzter = zuletzt) {
  try { if (!karte || typeof karte !== "object" || karte[TAKT_SCHALTER] !== "an") return false; } catch { return false; }
  return !(Number.isFinite(letzter) && letzter > 0 && jetzt - letzter < TAKT_MS - TAKT_SPIEL_MS);
}

/** Appelé à chaque carte. `laden` / `umgebung` / `bereit` : bancs. → la promesse du passage, ou null (rien à faire, ou pas encore). */
export function laufTaktKarte(karte, { laden = LADEN, umgebung = typeof window !== "undefined" ? window : null, jetzt = Date.now(), ruhe = laden === LADEN && !zuletzt ? START_RUHE_MS : 0, bereit = rechteGeladen } = {}) {
  blickEnde();   // une nouvelle carte remplace l'attente de la précédente
  if (!umgebung || laeuft || !taktFaellig(karte, jetzt)) return null;
  const seit = Date.now(); const los = () => passage({ laden, jetzt, ruhe, bereit, seit });
  if (taktDarf() && !versteckt(umgebung)) return los();
  const schauen = () => {
    blick = null;
    if (taktDarf() && !versteckt(umgebung)) { los(); return; }
    const alt = Date.now() - seit; if (alt >= BLICK_ENDE_MS && sicherNichtBuero()) return;   // pas du bureau : la carte suivante regardera encore
    blick = setTimeout(schauen, alt < BLICK_ENDE_MS ? BLICK_MS : BLICK_RUHIG_MS);
  };
  blick = setTimeout(schauen, BLICK_MS);
  return null;
}
/** Un passage, un seul à la fois. `ruhe` > 0 : le premier de la session. */
function passage({ laden, jetzt, ruhe, bereit, seit }) {
  zuletzt = jetzt;
  laeuft = (async () => {
    try {
      if (ruhe > 0) while (!bereit() && Date.now() - seit < BEREIT_MAX_MS) await schlafen(BLICK_MS);
      const [lauf, aus] = await laden();
      await lauf.wirkungLaden();
      const faellige = async () => { try { return (aus && typeof aus.faelligeAusfuehren === "function" && await aus.faelligeAusfuehren({})) || {}; } catch { return {}; } };
      const f = await faellige();
      const wecken = () => { import("./puenktlich1224.js").then((m) => m.puenktlichWecken(async () => { await faellige(); wecken(); })).catch(() => {}); }; wecken();   // T5 lot 6d : à l'heure dite, pas au passage suivant (aucun geste `puenktlich` : rien)
      const rest = ruhe - (Date.now() - seit); if (rest > 0) await schlafen(rest);
      await wilySteht();   // 26.12 (A5) : la recherche demande 3 Mo de code ; à 400 kbit/s ils passaient devant la première page. Les ordres échus, eux, sont déjà partis
      const r = await lauf.vernetzungLauf();
      if ((r && r.neu) || f.gelesen > f.ausgefuehrt + (f.fakt_weg || 0)) await faellige();   // rien de neuf, rien resté : pas de seconde lecture ; retenu parce que son fait manque : la réponse serait la même
      return r;
    } catch { return null; }
  })().finally(() => { laeuft = null; });
  return laeuft;
}
/** Bancs seulement. */
export function _bancTaktLeeren() { blickEnde(); zuletzt = 0; laeuft = null; }
