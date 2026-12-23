// =============================================================================
// scripts/w2-kv/dateien-zeiger.mjs — SRV2-SCHNELL (23.12.2026) : les fichiers sortent d'app_state (migration 20261223637000), et y reviennent.
// Exécuté par celui qui pose, SEUL ; staging d'abord. La sortie ne porte que des comptes : aucune clé, aucun nom.
// =============================================================================
//   node scripts/w2-kv/dateien-zeiger.mjs --ref <ref>                              compter (n'écrit rien)
//   node scripts/w2-kv/dateien-zeiger.mjs --ref <ref> --auslagern <N> --ja         sortir au plus N fichiers, par paquets de 20
//   node scripts/w2-kv/dateien-zeiger.mjs --ref <ref> --zurueck                    compter ce qui reviendrait, chaque objet relu et vérifié
//   node scripts/w2-kv/dateien-zeiger.mjs --ref <ref> --zurueck --ja               remettre chaque contenu dans la base
//   option : --alter-tage <n> (défaut 30, au moins 14)
// Le serveur prouve chaque objet avant de le sortir (taille et md5) ; après chaque paquet, le script relit un fichier de bout en bout et s’arrête au moindre écart.
// =============================================================================
import { pathToFileURL } from "node:url";
import { dateiZeiger } from "../../src/lib/dateienSpeicher.js";
import { restFuer, sha256 } from "./dateien-uebernahme.mjs";

const PRODUKTION = "uvtruhrykxkvjutbzkup", STAGING = "sbiwnyrmfroabvnbjslj", PAKET = 20;

/** rpc(name, args) → valeur ; zeiger() : itérable asynchrone de { key, value } ; bucket.lesen(key, sha) → texte | null. */
export async function auslagern({ rpc, max = 0, alter = 30, ja = false, zeiger, bucket }) {
  const p_alter = `${alter} days`, plan = await rpc("kv_dateien_auslagern", { p_max: 0, p_alter });
  if (!ja || !max) return { plan, ausgelagert: 0 };
  let n = 0;
  while (n < max) {
    const r = await rpc("kv_dateien_auslagern", { p_max: Math.min(PAKET, max - n), p_alter });
    if (!r.ausgelagert) break;
    n += r.ausgelagert;
    const p = await zurueck({ rpc, zeiger, bucket, ja: false, hoechstens: 1 });   // un contrôle de bout en bout par paquet : l'objet se relit et porte l'empreinte du renvoi
    if (p.fehler) return { plan, ausgelagert: n, abbruch: "ein ausgelagerter Inhalt war nicht lesbar : mit --zurueck --ja zurückholen" };
  }
  return { plan, ausgelagert: n };
}
export async function zurueck({ rpc, zeiger, bucket, ja = false, hoechstens = Infinity }) {
  const b = { zeiger: 0, lesbar: 0, zurueck: 0, fehler: 0 };
  for await (const { key, value } of zeiger()) {
    const z = dateiZeiger(value); if (!z) continue;
    if (b.zeiger >= hoechstens) break;
    b.zeiger += 1;
    try {
      const text = await bucket.lesen(key, z.sha256);
      if (text == null || sha256(text) !== z.sha256) { b.fehler += 1; continue; }
      b.lesbar += 1;
      if (ja) { if ((await rpc("kv_dateien_zurueckholen", { p_key: key, p_text: text })) === "zurueck") b.zurueck += 1; else b.fehler += 1; }
    } catch { b.fehler += 1; }
  }
  return b;
}

async function main() {
  const opt = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, hat = (n) => process.argv.includes(n);
  const ref = opt("--ref"); if (![PRODUKTION, STAGING].includes(ref)) { console.error("--ref <référence du projet> obligatoire"); process.exit(2); }
  const schluessel = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!schluessel) { console.error("SUPABASE_SERVICE_ROLE_KEY fehlt"); process.exit(2); }
  const basis = `https://${ref}.supabase.co/rest/v1`, kopf = { Authorization: `Bearer ${schluessel}`, apikey: schluessel, "Content-Type": "application/json" };
  const rpc = async (name, args) => { const r = await fetch(`${basis}/rpc/${name}`, { method: "POST", headers: kopf, body: JSON.stringify(args), signal: AbortSignal.timeout(300_000) }); if (!r.ok) throw new Error(`${name} ${r.status} : ${(await r.text()).slice(0, 200)}`); return r.json(); };
  // les renvois seuls : le suivi (app_state_datei_kopf.laenge) porte la longueur de la ligne, un renvoi tient en 4 096
  async function* zeiger() {
    for (let nach = ""; ;) {
      const r = await fetch(`${basis}/app_state_datei_kopf?select=key&laenge=lte.4096&key=gt.${encodeURIComponent(JSON.stringify(nach))}&order=key.asc&limit=200`, { headers: kopf }); if (!r.ok) throw new Error(`app_state_datei_kopf ${r.status}`);
      const seite = await r.json();
      for (const { key } of seite) { const w = await fetch(`${basis}/app_state?select=key,value&key=eq.${encodeURIComponent(key)}`, { headers: kopf }); if (!w.ok) throw new Error(`app_state ${w.status}`); for (const z of await w.json()) yield z; }
      if (seite.length < 200) return; nach = seite.at(-1).key;
    }
  }
  const { bucket } = restFuer(ref, schluessel), ja = hat("--ja");
  const b = hat("--zurueck") ? await zurueck({ rpc, zeiger, bucket, ja }) : await auslagern({ rpc, zeiger, bucket, ja, max: Number(opt("--auslagern") || 0), alter: Number(opt("--alter-tage") || 30) });
  console.log(JSON.stringify(b, null, 2)); process.exit(b.fehler || b.abbruch ? 1 : 0);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
