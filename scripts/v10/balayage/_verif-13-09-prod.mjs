// Vérification PAR L'EFFET des quatre migrations du 13.09, en LECTURE SEULE.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const STAGING = process.argv.includes("--staging");
const jeton = (() => { try {
  const j = execFileSync("powershell.exe", ["-NoProfile","-ExecutionPolicy","Bypass","-File", join(ici,"jeton-lesen.ps1")],
    { encoding:"utf8", timeout:60000, windowsHide:true }).trim();
  return j.startsWith("sbp_") ? j : null; } catch { return null; } })();
const RE = (n) => new RegExp(n + "\s*=\s*\"?https:\/\/([a-z0-9]+)\.supabase\.co");
const env = readFileSync(join(repo, ".env"), "utf8");
const m = STAGING ? env.match(RE("VITE_SUPABASE_URL_STAGING"))
  : (env.match(RE("VITE_SUPABASE_URL_PRODUKTION")) || env.match(RE("VITE_SUPABASE_URL")));
const ref = m ? m[1] : null;
if (!jeton || !ref) { console.log("ACCES PERDU"); process.exit(1); }
const sql = async (q) => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`,
    { method:"POST", headers:{ Authorization:`Bearer ${jeton}`, "Content-Type":"application/json" },
      body: JSON.stringify({ query:q }), signal: AbortSignal.timeout(60000) });
  const t = await r.text(); if (!r.ok) throw new Error(`${r.status} ${t.slice(0,150)}`); return JSON.parse(t);
};
const monde = STAGING ? "staging" : "production";
let manque = 0;
const dire = (ok, txt) => { if (!ok) manque++; console.log(`  ${ok ? "OUI" : "NON"}  ${txt}`); };
try {
  const pol = await sql("select policyname from pg_policies where schemaname='public' and tablename='schulungen' and policyname='schulungen_eigene_select'");
  dire(pol.length === 1, "20260913100000 — chacun lit ses propres Unterweisungen (policy schulungen_eigene_select)");

  const anz = await sql("select rolle::text as r from public.role_permissions where permission='anzeige.write' order by 1");
  const fn = await sql("select pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='app_state_schreibbar'");
  const def = String((fn[0] || {}).def || "");
  dire(anz.length === 1 && anz[0].r === "administrator" && /app:ui/.test(def) && /anzeige\.write/.test(def),
    `20260913110000 — seul le master pose le standard d'affichage (porteurs : ${anz.map(x=>x.r).join(", ") || "AUCUN"})`);

  const ls = await sql("select rolle::text as r from public.role_permissions where permission='lohn.select' and rolle::text in ('statistiker','projektmanager') order by 1");
  dire(ls.length === 2, `20260913160000 — statistiker et projektmanager lisent la paie (lus : ${ls.map(x=>x.r).join(", ") || "AUCUN"})`);

  const kl = await sql("select count(*)::int as n from public.tabellen_klassen where tabelle in ('ln_anfragen','ln_anfrage_empfaenger','ln_anfrage_mahnungen','ln_dateien','ln_entscheidungen','ln_klaerungen','ln_klaerung_dateien','ln_zeitraum_freigaben','rechnung_register_importe','rechnung_register_zeilen','sakra_kanal_nachrichten','sakra_kanal_empfaenger','sakra_kanal_lesungen')");
  const n = (kl[0] || {}).n || 0;
  dire(n >= 13, `20260913170000 — les tables de processus ont leur classe (${n} sur 13 attendues)`);
} catch (e) { console.log(`  la porte SQL n'a pas repondu — ${e.message}`); process.exit(1); }
console.log(manque ? `MIGRATIONS 13.09 (${monde}) : ROUGE — ${manque} manquante(s).`
  : `MIGRATIONS 13.09 (${monde}) : VERT — les quatre sont posees et leur effet repond.`);
process.exit(manque ? 1 : 0);
