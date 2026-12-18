// V2 · C2-RELECTURE (F29, lot 2, 19.12.2026) — ressourcen/kalender.js (AJOUT, clé concept:v2_ressourcen_1219).
//  · mitfahrtPruefen : une marge `pufferMin` non entière (ex. "30") était ignorée dans le contrôle mais additionnée au
//    texte (concaténation : « 1799,2 Std. ») → le texte dit la marge réellement appliquée ;
//  · verbrauchAbgleichen menge 0 → 1 : ÉCARTÉ — une réservation réelle sans quantité positive lue compte prudemment
//    pour 1 (règle du fichier, comme une quantité absente) ; jamais 0 inventé. Banc qui le fixe.
// Données fictives. À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { mitfahrtPruefen, verbrauchAbgleichen } from "../kalender.js";

describe("concept 7.8 · relecture 2", () => {
  it("Puffer als Text : Prüfung und Text verwenden dieselbe Marge (0)", () => {
    const r = mitfahrtPruefen({ fahrzeug: { id: "V-1", sitze: 3 }, fahrer: { id: "P-1", zulaessig: true }, mitfahrer: ["P-2"],
      fahrt: { abfahrt: 1000, ankunft: 1090, dienstBeginn: 1080, dienstEnde: 1500, rueckkehr: 1600 }, pufferMin: "30" });
    expect(r.zustand).toBe("nicht_moeglich");
    expect(r.gruende.join(" ")).toMatch(/Ankunft 0,2 Std\. nach Dienstbeginn/);
  });
  it("Buchung mit Menge 0 zählt vorsichtig 1 (écarté)", () => {
    const r = verbrauchAbgleichen({ echt: [{ buchungId: "B1", ressourceId: "R", engagementId: "E", segment: { von: 0, bis: 60 }, menge: 0 }] });
    expect(r.jeRessource.R).toBe(1);
  });
});
