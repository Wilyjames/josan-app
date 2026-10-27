// =============================================================================
// scripts/w4/lese-schalter.mjs — W4 Lese-Umstellung (27.10.2026) : d'où un
// domaine miroité se LIT (app_config.read_from["kvs:<d>"]).
// =============================================================================
// LIRE (transaction read only ; cible toujours explicite) :
//   node scripts/w4/lese-schalter.mjs status [--dom <d>] --staging | --ref <ref>
//
// ÉCRIRE — Deploy-Agent seulement, référence EN TOUTES LETTRES et --ja :
//   … form       --dom <d> --ref <ref> --ja   pose la forme de chaque clé (backfill, idempotent)
//   … quittieren --dom <d> --ref <ref> --ja   erreurs de miroir antérieures réglées
//                                             (exige la parité du miroir à 0)
//   … schalten   --dom <d> --modus dual|tables --ref <ref> --ja
//   … schalten   --dom <d> --modus kv --ref <ref> --ja      (RÜCKWEG, toujours permis)
//
// ORDRE D'UN DOMAINE (Staging, puis Prod avec l'OK du Inhaber) :
//   1. kv_spiegel.<d> = an, alignement, parité 0 (scripts/w2-kv/kv-spiegel.mjs)
//   2. form → parité de lecture : gleich = schluessel, abweichend = form_fehlt = 0
//   3. schalten --modus dual → Smoke-Rundgang aller Rollen → status : 0 Abweichung
//   4. schalten --modus tables (refusé si une abweichung est notée depuis dual)
// Les navigateurs relisent read_from toutes les 5 minutes (backendFlag.js).
// La sortie ne porte que des comptes : aucune valeur. Le jeton ne s'imprime jamais.
// =============================================================================
import { KV_LESE_QUELLEN, LESE_PRAEFIX, leseOffen } from "../../src/data/kvLeseQuellen.js";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };

/** Le domaine passe la liste fermée ; rien d'autre n'entre dans le SQL. */
export function domPruefen(d) {
  if (!d || !Object.prototype.hasOwnProperty.call(KV_LESE_QUELLEN, d) || !/^[a-z][a-z0-9_]{0,39}$/.test(d)) {
    throw new Error(`domaine inconnu : ${d}`);
  }
  return d;
}

/** Le SQL de chaque geste — exporté pour le banc. */
export function sqlFuer(geste, dom, modus) {
  if (geste === "status") {
    const w = dom ? `where q.domaene = '${domPruefen(dom)}'` : "";
    return `select q.domaene, q.spiegel, public.kv_spiegel_an(q.spiegel) as spiegel_an, q.quittiert_am,
        coalesce((select c.value ->> ('${LESE_PRAEFIX}' || q.domaene) from public.app_config c where c.key = 'read_from'), 'kv') as modus,
        (select count(*) from public.kv_lese_abweichungen a where a.domaene = q.domaene and a.am > now() - interval '24 hours')::int as abweichungen_24h,
        (select count(*) from public.kv_lese_form f where f.domaene = q.domaene)::int as formen
      from public.kv_lese_quellen q ${w} order by q.domaene`;
  }
  const d = domPruefen(dom);
  if (geste === "paritaet") return `select public.kv_lese_paritaet('${d}', false) as r`;
  if (geste === "form") return `select public.kv_lese_paritaet('${d}', true) as r`;
  // 27.10.2026 : forme commune (kv4) → la parité EXACTE de la clé, depuis le registre de lecture ; celle du
  // registre des miroirs peut compter un historique voulu (kaskaden, sentinelle, conf2) et bloquerait à jamais
  if (geste === "spiegelparitaet") return `select case when q.zeilen = 'kv4'
      then jsonb_build_object('paritaet', public.kv4_paritaet(q.spiegel, q.tabelle, q.spec, q.schluessel, q.praefix))
      else public.kv_spiegel_angleichen(q.spiegel, false) end as r
    from public.kv_lese_quellen q where q.domaene = '${d}'`;
  if (geste === "quittieren") return `update public.kv_lese_quellen set quittiert_am = now() where domaene = '${d}' returning quittiert_am as r`;
  if (geste === "abweichungen_seit") return `select count(*)::int as n from public.kv_lese_abweichungen a
      where a.domaene = '${d}' and a.am > coalesce((select (c.value ->> '${LESE_PRAEFIX}${d}:seit')::timestamptz
        from public.app_config c where c.key = 'read_from'), '-infinity'::timestamptz)`;
  if (geste === "schalten") {
    if (modus === "kv") {
      return `update public.app_config set value = value - '${LESE_PRAEFIX}${d}' - '${LESE_PRAEFIX}${d}:seit'
        where key = 'read_from' returning value ->> '${LESE_PRAEFIX}${d}' as r`;
    }
    if (modus !== "dual" && modus !== "tables") throw new Error("--modus : kv, dual ou tables");
    // dual pose aussi « :seit » — l'heure à partir de laquelle tables exige 0 abweichung
    const seit = modus === "dual" ? `, '${LESE_PRAEFIX}${d}:seit', to_jsonb(now()::text)` : "";
    const setzen = `insert into public.app_config (key, value) values ('read_from', jsonb_build_object('${LESE_PRAEFIX}${d}', '${modus}'${seit}))
      on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`;
    // 27.10.2026 perf : le déclencheur ne tient la forme qu'en dual/tables — la bascule en dual la pose
    // dans la même requête (aucune écriture ne passe entre les deux)
    if (modus === "dual") {
      return `with u as (${setzen}
        returning value ->> '${LESE_PRAEFIX}${d}' as r)
      select u.r, public.kv_lese_paritaet('${d}', true) as form from u`;
    }
    return `${setzen}
      returning value ->> '${LESE_PRAEFIX}${d}' as r`;
  }
  throw new Error(`geste inconnu : ${geste}`);
}

/** Les conditions d'une bascule — pures, exportées pour le banc. Rend la
 *  liste des refus (vide = permis). */
export function bedingungen(dom, modus, { stand, paritaet, spiegelParitaet, abweichungenSeit }) {
  const nein = [];
  if (modus === "kv") return nein;   // le retour est toujours permis
  const q = KV_LESE_QUELLEN[dom];
  if (!leseOffen(dom)) nein.push(`gesperrt : ${q && q.sperre ? q.sperre : "kein Lesezweig"}`);
  if (!stand || !stand.spiegel_an) nein.push("kv_spiegel ist aus");
  const sp = spiegelParitaet || {};
  for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (Number(sp[f] || 0) > 0) nein.push(`Spiegel-Parität ${f} = ${sp[f]}`);
  const p = paritaet || {};
  if (Number(p.schluessel || 0) !== Number(p.gleich || 0)) nein.push(`Lese-Parität : ${p.gleich || 0} von ${p.schluessel || 0} gleich`);
  for (const f of ["abweichend", "form_fehlt", "unlesbar"]) if (Number(p[f] || 0) > 0) nein.push(`Lese-Parität ${f} = ${p[f]}`);
  if (modus === "tables") {
    if (!stand || stand.modus !== "dual") nein.push("tables nur nach dual (Messung)");
    if (Number(abweichungenSeit || 0) > 0) nein.push(`${abweichungenSeit} Abweichung(en) seit dual`);
  }
  return nein;
}

async function sql(ref, query, { lesen = false } = {}) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: lesen ? `begin transaction read only;\n${query};\nrollback;` : query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const geste = argv[0] || "status";
  const dom = opt("--dom");
  if (geste === "status") {
    // 27.10.2026 : plus de cible implicite — sans --staging ni --ref, la lecture visait la Production (remarque du Deploy-Agent)
    const ref = argv.includes("--staging") ? STAGING : opt("--ref");
    if (![PRODUKTION, STAGING].includes(ref)) {
      console.error("status exige une cible : --staging, ou --ref <référence du projet>.");
      process.exitCode = 2;
      return;
    }
    console.log("Umgebung:", ref === STAGING ? "Staging" : "Produktion");
    for (const z of await sql(ref, sqlFuer("status", dom), { lesen: true })) {
      let par = "";
      if (dom) { const [p] = await sql(ref, sqlFuer("paritaet", z.domaene), { lesen: true }); par = " " + JSON.stringify(p.r); }
      console.log(z.domaene.padEnd(26), z.modus.padEnd(7), `spiegel=${z.spiegel_an ? "an" : "aus"}`,
        `formen=${z.formen}`, `abw24h=${z.abweichungen_24h}`, z.quittiert_am ? `quittiert=${z.quittiert_am}` : "", par);
    }
    return;
  }
  const ref = opt("--ref");
  if (!ref || ![PRODUKTION, STAGING].includes(ref) || !argv.includes("--ja")) {
    console.error("Écrire exige --ref <référence du projet> et --ja (Deploy-Agent seulement).");
    process.exit(2);
  }
  domPruefen(dom);
  if (geste === "form") {
    const [z] = await sql(ref, sqlFuer("form", dom));
    console.log("form", dom, JSON.stringify(z.r));
    return;
  }
  if (geste === "quittieren") {
    const [sp] = await sql(ref, sqlFuer("spiegelparitaet", dom), { lesen: true });
    const p = (sp.r && sp.r.paritaet) || {};
    const offen = ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"].filter((f) => Number(p[f] || 0) > 0);
    if (offen.length) { console.error("Spiegel-Parität nicht 0 :", offen.join(", "), "— erst anwenden (kv-spiegel.mjs)"); process.exit(3); }
    const [z] = await sql(ref, sqlFuer("quittieren", dom));
    console.log("quittiert", dom, z.r);
    return;
  }
  if (geste === "schalten") {
    const modus = opt("--modus");
    const [stand] = await sql(ref, sqlFuer("status", dom), { lesen: true });
    let paritaet = null; let spiegelParitaet = null; let abweichungenSeit = 0;
    if (modus !== "kv") {
      [{ r: paritaet }] = await sql(ref, sqlFuer("paritaet", dom), { lesen: true });
      const [sp] = await sql(ref, sqlFuer("spiegelparitaet", dom), { lesen: true });
      spiegelParitaet = sp.r && sp.r.paritaet;
      [{ n: abweichungenSeit }] = await sql(ref, sqlFuer("abweichungen_seit", dom), { lesen: true });
    }
    const nein = bedingungen(dom, modus, { stand, paritaet, spiegelParitaet, abweichungenSeit });
    if (nein.length) { console.error("Bascule refusée :", nein.join(" · ")); process.exit(3); }
    const [z] = await sql(ref, sqlFuer("schalten", dom, modus));
    console.log("read_from", LESE_PRAEFIX + dom, "=", z.r == null ? "kv (entfernt)" : z.r);
    return;
  }
  console.error("usage : status [--dom d] --staging|--ref r | form|quittieren --dom d --ref r --ja | schalten --dom d --modus kv|dual|tables --ref r --ja");
  process.exit(2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
}
