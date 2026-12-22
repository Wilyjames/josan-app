// C2-KONZEPT-RESTE P11 · 22.12.2026 — banc de planspiel:summen_1222 (concept V2, R54). Données INVENTÉES, rien n'est lu ni écrit.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/summenOrt.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { SUMMEN_ORTE, SUMMEN_SCHALTER, betragVon, imZeitraum, kraftstoffPosten, rechnungsPosten, summenAn, summenErlaubt, teilsumme } from "../summenOrt1222.js";
import { Summe, SummenBild, SummenOrt } from "../SummenOrt1222.jsx";

const HOST = resolve(__dirname, "..");
const text = (x) => renderToStaticMarkup(x).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const anfrage = (i, betrag, mehr = {}) => ({ id: `a${i}`, schichtInfo: { datum: `2026-12-${String(i).padStart(2, "0")}`, baustelle: "Bau Nord" }, beleg: { status: "eingereicht", belegBetrag: betrag }, ...mehr });
const sieben = Array.from({ length: 7 }, (_, i) => anfrage(i + 1, null));

describe("clé, lieux et droits", () => {
  it("AUS : aucun pied ; AN : les lieux de Kraftstoff et Finanzen ; la fiche dit le retour", () => {
    expect(summenAn(() => "an")).toBe(false); expect(PIEDS).toContain(PIED);
    for (const [o, teil] of Object.entries(SUMMEN_ORTE)) { expect(ZUORDNUNG.elemente[o], o).toBeTruthy(); expect(piedFuer(o, { an: () => false })).toBeNull(); expect(piedFuer(o, { an: (k) => k === SUMMEN_SCHALTER })).toEqual({ pied: PIED, props: { teil } }); }
    expect(PIED.passt("g4")).toBeNull();
    expect(readFileSync(resolve(HOST, "../../../../docs/schalter/planspiel-summen-1222.md"), "utf8")).toMatch(/\*\*Rückweg\*\*[^\n]*identique/);
  });
  it("sans le droit d'un écran qui montre ces montants : rien n'est rendu", () => {
    expect(summenErlaubt("finanzen", ["fuel"], "chefin")).toBe(false); expect(summenErlaubt("kraftstoff", ["fuel"], "kraftstoff")).toBe(true);
    expect(summenErlaubt("finanzen", ["finanzen"], "chefin")).toBe(true); expect(summenErlaubt("finanzen", ["monat", "quartal"], "material")).toBe(false);
    expect(renderToStaticMarkup(<SummenOrt teil="finanzen" rechte={["plan"]} profil="chefin" leser={{ finanzen: () => { throw new Error("lu"); } }} />)).toBe("");
  });
});

describe("R54", () => {
  it("sept tickets sans montant : total inconnu ; puis un vrai 0 € et un montant : les trois se distinguent", () => {
    const l = (x) => kraftstoffPosten({ anfragen: x });
    expect(teilsumme(l(sieben))).toMatchObject({ zustand: "unbekannt", summe: null, fehlen: 7, nullen: 0, mitBetrag: 0 });
    const t = teilsumme(l([...sieben, anfrage(8, 0), anfrage(9, 20.5)]));
    expect(t).toMatchObject({ zustand: "teilweise", summe: 20.5, fehlen: 7, nullen: 1, mitBetrag: 1, anzahl: 9 });
    expect(teilsumme(l([anfrage(8, 0), anfrage(9, 20.5)]))).toMatchObject({ zustand: "vollstaendig", summe: 20.5, nullen: 1 });
    expect(teilsumme(l([anfrage(8, 0)]))).toMatchObject({ zustand: "vollstaendig", summe: 0, nullen: 1 });
  });
  it("vide ou illisible n'est jamais 0 ; non lu reste null", () => {
    expect([null, undefined, "", "  ", "abc", true, 0, "0", 12.345].map(betragVon)).toEqual([null, null, null, null, null, null, 0, 0, 12.35]);
    expect(kraftstoffPosten(null)).toBeNull(); expect(rechnungsPosten({ stand: "" })).toBeNull();
  });
  it("un trajet payé dont le ticket manque laisse le total ouvert ; une Anfrage effacée ne compte pas", () => {
    const p = kraftstoffPosten({ anfragen: [anfrage(3, 10), anfrage(4, null, { beleg: { status: "fehlt" } }), anfrage(5, 9, { geloescht: true }), anfrage(6, null, { beleg: null })] }, { fehltBeleg: (a) => a.id === "a4" });
    expect(p.map((x) => [x.id, x.werte.summe, x.warum])).toEqual([["a3", 10, "Beleg ohne Betrag"], ["a4", null, "Beleg fehlt"]]);
    expect(teilsumme(p).zustand).toBe("teilweise");
  });
  it("factures : chacune une fois, une annulée ne compte pas, chaque somme a ses propres trous", () => {
    const p = rechnungsPosten({ rows: [{ nr: "UE-1", brutto: 100, eingB: 0, offen: 100, datum: "2026-12-01" }, { nr: "ue-1", brutto: 100 }, { nr: "UE-2", brutto: "", offen: null, eingB: 50, datum: "2026-11-01" }, { nr: "UE-3", brutto: 900, status: "Storniert" }, null, { nr: "" }] });
    expect(p.map((x) => x.id)).toEqual(["UE-1", "UE-2"]);
    expect(["summe", "eingang", "offen"].map((f) => { const t = teilsumme(p, f); return [t.zustand, t.summe, t.nullen, t.fehlen]; })).toEqual([["teilweise", 100, 0, 1], ["vollstaendig", 50, 1, 0], ["teilweise", 100, 0, 1]]);
  });
  it("période : une pièce sans date n'entre que dans « Alles » et se dit", () => {
    const p = [{ id: "1", tag: "2026-12-05" }, { id: "2", tag: "2026-03-01" }, { id: "3", tag: null }];
    expect(imZeitraum(p, "monat", "2026-12-22")).toEqual({ posten: [p[0]], ohneTag: 1 }); expect(imZeitraum(p, "jahr", "2026-12-22").posten).toHaveLength(2); expect(imZeitraum(p, "alle", "2026-12-22")).toEqual({ posten: p, ohneTag: 0 });
  });
});

describe("l'écran", () => {
  it("dit ouvert tant qu'un montant manque, montre où", () => {
    const p = kraftstoffPosten({ anfragen: [...sieben, anfrage(8, 0), anfrage(9, 20.5)] });
    const t = text(<Summe posten={p} feld="summe" titel="Kraftstoff" ein="Beleg" viele="Belege" zeigen />);
    expect(t).toContain("Gesamt noch offen. Bekannt sind 20,50 €"); expect(t).toContain("7 Beträge fehlen"); expect(t).toContain("1 Beleg wirklich 0 € eingetragen"); expect(t).toContain("Bau Nord , 07.12.2026: Beleg ohne Betrag"); expect(t).toContain("Alle 7 zeigen");
    expect(text(<Summe posten={kraftstoffPosten({ anfragen: sieben })} feld="summe" titel="K" ein="Beleg" viele="Belege" />)).toContain("Kein Betrag ist bekannt");
    expect(text(<SummenBild teil="finanzen" posten={[]} heute="2026-12-22" rechte={["finanzen"]} />)).toContain("keine Rechnungen");
  });
  it("pas de liste déroulante, pas de px sauf 1px, aucune écriture, aucune paie", () => {
    const s = ["SummenOrt1222.jsx", "summenOrt1222.js", "summenLesen1222.js"].map((f) => readFileSync(resolve(HOST, f), "utf8")).join("\n");
    expect(s).not.toMatch(/<select/); expect((s.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(s).not.toMatch(/supabase|sSet|speicher\.js|fetch\(|lohn/i);
  });
});
