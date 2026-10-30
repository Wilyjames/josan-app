#!/usr/bin/env node
// ============================================================
//  QCM D5 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md
//  auf origin/docs/inhaber-entscheide) — « Signatures clients perdues depuis
//  le 27.10 » → a) « Liste chiffrée des LN concernés, re-signature papier,
//  PDF de retour comme preuve en attendant ».
//
//  URSACHE (K4-SIGNATUR, Migration 20261031099500, Hotfix 2) : seit
//  20261029160420 (trg_15) behielt app_state_ma_dokumente von neuen
//  Unterschriften nur die der eigenen Fiche ; die Kundenunterschrift im
//  Kundenmodus auf dem Gerät des Sakra verschwand STILL, dokument_setzen
//  sagte ok. Das Gerät schrieb trotzdem seine Verlaufszeile
//  `ausgangsdokument_unterschrieben` (ablage.js, nach dem Schreiben).
//
//  WAS DIESES SKRIPT TUT : NUR LESEN, NUR ZÄHLEN. Ein LN gilt als betroffen,
//  wenn der Verlauf seit dem Stichtag eine Unterschrift nennt (Zone, ggf.
//  Ereignis-Kennung), die seine Fiche in `state:dokumente` heute NICHT trägt.
//  Ausgabe : Zähler und je LN eine gekürzte Dokument-id, KW, Vorlage, Zahl
//  der verlorenen Zonen und ob ein Rücklauf-PDF als Beleg erzeugt wurde
//  (`ausgangsdokument_zurueck_an_manager`). KEINE Namen, keine Bilder, keine
//  Baustellentitel. Die Neusignatur auf Papier macht das LN-Management ; das
//  Skript schreibt nichts und korrigiert nichts.
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/ln/d5-unterschriften-verloren.mjs --ref <ref> [--ab 2026-10-26T23:00:00Z] [--json]
//      <ref> : nur Staging sbiwnyrmfroabvnbjslj oder Produktion uvtruhrykxkvjutbzkup,
//      beide NUR LESEND ; ersatzweise SUPABASE_PROJECT_REF. Der Lauf auf Prod
//      ist Sache des Deploy (hier wird nichts ausgeführt).
//    node scripts/ln/d5-unterschriften-verloren.mjs --vorschau <datei.json>
//      dieselbe Zählung offline aus einer Datei { dokumente, ereignisse }.
//    Exit 2 : keine oder eine andere Ref (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler — dann gibt es KEIN Urteil.
//    Exit 0 : gelesen ; das Urteil steht in der Zeile SUMME.
//
//  ABSICHERUNG : jede Abfrage ist ein einzelnes SELECT (`nurLesen`) und läuft
//  in `begin transaction read only; … ; rollback;`. Der Jeton wird nie ausgegeben.
// ============================================================
import process from "node:process";
import fs from "node:fs";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBT = [STAGING, PRODUKTION];
/** 27.10.2026 00:00 Europe/Berlin. */
export const STICHTAG = "2026-10-26T23:00:00Z";
export const AKTION_UNTERSCHRIFT = "ausgangsdokument_unterschrieben";
export const AKTION_RUECKLAUF = "ausgangsdokument_zurueck_an_manager";

export const VERBOTEN = /\b(insert|update|delete|truncate|alter|drop|create|grant|revoke|copy|call|do|perform|set_config|nextval|setval|pg_advisory\w*|commit|end|begin|start|rollback|savepoint|release|prepare|listen|notify|lock|vacuum|analyze|refresh|security|set|reset|execute|into)\b/i;
export function nurLesen(q) {
  const s = String(q || "").trim();
  if (!/^select\b/i.test(s)) throw new Error("nur ein einzelnes SELECT erlaubt");
  if (/[;\\$]|--|\/\*/.test(s)) throw new Error("mehrere Anweisungen, Kommentar oder Dollar-Zitat — abgelehnt");
  if (VERBOTEN.test(s)) throw new Error("Schreib- oder Transaktionswort in der Abfrage — abgelehnt");
  return s;
}

const txt = (v) => String(v == null ? "" : v).trim();
const parse = (v) => { if (v == null || typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };
const isoOk = (v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(txt(v));

export function abfragen(ab = STICHTAG) {
  const grenze = isoOk(ab) ? txt(ab) : STICHTAG;
  return {
    dokumente: "select key, value from public.app_state where key = 'state:dokumente'",
    ereignisseTabelle: `select am, aktion, ref_text, payload -> 'details' as details from public.event_log where aktion in ('${AKTION_UNTERSCHRIFT}', '${AKTION_RUECKLAUF}') and am >= '${grenze}'::timestamptz`,
    ereignisseKv: `select key, value from public.app_state where key like 'state:eventlog%' and value like '%${AKTION_UNTERSCHRIFT}%'`,
  };
}

export async function datenLesen(lesen, { ab = STICHTAG } = {}) {
  const q = abfragen(ab);
  for (const sql of Object.values(q)) nurLesen(sql);
  const roh = {};
  for (const [name, sql] of Object.entries(q)) {
    const rows = await lesen(nurLesen(sql));
    if (!Array.isArray(rows)) throw new Error(`Antwort unlesbar (${name})`);
    roh[name] = rows;
  }
  const dokumente = parse((roh.dokumente[0] || {}).value) || [];
  const ereignisse = [];
  for (const z of roh.ereignisseTabelle) ereignisse.push({ am: txt(z.am), aktion: txt(z.aktion), ref: parse(z.ref_text) || txt(z.ref_text), details: parse(z.details) || {} });
  for (const z of roh.ereignisseKv) {
    for (const e of (Array.isArray(parse(z.value)) ? parse(z.value) : [])) {
      if (e && (e.aktion === AKTION_UNTERSCHRIFT || e.aktion === AKTION_RUECKLAUF)) ereignisse.push({ am: txt(e.ts), aktion: e.aktion, ref: e.ref, details: e.details || {} });
    }
  }
  return { dokumente: Array.isArray(dokumente) ? dokumente : [], ereignisse };
}

const refId = (ref) => { const r = typeof ref === "string" && ref.trim().startsWith("{") ? parse(ref) : ref; return r && typeof r === "object" ? txt(r.id) : txt(r); };
const kurz = (id) => `…${txt(id).slice(-6)}`;
/** KW nach ISO 8601 aus einem Datum JJJJ-MM-TT. */
export function kw(iso) {
  const m = txt(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const tag = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - tag);
  const j = d.getUTCFullYear();
  const w = Math.ceil(((d - Date.UTC(j, 0, 1)) / 86400000 + 1) / 7);
  return `${j}-KW${String(w).padStart(2, "0")}`;
}

/** DAS URTEIL — rein. `daten` = { dokumente, ereignisse }. */
export function zaehlen(daten, { ab = STICHTAG } = {}) {
  const grenze = Date.parse(isoOk(ab) ? ab : STICHTAG);
  const dok = new Map((daten.dokumente || []).filter((d) => d && d.id).map((d) => [txt(d.id), d]));
  const ruecklauf = new Set();
  const verloren = new Map();   // id → Set(zonen)
  let gesehen = 0;
  for (const e of daten.ereignisse || []) {
    const t = Date.parse(e.am);
    if (!Number.isFinite(t) || t < grenze) continue;
    const id = refId(e.ref);
    if (!id) continue;
    if (e.aktion === AKTION_RUECKLAUF) { ruecklauf.add(id); continue; }
    if (e.aktion !== AKTION_UNTERSCHRIFT) continue;
    gesehen += 1;
    const d = dok.get(id);
    if (d && !/^LNW-/i.test(txt(d.vorlage))) continue;   // nur Leistungsnachweise
    const zone = txt(e.details && e.details.zone);
    const ereignisId = txt(e.details && e.details.ereignisId);
    const unter = d && Array.isArray(d.unterschriften) ? d.unterschriften : [];
    const traegt = unter.some((u) => u && (ereignisId ? txt(u.ereignisId) === ereignisId || (!txt(u.ereignisId) && txt(u.zone) === zone) : txt(u.zone) === zone));
    if (traegt) continue;
    verloren.set(id, new Set([...(verloren.get(id) || []), zone || "?"]));
  }
  const liste = [...verloren.entries()].map(([id, zonen]) => {
    const d = dok.get(id) || null;
    return {
      dokument: kurz(id), kw: d && d.zeitraum ? kw(d.zeitraum.von) : null, vorlage: d ? txt(d.vorlage) : "unbekannt",
      zonen: zonen.size, fiche: d ? "vorhanden" : "fehlt", ruecklaufPdf: ruecklauf.has(id),
    };
  }).sort((a, b) => String(a.kw).localeCompare(String(b.kw)) || a.dokument.localeCompare(b.dokument));
  const jeKw = {};
  for (const z of liste) jeKw[z.kw || "ohne"] = (jeKw[z.kw || "ohne"] || 0) + 1;
  return {
    summe: {
      unterschriften_im_verlauf: gesehen,
      ln_betroffen: liste.length,
      zonen_verloren: liste.reduce((s, z) => s + z.zonen, 0),
      mit_ruecklauf_pdf: liste.filter((z) => z.ruecklaufPdf).length,
      ohne_ruecklauf_pdf: liste.filter((z) => !z.ruecklaufPdf).length,
    },
    jeKw, liste,
  };
}

export function zeilen(erg) {
  const out = [];
  for (const z of erg.liste) out.push(`LN ${z.dokument} kw=${z.kw || "-"} vorlage=${z.vorlage} zonen=${z.zonen} fiche=${z.fiche} ruecklauf_pdf=${z.ruecklaufPdf ? "ja" : "nein"} → Papier-Neusignatur`);
  for (const [k, v] of Object.entries(erg.jeKw)) out.push(`KW ${k} ln=${v}`);
  out.push("SUMME " + Object.entries(erg.summe).map(([k, v]) => `${k}=${v}`).join(" "));
  return out;
}

/** Ref und Zugang — VOR jedem Netzaufruf. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = txt(i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF);
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging oder Produktion, nur lesend) — nichts gelesen." };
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
  const ai = argv.indexOf("--ab");
  const ab = ai >= 0 ? argv[ai + 1] : STICHTAG;
  const vi = argv.indexOf("--vorschau");
  let daten;
  if (vi >= 0) {
    try { daten = JSON.parse(fs.readFileSync(argv[vi + 1], "utf8")); }
    catch (e) { console.error("Vorschau-Datei unlesbar, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
    console.log("Vorschau aus Datei · nur lesend · ab:", ab);
  } else {
    const z = zugangPruefen(argv, process.env);
    if (z.exit) { console.error(z.grund); process.exit(z.exit); }
    console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend · ab:", ab);
    try { daten = await datenLesen((q) => apiLesen(z.ref, z.token, q), { ab }); }
    catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  }
  const erg = zaehlen(daten, { ab });
  if (argv.includes("--json")) console.log(JSON.stringify(erg, null, 2));
  else for (const l of zeilen(erg)) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
