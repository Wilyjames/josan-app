// =============================================================================
// scripts/daten/uez-nach-8h.mjs — « LE UZ C'EST APRÈS 8H CORRIGE » (Inhaber 30.10.2026 20:30Z,
// #43 6532799236). DATEN-LAUF für Deploy, nach dem Inhaber-Auftrag, IMMER zuerst mit Vorschau.
// =============================================================================
//   node scripts/daten/uez-nach-8h.mjs --ref <ref>                                     Vorschau (liest nur)
//   node scripts/daten/uez-nach-8h.mjs --ref <ref> --ab 2026-11-01 --ja --erwartet <N> umwandeln
//   node scripts/daten/uez-nach-8h.mjs --ref <ref> --rollback --sicherung <datei> --ja zurück auf den Stand davor
//   Optionen : --referenz <h> (Standard 8), --sicherung <datei> (Standard ~/.josan-daten/uez-nach-8h-<ref>-<lauf>.json)
//
// WAS ES TUT : in `app_state` Schlüssel `state:lohnsaetze` jede Zuschlag-Regel, deren Name mit
// « Ü »/« ÜZ »/« Überstund » beginnt und die als WOCHENTAG-Regel über alle 7 Tage angelegt ist
// (sie zahlt ihren Satz auf JEDE Stunde, Bank k1-lohn-zuschlag-euro-uez ②), bekommt EINE neue
// Version gleichen Namens ab `--ab` : Typ `ueberstunden`, Schwelle `--referenz` h je Einsatz
// (QCM B1.1 a « par mission », B1.4 a « 8 h pour tous »), gleicher Satz, gleiche Lohnart. Dieselbe Funktion wie der Knopf am Schirm
// (src/modules/lohn/zuschlagSaetze.js#uezNach8hUmwandeln). NICHTS wird gelöscht : die alte Version
// bleibt und rechnet weiter für alles VOR dem Datum. Ein `--ab` in einem geschlossenen Monat
// (`state:monatsabschluss`) wird verweigert.
//
// SICHERHEIT :
//  · VORSCHAU PAR DÉFAUT : zählt und zeigt, schreibt nichts.
//  · --ja VERLANGT --ab UND --erwartet N : findet der Lauf nicht GENAU N Regeln, wird NICHTS
//    geschrieben (die Daten haben sich seit der Vorschau bewegt).
//  · SICHERUNG ZUERST : der alte Wert (Text, sha256) und der neue gehen in eine lokale Datei,
//    BEVOR geschrieben wird. Ohne Sicherung kein Schreiben.
//  · VERGLEICHEND : `update … where value = <alter Text>` — hat sich der Wert in der Zwischenzeit
//    geändert, wird nichts geschrieben (0 Zeilen → Abbruch).
//  · --rollback : schreibt den gesicherten alten Wert zurück, NUR wenn der aktuelle Wert noch
//    genau der vom Lauf geschriebene ist (sha256) ; sonst Abbruch ohne Schreiben.
//  · Kein Schlüssel, kein Wert im Klartext in der Ausgabe : Namen der Regeln, Sätze, Zahlen, sha kurz.
//  · Getestet NUR lokal in PGlite (src/__tests__/k1-lohn-zuschlag/uez-nach-8h-skript-pglite.test.js).
// =============================================================================
/* global process */
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { uezFalschAngelegt, uezNach8hUmwandeln, uezVorschlagAb } from "../../src/modules/lohn/zuschlagSaetze.js";
import { UEZ_REFERENZ_STANDARD } from "../../src/lib/lohn.js";

export const KEY = "state:lohnsaetze";
export const ABSCHLUSS = "state:monatsabschluss";
export const sha256 = (s) => createHash("sha256").update(String(s), "utf8").digest("hex");
const kurz = (s) => sha256(s).slice(0, 12);
const json = (t) => { try { return typeof t === "string" ? JSON.parse(t) : t; } catch { return null; } };

/** Liest den Wert (Text) eines Schlüssels. `db.query(sql, params) → { rows }`. */
async function lesenText(db, key) {
  const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
  return r ? (typeof r.value === "string" ? r.value : JSON.stringify(r.value)) : null;
}
const geschlosseneAus = (wert) => Object.keys(wert && typeof wert === "object" ? wert : {}).filter((m) => wert[m] && wert[m].status === "geschlossen").sort();

/** Der Plan, rein : welche Regeln, und der neue Stand. */
export function planen(sd, { ab, referenz = UEZ_REFERENZ_STANDARD, geschlossen = [] } = {}) {
  const regeln = (sd && sd.zuschlaege && Array.isArray(sd.zuschlaege.regeln)) ? sd.zuschlaege.regeln : [];
  const treffer = regeln.map((r, i) => (uezFalschAngelegt(regeln, i) ? i : -1)).filter((i) => i >= 0);
  const liste = treffer.map((i) => ({ i, name: regeln[i].name, satz: regeln[i].einheit === "eur" ? `${regeln[i].eurProStunde} €/h` : `${regeln[i].proz} %`, aktiv: !!regeln[i].aktiv }));
  if (!ab) return { treffer: liste, neu: null };
  let neu = sd;
  // Von hinten nach vorn ist egal : jede Umwandlung HÄNGT eine Version an, die Indizes davor bleiben.
  for (const i of treffer) neu = uezNach8hUmwandeln(neu, i, { gueltigAb: ab, referenz, geschlossen }).sd;
  return { treffer: liste, neu };
}

/** Der ganze Lauf auf einer injizierten Verbindung (die Bank spielt ihn mit PGlite). */
export async function lauf({ db, ja = false, erwartet = null, ab = null, referenz = UEZ_REFERENZ_STANDARD, rollback = false,
  sicherung = null, heute = new Date().toISOString().slice(0, 10), log = () => {} }) {
  if (rollback) {
    if (!sicherung || !fs.existsSync(sicherung)) throw new Error("--rollback braucht --sicherung <datei> (die Datei des Laufs)");
    const s = JSON.parse(fs.readFileSync(sicherung, "utf8"));
    const jetzt = await lesenText(db, s.key);
    if (jetzt == null || sha256(jetzt) !== s.nachherSha) {
      log(`STOPP : der Wert hat sich seit dem Lauf geändert (jetzt ${jetzt == null ? "—" : kurz(jetzt)}, Lauf ${s.nachherSha.slice(0, 12)}) — nichts zurückgeschrieben.`);
      return { aktion: "stopp_bewegt", geschrieben: 0 };
    }
    if (!ja) { log(`Vorschau Rollback : ${s.key} ${kurz(jetzt)} → ${s.vorherSha.slice(0, 12)} (mit --ja ausführen).`); return { aktion: "vorschau_rollback", geschrieben: 0 }; }
    const r = await db.query("update public.app_state set value = $1, version = version + 1 where key = $2 and value = $3", [s.vorher, s.key, jetzt]);
    const n = Number(r.affectedRows ?? (r.rows ? r.rows.length : 0)) || 0;
    log(n === 1 ? `Rollback : ${s.key} zurück auf ${s.vorherSha.slice(0, 12)}.` : "STOPP : der Wert hat sich während des Rollbacks bewegt.");
    return { aktion: n === 1 ? "zurueck" : "stopp_bewegt", geschrieben: n };
  }
  const vorher = await lesenText(db, KEY);
  if (vorher == null) { log(`${KEY} fehlt — nichts zu tun.`); return { aktion: "fehlt", treffer: [], geschrieben: 0 }; }
  const sd = json(vorher);
  const geschlossen = geschlosseneAus(json(await lesenText(db, ABSCHLUSS)));
  const vorschlag = uezVorschlagAb(heute, geschlossen);
  const { treffer } = planen(sd, {});
  log(`Gefunden : ${treffer.length} ÜZ-Regel(n) als Wochentag Mo–So (zahlen auf jede Stunde).`);
  for (const t of treffer) log(`  · « ${t.name} » ${t.satz}${t.aktiv ? "" : " (aus)"} → Überstunden nach ${referenz} h/Tag ab ${ab || vorschlag}`);
  log(`Geschlossene Monate : ${geschlossen.join(", ") || "keine"} · Vorschlag « gültig ab » : ${vorschlag} · Wert ${kurz(vorher)}`);
  if (!ja) { log(`VORSCHAU — nichts geschrieben. Ausführen : --ab ${vorschlag} --ja --erwartet ${treffer.length}`); return { aktion: "vorschau", treffer, geschrieben: 0, vorschlag }; }
  if (!ab) throw new Error("--ja braucht --ab YYYY-MM-DD (aus der Vorschau)");
  if (erwartet == null || Number(erwartet) !== treffer.length) {
    log(`STOPP : erwartet ${erwartet == null ? "—" : erwartet}, gefunden ${treffer.length} — nichts geschrieben.`);
    return { aktion: "stopp_zahl", treffer, geschrieben: 0 };
  }
  if (!treffer.length) { log("Nichts umzuwandeln."); return { aktion: "nichts", treffer, geschrieben: 0 }; }
  const { neu } = planen(sd, { ab, referenz, geschlossen });   // wirft bei geschlossenem Monat — vor jedem Schreiben
  const neuText = JSON.stringify(neu);
  if (!sicherung) throw new Error("Ohne Sicherungsdatei wird nicht geschrieben");
  fs.mkdirSync(path.dirname(sicherung), { recursive: true });
  fs.writeFileSync(sicherung, JSON.stringify({ key: KEY, ab, referenz, treffer, vorher, vorherSha: sha256(vorher), nachherSha: sha256(neuText), zeit: new Date().toISOString() }, null, 1), { mode: 0o600 });
  const r = await db.query("update public.app_state set value = $1, version = version + 1 where key = $2 and value = $3", [neuText, KEY, vorher]);
  const n = Number(r.affectedRows ?? 0) || 0;
  if (n !== 1) { log("STOPP : der Wert hat sich seit dem Lesen bewegt — nichts geschrieben."); return { aktion: "stopp_bewegt", treffer, geschrieben: 0 }; }
  const relesen = await lesenText(db, KEY);
  log(`Geschrieben : ${treffer.length} neue Version(en) ab ${ab} · ${kurz(vorher)} → ${kurz(relesen)} · Sicherung ${sicherung}`);
  return { aktion: "umgewandelt", treffer, geschrieben: n, sicherung, nachherSha: sha256(relesen) };
}

// ---------- Kommandozeile : Supabase-Verwaltungs-API (SUPABASE_ACCESS_TOKEN), nur durch Deploy ----------
const lit = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
export function verwaltungsDb(ref, token, holen = fetch) {
  return {
    async query(sql, params = []) {
      const text = sql.replace(/\$(\d+)/g, (_, n) => lit(params[Number(n) - 1]));
      const istUpdate = /^\s*update\b/i.test(text);
      const res = await holen(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query: istUpdate ? `${text} returning 1 as ok` : text }) });
      if (!res.ok) throw new Error(`Verwaltungs-API ${res.status}`);
      const rows = await res.json();
      return { rows, affectedRows: istUpdate ? rows.length : undefined };
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const a = process.argv.slice(2);
  const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
  const ref = opt("--ref");
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!ref || !token) { console.error("Aufruf : --ref <ref> (und SUPABASE_ACCESS_TOKEN in der Umgebung). Erst Vorschau, dann --ab … --ja --erwartet N."); process.exit(2); }
  const laufId = new Date().toISOString().replace(/[:.]/g, "-");
  const sicherung = opt("--sicherung") || path.join(os.homedir(), ".josan-daten", `uez-nach-8h-${ref}-${laufId}.json`);
  lauf({ db: verwaltungsDb(ref, token), ja: a.includes("--ja"), erwartet: opt("--erwartet"), ab: opt("--ab"),
    referenz: opt("--referenz") ? Number(String(opt("--referenz")).replace(",", ".")) : UEZ_REFERENZ_STANDARD,
    rollback: a.includes("--rollback"), sicherung, log: (z) => console.log(z) })
    .then((r) => process.exit(String(r.aktion).startsWith("stopp") ? 3 : 0))
    .catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
