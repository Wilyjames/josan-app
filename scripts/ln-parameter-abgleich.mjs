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
//   node scripts/ln-parameter-abgleich.mjs <export.json> <dokumente.json> [--csv aus.csv]
//   · export.json : eine Kopie der Schlüssel (Form der Sicherung { typ:"backup", keys:{…} } ODER ein flaches
//     Objekt Schlüssel → Wert). Gelesen werden genau :
//       app:stammdaten            (mitarbeiter[] : id, name, vertrag, eintritt, einsatzbereich ; pausenregel ; die LN-Felder)
//       state:lohnsaetze          (loehne{maId:{std, zusaetze{code}, <funktion>}}, funktionsZusaetze, zuschlaege)
//       state:lohnkonditionen     (Konditionen je Person, nur gezeigt : Anzahl Einträge)
//       state:lohnkonfig, state:lohnkosten, state:lohnklaerung (nur gezeigt : vorhanden ja/nein)
//       state:nachweis            (Hand-Vormonat AZK « maId|YYYY-MM » → azkVormonat)
//       lohn_stundensaetze        (optional, Tabellenzeilen : mitarbeiter_ref, art, funktion, satz, gueltig_ab)
//       lohnsatz_kv_eintraege     (optional, Liste ; nur gezählt)
//       state:azkeinstellungen    (optional : startSaldo je Person)
//   · dokumente.json : die Werte der Nachweise, die JÜNGSTE Fassung je Person (vom Rejeu erzeugt, liegt NIE im
//     Repo — Personendaten) : [{ name, monat, vertrag, soll, grundlohn, zusaetze{code:€}, azkNeu, stand, pause }]
//   · Zuordnung über den normierten Namen (Kleinbuchstaben, ohne Akzente, Leerzeichen zusammengefasst ; auch
//     Vor-/Nachname vertauscht) ; nicht gefunden → Spalte « nicht_zugeordnet ».
//   · Danach die Datei mit Personendaten löschen.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { LN_ABGLEICH_FELDER, lnAbgleichAb } from "../src/lib/lnAbgleich.js";

const args = process.argv.slice(2);
const [exportDatei, dokDatei] = args.filter((a) => !a.startsWith("--"));
const opt = (n, std) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : std; };
if (!exportDatei || !dokDatei) {
  console.error("Aufruf : node scripts/ln-parameter-abgleich.mjs <export.json> <dokumente.json> [--csv aus.csv]");
  process.exit(2);
}
const roh = JSON.parse(readFileSync(exportDatei, "utf8"));
const keys = roh && roh.keys ? roh.keys : roh;
const doks = JSON.parse(readFileSync(dokDatei, "utf8"));
const csvDatei = opt("--csv", "ln-parameter-abgleich.csv");

export const normName = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
  .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const tokens = (s) => normName(s).split(" ").filter(Boolean).sort().join(" ");

const sd = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) };
const mitarbeiter = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
const loehne = sd.loehne || {};
const merk = keys["state:nachweis"] || {};
const tabelle = Array.isArray(keys.lohn_stundensaetze) ? keys.lohn_stundensaetze : [];
const azkEin = Array.isArray(keys["state:azkeinstellungen"]) ? keys["state:azkeinstellungen"] : [];
const VERTRAG_DOK = (v) => { const s = String(v || "").toLowerCase(); return s.startsWith("vollzeit") ? "vollzeit" : s.startsWith("werks") ? "werkstudent" : s.startsWith("teilzeit") ? "teilzeit" : s.startsWith("geringf") ? "geringfuegig" : ""; };
const VERTRAG_APP = (v) => String(v || "").split("_")[0];
const sollApp = (v) => { const m = /_(\d+)/.exec(String(v || "")); const eigen = sd.vertragStunden && Number(sd.vertragStunden[v]); return Number.isFinite(eigen) && eigen > 0 ? eigen : m ? +m[1] : ""; };
const CODES = ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"];
const zusatzApp = (l, c) => { if (l && l.zusaetze && l.zusaetze[c] != null && l.zusaetze[c] !== "") return +l.zusaetze[c]; const g = sd.funktionsZusaetze || {}; for (const [k, v] of Object.entries(g)) if (String(k).startsWith(c)) return +v; return ""; };
const lnFelder = Object.fromEntries(LN_ABGLEICH_FELDER.map((f) => [f, lnAbgleichAb(sd, f)]));

const zeilen = []; const benutzt = new Set();
for (const d of doks) {
  const ma = mitarbeiter.find((m) => normName(m.name) === normName(d.name)) || mitarbeiter.find((m) => tokens(m.name) === tokens(d.name));
  const l = ma ? loehne[ma.id] : null;
  if (ma) benutzt.add(ma.id);
  const tab = ma ? tabelle.filter((r) => String(r.mitarbeiter_ref) === String(ma.id)) : [];
  const startSaldo = ma ? azkEin.filter((e) => String(e.ziel || e.maId) === String(ma.id) && e.werte && e.werte.startSaldo != null).map((e) => `${e.ab || e.gueltigAb || ""}:${e.werte.startSaldo}`).join(" ") : "";
  const handVor = ma ? Object.entries(merk).filter(([k, v]) => k.startsWith(ma.id + "|") && v && v.azkVormonat != null).map(([k, v]) => `${k.split("|")[1]}:${v.azkVormonat}`).join(" ") : "";
  const z = { name_dokument: d.name, nicht_zugeordnet: ma ? "" : "ja", ma_id: ma ? ma.id : "", monat_dokument: d.monat || "",
    vertrag_prod: ma ? ma.vertrag || "" : "", vertrag_dok: VERTRAG_DOK(d.vertrag), vertrag_gleich: ma ? String(VERTRAG_APP(ma.vertrag) === VERTRAG_DOK(d.vertrag)) : "",
    soll_prod: ma ? sollApp(ma.vertrag) : "", soll_dok: d.soll ?? "",
    grundlohn_prod: l ? +l.std || "" : "", grundlohn_dok: d.grundlohn ?? "", grundlohn_tabelle: tab.filter((r) => r.art === "grund" || !r.funktion).map((r) => `${r.gueltig_ab || ""}:${r.satz}`).join(" "),
    azk_saldo_dok: d.azkNeu ?? "", azk_startsaldo_prod: startSaldo, azk_vormonat_hand_prod: handVor,
    eintritt_prod: ma ? ma.eintritt || "" : "", stand_arbeitsvertrag_dok: d.stand || "",
    einsatzbereich_prod: ma ? ma.einsatzbereich || "" : "",
    pausenregel_prod: JSON.stringify(sd.pausenregel || "Hausregel"), pausenregel_dok: d.pause || "bis 6 h 0 · bis 9 h 30 · über 9 h 45 · ab 10 h 60",
    ...Object.fromEntries(CODES.flatMap((c) => [[`zusatz_${c}_prod`, l ? zusatzApp(l, c) : ""], [`zusatz_${c}_dok`, d.zusaetze && d.zusaetze[c] != null ? d.zusaetze[c] : ""]])),
    ...Object.fromEntries(Object.entries(lnFelder).map(([f, v]) => [`ln_${f}`, v])) };
  z.abweichungen = [z.vertrag_gleich === "false" && "vertrag", z.soll_prod !== "" && z.soll_dok !== "" && +z.soll_prod !== +z.soll_dok && "soll",
    z.grundlohn_prod !== "" && z.grundlohn_dok !== "" && +z.grundlohn_prod !== +z.grundlohn_dok && "grundlohn",
    ...CODES.filter((c) => z[`zusatz_${c}_prod`] !== "" && z[`zusatz_${c}_dok`] !== "" && +z[`zusatz_${c}_prod`] !== +z[`zusatz_${c}_dok`]).map((c) => "zusatz_" + c)].filter(Boolean).join(" ");
  zeilen.push(z);
}
for (const ma of mitarbeiter) if (ma && !benutzt.has(ma.id)) zeilen.push({ name_dokument: "", nicht_zugeordnet: "nur prod", ma_id: ma.id, vertrag_prod: ma.vertrag || "", grundlohn_prod: (loehne[ma.id] && loehne[ma.id].std) || "" });
const K = [...new Set(zeilen.flatMap((z) => Object.keys(z)))];
const zelle = (v) => (typeof v === "number" ? String(v).replace(".", ",") : `"${String(v == null ? "" : v).replace(/"/g, '""')}"`);
writeFileSync(csvDatei, "﻿" + [K.join(";"), ...zeilen.map((z) => K.map((k) => zelle(z[k])).join(";"))].join("\n") + "\n");
const zu = zeilen.filter((z) => z.name_dokument && !z.nicht_zugeordnet);
console.log(`Dokumente : ${doks.length} Personen · zugeordnet ${zu.length} · nicht zugeordnet ${zeilen.filter((z) => z.nicht_zugeordnet === "ja").length} · nur in prod ${zeilen.filter((z) => z.nicht_zugeordnet === "nur prod").length}`);
console.log(`Mit Abweichung : ${zu.filter((z) => z.abweichungen).length} (${["vertrag", "soll", "grundlohn", "zusatz"].map((k) => `${k} ${zu.filter((z) => z.abweichungen.includes(k)).length}`).join(", ")})`);
console.log(`Schlüssel vorhanden : ${["app:stammdaten", "state:lohnsaetze", "state:lohnkonditionen", "state:lohnkonfig", "state:nachweis", "state:lohnkosten", "state:lohnklaerung", "lohn_stundensaetze", "lohnsatz_kv_eintraege", "state:azkeinstellungen"].map((k) => `${k}=${keys[k] != null ? "ja" : "nein"}`).join(" ")}`);
console.log(`CSV : ${csvDatei}`);
