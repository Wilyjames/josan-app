// =============================================================================
// scripts/audit-w2/zeilen-ohne-fiche.mjs — S04 (audit Welle 2, 26.10.2026)
// =============================================================================
// DIAGNOSTIC EN LECTURE SEULE. Rapproche `app:stammdaten` (fiches + registre
// des départs) et la table `mitarbeiter` PAR CAS, avec la règle du client
// (`src/data/stammdatenParitaet.js`) : lignes actives sans fiche (le chiffre
// du relevé S04), lignes inactives / au registre / supprimées, fiches sans
// ligne, fiches dont la ligne dit autre chose, et les deux écarts de RÈGLE
// client ↔ SQL (nom fait d'espaces, id qui n'est pas une chaîne).
//
// RIEN N'EST CORRIGÉ : ni suppression, ni import, ni réactivation, ni
// désactivation. Chaque requête est un `select` — `sql()` refuse tout autre
// verbe avant d'envoyer quoi que ce soit.
//
//   SUPABASE_ACCESS_TOKEN=… node scripts/audit-w2/zeilen-ohne-fiche.mjs --staging|--produktion [--json datei] [--mit-namen]
//
// La cible se NOMME (pas de défaut) : la production ne se lit que sur
// décision du Inhaber. Sans `--mit-namen`, la sortie ne porte que des clés
// techniques (`source_key`) et des comptes ; avec, un fichier qui ne quitte
// pas le poste. Le jeton ne s'imprime jamais.
// =============================================================================
import { writeFile } from "node:fs/promises";
import process from "node:process";
import { stammdatenParitaet } from "../../src/data/stammdatenParitaet.js";

const ZIELE = { "--staging": "sbiwnyrmfroabvnbjslj", "--produktion": "uvtruhrykxkvjutbzkup" };

/** Seul un `select` part, et sans autre appel de fonction que des fonctions
 *  pures de la liste : un `select` peut appeler une fonction qui écrit
 *  (`select public.uebernahme_stammdaten()`). Exporté pour le banc. */
const REINE_FUNKTIONEN = ["to_jsonb", "count", "coalesce"];
export function nurLesend(query) {
  const q = String(query || "").replace(/--[^\n]*/g, "").trim().toLowerCase();
  const ohneTexte = q.replace(/'[^']*'/g, "''");
  const aufrufe = [...ohneTexte.matchAll(/([a-z_][a-z0-9_.]*)\s*\(/g)].map((m) => m[1]);
  if (!/^select\s/.test(q) || /;\s*\S/.test(ohneTexte) || aufrufe.some((f) => !REINE_FUNKTIONEN.includes(f))
    || /\b(insert|update|delete|truncate|alter|drop|create|grant|revoke|call|do|perform|copy)\b/.test(ohneTexte))
    throw new Error("zeilen-ohne-fiche: nur lesende Abfragen (select) erlaubt");
  return query;
}

async function main() {
  const ziel = Object.keys(ZIELE).filter((k) => process.argv.includes(k));
  if (ziel.length !== 1) {
    console.error("Ziel nennen: --staging oder --produktion (genau eines).");
    process.exit(2);
  }
  const REF = ZIELE[ziel[0]];
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  const sql = async (query) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: nurLesend(query) }),
      signal: AbortSignal.timeout(120_000),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
    return JSON.parse(t);
  };
  const [blob] = await sql("select value from public.app_state where key = 'app:stammdaten'");
  let sd = null;
  try { sd = blob && blob.value != null ? JSON.parse(blob.value) : null; } catch { sd = null; }
  // En JSON, comme `stammdaten_fichen_lesen` les rend : un `date` y est un jour nu.
  const zeilen = (await sql("select to_jsonb(m) as z from public.mitarbeiter m")).map((r) => r.z);
  const bericht = { gemessen_am: new Date().toISOString(), ref: REF, blob_lesbar: !!sd,
    ...stammdatenParitaet({ sd, zeilen }, { mitNamen: process.argv.includes("--mit-namen") }) };
  const i = process.argv.indexOf("--json");
  if (i > 0 && process.argv[i + 1]) await writeFile(process.argv[i + 1], JSON.stringify(bericht, null, 1) + "\n");
  console.log(`stammdaten : ${bericht.fichen} Fichen, ${bericht.austritte} Austritte, ${bericht.zeilen} Zeilen`);
  console.log(`aktive Zeilen ohne Fiche (ohne Austrittsregister) : ${bericht.aktive_zeilen_ohne_fiche}`);
  for (const [k, n] of Object.entries(bericht.anzahl)) console.log(`  ${k} : ${n}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
