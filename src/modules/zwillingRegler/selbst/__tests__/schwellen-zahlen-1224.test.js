// Z4 (24.12.2026) — zwilling:schwellen_admin_1224 : les bornes, et les phrases qui suivent la valeur réglée. Données inventées. Les gestes : schwellen-zahlen-1224-browser.test.js.
import { describe, expect, it } from "vitest";
import { grenzenVon } from "../schwellenZahlen.js";
import { naechsteStufe, verlaufGruppen } from "../../reglerPremium/modell.js";
import { aufstiegVon } from "../../../planspiel1215/host/plan1222/ville-autopilot/aufstieg.js";

it("Stufe 4 jamais sous Stufe 3, 1 à 500", () => { const z = [{ schluessel: "stufe3_faelle", wert: 10 }, { schluessel: "stufe4_faelle", wert: 30 }]; expect([grenzenVon("stufe3_faelle", z), grenzenVon("stufe4_faelle", z), grenzenVon("stufe5_faelle", z)]).toEqual([[1, 30], [10, 500], [1, 500]]); });
describe("les phrases suivent la valeur réglée", () => {
  const z = (mehr = {}, stufe = 2) => ({ id: "x", e: "Aktion", d: "einsatz", art: "aktion", stufe, grenze: 4, verlauf: { ausgefuehrt: 8, korrigiert: 0, fehler: 0, erlaubt: 2, ...mehr } });
  it("rien de dit : 10 et 30 comme hier ; dit : les nombres du serveur", () => {
    expect(naechsteStufe(z()).text).toBe("Für Stufe 3: noch 2 Läufe."); expect(naechsteStufe(z({ faelle_3: 12, faelle_4: 40 })).text).toBe("Für Stufe 3: noch 4 Läufe."); expect(naechsteStufe(z({ faelle_3: 12, faelle_4: 40 }, 3)).text).toContain("noch 32 Läufe");
    expect(aufstiegVon(z()).bedingungen[0].name).toBe("Mindestens 10 Ausführungen"); expect(aufstiegVon(z({ faelle_3: 12, faelle_4: 40 })).bedingungen[0]).toMatchObject({ name: "Mindestens 12 Ausführungen", zustand: "offen" });
    expect(aufstiegVon(z({ faelle_3: 1, faelle_4: 1 })).bedingungen[0]).toMatchObject({ name: "Mindestens 1 Ausführung", zustand: "ok" });
  });
  it("le Verlauf nomme le réglage", () => { const g = verlaufGruppen([{ art: "autonomie", ziel: "zahl:stufe4_faelle", vorher: { titel: "30 Fälle" }, nachher: { titel: "25 Fälle" }, am: "2026-12-24T09:00:00Z" }], { heute: "2026-12-24" });
    expect(JSON.stringify(g)).toContain("Ab wie vielen Fällen: Stufe 4"); expect(JSON.stringify(g)).toContain("25 Fälle"); });
});
