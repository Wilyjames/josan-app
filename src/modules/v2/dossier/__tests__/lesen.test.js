// V2 · T-A · Lecteurs en lecture seule : Wochenplan, Unterkunft, Fuhrpark, Projekte ; non lu → « nicht gelesen ».
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { berlinMinuten, nacht } from "../../kern/zeit.js";
import { wochenplanLesen } from "../lesen/wochenplan.js";
import { unterkunftLesen } from "../lesen/unterkunft.js";
import { fuhrparkLesen } from "../lesen/fuhrpark.js";
import { projekteLesen } from "../lesen/projekte.js";
import { quellenSammeln } from "../lesen/index.js";
import { einsatzDossier } from "../einsatzDossier.js";
import { graphBauen, hinUndZurueck } from "../graph.js";

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", status: "" });
const week = {
  tag: "2026-12-14", monday: "2026-12-14",
  blocks: [{
    addr: "Teststraße 1", titles: ["Gleis Nord", "", "", "", "", "", ""],
    days: [{ uhrzeit: "22:00-06:00", sid: "sid-a", status: "" }, { uhrzeit: "22:00-06:00", sid: "sid-b", status: "Storniert" }, leer(), leer(), leer(), leer(), leer()],
    pers: [
      { perDay: [{ funktion: "SI", gemeldet: "Testperson Eins", maId: "ma-1" }, { funktion: "SI", gemeldet: "Testperson Eins", maId: "ma-1" }] },
      { perDay: [{ funktion: "SI", gemeldet: "Testperson Zwei", maId: "" }] },
      { perDay: [{ funktion: "SA" }] },
    ],
  }],
};

describe("lesen/wochenplan", () => {
  it("non lu → « nicht gelesen », rien déduit", () => {
    expect(wochenplanLesen(null)).toMatchObject({ zustand: "nicht gelesen", bedarfe: [], beziehungen: [] });
  });
  it("une Schicht 22–6 Std. : Bedarf daté, postes numérotés comme le dossier, nom sans maId jamais fusionné, annulée retrouvable", () => {
    const r = wochenplanLesen([week], { version: "v1", gelesenAm: 1 });
    expect(r.zustand).toBe("gelesen");
    expect(r.bedarfe).toHaveLength(1);
    const bd = r.bedarfe[0];
    expect(bd.engagementId).toBe("sid-a");
    expect(bd.segment).toEqual({ von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") });
    expect(bd.posten.reduce((s, p) => s + p.anzahl, 0)).toBe(3);
    expect(r.beziehungen).toHaveLength(2);
    const unb = r.beziehungen.find((x) => x.nach.art === "person-unbestimmt");
    expect(unb.pruefung).toBe("offen");
    expect(r.nichtZugeordnet).toHaveLength(1);
    expect(r.entfallen.map((e) => e.engagementId)).toEqual(["sid-b"]);
    const d = einsatzDossier({ bedarf: bd, beziehungen: r.beziehungen, quellen: { wochenplan: "gelesen" } });
    expect(d.verdikt.fehlend).toHaveLength(1);                         // le poste SA ouvert
    expect(d.verdikt.zustand).toBe("zu_bestaetigen");
  });
});

describe("lesen/unterkunft", () => {
  const haus = [{ id: "h1", name: "Testhaus", belegungen: [
    { id: "b1", maId: "ma-1", von: "2026-12-15", bis: "2026-12-15", bett: "B1" },
    { id: "b2", maId: "ma-2", von: "2026-12-15", bis: "2026-12-19" },
    { id: "b3", maId: "ma-3", von: "2026-12-15", bis: "2026-12-16", bett: "B1", status: "Storniert" },
    { id: "b4", name: "Ohne Nummer", von: "2026-12-15", bis: "2026-12-15", bett: "B2" },
  ] }];
  it("une relation par nuit ; capacité sans lit nommé ≠ affectation prouvée ; annulation exclue ; sans maId non attribué (R43, R11)", () => {
    const r = unterkunftLesen(haus);
    const b1 = r.beziehungen.filter((x) => x.merkmale.belegung === "b1");
    expect(b1).toHaveLength(1);
    expect(b1[0]).toMatchObject({ nach: { art: "bett", id: "h1#B1" }, pruefung: "geprueft", segment: nacht("2026-12-15").segment });
    const b2 = r.beziehungen.filter((x) => x.merkmale.belegung === "b2");
    expect(b2).toHaveLength(5);
    expect(b2.every((x) => x.nach.art === "haus" && x.pruefung === "offen")).toBe(true);
    expect(r.storniert).toEqual([{ haus: "h1", belegung: "b3" }]);
    expect(r.nichtZugeordnet).toHaveLength(1);
  });
  it("R42 : une seule nuit prouvée sur cinq ; un séjour finissant avant ne contribue pas", () => {
    const r = unterkunftLesen([{ id: "h", belegungen: [{ id: "x", maId: "p", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }, { id: "y", maId: "p", von: "2026-12-10", bis: "2026-12-14", bett: "B1" }] }]);
    const naechte = ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"].map((d) => nacht(d).segment);
    const gedeckt = naechte.filter((n) => r.beziehungen.some((x) => x.segment.von === n.von && x.segment.bis === n.bis));
    expect(gedeckt).toHaveLength(1);
  });
});

describe("lesen/fuhrpark + projekte + rassemblement", () => {
  it("jours inclus → [von 00:00, bis+1 00:00) Berlin ; période ouverte", () => {
    const r = fuhrparkLesen([{ id: "z1", fahrzeugId: "V-A", mitarbeiterId: "ma-1", von: "2026-12-14", bis: "2026-12-15" }, { id: "z2", fahrzeugId: "V-B", mitarbeiterId: "ma-2", von: "2026-12-01", bis: null }]);
    expect(r.beziehungen[0].segment).toEqual({ von: berlinMinuten("2026-12-14", "00:00"), bis: berlinMinuten("2026-12-16", "00:00") });
    expect(r.beziehungen[1].segment.bis).toBe(null);
    expect(fuhrparkLesen(undefined).zustand).toBe("nicht gelesen");
  });
  it("R11 : deux Lose de même numéro → « nicht zugeordnet » avec candidats", () => {
    const projekte = [{ id: "p1", pnr: "", lose: [{ id: "l1", projektNr: "4711" }] }, { id: "p2", pnr: "", lose: [{ id: "l2", projektNr: "4711" }] }];
    const r = projekteLesen([{ engagementId: "sid-a", pnr: "4711", baustelle: "Gleis Nord", segment: { von: 0, bis: 60 } }], projekte);
    expect(r.beziehungen).toEqual([]);
    expect(r.nichtZugeordnet[0].kandidaten).toHaveLength(2);
    expect(projekteLesen([], null).zustand).toBe("nicht gelesen");
  });
  it("rassemblement : lager et büro « nicht gelesen » ; du poste au véhicule et retour, mêmes relations", () => {
    const r = quellenSammeln({ weeks: [week], fahrzeugZuordnungen: [{ id: "z", fahrzeugId: "V-A", mitarbeiterId: "ma-1", von: "2026-12-14", bis: "2026-12-15" }], unterkuenfte: [], projekte: null });
    expect(r.nichtGelesen).toEqual(["buero", "lager", "projekte"]);
    const g = graphBauen(r.beziehungen);
    const h = hinUndZurueck(g, "posten:sid-a|100 SI|1", { fenster: r.bedarfe[0].segment });
    expect(h.ressourcen).toEqual(["fahrzeug:V-A"]);
    expect(h.gleich).toBe(true);
  });
  it("les lecteurs n'écrivent rien (aucun appel d'écriture dans lesen/)", () => {
    const dir = new URL("../lesen/", import.meta.url).pathname;
    for (const f of readdirSync(dir)) {
      const src = readFileSync(join(dir, f), "utf8").replace(/\/\/.*$/gm, "");
      expect(src).not.toMatch(/\.(insert|update|upsert|delete|rpc)\s*\(|fetch\s*\(|localStorage|setItem/);
    }
  });
});
