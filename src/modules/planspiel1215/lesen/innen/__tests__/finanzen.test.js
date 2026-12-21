// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Finanzen (lecteur pur, contrat ../_innen.js). Aucune paie, même agrégée.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { lesenInnenFinanzen, INNEN_SCHLUESSEL, ABLAUF_IDS } from "../finanzen.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-18";
const RECHTE = ["finanzen"];
const rechnreg = () => ({ stand: "2026-12-15T10:00:00Z", rows: [
  { nr: "RE-1", datum: "2026-11-02", faellig: "2026-12-02", anr: "A791627, A791628", netto: 1000, brutto: 1190, eingB: 0, offen: 1190, kunde: "DB Netz AG", baustelle: "Kaiserslautern Hbf" },
  { nr: "RE-2", datum: "2026-12-10", faellig: "2027-01-09", anr: "A1", netto: 500, brutto: 595, eingB: 0, offen: 595, kunde: "DB Netz AG", baustelle: "Wörth" },
  { nr: "RE-3", datum: "2026-10-01", netto: 200, brutto: 238, eingB: 238, offen: 0, kunde: "Stadt X" },
  { nr: "RE-4", datum: "2026-10-05", status: "Storniert", ersatzNr: "RE-5", netto: 300, brutto: 357, offen: 0 },
  { nr: "RE-6", datum: "2026-10-06", status: "Gutschrift", netto: -50, brutto: -59.5, offen: 0 },
  { nr: "RE-1", datum: "2026-11-02", netto: 999 },
  { nr: "RE-7", datum: "2026-12-01", netto: 10, lohn: 4444.44, stundenlohn: 33.33, vorschuss: 222.22 },
] });
const voll = (o = {}) => lesenInnenFinanzen({ rechnreg: rechnreg(), baustellen: [{ id: "b-kl", name: "Kaiserslautern Hbf" }],
  signale: [{ code: "rechnung_fehlt", objektId: "baustelle:b-w" }] }, { profil: "chefin", heute: HEUTE, rechte: RECHTE, ...o });

describe("Intérieur Finanzen", () => {
  const r = voll();
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("sans droit : verweigert ; clé AUS ; écrans de factures seulement", () => {
    for (const [profil, rechte] of [["mitarbeiter", ["ma", "msgs"]], ["material", ["material"]], ["lohn", ["lohn", "lohnmonat"]], ["fuhrpark", ["fzliste"]]]) {
      expect(lesenInnenFinanzen({ rechnreg: rechnreg() }, { profil, heute: HEUTE, rechte })).toEqual({ domaene: "finanzen", verweigert: true });
    }
    for (const rechte of [null, ["statkosten"], ["kosten"], ["lohn"], ["loehne"]]) {
      expect(lesenInnenFinanzen({ rechnreg: rechnreg() }, { profil: "statistiker", heute: HEUTE, rechte })).toEqual({ domaene: "finanzen", verweigert: true });
    }
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_finanzen_1218");
  });
  it("chaque facture : état, montants de facture, échéance, doublon ignoré", () => {
    expect(ob("rechnung:RE-1").zustand).toBe("ueberfaellig");
    expect(ob("rechnung:RE-1").werte.offen).toBe(1190);
    expect(ob("rechnung:RE-1").werte.netto).toBe(1000);
    expect(ob("rechnung:RE-2").zustand).toBe("offen");
    expect(ob("rechnung:RE-3").zustand).toBe("bezahlt");
    expect(ob("rechnung:RE-4").zustandText).toBe("storniert (Ersatz RE-5)");
    expect(ob("rechnung:RE-6").zustand).toBe("gutschrift");
    expect(ob("rechnung:RE-7").werte.offen).toBe("nicht gelesen");
    expect(r.objekte.filter((o) => o.id === "rechnung:RE-1").length).toBe(1);
    expect(r.stand.rechnungen).toEqual({ anzahl: 6, offen: 1, ueberfaellig: 1, bezahlt: 1, storniert: 1, gutschrift: 1 });
  });
  it("liens : Baustelle par id, client, Objekte (A-Nummern)", () => {
    expect(r.links).toContainEqual({ von: "rechnung:RE-1", nach: "baustelle:b-kl", art: "fuer_baustelle" });
    expect(r.links).toContainEqual({ von: "rechnung:RE-1", nach: "kunde:DB Netz AG", art: "an_kunde" });
    expect(r.links).toContainEqual({ von: "rechnung:RE-1", nach: "auftrag:A791628", art: "objekt" });
    expect(r.links.some((l) => l.von === "rechnung:RE-2" && l.art === "fuer_baustelle")).toBe(false);
  });
  it("AUCUNE paie, même agrégée : ni Lohn, ni Stundenlohn, ni Vorschuss, ni Mitarbeiter", () => {
    const s = JSON.stringify(r);
    for (const v of ["4444.44", "33.33", "222.22", "lohn", "Lohn", "vorschuss", "mitarbeiter:"]) expect(s).not.toContain(v);
    const src = fs.readFileSync("src/modules/planspiel1215/lesen/innen/finanzen.js", "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(src).not.toMatch(/lib\/geld|ln\/rechnung|lohn\.js|bewegungen|konten|lohnabzug/i);
    expect(r.namen).toBeUndefined();
  });
  it("Abläufe et gestes existants du catalogue", () => {
    const ab = (id) => r.ablaeufe.find((a) => a.ablaufId === id);
    expect(ab("d2_ln_zahlungseingang").objekte).toEqual(["rechnung:RE-1", "rechnung:RE-2"]);
    expect(ab("d2_ln_rechnung").laufend).toBe("nicht gelesen");
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    for (const id of ABLAUF_IDS) expect(ids.has(id), id).toBe(true);
    const alle = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const g of r.gesten) expect(alle.has(g.gesteId)).toBe(true);
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["ln.zahlungseingangSetzen"].link).toBe("/?ort=%2Fln");
    expect(g["ln.zahlungseingangSetzen"].fuer).toEqual(["rechnung:RE-1", "rechnung:RE-2"]);
  });
  it("signal Rechnung fehlt ; sans source : nicht gelesen ; déterministe", () => {
    expect(r.signale).toEqual([{ code: "rechnung_fehlt", titel: "Rechnung fehlt", anzahl: 1, objekte: ["baustelle:b-w"] }]);
    const leer = lesenInnenFinanzen({}, { profil: "chefin", heute: HEUTE, rechte: RECHTE });
    expect(leer.nichtGelesen.map((x) => x.id)).toEqual(["rechnreg", "baustellen", "signale"]);
    expect(leer.stand.rechnungen).toBe("nicht gelesen");
    expect(leer.objekte).toEqual([]);
    expect(JSON.stringify(voll())).toBe(JSON.stringify(r));
  });
  it("pureté H4", () => {
    const d = "src/modules/planspiel1215/lesen/innen/finanzen.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
  });
});
