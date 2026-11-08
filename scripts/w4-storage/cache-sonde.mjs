// =============================================================================
// scripts/w4-storage/cache-sonde.mjs — EXT-28 / S1 (29.10.2026, K3-STORAGE,
// #36 6490580620 Punkt 1) : D'OÙ VIENT L'OBJET PÉRIMÉ APRÈS UNE RÉÉCRITURE ?
// Une sonde en lecture, qui n'écrit QUE sa propre clé `file:retest-dual-sonde`
// (ligne KV + objet), jamais contre la production (Erlaubnisliste : Staging).
// =============================================================================
//   SUPABASE_SERVICE_ROLE_KEY=… node scripts/w4-storage/cache-sonde.mjs            (ou SUPABASE_ACCESS_TOKEN → API de gestion)
//   options : --ref <staging> (défaut), --wiederholungen <n> (lectures rapprochées après
//             une réécriture, défaut 6), --pause-ms <ms> entre elles (défaut 300), --json
//
// Ce qu'elle mesure, dans l'ordre, sur la même clé, EXACTEMENT comme l'application
// dépose (storage-js : en-tête `cache-control: max-age=3600`, `x-upsert`) :
//   1. écrire v1, lire deux fois par GET /object/<bucket>/<clé> (ce que `download()`
//      fait ; la 2e lecture doit venir du CDN : cf-cache-status HIT), une fois par
//      URL signée (le chemin de l'application en mode `storage`), et l'origine par
//      /object/info (eTag = md5 du contenu, sans CDN) ;
//   2. réécrire v2, puis n lectures rapprochées par `download`, par la MÊME URL signée,
//      par `download` + `cacheNonce=<sha>` (le cache-buster officiel de storage-js) et par
//      URL signée + `cacheNonce` ; l'origine par /object/info ;
//   3. réécrire v3 avec cacheControl=60, même série ;
//   4. fin : KV à null (chemin de l'application) ; l'objet reste (rien n'est effacé).
// Chaque lecture note : frais ? (sha de la réponse = sha attendu), cf-cache-status, age,
// cache-control, etag court. La sortie ne porte ni valeur ni clé API.
// =============================================================================
import process from "node:process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { DATEIEN_BUCKET } from "../../src/lib/dateienSpeicher.js";

const STAGING = "sbiwnyrmfroabvnbjslj";
const ERLAUBTE_REFS = Object.freeze([STAGING]);
const KEY = "file:retest-dual-sonde";
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");
const kurz = (s) => (s ? String(s).slice(0, 12) : null);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function serviceSchluessel(ref) {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!process.env.SUPABASE_ACCESS_TOKEN) throw new Error("SUPABASE_SERVICE_ROLE_KEY oder SUPABASE_ACCESS_TOKEN fehlt");
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, {
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`api-keys ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("service_role nicht gefunden");
  return k.api_key;
}

function wert(n) {
  const data = `data:text/plain;base64,${Buffer.from(`cache-sonde ${n} ${new Date().toISOString()}\n`).toString("base64")}`;
  return JSON.stringify({ name: `cache-sonde-${n}.txt`, type: "text/plain", data, sha256: sha256(data) });
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d = null) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref", STAGING);
  if (!ERLAUBTE_REFS.includes(ref)) { console.error("cache-sonde : nur gegen Staging."); process.exit(2); }
  const n = Number(opt("--wiederholungen", "6")) || 6;
  const pauseMs = Number(opt("--pause-ms", "300")) || 0;
  const json = argv.includes("--json");
  const key = await serviceSchluessel(ref);
  const basis = `https://${ref}.supabase.co/storage/v1`;
  const rest = `https://${ref}.supabase.co/rest/v1`;
  const kopf = { Authorization: `Bearer ${key}`, apikey: key };
  const pfad = `${DATEIEN_BUCKET}/${KEY}`;                       // storage-js : encodeURI du chemin, pas encodeURIComponent
  const objekt = encodeURI(`${basis}/object/${pfad}`);
  const t = () => AbortSignal.timeout(60_000);
  const aus = { ref: "staging", key: kurz(sha256(KEY)), schritte: [] };
  const log = (z) => { aus.schritte.push(z); if (!json) console.log(JSON.stringify(z)); };

  const kopfzeilen = (r) => ({ status: r.status, cf: r.headers.get("cf-cache-status"), age: r.headers.get("age"),
    cacheControl: r.headers.get("cache-control"), etag: kurz((r.headers.get("etag") || "").replace(/"/g, "")) });
  const lesen = async (name, url, erwartet, mitKopf = true) => {
    const r = await fetch(url, { headers: mitKopf ? kopf : {}, signal: t(), cache: "no-store" });
    const text = r.ok ? await r.text() : null;
    const z = { lesen: name, frisch: text != null && sha256(text) === sha256(erwartet), gelesen: kurz(text == null ? null : sha256(text)),
      erwartet: kurz(sha256(erwartet)), ...kopfzeilen(r) };
    if (!r.ok) z.fehler = (text == null ? await r.text() : "").replace(/token=[^&"\s]+/g, "token=…").slice(0, 120);
    log(z);
    return z;
  };
  const mehrfach = async (name, url, erwartet, mitKopf) => {
    const reihe = [];
    for (let i = 0; i < n; i += 1) { reihe.push(await lesen(`${name} #${i + 1}`, url, erwartet, mitKopf)); if (pauseMs) await pause(pauseMs); }
    log({ bilanz: name, frisch: reihe.filter((z) => z.frisch).length, veraltet: reihe.filter((z) => z.status === 200 && !z.frisch).length, fehler: reihe.filter((z) => z.status !== 200).length, cf: reihe.map((z) => z.cf).join(",") });
  };
  const signieren = async () => {
    const r = await fetch(encodeURI(`${basis}/object/sign/${pfad}`), { method: "POST",
      headers: { ...kopf, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 600 }), signal: t() });
    if (!r.ok) throw new Error(`sign ${r.status}`);
    const { signedURL } = await r.json();
    return encodeURI(`${basis}${signedURL}`);                   // comme storage-js createSignedUrl
  };
  const ursprung = async (erwartet) => {
    const r = await fetch(encodeURI(`${basis}/object/info/${pfad}`), { headers: kopf, signal: t(), cache: "no-store" });
    const o = r.ok ? await r.json() : null;
    const etag = o ? String(o.etag || o.eTag || (o.metadata && o.metadata.eTag) || "").replace(/"/g, "") : null;
    log({ lesen: "ursprung:info.etag", frisch: !!etag && etag === md5(erwartet), etag: kurz(etag), md5Erwartet: kurz(md5(erwartet)),
      size: o ? (o.size ?? (o.metadata && o.metadata.size) ?? null) : null, erwartetBytes: Buffer.byteLength(erwartet), status: r.status,
      cacheControl: o ? (o.cacheControl ?? (o.metadata && o.metadata.cacheControl) ?? null) : null });
  };
  const kvSetzen = async (value) => {
    const u = new URL(`${rest}/app_state`);
    u.searchParams.set("on_conflict", "key");
    const r = await fetch(u, { method: "POST", headers: { ...kopf, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ key: KEY, value, updated_at: new Date().toISOString() }), signal: t() });
    if (!r.ok) throw new Error(`KV ${r.status}`);
  };
  const ablegen = async (text, cacheControl = "3600") => {
    const r = await fetch(objekt, { method: "POST", headers: { ...kopf, "content-type": "application/json", "x-upsert": "true",
      "cache-control": `max-age=${cacheControl}` }, body: text, signal: t() });
    if (!r.ok) throw new Error(`Storage ablegen ${r.status} : ${(await r.text()).slice(0, 120)}`);
    log({ schreiben: `cacheControl=${cacheControl}`, sha: kurz(sha256(text)) });
  };
  const buster = (url, text) => url + (url.includes("?") ? "&" : "?") + "cacheNonce=" + sha256(text).slice(0, 16);

  // 1. v1 : déposer comme l'application, lire deux fois (la 2e doit venir du CDN), signer, origine
  const v1 = wert(1);
  await kvSetzen(v1); await ablegen(v1);
  await lesen("download v1 #1", objekt, v1);
  await lesen("download v1 #2", objekt, v1);
  const url1 = await signieren();
  await lesen("signiert v1 #1", url1, v1, false);
  await lesen("signiert v1 #2", url1, v1, false);
  await ursprung(v1);

  // 2. v2 : réécriture, lectures rapprochées
  const v2 = wert(2);
  await kvSetzen(v2); await ablegen(v2);
  await ursprung(v2);
  await mehrfach("download v2 (gleiche URL)", objekt, v2);
  await mehrfach("signiert v2 (gleiche URL)", url1, v2, false);
  await mehrfach("download v2 + cacheNonce", buster(objekt, v2), v2);
  await mehrfach("signiert v2 + cacheNonce", buster(url1, v2), v2, false);
  const url2 = await signieren();
  await lesen("signiert v2 neue URL", url2, v2, false);

  // 3. v3 avec cacheControl=60
  const v3 = wert(3);
  await kvSetzen(v3); await ablegen(v3, "60");
  await ursprung(v3);
  await mehrfach("download v3 (gleiche URL)", objekt, v3);
  await mehrfach("signiert v3 (URL 2)", url2, v3, false);
  await mehrfach("download v3 + cacheNonce", buster(objekt, v3), v3);

  // 4. fin
  await kvSetzen(null);
  log({ abschluss: "KV null, Objekt bleibt" });
  if (json) console.log(JSON.stringify(aus, null, 1));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("cache-sonde :", String(e && e.message || e).slice(0, 200)); process.exit(2); });
}
