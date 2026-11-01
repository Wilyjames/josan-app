// ============================================================
//  r363.8 · 01.11. — DER TREFFPUNKT ALS KARTEN-LINK ODER KOORDINATE.
//
//  Inhaber, 01.11. ~02:10 Paris (Zusatz an den Koordinator K1, Auftrag
//  K1-BAU-FUELZIEL, gekuerzt) : « Le trèffpunkt peut être un lien map ou un
//  point cardinal. Il faudrait que le système puisse [trouver] de ce genre de
//  choses l'adresse correspondante. … Mais le style adresse doit rester
//  éditable. On doit pouvoir, malgré tout, mettre l'adresse qu'on veut. »
//
//  Dieses Modul LIEST nur : aus einem Link oder einem Text wird ein Punkt
//  { lat, lon } — oder `null`. Es ruft kein Netz. Die Adresse zum Punkt holt
//  `adresseAusPunkt` (lib/geo.js, dieselben Quellen wie `adresseAusText`),
//  einen Kurz-Link loest der Server auf (supabase/functions/kartenlink).
//
//  KONSERVATIV wie `treffpunktAdresse` : lieber kein Punkt als ein falscher.
//  Dezimal-Koordinaten brauchen mindestens drei Nachkommastellen (« 07.00 »
//  oder « 19.1.2026 » sind nie ein Punkt), und jeder Punkt muss in den
//  gueltigen Bereich fallen (Breite ±90, Laenge ±180).
// ============================================================

/** Hosts, deren Links eine KARTE meinen. Ein anderer Link ist kein Treffpunkt-Ort. */
const KARTEN_HOST_RE = /(^|\.)((google\.[a-z.]+)|(goo\.gl)|(maps\.apple\.com)|(openstreetmap\.org)|(osm\.org))$/i;
/** Kurz-Links : im Browser nicht aufloesbar (CORS) — nur der Server folgt ihnen. */
const KURZ_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

const gueltig = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon)
  && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);
const punkt = (lat, lon) => (gueltig(lat, lon) ? { lat: +lat.toFixed(6), lon: +lon.toFixed(6) } : null);

const PAAR_RE = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

/** Ein Punkt aus einer Karten-URL — `null`, wenn keiner darin steht. */
export function punktAusKartenUrl(url) {
  let u;
  try { u = new URL(String(url || "").trim()); } catch { return null; }
  if (u.protocol === "geo:") {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(u.pathname);
    return m ? punkt(+m[1], +m[2]) : null;
  }
  if (!KARTEN_HOST_RE.test(u.hostname)) return null;
  let roh = u.href;
  try { roh = decodeURIComponent(u.href); } catch { /* bleibt roh */ }
  // Google : der Ort selbst (!3d…!4d…) ist genauer als die Kartenmitte (@…).
  let m = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(roh);
  if (m) return punkt(+m[1], +m[2]);
  for (const k of ["q", "query", "ll", "destination", "daddr", "sll", "center"]) {
    const v = u.searchParams.get(k);
    const p = v && PAAR_RE.exec(v.replace(/^loc:/i, ""));
    if (p) return punkt(+p[1], +p[2]);
  }
  m = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(roh);
  if (m) return punkt(+m[1], +m[2]);
  const mlat = u.searchParams.get("mlat"), mlon = u.searchParams.get("mlon");
  if (mlat && mlon) return punkt(+mlat, +mlon);
  m = /#map=\d+\/(-?\d+\.\d+)\/(-?\d+\.\d+)/.exec(roh);
  if (m) return punkt(+m[1], +m[2]);
  return null;
}

/** Ist das ein Karten-Link (egal ob ein Punkt darin steht) ? */
export function istKartenLink(url) {
  try { const u = new URL(String(url || "").trim()); return u.protocol === "geo:" || KARTEN_HOST_RE.test(u.hostname); }
  catch { return false; }
}

/** Ein Kurz-Link, dem nur der Server folgen kann ? */
export function istKurzLink(url) {
  try {
    const u = new URL(String(url || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const h = u.hostname.toLowerCase();
    if (h === "maps.app.goo.gl") return true;
    return KURZ_HOSTS.has(h) && /^\/maps\//.test(u.pathname);
  } catch { return false; }
}

//  Grad/Minuten/Sekunden mit Himmelsrichtung : « 49°52'14.6"N 8°39'03.2"E »,
//  « N 49° 52.243' E 8° 39.053' », « 49° 52' N, 8° 39' O ». O = Ost.
const GMS = String.raw`(\d{1,3}(?:[.,]\d+)?)\s*°\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*['′’]\s*)?(?:(\d{1,2}(?:[.,]\d+)?)\s*(?:["″”]|'')\s*)?`;
const TRENN = String.raw`[\s,;/]*`;
//  Richtung VOR der Zahl (« N 49° 52.243' E 8° 39.053' ») oder DANACH
//  (« 49°52'14.6"N 8°39'03.2"E ») — nie gemischt, sonst stiehlt die erste
//  Komponente der zweiten ihren Buchstaben.
const DMS_VOR_RE = new RegExp(String.raw`([NSEOW])\s*` + GMS + TRENN + String.raw`([NSEOW])\s*` + GMS, "i");
const DMS_NACH_RE = new RegExp(GMS + String.raw`([NSEOW])` + TRENN + GMS + String.raw`([NSEOW])`, "i");
const zahl = (s) => (s == null ? 0 : +String(s).replace(",", "."));

function komponente(r0, g, m, s) {
  const r = String(r0 || "").toUpperCase();
  if (!r) return null;
  const wert = zahl(g) + zahl(m) / 60 + zahl(s) / 3600;
  return { achse: r === "N" || r === "S" ? "lat" : "lon", wert: r === "S" || r === "W" ? -wert : wert };
}

function paar(a, b) {
  if (!a || !b || a.achse === b.achse) return null;
  return punkt(a.achse === "lat" ? a.wert : b.wert, a.achse === "lon" ? a.wert : b.wert);
}

/** Ein Punkt aus einem TEXT (Dezimal oder Grad mit Himmelsrichtung) — oder `null`. */
export function punktAusText(text) {
  const t = String(text || "");
  const v = DMS_VOR_RE.exec(t);
  if (v) {
    const p = paar(komponente(v[1], v[2], v[3], v[4]), komponente(v[5], v[6], v[7], v[8]));
    if (p) return p;
  }
  const n = DMS_NACH_RE.exec(t);
  if (n) {
    const p = paar(komponente(n[4], n[1], n[2], n[3]), komponente(n[8], n[5], n[6], n[7]));
    if (p) return p;
  }
  const m = /(?:^|[^\d.])(-?\d{1,2}\.\d{3,})\s*°?\s*([NS])?\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})\s*°?\s*([EOW])?(?![\d.])/i.exec(t);
  if (m) {
    const lat = (m[2] && m[2].toUpperCase() === "S" ? -1 : 1) * +m[1];
    const lon = (m[4] && m[4].toUpperCase() === "W" ? -1 : 1) * +m[3];
    return punkt(lat, lon);
  }
  return null;
}
