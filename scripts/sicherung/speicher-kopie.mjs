// =============================================================================
// scripts/sicherung/speicher-kopie.mjs — SRV2-SCHNELL (24.12.2026) : une copie du casier de fichiers `kv-dateien`, hors de Supabase, et sa preuve.
// La sauvegarde de nuit ne prend pas les fichiers du stockage (docs/sicherung/WIEDERHERSTELLUNG.md). Tant qu'ils sont aussi dans la base, rien ne manque ;
// avant de les en sortir (dateien:zeiger_1223), il faut cette copie. ÉCRIT SEULEMENT : lancé par celui qui pose, staging d'abord.
// =============================================================================
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible>                                   compter ce qui manque (n'écrit rien)
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --oeffentlich <clé.jwk> --ja      copier ce qui manque, chaque fichier relu
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --pruefen --privat <clé.jwk>      déchiffrer la copie et comparer compte et empreintes à la source
//        [--stichprobe <n>] : ne déchiffrer que n fichiers au hasard (le compte porte toujours sur tous)
//   <cible> = --ordner <dossier hors du dépôt>  |  --r2   (SICHERUNG_R2_ENDPOINT, _BUCKET, _KEY_ID, _SECRET : comme hochladen.mjs, Union européenne)
//   Clé du projet : SUPABASE_SERVICE_ROLE_KEY. La paire de clés : schluesselpaar.mjs ; la clé privée reste hors ligne et ne sert qu'à --pruefen.
//
// · LA SOURCE N'EST QUE LUE : liste des objets, contenu des objets, kv_dateien_stand. Aucune écriture, aucun effacement, ni là ni dans la base.
// · LA COPIE est chiffrée comme celle de la nuit (hybrid.mjs). Son nom ne dit rien : dateien/<empreinte du nom>/<empreinte du contenu>.jsc. Un contenu
//   changé donne une copie de plus. Rien n'est jamais écrasé ni effacé dans la cible.
// · LE VERZEICHNIS (dateien-verzeichnis/<passage>.jsc, chiffré) porte chaque nom, taille et empreinte. Il n'est écrit que si TOUT est copié sans erreur.
// · La sortie ne porte que des comptes : aucun nom de fichier, aucune clé.
// =============================================================================
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DATEIEN_BUCKET } from "../../src/lib/dateienSpeicher.js";
import { hybridEntschluesseln, hybridVerschluesseln, jwkPruefen } from "./hybrid.mjs";
import { konfig, signieren } from "./hochladen.mjs";

const PROJEKTE = ["uvtruhrykxkvjutbzkup", "sbiwnyrmfroabvnbjslj"], SEITE = 500;
export const sha = (b) => createHash("sha256").update(b).digest("hex");
export const kopieName = (name, inhalt) => `dateien/${sha(name)}/${inhalt}.jsc`;
const VERZEICHNIS = "dateien-verzeichnis/";

// hybrid.mjs rend du texte : un contenu qui n'est pas du texte UTF-8 exact voyage en base64
const packen = (b) => { const t = new TextDecoder("utf-8", { ignoreBOM: true }).decode(b); return Buffer.from(t, "utf8").equals(Buffer.from(b)) && !t.startsWith("\uFEFF") ? "T" + t : "B" + Buffer.from(b).toString("base64"); };
const auspacken = (t) => (t[0] === "T" ? Buffer.from(t.slice(1), "utf8") : Buffer.from(t.slice(1), "base64"));

async function bestand(quelle) {
  const stand = new Map(); for await (const z of quelle.stand()) if (z.sha256) stand.set(z.key, z.sha256);
  const objekte = []; for await (const o of quelle.liste()) objekte.push(o);
  if (new Set(objekte.map((o) => o.name)).size !== objekte.length) throw new Error("la liste du stockage a bougé pendant la lecture : recommencer");
  return { stand, objekte };
}

/** quelle : { liste() → { name, bytes }…, lesen(name, sha) → octets | null, stand() → { key, sha256 }… } ; ziel : { hat(n), lesen(n) → octets | null, legen(n, octets) (n'écrase jamais), liste(préfixe) → noms }. */
export async function kopieren({ quelle, ziel, oeffentlich, ja = false, lauf = new Date().toISOString().replace(/[:.]/g, "-"), log = () => {} }) {
  const { stand, objekte } = await bestand(quelle), namen = new Set(objekte.map((o) => o.name));
  const b = { lauf, objekte: objekte.length, bytes: objekte.reduce((n, o) => n + (o.bytes || 0), 0), schon_da: 0, fehlt_in_der_kopie: 0, kopiert: 0, anders_als_die_basis: 0,
    fehlt_im_speicher: [...stand.keys()].filter((k) => !namen.has(k)).length, fehler: 0, verzeichnis: false };
  if (ja) jwkPruefen(oeffentlich, false);
  const zeilen = [];
  for (const o of objekte) {
    try {
      const soll = stand.get(o.name);
      if (soll && await ziel.hat(kopieName(o.name, soll))) { b.schon_da += 1; zeilen.push({ name: o.name, sha: soll, ziel: kopieName(o.name, soll) }); continue; }
      if (!ja && soll) { b.fehlt_in_der_kopie += 1; continue; }
      const inhalt = await quelle.lesen(o.name, soll); if (inhalt == null) throw new Error("verschwunden");
      const ist = sha(inhalt), z = kopieName(o.name, ist);
      if (soll && ist !== soll) b.anders_als_die_basis += 1;   // copié quand même, sous son empreinte à lui ; à regarder
      if (await ziel.hat(z)) b.schon_da += 1;
      else if (!ja) { b.fehlt_in_der_kopie += 1; continue; }
      else {
        const zu = Buffer.from(await hybridVerschluesseln(packen(inhalt), oeffentlich));
        await ziel.legen(z, zu);
        const zurueck = await ziel.lesen(z); if (!zurueck || sha(zurueck) !== sha(zu)) throw new Error("relu ≠ déposé");
        b.kopiert += 1; if (b.kopiert % 100 === 0) log(`… ${b.kopiert} copiés`);
      }
      zeilen.push({ name: o.name, sha: ist, ziel: z });
    } catch { b.fehler += 1; }
  }
  if (ja && !b.fehler && zeilen.length === objekte.length) {
    await ziel.legen(`${VERZEICHNIS}${lauf}.jsc`, Buffer.from(await hybridVerschluesseln(JSON.stringify({ lauf, zeilen }), oeffentlich))); b.verzeichnis = true;
  }
  return b;
}

/** Preuve : le dernier Verzeichnis, autant de lignes que d'objets à la source, chaque copie déchiffrée et à la bonne empreinte. */
export async function pruefen({ quelle, ziel, privat, stichprobe = null, zufall = Math.random }) {
  jwkPruefen(privat, true);
  const letztes = (await ziel.liste(VERZEICHNIS)).sort().at(-1); if (!letztes) return { ok: false, grund: "aucune copie terminée" };
  const { lauf, zeilen } = JSON.parse(await hybridEntschluesseln(await ziel.lesen(letztes), privat));
  const { stand, objekte } = await bestand(quelle), kopie = new Map(zeilen.map((z) => [z.name, z]));
  const b = { lauf, objekte: objekte.length, in_der_kopie: zeilen.length, neu_seit_der_kopie: 0, geaendert_seit_der_kopie: 0, geprueft: 0, gleich: 0, schlecht: 0, ok: false };
  for (const o of objekte) { const z = kopie.get(o.name); if (!z) b.neu_seit_der_kopie += 1; else if (stand.has(o.name) && stand.get(o.name) !== z.sha) b.geaendert_seit_der_kopie += 1; }
  let wahl = zeilen;
  if (stichprobe != null) { wahl = [...zeilen]; for (let i = wahl.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [wahl[i], wahl[j]] = [wahl[j], wahl[i]]; } wahl = wahl.slice(0, stichprobe); }
  for (const z of wahl) {
    b.geprueft += 1;
    try { const roh = await ziel.lesen(z.ziel); if (roh && sha(auspacken(await hybridEntschluesseln(roh, privat))) === z.sha) b.gleich += 1; else b.schlecht += 1; } catch { b.schlecht += 1; }
  }
  b.ok = b.geprueft > 0 && !b.schlecht && !b.neu_seit_der_kopie && !b.geaendert_seit_der_kopie;
  return b;
}

/** Supabase, lecture seule : GET, et la liste du stockage (un POST qui ne fait que lire). */
export function supabaseQuelle(ref, schluessel, holen = globalThis.fetch) {
  const basis = `https://${ref}.supabase.co`, kopf = { Authorization: `Bearer ${schluessel}`, apikey: schluessel }, zeit = () => AbortSignal.timeout(300_000);
  async function* ordner(prefix) {
    for (let offset = 0; ; offset += SEITE) {
      const r = await holen(`${basis}/storage/v1/object/list/${DATEIEN_BUCKET}`, { method: "POST", headers: { ...kopf, "Content-Type": "application/json" }, signal: zeit(),
        body: JSON.stringify({ prefix, limit: SEITE, offset, sortBy: { column: "name", order: "asc" } }) });
      if (!r.ok) throw new Error(`Storage liste ${r.status}`);
      const seite = await r.json();
      for (const o of seite) { const name = prefix ? `${prefix}/${o.name}` : o.name; if (o.id == null) yield* ordner(name); else yield { name, bytes: Number(o.metadata?.size) || 0 }; }
      if (seite.length < SEITE) return;
    }
  }
  return {
    liste: () => ordner(""),
    async lesen(name, soll) {
      const r = await holen(`${basis}/storage/v1/object/${DATEIEN_BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}${soll ? `?cacheNonce=${soll.slice(0, 16)}` : ""}`, { headers: kopf, signal: zeit() });
      if (r.status === 404 || r.status === 400) return null; if (!r.ok) throw new Error(`Storage lesen ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    },
    async *stand() {
      for (let nach = null; ;) {
        const u = new URL(`${basis}/rest/v1/kv_dateien_stand`); u.searchParams.set("select", "key,sha256"); if (nach != null) u.searchParams.set("key", `gt.${nach}`); u.searchParams.set("order", "key.asc"); u.searchParams.set("limit", String(SEITE));
        const r = await holen(u, { headers: kopf, signal: zeit() }); if (!r.ok) throw new Error(`kv_dateien_stand ${r.status}`);
        const seite = await r.json(); yield* seite; if (seite.length < SEITE) return; nach = seite.at(-1).key;
      }
    },
  };
}

export function ordnerZiel(wurzel) {
  const p = (n) => path.join(wurzel, ...n.split("/"));
  return {
    hat: async (n) => fs.existsSync(p(n)), lesen: async (n) => (fs.existsSync(p(n)) ? fs.readFileSync(p(n)) : null),
    async legen(n, b) { fs.mkdirSync(path.dirname(p(n)), { recursive: true }); const halb = `${p(n)}.${process.pid}.teil`; fs.writeFileSync(halb, b, { mode: 0o600 }); try { fs.linkSync(halb, p(n)); } finally { fs.rmSync(halb); } },   // le nom n'apparaît qu'entier ; link échoue s'il existe
    liste: async (pre) => (fs.existsSync(p(pre)) ? fs.readdirSync(p(pre)).filter((f) => f.endsWith(".jsc")).map((f) => pre + f) : []),
  };
}

export function r2Ziel(env = process.env, holen = globalThis.fetch) {
  const c = konfig(env), leer = sha("");
  const ruf = async (methode, url, body, kopf = {}) => holen(url, { method: methode, body, headers: signieren({ methode, url, kopf, koerperSha: body ? sha(body) : leer, schluesselId: c.schluesselId, geheim: c.geheim }), signal: AbortSignal.timeout(300_000) });
  const url = (n) => `${c.endpoint}/${c.bucket}/${n}`;
  return {
    async hat(n) { const r = await ruf("HEAD", url(n)); if (r.status === 200) return true; if (r.status === 404) return false; throw new Error(`R2 HEAD ${r.status}`); },
    async lesen(n) { const r = await ruf("GET", url(n)); if (r.status === 404) return null; if (r.status !== 200) throw new Error(`R2 GET ${r.status}`); return Buffer.from(await r.arrayBuffer()); },
    async legen(n, b) { const r = await ruf("PUT", url(n), b, { "content-type": "application/octet-stream", "if-none-match": "*" }); if (r.status !== 200) throw new Error(`R2 PUT ${r.status}`); },
    async liste(pre) {
      const aus = []; let weiter = null;
      do {
        const u = new URL(`${c.endpoint}/${c.bucket}`); u.searchParams.set("list-type", "2"); u.searchParams.set("prefix", pre); if (weiter) u.searchParams.set("continuation-token", weiter);
        const r = await ruf("GET", u.toString()); if (r.status !== 200) throw new Error(`R2 LIST ${r.status}`);
        const t = await r.text(); for (const m of t.matchAll(/<Key>([^<]+)<\/Key>/g)) aus.push(m[1]);
        weiter = /<IsTruncated>true</.test(t) ? t.match(/<NextContinuationToken>([^<]+)</)?.[1] : null;
      } while (weiter);
      return aus;
    },
  };
}

async function main() {
  const opt = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, hat = (n) => process.argv.includes(n), halt = (t) => { console.error(t); process.exit(2); };
  const ref = opt("--ref"); if (!PROJEKTE.includes(ref)) halt("--ref <référence du projet> obligatoire");
  const schluessel = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!schluessel) halt("SUPABASE_SERVICE_ROLE_KEY fehlt");
  const ordner = opt("--ordner"); if (!!ordner === hat("--r2")) halt("une cible : --ordner <dossier> ou --r2");
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  if (ordner && !path.relative(repo, path.resolve(ordner)).startsWith("..")) halt("le dossier doit être hors du dépôt");
  const jwk = (n) => { const p = opt(n); if (!p) halt(`${n} <fichier .jwk> obligatoire ici`); return JSON.parse(fs.readFileSync(p, "utf8")); };
  const quelle = supabaseQuelle(ref, schluessel), ziel = ordner ? ordnerZiel(path.resolve(ordner)) : r2Ziel(), ja = hat("--ja");
  const n = opt("--stichprobe"); if (n != null && !(Number(n) > 0)) halt("--stichprobe <n> : un nombre au-dessus de 0");
  const b = hat("--pruefen") ? await pruefen({ quelle, ziel, privat: jwk("--privat"), stichprobe: n == null ? null : Number(n) })
    : await kopieren({ quelle, ziel, ja, oeffentlich: ja ? jwk("--oeffentlich") : null, log: (s) => console.log(s) });
  console.log(JSON.stringify(b, null, 2)); process.exit(b.fehler || b.ok === false || (ja && !b.verzeichnis) ? 1 : 0);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
