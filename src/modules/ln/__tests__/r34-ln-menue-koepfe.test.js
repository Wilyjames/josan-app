// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LES COMPTEURS LN DU MENU, SUR LES TÊTES
//  DES FICHES, DISENT LA MÊME CHOSE QUE SUR LE CATALOGUE ENTIER.
//  (koepfe.js, 20261029160610 : sans `tabellen`, `felder` réduit à anr, lnNr,
//  baustelle.) Sur le catalogue que le plan de démonstration fait naître
//  (Leistungsnachweise, Checklisten), enrichi des états que le Postfach lit
//  (signatures, demandes de correction, libération, retour, archivage,
//  versions, scans papier) :
//   ① `postfachRechnen(...).quellen` égal, catalogue entier ou têtes, pour
//     chaque semaine du plan et pour toutes ;
//   ② `lnMenueQuellen` égal ;
//   ③ la tête : tout sauf `tabellen`, et de `felder` les trois champs ;
//   ④ `dokumenteKoepfe` hors équipe (démo) : le catalogue réduit, normalisé.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../../lib/dokument/ablage.js");
const { planFolgen } = await import("../../../lib/dokument/planFolger.js");
const { normDokument } = await import("../../../lib/dokument/objekt.js");
const { dokumentKopf, dokumenteKoepfe, KOPF_FELDER } = await import("../../../lib/dokument/koepfe.js");
const { postfachRechnen } = await import("../postfachLage.js");
const { lnMenueQuellen } = await import("../menueQuellen.js");
const { LNW_PAPIER_VORLAGE } = await import("../../../lib/lnwVordruck.js");
const { demoData } = await import("../../../lib/demoData.js");

const data = demoData();
let voll, koepfe;

beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
  const roh = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
  expect(roh.length).toBeGreaterThan(5);
  const sig = { maId: "ma-1", name: "Anna Muster", am: "2026-10-27T10:00:00Z", art: "unterschrift", zone: "sakra" };
  const mehr = roh.map((d, i) => {
    const x = JSON.parse(JSON.stringify(d));
    x.felder = { ...(x.felder || {}), anr: { wert: "A-" + (i % 4) }, lnNr: i % 3 ? { wert: "LN-" + i } : "LN-roh-" + i, baustelle: { wert: "BS " + (i % 5) } };
    if (i % 5 === 1) { x.unterschriften = [sig]; x.zustand = "unterschrieben"; }
    if (i % 5 === 2) x.entscheidungen = [{ art: "korrektur_angefordert", anfrageArt: i % 2 ? "kunde" : "feld", grund: "Menge falsch", version: x.version || 1, von: "Karl Kunde", am: "2026-10-26T09:00:00Z", zellen: [{ tabelle: "blatt1", zeile: 0, spalte: "menge" }] }];
    if (i % 5 === 3) { x.freigabe = { von: "LNM", am: "2026-10-26T08:00:00Z", empreinte: "abc" }; x.zustand = "freigegeben"; x.rueckmeldung = { von: "Kunde", text: "ok", am: "2026-10-27T08:00:00Z" }; }
    if (i % 7 === 4) x.zustand = "archiviert";
    return x;
  });
  const v2 = { ...JSON.parse(JSON.stringify(mehr[0])), id: mehr[0].id + "-v2", vorgaenger: mehr[0].id, wurzel: mehr[0].wurzel || mehr[0].id, version: 2 };
  const scan = { id: "dok-scan-1", wurzel: "dok-scan-1", version: 1, vorlage: LNW_PAPIER_VORLAGE, zustand: "eingegangen",
    eingang: { am: "2026-10-27T07:00:00Z", dateiId: "f-1", fname: "scan.pdf" }, felder: { lnNr: { wert: "LN-9" } }, tabellen: { blatt1: [{ name: "x" }] } };
  MEM[DOKUMENTE_KEY] = [...mehr, v2, scan];
  voll = await dokumentAblage.liste();
  koepfe = voll.map((d) => normDokument(dokumentKopf(d))).filter(Boolean);
}, 120000);

const schwer = (l) => JSON.stringify(l).length;

describe("R3.4 · têtes des fiches pour le menu LN", () => {
  it("③ la tête : sans tabellen, felder réduit ; et elle allège vraiment", () => {
    const k = dokumentKopf({ id: "x", tabellen: { a: [1] }, felder: { anr: 1, lnNr: 2, baustelle: 3, kunde: 4 }, verlauf: [1] });
    expect(k).toEqual({ id: "x", felder: { anr: 1, lnNr: 2, baustelle: 3 }, verlauf: [1] });
    expect(dokumentKopf({ id: "y", felder: "frei" })).toEqual({ id: "y", felder: "frei" });
    expect(dokumentKopf(null)).toBeNull();
    expect(KOPF_FELDER).toEqual(["anr", "lnNr", "baustelle"]);
    expect(schwer(koepfe)).toBeLessThan(schwer(voll) / 2);
  });

  it("① postfachRechnen : mêmes sources, catalogue entier ou têtes", () => {
    const fenster = [data.weeks, ...data.weeks.map((w) => [w])];
    for (const weeks of fenster) {
      const a = postfachRechnen({ dokumente: voll, lnState: {}, weeks, stand: null, zeiger: [] });
      const b = postfachRechnen({ dokumente: koepfe, lnState: {}, weeks, stand: null, zeiger: [] });
      expect(JSON.parse(JSON.stringify(b.quellen))).toEqual(JSON.parse(JSON.stringify(a.quellen)));
    }
    const alle = postfachRechnen({ dokumente: voll, lnState: {}, weeks: data.weeks, stand: null, zeiger: [] }).quellen;
    const belegt = Object.values(alle).filter((v) => Array.isArray(v) && v.length).length;
    expect(belegt, "le banc compare des sources qui portent quelque chose").toBeGreaterThan(1);
  });

  it("② lnMenueQuellen : mêmes sources", () => {
    const postfach = postfachRechnen({ dokumente: voll, lnState: {}, weeks: data.weeks, stand: null, zeiger: [] }).quellen;
    const a = lnMenueQuellen({ postfach, dokumente: voll, lnState: {}, schwelle: 2 });
    const b = lnMenueQuellen({ postfach, dokumente: koepfe, lnState: {}, schwelle: 2 });
    expect(JSON.parse(JSON.stringify(b))).toEqual(JSON.parse(JSON.stringify(a)));
    expect(Array.isArray(a.lnKorrekturAngefordert) && a.lnKorrekturAngefordert.length, "la variation porte des demandes de correction").toBeGreaterThan(0);
  });

  it("④ dokumenteKoepfe en démo : le catalogue réduit, normalisé", async () => {
    expect(await dokumenteKoepfe({ rpc: () => { throw new Error("pas en démo"); } })).toEqual(koepfe);
  });
});
