// PLANSPIEL-2 · AUDIT C2 — lesen/quellenStand.js : les 6 états de source (E4, CV:931, CV:949-956). Données INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { lesenQuellenStand, ZUSTAENDE, AUDIT_PLANSPIEL_SCHALTER } from "../quellenStand.js";
import { regelLeserDirekt, regelPaie, regelUi } from "../../__tests__/planspiel-1215-garde/_regeln.js";

const JETZT = "2026-12-18T08:00:00Z";
const L = (quelle, ergebnis, gelesenAm = "2026-12-18T07:55:00Z", extra = {}) => ({ quelle, ergebnis, gelesenAm, ...extra });

describe("C2 · états de source", () => {
  it("clé AUS ; non lu → aucune pastille", () => {
    expect(AUDIT_PLANSPIEL_SCHALTER).toBe("planspiel:audit_1218");
    expect(lesenQuellenStand({}, { jetzt: JETZT }).gesamt).toEqual({ aktuell: null, text: "Quellen nicht gelesen" });
  });
  it("les 6 états, chacun avec mot et icône", () => {
    const r = lesenQuellenStand({ lesungen: [
      L("a", "voll", undefined, { leer: true }), L("b", "teil"), L("c", "fehler", "2026-12-18T06:00:00Z"), L("d", "voll", "2026-12-18T06:00:00Z", { maxAlterMinuten: 30 }),
      L("e", "widerspruch"), L("f", "verweigert", "2026-12-18T07:00:00Z", { titel: "Lohn" })] }, { jetzt: JETZT });
    expect(r.eintraege.map((x) => x.zustand)).toEqual(["vollstaendig", "teilweise", "nicht_gelesen", "veraltet", "widerspruechlich", "nicht_erlaubt"]);
    for (const x of r.eintraege) { expect(x.wort).toBe(ZUSTAENDE[x.zustand].wort); expect(x.zeichen).toBeTruthy(); }
    expect(r.eintraege[0].grund).toBe("gelesen, leer");
    expect(r.eintraege[0].stand).toBe("Stand 18.12. 08:55");
    expect(r.eintraege[2].grund).toBe("zuletzt gelesen: Stand 18.12. 07:00 · neu lesen");
    expect(r.eintraege[5]).toMatchObject({ stand: null, grund: null });
  });
  it("jamais « aktuell » global ; source critique vieille → « Nicht aktuell »", () => {
    const gut = lesenQuellenStand({ lesungen: [L("a", "voll", undefined, { kritisch: true })] }, { jetzt: JETZT });
    expect(gut.gesamt.aktuell).toBeNull();
    const alt = lesenQuellenStand({ lesungen: [L("plan", "voll", "2026-12-18T06:00:00Z", { kritisch: true, maxAlterMinuten: 15, titel: "Wochenplan" }), L("x", "voll")] }, { jetzt: JETZT });
    expect(alt.gesamt).toEqual({ aktuell: false, text: "Nicht aktuell: Wochenplan" });
    const ohneJetzt = lesenQuellenStand({ lesungen: [L("plan", "voll", "2026-12-18T06:00:00Z", { maxAlterMinuten: 15 })] });
    expect(ohneJetzt.eintraege[0].zustand).toBe("vollstaendig");
  });
  it("garde H4 : pur, sans paie ni écran", () => {
    const d = "src/modules/planspiel1215/lesen/quellenStand.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(regelUi(d, src)).toEqual([]);
  });
});
