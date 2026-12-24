// 24.12.2026 (Z5-SERVER, tranché par COORD2) — UNE MÉMOIRE COMMUNE POUR LES ADRESSES. Clé `fix:adressen_server_1224` (AUS : comme hier, chaque
// appareil demande aux services de cartes). AN : ① l'app demande d'abord à NOTRE base ; ② rien là : l'appareil demande au service, une fois ;
// ③ il rend la réponse à la base, « introuvable » compris, pour toute l'entreprise. Un refus n'est jamais rendu. La base refuse ce que rend un
// Mitarbeiter (droit d'hier) : il lit. Base muette : le chemin d'hier. Fiche : docs/schalter/fix-adressen-server-1224.md ; migration 20261224000500.
import { readFromKarte } from "./schalterKarte.js";
import { karteHolen, karteRuht } from "./kartenRuhe1224.js";

export const ADRESSEN_SERVER_SCHALTER = "fix:adressen_server_1224";
export const adressenServerAn = () => { try { return readFromKarte()[ADRESSEN_SERVER_SCHALTER] === "an"; } catch { return false; } };

let ruf = null;
/** Bancs : `(name, args) => Promise<{ data, error }>` ; null = notre base. */
export function _basisRufSetzen(f) { ruf = typeof f === "function" ? f : null; }
const echt = async (name, args) => { const { supabase } = await import("../supabase.js"); return supabase.rpc(name, args); };
const basis = async (name, args) => { const { data, error } = await (ruf || echt)(name, args); if (error) throw error; return data; };

const ADRESSE = ["country_code", "railway", "public_transport", "building", "road", "pedestrian", "footway", "house_number", "postcode", "city", "town", "village", "municipality", "hamlet", "suburb", "county"];
const ORT = ["countrycode", "name", "street", "housenumber", "postcode", "city", "town", "village", "county"];
const nur = (o, felder) => Object.fromEntries(felder.filter((k) => o && o[k] != null).map((k) => [k, o[k]]));
/** Ce que geo.js relit de la réponse, rien de plus ; un lieu hors d'Allemagne = rien trouvé (n°140) ; null : pas une réponse de ce service. */
export function kuerzen(dienst, j) {
  if (!j || typeof j !== "object") return null;
  if (dienst === "osrm") { if (!Array.isArray(j.routes)) return j.code === "NoRoute" ? { routes: [] } : null; const r = j.routes[0]; return { routes: r && Number.isFinite(r.distance) ? [{ distance: r.distance }] : [] }; }
  if (dienst === "photon") { if (!Array.isArray(j.features)) return null; const f = j.features[0], c = f && f.geometry && f.geometry.coordinates, p = (f && f.properties) || {};
    return Array.isArray(c) && String(p.countrycode || "").toUpperCase() === "DE" ? { features: [{ geometry: { coordinates: c.slice(0, 2) }, properties: nur(p, ORT) }] } : { features: [] }; }
  const liste = Array.isArray(j), t = liste ? j[0] : j;
  if (!liste && j.error && !/unable to geocode/i.test(String(j.error))) return null;   // reverse : « Unable to geocode » = rien à cet endroit ; une autre erreur n'est pas une réponse
  if (!t || t.lat == null || t.lon == null || (t.address && String(t.address.country_code || "").toLowerCase() !== "de")) return liste ? [] : {};
  const x = { ...nur(t, ["lat", "lon", "name"]), ...(t.address ? { address: nur(t.address, ADRESSE) } : {}) };
  return liste ? [x] : x;
}
const DIENST = { "nominatim.openstreetmap.org": "nominatim", "photon.komoot.io": "photon", "router.project-osrm.org": "osrm" };
/** L'empreinte de la question ; null sans WebCrypto (alors : ni lire ni garder). */
async function empreinte(url) {
  try { return [...new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(url)))].map((b) => b.toString(16).padStart(2, "0")).join(""); } catch { return null; }
}

/** Nominatim : une demande par seconde. Ici, et non dans geoPause : une réponse de la mémoire n'attend pas. */
let zuletzt = 0, reihe = Promise.resolve();
const dran = () => (reihe = reihe.then(async () => { const w = Math.max(0, zuletzt + 1100 - Date.now()); if (w) await new Promise((r) => setTimeout(r, w)); zuletzt = Date.now(); }));

async function fragen(url) {
  const dienst = DIENST[new URL(url).hostname], key = dienst ? await empreinte(url) : null; let da = !!key;
  if (key) try { const g = await basis("adressen_gemerkt_1224", { p_schluessel: key }); if (g != null) return { status: 200, daten: g }; } catch { da = false; }
  if (dienst === "nominatim" && !karteRuht(dienst)) await dran();
  const r = await karteHolen(url); if (!r.ok) return { status: r.status };
  let j; try { j = await r.json(); } catch (e) { return { status: 200, kaputt: e }; }
  const k = da ? kuerzen(dienst, j) : null;
  if (k) basis("adressen_merken_1224", { p_schluessel: key, p_dienst: dienst, p_daten: k }).catch(() => {});   // refusée (Mitarbeiter) ou base muette : la réponse vaut quand même
  return { status: 200, daten: j };
}
const unterwegs = new Map();
/** Comme `fetch(url)` pour geo.js : { status, ok, json() }. Lève sans réseau, comme fetch. Deux écrans qui posent la même question : une seule demande. */
export async function kartenFrage(url) {
  let p = unterwegs.get(url); if (!p) { p = fragen(url); unterwegs.set(url, p); const fertig = () => unterwegs.delete(url); p.then(fertig, fertig); }
  const { status, daten, kaputt } = await p;
  return { status, ok: status >= 200 && status < 300, json: async () => { if (kaputt) throw kaputt; return daten; } };
}
