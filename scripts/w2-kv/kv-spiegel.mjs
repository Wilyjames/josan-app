// =============================================================================
// scripts/w2-kv/kv-spiegel.mjs — PLAN KV (audit Welle 2), étapes 2 à 12
// =============================================================================
// Le backfill et la parité des miroirs KV → tables (migrations 20261026230000…
// 230400). Par défaut : PARITÉ SEULE, LECTURE SEULE, sur la Production
// (décision du Inhaber : tout ce qui est Supabase se mesure sur la Production).
//
//   node scripts/w2-kv/kv-spiegel.mjs paritaet [<domaine>|glocke|plan|alle]
//   node scripts/w2-kv/kv-spiegel.mjs paritaet alle --staging
//
// ÉCRIRE (réservé au Deploy-Agent, après libération par la coordination) —
// exige la référence EN TOUTES LETTRES et --ja, jamais un défaut :
//   node scripts/w2-kv/kv-spiegel.mjs schalter <domaine> an|aus --ref <ref> --ja
//   node scripts/w2-kv/kv-spiegel.mjs anwenden <domaine> --ref <ref> --ja
// Ordre d'un domaine : schalter an → anwenden → paritaet (0 écart exigé).
// Retour en arrière : schalter aus (le miroir se coupe, rien n'est effacé).
//
// La sortie ne porte que des comptes et des empreintes : aucune valeur, aucune
// adresse. Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const DOMAENEN = ["dokumente", "praesenz", "dispoprofile", "dossiers", "kaskaden", "sentinelle", "zeitbefunde", "bestaetigungen",
  "stammdaten", "lohnsaetze", "verwaltung",
  // Lot 4 (2026102701xxxx)
  "chat", "msgs", "dispomsgs", "lnanfragen", "akten", "ln", "qualis", "psaq", "wa", "notifstatus", "geo", "geoadr", "route", "dokumentationen", "lohnkonfig", "lohnabschluss", "lohnklaerung", "lohnkosten", "erinner", "koordination", "notation", "rechnreg", "rechnungzuordnung", "bareme", "dokumentregister", "dokumentregister_zeiger", "ist", "elkontrolle", "warueck", "hinweise", "verf", "fuelwk", "fuelreq", "tankbelegzuordnung", "antraege", "sonstige_antraege", "personalakte", "fuhrpark",
  // Stufe C du DB-Agent (2026102700xxxx)
  "unterkunft_entscheidungen", "material"];
// Parité seule, sans miroir (20261026231300) : le plan.
const NUR_PARITAET = { glocke: "glocke_kv_paritaet", plan: "kvs_plan_paritaet" };

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

/** Le SQL de chaque geste — exporté pour le banc (aucune valeur n'y entre
 *  sans passer par la liste fermée des domaines). */
export function sqlFuer(geste, domaene, wert) {
  if (geste === "paritaet" && NUR_PARITAET[domaene]) return `select public.${NUR_PARITAET[domaene]}() as r`;
  if (!DOMAENEN.includes(domaene)) throw new Error(`domaine inconnu : ${domaene}`);
  if (geste === "paritaet") return `select public.kv_spiegel_angleichen('${domaene}', false) as r`;
  if (geste === "anwenden") return `select public.kv_spiegel_angleichen('${domaene}', true) as r`;
  if (geste === "schalter") {
    if (wert === "an") {
      return `insert into public.app_config (key, value) values ('kv_spiegel', '{"${domaene}":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value returning value as r`;
    }
    if (wert === "aus") return `update public.app_config set value = value - '${domaene}' where key = 'kv_spiegel' returning value as r`;
    throw new Error("schalter : an ou aus");
  }
  throw new Error(`geste inconnu : ${geste}`);
}

async function main() {
  const [geste, ziel = "alle", wert] = argv;
  if (geste === "paritaet") {
    const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
    const liste = ziel === "alle" ? [...DOMAENEN, ...Object.keys(NUR_PARITAET)] : [ziel];
    for (const d of liste) {
      try {
        const [z] = await sql(ref, sqlFuer("paritaet", d));
        console.log(d.padEnd(13), JSON.stringify(NUR_PARITAET[d] ? z.r : z.r.paritaet));
      } catch (e) {
        console.log(d.padEnd(13), "nicht messbar :", String(e.message).slice(0, 160));
      }
    }
    return;
  }
  if (geste === "anwenden" || geste === "schalter") {
    const ref = opt("--ref");
    if (!ref || ![PRODUKTION, STAGING].includes(ref) || !argv.includes("--ja")) {
      console.error("Écrire exige --ref <référence du projet> et --ja (Deploy-Agent seulement).");
      process.exit(2);
    }
    const [z] = await sql(ref, sqlFuer(geste, ziel, wert));
    console.log(geste, ziel, JSON.stringify(geste === "anwenden" ? { gelesen: z.r.schluessel_gelesen, paritaet: z.r.paritaet } : z.r));
    return;
  }
  console.error("usage : paritaet [domaine|alle] [--staging] | schalter <domaine> an|aus --ref <ref> --ja | anwenden <domaine> --ref <ref> --ja");
  process.exit(2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
}
