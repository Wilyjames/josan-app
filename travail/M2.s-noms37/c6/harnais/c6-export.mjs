// C6 · EXPORT pour le harnais — LECTURE SEULE (SELECT), joué par M1 (accès prod). M2.s-noms37, 13.11.2026.
// Usage (cwd = un clone du dépôt) : node <bus>/travail/M2.s-noms37/c6/harnais/c6-export.mjs <sortie.json>
// La sortie contient des DONNÉES BRUTES de paie : elle doit vivre HORS du dépôt et HORS du bus (ex. un dossier temporaire),
// être lue par le harnais, puis effacée (rm "${F:?}"). Ce script refuse une sortie dans le dépôt ou dans un dossier « bus ».
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const out = resolve(process.argv[2] || "");
if (!process.argv[2] || out.startsWith(resolve(process.cwd())) || /[\\/]bus[\\/]/.test(out)) { console.error("sortie refusée : hors dépôt et hors bus"); process.exit(2); }
const { sql } = await import(resolve(process.cwd(), "scripts/v10/balayage/sql-mondes.mjs"));
const rows = async (q) => { const r = await sql("production", q); return Array.isArray(r) ? r : (r && r.rows) || []; };
const app = await rows(`select key, value from public.app_state
  where key in ('plan:index','app:stammdaten','state:lohnsaetze','state:lohnkonfig','state:conf','state:conf2','state:ist') or key like 'plan:week:%'`);
const conf2 = await rows(`select eintrag_id, daten from public.bestaetigung_kv_eintraege where quelle='state:conf2'`);
const conf = await rows(`select eintrag_id, daten from public.bestaetigung_kv_eintraege where quelle='state:conf'`);
const parse = (v) => { if (v == null) return null; if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };
const E = { app_state: Object.fromEntries(app.map((r) => [r.key, parse(r.value)])),
  conf2_tab: Object.fromEntries(conf2.map((r) => [r.eintrag_id, parse(r.daten)])),
  conf_tab: Object.fromEntries(conf.map((r) => [r.eintrag_id, parse(r.daten)])) };
writeFileSync(out, JSON.stringify(E));
const wochen = Object.keys(E.app_state).filter((k) => k.startsWith("plan:week:")).length;
console.log(JSON.stringify({ cles_app_state: Object.keys(E.app_state).length, semaines: wochen, conf2_tab: conf2.length, conf_tab: conf.length }));
