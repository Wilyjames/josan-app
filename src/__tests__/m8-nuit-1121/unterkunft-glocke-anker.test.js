// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°159) — la cloche Unterkunft du Mitarbeiter mène au BLOC « Unterkunft »
//  du profil (ancre « mitarbeiter-unterkunft ») et l'écran y défile, en tâche de fond.
//  Clé NEUVE `notifications:ma_ziel_unterkunft_anker_1121`, AUS ; exigée EN PLUS de
//  notifications:ma_ziel_unterkunft_1121 (déjà « an » en prod) : rien ne change au déploiement.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const M = await import("../../modules/notifications/maZiel.js");
const NEU = "notifications:ma_ziel_unterkunft_anker_1121", ALT = "notifications:ma_ziel_unterkunft_1121";
const UK = { view: "unterkunft" };

afterEach(() => { _readFromFuerBank(null); vi.useRealTimers(); vi.restoreAllMocks(); });

describe("NUIT 21.11 · n°159 — cloche Unterkunft → ancre « mitarbeiter-unterkunft »", () => {
  it("les deux clés « an » : la cloche Unterkunft ouvre le Profil ET porte l'ancre du bloc", () => {
    _readFromFuerBank({ [ALT]: "an", [NEU]: "an" });
    expect(M.maZielTab(UK)).toBe("profil");
    expect(M.maZielAnker(UK)).toBe("mitarbeiter-unterkunft");
    expect(M.maZielAnker({ view: "unterkunft", anker: "mitarbeiter-unterkunft.bett" })).toBe("mitarbeiter-unterkunft.bett");
    expect(M.maZielAnker({ view: "unterkunft", anker: '"] , x[a="' })).toBe("mitarbeiter-unterkunft");
    expect(M.maZielAnker({ view: "dispo" })).toBeNull();
    expect(M.maZielAnker({ tab: "plan" })).toBeNull();
    expect(M.maZielAnker(null)).toBeNull();
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé neuve ${name} (l'ancienne « an », comme en prod) : pas d'ancre, l'onglet reste le Profil`, () => {
      _readFromFuerBank(wert === undefined ? { [ALT]: "an" } : { [ALT]: "an", [NEU]: wert });
      expect(M.maZielTab(UK)).toBe("profil");
      expect(M.maZielAnker(UK)).toBeNull();
    });

  it("clé neuve « an » mais l'ancienne éteinte : pas d'ancre (la cloche ne mène pas au Profil)", () => {
    _readFromFuerBank({ [NEU]: "an" });
    expect(M.maZielTab(UK)).toBe("heute");
    expect(M.maZielAnker(UK)).toBeNull();
  });

  it("carte illisible = AUS", async () => {
    const B = await import("../../data/backendFlag.js");
    vi.spyOn(B, "schalterAn").mockImplementation(() => { throw new Error("Karte kaputt"); });
    expect(M.maZielAnker(UK)).toBeNull();
  });

  it("le défilement attend que l'écran pose le bloc, défile UNE fois, et rend la main tout de suite", () => {
    vi.useFakeTimers();
    let essais = 0; const el = { scrollIntoView: vi.fn() };
    const doc = { querySelector: vi.fn((s) => { essais += 1; return essais >= 3 && s === '[data-anker="mitarbeiter-unterkunft"]' ? el : null; }) };
    expect(M.maAnkerSpringen("mitarbeiter-unterkunft", { doc })).toBeUndefined();
    expect(doc.querySelector, "rien de synchrone : le clic ne attend pas").not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(el.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(essais).toBe(3);
  });

  it("bloc absent : quelques essais puis rien ; une erreur du DOM ne remonte jamais ; pas d'ancre = rien", () => {
    vi.useFakeTimers();
    const doc = { querySelector: vi.fn(() => null) };
    M.maAnkerSpringen("mitarbeiter-unterkunft", { doc, versuche: 5 });
    vi.advanceTimersByTime(5000);
    expect(doc.querySelector).toHaveBeenCalledTimes(5);
    const kaputt = { querySelector: vi.fn(() => { throw new Error("DOM"); }) };
    expect(() => { M.maAnkerSpringen("mitarbeiter-unterkunft", { doc: kaputt }); vi.advanceTimersByTime(5000); }).not.toThrow();
    expect(kaputt.querySelector).toHaveBeenCalledTimes(1);
    const leer = { querySelector: vi.fn() };
    M.maAnkerSpringen(null, { doc: leer }); vi.advanceTimersByTime(1000);
    expect(leer.querySelector).not.toHaveBeenCalled();
  });

  it("l'écran : le clic de la cloche appelle le défilement APRÈS l'onglet, sans rien attendre ; le bloc porte l'ancre", () => {
    const A = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(A).toContain("setTab(maZielTab(z));{const ts=maTeamStart(z,n);if(ts)setTeamZiel(ts);}fzZielMerken(z);maAnkerSpringen(maZielAnker(z));");
    expect(A).toContain('import { maZielAnker, maAnkerSpringen } from "../modules/notifications/maZiel.js";');
    expect(A).toContain('data-anker="mitarbeiter-unterkunft"');
    expect(fs.readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8")).toContain('data-anker="mitarbeiter-unterkunft"');
  });
});
