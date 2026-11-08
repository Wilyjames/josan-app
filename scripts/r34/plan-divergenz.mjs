#!/usr/bin/env node
// ============================================================
//  R3.4 · 27.10.2026 — KV ↔ TABELLEN DES PLANS, NUR LESEN.
//
//  Seit 3.4 repariert keine Lesung mehr („der KV gewinnt“ ist aus,
//  quellenRegister planung). Damit kein Abdriften still bleibt, zählt dieses
//  Werkzeug die Wochen, in denen plan:week:<tag> (KV) und plan_woche_lesen
//  (Tabellen) verschieden sind — mit dem Grund. ES SCHREIBT NICHTS: zwei
//  SELECT je Woche (set_config ist lokal zur Anweisung). Keine Reparatur.
//
//    node scripts/r34/plan-divergenz.mjs --welt=prod|staging --akteur=<uuid> [--namen] [--json <datei>]
//  06.11.2026 : das lesende Profil wird GENANNT (--akteur), kein « erster Master » mehr.
//
//  Ausgabe je abweichender Woche: tag | grund | Kästen KV/Tabellen | Baustellen nur im
//  KV / nur in den Tabellen (Anzahl; Namen nur mit --namen). Exit 0 = gleich, 1 = Abweichung, 2 = Tür.
// ============================================================
import { writeFileSync } from "node:fs";
import { sql } from "../v10/balayage/sql-mondes.mjs";
import { unpackWeek } from "../../src/lib/woche.js";
import { gleichwertig } from "../../src/lib/planMerge.js";
import { ohneStand } from "../../src/lib/planStand.js";
import { planTabellenSaetze } from "../dispo/plan-tabellen.mjs";

const argOf = (n) => { const a = process.argv.slice(2).find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : (process.argv.includes("--" + n) ? process.argv[process.argv.indexOf("--" + n) + 1] : ""); };
const welt = argOf("welt");
const TUER = { prod: "production", production: "production", staging: "staging" }[welt];   // sql-mondes.mjs kennt production|staging
const NAMEN = process.argv.includes("--namen");
const titel = (w) => new Set((w && w.blocks || []).map((b) => String((b.titles || []).find(Boolean) || "").trim()).filter(Boolean));

/** Rein: das Urteil über eine Woche (auch für die Bank). */
export function wochenUrteil(kvRoh, tabRoh) {
  const kv = kvRoh ? unpackWeek(kvRoh) : null;
  const tab = tabRoh ? unpackWeek(tabRoh) : null;
  if (!kv && !tab) return null;
  if (kv && !tab) return { grund: (kv.blocks || []).length ? "nur_kv" : "leer_nur_kv", kv: (kv.blocks || []).length, tab: 0, nurKv: [...titel(kv)], nurTab: [] };
  if (!kv && tab) return { grund: "nur_tabellen", kv: 0, tab: (tab.blocks || []).length, nurKv: [], nurTab: [...titel(tab)] };
  if (gleichwertig(ohneStand(kv), ohneStand(tab))) return null;
  const a = titel(kv), b = titel(tab);
  const nurKv = [...a].filter((x) => !b.has(x)), nurTab = [...b].filter((x) => !a.has(x));
  const grund = nurKv.length && !nurTab.length ? "baustelle_nur_im_kv" : nurTab.length && !nurKv.length ? "baustelle_nur_in_tabellen"
    : (kv.blocks || []).length !== (tab.blocks || []).length ? "kaesten_zahl" : "inhalt";
  return { grund, kv: (kv.blocks || []).length, tab: (tab.blocks || []).length, nurKv, nurTab };
}

async function main() {
  if (!TUER) { console.error("--welt=prod|production|staging"); process.exit(2); }
  const akteurId = argOf("akteur");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(akteurId)) { console.error("--akteur=<uuid> ist nötig (das Profil, das plan_woche_lesen liest ; kein « erster Master » mehr)"); process.exit(2); }
  const akteur = ((await sql(TUER, `select id::text as id from public.profiles where id = '${akteurId}'::uuid and coalesce(aktiv, true)`)) || [])[0];
  if (!akteur) { console.error(`kein aktives Profil ${akteurId}`); process.exit(2); }
  const kv = await sql(TUER, "select key, value from public.app_state where key like 'plan:week:%' order by key");
  const tabTags = await sql(TUER, "select tag from public.plan_wochen where deleted_at is null and kopf is not null");
  const tags = [...new Set([...kv.map((z) => z.key.slice(10)), ...tabTags.map((z) => z.tag)])].sort();
  const kvJe = new Map(kv.map((z) => [z.key.slice(10), typeof z.value === "string" ? JSON.parse(z.value) : z.value]));
  const aus = []; const leer = [];
  for (const tag of tags) {
    const r = ((await sql(TUER, planTabellenSaetze(tag, {}, akteur.id).lesen)) || [])[0];
    const j = r && (typeof r.r === "string" ? JSON.parse(r.r) : r.r);
    const u = wochenUrteil(kvJe.get(tag) || null, j && j.woche);
    if (u && u.grund === "leer_nur_kv") leer.push(tag);   // leere Woche nur im KV: die Tabellen kennen nur Wochen mit Schichten — kein Abdriften
    else if (u) aus.push({ tag, ...u });
  }
  console.log(`Wochen geprüft: ${tags.length} · abweichend: ${aus.length} · leer nur im KV (kein Abdriften): ${leer.length}${leer.length ? " (" + leer.join(", ") + ")" : ""}`);
  for (const x of aus) console.log(`  ${x.tag} | ${x.grund} | Kästen KV ${x.kv} / Tabellen ${x.tab} | nur KV ${x.nurKv.length}${NAMEN && x.nurKv.length ? " (" + x.nurKv.join(", ") + ")" : ""} | nur Tabellen ${x.nurTab.length}${NAMEN && x.nurTab.length ? " (" + x.nurTab.join(", ") + ")" : ""}`);
  if (argOf("json")) writeFileSync(argOf("json"), JSON.stringify({ welt, am: new Date().toISOString(), geprueft: tags.length,
    abweichend: aus.map((x) => (NAMEN ? x : { ...x, nurKv: x.nurKv.length, nurTab: x.nurTab.length })) }, null, 1));
  process.exit(aus.length ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(String(e && e.message || e)); process.exit(2); });
