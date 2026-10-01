// ============================================================
//  V10 · SEMIS-STAGING — le monde VT10F entre dans le STAGING, et nulle part
//  ailleurs.
//
//  10.09.2026. `src/__tests__/vt10f/welt/_semis-export.test.js` photographie
//  MEM après `weltBauen()` + `kalenderSpielen(11.10.2026)` dans
//  docs/AUTOPILOT/VT10F/WELT-DUMP.json : 6 Mitarbeiter (T01…T06), 4 Baustellen,
//  3 Fahrzeuge, 2 Unterkünfte, Material, documents, Lohnsätze, plans du
//  21.09 au 11.10.2026, Bestätigungen, Durchführung, Kraftstoff, Rechnungen.
//  Cet outil VERSE cette photo dans `app_state` du projet staging, par FUSION
//  (reset-september.mjs#fusion) : ce qui est déjà là reste, les listes se
//  complètent par identifiant, les clefs absentes sont créées. Le miroir de
//  production et les témoins de mesure P-R01-* ne bougent pas. Chaque clef
//  remplacée est sauvegardée avant sous `backup:semis-staging:<clef>:<ts>`.
//  LA PRODUCTION N'EST JAMAIS ÉCRITE : la fonction d'écriture refuse sa ref.
//
//  Usage :
//    node scripts/v10/balayage/semis-staging.mjs            (plan, rien d'écrit)
//    node scripts/v10/balayage/semis-staging.mjs --anwenden
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { fusion, sqlText } from "./reset-september.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
const MEIN_PRAEFIX = "backup:semis-staging";
// 01.10.2026 · Wortlaut 326 et 331 — UN MONDE CHOISI. `--welt <fichier>` verse
// un autre monde que VT10F, par la MÊME fusion et les MÊMES serrures : le
// monde U310 (docs/AUTOPILOT/SEITENABDECKUNG-310/U310-WELT.json) porte les
// objets que les recettes d'écran réclament, tous nommés « U310 … », pour
// qu'on efface ce qui est NOMMÉ et rien d'autre.
const weltArg = process.argv.indexOf("--welt");
const DUMP = weltArg > 0 && process.argv[weltArg + 1]
  ? join(repo, process.argv[weltArg + 1])
  : join(repo, "docs", "AUTOPILOT", "VT10F", "WELT-DUMP.json");
const ANWENDEN = process.argv.includes("--anwenden");
// `--purge` : retire du staging ce que le monde nomme, et RIEN d'autre. Un
// élément de liste part quand SON PROPRE nom, identifiant ou titre porte la
// marque du monde ; un objet réel qui citerait un objet semé plus bas n'est
// pas emporté : on descend dedans au lieu de le retirer.
const PURGE = process.argv.includes("--purge");
const MARKE = /U310/;
const MARKE_ID = /^u310-/;
const eigenMarke = (e) => {
  if (typeof e === "string") return MARKE.test(e);
  if (!e || typeof e !== "object" || Array.isArray(e)) return false;
  if (typeof e.id === "string" && MARKE_ID.test(e.id)) return true;
  if (typeof e.name === "string" && MARKE.test(e.name)) return true;
  // Un Kasten empaqueté (`t`) ou non (`titles`) : ses titres le nomment.
  for (const k of ["t", "titles"]) if (Array.isArray(e[k]) && e[k].some((x) => typeof x === "string" && MARKE.test(x))) return true;
  return false;
};
let gezaehlt = 0;
function ohneMarke(v) {
  if (Array.isArray(v)) return v.filter((e) => { const weg = eigenMarke(e); if (weg) gezaehlt += 1; return !weg; }).map(ohneMarke);
  if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = ohneMarke(x); return o; }
  return v;
}
const NIE = ["backup:", "file:", "chat:", "demo:", "geo:", "route:", "sw:", "version:"];

function jetonLesen() {
  const j = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refs() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const lire = (n) => { const m = env.match(new RegExp(`${n}\\s*=\\s*"?https://([a-z0-9]+)\\.supabase\\.co`)); return m ? m[1] : null; };
  const prod = lire("VITE_SUPABASE_URL_PRODUKTION") || lire("VITE_SUPABASE_URL");
  const staging = lire("VITE_SUPABASE_URL_STAGING");
  if (!prod || !staging || prod === staging) throw new Error(".env : deux mondes distincts requis");
  return { prod, staging };
}
let REF_PROD = null;
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }), signal: AbortSignal.timeout(180_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  return JSON.parse(texte);
}
async function schreiben(jeton, ref, query) {
  if (!ANWENDEN) throw new Error("SERRURE : --anwenden absent");
  if (ref === REF_PROD) throw new Error("SERRURE : la production ne s'écrit JAMAIS depuis cet outil");
  return sql(jeton, ref, query);
}
const parse = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };

const main = async () => {
  const jeton = jetonLesen();
  const R = refs(); REF_PROD = R.prod;
  const photo = JSON.parse(readFileSync(DUMP, "utf8"));
  const dump = photo.dump || {};
  const clefs = Object.keys(dump).filter((k) => !NIE.some((p) => k.startsWith(p)));
  console.log(`monde ${photo.name || "VT10F"} photographié le ${photo.erzeugt}, joué jusqu'au ${photo.bis} · ${clefs.length} clef(s) · staging ${R.staging.slice(0, 4)}… · mode ${ANWENDEN ? "--ANWENDEN" : "plan seul"}`);
  const rows = await sql(jeton, R.staging, `select key, value, version from ${APP_STATE} where key in (${clefs.map(sqlText).join(", ")})`);
  const da = new Map(rows.map((r) => [r.key, r]));
  const plan = [];
  for (const k of clefs) {
    const neu = parse(dump[k]);
    const alt = da.get(k);
    if (PURGE) {
      if (!alt) { plan.push({ k, art: "IDENTIQUE" }); continue; }
      gezaehlt = 0;
      const sauber = ohneMarke(parse(alt.value));
      const n = gezaehlt;
      plan.push({ k: n ? `${k}  (−${n})` : k, schluessel: k, art: n ? "FUSION" : "IDENTIQUE", wert: sauber, version: alt.version });
      continue;
    }
    if (!alt) { plan.push({ k, art: "NEU", wert: neu }); continue; }
    const fusioniert = fusion(parse(alt.value), neu);
    const gleich = JSON.stringify(fusioniert) === JSON.stringify(parse(alt.value));
    plan.push({ k, art: gleich ? "IDENTIQUE" : "FUSION", wert: fusioniert, version: alt.version });
  }
  for (const p of plan) console.log(`   ${p.art.padEnd(10)} ${p.k}`);
  const aFaire = plan.filter((p) => p.art !== "IDENTIQUE");
  console.log(`\n${aFaire.length} clef(s) à écrire sur staging (${plan.filter((p) => p.art === "NEU").length} nouvelles, ${plan.filter((p) => p.art === "FUSION").length} fusionnées).`);
  if (!ANWENDEN) { console.log("plan seul : rien n'a été écrit. Relancer avec --anwenden."); return; }
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  for (const p of aFaire) {
    const texte = JSON.stringify(p.wert);
    if (p.art === "NEU") {
      await schreiben(jeton, R.staging, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(p.schluessel || p.k)}, ${sqlText(texte)}, 1, now()) on conflict (key) do nothing`);
    } else {
      await schreiben(jeton, R.staging, `insert into ${APP_STATE} (key, value) select ${sqlText(`${MEIN_PRAEFIX}:${p.schluessel || p.k}:${ts}`)}, value from ${APP_STATE} where key = ${sqlText(p.schluessel || p.k)} on conflict (key) do nothing`);
      const u = await schreiben(jeton, R.staging, `update ${APP_STATE} set value = ${sqlText(texte)}, version = ${Number(p.version) + 1}, updated_at = now() where key = ${sqlText(p.schluessel || p.k)} and version = ${Number(p.version)} returning key`);
      if (!Array.isArray(u) || u.length !== 1) throw new Error(`COLLISION sur ${p.schluessel || p.k} — relancer`);
    }
  }
  console.log(`FAIT : ${aFaire.length} clef(s) écrites sur staging — sauvegardes ${MEIN_PRAEFIX}:*:${ts}.`);
};
main().catch((e) => { console.error("ROUGE :", e.message); process.exitCode = 1; });
