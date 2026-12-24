// ============================================================
//  Edge Function "adressen" — DIE REGELN (reines JS, ohne Deno : fetch, Speicher und Uhr werden hineingereicht).
//  24.12.2026 (Z5-SERVER). Der Browser schickt keine Adresse mehr an einen fremden Kartendienst : er fragt hier, und hier wird jede
//  Antwort behalten. KEIN OFFENER PROXY : drei Hosts, feste Pfade, feste Parameter ; zurueck kommen nur die Felder, die die App liest.
// ============================================================
export const MAX_ANFRAGE = 1024, ZEIT_MS = 6000;
const FORMEN = [
  { host: "nominatim.openstreetmap.org", pfad: /^\/search$/, felder: ["format", "addressdetails", "limit", "countrycodes", "q"], fest: { format: "json", limit: "1", countrycodes: "de" }, dienst: "nominatim" },
  { host: "nominatim.openstreetmap.org", pfad: /^\/reverse$/, felder: ["format", "addressdetails", "zoom", "lat", "lon"], fest: { format: "json" }, dienst: "nominatim" },
  { host: "photon.komoot.io", pfad: /^\/api\/$/, felder: ["limit", "lang", "q"], fest: { limit: "1" }, dienst: "photon" },
  { host: "photon.komoot.io", pfad: /^\/reverse$/, felder: ["lang", "lat", "lon"], fest: {}, dienst: "photon" },
  { host: "router.project-osrm.org", pfad: /^\/route\/v1\/driving\/-?\d+(\.\d+)?,-?\d+(\.\d+)?;-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, felder: ["overview"], fest: { overview: "false" }, dienst: "osrm" },
];

/** Die Anfrage → { url, dienst } oder null (nicht erlaubt). */
export function erlaubt(roh) {
  let u; try { u = new URL(String(roh || "")); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.port || u.hash) return null;
  const f = FORMEN.find((x) => x.host === u.hostname && x.pfad.test(u.pathname)); if (!f) return null;
  const namen = [...u.searchParams.keys()];
  if (new Set(namen).size !== namen.length || namen.some((k) => !f.felder.includes(k)) || Object.entries(f.fest).some(([k, v]) => u.searchParams.get(k) !== v)) return null;
  if (f.felder.includes("q") && !(u.searchParams.get("q") || "").trim()) return null;
  if (f.felder.includes("lat") && !["lat", "lon"].every((k) => /^-?\d+(\.\d+)?$/.test(u.searchParams.get(k) || ""))) return null;
  return { url: u.href, dienst: f.dienst };
}
export function anfrageLesen(roh) {
  if (typeof roh !== "string" || roh.length > MAX_ANFRAGE) return null;
  try { const j = JSON.parse(roh); return erlaubt(j && j.url); } catch { return null; }
}

const nur = (o, felder) => Object.fromEntries(felder.filter((k) => o && o[k] != null).map((k) => [k, typeof o[k] === "string" ? o[k].slice(0, 200) : o[k]]));
const ADRESSE = ["country_code", "railway", "public_transport", "building", "road", "pedestrian", "footway", "house_number", "postcode", "city", "town", "village", "municipality", "hamlet", "suburb", "county"];
const treffer = (x) => (x && x.lat != null && x.lon != null ? { ...nur(x, ["lat", "lon", "name"]), ...(x.address ? { address: nur(x.address, ADRESSE) } : {}) } : null);
/** Die Antwort des Dienstes, nur was src/lib/geo.js liest → { daten, leer } ; null : keine Antwort dieses Dienstes. */
export function kuerzen(dienst, j) {
  if (dienst === "osrm") { const r = j && Array.isArray(j.routes) ? j.routes[0] : null; if (!r && !(j && typeof j.code === "string")) return null; const d = r && Number.isFinite(r.distance); return { daten: { routes: d ? [{ distance: r.distance }] : [] }, leer: !d }; }
  if (dienst === "photon") { if (!j || !Array.isArray(j.features)) return null; const f = j.features[0], c = f && f.geometry && f.geometry.coordinates;
    return Array.isArray(c) ? { daten: { features: [{ geometry: { coordinates: c.slice(0, 2) }, properties: nur(f.properties, ["countrycode", "name", "street", "housenumber", "postcode", "city", "town", "village", "county"]) }] }, leer: false } : { daten: { features: [] }, leer: true }; }
  if (Array.isArray(j)) { const t = treffer(j[0]); return { daten: t ? [t] : [], leer: !t }; }
  if (!j || typeof j !== "object") return null;
  const t = treffer(j); return { daten: t || {}, leer: !t };
}
const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

/**
 * Eine Frage. `speicher` : { gemerkt(key), merken(key, daten, leer), reihe(dienst) → ms | -1 | -2 } ; `anrufen` = fetch.
 * → { status, daten?, neu } ; `status` ist der des Dienstes (die App unterscheidet « nicht gefunden » von « antwortet nicht »).
 */
export async function beantworten({ url, dienst }, { speicher, anrufen = fetch, warten = (ms) => new Promise((r) => setTimeout(r, ms)), zeitMs = ZEIT_MS }) {
  const key = await hex(url), schon = await speicher.gemerkt(key);
  if (schon != null) return { status: 200, daten: schon, neu: false };
  const ms = await speicher.reihe(dienst);
  if (typeof ms !== "number" || !(ms >= 0)) return { status: 429, neu: false };
  if (ms > 0) await warten(ms);
  const inzwischen = ms > 0 ? await speicher.gemerkt(key) : null;   // eine andere Sitzung hat dieselbe Adresse gerade gefragt
  if (inzwischen != null) return { status: 200, daten: inzwischen, neu: false };
  const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), zeitMs);
  try {
    const r = await anrufen(url, { headers: { "User-Agent": "josan-adressen/1", Accept: "application/json" }, redirect: "error", signal: ab.signal });
    if (!r.ok) return { status: r.status, neu: true };   // ein Nein des Dienstes wird nie behalten
    const k = kuerzen(dienst, await r.json()); if (!k) return { status: 502, neu: true };
    try { await speicher.merken(key, k.daten, k.leer); } catch { /* nicht behalten : die Antwort gilt trotzdem */ }
    return { status: 200, daten: k.daten, neu: true };
  } catch { return { status: 502, neu: true }; } finally { clearTimeout(uhr); }
}
