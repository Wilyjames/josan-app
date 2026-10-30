#!/usr/bin/env node
// ============================================================
//  K4-PLANFOLGER-TIEFE · 30.10.2026 — WELCHE DOKUMENT-KETTEN SIND JETZT
//  VERALTET ? (PRÜFER-25 Auflage (c), Koordinator #43)
//
//  NUR LESEN, NUR ZAHLEN. Ausführen wird es der Deploy-Agent ; die Bank
//  src/__tests__/k4/planfolger-veraltet-liste-pglite.test.js spielt es auf PGlite.
//
//    SUPABASE_ACCESS_TOKEN=… SUPABASE_PROJECT_REF=… node scripts/k4/planfolger-veraltet-liste.mjs [--wochen 12]
//      Ref : aus `--ref` oder SUPABASE_PROJECT_REF ; erlaubt sind nur die zwei
//      Refs, die scripts/k4/duplikat-suche.mjs nennt (ERLAUBT) — hier steht keine.
//    Exit 2 : keine oder eine andere Ref (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler oder unlesbare Antwort — dann gibt es KEIN Urteil.
//    Exit 0 : gelesen ; das Urteil steht in der Zeile VERALTET.
//
//  ABSICHERUNG. Jede Abfrage ist ein einzelnes SELECT (geprüft mit `nurLesen`
//  aus duplikat-suche.mjs) und läuft in `begin transaction read only; … ;
//  rollback;`. Kein RPC, kein Schreiben, nichts wird nachgezogen.
//
//  WAS „VERALTET“ HEISST — die Regel des planFolgers selbst (planFolger.js
//  `fuehreNach`, R3.4) auf den Köpfen, wie sie ein Lauf sieht : für jede
//  Grappe des Plans (`checklisteGrappen`) die Aufträge, die `planAbleiten`
//  ableitet (LN je Periode, Checkliste je A-Nummer) ; ihre Kette
//  (`nachfuehrenLetzte`) ist veraltet, wenn `letzterStand(...).veraltet ===
//  true` : der Plan der Grappe hat sich in der Periode NACH der letzten Fassung
//  (erstelltAm, und ihrer letzten Korrektur) geändert. Genau diese Ketten
//  bekommen seit DOK-BOOT beim Laden keine neue Version mehr — nur ein
//  „plan“-Lauf oder eine Geste zieht sie nach (docs/PLANFOLGER-FRISCHE.md).
//  Ob der neue Inhalt sich wirklich unterscheidet, entscheidet erst die Ablage :
//  die Zahl ist eine OBERGRENZE der fälligen Versionen.
//
//  QUELLEN. Der Plan aus den Tabellen (plan_wochen/plan_bloecke/schichten/
//  schicht_zeilen, dieselbe Form wie plan_woche_lesen, ohne dessen Rechte-
//  Prüfung) ; fehlt eine Woche dort, die KV-Kopie `plan:week:`. Die Stammdaten
//  (`app:stammdaten`, für die LN-Vorlage des Kunden). Die Dokumente aus
//  `state:dokumente`, nur ihre Köpfe (ohne felder, tabellen, zuErgaenzen,
//  unterschriften).
//
//  AUSGABE : nur Zähler und die ersten 8 Hex-Zeichen von md5(Wurzel) —
//  keine Namen, keine Titel, keine Inhalte, keine Ids im Klartext.
// ============================================================
import process from "node:process";
import { createHash } from "node:crypto";
import { unpackWeek } from "../../src/lib/woche.js";
import { checklisteGrappen } from "../../src/lib/checkliste.js";
import { planStaendeDerGruppe } from "../../src/lib/dokument/nachfuehrung.js";
import { letzterStand } from "../../src/lib/lnwStand.js";
import { planAbleiten, planPeriode } from "../../src/lib/dokument/planFolger.js";
import { nachfuehrenLetzte } from "../../src/lib/dokument/ablage.js";
import { normDokument } from "../../src/lib/dokument/objekt.js";
import { nurLesen, ERLAUBT, STAGING } from "./duplikat-suche.mjs";

export { nurLesen };
const txt = (v) => String(v == null ? "" : v).trim();
const parse = (v) => { if (v == null || typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };
export const md5kurz = (s) => createHash("md5").update(String(s)).digest("hex").slice(0, 8);

/** Die vier SELECTs. `wochen` : wie weit der Plan zurück gelesen wird (künftige Wochen immer). */
export function abfragen(wochen = 12) {
  const tage = Math.max(1, Math.min(104, Number(wochen) || 12)) * 7;
  const tage_d = "(select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb)"
    + " from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as t(t)"
    + " left join public.schichten s on s.block_id = b.id and s.wochentag = t.t)";
  const zeilen_p = "(select coalesce(jsonb_agg(r.zeile order by r.zi), '[]'::jsonb) from ("
    + "select zi.zi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by t.t) as zeile"
    + " from generate_series(0, b.zeilen_anzahl - 1) as zi(zi) cross join generate_series(0, 6) as t(t)"
    + " left join (public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id)"
    + " on s2.block_id = b.id and s2.wochentag = t.t and z.zeilen_index = zi.zi group by zi.zi) r)";
  return {
    tabellen: "select w.tag, (w.kopf || jsonb_build_object('blocks', coalesce((select jsonb_agg(coalesce(b.kasten, '{}'::jsonb)"
      + ` || jsonb_build_object('d', ${tage_d}, 'p', ${zeilen_p}, 'm', coalesce(b.material, '[]'::jsonb)) order by b.block_index)`
      + " from public.plan_bloecke b where b.woche_id = w.id), '[]'::jsonb)))::text as woche"
      + ` from public.plan_wochen w where w.deleted_at is null and w.kopf is not null and w.monday >= current_date - ${tage}`,
    kv: "select key, value from public.app_state where key like 'plan:week:%'",
    stammdaten: "select value from public.app_state where key = 'app:stammdaten'",
    dokumente: "select (d.dok - 'tabellen' - 'felder' - 'zuErgaenzen' - 'unterschriften')::text as kopf"
      + " from (select a.value::jsonb as v from public.app_state a where a.key = 'state:dokumente' and jsonb_typeof(a.value::jsonb) = 'array' offset 0) z"
      + " cross join lateral jsonb_array_elements(z.v) as d(dok)",
  };
}

/** Alle Abfragen geprüft, BEVOR die erste gelesen wird. `lesen(sql)` → rows. */
export async function datenLesen(lesen, { wochen = 12, sql: q = abfragen(wochen) } = {}) {
  for (const s of Object.values(q)) nurLesen(s);
  const aus = {};
  for (const [name, s] of Object.entries(q)) {
    const rows = await lesen(nurLesen(s));
    if (!Array.isArray(rows)) throw new Error(`Antwort unlesbar (${name})`);
    aus[name] = rows;
  }
  return aus;
}

/** Die Rechnung, rein : { veraltet: [md5-8…], summe }. */
export function auswerten(daten, { wochen = 12, jetzt = Date.now() } = {}) {
  const grenze = new Date(jetzt - Math.max(1, Math.min(104, Number(wochen) || 12)) * 7 * 864e5).toISOString().slice(0, 10);
  const nachTag = new Map();
  let ausTabellen = 0, ausKv = 0;
  for (const r of daten.tabellen || []) {
    const w = parse(r.woche); if (!w) continue;
    try { nachTag.set(txt(r.tag) || w.tag, unpackWeek(w)); ausTabellen += 1; } catch { /* unlesbar : übersprungen */ }
  }
  for (const r of daten.kv || []) {
    const tag = txt(r.key).slice("plan:week:".length);
    if (!tag || nachTag.has(tag)) continue;
    const w = parse(r.value); if (!w) continue;
    let woche; try { woche = unpackWeek(w); } catch { continue; }
    if (!woche || String(woche.monday || "").slice(0, 10) < grenze) continue;
    nachTag.set(tag, woche); ausKv += 1;
  }
  const weeks = [...nachTag.values()];
  const sdRoh = daten.stammdaten && daten.stammdaten[0] ? parse(daten.stammdaten[0].value) : null;
  const liste = (daten.dokumente || []).map((r) => { const d = parse(r.kopf); return d ? normDokument(d) : null; }).filter(Boolean);
  const data = { weeks, stammdaten: sdRoh };
  const veraltet = new Set(), geprueft = new Set();
  let grappen = 0, auftraege = 0;
  for (const gruppe of checklisteGrappen({ weeks })) {
    grappen += 1;
    const ab = planAbleiten(data, gruppe);
    const planStaende = planStaendeDerGruppe(weeks, gruppe);
    const liste_a = [
      ...ab.ln.map((v) => ({ ...v.entwurf, baustellen: ab.baustellen })),
      ...(Array.isArray(ab.checklisten) ? ab.checklisten : []).map((e) => ({ vorlage: e.vorlage, akte: e.akte || null, anr: e.anr || null,
        baustelle: e.baustelle || null, zeitraum: e.zeitraum || null, baustellen: ab.baustellen })),
    ];
    for (const a of liste_a) {
      auftraege += 1;
      const letzte = nachfuehrenLetzte(liste, a);
      if (!letzte) continue;
      const wurzel = letzte.wurzel || letzte.id;
      geprueft.add(wurzel);
      if (letzterStand({ planStaende, periode: planPeriode(a.zeitraum), dokument: letzte }).veraltet === true) veraltet.add(wurzel);
    }
  }
  return {
    veraltet: [...veraltet].map(md5kurz).sort(),
    summe: { wochen_tabellen: ausTabellen, wochen_kv: ausKv, grappen, auftraege, ketten_geprueft: geprueft.size, veraltet: veraltet.size },
  };
}

export function zeilen(erg) {
  const s = erg.summe;
  return [
    `QUELLE wochen_tabellen=${s.wochen_tabellen} wochen_kv=${s.wochen_kv} grappen=${s.grappen} auftraege=${s.auftraege} ketten_geprueft=${s.ketten_geprueft}`,
    `VERALTET n=${s.veraltet}`,
    ...erg.veraltet.map((h) => `WURZEL ${h}`),
  ];
}

/** Ref und Zugang — VOR jedem Netzaufruf. Keine Ref in der Meldung. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = txt(i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF);
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref fehlt oder nicht erlaubt (nur Staging oder Produktion, nur lesend) — nichts gelesen." };
  if (!txt(env.SUPABASE_ACCESS_TOKEN)) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt — nichts gelesen." };
  return { ref, token: txt(env.SUPABASE_ACCESS_TOKEN) };
}

async function apiLesen(ref, token, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${nurLesen(query)};\nrollback;` }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  const wi = argv.indexOf("--wochen");
  const wochen = wi >= 0 ? Number(argv[wi + 1]) || 12 : 12;
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend · Wochen:", wochen);
  let daten;
  try { daten = await datenLesen((q) => apiLesen(z.ref, z.token, q), { wochen }); }
  catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  for (const l of zeilen(auswerten(daten, { wochen }))) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
