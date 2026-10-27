// =============================================================================
// scripts/w2-kv/dateien-uebernahme.mjs — W2 STUFE D : file:* / foto:* du KV
// vers le bucket privé `kv-dateien` (migration 20261027030000).
// =============================================================================
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref>          (trockenlauf)
//   node scripts/w2-kv/dateien-uebernahme.mjs --ref <ref> --ja     (dépose)
//
// · SERVICE_ROLE SEULEMENT : la clé vient de SUPABASE_SERVICE_ROLE_KEY, sinon
//   de l'API de gestion (SUPABASE_ACCESS_TOKEN). Aucune clé ne s'imprime.
// · TROCKENLAUF PAR DÉFAUT : lit le KV et le bucket, dit ce qu'il ferait.
// · IDEMPOTENT par clé + sha256 : l'objet attendu est
//   `{"v": <version KV>, "wert": <valeur KV>}` (lib/dateienSpeicher.js,
//   objektInhalt — la même fonction que l'application) ; un objet déjà là
//   avec la même empreinte n'est pas redéposé. Un second passage ne dépose rien.
// · CHAQUE DÉPÔT EST RELU et son empreinte comparée.
// · LE KV N'EST JAMAIS TOUCHÉ : aucune écriture, aucun effacement dans
//   app_state. Le bucket ne sert à l'application que si
//   app_config.read_from.dateien vaut `storage`.
// La sortie ne porte que des comptes, des octets et des empreintes courtes :
// aucune valeur, aucun nom de fichier.
// =============================================================================
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { DATEIEN_BUCKET, dateiSchluessel, objektInhalt } from "../../src/lib/dateienSpeicher.js";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const PRAEFIXE = ["file:", "foto:", "demo:file:", "demo:foto:"];
const SEITE = 200;

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/** Le plan d'une ligne KV : { key, aktion, sha, bytes, inhalt? }.
 *  aktion : name_ungueltig | unlesbar | schon_da | neu | veraltet */
export async function planen(zeile, vorhanden) {
  const { key, value, version } = zeile;
  if (!dateiSchluessel(key)) return { key, aktion: "name_ungueltig" };
  let inhalt;
  try { inhalt = objektInhalt(value, version); } catch { return { key, aktion: "unlesbar" }; }
  const sha = sha256(inhalt);
  const da = await vorhanden(key);
  if (da != null && sha256(da) === sha) return { key, aktion: "schon_da", sha, bytes: Buffer.byteLength(inhalt) };
  return { key, aktion: da == null ? "neu" : "veraltet", sha, bytes: Buffer.byteLength(inhalt), inhalt };
}

/** Le passage entier, sur dépendances injectables (le banc les joue).
 *  zeilen() : itérable asynchrone de { key, value, version } ;
 *  speicher : { lesen(key) → texte | null, ablegen(key, texte) }. */
export async function uebernahme({ zeilen, speicher, ja = false, log = () => {} }) {
  const bericht = { gelesen: 0, name_ungueltig: 0, unlesbar: 0, schon_da: 0, neu: 0, veraltet: 0,
    abgelegt: 0, bytes_abgelegt: 0, fehler: [] };
  for await (const z of zeilen()) {
    bericht.gelesen += 1;
    const p = await planen(z, (k) => speicher.lesen(k));
    bericht[p.aktion] += 1;
    if (!ja || !p.inhalt) continue;
    try {
      await speicher.ablegen(p.key, p.inhalt);
      const relu = await speicher.lesen(p.key);
      if (relu == null || sha256(relu) !== p.sha) throw new Error("relu ≠ déposé");
      bericht.abgelegt += 1;
      bericht.bytes_abgelegt += p.bytes;
    } catch (e) {
      bericht.fehler.push({ sha: p.sha.slice(0, 12), meldung: String((e && e.message) || e).slice(0, 200) });
    }
    if (bericht.abgelegt % 50 === 0 && bericht.abgelegt) log(`… ${bericht.abgelegt} abgelegt`);
  }
  return bericht;
}

// ---------------------------------------------------------------------------
//  La porte réelle (REST, service_role). Rien ici n'est joué par le banc.
// ---------------------------------------------------------------------------
async function serviceSchluessel(ref) {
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
  const objekt = (key) => `${basis}/storage/v1/object/${DATEIEN_BUCKET}/${encodeURIComponent(key)}`;
  return {
    async *zeilen() {
      for (const p of PRAEFIXE) {
        let nach = null;
        for (;;) {
          const u = new URL(`${basis}/rest/v1/app_state`);
          u.searchParams.set("select", "key,value,version");
          u.searchParams.append("key", `like.${p}*`);
          if (nach != null) u.searchParams.append("key", `gt.${nach}`);
          u.searchParams.set("order", "key.asc");
          u.searchParams.set("limit", String(SEITE));
          const r = await fetch(u, { headers: kopf, signal: AbortSignal.timeout(300_000) });
          if (!r.ok) throw new Error(`app_state lesen ${r.status}`);
          const seite = await r.json();
          for (const z of seite) if (z.key.startsWith(p)) yield z;   // `_` de like : sur-ensemble, filtré
          if (seite.length < SEITE) break;
          nach = seite[seite.length - 1].key;
        }
      }
    },
    speicher: {
      async lesen(key) {
        const r = await fetch(objekt(key), { headers: kopf, signal: AbortSignal.timeout(300_000) });
        if (r.status === 404 || r.status === 400) return null;   // Storage rend 400 « not_found » selon les versions
        if (!r.ok) throw new Error(`Storage lesen ${r.status}`);
        return await r.text();
      },
      async ablegen(key, inhalt) {
        const r = await fetch(objekt(key), { method: "POST",
          headers: { ...kopf, "Content-Type": "application/json", "x-upsert": "true" },
          body: inhalt, signal: AbortSignal.timeout(300_000) });
        if (!r.ok) throw new Error(`Storage ablegen ${r.status} : ${(await r.text()).slice(0, 200)}`);
      },
    },
  };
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
  const { zeilen, speicher } = restFuer(ref, await serviceSchluessel(ref));
  const b = await uebernahme({ zeilen, speicher, ja, log: (s) => console.log(s) });
  console.log(JSON.stringify({ ref, modus: ja ? "ablegen" : "trockenlauf", ...b }, null, 2));
  if (b.fehler.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
