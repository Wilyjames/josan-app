// PLANSPIEL · RECETTE 60 (22.12.2026) : R25 (fix:krise_finanzende_gutschrift_1222) et D17 (fix:rundgang_prueflauf_1222). Données INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { gutschriftenMindern } from "../../../../lib/geld.js";
import { finanzende, finanzendeLaden, finanzendeGutschriftAn, SCHRITTE } from "../kriseFinanzende1222.js";
import Rundgang from "../pupitre/rundgang/Rundgang.jsx";
import { RECETTE_1222, lauf1222, zahlen1222 } from "../pupitre/rundgang/recette1222.js";

afterEach(() => schalterLeserSetzen(null));
const R = (nr, o = {}) => ({ nr, baustelle: "Nord", status: "", netto: 1000, brutto: 1190, eingB: 0, eingNetto: 0, offen: 1190, faellig: "2027-01-31", datum: "2026-12-18", von: "2026-12-14", bis: "2026-12-20", ...o });
const bezahlt = { eingB: 1190, eingNetto: 1000, offen: 0, status: "bezahlt" };
const G = (nr, zu, netto, o = {}) => ({ nr, baustelle: zu ? `Gutschrift zu ${zu}` : "", status: "Gutschrift", netto, brutto: netto * 1.19, ...o });
const ende = (rows, mindern = gutschriftenMindern) => finanzende({ rechnreg: { stand: "2026-12-22", rows }, baustellen: ["Nord"], rechte: ["finanzen", "rechnungen", "rechnreg", "ausgang", "fin"], heute: "2026-12-22", mindern });
const pas = (e, k) => e.schritte.find((s) => s.key === k);

describe("R25 · la facture puis l'avoir", () => {
  it("AUS (sans la règle) : les quatre pas d'hier, aucun mot sur l'avoir", () => { const e = ende([R("26001"), G("26009", "26001", -300)], null); expect(e.gelesen).toBe(true); expect(e.schritte.map((s) => s.key)).toEqual(SCHRITTE.map((s) => s.key)); expect(JSON.stringify(e.schritte)).not.toMatch(/26009/); });
  it("la facture dit son Leistungszeitraum, en TT.MM.JJJJ", () => { expect(pas(ende([R("26001")]), "zuordnen").betroffen).toEqual([expect.stringMatching(/^26001, Leistung 14\.12\.2026 – 20\.12\.2026 \(/)]); });
  it("avoir partiel d'une facture payée : rattaché à SA facture, une seule fois ; aucun encaissement de plus", () => {
    const e = ende([R("26001", bezahlt), R("26002", { baustelle: "Süd" }), G("26009", "26001", -300)]);
    expect(pas(e, "gutschrift")).toMatchObject({ wirksam: null, betroffen: ["Gutschrift 26009 gehört zu Rechnung 26001: mindert das erhaltene Geld, zählt nur einmal"] }); expect(pas(e, "zahlung").betroffen).toEqual([]); expect(e.ergebnis).toMatch(/steht fest/);
  });
  it("avoir total d'une facture ouverte : plus d'argent attendu ; partiel : la facture reste ouverte", () => {
    const e = ende([R("26001"), G("26009", "26001", -1000)]); expect(pas(e, "zahlung").betroffen).toEqual([]); expect(pas(e, "gutschrift").betroffen).toContain("Rechnung 26001 ist ganz gutgeschrieben: kein Zahlungseingang mehr erwartet"); expect(e.ergebnis).toMatch(/steht fest/);
    const t = ende([R("26001"), G("26009", "26001", -300)]); expect(pas(t, "zahlung").betroffen).toHaveLength(1); expect(t.ergebnis).toMatch(/Prognose/);
  });
  it("avoir d'une autre Baustelle, ou sans facture connue : jamais attribué ici", () => { expect(pas(ende([R("26001"), R("26002", { baustelle: "Süd" }), G("26009", "26002", -300), G("26010", "", -50)]), "gutschrift").betroffen).toEqual([]); });
  it("aucun montant à l'écran", () => { expect(JSON.stringify(ende([R("26001"), G("26009", "26001", -300)]).schritte)).not.toMatch(/€|\b300\b|\b1000\b|1190/); });
  it("clé AUS : la règle n'est pas chargée ; AN : elle l'est", async () => {
    expect(finanzendeGutschriftAn(() => "an")).toBe(false); expect(finanzendeGutschriftAn(() => { throw new Error("x"); })).toBe(false);
    expect("mindern" in await finanzendeLaden({ gutschrift: () => false })).toBe(false); expect((await finanzendeLaden({ gutschrift: () => true })).mindern).toBe(gutschriftenMindern);
  });
});

describe("D17 · « 60 Fälle » montre le lauf du 22.12", () => {
  const html = (o = {}) => renderToStaticMarkup(<Rundgang profil="chefin" start="faelle" {...o} />);
  it("AUS : le lauf du 18.12, comme hier", () => { const h = html(); expect(h).toMatch(/18\.12\.2026/); expect(h).not.toMatch(/22\.12\.2026 · Fassung/); expect(h).not.toMatch(/data-rundgang-zahlen|data-lauf-grund/); });
  it("AN : date, app, Stadt et raison ; les six cas faux de l'app sont rouges", () => {
    schalterLeserSetzen(() => ({ "fix:rundgang_prueflauf_1222": "an" })); const h = html();
    expect(h).toMatch(/Prüflauf vom 22\.12\.2026 · Fassung 9be12620e6 · App: rot/); expect(h).toMatch(/90 Nächte verlangt, nur 62 gezählt/); expect(h).toContain(zahlen1222()); expect(h).not.toMatch(/18\.12\.2026, /);
    expect(Object.keys(RECETTE_1222).filter((k) => RECETTE_1222[k][0] === "r")).toEqual(["R04", "R07", "R11", "R40", "R41", "R49"]); for (const k of ["R04", "R07", "R11", "R40", "R41", "R49"]) expect(lauf1222(k).gruen).toBe(false);
  });
  it("les 60 cas, chacun une fois ; tout ce qui n'est pas vert et jouable a sa raison ; les essais E et H gardent leur lauf", () => {
    expect(Object.keys(RECETTE_1222)).toEqual(Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`));
    for (const [k, v] of Object.entries(RECETTE_1222)) if (v[0] !== "p" || v[1] !== "j") expect(v[2], k).toMatch(/\.$/);
    expect(lauf1222("E1")).toBe(null); expect(lauf1222("H1")).toBe(null); expect(lauf1222("toString")).toBe(null); expect(lauf1222("R35").gruen).toBe(null);
  });
  it("AN : « Nachweise je Lieferung » compte avec le même lauf", () => { const a = html({ start: "lieferung" }); schalterLeserSetzen(() => ({ "fix:rundgang_prueflauf_1222": "an" })); expect(html({ start: "lieferung" })).not.toBe(a); });
});
