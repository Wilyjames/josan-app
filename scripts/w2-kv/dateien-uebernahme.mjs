// =============================================================================
// scripts/w2-kv/dateien-uebernahme.mjs — W2 STUFE D / W4 STORAGE : file:* /
// foto:* du KV vers le bucket privé `kv-dateien` (migrations 20261027030000 et
// 20261027104400). Exécuté par le Deploy-Agent SEUL ; Staging d'abord.
// =============================================================================
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref>                          trockenlauf (lecture seule)
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref> --pruefen                 tout relire, hash par fichier (lecture seule)
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref> --ja --erwartet <N>       déposer (N = neu + veraltet du trockenlauf)
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref> --rollback --lauf <id> --ja   défaire UN passage
//   options : --journal <fichier> (défaut ~/.josan-w4/dateien-<ref>.jsonl), --pause-ms <ms> (défaut 150)
//
// · SERVICE_ROLE SEULEMENT : la clé vient de SUPABASE_SERVICE_ROLE_KEY, sinon
//   de l'API de gestion (SUPABASE_ACCESS_TOKEN). Aucune clé ne s'imprime.
// · LA RÉFÉRENCE : kv_dateien_stand (sha256 de la valeur texte, tenu par
//   déclencheur). L'objet attendu = la valeur KV octet pour octet
//   (lib/dateienSpeicher.js, objektText — la fonction de l'application).
// · TROCKENLAUF PAR DÉFAUT : compte neu / veraltet / schon_da, n'écrit rien.
// · --ja EXIGE --erwartet N : si le plan du moment ne compte pas exactement N
//   dépôts, RIEN n'est écrit (le monde a bougé depuis le trockenlauf).
// · AVANT d'écraser un objet existant (veraltet), il est COPIÉ côté serveur sous
//   `sicherung/w4/<lauf>/<clé>` (nom hors `file:`/`foto:` : aucune policy ne
//   l'ouvre à authenticated). La sauvegarde du contenu, elle, reste le KV.
// · CHAQUE DÉPÔT : la valeur relue au KV doit avoir l'empreinte du stand
//   (sinon « bewegt », repris au passage suivant), déposée, RELUE, empreinte
//   comparée ; une ligne de journal (JSONL, local) par dépôt, et le journal
//   déposé à la fin sous `sicherung/w4/<lauf>/journal.json`.
// · IDEMPOTENT ET REPRENABLE : un objet déjà à la bonne empreinte n'est pas
//   redéposé ; après un abandon, le même ordre reprend où il s'est arrêté (le
//   journal évite de relire ce qui est déjà vérifié). --pruefen ignore le
//   journal et relit tout.
// · DROSSEL : --pause-ms entre deux dépôts, un dépôt à la fois.
// · --rollback : pour UN passage du journal, l'objet créé est retiré, l'objet
//   écrasé est remis depuis sa sauvegarde. Le KV n'est JAMAIS touché : aucune
//   écriture, aucun effacement dans app_state, ni ici ni au rollback.
// La sortie ne porte que des comptes, des octets et des empreintes courtes :
// aucune valeur, aucun nom de fichier, aucune clé en clair (sha courte de la clé).
// =============================================================================
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DATEIEN_BUCKET, dateiSchluessel, objektText } from "../../src/lib/dateienSpeicher.js";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const SICHERUNG_PRAEFIX = "sicherung/w4/";
const SEITE = 500;

export const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
export const kurz = (key) => sha256(key).slice(0, 12);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Le plan d'une ligne du stand : { key, aktion, sha, bytes }.
 *  aktion : name_ungueltig | ohne_wert | journal_ok | schon_da | neu | veraltet */
export async function planen(zeile, { lesen, journalOk, pruefen = false }) {
  const { key, sha256: sha, bytes } = zeile;
  if (!dateiSchluessel(key)) return { key, aktion: "name_ungueltig" };
  if (!sha) return { key, aktion: "ohne_wert" };
  if (!pruefen && journalOk(key, sha)) return { key, aktion: "journal_ok", sha, bytes };
  const da = await lesen(key, sha);
  if (da != null && sha256(da) === sha) return { key, aktion: "schon_da", sha, bytes };
  return { key, aktion: da == null ? "neu" : "veraltet", sha, bytes };
}

/** Lit un journal JSONL : les lignes, et « déjà vérifié » par clé (dernière empreinte vue). */
export function journalLesen(text) {
  const zeilen = String(text || "").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const ok = new Map();
  for (const z of zeilen) if ((z.aktion === "abgelegt" || z.aktion === "schon_da") && z.key && z.sha) ok.set(z.key, z.sha);
  return { zeilen, journalOk: (key, sha) => ok.get(key) === sha };
}

/** Le passage entier, sur dépendances injectables (le banc les joue).
 *  standZeilen() : itérable asynchrone de { key, sha256, bytes } (kv_dateien_stand) ;
 *  kvWert(key) → texte de la valeur KV | null ;
 *  bucket : { lesen(name, sha) → texte | null (sha : l'empreinte attendue, cache-buster), ablegen(name, texte), kopieren(von, nach) } ;
 *  journal : { zeilen, journalOk, schreiben(zeile) }. */
export async function uebernahme({ standZeilen, kvWert, bucket, journal, ja = false, erwartet = null, pruefen = false,
  lauf = new Date().toISOString().replace(/[:.]/g, "-"), pauseMs = 0, schlafen = pause, log = () => {} }) {
  const bericht = { lauf, gelesen: 0, name_ungueltig: 0, ohne_wert: 0, journal_ok: 0, schon_da: 0, neu: 0, veraltet: 0,
    bytes_geplant: 0, abgelegt: 0, gesichert: 0, bewegt: 0, bytes_abgelegt: 0, fehler: [] };
  const plan = [];
  for await (const z of standZeilen()) {
    bericht.gelesen += 1;
    const p = await planen(z, { lesen: (k) => bucket.lesen(k), journalOk: journal.journalOk, pruefen });
    bericht[p.aktion] += 1;
    if (p.aktion === "neu" || p.aktion === "veraltet") { plan.push(p); bericht.bytes_geplant += p.bytes || 0; }
  }
  bericht.geplant = plan.length;
  if (!ja) return bericht;
  if (erwartet == null || Number(erwartet) !== plan.length) {
    bericht.abbruch = `--erwartet ${erwartet} ≠ geplant ${plan.length} : rien n'est écrit`;
    return bericht;
  }
  for (const p of plan) {
    const eintrag = { lauf, key: p.key, k: kurz(p.key), sha: p.sha, vorher: p.aktion, am: new Date().toISOString() };
    try {
      const wert = await kvWert(p.key);
      const text = wert == null ? null : objektText(wert);
      if (text == null || sha256(text) !== p.sha) { bericht.bewegt += 1; journal.schreiben({ ...eintrag, aktion: "bewegt" }); continue; }
      if (p.aktion === "veraltet") {
        const sicherung = SICHERUNG_PRAEFIX + lauf + "/" + p.key;
        await bucket.kopieren(p.key, sicherung);
        eintrag.sicherung = sicherung;
        bericht.gesichert += 1;
      }
      await bucket.ablegen(p.key, text);
      const relu = await bucket.lesen(p.key, p.sha);
      if (relu == null || sha256(relu) !== p.sha) throw new Error("relu ≠ déposé");
      journal.schreiben({ ...eintrag, aktion: "abgelegt" });
      bericht.abgelegt += 1;
      bericht.bytes_abgelegt += Buffer.byteLength(text);
    } catch (e) {
      const meldung = String((e && e.message) || e).slice(0, 200);
      journal.schreiben({ ...eintrag, aktion: "fehler", meldung });
      bericht.fehler.push({ k: kurz(p.key), sha: p.sha.slice(0, 12), meldung });
    }
    if (bericht.abgelegt && bericht.abgelegt % 25 === 0) log(`… ${bericht.abgelegt}/${plan.length} abgelegt`);
    if (pauseMs) await schlafen(pauseMs);
  }
  return bericht;
}

/** Défait UN passage : objet créé → retiré ; objet écrasé → remis depuis sa sauvegarde.
 *  Le KV n'est pas touché. bucket : { kopieren(von, nach), entfernen(names) }. */
export async function rueckweg({ journal, lauf, bucket, ja = false, log = () => {} }) {
  const eigene = journal.zeilen.filter((z) => z.lauf === lauf && z.aktion === "abgelegt");
  const bericht = { lauf, eintraege: eigene.length, entfernt: 0, zurueck: 0, fehler: [] };
  if (!eigene.length) { bericht.abbruch = "aucun dépôt de ce passage dans le journal"; return bericht; }
  if (!ja) return bericht;
  for (const z of eigene.reverse()) {
    try {
      if (z.sicherung) { await bucket.kopieren(z.sicherung, z.key); bericht.zurueck += 1; }
      else { await bucket.entfernen([z.key]); bericht.entfernt += 1; }
      journal.schreiben({ lauf, key: z.key, k: kurz(z.key), aktion: "zurueckgenommen", am: new Date().toISOString() });
    } catch (e) { bericht.fehler.push({ k: kurz(z.key), meldung: String((e && e.message) || e).slice(0, 200) }); }
  }
  log(`rollback ${lauf} : ${bericht.entfernt} entfernt, ${bericht.zurueck} zurück`);
  return bericht;
}

// ---------------------------------------------------------------------------
//  La porte réelle (REST, service_role). Rien ici n'est joué par le banc.
// ---------------------------------------------------------------------------
export async function serviceSchluessel(ref) {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!process.env.SUPABASE_ACCESS_TOKEN) throw new Error("SUPABASE_SERVICE_ROLE_KEY oder SUPABASE_ACCESS_TOKEN fehlt");
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys?reveal=true`, {
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`API-Keys ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role" || x.id === "service_role");
  if (!k || !k.api_key) throw new Error("service_role introuvable");
  return k.api_key;
}

export function restFuer(ref, schluessel) {
  const basis = `https://${ref}.supabase.co`;
  const kopf = { Authorization: `Bearer ${schluessel}`, apikey: schluessel };
  const objekt = (name) => `${basis}/storage/v1/object/${DATEIEN_BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}`;
  const t = () => AbortSignal.timeout(300_000);
  return {
    async *standZeilen() {
      let nach = null;
      for (;;) {
        const u = new URL(`${basis}/rest/v1/kv_dateien_stand`);
        u.searchParams.set("select", "key,sha256,bytes");
        if (nach != null) u.searchParams.append("key", `gt.${nach}`);
        u.searchParams.set("order", "key.asc");
        u.searchParams.set("limit", String(SEITE));
        const r = await fetch(u, { headers: kopf, signal: t() });
        if (!r.ok) throw new Error(`kv_dateien_stand lesen ${r.status} (migration 20261027104400 posée ?)`);
        const seite = await r.json();
        for (const z of seite) yield z;
        if (seite.length < SEITE) break;
        nach = seite[seite.length - 1].key;
      }
    },
    async kvWert(key) {
      const u = new URL(`${basis}/rest/v1/app_state`);
      u.searchParams.set("select", "value");
      u.searchParams.set("key", `eq.${key}`);
      const r = await fetch(u, { headers: kopf, signal: t() });
      if (!r.ok) throw new Error(`app_state lesen ${r.status}`);
      const z = (await r.json())[0];
      return z ? z.value : null;
    },
    bucket: {
      // S1 (29.10.2026, #36 6490580620) : le CDN sert l'ancien objet sous la même
      // URL après une réécriture ; `cacheNonce=<empreinte attendue>` va à l'origine.
      async lesen(name, sha) {
        const r = await fetch(objekt(name) + (sha ? `?cacheNonce=${String(sha).slice(0, 16)}` : ""), { headers: kopf, signal: t() });
        if (r.status === 404 || r.status === 400) return null;   // Storage rend 400 « not_found » selon les versions
        if (!r.ok) throw new Error(`Storage lesen ${r.status}`);
        return await r.text();
      },
      async ablegen(name, text) {
        const r = await fetch(objekt(name), { method: "POST",
          headers: { ...kopf, "Content-Type": "application/json", "x-upsert": "true" }, body: text, signal: t() });
        if (!r.ok) throw new Error(`Storage ablegen ${r.status} : ${(await r.text()).slice(0, 200)}`);
      },
      async kopieren(von, nach) {
        const r = await fetch(`${basis}/storage/v1/object/copy`, { method: "POST",
          headers: { ...kopf, "Content-Type": "application/json" },
          body: JSON.stringify({ bucketId: DATEIEN_BUCKET, sourceKey: von, destinationKey: nach }), signal: t() });
        if (!r.ok) throw new Error(`Storage kopieren ${r.status} : ${(await r.text()).slice(0, 200)}`);
      },
      async entfernen(names) {
        const r = await fetch(`${basis}/storage/v1/object/${DATEIEN_BUCKET}`, { method: "DELETE",
          headers: { ...kopf, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: names }), signal: t() });
        if (!r.ok) throw new Error(`Storage entfernen ${r.status}`);
      },
    },
  };
}

function journalDatei(pfad) {
  fs.mkdirSync(path.dirname(pfad), { recursive: true });
  const j = journalLesen(fs.existsSync(pfad) ? fs.readFileSync(pfad, "utf8") : "");
  return { ...j, schreiben: (z) => { fs.appendFileSync(pfad, JSON.stringify(z) + "\n"); j.zeilen.push(z); } };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  const ja = argv.includes("--ja");
  const pfad = opt("--journal") || path.join(os.homedir(), ".josan-w4", `dateien-${ref}.jsonl`);
  const journal = journalDatei(pfad);
  const rest = restFuer(ref, await serviceSchluessel(ref));
  if (argv.includes("--rollback")) {
    const lauf = opt("--lauf");
    if (!lauf) { console.error("--rollback exige --lauf <id> (voir le journal)"); process.exit(2); }
    const b = await rueckweg({ journal, lauf, bucket: rest.bucket, ja, log: (s) => console.log(s) });
    console.log(JSON.stringify({ ref, modus: ja ? "rollback" : "rollback-trockenlauf", journal: pfad, ...b }, null, 2));
    process.exit(b.fehler.length || b.abbruch ? 1 : 0);
  }
  const b = await uebernahme({ ...rest, journal, ja, erwartet: opt("--erwartet"), pruefen: argv.includes("--pruefen"),
    pauseMs: Number(opt("--pause-ms") ?? 150), log: (s) => console.log(s) });
  if (ja && b.abgelegt) {
    try { await rest.bucket.ablegen(`${SICHERUNG_PRAEFIX}${b.lauf}/journal.json`, JSON.stringify(journal.zeilen.filter((z) => z.lauf === b.lauf).map(({ key, ...z }) => z))); }
    catch (e) { console.error("journal non déposé au bucket (reste local) :", String(e.message || e).slice(0, 200)); }
  }
  console.log(JSON.stringify({ ref, modus: ja ? "ablegen" : (argv.includes("--pruefen") ? "pruefen" : "trockenlauf"), journal: pfad, ...b }, null, 2));
  if (!ja && !argv.includes("--pruefen")) console.log(`Weiter : --ref ${ref} --ja --erwartet ${b.geplant}`);
  if (ja && b.abgelegt) console.log(`Rückweg : --ref ${ref} --rollback --lauf ${b.lauf} --ja`);
  if (b.fehler.length || b.abbruch || (argv.includes("--pruefen") && b.geplant)) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
