// 26.12.2026 · die Knöpfe in Team, zu zweit in der gebauten App gedrückt (MA-1). Hier nur, was dabei falsch war.
import { readFileSync } from "node:fs"; import { afterEach, describe, expect, it } from "vitest";
import { darfAufgabeGebenRecht } from "../../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js"; import { nachrichtZurAufgabe } from "../../../zwillingRegler/q2/nachrichtAufgabe.js"; import { todoFehler } from "../../../koordination/logic.js"; import { bisWort, fristAus, mitFrist } from "../aufgabeFrist.js";
const S = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");

describe("Knöpfe in Team", () => {
  it("« Aufgabe » zu zweit : nur, wen dispo_nachricht_senden auch annimmt", () => {
    expect(S).toContain('arten = ORDER.map((k) => TY[k].art).filter((a) => a !== "aufgabe" || darfAufgabeGebenRecht(ich.drole));');
    expect(["chefin", "teamleiter", "master"].map(darfAufgabeGebenRecht)).toEqual([true, true, true]); expect(["einsatzleiter", "lohn", "fuhrpark", ""].map(darfAufgabeGebenRecht)).toEqual([false, false, false, false]);
  });
  it("die Zeile eines Chats führt immer in den Chat, auch aus « Aktionen » heraus ; der Weg zur Akte öffnet sie danach", () => {
    expect(S).toContain("const oeffnen = (id) => { setMaAkte(null);"); expect(S).toContain("oeffnen(maZeilenId(ma[0].id)); setMaAkte(ma[0]);");
  });
  afterEach(() => schalterLeserSetzen(null));
  it("« Als Aufgabe übernehmen » : mit Terminpflicht nimmt die Koordination die Aufgabe an ; ohne sie bleibt die Aufgabe wie gestern", async () => {
    const jetzt = new Date("2026-12-26T12:00:00Z"), m = { id: "dm-1", art: "nachricht", text: "Bitte die Schlüssel holen", ts: "2026-12-26T09:00:00Z", von_name: "Cleo Probe" }, t = nachrichtZurAufgabe(m, { drole: "chefin", name: "A", vonDrole: "einsatzleiter" });
    schalterLeserSetzen(() => ({})); expect(await mitFrist(t, m, jetzt)).toBe(t);
    schalterLeserSetzen(() => ({ "koordination:frist_pflicht_auftrag": "an" })); expect(todoFehler(t)).toMatch(/K23\.9/); const neu = await mitFrist(t, m, jetzt); expect(todoFehler(neu)).toBe(null); expect(neu).toEqual({ ...t, deadline: "2027-01-02" }); expect(bisWort(neu)).toBe(", bis 02.01."); expect(bisWort(t)).toBe("");
  });
  it("der Tag aus der Nachricht, nur wenn er noch kommt", () => {
    const f = (text, ts = "2026-12-26T09:00:00Z") => fristAus({ text, ts }, new Date("2026-12-26T12:00:00Z"));
    expect(f("Morgen Plan prüfen")).toBe("2026-12-27"); expect(f("bis 30.12. Schlüssel holen")).toBe("2026-12-30"); expect(f("Morgen Plan prüfen", "2026-12-20T09:00:00Z")).toBe("2027-01-02"); expect(f("Gestern fehlte einer")).toBe("2027-01-02");
  });
  it("« Frage » : die Antwortfelder teilen ihre Klasse mit dem Knopf « Antworten » der Mitarbeiter ; nur der Knopf darf bis zum Zeigen fehlen", () => {
    const css = readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8").replace(/\/\*[^]*?\*\//g, "");
    const zu = [...css.matchAll(/([^{}]*\.km-antw[^{}]*)\{([^{}]*)\}/g)].filter((m) => /display:none/.test(m[2])).map((m) => m[1].trim());
    expect(zu).toEqual(["#komm-maquette.teamapp button.km-antw"]); expect(S).toContain('<label key={i} className="sel km-antw">');
  });
});
