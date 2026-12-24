// Z5 · 24.12.2026 — UN SERVICE DE CARTES QUI REFUSE N'EST PAS REDEMANDÉ À CHAQUE OUVERTURE. Clé `fix:karte_ruhig_1224` (AUS : comme hier).
// Le navigateur écrit lui-même une ligne rouge en console pour chaque refus (« CORS », 403) : aucune app ne peut l'effacer, il faut ne pas demander.
// AN : après un refus, cet appareil laisse ce service tranquille 10 minutes, puis 1 h, 6 h, 24 h s'il refuse encore ; une réponse remet à zéro.
// Pendant ce temps la question finit comme une panne d'hier : « la carte ne répond pas », jamais « adresse introuvable ». Fiche : docs/schalter/fix-karte-ruhig-1224.md
import { readFromKarte } from "./schalterKarte.js";

export const KARTE_RUHIG_SCHALTER = "fix:karte_ruhig_1224";
export const karteRuhigAn = () => { try { return readFromKarte()[KARTE_RUHIG_SCHALTER] === "an"; } catch { return false; } };
export const RUHE_MIN = Object.freeze([10, 60, 360, 1440]);
const KEY = "josan:karte:ruhe";
let merk = null;   // sans stockage : pour cette page
const lesen = () => { if (!merk) { try { merk = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { merk = {}; } } return merk; };
const schreiben = () => { try { localStorage.setItem(KEY, JSON.stringify(merk)); } catch { /* pas de stockage : la page s'en souvient */ } };
const DIENSTE = ["nominatim", "photon", "osrm"], dienstVon = (url) => DIENSTE.find((d) => new URL(url).hostname.includes(d)) || "";

/** Ce service se repose-t-il sur cet appareil ? */
export function karteRuht(dienst) { if (!karteRuhigAn()) return false; const x = lesen()[dienst]; return !!x && Number(x.bis) > Date.now() && Number(x.bis) <= Date.now() + RUHE_MIN.at(-1) * 60000; }   // une horloge reculée ne l'éteint pas pour des mois
const refus = (status) => status === 401 || status === 403 || status === 429 || status >= 500;
/** `fetch`, pour les trois services de cartes. Au repos : lève, sans rien demander. L'appareil hors ligne n'accuse aucun service. */
export async function karteHolen(url) {
  const d = karteRuhigAn() ? dienstVon(url) : ""; if (d && karteRuht(d)) throw new Error("Karte ruht");
  const nein = () => { if (!d || (typeof navigator !== "undefined" && navigator.onLine === false)) return; const n = Math.min(((lesen()[d] || {}).n || 0) + 1, RUHE_MIN.length); merk[d] = { n, bis: Date.now() + RUHE_MIN[n - 1] * 60000 }; schreiben(); };
  let r; try { r = await fetch(url); } catch (e) { nein(); throw e; }
  if (d) { if (refus(r.status)) nein(); else if (lesen()[d]) { delete merk[d]; schreiben(); } }
  return r;
}
