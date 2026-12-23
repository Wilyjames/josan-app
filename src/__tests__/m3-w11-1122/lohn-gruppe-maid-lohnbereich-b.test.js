// ============================================================
//  22.11.2026 · M3.w11, LOT PAIE — lohn:gruppe_maid_1122, LohnBereich (reste b).
//  Encore par NOM : la pré-sperre de la Freigabe (`freigabeVorabSperre({ name })`), les ancres de ligne
//  (`data-id={lohnMaId(sd, A.name)}`), la date de sortie (`austrittsDatum(sd, A.name)`), le Verlauf
//  (`istFreiMonat`, sélecteur par nom). Sous AN : la FICHE de la ligne ; la ligne sans fiche (« ?nom »)
//  ne devine rien. AUS : aujourd'hui, à l'octet.
//  DONNÉES INVENTÉES. Aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { austrittsDatum } from "../../lib/stammdaten.js";
import { lohnFreigabeId } from "../../modules/lohn/logic.js";
import { freigabeVorabSperre } from "../../modules/lohn/freigabeVorab.js";
import { lohnZeileFreigabeId } from "../../modules/lohn/lohnGruppeMaId.js";
import * as Z from "../../modules/lohn/lohnGruppeZeile.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const WEG = { id: "erf-weg", name: "Erfunden Gleichname", datum: "2026-10-31" };       // parti, homonyme d'un vivant
const WEG2 = { id: "erf-weg-2", name: "Erfunden Fort", datum: "2026-09-30" };         // parti, seul de son nom
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const sd = () => normSd({ mitarbeiter: [H1, H2, SOLO], austritte: { [WEG.id]: WEG, [WEG2.id]: WEG2 } });
const zeile = (ma, maId = ma.id, extra = {}) => ({ name: ma.name, maId, ...extra });
const ARGS = { monat: "2026-11", monatZu: false, faelle: [], ohneSatz: 0 };

describe("AN — la fiche de la ligne", () => {
  it("ancres : deux homonymes = deux data-id distincts, ceux de leur Freigabe", () => {
    setze(true);
    expect(lohnZeileFreigabeId(sd(), H1.name, zeile(H1))).toBe(H1.id);
    expect(lohnZeileFreigabeId(sd(), H2.name, zeile(H2))).toBe(H2.id);
  });
  it("date de sortie : celle de la fiche partie, pas « en poste » parce qu'un vivant porte le nom", () => {
    setze(true);
    expect(Z.lohnZeileAustritt(sd(), zeile(WEG))).toBe(WEG.datum);
    expect(Z.lohnZeileAustritt(sd(), zeile(H1))).toBe(null);
    expect(Z.lohnZeileAustritt(sd(), zeile(H2))).toBe(null);
    expect(Z.lohnZeileAustritt(sd(), zeile(H1, null))).toBe(null);   // sans fiche : rien deviné
  });
  it("pré-sperre : la ligne sans fiche ne se libère pas ; la ligne d'une fiche lit la porte d'aujourd'hui", () => {
    setze(true);
    expect(Z.lohnZeileVorab(sd(), zeile(H1, null), ARGS)).toBe("Kein Stammdatensatz — Lohn nicht freigebbar");
    expect(Z.lohnZeileVorab(sd(), zeile(H1, null), { ...ARGS, monatZu: true })).toBe(freigabeVorabSperre({ ...ARGS, monatZu: true, name: H1.name }));
    expect(Z.lohnZeileVorab(sd(), zeile(H2), ARGS)).toBe(freigabeVorabSperre({ ...ARGS, name: H2.name }));
  });
  it("Verlauf : un choix par fiche (deux homonymes = deux valeurs), l'id de Freigabe de la fiche choisie", () => {
    setze(true);
    const o = Z.lohnVerlaufOptionen(sd(), sd().mitarbeiter);
    expect(new Set(o.map((x) => x.wert)).size).toBe(3);
    const o2 = o.find((x) => x.maId === H2.id);
    expect(o2.name).toBe(H2.name);
    expect(Z.lohnVerlaufFreigabeId(sd(), o2)).toBe(H2.id);
  });
});

describe("AUS et monde sans homonyme — aujourd'hui", () => {
  it("AUS : date par nom, pré-sperre par nom, options = noms, Freigabe par nom", () => {
    setze(false);
    for (const A of [zeile(H1), zeile(H2), zeile(H1, null), zeile(SOLO), zeile(WEG), zeile(WEG2)]) {
      expect(Z.lohnZeileAustritt(sd(), A)).toBe(austrittsDatum(sd(), A.name));
      expect(Z.lohnZeileVorab(sd(), A, { ...ARGS, ohneSatz: 2 })).toBe(freigabeVorabSperre({ ...ARGS, ohneSatz: 2, name: A.name }));
    }
    const o = Z.lohnVerlaufOptionen(sd(), sd().mitarbeiter);
    expect(o.map((x) => x.wert)).toEqual(sd().mitarbeiter.map((m) => m.name));
    expect(o.map((x) => x.name)).toEqual(sd().mitarbeiter.map((m) => m.name));
    for (const x of o) expect(Z.lohnVerlaufFreigabeId(sd(), x)).toBe(lohnFreigabeId(sd(), x.name));
  });
  it("nom non partagé (vivant, parti) : AN = AUS", () => {
    const welt = [];
    for (const an of [false, true]) {
      setze(an);
      const o = Z.lohnVerlaufOptionen(sd(), [SOLO]);
      welt.push(JSON.stringify([Z.lohnZeileAustritt(sd(), zeile(SOLO)), Z.lohnZeileAustritt(sd(), zeile(WEG2)),
        Z.lohnZeileVorab(sd(), zeile(SOLO), { ...ARGS, ohneSatz: 1 }), o.map((x) => [x.wert, x.name]), Z.lohnVerlaufFreigabeId(sd(), o[0])]));
    }
    expect(welt[1]).toBe(welt[0]);
  });
});

describe("LohnBereich lit la ligne (lignes remplacées)", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  it("ancres, sortie, pré-sperre, Verlauf", () => {
    expect(src).not.toContain("data-id={lohnMaId(sd, A.name)}");
    expect((src.match(/data-id=\{lohnZeileFreigabeId\(sd, A\.name, A\)\}/g) || []).length).toBe(3);
    expect(src).toContain("austritt={lohnZeileAustritt(sd, A)}");
    expect(src).toContain("vorab={lohnZeileVorab(sd, A, {");
    expect(src).not.toContain("istFreigegeben(freigabenQ.data || {}, monat, lohnMaId(sd, name))");
    expect(src).toContain("istFreigegeben(freigabenQ.data || {}, monat, lohnVerlaufFreigabeId(sd, verlaufWahl), monatsZeile(monat) || null)");   // P7-LOHN 23.12 : avec la ligne du mois (Freigabe périmée)
  });
});
