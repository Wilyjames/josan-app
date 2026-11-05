#!/usr/bin/env node
// ============================================================
//  05.11.2026 · LN-KONFORMITÄT — PHASE D : DIE PARAMETER DER APP GEGEN DIE LOHNNACHWEISE, JE PERSON.
//
//  NUR LESEN. Schreibt nichts in die App, keine Datenbank, kein Netz : eine CSV-Datei und eine Zusammenfassung.
//  Die Paie der App speichert keine Ergebnisse, nur PARAMETER ; dieses Skript stellt sie den Werten der
//  Lohnnachweise gegenüber (« prod » vs « dokumente »), damit der Lohn-Manager sie danach über die Türen der App
//  (Stundenlöhne, Stammdaten, AZK-Einstellungen) ausrichtet — nie per SQL.
//
//  MODE D'EMPLOI
//   node scripts/ln-parameter-abgleich.mjs <export.json> <dokumente.json> [--csv aus.csv] [--pnr-liste pnr.txt]
//   · --pnr-liste : die Liste « Name;PNr » zum Einfügen in Lohn › Stundenlöhne › « DATEV-PNr. übernehmen »
//     (Entscheid 05.11.2026). Name = wie in den prod-Stammdaten, PNr = aus DATEV ; NUR Zuordnungen « exact » /
//     « token » mit gültiger PNr. « mehrdeutig » und « none » stehen als Kommentarzeilen (« # mehrdeutig: … »,
//     « # nicht gefunden: … ») darunter — die App überliest Zeilen mit « # ». Personendaten : nach Gebrauch löschen.
//   · export.json : eine Kopie der Schlüssel (Form der Sicherung { typ:"backup", keys:{…} }, ein flaches Objekt
//     Schlüssel → Wert, oder app_state-Zeilen [{ key, value }]). Werte, die als JSON-TEXT gespeichert sind
//     (app_state : « {"mitarbeiter":[…]} »), werden gelesen (JSON.parse ; misslingt es : unverändert).
//     Gelesen werden genau :
//       app:stammdaten            (mitarbeiter[] : id, name, vertrag, eintritt, einsatzbereich, datevPersonalnr ;
//                                  pausenregel ; die LN-Felder)
//       state:lohnsaetze          (loehne{maId:{std, zusaetze{code}, <funktion>}}, funktionsZusaetze, zuschlaege)
//       state:lohnkonditionen     (Konditionen je Person, nur gezeigt : Anzahl Einträge)
//       state:lohnkonfig, state:lohnkosten, state:lohnklaerung (nur gezeigt : vorhanden ja/nein)
//       state:nachweis            (Hand-Vormonat AZK « maId|YYYY-MM » → azkVormonat)
//       lohn_stundensaetze        (optional, Tabellenzeilen : mitarbeiter_ref, art, funktion, satz, gueltig_ab)
//       lohnsatz_kv_eintraege     (optional, Liste ; nur gezählt)
//       state:azkeinstellungen    (optional : startSaldo je Person)
//   · dokumente.json (scripts/ln-dokumente/lauf.sh ; liegt NIE im Repo — Personendaten) : Einträge mit `quelle_art`
//     (nachweis | datev-abrechnung | datev-lohnjournal | datev-mindestlohn), je Person zusammengeführt
//     (scripts/ln-dokumente/personen.mjs, zusammenfuehren) : je Feld der JÜNGSTE verlässliche Wert, mit Quelle.
//   · Zuordnung (Spalten match, match_score) : « pnr » (DATEV-PNr. = Fiche.datevPersonalnr), « exact » (gleiche
//     normierte Wortmenge : ohne Akzente/Bindestriche, Groß/klein und Reihenfolge egal), « token » (≥ 2 gemeinsame
//     Wörter oder alle des kürzeren Namens), « mehrdeutig » (zwei gleich gute Kandidaten, oder zwei Dokument-
//     Personen auf derselben Fiche — NIE zusammengeführt), « none ».
//   · Vertrag : beide Seiten → Klasse (geringfuegig|teilzeit|vollzeit|werkstudent) + Stunden. « vertrag » weicht
//     nur ab, wenn die KLASSE abweicht ; die Stunden stehen getrennt (stunden_prod / stunden_dok, Abweichung « stunden »).
//   · Danach die Datei mit Personendaten löschen.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { LN_ABGLEICH_FELDER, lnAbgleichAb } from "../src/lib/lnAbgleich.js";
import { normName, nameTokens, nameVergleich, zuordnen, vertragKlasse, zusammenfuehren } from "./ln-dokumente/personen.mjs";

export { normName };
export const tokens = (s) => nameTokens(s).sort().join(" ");

/** Ein Text, der wie JSON aussieht ({…}, […], "…"), wird gelesen ; sonst (oder bei Fehler) unverändert. */
export function jsonWert(v) {
  if (typeof v !== "string") return v;
  const t = v.trim();
  if (!/^[[{"]/.test(t)) return v;
  try { return JSON.parse(t); } catch { return v; }
}

/** Export → { Schlüssel: Wert } : Sicherung { typ:"backup", keys }, flaches Objekt oder [{ key, value }] ; jeder Wert durch jsonWert. */
export function exportKeys(roh) {
  let k = roh && typeof roh === "object" && !Array.isArray(roh) && roh.keys && typeof roh.keys === "object" ? roh.keys : roh;
  if (Array.isArray(k)) k = Object.fromEntries(k.filter((z) => z && z.key != null).map((z) => [z.key, z.value]));
  return Object.fromEntries(Object.entries(k && typeof k === "object" ? k : {}).map(([s, v]) => [s, jsonWert(v)]));
}

const CODES = ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"];
const leer = (v) => v == null || v === "";

/** Die Zeilen des Abgleichs — rein : Schlüssel (exportKeys) + Dokument-Einträge → { zeilen, personen }. */
export function abgleichZeilen(keys, doks) {
  const sd = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) };
  const mitarbeiter = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const loehne = sd.loehne || {};
  const merk = keys["state:nachweis"] || {};
  const tabelle = Array.isArray(keys.lohn_stundensaetze) ? keys.lohn_stundensaetze : [];
  const azkEin = Array.isArray(keys["state:azkeinstellungen"]) ? keys["state:azkeinstellungen"] : [];
  const sollApp = (v) => { const eigen = sd.vertragStunden && Number(sd.vertragStunden[v]); return Number.isFinite(eigen) && eigen > 0 ? eigen : vertragKlasse(v).stunden ?? ""; };
  const zusatzApp = (l, c) => { if (l && l.zusaetze && !leer(l.zusaetze[c])) return +l.zusaetze[c]; const g = sd.funktionsZusaetze || {}; for (const [k, v] of Object.entries(g)) if (String(k).startsWith(c)) return +v; return ""; };
  const lnFelder = Object.fromEntries(LN_ABGLEICH_FELDER.map((f) => [f, lnAbgleichAb(sd, f)]));

  const personen = zusammenfuehren(doks);
  const zu = personen.map((p) => zuordnen(p, mitarbeiter));
  // zwei Dokument-Personen auf derselben Fiche : keine wird zugeordnet
  const proMa = new Map(); for (const z of zu) if (z.ma) proMa.set(z.ma.id, (proMa.get(z.ma.id) || 0) + 1);
  zu.forEach((z, i) => { if (z.ma && proMa.get(z.ma.id) > 1) zu[i] = { ma: null, match: "mehrdeutig", score: z.score, kandidaten: proMa.get(z.ma.id) }; });

  const zeilen = []; const benutzt = new Set();
  personen.forEach((d, i) => {
    const { ma, match, score } = zu[i];
    const l = ma ? loehne[ma.id] : null;
    if (ma) benutzt.add(ma.id);
    const tab = ma ? tabelle.filter((r) => String(r.mitarbeiter_ref) === String(ma.id)) : [];
    const startSaldo = ma ? azkEin.filter((e) => String(e.ziel || e.maId) === String(ma.id) && e.werte && e.werte.startSaldo != null).map((e) => `${e.ab || e.gueltigAb || ""}:${e.werte.startSaldo}`).join(" ") : "";
    const handVor = ma ? Object.entries(merk).filter(([k, v]) => k.startsWith(ma.id + "|") && v && v.azkVormonat != null).map(([k, v]) => `${k.split("|")[1]}:${v.azkVormonat}`).join(" ") : "";
    const vp = ma ? vertragKlasse(ma.vertrag) : null;
    const vd = vertragKlasse(d.vertrag);
    const klasseDok = vd.klasse || (d.beschaeftigung === "geringfuegig" ? "geringfuegig" : "");
    const stundenDok = !leer(d.soll) ? d.soll : vd.stunden != null ? vd.stunden : vd.stundenAlle.join("/");
    const stundenProd = ma ? sollApp(ma.vertrag) : "";
    const stundenGleich = leer(stundenProd) || leer(stundenDok) ? "" :
      String(typeof stundenDok === "number" ? +stundenProd === stundenDok : String(stundenDok).split("/").map(Number).includes(+stundenProd));
    const z = { name_dokument: d.name, match, match_score: score, nicht_zugeordnet: ma ? "" : "ja", ma_id: ma ? ma.id : "",
      pnr_dok: d.pnr || "", pnr_prod: ma ? ma.datevPersonalnr || "" : "", quellen: d.quellen.join(" "), monat_dokument: d.monat || "",
      vertrag_prod: ma ? ma.vertrag || "" : "", vertrag_dok: d.vertrag || "", vertrag_klasse_prod: vp ? vp.klasse : "", vertrag_klasse_dok: klasseDok,
      vertrag_quelle: d.vertrag ? d.vertrag_quelle : d.beschaeftigung ? d.beschaeftigung_quelle : "",
      vertrag_gleich: ma && vp.klasse && klasseDok ? String(vp.klasse === klasseDok) : "",
      stunden_prod: stundenProd, stunden_dok: stundenDok, stunden_gleich: stundenGleich, wochenstunden_dok: d.wochenstunden ?? "",
      soll_prod: stundenProd, soll_dok: d.soll ?? "",
      grundlohn_prod: l ? +l.std || "" : "", grundlohn_dok: d.grundlohn ?? "", grundlohn_quelle: d.grundlohn_quelle || "",
      grundlohn_tabelle: tab.filter((r) => r.art === "grund" || !r.funktion).map((r) => `${r.gueltig_ab || ""}:${r.satz}`).join(" "),
      brutto_dok: d.brutto ?? "", brutto_quelle: d.brutto_quelle || "", bezahlte_stunden_dok: d.bezahlte_stunden ?? "",
      azk_saldo_dok: d.azkNeu ?? "", azk_saldo_quelle: d.azkNeu_quelle || "", azk_startsaldo_prod: startSaldo, azk_vormonat_hand_prod: handVor,
      eintritt_prod: ma ? ma.eintritt || "" : "", stand_arbeitsvertrag_dok: d.stand || "",
      einsatzbereich_prod: ma ? ma.einsatzbereich || "" : "",
      pausenregel_prod: JSON.stringify(sd.pausenregel || "Hausregel"), pausenregel_dok: d.pause || "bis 6 h 0 · bis 9 h 30 · über 9 h 45 · ab 10 h 60",
      // 05.11.2026 : la règle maison [{h:5,30},{h:9,45},{h:10,60}] (lohn.js PAUSE_DEF) est remplacée par l'app, pour les
      // Schichten ≥ pause6hAb / pausenregelAb (défaut 01.09.2026), par celle des documents (0 ≤ 6 h · 30 ≤ 9 h · 45 > 9 h · 60 ≥ 10 h).
      // Une règle prod NON maison n'est pas remplacée → écart réel.
      pausenregel_wirksam_ab_ln: (() => { const p = sd.pausenregel; const haus = !p || JSON.stringify((Array.isArray(p) ? p : []).map((r) => [+r.h, +r.min]).sort((a, b) => a[0] - b[0])) === "[[5,30],[9,45],[10,60]]";
        const aus = [sd.pause6hAb, sd.pausenregelAb, sd.lnAbgleichAb].includes("aus"); return haus && !aus ? "dokumente" : aus ? "hausregel (LN aus)" : "eigene prod-regel"; })(),
      ...Object.fromEntries(CODES.flatMap((c) => [[`zusatz_${c}_prod`, l ? zusatzApp(l, c) : ""], [`zusatz_${c}_dok`, d.zusaetze && d.zusaetze[c] != null ? d.zusaetze[c] : ""]])),
      ...Object.fromEntries(Object.entries(lnFelder).map(([f, v]) => [`ln_${f}`, v])) };
    z.abweichungen = [z.vertrag_gleich === "false" && "vertrag", z.stunden_gleich === "false" && "stunden",
      !leer(z.grundlohn_prod) && !leer(z.grundlohn_dok) && +z.grundlohn_prod !== +z.grundlohn_dok && "grundlohn",
      z.pausenregel_wirksam_ab_ln !== "dokumente" && "pausenregel",
      ...CODES.filter((c) => !leer(z[`zusatz_${c}_prod`]) && !leer(z[`zusatz_${c}_dok`]) && +z[`zusatz_${c}_prod`] !== +z[`zusatz_${c}_dok`]).map((c) => "zusatz_" + c)].filter(Boolean).join(" ");
    zeilen.push(z);
  });
  for (const ma of mitarbeiter) if (ma && !benutzt.has(ma.id)) zeilen.push({ name_dokument: "", match: "", nicht_zugeordnet: "nur prod", ma_id: ma.id, pnr_prod: ma.datevPersonalnr || "", vertrag_prod: ma.vertrag || "", grundlohn_prod: (loehne[ma.id] && loehne[ma.id].std) || "" });
  return { zeilen, personen: personen.length };
}

/** Die Einfügeliste für « DATEV-PNr. übernehmen » — rein : Schlüssel + Zeilen (abgleichZeilen) → Text.
 *  Nur « exact » / « token » mit gültiger DATEV-PNr. ; Name aus der prod-Fiche. Eine PNr, die zwei Zeilen tragen,
 *  geht nicht in die Liste (Kommentar « # doppelt: »). mehrdeutig / none → Kommentarzeilen mit « # ». */
export function pnrListe(keys, zeilen) {
  const mitarbeiter = ((keys["app:stammdaten"] || {}).mitarbeiter || []).filter((m) => m && m.name);
  const gueltig = (v) => /^\d{1,5}$/.test(String(v ?? "").trim()) && +v > 0;
  const kandidatenVon = (name) => mitarbeiter.map((m) => ({ m, v: nameVergleich(name, m.name) })).filter((x) => x.v.art)
    .sort((a, b) => b.v.score - a.v.score).slice(0, 5).map((x) => x.m.name);
  const dok = (zeilen || []).filter((z) => z.name_dokument);
  const ok = dok.filter((z) => ["exact", "token"].includes(z.match) && z.ma_id && gueltig(z.pnr_dok));
  const zaehl = new Map(); for (const z of ok) zaehl.set(+z.pnr_dok, (zaehl.get(+z.pnr_dok) || 0) + 1);
  const out = ["Name;PNr"]; const kommentar = [];
  for (const z of ok) {
    const ma = mitarbeiter.find((m) => String(m.id) === String(z.ma_id));
    if (!ma) continue;
    if (zaehl.get(+z.pnr_dok) > 1) { kommentar.push(`# doppelt: ${z.name_dokument};${z.pnr_dok} (PNr in mehreren Zeilen)`); continue; }
    out.push(`${ma.name};${String(z.pnr_dok).trim()}`);
  }
  for (const z of dok.filter((x) => x.match === "mehrdeutig"))
    kommentar.push(`# mehrdeutig: ${z.name_dokument};${z.pnr_dok || ""} (${kandidatenVon(z.name_dokument).join(" | ") || "zwei Dokument-Personen auf einer Fiche"})`);
  for (const z of dok.filter((x) => x.match === "none" || (!x.match && x.nicht_zugeordnet)))
    kommentar.push(`# nicht gefunden: ${z.name_dokument};${z.pnr_dok || ""}`);
  return [...out, ...kommentar].join("\n") + "\n";
}

function main() {
  const args = process.argv.slice(2);
  const [exportDatei, dokDatei] = args.filter((a) => !a.startsWith("--"));
  const opt = (n, std) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : std; };
  if (!exportDatei || !dokDatei) {
    console.error("Aufruf : node scripts/ln-parameter-abgleich.mjs <export.json> <dokumente.json> [--csv aus.csv] [--pnr-liste pnr.txt]");
    process.exit(2);
  }
  const keys = exportKeys(JSON.parse(readFileSync(exportDatei, "utf8")));
  const doks = JSON.parse(readFileSync(dokDatei, "utf8"));
  const csvDatei = opt("--csv", "ln-parameter-abgleich.csv");
  const { zeilen, personen } = abgleichZeilen(keys, doks);
  const K = [...new Set(zeilen.flatMap((z) => Object.keys(z)))];
  const zelle = (v) => (typeof v === "number" ? String(v).replace(".", ",") : `"${String(v == null ? "" : v).replace(/"/g, '""')}"`);
  writeFileSync(csvDatei, "﻿" + [K.join(";"), ...zeilen.map((z) => K.map((k) => zelle(z[k])).join(";"))].join("\n") + "\n");
  const zu = zeilen.filter((z) => z.name_dokument && !z.nicht_zugeordnet);
  const m = {}; for (const z of zeilen.filter((x) => x.name_dokument)) m[z.match] = (m[z.match] || 0) + 1;
  console.log(`Dokumente : ${doks.length} Einträge → ${personen} Personen · zugeordnet ${zu.length} (${Object.entries(m).map(([k, v]) => `${k} ${v}`).join(", ")}) · nur in prod ${zeilen.filter((z) => z.nicht_zugeordnet === "nur prod").length}`);
  console.log(`Mit Abweichung : ${zu.filter((z) => z.abweichungen).length} (${["vertrag", "stunden", "grundlohn", "zusatz"].map((k) => `${k} ${zu.filter((z) => z.abweichungen.split(" ").some((a) => a.startsWith(k))).length}`).join(", ")})`);
  console.log(`Schlüssel vorhanden : ${["app:stammdaten", "state:lohnsaetze", "state:lohnkonditionen", "state:lohnkonfig", "state:nachweis", "state:lohnkosten", "state:lohnklaerung", "lohn_stundensaetze", "lohnsatz_kv_eintraege", "state:azkeinstellungen"].map((k) => `${k}=${keys[k] != null ? "ja" : "nein"}`).join(" ")}`);
  console.log(`CSV : ${csvDatei}`);
  const pnrDatei = opt("--pnr-liste", "");
  if (pnrDatei) {
    const t = pnrListe(keys, zeilen);
    writeFileSync(pnrDatei, t);
    const n = (p) => t.split("\n").filter((l) => p(l)).length;
    console.log(`PNr-Liste : ${pnrDatei} · ${n((l) => l && !l.startsWith("#")) - 1} Zeilen zum Einfügen · ${n((l) => l.startsWith("# mehrdeutig"))} mehrdeutig · ${n((l) => l.startsWith("# nicht gefunden"))} nicht gefunden · ${n((l) => l.startsWith("# doppelt"))} doppelt`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
