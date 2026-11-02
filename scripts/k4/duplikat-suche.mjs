#!/usr/bin/env node
// ============================================================
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — WO HABEN ZWEI GERÄTE DENSELBEN
//  KASTEN GLEICHZEITIG DUPLIZIERT ? (Koordinator #43 6493119295)
//
//  NUR LESEN, NUR ZAHLEN. Ausführen wird es der Deploy-Agent ; die Bank
//  src/__tests__/k4/duplikat-suche-pglite.test.js spielt es auf PGlite.
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/k4/duplikat-suche.mjs --ref <ref> [--wochen 8] [--json]
//      <ref> : nur sbiwnyrmfroabvnbjslj (Staging) oder uvtruhrykxkvjutbzkup
//      (Produktion), beide NUR LESEND ; ersatzweise aus SUPABASE_PROJECT_REF.
//    Exit 2 : keine oder eine andere Ref (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler oder unlesbare Antwort — dann gibt es KEIN Urteil.
//    Exit 0 : gelesen ; das Urteil steht in der Zeile SUMME.
//
//  ABSICHERUNG. Jede Abfrage ist ein einzelnes SELECT (geprüft, `nurLesen`)
//  und läuft in `begin transaction read only; … ; rollback;`. Kein RPC, kein
//  Schreiben, nichts wird korrigiert — darüber entscheidet der Inhaber.
//  Der Jeton wird nie ausgegeben.
//
//  WAS GESUCHT WIRD (Woche = Montag ab heute − 8 Wochen, auch geplante
//  künftige Wochen) :
//   ① doppelte Kästen : zwei Kästen derselben Woche mit gleichem Inhalt
//      (Titel der sieben Tage, Adresse, Rechnungs-Nr, Uhrzeit/Kunde/Anr je
//      Tag — genau das, was `dupB` kopiert ; Status, LN, Personen nicht).
//      Der erste der Gruppe gilt als Quelle, die übrigen als Kopien.
//   ② rennen : zwei oder mehr `kasten_dupliziert` derselben Woche, desselben
//      Quell-Kastens, „daneben“ (ansEnde:false), höchstens 120 s auseinander —
//      die Spur des Fehlers vor K4 (beide Geräte haben protokolliert).
//   ③ Magazine (state:elkontrolle, state:dateien_status ; Schlüssel
//      `<woche>|<kasten>|…`) :
//      an_kopie       : Eintrag an einer Kopie aus ①, älter als die erste
//                       Duplikation der Woche — eine Kopie kann keinen
//                       älteren Eintrag haben, er ist hinübergerutscht ;
//      an_kopie_unklar: dasselbe ohne Zeitstempel bzw. ohne Ereignis ;
//      inhalt_falsch  : der Eintrag nennt selbst einen anderen Kasten
//                       (baustelleKey/kastenKey `<woche>|<k>`, schichtKey b<k>) ;
//      ohne_kasten    : Kasten-Index jenseits der Woche ;
//      verdacht_dahinter : in einer Woche mit ② jeder übrige Eintrag hinter
//                       dem Quell-Kasten (verschoben oder nicht — nicht beweisbar).
//   ④ kv_tabelle_abweichend : die KV-Kopie `plan:week:` und plan_bloecke
//      zählen verschieden viele Kästen (die Suche liest die KV-Kopie).
//
//  AUSGABE : nur Woche, gekürzte Kasten-id (#Index:letzte 6 Zeichen der
//  ersten Schicht-id) und Zähler — keine Namen, keine Werte, keine Titel.
// ============================================================
import process from "node:process";
import { unpackWeek } from "../../src/lib/woche.js";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBT = [STAGING, PRODUKTION];
export const MAGAZINE = ["state:elkontrolle", "state:dateien_status"];
export const RENNEN_MS = 120000;

/** Nur ein einzelnes SELECT kommt durch — kein `;` (also keine zweite
 *  Anweisung, die den read-only-Rahmen schließen könnte), kein Kommentar,
 *  kein Dollar-Zitat, kein Schreib- und kein Transaktionswort (Leitstand
 *  K4 : commit/end/begin/… können die Transaktion vorzeitig beenden). */
export const VERBOTEN = /\b(insert|update|delete|truncate|alter|drop|create|grant|revoke|copy|call|do|perform|set_config|nextval|setval|pg_advisory\w*|commit|end|begin|start|rollback|savepoint|release|prepare|listen|notify|lock|vacuum|analyze|refresh|security|set|reset|execute|into)\b/i;
export function nurLesen(q) {
  const s = String(q || "").trim();
  if (!/^select\b/i.test(s)) throw new Error("nur ein einzelnes SELECT erlaubt");
  if (/[;\\$]|--|\/\*/.test(s)) throw new Error("mehrere Anweisungen, Kommentar oder Dollar-Zitat — abgelehnt");
  if (VERBOTEN.test(s)) throw new Error("Schreib- oder Transaktionswort in der Abfrage — abgelehnt");
  return s;
}

export function abfragen(wochen = 8) {
  const tage = Math.max(1, Math.min(52, Number(wochen) || 8)) * 7;
  return {
    wochen: "select key, value from public.app_state where key like 'plan:week:%'",
    magazine: `select key, value from public.app_state where key in (${MAGAZINE.map((k) => `'${k}'`).join(", ")})`,
    ereignisseKv: "select key, value from public.app_state where key like 'state:eventlog%' and value like '%kasten_dupliziert%'",
    ereignisseTabelle: `select am, akteur::text as akteur, ref_text, payload -> 'details' as details from public.event_log where aktion = 'kasten_dupliziert' and am >= now() - interval '${tage + 7} days'`,
    tabellen: `select w.tag, count(b.id)::int as kaesten from public.plan_wochen w left join public.plan_bloecke b on b.woche_id = w.id where w.deleted_at is null and w.monday >= current_date - ${tage} group by w.tag`,
  };
}

/** Liest alle Quellen über `lesen(sql) → rows` (API oder PGlite, beide read only). */
export async function datenLesen(lesen, { wochen = 8, sql: q = abfragen(wochen) } = {}) {
  // ALLE Abfragen werden geprüft, BEVOR die erste gelesen wird : eine
  // abgelehnte Abfrage heißt « nichts gelesen », nicht « halb gelesen ».
  for (const sql of Object.values(q)) nurLesen(sql);
  const aus = {};
  for (const [name, sql] of Object.entries(q)) {
    const rows = await lesen(nurLesen(sql));
    if (!Array.isArray(rows)) throw new Error(`Antwort unlesbar (${name})`);
    aus[name] = rows;
  }
  return aus;
}

const parse = (v) => { if (v == null || typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };
const txt = (v) => String(v == null ? "" : v).trim();
const zeit = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
const kurzId = (b, i) => {
  const sid = ((b && b.days) || []).map((d) => txt(d && d.sid)).find(Boolean) || "";
  return `#${i}:${sid ? sid.slice(-6) : "------"}`;
};
const inhalt = (b) => JSON.stringify([
  (b.titles || []).map(txt), txt(b.addr), txt(b.rechnr),
  (b.days || []).map((d) => [txt(d && d.uhrzeit), txt(d && d.kunde), txt(d && d.anr)]),
]);

/** Das Urteil — rein, ohne Ein-/Ausgabe. */
export function suche(daten, { jetzt = Date.now(), wochen = 8 } = {}) {
  const ab = jetzt - Math.max(1, Number(wochen) || 8) * 7 * 86400000;
  const tabellen = new Map((daten.tabellen || []).map((z) => [txt(z.tag), Number(z.kaesten)]));
  // Ereignisse beider Quellen, nur was das Urteil braucht.
  const ereignisse = [];
  for (const z of daten.ereignisseKv || []) {
    const liste = parse(z.value);
    for (const e of Array.isArray(liste) ? liste : []) {
      if (!e || e.aktion !== "kasten_dupliziert") continue;
      const d = e.details || {};
      ereignisse.push({ woche: txt(d.woche || e.ref), ts: zeit(e.ts), akteur: txt(e.akteur), quelle: d.quelleBlock, ansEnde: d.ansEnde });
    }
  }
  for (const z of daten.ereignisseTabelle || []) {
    const d = parse(z.details) || {};
    ereignisse.push({ woche: txt(d.woche || z.ref_text), ts: zeit(z.am), akteur: txt(z.akteur), quelle: d.quelleBlock, ansEnde: d.ansEnde });
  }
  const magazine = {};
  for (const z of daten.magazine || []) magazine[z.key] = parse(z.value) || {};

  const befunde = [];
  let gelesen = 0;
  for (const z of daten.wochen || []) {
    const roh = parse(z.value);
    if (!roh || !Array.isArray(roh.blocks)) continue;
    const woche = unpackWeek(roh);
    const tag = txt(woche.tag || String(z.key).slice("plan:week:".length));
    const montag = zeit(woche.monday);
    if (montag == null || montag < ab) continue;
    gelesen += 1;
    const bl = woche.blocks || [];
    // ① doppelte Kästen
    const gruppen = new Map();
    bl.forEach((b, i) => { if (!b || !(b.titles || []).some((t) => txt(t))) return; const k = inhalt(b); gruppen.set(k, [...(gruppen.get(k) || []), i]); });
    const kopien = new Map();   // Index der Kopie → Index der Quelle
    for (const idx of gruppen.values()) for (const i of idx.slice(1)) kopien.set(i, idx[0]);
    // ② rennen
    const ev = ereignisse.filter((e) => e.woche === tag && e.ansEnde === false && Number.isInteger(e.quelle) && e.ts != null).sort((a, b) => a.ts - b.ts);
    const imRennen = new Set();
    for (let i = 1; i < ev.length; i++) {
      if (ev[i].quelle === ev[i - 1].quelle && ev[i].ts - ev[i - 1].ts <= RENNEN_MS) { imRennen.add(ev[i - 1]); imRennen.add(ev[i]); }
    }
    const rennenQuellen = [...imRennen].map((e) => e.quelle);
    const ersteDup = ereignisse.filter((e) => e.woche === tag && e.ts != null).reduce((m, e) => Math.min(m, e.ts), Infinity);
    // ③ Magazine
    const m = { an_kopie: 0, an_kopie_unklar: 0, inhalt_falsch: 0, ohne_kasten: 0, verdacht_dahinter: 0 };
    for (const name of MAGAZINE) {
      for (const [k, v] of Object.entries(magazine[name] || {})) {
        const mm = String(k).match(/^(.+?)\|(\d+)(\|.*)?$/);
        if (!mm || mm[1] !== tag) continue;
        const i = Number(mm[2]);
        if (i >= bl.length) { m.ohne_kasten += 1; continue; }
        const rec = v && typeof v === "object" ? v : {};
        let innen = null;
        for (const f of ["baustelleKey", "kastenKey"]) {
          const r = String(rec[f] || "").match(/^(.+?)\|(\d+)(\|.*)?$/);
          if (r && r[1] === tag) innen = Number(r[2]);
        }
        const sk = String(rec.schichtKey || "").match(/^b(\d+):/);
        if (innen == null && sk && txt(rec.tag) === tag) innen = Number(sk[1]);
        if (innen != null && innen !== i) { m.inhalt_falsch += 1; continue; }
        if (kopien.has(i)) {
          const t = zeit(rec.ts || rec.am || rec.zeit);
          if (t != null && Number.isFinite(ersteDup)) { if (t < ersteDup) { m.an_kopie += 1; continue; } }
          else { m.an_kopie_unklar += 1; continue; }
        }
        if (rennenQuellen.length && i > Math.min(...rennenQuellen)) m.verdacht_dahinter += 1;
      }
    }
    const kv_tabelle_abweichend = tabellen.has(tag) && tabellen.get(tag) !== bl.length ? 1 : 0;
    const zeilen = [...kopien.entries()].map(([i, q]) => ({ kasten: kurzId(bl[i], i), gleich_wie: kurzId(bl[q], q) }));
    const summe = imRennen.size + Object.values(m).reduce((a, b) => a + b, 0) + zeilen.length + kv_tabelle_abweichend;
    if (summe > 0) befunde.push({ woche: tag, kopien: zeilen, rennen: imRennen.size, ...m, kv_tabelle_abweichend });
  }
  befunde.sort((a, b) => a.woche.localeCompare(b.woche));
  const s = (f) => befunde.reduce((a, b) => a + (typeof f === "function" ? f(b) : b[f]), 0);
  const summe = {
    wochen_gelesen: gelesen,
    wochen_mit_befund: befunde.filter((b) => b.rennen > 0 || b.an_kopie > 0 || b.inhalt_falsch > 0 || b.ohne_kasten > 0).length,
    doppelte_kaesten: s((b) => b.kopien.length),
    rennen: s("rennen"),
    magazin_verschoben: s((b) => b.an_kopie + b.inhalt_falsch + b.ohne_kasten),
    magazin_verdacht: s((b) => b.an_kopie_unklar + b.verdacht_dahinter),
    kv_tabelle_abweichend: s("kv_tabelle_abweichend"),
  };
  return { befunde, summe };
}

/** Die Zeilen der Ausgabe — nur Woche, gekürzte Kasten-id, Zähler. */
export function zeilen(ergebnis) {
  const out = [];
  for (const b of ergebnis.befunde) {
    for (const k of b.kopien) out.push(`WOCHE ${b.woche} kasten=${k.kasten} gleich_wie=${k.gleich_wie}`);
    out.push(`WOCHE ${b.woche} rennen=${b.rennen} an_kopie=${b.an_kopie} an_kopie_unklar=${b.an_kopie_unklar} inhalt_falsch=${b.inhalt_falsch} ohne_kasten=${b.ohne_kasten} verdacht_dahinter=${b.verdacht_dahinter} kv_tabelle_abweichend=${b.kv_tabelle_abweichend}`);
  }
  out.push("SUMME " + Object.entries(ergebnis.summe).map(([k, v]) => `${k}=${v}`).join(" "));
  return out;
}

/** Ref und Zugang — VOR jedem Netzaufruf. Rend { ref, token } oder { exit, grund }. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = txt(i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF);
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging sbiwnyrmfroabvnbjslj oder Produktion uvtruhrykxkvjutbzkup, nur lesend) — nichts gelesen." };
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
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  const wi = argv.indexOf("--wochen");
  const wochen = wi >= 0 ? Number(argv[wi + 1]) || 8 : 8;
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend · Wochen:", wochen);
  let daten;
  try { daten = await datenLesen((q) => apiLesen(z.ref, z.token, q), { wochen }); }
  catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  const erg = suche(daten, { wochen });
  if (argv.includes("--json")) console.log(JSON.stringify(erg, null, 2));
  else for (const l of zeilen(erg)) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
