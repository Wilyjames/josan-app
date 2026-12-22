// PLAN 1222 (audit AU-5.2, AU-3b.2) — un seul état par lieu : l'étiquette, les « Fünf Fragen » et « Warum? » disent la même chose ; et l'état commun
// n'est calculé qu'une fois tant que rien n'a changé (sinon la ville se fige).
import { describe, it, expect } from "vitest";
import { karteFragen } from "../../../../lesen/karteFragen1222.js";
import { warumBahnhof } from "../../../../lesen/lernen1221.js";
import { standSammeln, TEILE } from "../../register.js";
import { bedWahl } from "../bedWahl.js";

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
describe("l'état commun gardé", () => {
  it("rien n'a changé : le même objet ; un fait nouveau : un autre", () => {
    const app = { heute: 1 }, teil = TEILE.find((t) => typeof t.stand === "function" && t.id === "stunde"); expect(teil).toBeTruthy();
    const eins = { glieder: [1] }, zwei = { glieder: [2] }; app.stunde = eins; const a = standSammeln(app); expect(a).toBeTruthy();
    expect(standSammeln(app)).toBe(a); app.stunde = zwei; expect(standSammeln(app)).not.toBe(a);
  });
});
describe("une Schicht choisie, version courte", () => {
  it("les huit ont un mot court ; inconnue : « unbekannt », jamais « nicht nötig »", () => {
    const w = bedWahl({ fahrt: { zustand: "ok" } }); expect(Object.keys(w)).toHaveLength(8); expect(w["bed.fahrt"].kurz).toBe("gesichert"); expect(w["bed.system"].kurz).toBe("unbekannt");
  });
});
