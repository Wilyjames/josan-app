// ============================================================
//  AUDIT §19 G1 · G2 · G4 · G5 (18.12.2026, fenêtre DOSSIER) — docs/plan-1217/audit/AUDIT-19.md.
//   G1 · UNE SOURCE DES DIX DÉCISIONS : chaque valeur d'ARBITRAGE (zeit/glossar.js) est confrontée au comportement du code qui
//        l'applique. Aucun moteur n'est recâblé (moteurs aktiviert) : une divergence future (constante OU code) devient rouge ici.
//   G2 · les pointeurs du glossaire corrigés (LV, Verlauf, Resilienz) mènent au code qui porte le sens du concept 19.2.
//   G4 · Journée-personne : fonction voisine personentagStunde (« Uhrzeit nicht geprüft ») ; gemeinsameTage = même objet qu'avant.
//   G5 · Soll / Ist : messwertLuecken dit ce qu'une mesure ne dit pas (période, source) ; messwert lui-même inchangé.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ARBITRAGE, GLOSSAR } from "../glossar.js";
import { gewinnMarginal } from "../zahlen.js";
import { quelleBewerten } from "../zeitachse.js";
import { messwert, messText, messwertLuecken, gemeinsameTage, personentagStunde, stundenEinmal } from "../../l0/index.js";
import { schichtSegment } from "../../kern/zeit.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const N = schichtSegment("2026-12-14", "22:00", "06:00");

describe("G1 · ARBITRAGE ⇔ le code qui l'applique", () => {
  it("unteilbar : sans `teilbar`, lever une cause sur deux ne rend aucune heure ; avec teilbar: true, oui", () => {
    expect(ARBITRAGE.unteilbar).toBe(true);
    const ursachen = [{ postenId: "p", ursache: "a", segment: schichtSegment("2026-12-14", "22:00", "02:00") }, { postenId: "p", ursache: "b", segment: schichtSegment("2026-12-15", "02:00", "06:00") }];
    expect(stundenEinmal([{ id: "p", segment: N }], ursachen).gewinn.a).toBe(0);
    expect(stundenEinmal([{ id: "p", segment: N, teilbar: true }], ursachen).gewinn.a).toBeGreaterThan(0);
  });
  it("bestaetigteSchichtSchuetzen : une variante qui retire des heures fermes est écartée", () => {
    expect(ARBITRAGE.bestaetigteSchichtSchuetzen).toBe(true);
    const rechne = (a) => (a.includes("x") ? { A: { bereit: 8, fest: 8 }, B: { bereit: 16 } } : { A: { bereit: 16, fest: 16 }, B: { bereit: 0 } });
    const r = gewinnMarginal(rechne, [], "x");
    expect(r.verworfen).toBe(true);
    expect(r.grund).toMatch(/^Feste Stunden gehen verloren/);
  });
  it("maxAlter : null ⇒ jamais « veraltet » automatique ; une limite donnée ⇒ « veraltet »", () => {
    expect(ARBITRAGE.maxAlter).toBeNull();
    expect(quelleBewerten({ name: "q", gelesen: true, stand: 0, maxAlter: ARBITRAGE.maxAlter }, 10_000).zustand).toBe("gelesen");
    expect(quelleBewerten({ name: "q", gelesen: true, stand: 0, maxAlter: 60 }, 10_000).zustand).toBe("veraltet");
  });
  it("preise : un prix absent reste « nicht gemessen », jamais 0", () => {
    expect(ARBITRAGE.preise).toMatch(/nicht gemessen/);
    expect(messText(messwert({ wert: null, einheit: "€" }))).toBe("nicht gemessen");
  });
  it("erstesBild : lu par la liste FERMÉE du lot F10 (schale/erstesBild.js, l'enveloppe schale/startWahl.js ; clé concept:v2_erstes_bild_1219 AUS) — un autre lecteur demande de mettre à jour l'audit", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (n === "node_modules" || n === "__tests__") return []; return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : []; });
    const leser = alle(SRC).filter((p) => !p.endsWith("v2/zeit/glossar.js") && !p.endsWith("lib/woche.js") && readFileSync(p, "utf8").includes("erstesBild"));
    expect(leser.map((p) => p.slice(SRC.length).split("\\").join("/")).sort()).toEqual(["modules/schale/erstesBild.js", "modules/schale/startWahl.js"]);   // F10 (C3, 19.12) : avant, []
  });
});

describe("G2 · pointeurs du glossaire", () => {
  it("LV, Verlauf, Resilienz mènent au code qui porte le sens", () => {
    const code = Object.fromEntries(GLOSSAR.map((g) => [g.begriff, g.code]));
    expect([code.LV, code.Verlauf, code.Resilienz]).toEqual(["modell/lv.js#pruefeLvPosition", "dossier/entscheidung.js#uebergang", "resilienz/fragilitaet.js#entfernen"]);
  });
});

describe("G4 · Journée-personne : l'heure reste à vérifier", () => {
  it("gemeinsameTage rend exactement le même objet qu'avant (aucun champ ajouté) ; la fonction voisine dit l'heure non vérifiée", () => {
    const frei = { X: ["2026-12-14"], Y: ["2026-12-14"] };
    const r = gemeinsameTage({ tage: ["2026-12-14", "2026-12-15"], personen: 2, frei });
    expect(JSON.stringify(r)).toBe(JSON.stringify({ personentage: 2, jeTag: [{ tag: "2026-12-14", frei: 2 }, { tag: "2026-12-15", frei: 0 }], gemeinsam: ["2026-12-14"], stundenGefragt: 16, stundenBereit: 16, machbar: true }));
    expect(personentagStunde(r)).toEqual({ stundeGeprueft: false, stundeText: "Tag frei, Uhrzeit nicht geprüft" });
    expect(personentagStunde(gemeinsameTage({ tage: ["2026-12-15"], personen: 2, frei }))).toEqual({ stundeGeprueft: false, stundeText: "Uhrzeit nicht geprüft" });
  });
});

describe("G5 · Soll / Ist : période et source", () => {
  it("messwertLuecken dit ce qui manque ; messwert inchangé", () => {
    expect(messwertLuecken(messwert({ wert: 7.5, einheit: "Std." }))).toEqual(["Zeitraum", "Quelle"]);
    expect(messwertLuecken(messwert({ wert: 7.5, einheit: "Std.", quelle: "Wochenplan", fenster: { von: 0, bis: 1 } }))).toEqual([]);
    expect(messwertLuecken(null)).toEqual(["Einheit", "Zeitraum", "Quelle"]);
    expect(messwert({ wert: 7.5, einheit: "Std." })).toEqual({ wert: 7.5, einheit: "Std.", art: "gemessen", quelle: null, fenster: null });
  });
});
