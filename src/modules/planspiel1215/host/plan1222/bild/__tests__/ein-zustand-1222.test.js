// PLAN 1222 (audit AU-5.2, AU-4.1) — un seul état par lieu : l'étiquette, les « Fünf Fragen » et « Warum? » disent la même chose.
import { describe, it, expect } from "vitest";
import { karteFragen } from "../../../../lesen/karteFragen1222.js";
import { warumBahnhof } from "../../../../lesen/lernen1221.js";
import { stadtMit } from "../../profile/stadtChip.js";

const GLIED = { nr: 5, name: "Nachgewiesen", wert: 75, nenner: 75, zaehler: 75, anteil: 100, offen: 0, ueberfaellig: 0, wer: "LN-Büro", quelle: "Schichten", art: "gezaehlt", satz: "Nachgewiesen: 75 Std." };
const ORT = { id: "g5", art: "bahnhof", nr: 5, name: "Nachgewiesen", halter: [] };
const text = (r) => JSON.stringify(r);

describe("la gare 5 : un seul état", () => {
  it("lu mais pas encore jugé : « noch nicht erfasst » partout, aucune valeur d'à côté", () => {
    const r = karteFragen(ORT, { engagement: { glieder: [GLIED], engagements: [] }, lage: { wer: "LN-Management", ziel: "74,3 Std.", gemessen: "noch nicht erfasst · 82,5 Std. warten", gelesen: false, quelle: "Leistungsnachweise", verlust: 0, offen: 0, wartet: 82.5, wort: "ohne Nachweis" } });
    expect(r.fragen.map((f) => f.antwort)).toEqual(["Ziel: 74,3 Std.", "noch nicht erfasst · 82,5 Std. warten", "noch nicht erfasst", "82,5 Std. warten auf die Erfassung", "LN-Management: Leistungsnachweise"]);
    expect(r.zustaendig).toBe("LN-Management"); expect(r.frist).toBe("läuft noch"); expect(text(r)).not.toMatch(/75 Std|nichts offen|100 %/);
  });
  it("pas lu : « nicht gelesen », jamais « nichts offen »", () => {
    const r = karteFragen(ORT, { engagement: { glieder: [GLIED] }, lage: { ziel: "noch keins eingestellt", gemessen: "nicht gelesen", gelesen: false, verlust: 0, offen: 0, wartet: 0 } });
    expect(r.fragen[1].antwort).toBe("nicht gelesen"); expect(r.fragen[3].antwort).toBe("nicht gelesen"); expect(r.stunden).toBe("nicht gelesen"); expect(text(r)).not.toMatch(/75 Std|nichts offen/);
  });
  it("sans état commun (clé AUS) : la réponse d'hier", () => {
    expect(karteFragen(ORT, { engagement: { glieder: [GLIED] } }).fragen[1].antwort).toBe("75 Std.");
  });
  it("« Warum? » d'une gare sans heure jugée : ni division, ni « nicht gelesen »", () => {
    const w = text(warumBahnhof({ ...GLIED, wert: null, nichtErfasst: 82.5, satz: "Nachgewiesen: noch nicht erfasst · 82,5 Std. warten." }, null, { heute: "2026-12-22" }));
    expect(w).toContain("noch nicht erfasst"); expect(w).not.toMatch(/÷|nicht gelesen/);
  });
});
describe("l'étiquette et la fiche d'une condition ou d'un profil", () => {
  const ort = { id: "prof.projektmanager", art: "gebaeude", name: "Projektmanager", bahnhoefe: [1], bedingungen: [] }, engagement = { glieder: [{ ...GLIED, nr: 1, name: "Beauftragt", wer: "Projektmanager" }] };
  it("« 7 Fälle warten » sur la ville : la fiche ne dit plus « nichts offen »", () => {
    const r = karteFragen(ort, { engagement, schild: ["7 Fälle warten"] });
    expect(r.fragen[3].antwort).toContain("7 Fälle warten"); expect(text(r)).not.toMatch(/nichts offen|Kein Schritt offen/);
  });
  it("étiquette sans rien d'ouvert : inchangé", () => { expect(karteFragen(ort, { engagement, schild: [] })).toEqual(karteFragen(ort, { engagement })); });
});
describe("une étiquette raccourcie garde son nom (AU-4.1)", () => {
  it("les ponts : jamais un nombre tout seul", () => {
    const b = { "bed.person_regel": { name: "Person in Regel", zeilen: [["frei", "z-ok"]], kurz: "", art: "" } };
    const S = stadtMit({ chips: b, bed: {}, fiche: {} }, { schirm: { anPlatz: () => [{ titel: "x" }, { titel: "y" }], quelle: () => ({ name: "Qualifikationen", zustand: "voll", fehlt: [] }) } });
    expect(S.chips["bed.person_regel"].kurz).toBe("Person · 2 Fälle"); expect(S.chips["bed.person_regel"].knapp).toBe("Person");
  });
});
