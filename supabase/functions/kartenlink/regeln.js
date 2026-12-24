// ============================================================
//  Edge Function "kartenlink" — DIE REGELN (reines JS, ohne Deno, ohne Netz :
//  `fetchFn` wird hineingereicht, damit eine Bank sie mit gemocktem Netz faehrt).
//
//  r363.8 · 01.11. (Inhaber, Zusatz ~02:10 Paris, Auftrag K1-BAU-FUELZIEL) :
//  ein Treffpunkt kann ein Karten-Kurz-Link sein (`maps.app.goo.gl/…`). Der
//  Browser kann ihm nicht folgen (CORS) ; diese Funktion folgt den Weiter-
//  leitungen und liest den Punkt aus der Ziel-URL.
//
//  SICHERHEIT — KEIN OFFENER PROXY :
//  ① Start nur mit https auf einem Kurz-Host der festen Liste.
//  ② JEDER Sprung wird geprueft : https, Host aus der festen Liste — sonst Ende.
//  ③ Hoechstens MAX_SPRUENGE Weiterleitungen, ein Zeitlimit fuer alles.
//  ④ Kein Inhalt wird je zurueckgegeben, nur `{ lat, lon }` oder ein Grund.
// ============================================================

export const MAX_SPRUENGE = 5;
export const ZEIT_MS = 4000;
export const MAX_LAENGE = 300;
/** Folge-Delta C : die Anfrage selbst ist klein — `{ "url": "…" }` mit hoechstens
 *  MAX_LAENGE Zeichen. Alles darueber wird nicht gelesen (413). */
export const MAX_ANFRAGE = 1024;

const START_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);
const SPRUNG_HOST_RE = /^(maps\.app\.goo\.gl|goo\.gl|(www\.|maps\.)?google\.(com|de)|consent\.google\.(com|de))$/i;

function alsUrl(s) {
  try { return new URL(String(s || "")); } catch { return null; }
}

/** Darf diese URL der ERSTE Aufruf sein ? */
export function startErlaubt(url) {
  if (typeof url !== "string" || !url || url.length > MAX_LAENGE) return false;
  const u = alsUrl(url);
  if (!u || u.protocol !== "https:" || u.username || u.password || u.port) return false;
  const h = u.hostname.toLowerCase();
  if (!START_HOSTS.has(h)) return false;
  return h === "maps.app.goo.gl" || /^\/maps\//.test(u.pathname);
}

/** Darf einer Weiterleitung auf diese URL gefolgt werden ? */
export function sprungErlaubt(url) {
  const u = alsUrl(url);
  return !!u && u.protocol === "https:" && !u.username && !u.password && !u.port
    && SPRUNG_HOST_RE.test(u.hostname);
}

const gueltig = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon)
  && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);
const punkt = (lat, lon) => (gueltig(lat, lon) ? { lat: +lat.toFixed(6), lon: +lon.toFixed(6) } : null);
const PAAR_RE = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

/** Der Punkt aus einer Google-Ziel-URL (gleiche Lesart wie src/lib/kartenpunkt.js). */
export function punktAusZielUrl(url) {
  const u = alsUrl(url);
  if (!u) return null;
  // consent.google.* : das eigentliche Ziel steht in `continue`.
  if (/^consent\.google\./i.test(u.hostname)) {
    const weiter = u.searchParams.get("continue");
    return weiter && sprungErlaubt(weiter) ? punktAusZielUrl(weiter) : null;
  }
  let roh = u.href;
  try { roh = decodeURIComponent(u.href); } catch { /* bleibt roh */ }
  let m = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(roh);
  if (m) return punkt(+m[1], +m[2]);
  for (const k of ["q", "query", "ll", "destination", "daddr", "sll", "center"]) {
    const v = u.searchParams.get(k);
    const p = v && PAAR_RE.exec(v.replace(/^loc:/i, ""));
    if (p) return punkt(+p[1], +p[2]);
  }
  m = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(roh);
  return m ? punkt(+m[1], +m[2]) : null;
}

/** Folgt dem Kurz-Link. Rend `{ punkt }` oder `{ punkt: null, grund }`. */
export async function kurzLinkAufloesen(url, { fetchFn = fetch, zeitMs = ZEIT_MS } = {}) {
  if (!startErlaubt(url)) return { punkt: null, grund: "nicht_erlaubt" };
  const ab = new AbortController();
  const uhr = setTimeout(() => ab.abort(), zeitMs);
  try {
    let jetzt = url;
    for (let i = 0; i <= MAX_SPRUENGE; i++) {
      const p = i > 0 ? punktAusZielUrl(jetzt) : null;
      if (p) return { punkt: p };
      if (i === MAX_SPRUENGE) return { punkt: null, grund: "zu_viele_spruenge" };
      const hole = () => fetchFn(jetzt, { method: "GET", redirect: "manual", signal: ab.signal,
        headers: { "User-Agent": "adress-abfrage/1" } });
      let r;
      try { r = await hole(); } catch (e) { if (ab.signal.aborted) throw e; r = await hole(); }   // F3 : EINE Wiederholung, in derselben Frist
      const ort = r && r.headers && typeof r.headers.get === "function" ? r.headers.get("location") : null;
      if (r && r.body && typeof r.body.cancel === "function") { try { await r.body.cancel(); } catch { /* leer */ } }
      if (!ort || !(r.status >= 300 && r.status < 400)) return { punkt: null, grund: "kein_ziel" };
      const naechste = new URL(ort, jetzt).href;
      if (!sprungErlaubt(naechste)) return { punkt: null, grund: "nicht_erlaubt" };
      jetzt = naechste;
    }
    return { punkt: null, grund: "kein_ziel" };
  } catch {
    return { punkt: null, grund: ab.signal.aborted ? "zeit" : "netz" };
  } finally {
    clearTimeout(uhr);
  }
}

/** Folge-Delta C : der Koerper der Anfrage, mit Groessengrenze, ohne Ausnahme.
 *  Rend `{ url }` oder `{ url: null, grund: "zu_gross" | "unlesbar" }`. */
export function anfrageUrlLesen(roh) {
  const t = typeof roh === "string" ? roh : "";
  if (t.length > MAX_ANFRAGE) return { url: null, grund: "zu_gross" };
  let j;
  try { j = JSON.parse(t); } catch { return { url: null, grund: "unlesbar" }; }
  const url = j && typeof j.url === "string" ? j.url.trim() : "";
  return url ? { url } : { url: null, grund: "unlesbar" };
}
