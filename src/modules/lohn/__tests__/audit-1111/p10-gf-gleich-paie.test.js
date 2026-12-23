// AUDIT-1111 · lot 2 ⑩ (TERRAIN ba-07, F8) — « pour la MÊME Schicht, la GF (Rentabilität) et la paie ne donnent pas le même
// Lohn » : paie 226,81 €, GF 234,80 €. Monde INVENTÉ, la Schicht du terrain : Mo 09.11.2026, 100 SI, Ist 07:05–19:02
// (10:57 h, sans pause), Grundlohn 18 €, taux 100 SI 19,50 €, VMA versé (8 €).
// CONSTAT : 213,53 (Grund) + 13,28 (ÜZ) = 226,81 = Brutto de la paie ; la paie verse EN PLUS 8,00 € de VMA (steuerfrei,
// ligne à part, A.vma) ; la GF compte ce VMA comme coût de main-d'œuvre (BEFUND LNS-005, statistik/logic.js:785) :
// 213,53 + 13,28 + 8,00 = 234,81 ≈ 234,80. Même moteur (lohnVoll → zuschlaegeFuer) ; l'écart est le VMA.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { statusWirkung, lohnVoll, normSd, vmaRegelAm, vmaTagesSatz, maByName, geldLinie, lohnSchalterLeserSetzen, RENTABILITAET_WIE_PAIE } from "../../../../lib/lohn.js";
// D14 (train 39) : ⑩ monte ÉTEINT (clé lohn:rentabilitaet_wie_paie) ; ce banc l'allume. Clé AUS : le banc s59 garde 269,50 € (inchangé).
beforeAll(() => lohnSchalterLeserSetzen((k) => k === RENTABILITAET_WIE_PAIE)); afterAll(() => lohnSchalterLeserSetzen(null));
import { vmaVertragErlaubt } from "../../../../lib/vertrag.js";
import { berechneLohnMonat } from "../../logic.js";
import { baustellenBasis, rentabilitaetCsv } from "../../../statistik/logic.js";

const MA = { id: "ma-gf", name: "P-GF-ERFUNDEN", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 18, "100 SI": 19.5 } } });
const e = { id: "gf-1", date: new Date(2026, 10, 9), name: MA.name, funktion: "100 SI", baustelle: "Baustelle Test", von: "07:00", bis: "15:00",
  net: 450, uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") };
const ist = { "gf-1": { von: "07:05", bis: "19:02", st: "ok", plan: 450 } };

// La part GF : EXACTEMENT les lignes de src/lib/geld.js (buildGeld, lohnTeileBy) pour cette Schicht.
const gfTeile = () => {
  const L = lohnVoll(SD, e, e.date, ist["gf-1"]); const vmaR = vmaRegelAm(SD, e.date);
  const vma = (vmaR.modus === "auszahlung" && L.wirk && L.wirk.lohn && vmaVertragErlaubt(maByName(SD, e.name), SD, e.date)) ? vmaTagesSatz(L.net, vmaR) : 0;
  return { L, teile: { grund: L.grund, zu: ((L.zu && L.zu.list) || []).map((z) => ({ lohnart: z.lohnart, name: z.name, eur: z.eur })), vma, vmaLohnart: vmaR.lohnart } };
};

describe("⑩ GF = paie (226,81, VMA à part) pour la Schicht du terrain", () => {
  const paie = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: {}, ist, monat: "2026-11" });
  const A = paie.rows.find((x) => x.name === MA.name);
  it("la paie : Grund 213,53, ÜZ 13,28, Brutto 226,81, VMA 8,00 à part", () => {
    expect(Math.round(A.grund * 100) / 100).toBe(213.53);
    expect(A.zuschlaege["Überstundenzuschlag"].eur).toBe(13.28);
    expect(A.bruttoGerundet).toBe(226.81);
    expect(A.vma).toBe(8);
  });
  it("le Lohn de la GF (sans VMA) = le Brutto de la paie ; le VMA de la GF = celui de la paie", () => {
    const { teile } = gfTeile();
    const r2 = (x) => Math.round(geldLinie(x) * 100);   // l'arrondi de la paie
    // une ligne par Lohnart, arrondie une fois (Décision 4) — comme la paie. NB : `L.total` brut (226,80) arrondi en bloc
    // ou au `Math.round` nu (213,525 → 213,52) perd le centime : c'est l'écart 234,80 / 234,81 du terrain.
    expect((r2(teile.grund) + teile.zu.reduce((s, z) => s + r2(z.eur), 0)) / 100).toBe(A.bruttoGerundet);
    expect(teile.vma).toBe(A.vma);
  });
  it("la ligne Lohn de la Rentabilität = Brutto + VMA de la paie (une ligne par Lohnart)", () => {
    const { teile } = gfTeile();
    const r = baustellenBasis({ einsaetze: [e], lohnTeile: { "gf-1": teile }, periode: "monat", ankerIso: "2026-11-15" });
    const row = [...r.values()].find((x) => x && x.baustelle === "Baustelle Test");
    expect(row.lohnCt).toBe(Math.round((A.bruttoGerundet + A.vma) * 100));   // 23 481 ct = 226,81 + 8,00
    // et ligne par ligne : le Lohn SANS VMA = le Brutto de la paie (226,81) ; le VMA, à part (8,00)
    const cts = [...row._lohnLinien.entries()].map(([k, eur]) => [k.split("|")[1], Math.round(geldLinie(eur) * 100)]);
    const vmaLa = String(teile.vmaLohnart);
    expect(cts.filter(([la]) => la !== vmaLa).reduce((s, [, c]) => s + c, 0)).toBe(22681);
    expect(cts.filter(([la]) => la === vmaLa).reduce((s, [, c]) => s + c, 0)).toBe(800);
  });
});
describe("⑩ la Rentabilität DIT que son Lohn inclut le VMA", () => {
  it("la ligne porte `lohnVmaCt` = 800 ct (8,00 €) à côté de `lohnCt`", () => {
    const { teile } = gfTeile();
    const row = [...baustellenBasis({ einsaetze: [e], lohnTeile: { "gf-1": teile }, periode: "monat", ankerIso: "2026-11-15" }).values()][0];
    expect([row.lohnCt, row.lohnVmaCt]).toEqual([23481, 800]);
  });
  it("sans VMA (régime « hinweis ») : 0, l'écran ne dit rien", () => {
    const { teile } = gfTeile();
    const row = [...baustellenBasis({ einsaetze: [e], lohnTeile: { "gf-1": { ...teile, vma: 0 } }, periode: "monat", ankerIso: "2026-11-15" }).values()][0];
    expect([row.lohnCt, row.lohnVmaCt]).toEqual([22681, 0]);
  });
});
describe("⑩ le CSV de la Rentabilität : « davon VMA » en dernière colonne, seulement s'il y a du VMA", () => {
  const zeile = (lohnVma) => ({ baustelle: "Baustelle Test", kunde: "K", erloes: 500, lohn: 234.81, lohnVma, kraftstoff: 0, material: 0,
    unterkunft: 0, sonstige: 0, pauschalUmlage: 0, kosten: 234.81, gewinn: 265.19, marge: 53 });
  const lignes = (res, o) => rentabilitaetCsv(res, o).trimEnd().split("\r\n").map((l) => l.split(";"));
  it("avec VMA : en-tête et lignes gagnent UNE colonne, la dernière ; les autres ne bougent pas", () => {
    const sans = lignes({ zeilen: [zeile(0)], summe: { ...zeile(0), kunde: "" } });
    const mit = lignes({ zeilen: [zeile(8)], summe: { ...zeile(8), kunde: "" } });
    expect(mit[0].slice(0, -1)).toEqual(sans[0]);
    expect(mit[0].at(-1)).toBe("davon VMA");
    expect(mit[1].slice(0, -1)).toEqual(sans[1]);
    expect(mit[1].at(-1)).toBe("8,00");
    expect(mit.at(-1)[0]).toBe("Summe");
    expect(mit.at(-1).at(-1)).toBe("8,00");
    expect(new Set(mit.map((l) => l.length)).size).toBe(1);
  });
  it("sans VMA, ou profil sans Lohn : le fichier d'hier, à l'octet", () => {
    const res = { zeilen: [zeile(0)], summe: { ...zeile(0), kunde: "" } };
    expect(rentabilitaetCsv(res).split("\r\n")[0]).toBe("Baustelle;Kunde;Erloes;Lohn;Kraftstoff;Material;Unterkunft;Sonstige;Pauschal-Umlage;Kosten;Gewinn mit Plan;Marge%");
    expect(rentabilitaetCsv({ zeilen: [zeile(8)], summe: null }, { ohneLohn: true }).split("\r\n")[0].endsWith("Marge% (ohne Lohn)")).toBe(true);
  });
});
