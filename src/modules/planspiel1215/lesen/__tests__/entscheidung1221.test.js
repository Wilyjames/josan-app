// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P2 — lesen/entscheidung1221.js (concept V2 ch. 14). Lecteur pur, données INVENTÉES ;
//  la règle des gestes est celle de l'hôte (planspielTor : inventaire des gestes + gestes humains de la V2), injectée comme par l'hôte.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenEntscheidung1221, hebelAus, stufenNormal, stufeSatz, LEBENSZYKLUS, ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID } from "../entscheidung1221.js";
import { engagementsAus } from "../engagement1221.js";
import { ANSICHTEN, planspielTor as torPruefen } from "../../host/entscheidung1221.js";
import { ALLE_PROFILE, ansichtenVon } from "../../../../lib/roles.js";

const posten = (o) => ({ iso: "2026-12-17", baustelle: "Probestrecke Nord", block: 0, von: "22:00", bis: "06:00", stunden: 8, funktion: "SAKRA", besetzt: true, bestaetigt: true, ...o });
const ENG = { engagements: engagementsAus([posten({ besetzt: false, bestaetigt: false, funktion: "Sipo" }), posten({ bestaetigt: false }), posten({ baustelle: "Probestrecke Süd" })], { heute: "2026-12-16" }) };

describe("ch. 14 · décider et exécuter depuis le Planspiel", () => {
  it("clés littérales ; null sans quellen", () => {
    expect(ENTSCHEIDUNG_SCHALTER).toBe("planspiel:konzept_entscheidung_1221");
    expect(ENTSCHEIDUNG_DOSSIER_ID).toBe("konzept.entscheidung");
    expect(lesenEntscheidung1221(null)).toBe(null);
  });
  it("seules les Einsatzzusagen non « bereit » deviennent des cas ; un levier par condition ouverte, vers un écran EXISTANT", () => {
    const r = lesenEntscheidung1221({ engagement: ENG, tor: torPruefen, karte: {}, recht: true }, { profil: "chefin", heute: "2026-12-16" });
    expect(r.faelle).toHaveLength(1);
    const f = r.faelle[0];
    expect(f.team.art).toBe("verhindert");
    const ids = f.hebel.map((h) => h.id);
    expect(ids).toEqual(expect.arrayContaining(["besetzen", "tausch", "nachfassen", "fahrzeug", "material", "unterkunft"]));
    for (const h of f.hebel) expect(["plan", "unbest", "fzzuord", "material", "unterkunft", "durchfuehrung", "ln"]).toContain(h.ansicht);
  });
  it("h94 : chaque levier ouvre un écran que la coque connaît (« fuhrpark » n'en est pas un), et l'hôte le laisse passer", () => {
    const f = lesenEntscheidung1221({ engagement: ENG, tor: torPruefen, karte: {}, recht: true }).faelle[0];
    const gibtEs = new Set(ALLE_PROFILE.flatMap((p) => ansichtenVon(p)));
    expect(gibtEs.has("fuhrpark")).toBe(false);
    for (const h of f.hebel) { expect(gibtEs.has(h.ansicht)).toBe(true); expect(ANSICHTEN).toContain(h.ansicht); }
    expect(f.hebel.find((h) => h.id === "fahrzeug").ansicht).toBe("fzzuord");
    expect(ansichtenVon("fuhrpark")).toContain("fzzuord");
  });
  it("14.6 : ce qui est permis vient de la vraie règle (Tausch = Mensch ; aufgabe = Mensch ; geste serveur = Server)", () => {
    const f = lesenEntscheidung1221({ engagement: ENG, tor: torPruefen, karte: {}, recht: true }).faelle[0];
    const by = Object.fromEntries(f.hebel.map((h) => [h.id, h]));
    expect(by.tausch.modus).toBe("mensch"); expect(by.tausch.modusWort).toBe("nur ein Mensch");
    expect(by.besetzen.modus).toBe("mensch");
    expect(by.unterkunft.modus).toBe("server");
  });
  it("sans règle injectée : « nicht geprüft », jamais un permis inventé", () => {
    const h = hebelAus(ENG.engagements[0], {});
    expect(h.every((x) => x.modus === null && x.modusWort === "nicht geprüft")).toBe(true);
  });
  it("14.2–14.7 : cycle de vie en six étapes, validation juste avant, reprise, Handlung ≠ Ergebnis", () => {
    expect(LEBENSZYKLUS.map((x) => x.id)).toEqual(["entwurf", "vorpruefung", "entschieden", "pruefung_vorher", "ausgefuehrt", "ergebnis"]);
    expect(LEBENSZYKLUS[3].satz).toMatch(/Direkt vor jedem Schritt prüft die App Rechte und echte Verfügbarkeit/);
    expect(LEBENSZYKLUS[4].satz).toMatch(/wieder aufgenommen oder korrigiert/);
    const r = lesenEntscheidung1221({ engagement: ENG });
    expect(r.ergebnisSatz).toMatch(/^Handlung ≠ Ergebnis/);
  });
  it("14.5 : niveau observé — lu ou « nicht gelesen », jamais inventé", () => {
    expect(stufenNormal({ plan: 4, res: 2 })).toEqual({ plan: 4, res: 2 });
    expect(stufenNormal({ stufen: [{ domaene: "plan", stufe: 3 }] })).toEqual({ plan: 3 });
    expect(stufenNormal(null)).toBe(null);
    expect(stufeSatz("plan", { plan: 4 }).satz).toMatch(/^Stufe 4 für „plan“: Josan macht es selbst/);
    expect(stufeSatz("plan", null).satz).toMatch(/nicht gelesen/);
  });
  it("Einsatzzusagen absentes (P1 AUS) : dit « aus », aucun cas", () => {
    const r = lesenEntscheidung1221({ engagement: null });
    expect(r.einsatzzusagen).toBe("aus"); expect(r.faelle).toEqual([]);
  });
});
