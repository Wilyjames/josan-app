// Deux cas limites jamais vus sur un vrai plan (Übergabe Projektierung § 6), couverts de bout en bout,
// depuis le TEXTE du plan (siplaModell) jusqu'au dossier PDF complet :
//   1. une voie sans kilomètres ;
//   2. l'ordre des deux noms d'un Richtungsgleis, quand le 1.3 écrit ses km à l'envers.
// Plans inventés (siplaFixture.js : Musterstadt, Beispielheim, Dorfhausen).
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, hinweiseVon, korrigieren, modellMitKorrekturen, planVon, quittieren } from "../dossier.js";
import { planen } from "../logic.js";
import { TEIL, dossierPdfBericht } from "../dossierPdf.js";
import { schulfall } from "./siplaFixture.js";

const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } = pdfLib;
const PLANER = { id: "p1", name: "Planerin Banc" };
const ZEIT = "2026-11-19T09:00:00.000Z";

function anlegen(mehr) {
  return dossierAnlegen({ id: "g1", modell: siplaModell(schulfall(mehr)), datei: { name: "XX9-26-00001.pdf" }, akteur: PLANER, zeit: ZEIT }).dossier;
}
/** Tout ce qui est à acquitter l'est ; ce qui bloque reste. */
function allesQuittieren(dossier) {
  let d = dossier;
  for (const h of hinweiseVon(d, {}).filter((x) => x.art === "zu_quittieren")) d = quittieren(d, { schluessel: h.schluessel, bemerkung: "geprüft", akteur: PLANER, zeit: ZEIT }, {}).dossier;
  return d;
}
/** Les textes posés sur chaque page, avec leur abscisse (pdf-lib écrit « 1 0 0 1 x y Tm » puis « <hex> Tj »). */
async function seiten(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const c = page.node.Contents();
    const stroeme = c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
    const roh = stroeme.map((s) => Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents()).toString("latin1")).join("\n");
    const texte = [...roh.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1"));
    const mitX = [...roh.matchAll(/(-?[\d.]+) (-?[\d.]+) (?:Td|Tm)\s*<([0-9A-Fa-f]+)> Tj/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), t: Buffer.from(m[3], "hex").toString("latin1") }));
    return { roh, texte, mitX };
  });
}
const sauber = (alle) => {
  const t = alle.join(" ");
  expect(t).not.toMatch(/NaN|undefined|null|\[object/);
  // « — – — » : deux km absents écrits comme une plage (WinAnsi : 0x97 0x96 0x97).
  expect(t).not.toContain("\u0097 \u0096 \u0097");
};

describe("① une voie sans kilomètres, lue depuis le plan", () => {
  it("la voie voisine qui demande une Projektierung n'a pas de km : aucune feuille inventée, une alerte qui BLOQUE", () => {
    const dossier = anlegen({ ngl1: { km: "" } });
    const g = dossier.modell.gleise.find((x) => `${x.art}${x.nr}` === "ngl1");
    expect([g.kmVon, g.kmBis]).toEqual([null, null]);
    const plan = planVon(dossier, {});
    expect(plan.blaetter).toEqual([]);
    const fehlt = hinweiseVon(dossier, {}).filter((h) => h.code === "km_fehlt");
    expect(fehlt.length).toBeGreaterThan(0);
    expect(fehlt.every((h) => h.art === "sperrend")).toBe(true);
    // On ne l'acquitte pas pour s'en débarrasser : seul un km saisi la lève.
    const d = allesQuittieren(dossier);
    expect(quittieren(d, { schluessel: fehlt[0].schluessel, bemerkung: "egal", akteur: PLANER, zeit: ZEIT }, {}).fehler).toBe("sperrend_nicht_quittierbar");
    expect(hinweiseVon(d, {}).some((h) => h.code === "km_fehlt" && h.art === "sperrend")).toBe(true);
  });
  it("le km saisi à la main (korrigieren) lève le blocage et la feuille revient, aux km saisis", () => {
    let d = anlegen({ ngl1: { km: "" } });
    d = korrigieren(d, { gleis: "ngl1", feld: "kmVon", wert: 12.4, akteur: PLANER, zeit: ZEIT }).dossier;
    d = korrigieren(d, { gleis: "ngl1", feld: "kmBis", wert: 13, akteur: PLANER, zeit: ZEIT }).dossier;
    expect(hinweiseVon(d, {}).some((h) => h.code === "km_fehlt")).toBe(false);
    const plan = planVon(d, {});
    expect(plan.blaetter.length).toBeGreaterThan(0);
    expect(planVon(anlegen(), {}).blaetter.map((b) => b.vonNach)).toEqual(plan.blaetter.map((b) => b.vonNach));
  });
  it("l'Arbeitsgleis sans km : Sh 2 à acquitter (pas bloquant), et le dossier PDF ENTIER sort sans « NaN », « undefined » ni « — – — »", async () => {
    const dossier = allesQuittieren(anlegen({ agl: { km: "" } }));
    const hinweise = hinweiseVon(dossier, {});
    const sh2 = hinweise.find((h) => h.code === "sh2_km_fehlt");
    expect(sh2).toBeTruthy();
    expect(sh2.art).toBe("zu_quittieren");
    expect(hinweise.filter((h) => h.art === "sperrend" && !h.quittiert)).toEqual([]);
    const r = await dossierPdfBericht(pdfLib, { dossier, modell: modellMitKorrekturen(dossier.modell, dossier.korrekturen) }, {});
    expect(r.fehlend).toEqual(expect.any(Array));
    const s = await seiten(r.bytes);
    expect(s.length).toBe(r.seiten);
    sauber(s.flatMap((x) => x.texte));
    // Dans la Tabelle 3.1, la ligne de l'Arbeitsgleis dit « — » pour ses km.
    const t31 = await dossierPdfBericht(pdfLib, { dossier }, { teile: [TEIL.TABELLE31] });
    const texte = (await seiten(t31.bytes)).flatMap((x) => x.texte);
    const kmZeile = texte.slice(texte.findIndex((t) => t.startsWith("km von")) + 1);
    expect(kmZeile[0]).toBe("\u0097");
  });
  it("toutes les voies sans km et pas de km au 1.3 : aucun plantage, chaque manque est dit", async () => {
    const dossier = anlegen({ agl: { km: "" }, ngl1: { km: "" }, ngl2: { km: "" }, abschnitt1: { kmVon: "", kmBis: "" } });
    expect(dossier.modell.gleise.every((g) => g.kmVon == null && g.kmBis == null)).toBe(true);
    const plan = planVon(dossier, {});
    expect(plan.blaetter).toEqual([]);
    expect(hinweiseVon(dossier, {}).some((h) => h.code === "km_fehlt" && h.art === "sperrend")).toBe(true);
    const r = await dossierPdfBericht(pdfLib, { dossier }, {});
    sauber((await seiten(r.bytes)).flatMap((x) => x.texte));
  });
});

describe("② l'ordre des noms d'un Richtungsgleis, lu depuis le plan", () => {
  const blattNamen = (mehr, optionen) => planen(siplaModell(schulfall(mehr)), optionen).blaetter.map((b) => b.vonNach);
  it("le 1.3 écrit « von km 12,400 bis km 13,000 » : 11A à gauche (petit km), 22B à droite", () => {
    expect(blattNamen()).toEqual([["11A", "22B"]]);
  });
  it("le 1.3 écrit « von km 13,000 bis km 12,400 » : chaque nom va à SON km, 22B à gauche", () => {
    expect(blattNamen({ abschnitt1: { kmVon: "13,000", kmBis: "12,400" } })).toEqual([["22B", "11A"]]);
  });
  it("plan dessiné à km décroissants (planKmAbsteigend) : l'inverse, et les deux inversions s'annulent", () => {
    expect(blattNamen({}, { planKmAbsteigend: true })).toEqual([["22B", "11A"]]);
    expect(blattNamen({ abschnitt1: { kmVon: "13,000", kmBis: "12,400" } }, { planKmAbsteigend: true })).toEqual([["11A", "22B"]]);
  });
  it("un 1.3 sans km, ou un point (von = bis) : l'ordre écrit reste, rien n'est deviné", () => {
    expect(blattNamen({ abschnitt1: { kmVon: "12,700", kmBis: "12,700" } })).toEqual([["11A", "22B"]]);
    const ohne = blattNamen({ abschnitt1: { kmVon: "", kmBis: "" } });
    expect(ohne.every((v) => v == null || (v[0] === "11A" && v[1] === "22B"))).toBe(true);
  });
  it("sur la feuille du dossier PDF, 22B est écrit à gauche de 11A quand le 1.3 va à l'envers — et l'inverse sinon", async () => {
    const xVon = async (mehr) => {
      const dossier = allesQuittieren(anlegen(mehr));
      const r = await dossierPdfBericht(pdfLib, { dossier }, { teile: [TEIL.BLAETTER] });
      const alle = (await seiten(r.bytes)).flatMap((p) => p.mitX);
      const x = (name) => { const f = alle.find((e) => e.t === name); expect(f, name).toBeTruthy(); return f.x; };
      return { a: x("11A"), b: x("22B") };
    };
    const normal = await xVon();
    expect(normal.a).toBeLessThan(normal.b);
    const umgedreht = await xVon({ abschnitt1: { kmVon: "13,000", kmBis: "12,400" } });
    expect(umgedreht.b).toBeLessThan(umgedreht.a);
  });
});
