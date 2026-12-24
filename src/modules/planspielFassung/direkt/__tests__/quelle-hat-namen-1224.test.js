// JUMEAU-1 · 24.12.2026 (J1-56) — une source tombée dit son nom : chaque clé qu'un Teil déclare lire a un mot humain, jamais « Weitere Angaben ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wortFuer } from "../gefallen.js";

describe("chaque clé lue par un Teil a un nom", () => {
  it("aucune clé déclarée (schluessel, kopieSelbst) sans mot", async () => {
    const dir = "src/modules/planspielFassung/direkt/teile", ohne = {};
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".js"))) {
      const t = (await import("../teile/" + f)).teil; if (!t) continue;
      for (const k of [...(t.schluessel || []), ...(t.kopieSelbst || [])]) if (typeof k === "string" && !wortFuer("app_state#" + k)) (ohne[k] = ohne[k] || []).push(t.name);
    }
    expect(ohne, "clé sans mot : l'ajouter dans gefallen.js (EIGENE)").toEqual({});
  }, 60000);
  it("les mots ajoutés le 24.12.", () => {
    expect(wortFuer("app_state#state:distanzmatrix")).toBe("Gemessene Strecken");
    expect(wortFuer("app_state#state:wa")).toBe("Versand des Wochenplans");
    expect(wortFuer("app_state#plan:week:21.12-27.12.26")).toBe("Wochenplan");
  });
});
