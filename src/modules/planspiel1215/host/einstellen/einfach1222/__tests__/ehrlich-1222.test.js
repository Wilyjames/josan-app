// AU-9.4, 9.8, 6.14 : jamais un faux « erreicht », le bon réglage devant, l'origine et le responsable, les niveaux en mots. DONNÉES INVENTÉES.
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { wegeVorn, zieleOrdnen, zieleWahr, zielStand } from "../auswahl.js";
import { rueckblick, stufenBeispiel, STUFEN_BEISPIEL } from "../stufen.js";
import { herkunftText } from "../herkunft.js";
import { wertText } from "../lage.js";

const Z = (ort, a, mehr = {}) => ({ id: `ziel.${ort}`, ort, satz: ort, profil: "unterkunft", profilText: "Unterkunft", abstandStunden: a, ...mehr });
describe("un but dit ce qui est vraiment mesuré", () => {
  const bett = [{ art: "unterkunft", konflikt: true, text: "Pension Probe: 3 Personen für 2 Plätze." }, { art: "person", konflikt: true, text: "x" }];
  it("trois personnes pour deux lits : pas « erreicht », la raison, et en tête des buts sans heures", () => {
    const [z, o] = zieleWahr([Z("bed.unterkunft", 0), Z("g4", 0)], { profil: "chefin", geteilt: bett });
    expect(zielStand(z)).toEqual({ art: "knapp", wort: "es fehlt etwas", grund: "Pension Probe: 3 Personen für 2 Plätze." });
    expect(zielStand(o).wort).toBe("erreicht"); expect(zieleOrdnen([o, z, Z("g3", 5)]).map((x) => x.ort)).toEqual(["g3", "bed.unterkunft", "g4"]);
  });
  it("aucun cas : « kein offener Fall » ; un profil qui ne voit pas ces cas : « nicht gelesen » et qui les voit", () => {
    expect(zielStand(zieleWahr([Z("bed.unterkunft", 0)], { profil: "chefin" })[0]).wort).toBe("kein offener Fall");
    expect(zielStand(zieleWahr([Z("bed.unterkunft", 0)], { profil: "unterkunft" })[0]).wort).toBe("kein offener Fall");
    expect(zielStand(zieleWahr([Z("bed.unterkunft", 0)], { profil: "fuhrpark" })[0])).toEqual({ art: "nicht", wort: "nicht gelesen", grund: "Diese Fälle sieht nur: Unterkunft." });
  });
  it("pas lu : la raison en mots", () => {
    expect(zielStand(Z("bed.system", null, { nichtGelesen: "Konten der App" })).grund).toBe("Es fehlt: Konten der App.");
    expect(zielStand(Z("bed.material", null, { nichtGelesen: "noch nicht geprüft: Material nicht bereit" })).grund).toBe("Noch nicht geprüft: Material nicht bereit.");
  });
});
describe("les réglages", () => {
  const w = (id, wert = null) => ({ regler: { id }, wert });
  it("les trois premiers : le conseil, puis l'ordre de la fiche du lieu", () => {
    const l = [w("a"), w("b", 3), w("c"), w("d")]; expect(wegeVorn(l, [{ id: "d" }, { id: "zz" }, { id: "c" }]).map((x) => x.regler.id)).toEqual(["b", "d", "c"]);
    expect(wegeVorn(l).map((x) => x.regler.id)).toEqual(["b", "a", "c"]);
  });
  it("origine, date, responsable ; rien de lu : rien", () => {
    expect(herkunftText({ art: "frist", orte: ["g3", "prof.einsatzleiter"], heute: { herkunft: { text: "Standard der App" }, seit: null } })).toBe("Standard der App · Zuständig: Einsatzleitung");
    expect(herkunftText({ art: "netz", orte: ["regler"], heute: { herkunft: { text: "Von der Leitung festgelegt" }, seit: "2026-12-22T10:00:00Z" } })).toBe("Von der Leitung festgelegt, seit 22.12.2026");
    expect(herkunftText({ art: "netz", heute: { herkunft: null } })).toBe("");
  });
  it("« Wer ist … » : retirer ou fixer la seule personne se voit", () => {
    const r = { art: "traeger", heute: { wert: ["k1"], text: "Person A" }, grenzen: { optionen: [{ wert: "k1", text: "Person A" }] } };
    expect(wertText(r, [])).toBe("automatisch, nach dem Hauptprofil"); expect(wertText({ ...r, heute: { wert: [], text: "Person A" } }, ["k1"])).toBe("Person A, fest gewählt");
  });
  it("cinq niveaux, un exemple chacun ; le délai seulement s'il est lu", () => {
    for (const n of [1, 2, 3, 4, 5]) expect(STUFEN_BEISPIEL[n].length).toBeGreaterThan(20);
    expect(stufenBeispiel(4, 24)).toContain("24 Stunden"); expect(stufenBeispiel(4)).not.toMatch(/\d/); expect(stufenBeispiel(2, 24)).not.toMatch(/24/);
    expect(rueckblick(null)).toBeNull(); expect(rueckblick({ ausgefuehrt: 14, korrigiert: 3, fehler: 0 })).toBe("In den letzten vier Wochen: 14-mal erledigt, 3-mal von Menschen korrigiert, kein Fehler.");
  });
  it("« Wenn? » : deux voisins n'ont jamais la même clé React (sinon les anciens résultats restent)", () => {
    const k = [...readFileSync("src/modules/planspiel1215/host/WennEins1222.jsx", "utf8").matchAll(/key=\{sig\}/g)]; expect(k.length).toBeLessThan(2);
  });
});
