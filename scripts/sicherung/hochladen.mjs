// =============================================================================
// T18 · envoi de la copie chiffrée vers Cloudflare R2 (juridiction UE), API S3.
// Choix du propriétaire (12.11.2026, via M2) : R2 UE + verrouillage des objets,
// 30 quotidiennes + la 1re de chacun des 12 derniers mois, chaque nuit 02:17 Berlin.
//
// CE SCRIPT N'EFFACE RIEN ET N'ÉCRASE RIEN.
//   · taeglich/josan-sicherung-AAAA-MM-JJ.jsc   — chaque jour (If-None-Match: * : jamais écrasé)
//   · monatlich/josan-sicherung-AAAA-MM.jsc     — la PREMIÈRE de chaque mois (si absente)
//   La rétention 30 + 12 est tenue par le COMPARTIMENT, réglé une fois par le propriétaire :
//     verrous (bucket lock) taeglich/ 30 jours, monatlich/ 365 jours ;
//     cycle de vie : taeglich/ expire à 31 jours, monatlich/ à 366 jours.
//   Le banc prouve que « taeglich ≤ 30 j ∪ monatlich ≤ 12 mois » = aufbewahrung.mjs.
//
// Secrets (environnement GitHub, JAMAIS dans le dépôt ni dans un message) :
//   SICHERUNG_R2_ENDPOINT  https://<compte>.eu.r2.cloudflarestorage.com
//   SICHERUNG_R2_BUCKET    nom du compartiment (juridiction UE)
//   SICHERUNG_R2_KEY_ID / SICHERUNG_R2_SECRET  jeton R2 limité à CE compartiment, lecture + écriture
//
//   node scripts/sicherung/hochladen.mjs --datei josan-sicherung-2026-11-12.jsc --tag 2026-11-12 --info '<ligne JSON de exportieren.mjs>'
// Imprime une ligne JSON (clés posées, sha256) ; aucune clé ni donnée.
// =============================================================================
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const hex = (b) => createHash("sha256").update(b).digest("hex");
const hmac = (k, s) => createHmac("sha256", k).update(s).digest();
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

/** Signature AWS SigV4 (service s3). `region` = "auto" pour R2. Rend les en-têtes à envoyer. */
export function signieren({ methode, url, kopf = {}, koerperSha, schluesselId, geheim, region = "auto", jetzt = new Date() }) {
  const u = new URL(url);
  const amzDate = jetzt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const tag = amzDate.slice(0, 8);
  const h = { ...Object.fromEntries(Object.entries(kopf).map(([k, v]) => [k.toLowerCase(), String(v).trim()])),
    host: u.host, "x-amz-content-sha256": koerperSha, "x-amz-date": amzDate };
  const namen = Object.keys(h).sort();
  const pfad = u.pathname.split("/").map((s) => enc(decodeURIComponent(s))).join("/");
  const abfrage = [...u.searchParams.entries()].map(([k, v]) => [enc(k), enc(v)]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : 1))).map(([k, v]) => `${k}=${v}`).join("&");
  const kanon = [methode, pfad, abfrage, namen.map((n) => `${n}:${h[n]}\n`).join(""), namen.join(";"), koerperSha].join("\n");
  const bereich = `${tag}/${region}/s3/aws4_request`;
  const zuSignieren = ["AWS4-HMAC-SHA256", amzDate, bereich, hex(kanon)].join("\n");
  const k = hmac(hmac(hmac(hmac("AWS4" + geheim, tag), region), "s3"), "aws4_request");
  const sig = createHmac("sha256", k).update(zuSignieren).digest("hex");
  return { ...h, authorization: `AWS4-HMAC-SHA256 Credential=${schluesselId}/${bereich},SignedHeaders=${namen.join(";")},Signature=${sig}` };
}

/** Les deux clés d'un jour : la quotidienne, et la mensuelle du même mois. */
export function schluesselFuer(tag) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) throw new Error("T18: --tag AAAA-MM-JJ erwartet");
  return { taeglich: `taeglich/josan-sicherung-${tag}.jsc`, monatlich: `monatlich/josan-sicherung-${tag.slice(0, 7)}.jsc` };
}

/** Ce que le compartiment garde à la date `heute`, pour une suite de jours d'export : miroir de la
 *  règle du compartiment (taeglich ≤ 30 jours ; monatlich = 1er export du mois, ≤ 12 mois). */
export function imFach(tage, heute) {
  const n = (s) => Math.round(Date.parse(`${s}T00:00:00Z`) / 86400000);
  const m = (s) => Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
  const gueltig = [...new Set(tage)].filter((t) => n(t) <= n(heute)).sort();
  const erster = new Map();
  for (const t of gueltig) if (!erster.has(m(t))) erster.set(m(t), t);
  const behalten = new Set(gueltig.filter((t) => n(t) > n(heute) - 30));
  for (const [mo, t] of erster) if (mo >= m(heute) - 11) behalten.add(t);
  return gueltig.filter((t) => behalten.has(t));
}

function konfig(env = process.env) {
  const c = { endpoint: env.SICHERUNG_R2_ENDPOINT, bucket: env.SICHERUNG_R2_BUCKET, schluesselId: env.SICHERUNG_R2_KEY_ID, geheim: env.SICHERUNG_R2_SECRET };
  const fehlt = Object.entries({ SICHERUNG_R2_ENDPOINT: c.endpoint, SICHERUNG_R2_BUCKET: c.bucket, SICHERUNG_R2_KEY_ID: c.schluesselId, SICHERUNG_R2_SECRET: c.geheim }).filter(([, v]) => !v).map(([k]) => k);
  if (fehlt.length) throw new Error("T18: fehlende Geheimnisse: " + fehlt.join(", "));
  if (!/^https:\/\/[a-z0-9]+\.eu\.r2\.cloudflarestorage\.com$/.test(c.endpoint)) throw new Error("T18: SICHERUNG_R2_ENDPOINT muss https://<konto>.eu.r2.cloudflarestorage.com sein (Juridiktion EU)");
  return c;
}

/** Pose UN objet sans jamais écraser : 200 → "neu", 412 → "schon_da" (même jour rejoué). */
async function legen(c, schluessel, datei, meta, holen) {
  const url = `${c.endpoint}/${c.bucket}/${schluessel}`;
  const kopf = { "content-type": "application/octet-stream", "if-none-match": "*", ...meta };
  const h = signieren({ methode: "PUT", url, kopf, koerperSha: hex(datei), schluesselId: c.schluesselId, geheim: c.geheim });
  const r = await holen(url, { method: "PUT", headers: h, body: datei });
  if (r.status === 200) return "neu";
  if (r.status === 412) return "schon_da";
  throw new Error(`T18: PUT ${schluessel} → HTTP ${r.status}`);
}

async function gibtEs(c, schluessel, holen) {
  const url = `${c.endpoint}/${c.bucket}/${schluessel}`;
  const h = signieren({ methode: "HEAD", url, koerperSha: hex(""), schluesselId: c.schluesselId, geheim: c.geheim });
  const r = await holen(url, { method: "HEAD", headers: h });
  if (r.status === 200) return true;
  if (r.status === 404) return false;
  throw new Error(`T18: HEAD ${schluessel} → HTTP ${r.status}`);
}

/** T18 ⑥ : relit l'objet sur R2 et calcule son SHA-256 (la preuve avant toute sortie de la base). */
async function nachlesen(c, schluessel, holen) {
  const url = `${c.endpoint}/${c.bucket}/${schluessel}`;
  const h = signieren({ methode: "GET", url, koerperSha: hex(""), schluesselId: c.schluesselId, geheim: c.geheim });
  const r = await holen(url, { method: "GET", headers: h });
  if (r.status !== 200) throw new Error(`T18: GET ${schluessel} → HTTP ${r.status} (keine R2-Bestätigung)`);
  const koerper = Buffer.from(await r.arrayBuffer());
  const meta = r.headers && typeof r.headers.get === "function" ? r.headers.get("x-amz-meta-sha256") : null;
  return { sha: hex(koerper), meta };
}

/** L'envoi d'un jour. `holen` = fetch (le banc passe un double). */
export async function hochladen({ datei, tag, info = {}, env = process.env, holen = globalThis.fetch }) {
  const c = konfig(env);
  const k = schluesselFuer(tag);
  const sha = hex(datei);
  const meta = { "x-amz-meta-sha256": sha, "x-amz-meta-schema": String(info.schema ?? ""), "x-amz-meta-tabellen": String(info.tabellen ?? ""), "x-amz-meta-zeilen": String(info.zeilen ?? "") };
  const taeglich = await legen(c, k.taeglich, datei, meta, holen);
  const monatlich = (await gibtEs(c, k.monatlich, holen)) ? "schon_da" : await legen(c, k.monatlich, datei, meta, holen);
  // ⑥ la preuve : l'objet du jour relu sur R2. Neu → même somme que le fichier envoyé ; schon_da (jour
  // rejoué) → la somme relue doit égaler celle que l'objet porte depuis son premier envoi. Sinon : erreur,
  // le workflow s'arrête, rien n'est confirmé, rien ne sort de la base.
  const zurueck = await nachlesen(c, k.taeglich, holen);
  const soll = taeglich === "neu" ? sha : zurueck.meta;
  if (!soll || zurueck.sha !== soll) throw new Error(`T18: R2-Nachlesen von ${k.taeglich} stimmt nicht (keine Bestätigung)`);
  return { tag, sha256: sha, r2Pruefsumme: zurueck.sha, taeglich: { schluessel: k.taeglich, stand: taeglich }, monatlich: { schluessel: k.monatlich, stand: monatlich } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const pfad = arg("--datei"), tag = arg("--tag");
  if (!pfad || !tag) { console.error("Aufruf: hochladen.mjs --datei DATEI.jsc --tag AAAA-MM-JJ [--info JSON]"); process.exit(2); }
  const info = arg("--info") ? JSON.parse(arg("--info")) : {};
  hochladen({ datei: readFileSync(pfad), tag, info })
    .then((r) => console.log(JSON.stringify(r)))
    .catch((e) => { console.error(e.message); process.exit(1); });
}
