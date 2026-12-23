// RECETTE (compte 4) · 23.12.2026 — épreuve au hasard de la paie : le même monde inventé, calculé dans deux versions ; la sortie se compare au centime.
// Copier dans src/modules/lohn/__tests__/ de chaque arbre, puis : R_CLES=<clés.tsv> R_AUS=<fichier.json> [R_AN=clé,clé] npx vitest run <ce fichier>
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import * as L from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { bueroKategorienJeMa, bueroLohnMonat } from "../buero.js";
const maison = Object.fromEntries(readFileSync(process.env.R_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k)));
const an = Object.fromEntries((process.env.R_AN || "").split(",").filter(Boolean).map((k) => [k, "an"]));
const N = Number(process.env.R_N || 100);
const wuerfel = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const iso = (j, m, d) => `${j}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, C = (x) => Math.round((+x || 0) * 100) / 100;
function welt(seed) {
  const r = wuerfel(seed * 7919 + 13), von = (l) => l[Math.floor(r() * l.length)], [j, m] = von([[2026, 9], [2026, 10], [2026, 11], [2026, 12], [2027, 1]]), monat = iso(j, m, 1).slice(0, 7), tage = new Date(j, m, 0).getDate();
  const namen = ["Emil Probemann", "Ada Bleibt", "Bea Muster", "Cem Übung", r() < .25 ? "Emil Probemann" : "Dora Demo"];
  const leute = namen.map((name, i) => ({ id: "m" + (i + 1), name, vertrag: von(["vollzeit_168", "vollzeit_168", "teilzeit_80", "geringfuegig_40", "werkstudent", ""]), eintritt: r() < .2 ? iso(j, m, 5) : r() < .2 ? iso(j, m === 1 ? 1 : m - 1, 20) : "2024-01-01", ...(r() < .15 ? { austritt: iso(j, m, 20) } : {}) }));
  const buero = [{ id: "b1", name: "Bea Büro", einsatzbereich: "buero", vertrag: von(["vollzeit_168", "teilzeit_80", ""]), eintritt: "2024-01-01" }];
  let sd = normSd({ mitarbeiter: [...leute, ...buero], loehne: Object.fromEntries([...leute, ...buero].map((x) => [x.id, { std: von([14, 15.5, 16, 17.37, 21]) }])), funktionsZusaetze: {} });
  const einsaetze = []; let n = 0;
  for (const x of leute) for (let d = 1; d <= tage; d++) { const we = new Date(j, m - 1, d).getDay() % 6 === 0; if (r() < (we ? .85 : .3)) continue;
    for (let k = 0; k < (r() < .15 ? 2 : 1); k++) { const [a, b] = k ? von([["17:00", "21:00"], ["18:00", "22:30"]]) : von([["07:00", "15:00"], ["08:00", "16:00"], ["06:00", "16:30"], ["22:00", "06:00"], ["20:00", "05:00"], ["08:00", "12:00"]]);
      const t = new Date(j, m - 1, d), wd = (t.getDay() + 6) % 7, mo = new Date(j, m - 1, d - wd), st = von(["Erfolgreich", "Erfolgreich", "Erfolgreich", "Erfolgreich", "Ausfall", "Ausgefallen", "Storniert", "Offen"]);
      einsaetze.push({ id: "e" + n++, name: x.name, maId: x.id, funktion: von(["100 SI", "130 SIPO", "150 SA"]), von: a, bis: b, net: netMinutes(a, b, t), date: t, monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: st, wirk: statusWirkung(st), baustelle: von(["B", "C"]) }); } }
  const antraege = leute.concat(buero).flatMap((x, i) => (r() < .5 ? [{ id: "a" + i, typ: von(["urlaub", "krank"]), status: von(["genehmigt", "genehmigt", "genehmigt", "offen", "abgelehnt"]), name: x.name, maId: x.id, von: iso(j, m, 1 + Math.floor(r() * 15)), bis: iso(j, m, 16 + Math.floor(r() * 10)) }] : []));
  if (r() < .3) { const i = sd.mitarbeiter.findIndex((x) => x.id === "m3"); const weg = iso(j, m, 1 + Math.floor(r() * (tage - 1)));
    // R_FICHE=1 : la même personne garde sa fiche, avec la date de sortie (la référence de lohn:austritt_abwesenheit_1223)
    sd = process.env.R_FICHE ? { ...sd, mitarbeiter: sd.mitarbeiter.map((x) => (x.id === "m3" ? { ...x, austritt: weg } : x)) } : mitarbeiterEntfernen(sd, i, weg); }
  const eintraege = Array.from({ length: tage }, (_, i) => i + 1).filter((d) => new Date(j, m - 1, d).getDay() % 6 && r() < .8).map((d) => ({ id: "be" + d, maId: "b1", datum: iso(j, m, d), stunden: von([6, 7.5, 8]), geprueft: r() < .9 }));
  const statusMap = r() < .5 ? null : new Map(einsaetze.map((e) => [e.id, { st: von(["bestaetigt", "bestaetigt", "bestaetigt", "offen", "abgelehnt", "geaendert"]) }]));
  const ist = {}; return { sd, einsaetze, antraege, eintraege, monat, statusMap, ist, konfig: { nurBestaetigt: !!statusMap } };
}
it("hasard", () => {
  _readFromFuerBank({ ...maison, ...an }); const aus = {}; let summe = 0, zeilen = 0;
  for (let s = 1; s <= N; s++) { const w = welt(s), kat = kategorienJeMaBauer({ antraege: w.antraege, sd: w.sd, einsaetze: w.einsaetze });
    const res = L.berechneLohnMonat({ ...lohnMonatArgumente({ einsaetze: w.einsaetze, sd: w.sd, konfig: w.konfig, monat: w.monat, kategorienJeMaFuer: kat, azkAuszahlungFuer: azkAuszahlungBauer({ sd: w.sd, einsaetze: w.einsaetze, kategorienJeMaFuer: kat }) }), statusMap: w.statusMap });
    const rows = res.rows.map((A) => [A.maId, A.name, A.count, C(A.netMin), C(A.grund), C(A.zuschlagSum), C(A.brutto), C(A.katStunden), C(A.katBetrag), C(A.vma), C(A.mindest), C(A.azkAuszahlung), C(A.azkAbbauEuro)]);
    const datev = L.datevZeilen(res, w.sd).map((z) => [z.personalnr, z.name, z.lohnart, z.stunden, z.betrag]); const b = bueroLohnMonat(w.eintraege, w.sd, w.monat, {}, bueroKategorienJeMa({ sd: w.sd, monat: w.monat, eintraege: w.eintraege, antraege: w.antraege, konfig: {} })).b1;
    let csv; try { csv = L.csvDatev(res, w.sd, null); } catch (e) { csv = "FEHLER " + e.message; }
    aus[s] = { monat: w.monat, rows, datev, csv, buero: b && [b.stunden, b.betrag] }; zeilen += rows.length; summe += rows.reduce((x, y) => x + y[6], 0); }
  writeFileSync(process.env.R_AUS, JSON.stringify({ zeilen, summe: C(summe), aus }));
}, 120000);
