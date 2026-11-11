// P060-F1 (parcours 060, rendu par M1.r16c le 11.11.2026) = P100-07 = P010-1 :
// PWA / onglet neuf HORS LIGNE avec une session valable → la garde de
// démarrage ne renvoie jamais au formulaire (la session locale n'est pas
// effacée). La garde accepte `offline: true`, `online: false`, et lit
// `navigator.onLine` elle-même quand l'appelant ne dit rien.
import { describe, it, expect, afterEach, vi } from "vitest";
import { startWacheEntscheid } from "../../lib/startWache.js";

afterEach(() => { vi.unstubAllGlobals(); });

describe("P060-F1 · hors ligne, la garde de démarrage n'efface pas la session", () => {
  it("`offline: true` (signature proposée par le parcours 060) → pas « anmelden »", () => {
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, offline: true })).toBe("ok");
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, abgelaufen: true, offline: true })).toBe("hilfe");
  });
  it("l'appelant ne dit rien (StartWache.jsx tel quel) : la garde lit navigator.onLine", () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true })).toBe("ok");
    vi.stubGlobal("navigator", { onLine: true });
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true })).toBe("anmelden");
  });
  it("en ligne, la règle du 05.11 tient", () => {
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, offline: false })).toBe("anmelden");
    expect(startWacheEntscheid({ bootSichtbar: true, abgelaufen: true, online: true })).toBe("anmelden");
    expect(startWacheEntscheid({ bootSichtbar: true, online: true })).toBe("hilfe");
  });
});
