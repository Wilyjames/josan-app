// 23.12.2026 · A5 — le clic d'une cloche du bureau se juge sur le menu réel de la personne. Avant : dix clics sur dix (mesurés) sur « Finanzen » ou « Monat ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { sicheresZiel } from "../logic.js";
import { maTeamStart } from "../maZiel.js";
import { hinweisZiel } from "../../maTeamB1/chatsZeilen.js";
import { ansichtenVon } from "../../../lib/roles.js";

const ziel = (drole, view, plus = []) => sicheresZiel({ ziel: { view, x: 1 } }, { art: "dispo", drole, menu: [...ansichtenVon(drole), ...plus] });
describe("A5 · cible d'une cloche du bureau", () => {
  it("une vue ajoutée au menu s'ouvre", () => {
    for (const [d, v] of [["chefin", "tagesberichte_team"], ["einsatzleiter", "tagesbericht"], ["einsatzleiter", "mein_zwilling"], ["lohn", "tagesbericht"]])
      expect(ziel(d, v, [v])).toEqual({ view: v, x: 1 });
  });
  it("absente du menu, elle ne s'ouvre pas : aucun droit élargi", () => {
    expect(ziel("lohn", "tagesberichte_team").view).not.toBe("tagesberichte_team");
    expect(sicheresZiel({ ziel: { view: "finanzen" } }, { art: "dispo", drole: "chefin", menu: ["plan"] }).view).toBe("plan");
  });
  it("« kraftstoff » mène à l'écran Kraftstoff, « notifications » aux Aufgaben, seulement s'ils sont au menu", () => {
    expect(ziel("kraftstoff", "kraftstoff").view).toBe("fuel");
    expect(ziel("chefin", "kraftstoff").view).toBe("fuel");
    expect(ziel("chefin", "notifications").view).toBe("todos");
    expect(sicheresZiel({ ziel: { view: "kraftstoff" } }, { art: "dispo", drole: "chefin", menu: ["plan"] }).view).toBe("plan");
  });
  it("« Neuer Aushang » nomme le Brett, au bureau et chez le Mitarbeiter ; les autres avis restent inchangés", () => {
    const wer = { art: "dispo", drole: "chefin", menu: ["msgs", "plan"] };
    for (const typ of ["anschlag", "anschlag_erinnerung", "anschlag_geaendert"]) {
      expect(sicheresZiel({ typ, ziel: { view: "msgs" } }, wer)).toEqual({ view: "msgs", konvId: "brett" });
      expect(maTeamStart({ tab: "chat" }, { typ })).toEqual({ brett: true });
      expect(hinweisZiel({ typ, ziel: { tab: "chat" } })).toEqual({ team: { art: "brett" } });
    }
    expect(sicheresZiel({ typ: "nachricht", ziel: { view: "msgs" } }, wer)).toEqual({ view: "msgs" });
  });
  it("« dokumente » et « diagnose » : l'écran voisin de qui ne les a pas ; qui les a y va", () => {
    expect(ziel("lohn", "dokumente").view).toBe("plan");
    expect(ziel("einsatzleiter", "dokumente").view).toBe("plan");
    expect(ziel("verwaltung", "dokumente").view).toBe("dokumente");
    expect(ziel("chefin", "diagnose").view).toBe("verlauf");
    expect(ziel("master", "diagnose").view).toBe("diagnose");
  });
  it("sans menu donné, la matrice décide comme avant ; l'app passe le menu", () => {
    expect(sicheresZiel({ ziel: { view: "plan" } }, { art: "dispo", drole: "chefin" })).toEqual({ view: "plan" });
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain('sicheresZiel(n,{art:"dispo",drole,menu:allow})');
  });
});
