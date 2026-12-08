#!/usr/bin/env node
// ============================================================
//  M3 · LV DB (08.12.2026) — injecte la valeur calculée par lv-db-laden.mjs dans le gabarit SQL.
//  Usage : node scripts/m3/lv-db-sql.mjs --neu <neu.json> --version <N> --aus <import.sql>
//          (lit <neu.json>.meta.json ; écrit <import.sql> et <import>.pruefen.sql)
//  --version : app_state.version de state:projekte LUE EN MÊME TEMPS que la valeur passée à lv-db-laden.mjs.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

const HIER = dirname(fileURLToPath(import.meta.url));
const md5 = (t) => createHash("md5").update(t, "utf8").digest("hex");

/** Un littéral dollar-quoté dont l'étiquette n'apparaît pas dans le texte. */
export function dollar(text, basis = "lvneu") {
  let tag = `$${basis}$`, i = 0;
  while (text.includes(tag)) tag = `$${basis}${++i}$`;
  return tag + text + tag;
}

export function sqlBauen({ neuText, meta, version, vorlage }) {
  if (!/^\d+$/.test(String(version))) throw new Error("--version : un entier (app_state.version lue avec la valeur)");
  if (md5(neuText) !== meta.md5_neu) throw new Error("neu.json ne correspond pas à son .meta.json (md5) — relancer lv-db-laden.mjs");
  if (!Array.isArray(JSON.parse(neuText))) throw new Error("neu.json n'est pas un tableau");
  const hex = /^[0-9a-f]{32}$/;
  if (!hex.test(meta.md5_ein) || !hex.test(meta.md5_neu)) throw new Error("meta : md5 illisible");
  const metaSql = { anzahl: meta.anzahl, g_nummern: meta.g_nummern, projekte: meta.projekte };
  const ersetzen = {
    __VERSION__: String(version), __MD5_EIN__: meta.md5_ein, __MD5_NEU__: meta.md5_neu,
    __ANZAHL__: String(meta.anzahl), __G_NUMMERN_TEXT__: (meta.g_nummern || []).join(", ").replace(/[^A-Za-z0-9, ]/g, ""),
    __META_JSON__: dollar(JSON.stringify(metaSql), "lvmeta"), __NEU_JSON__: dollar(neuText),
  };
  let sql = vorlage;
  for (const [k, v] of Object.entries(ersetzen)) { if (!sql.includes(k)) throw new Error(`gabarit : ${k} manque`); sql = sql.split(k).join(v); }
  if (/__[A-Z_]+__/.test(sql.replace(neuText, ""))) throw new Error("gabarit : un emplacement n'est pas rempli");
  const pruefen = [
    "-- LV-DB-Import 1208 : contrôle APRÈS le bloc (lecture seule). Attendu : version = " + (Number(version) + 1) + ", identisch = true.",
    "select version, updated_at, pg_typeof(value)::text as typ,",
    "       case when pg_typeof(value)::text = 'text' then md5(value::text) = '" + meta.md5_neu + "'",
    "            else value::jsonb = " + dollar(neuText, "lvpruef") + "::jsonb end as identisch,",
    "       jsonb_array_length(value::jsonb) as projekte",
    "  from public.app_state where key = 'state:projekte';",
    "select typ, am, payload from public.event_log where typ in ('projekte.lv_db_import_1208', 'projekte.projekt_geaendert')",
    "   and am > now() - interval '1 hour' order by am desc limit 10;",
    "",
  ].join("\n");
  return { sql, pruefen };
}

function arg(name, argv) { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; }

export function main(argv = process.argv.slice(2)) {
  const neu = arg("--neu", argv), version = arg("--version", argv), aus = arg("--aus", argv);
  if (!neu || version == null || !aus) throw new Error("Usage: node scripts/m3/lv-db-sql.mjs --neu <neu.json> --version <N> --aus <import.sql>");
  const neuText = readFileSync(neu, "utf8");
  const meta = JSON.parse(readFileSync(neu + ".meta.json", "utf8"));
  const vorlage = readFileSync(join(HIER, "lv-db-import-1208.sql.tmpl"), "utf8");
  const { sql, pruefen } = sqlBauen({ neuText, meta, version, vorlage });
  const ausPruefen = aus.replace(/\.sql$/i, "") + ".pruefen.sql";
  writeFileSync(aus, sql); writeFileSync(ausPruefen, pruefen);
  console.log(`Geschrieben : ${resolve(aus)} (version ${version} → ${Number(version) + 1}, ${meta.anzahl} LV : ${meta.g_nummern.join(", ")})`);
  console.log(`Contrôle    : ${resolve(ausPruefen)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); } catch (e) { console.error("ABBRUCH : " + ((e && e.message) || e)); process.exit(1); }
}
