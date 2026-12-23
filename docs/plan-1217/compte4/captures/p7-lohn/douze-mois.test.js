// RECETTE (compte 4) · 23.12.2026 — épreuve au hasard de la paie : le même monde inventé, calculé dans deux versions ; la sortie se compare au centime.
// Copier dans src/modules/lohn/__tests__/ de chaque arbre, puis : R_CLES=<clés.tsv> R_AUS=<fichier.json> [R_AN=clé,clé] npx vitest run <ce fichier>
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import * as L from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { bueroKategorienJeMa, bueroLohnMonat } from "../buero.js";
const maison = Object.fromEntries(readFileSync(process.env.R_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k)));
const an = Object.fromEntries((process.env.R_AN || "").split(",").filter(Boolean).map((k) => [k, "an"]));
const N = Number(process.env.R_N || 100);
const wuerfel = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const iso = (j, m, d) => `${j}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, C = (x) => Math.round((+x || 0) * 100) / 100;
function jahr(seed) {
  const r = wuerfel(seed * 104729 + 7), von = (l) => l[Math.floor(r() * l.length)], j = 2026, monate = Array.from({ length: 12 }, (_, i) => iso(j, i + 1, 1).slice(0, 7));
  const leute = ["Emil Probemann", "Ada Bleibt", "Bea Muster", "Cem Übung", "Dora Demo", "Fee Muster"].map((name, i) => ({ id: "m" + (i + 1), name, vertrag: von(["vollzeit_168", "vollzeit_168", "teilzeit_80", "geringfuegig_40", "werkstudent"]), eintritt: r() < .3 ? iso(j, 1 + Math.floor(r() * 10), 5) : "2024-01-01" }));
  leute[1].vertragVerlauf = [{ bis: iso(j, 6, von([14, 30])), vertrag: "geringfuegig_40" }]; leute[3].austritt = iso(j, 1 + Math.floor(r() * 11), 12);
  const buero = [{ id: "b1", name: "Bea Büro", einsatzbereich: "buero", vertrag: "vollzeit_168", eintritt: "2024-01-01" }], einsaetze = [], antraege = [], eintraege = []; let n = 0;
  for (let m = 1; m <= 12; m++) { const tage = new Date(j, m, 0).getDate();
    for (const x of leute) { if (x.austritt && iso(j, m, 1) > x.austritt) continue; for (let d = 1; d <= tage; d++) { const t = new Date(j, m - 1, d), wd = (t.getDay() + 6) % 7; if (r() < (wd > 4 ? .9 : .3)) continue;
      const [a, b] = von([["07:00", "15:00"], ["08:00", "16:00"], ["06:00", "16:30"], ["22:00", "06:00"], ["08:00", "18:00"], ["08:00", "12:00"]]), mo = new Date(j, m - 1, d - wd), st = von(["Erfolgreich", "Erfolgreich", "Erfolgreich", "Ausfall", "Storniert"]);
      einsaetze.push({ id: "e" + n++, name: x.name, maId: x.id, funktion: von(["100 SI", "130 SIPO"]), von: a, bis: b, net: netMinutes(a, b, t), date: t, monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: st, wirk: statusWirkung(st), baustelle: "B" }); } }
    for (const x of leute.concat(buero)) if (r() < .35) antraege.push({ id: "a" + n++, typ: von(["urlaub", "krank"]), status: "genehmigt", name: x.name, maId: x.id, von: iso(j, m, 1 + Math.floor(r() * 14)), bis: iso(j, m, 15 + Math.floor(r() * 12)) });
    for (let d = 1; d <= tage; d++) if (new Date(j, m - 1, d).getDay() % 6 && r() < .8) eintraege.push({ id: "be" + n++, maId: "b1", datum: iso(j, m, d), stunden: 8, geprueft: true }); }
  let sd = normSd({ mitarbeiter: [...leute, ...buero], loehne: Object.fromEntries([...leute, ...buero].map((x) => [x.id, { std: von([14, 16, 17.37]) }])), funktionsZusaetze: {} });
  const weg = iso(j, 2 + Math.floor(r() * 9), von([4, 20])); sd = mitarbeiterEntfernen(sd, sd.mitarbeiter.findIndex((x) => x.id === "m3"), weg);
  return { sd, monate, einsaetze, antraege, eintraege, weg };
}
const kern = (res) => res.rows.map((A) => [A.maId, A.name, C(A.netMin), C(A.brutto), C(A.katBetrag), C(A.azkAuszahlung), C(A.ausgleich)]);
it("douze mois", () => {
  const setze = (mehr) => _readFromFuerBank({ ...maison, ...an, ...mehr }); const aus = {}; let zeilen = 0;
  const KEYS = (process.env.R_KEYS || "").split(",").filter(Boolean);
  for (let s = 1; s <= N; s++) { const w = jahr(s); aus[s] = { weg: w.weg, ende: w.sd.mitarbeiter.find((x) => x.id === "m4").austritt, off: {}, off2: {}, on: {} };
    const rechne = (abschluesse) => { const kat = kategorienJeMaBauer({ antraege: w.antraege, sd: w.sd, einsaetze: w.einsaetze }), arg = { einsaetze: w.einsaetze, sd: w.sd, konfig: { nurBestaetigt: false }, kategorienJeMaFuer: kat, azkAuszahlungFuer: azkAuszahlungBauer({ sd: w.sd, einsaetze: w.einsaetze, kategorienJeMaFuer: kat }) };
      const fuer = abschluesse ? lohnAusgleichBauer({ ...arg, abschluesse, bezahltAlt: [] }) : null; return Object.fromEntries(w.monate.map((monat) => [monat, L.berechneLohnMonat(lohnMonatArgumente({ ...arg, monat, ausgleichFuer: fuer }))])); };
    setze({}); const r0 = rechne(null); for (const m of w.monate) { aus[s].off[m] = [kern(r0[m]), (() => { const b = bueroLohnMonat(w.eintraege, w.sd, m, {}, bueroKategorienJeMa({ sd: w.sd, monat: m, eintraege: w.eintraege, antraege: w.antraege, konfig: {} })).b1; return b && [b.stunden, b.betrag]; })(), L.datevZeilen(r0[m], w.sd)]; zeilen += r0[m].rows.length; }
    if (KEYS.length) { // chaque mois est clos avec sa photo (clés éteintes), puis les clés s'allument : que rend le mois d'après ?
      const photo = (offen) => Object.fromEntries(w.monate.map((m) => [m, { monat: m, status: "geschlossen", ...(offen ? { verlauf: [{ aktion: "geoeffnet" }] } : {}), schnappschuss: { erstelltAm: m + "-28T10:00:00Z", lohn: { jeMitarbeiter: r0[m].rows.map((A) => ({ maId: A.maId, name: A.name, brutto: C(A.brutto), ausgleich: 0, azkEinbehalten: Math.max(0, +A.azkAufbauEuro || 0), azkEinbehaltenStunden: Math.max(0, +A.azkAufbauStunden || 0) })) } } }]));
      for (const k of KEYS) { setze({ [k]: "an" }); const zu = rechne(photo(false)), auf = rechne(photo(true)); aus[s].on[k] = Object.fromEntries(w.monate.map((m) => [m, [kern(zu[m]), kern(auf[m])]])); setze({}); } } }
  writeFileSync(process.env.R_AUS, JSON.stringify({ zeilen, aus }));
}, 300000);
