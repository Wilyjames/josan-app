// HOTFIX iOS < 16.4 (18.12) — sicht.js NIE sans lookbehind : un lookbehind au niveau module est une SyntaxError sur un
// ancien Safari → écran blanc (le morceau partagé ne charge pas). Banc d'égalité : l'ancienne expression (construite ici,
// dans Node) et la nouvelle (lue dans sicht.js) disent la même chose sur un jeu de chaînes (bords, Unicode, montants).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const ALT = new RegExp("(?<" + "!\\p{L})(krank(?!\\p{L})|krankmeld|krankschreib|erkrank|arbeitsunfähig|arzt|ärzt|attest|diagnos|gesundheitl|urlaub|elternzeit|mutterschutz|lohn|gehalt|abrechnung|stundensatz|zuschlag)|\\d[\\d.,]*\\s?(€|euro(?!\\p{L})|eur(?!\\p{L}))|€", "iu");
const QUELLE = fs.readFileSync(path.resolve(__dirname, "../sicht.js"), "utf8");
const zeile = QUELLE.split("\n").find((z) => z.startsWith("const NIE = "));
const NEU = (() => { const m = zeile.match(/^const NIE = \/(.*)\/([a-z]*);/); return new RegExp(m[1], m[2]); })();

const W = ["krank", "Krank", "KRANK", "krankmeldung", "Krankschreibung", "erkrankt", "arbeitsunfähig", "Arzt", "Ärztin", "Attest", "Diagnose", "gesundheitlich",
  "Urlaub", "Elternzeit", "Mutterschutz", "Lohn", "Gehalt", "Abrechnung", "Stundensatz", "Zuschlag"];
const VOR = ["", " ", "-", "_", "1", ".", "(", "«", "a", "Ä", "é", "ß", "ü", "x", "Über", "Schicht ", "\n", "Krankheit"];
const NACH = ["", " ", "heit", "e", ".", "-", "s", "ä", "1", "en", " :"];
const SONST = ["12 €", "12€", "1.200,50 €", "3 Euro", "3 euro", "3 Euros", "3 Eurostar", "4 EUR", "4 eur", "4 eure", "4EUR", "€", "Betrag nicht freigegeben",
  "Stunden", "Schicht ok", "", "Bank", "Elternabend", "Planlohn", "Vorlohn", "Zuschläge", "abwesend", "Anlohnung", "Gehaltsband", "Merkrank", "krankenhaus", "Krankenwagen",
  "Ärzte", "Kunstarzt", "Urlaubsantrag", "Diagnostik", "Ölwechsel", "Lohnwärts"];

describe("sicht.js NIE sans lookbehind", () => {
  it("aucun lookbehind dans la ligne", () => {
    expect(zeile).toBeTruthy();
    expect(zeile).not.toMatch(/\(\?<[!=]/);
  });
  it("même verdict que l'ancienne expression sur chaque chaîne", () => {
    const faelle = [...SONST];
    for (const w of W) for (const v of VOR) for (const n of NACH) faelle.push(`${v}${w}${n}`);
    const abw = faelle.filter((s) => ALT.test(s) !== NEU.test(s));
    expect(abw).toEqual([]);
    expect(faelle.length).toBeGreaterThan(3000);
    expect(faelle.filter((s) => NEU.test(s)).length).toBeGreaterThan(100);   // le jeu contient des « oui » et des « non »
    expect(faelle.filter((s) => !NEU.test(s)).length).toBeGreaterThan(100);
  });
});
