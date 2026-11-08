// ============================================================
//  r363.8 · 01.11. — EIN KARTEN-KURZ-LINK WIRD EIN PUNKT, UEBER DEN SERVER.
//
//  `maps.app.goo.gl/…` kann der Browser nicht aufloesen (CORS). Die Edge
//  Function `kartenlink` folgt den Weiterleitungen (feste Host-Liste, Zeit-
//  limit, kein offener Proxy) und gibt nur `{ lat, lon }` zurueck. Hier : der
//  Aufruf, mit Frist, und das Ergebnis im Cache (Speicher der Sitzung und
//  localStorage unter einer Empreinte — der Link steht nie im Schluessel, n°443).
//  Faellt der Weg aus, rend er `{ punkt: null, grund }` — nie eine Ausnahme.
// ============================================================
import { cacheSchluessel } from "./geo.js";

const FRIST_MS = 6000;
const CACHE = new Map();

async function standardAufruf(url) {
  const { supabase } = await import("../supabase.js");
  if (!supabase || !supabase.functions) return { punkt: null, grund: "kein_server" };
  const { data, error } = await supabase.functions.invoke("kartenlink", { body: { url } });
  if (error) return { punkt: null, grund: "server" };
  return data || { punkt: null, grund: "server" };
}

const mitFrist = (p, ms) => Promise.race([p,
  new Promise((ok) => setTimeout(() => ok({ punkt: null, grund: "zeit" }), ms))]);

const gueltig = (p) => p && Number.isFinite(+p.lat) && Number.isFinite(+p.lon);

/** Der Punkt hinter einem Kurz-Link : `{ punkt: {lat,lon} | null, grund? }`. */
export async function kurzLinkPunkt(url, { aufruf = standardAufruf, fristMs = FRIST_MS } = {}) {
  const u = String(url || "").trim();
  if (!u) return { punkt: null, grund: "leer" };
  const key = await cacheSchluessel("geolink:", u);
  if (CACHE.has(key)) return { punkt: CACHE.get(key), grund: null };
  try {
    const roh = localStorage.getItem(key);
    const p = roh ? JSON.parse(roh) : null;
    if (gueltig(p)) { CACHE.set(key, p); return { punkt: p, grund: null }; }
  } catch { /* ohne localStorage : nur der Speicher */ }
  let r;
  try { r = await mitFrist(Promise.resolve(aufruf(u)), fristMs); }
  catch { r = { punkt: null, grund: "netz" }; }
  const p = r && gueltig(r.punkt) ? { lat: +r.punkt.lat, lon: +r.punkt.lon } : null;
  if (!p) return { punkt: null, grund: (r && r.grund) || "kein_ziel" };
  CACHE.set(key, p);
  try { localStorage.setItem(key, JSON.stringify(p)); } catch { /* voll oder gesperrt */ }
  return { punkt: p, grund: null };
}
