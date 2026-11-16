// ============================================================
//  statistik W6 · W7 (10.11.2026) — UN MOIS, QUATRE SURFACES, UN SEUL CHIFFRE.
//
//  Banc de bout en bout sur le monde de démonstration (inventé : 3 semaines,
//  dont « 26.10–01.11 » à cheval sur deux mois) posé dans le magasin en
//  mémoire, plus : un Leasing MENSUEL saisi en janvier (300 €), un coût de
//  Verwaltung réglé « nicht umlegen » (250 € → « ohne Baustelle »), une facture encaissée
//  (4 000 € netto). Les quatre lecteurs passent par leurs PORTES RÉELLES :
//     ① l'écran Kosten & Erlöse / Rentabilität .. firmenErgebnis (statistikDatenLaden)
//     ② le GF-Cockpit ........................... kostenPostenAus(summe)
//     ③ l'export CSV ............................ rentabilitaetCsv (ligne « Summe »)
//     ④ le Wirtschaftsbuch ...................... LESER.statistik → wirtschaftsbuch
//
//  CE QUI DIVERGEAIT (mesuré avant, octobre 2026) :
//   W6  le lecteur du livre ne dépliait pas les coûts récurrents : le Leasing
//       de janvier pesait 300 € à l'écran d'octobre, 0 € dans le livre.
//   W7  le livre ignorait les seaux « ohne Baustelle » : Kosten 573,75 € au
//       livre contre 823,75 € à l'écran (250 € de Gemeinkosten manquants).
//  Le lecteur assemblait SA rentabilité (dokumentation/repository.js) à côté
//  de firmenkosten.js#ergebnisAusGeld ; il en appelle désormais les fonctions.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { demoData } from "../../../lib/demoData.js";
import { packWeek } from "../../../lib/woche.js";
import { normFin } from "../../../lib/geld.js";
import { firmenErgebnis, kostenPostenAus } from "../firmenkosten.js";
import { rentabilitaetCsv } from "../logic.js";
import { statistikDatenLaden } from "../hooks.js";
import { firmenQuellenLesen } from "../firmenQuellen.js";
import { lohnQuellenLesen } from "../lohnPforte.js";
import { statistikRepository } from "../repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { LESER_FUER_TEST } from "../../dokumentation/repository.js";
import { wirtschaftsbuch } from "../../dokumentation/buecher/statistik.js";

const ct = (x) => Math.round((+x || 0) * 100);
const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
const deZahl = (s) => ct(String(s).replace(/[^\d,-]/g, "").replace(",", "."));

let ecran, welt, buch, BS;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Statistik Probe", rolle: "Statistiker" });
  const D = demoData();
  await sSet("app:stammdaten", D.stammdaten);
  await sSet("plan:index", D.weeks.map((w) => w.tag));
  for (const w of D.weeks) await sSet("plan:week:" + w.tag, packWeek(w));
  await statistikRepository.eigeneKostenSpeichern({ kategorie: "leasing", bezeichnung: "Leasing Probe", betrag: 300, datum: "2026-01-15", rhythmus: "monatlich", verteilungsregel: "pro_kopf_tag" });
  await statistikRepository.eigeneKostenSpeichern({ kategorie: "verwaltung", bezeichnung: "Beratung Probe", betrag: 250, datum: "2026-10-05" });
  await statistikRepository.kostenmodellSetzen({ kategorie: "verwaltung", wirkung: "nicht_umlegen", akteur: "Statistik Probe", drole: "statistiker", monat: "2026-10" });   // Gemeinkosten : réglé « nicht umlegen »
  const weeks = []; for (const t of await planungRepository.listWeeks()) weeks.push(await planungRepository.readWeek(t, { basis: false }));
  const data = { weeks, stammdaten: D.stammdaten };
  const lq = await lohnQuellenLesen(sGet, data);
  // une Baustelle qui porte du Lohn compté en octobre reçoit la facture
  const vor = firmenErgebnis({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st: await statistikDatenLaden(), quellen: await firmenQuellenLesen(), periode: "monat", anker: "2026-10-01", befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  BS = vor.res.zeilen.find((z) => z.lohn > 0).baustelle;
  const rechnreg = { rows: [{ nr: "RE-9001", anr: "", von: "2026-10-01T00:00:00.000Z", bis: "2026-10-31T00:00:00.000Z", netto: 4000, brutto: 4760, eingB: 4760, eingNetto: 4000, offen: 0, status: "bez.", kunde: "Kunde Muster", baustelle: BS, datum: "2026-10-20T00:00:00.000Z" }] };
  await sSet("state:rechnreg", rechnreg);
  ecran = firmenErgebnis({ data, fin: normFin(await sGet("state:finanzen", null)), fuelwk: {}, rechnreg, ist: {}, st: await statistikDatenLaden(), quellen: await firmenQuellenLesen(), periode: "monat", anker: "2026-10-01", befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  welt = await LESER_FUER_TEST.statistik(OKT, { jetzt: new Date() });
  buch = wirtschaftsbuch(welt, { spanne: OKT, jetzt: new Date() }).buch;
});
afterAll(() => vi.useRealTimers());

describe("statistik W6/W7 — un mois, quatre surfaces", () => {
  it("⓪ le monde porte bien les trois faits : le Leasing d'octobre, les 250 € sans Baustelle, la facture", () => {
    const s = ecran.res.summe;
    expect(ct(s.pauschalUmlage)).toBe(30000);
    expect((s.seaue || []).map((x) => [x.art, x.betrag])).toEqual([["gemeinkosten", 250]]);
    expect(ct(s.erloes)).toBe(400000);
    expect(ct(s.kosten)).toBeGreaterThan(55000);
  });

  it("① écran = ④ livre : Erlös, Kosten, Gewinn, Marge, au centime — et ligne par ligne", () => {
    const s = ecran.res.summe, b = welt.rent.summe;
    expect([ct(b.erloes), ct(b.kosten), ct(b.gewinn), b.marge]).toEqual([ct(s.erloes), ct(s.kosten), ct(s.gewinn), s.marge]);
    const zeilen = (r) => r.zeilen.map((z) => [z.baustelle, ct(z.erloes), ct(z.kosten)]).sort();
    expect(zeilen(welt.rent)).toEqual(zeilen(ecran.res));
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, x.wert]));
    expect(deZahl(k["Kosten"])).toBe(ct(s.kosten));
    expect(deZahl(k["Erlös"])).toBe(ct(s.erloes));
    expect(deZahl(k["Gewinn"])).toBe(ct(s.gewinn));
    expect(k["Marge"]).toBe(`${String(s.marge).replace(".", ",")} %`);
    expect(k["Baustellen im Minus"]).toBe(s.defizitaer);
  });

  it("④ le livre NOMME ce qui n'est sur aucun chantier, et ses lignes refont son total", () => {
    const ohne = buch.objekte.find((o) => o.art === "ohne-baustelle").bloecke[0];
    expect(ohne.zeilen).toEqual([["Gemeinkosten / Leerstand (ohne Baustelle)", "250,00 €"]]);
    const jeBaustelle = welt.rent.zeilen.reduce((a, z) => a + ct(z.kosten), 0);
    expect(jeBaustelle + 25000).toBe(ct(welt.rent.summe.kosten));
    // le Leasing mensuel de janvier figure dans la liste d'octobre, à sa date d'octobre
    const eigene = buch.objekte.find((o) => o.art === "eigene").bloecke[0];
    expect(eigene.zeilen.map((z) => [z[0], z[1], z[3]])).toContainEqual(["15.10.2026", "Leasing Probe", "300,00 €"]);
  });

  it("② les postes du GF-Cockpit refont le même total", () => {
    const p = kostenPostenAus(ecran.res.summe);
    expect(p.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(ecran.res.summe.kosten));
    expect(p.find((x) => x.key === "ohneBaustelle").betrag).toBe(250);
  });

  it("③ le CSV : « Summe » = l'écran, et la colonne Kosten se refait sur ses lignes ; BOM absent du texte, CRLF, point-virgule, virgule décimale", () => {
    const csv = rentabilitaetCsv(ecran.res);
    const zeilen = csv.trimEnd().split("\r\n").map((l) => l.split(";"));
    const kopf = zeilen[0], iK = kopf.indexOf("Kosten"), iE = kopf.indexOf("Erloes");
    const summe = zeilen[zeilen.length - 1];
    expect(summe[0]).toBe("Summe");
    expect(deZahl(summe[iK])).toBe(ct(ecran.res.summe.kosten));
    expect(deZahl(summe[iE])).toBe(ct(ecran.res.summe.erloes));
    const koerper = zeilen.slice(1, -1);
    expect(koerper.reduce((a, z) => a + deZahl(z[iK]), 0)).toBe(deZahl(summe[iK]));
    expect(koerper.every((z) => z.length === kopf.length)).toBe(true);
    expect(summe[iK]).toMatch(/^\d+,\d{2}$/);
  });
});
