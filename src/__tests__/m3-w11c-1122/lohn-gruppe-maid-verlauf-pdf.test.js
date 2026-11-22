// ============================================================
//  22.11.2026 · M3.w11c — le PDF (Vorlage) du Verlauf lisait `maByName(sd, name)` et `nachweisReihe` le `sd` et les
//  Einsätze par nom ; la carte des verrous documentaires (`lohnSperren`) l'id par nom pour une ligne sans maId.
//  Sous AN : la fiche choisie (`verlaufSicht`), la ligne (`lohnZeileFreigabeId`). AUS : aujourd'hui, à l'octet.
//  (Reprise du monde de w11b :)
//  22.11.2026 · M3.w11b, LOT PAIE — lohn:gruppe_maid_1122, le Mitarbeiter-Verlauf suit la FICHE choisie.
//  w11 : le sélecteur du Verlauf propose une entrée par fiche, mais maVerlauf, maMonatDetail, les catégories
//  (maByName), la ligne du Lohn-Monat (lohnMonatZeileRechner) et les Abzüge lisaient le NOM : le second homonyme
//  voyait les heures, absences et retenues du premier (ou des deux). Sous AN : SA fiche ; une cellule / retenue
//  sans maId au nom partagé n'est à personne (jamais devinée). AUS : aujourd'hui, à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

import { normSd, maByName } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../modules/lohn/lohnMonatQuelle.js";
import { nachweisReihe } from "../../modules/lohn/nachweis.js";
import { lohnFreigabeId } from "../../modules/lohn/logic.js";
import { lohnZeileFreigabeId } from "../../modules/lohn/lohnGruppeMaId.js";
import * as Z from "../../modules/lohn/lohnGruppeZeile.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };   // taux inventés
const MONAT = "2026-11";
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const ZEILEN = [
  { name: H1.name, maId: H1.id, tage: [0, 2] },
  { name: H2.name, maId: H2.id, tage: [1] },
  { name: H1.name, maId: "", tage: [3] },          // sans maId, nom partagé : à personne sous AN
  { name: SOLO.name, maId: SOLO.id, tage: [0] },
];
function welt() {
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "Erfolgreich" })), pers: [] };
  b.pers = ZEILEN.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId || "" } : { ...leer })) }));
  const sd = normSd({ mitarbeiter: [H1, H2, SOLO], loehne: LOEHNE });
  const einsaetze = lohnEinsaetzeAus({ weeks: [{ tag: "ERF-1", monday: "2026-11-02T00:00:00.000Z", blocks: [b] }], stammdaten: sd }).map((e) => ({ ...e }));
  return { sd, einsaetze };
}
const konfig = lohnMonatKonfig({ nurBestaetigt: false }, null);
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const wahlVon = (sd, id) => Z.lohnVerlaufOptionen(sd, sd.mitarbeiter).find((o) => o.maId === id || (!o.maId && o.name === sd.mitarbeiter.find((m) => m.id === id).name));
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

function verlaufVon(an, id) {
  setze(an);
  const { sd, einsaetze } = welt();
  const wahl = wahlVon(sd, id);
  const S = Z.lohnVerlaufSicht({ sd, einsaetze, wahl });
  const name = wahl.name;
  const v = maVerlauf({ einsaetze: S.einsaetze, sd: S.sd, konfig, ist: {}, name, periode: "monat" });
  const det = maMonatDetail({ einsaetze: S.einsaetze, sd: S.sd, konfig, ist: {}, name, monat: MONAT });
  const zeile = lohnMonatZeileRechner({ ma: S.ma, einsaetze, sd, konfig })(MONAT);
  return { sd, einsaetze, S, v, det, zeile };
}

const MONATE = [MONAT];
function reihe(an, id, mitSicht) {
  setze(an);
  const { sd, einsaetze } = welt();
  const wahl = wahlVon(sd, id);
  const S = mitSicht ? Z.lohnVerlaufSicht({ sd, einsaetze, wahl }) : { sd, einsaetze, ma: maByName(sd, wahl.name) };
  return nachweisReihe({ name: wahl.name, sd: S.sd, einsaetze: S.einsaetze, maId: S.ma.id, monate: MONATE, ist: {} });
}

describe("PDF (Vorlage) : la série de la fiche choisie", () => {
  it("AN : le second homonyme n'a plus les heures du premier", () => {
    expect(md5(reihe(true, H2.id, true))).not.toBe(md5(reihe(true, H2.id, false)));
    expect(md5(reihe(true, H2.id, true))).not.toBe(md5(reihe(true, H1.id, true)));
  });
  it("AUS = base ; nom non partagé AN = AUS", () => {
    for (const id of [H1.id, H2.id, SOLO.id]) expect(md5(reihe(false, id, true))).toBe(md5(reihe(false, id, false)));
    expect(md5(reihe(true, SOLO.id, true))).toBe(md5(reihe(false, SOLO.id, false)));
  });
});

describe("lohnSperren : une ligne sans maId au nom partagé n'est pas l'homonyme", () => {
  it("AN : « ?nom » ; AUS : l'id par nom d'aujourd'hui", () => {
    setze(true); const { sd } = welt();
    expect([H1.id, H2.id]).not.toContain(lohnZeileFreigabeId(sd, H1.name, { name: H1.name, maId: null }));
    setze(false);
    expect(lohnZeileFreigabeId(sd, H1.name, { name: H1.name, maId: null })).toBe(lohnFreigabeId(sd, H1.name));
  });
});

describe("LohnBereich (lignes remplacées)", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  it("pdf : la fiche choisie ; nachweisReihe : la vue ; lohnSperren : la ligne", () => {
    expect(src).not.toContain("      const ma = maByName(sd, name);");
    expect(src).toContain("      const ma = verlaufSicht.ma;");
    expect(src).toContain("nachweisReihe({ name, sd: verlaufSicht.sd, einsaetze: verlaufSicht.einsaetze, kategorienVon,");
    expect(src).toContain("r.maId || lohnZeileFreigabeId(sd, r.name, r)");
    expect(src).not.toContain("r.maId || lohnMaId(sd, r.name)");
  });
});
