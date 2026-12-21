// ============================================================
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
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd, maByName } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../modules/lohn/lohnMonatQuelle.js";
import { maVerlauf, maMonatDetail } from "../../modules/lohn/logic.js";
import { lohnMonatZeileRechner } from "../../modules/lohn/lohnMonatRezept.js";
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

describe("AN — le second homonyme ne voit que SA fiche", () => {
  it("maVerlauf / maMonatDetail : ses seuls Einsätze, à SON taux", () => {
    const h2 = verlaufVon(true, H2.id);
    expect(h2.S.ma.id).toBe(H2.id);
    expect(h2.det.length).toBe(1);
    expect(h2.det.every((e) => e.maId === H2.id)).toBe(true);
    expect(h2.v.rows[0].n).toBe(1);
    const h1 = verlaufVon(true, H1.id);
    expect(h1.det.length).toBe(2);
    expect(h1.det.every((e) => e.maId === H1.id)).toBe(true);
    expect(h2.v.rows[0].brutto).not.toBe(h1.v.rows[0].brutto / 2);   // taux 20 contre 15
  });
  it("la ligne du Lohn-Monat (monatsZeile) est celle de SA fiche", () => {
    expect(verlaufVon(true, H2.id).zeile.maId).toBe(H2.id);
    expect(verlaufVon(true, H1.id).zeile.maId).toBe(H1.id);
  });
  it("Abzüge : la retenue de SA fiche ; sans maId au nom partagé, à personne", () => {
    const { S } = verlaufVon(true, H2.id);
    expect(Z.lohnVerlaufTrifft(S, { name: H2.name, maId: H2.id }, "name")).toBe(true);
    expect(Z.lohnVerlaufTrifft(S, { name: H1.name, maId: H1.id }, "name")).toBe(false);
    expect(Z.lohnVerlaufTrifft(S, { maName: H1.name }, "maName")).toBe(false);
  });
});

describe("AUS et nom non partagé — aujourd'hui, à l'octet", () => {
  it("AUS : la vue rend les MÊMES objets, la ligne par nom", () => {
    setze(false);
    const { sd, einsaetze } = welt();
    for (const m of sd.mitarbeiter) {
      const wahl = wahlVon(sd, m.id);
      const S = Z.lohnVerlaufSicht({ sd, einsaetze, wahl });
      expect(S.sd).toBe(sd); expect(S.einsaetze).toBe(einsaetze); expect(S.ma).toBe(maByName(sd, m.name));
      for (const r of [{ name: m.name }, { name: "Anders" }, { name: m.name, maId: "x" }]) expect(Z.lohnVerlaufTrifft(S, r, "name")).toBe(r.name === m.name);
    }
  });
  it("empreintes : AUS = base ; nom non partagé AN = AUS", () => {
    const aus = verlaufVon(false, H2.id), solo0 = verlaufVon(false, SOLO.id), solo1 = verlaufVon(true, SOLO.id);
    expect(md5([aus.v, aus.det, aus.zeile])).toBe(EMPREINTE_AUS_BASE);
    expect(md5([solo1.v, solo1.det, solo1.zeile])).toBe(md5([solo0.v, solo0.det, solo0.zeile]));
  });
});
const EMPREINTE_AUS_BASE = "ed173dcfa00213291962c01805d32620";   // relevée sur la base f3041d0938 (AUS), avant correctif

describe("LohnBereich (Verlauf) lit la vue de la fiche (lignes remplacées)", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  it("maVerlauf, maMonatDetail, kategorien, monatsZeile, Abzüge", () => {
    expect(src).toContain("const verlaufSicht = useMemo(() => lohnVerlaufSicht({ sd, einsaetze, wahl: verlaufWahl })");
    expect(src).toContain("maVerlauf({ einsaetze: verlaufSicht.einsaetze, sd: verlaufSicht.sd,");
    expect((src.match(/maMonatDetail\(\{ einsaetze: verlaufSicht\.einsaetze, sd: verlaufSicht\.sd,/g) || []).length).toBe(2);
    expect(src).toContain("ma: verlaufSicht.ma, einsaetze, sd, konfig, statusMap");
    expect(src).toContain("lohnVerlaufTrifft(verlaufSicht, a, \"name\")");
    expect(src).toContain("lohnVerlaufTrifft(verlaufSicht, l, \"maName\")");
  });
});
