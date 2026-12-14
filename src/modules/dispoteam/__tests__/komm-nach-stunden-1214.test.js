// AUTO-KOMM (14.12.2026) — fils de chantier de KommTeam par heures en jeu (clé autopilot:kommunikation_1214 + maîtresse).
// Clé AUS : chatZeilen rend l'ordre d'hier à l'octet. Données inventées.
import { describe, it, expect } from "vitest";
import { fadenStunden, bsStundenFn, bsNachStunden, kommAutopilotAn } from "../komm/kommNachStunden.js";
import { chatZeilen } from "../komm/kommAnsicht.js";

const faden = (id, blocks, archiviert = false) => ({ id, blocks, baustelle: "BS " + id, archiviert });
const ZEIT = (h) => new Date(Date.UTC(2026, 11, 14, h)).toISOString();

describe("kommNachStunden", () => {
  it("clé absente : AUS", () => {
    expect(kommAutopilotAn()).toBe(false);
    expect(bsStundenFn({}, [{ faden: faden("a", [1]) }])).toBeNull();
  });
  it("heures d'un fil : somme des `net` de ses blocs ; aucune → null", () => {
    expect(fadenStunden(null, faden("a", [1]))).toBeNull();
    expect(fadenStunden({}, faden("a", []))).toBeNull();
  });
  it("tri : heures décroissantes, inconnues après, stable", () => {
    const H = { a: 8, b: null, c: 16, d: 8 };
    const z = ["a", "b", "c", "d"].map((k) => ({ konvId: k }));
    expect(bsNachStunden(z, (r) => H[r.konvId]).map((r) => r.konvId)).toEqual(["c", "a", "d", "b"]);
    expect(bsNachStunden(z, null)).toBe(z);
  });
  it("chatZeilen : sans bsStunden, l'ordre d'hier ; avec, le côté Baustellen par heures", () => {
    const baustellen = [
      { faden: faden("x", [1]), u: 0, letzte: { ts: ZEIT(10), text: "a" } },
      { faden: faden("y", [2]), u: 0, letzte: { ts: ZEIT(9), text: "b" } },
    ];
    const ohne = chatZeilen({ baustellen, ich: { email: "t@x" }, jetzt: Date.parse(ZEIT(12)) }).filter((r) => r.seite === "bs").map((r) => r.konvId);
    expect(ohne).toEqual(["x", "y"]);
    const mit = chatZeilen({ baustellen, bsStunden: (r) => ({ x: 4, y: 12 })[r.konvId], ich: { email: "t@x" }, jetzt: Date.parse(ZEIT(12)) })
      .filter((r) => r.seite === "bs").map((r) => r.konvId);
    expect(mit).toEqual(["y", "x"]);
  });
});
