// ============================================================
//  VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1219 : le code de la ville chargé après la vague, pour un profil
//  du bureau, une fois par page. AUS : rien (aucun minuteur, aucun import).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { codeVorladenPlanen, _codeVorladenVergessen, PLANSPIEL_VORLADEN_SCHALTER, WARTE_MS } from "../../modules/planspiel1215/host/codeVorladen1219.js";
import { BUERO_PROFILE } from "../../modules/zwillingRegler/stand.js";

const AN = () => true; const AUS = () => false;
function welt({ bereit = "complete" } = {}) {
  const uhren = []; const ruhe = []; const lauscher = [];
  const fenster = { requestIdleCallback: (f) => ruhe.push(f), addEventListener: (e, f) => lauscher.push([e, f]) };
  return { uhren, ruhe, lauscher, fenster, dok: { readyState: bereit }, uhr: (f, ms) => uhren.push([f, ms]) };
}
beforeEach(() => _codeVorladenVergessen());

describe("perf:planspiel_vorladen_1219", () => {
  it("la clé", () => {
    expect(PLANSPIEL_VORLADEN_SCHALTER).toBe("perf:planspiel_vorladen_1219");
    expect(WARTE_MS).toBe(1000);
  });

  it("AUS : rien de planifié, aucun minuteur, aucun import", () => {
    const w = welt(); const laden = vi.fn();
    expect(codeVorladenPlanen({ an: AUS, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
    expect(w.uhren).toHaveLength(0); expect(w.lauscher).toHaveLength(0); expect(laden).not.toHaveBeenCalled();
  });

  it("Planspiel AUS, ou profil hors du bureau (MA, sans compte) : rien", () => {
    for (const [spiel, profil] of [[AUS, "chefin"], [AN, "mitarbeiter"], [AN, null], [AN, "sakra"]]) {
      _codeVorladenVergessen(); const w = welt(); const laden = vi.fn();
      expect(codeVorladenPlanen({ an: AN, spiel, profil: () => profil, laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
      expect(w.uhren).toHaveLength(0); expect(laden).not.toHaveBeenCalled();
    }
  });

  it("AN, profil du bureau (droit = BUERO_PROFILE, miroir de zwilling_buero_profile) : WARTE_MS, puis repos, puis le code", async () => {
    for (const profil of BUERO_PROFILE) {
      _codeVorladenVergessen(); const w = welt(); const laden = vi.fn(() => Promise.resolve());
      expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => profil, laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(true);
      expect(w.uhren).toHaveLength(1); expect(w.uhren[0][1]).toBe(WARTE_MS); expect(laden).not.toHaveBeenCalled();
      w.uhren[0][0](); expect(w.ruhe).toHaveLength(1); expect(laden).not.toHaveBeenCalled();
      w.ruhe[0](); await Promise.resolve(); await Promise.resolve();
      expect(laden).toHaveBeenCalledTimes(1);
    }
  });

  it("document pas encore chargé : on attend « load »", () => {
    const w = welt({ bereit: "loading" });
    codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden: () => Promise.resolve(), fenster: w.fenster, dok: w.dok, uhr: w.uhr });
    expect(w.uhren).toHaveLength(0); expect(w.lauscher.map((x) => x[0])).toEqual(["load"]);
    w.lauscher[0][1](); expect(w.uhren).toHaveLength(1);
  });

  it("une fois par page ; un échec est avalé", async () => {
    const w = welt(); const laden = vi.fn(() => Promise.reject(new Error("netz")));
    expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(true);
    expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
    w.uhren[0][0](); w.ruhe[0](); await new Promise((r) => setTimeout(r, 0));
    expect(laden).toHaveBeenCalledTimes(1);
  });

  it("la clé qui lève une erreur : rien", () => {
    const w = welt();
    expect(codeVorladenPlanen({ an: () => { throw new Error("x"); }, spiel: AN, profil: () => "chefin", fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
  });

  it("hôte : tagesbericht/index.js complète une ligne existante (21 lignes), PlanspielTor ne planifie rien ; mêmes modules que l'onglet", () => {
    const idx = fs.readFileSync("src/modules/tagesbericht/index.js", "utf8");
    expect(idx.split("\n")).toHaveLength(22);   // 21 lignes + fin de fichier
    expect(idx).toContain('import { codeVorladenPlanen } from "../planspiel1215/host/codeVorladen1219.js"; codeVorladenPlanen();');
    expect(fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8")).not.toContain("codeVorladenPlanen");
    const tor = fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8");
    const mod = fs.readFileSync("src/modules/planspiel1215/host/codeVorladen1219.js", "utf8");
    for (const s of ['import("./planspiel.gen.js")', 'import("./spaet.js")']) { expect(tor).toContain(s); expect(mod).toContain(s); }
  });
});

// ============================================================
//  VITESSE 4 · 2 (décision COORD 02:38) — les lectures au CLIC sur l'onglet (avant les ≈ 4 s de démarrage de la ville).
//  PlanspielTor.jsx (épinglé) intouché : écouteur dans codeVorladen1219.js, reprise une fois dans quellen.js.
// ============================================================
import { beimKlick, heuteWieAppDaten, REITER, NOCHMAL_MS } from "../../modules/planspiel1215/host/codeVorladen1219.js";
import { quellenLesen, quellenVorziehen, _vorgezogenVergessen, VORGEZOGEN_MS, LESER } from "../../modules/planspiel1215/host/quellen.js";

const klick = (sel = "true", treffer = true) => ({ target: { closest: (s) => (treffer && s === REITER ? { getAttribute: (a) => (a === "aria-selected" ? sel : null) } : null) } });

describe("beimKlick (écouteur du geste, clé AN)", () => {
  beforeEach(() => _codeVorladenVergessen());
  it("AUS : rien ; un autre clic : rien ; l'onglet déjà ouvert : rien", async () => {
    const daten = vi.fn(async () => ({ quellenVorziehen: vi.fn() }));
    expect(beimKlick(klick("false"), { an: AUS, profil: () => "chefin", daten })).toBe(false);
    expect(beimKlick(klick("false", false), { an: AN, profil: () => "chefin", daten })).toBe(false);
    expect(beimKlick(klick("true"), { an: AN, profil: () => "chefin", daten })).toBe(false);
    expect(beimKlick({}, { an: AN, profil: () => "chefin", daten })).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(daten).not.toHaveBeenCalled();
  });
  it("AN, clic sur l'onglet fermé : quellenVorziehen avec le profil de la connexion et le « heute » de appDaten.jsx", async () => {
    const vz = vi.fn();
    expect(beimKlick(klick("false"), { an: AN, profil: () => "chefin", daten: async () => ({ quellenVorziehen: vz }) })).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(vz).toHaveBeenCalledWith({ profil: "chefin", heute: heuteWieAppDaten() });
  });
  it("module des lectures déjà chargé (préchargement) : quellenVorziehen DANS le clic, sans attendre", () => {
    const vz = vi.fn(); const daten = vi.fn();
    expect(beimKlick(klick("false"), { an: AN, profil: () => "chefin", daten, sofort: () => ({ quellenVorziehen: vz }) })).toBe(true);
    expect(vz).toHaveBeenCalledWith({ profil: "chefin", heute: heuteWieAppDaten() });   // synchrone
    expect(daten).not.toHaveBeenCalled();
  });
  it("une fois par NOCHMAL_MS (10 s) : survol puis clic = une seule lecture", () => {
    const vz = vi.fn(); let t = 1000; const o = { an: AN, profil: () => "chefin", sofort: () => ({ quellenVorziehen: vz }), jetzt: () => t };
    expect(beimKlick(klick("false"), o)).toBe(true);
    t += 300; expect(beimKlick(klick("false"), o)).toBe(false);
    t += NOCHMAL_MS; expect(beimKlick(klick("false"), o)).toBe(true);
    expect(vz).toHaveBeenCalledTimes(2);
  });
  it("écouteurs : survol, appui, focus, clic (capture, passifs) — posés seulement clé AN", () => {
    const ev = []; const dok = { readyState: "complete", addEventListener: (e, f, o) => ev.push([e, o]) };
    codeVorladenPlanen({ an: AUS, spiel: AN, profil: () => "chefin", dok, fenster: { requestIdleCallback: () => {} }, uhr: () => {} });
    expect(ev).toHaveLength(0);
    codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", dok, fenster: { requestIdleCallback: () => {} }, uhr: () => {} });
    expect(ev.map((x) => x[0])).toEqual(["pointerover", "pointerdown", "focusin", "click"]);
    for (const [, o] of ev) expect(o).toEqual({ capture: true, passive: true });
  });
  it("REITER = le bouton de l'onglet dans PlanspielTor.jsx", () => {
    expect(fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8")).toContain('data-geste="planspiel-reiter-planspiel"');
  });
});

describe("quellen.js · quellenVorziehen : la lecture déjà partie, reprise UNE fois", () => {
  beforeEach(() => _vorgezogenVergessen());
  it("sans quellenVorziehen (AUS) : quellenLesen comme hier (une nouvelle lecture à chaque appel)", async () => {
    const a = quellenLesen({ profil: "chefin", heute: "2026-12-19" }); const b = quellenLesen({ profil: "chefin", heute: "2026-12-19" });
    expect(a).not.toBe(b); await Promise.all([a, b]);
  }, 30000);
  it("même profil, même jour : la même promesse, une fois ; les mêmes données qu'une lecture neuve", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-19T09:00:00Z") });   // 26.12 : chaque lecture note son heure (leitstand.stand) ; sous charge, les deux tombaient sur deux millisecondes différentes
    try {
    const vor = quellenVorziehen({ profil: "chefin", heute: "2026-12-19" });
    const erst = quellenLesen({ profil: "chefin", heute: "2026-12-19" });
    const zweit = quellenLesen({ profil: "chefin", heute: "2026-12-19" });
    const [v, x, y] = await Promise.all([vor, erst, zweit]);
    expect(x).toBe(v);   // la lecture déjà partie, l'objet même
    expect(y).not.toBe(v);   // 2e lecture : neuve
    expect(Object.keys(x).sort()).toEqual(Object.keys(y).sort());
    expect(x).toEqual(y);
    } finally { vi.useRealTimers(); }
  }, 30000);
  it("autre profil, autre jour, lecteur injecté (bancs, relecture ciblée) : relu, et la lecture anticipée est jetée", async () => {
    quellenVorziehen({ profil: "chefin", heute: "2026-12-19" });
    expect(quellenLesen({ profil: "disposition", heute: "2026-12-19" })).not.toBe(undefined);
    const v2 = quellenVorziehen({ profil: "chefin", heute: "2026-12-19" });
    expect(await quellenLesen({ profil: "chefin", heute: "2026-12-20" })).not.toBe(await v2);
    const v3 = quellenVorziehen({ profil: "chefin", heute: "2026-12-19" });
    const leser = { soll: async () => ({ x: 1 }) };
    const r = quellenLesen({ profil: "chefin", heute: "2026-12-19", leser });
    expect(r).not.toBe(v3); expect((await r).soll).toEqual({ x: 1 });
    expect(await quellenLesen({ profil: "chefin", heute: "2026-12-19" })).toBe(await v3);   // pas prise par le lecteur injecté
  }, 30000);
  it("plus vieille que VORGEZOGEN_MS (30 s) : relue", async () => {
    expect(VORGEZOGEN_MS).toBe(30000);
    const jetzt = Date.now(); const spy = vi.spyOn(Date, "now").mockReturnValue(jetzt);
    const v = quellenVorziehen({ profil: "chefin", heute: "2026-12-19" });
    spy.mockReturnValue(jetzt + VORGEZOGEN_MS + 1);
    const r = quellenLesen({ profil: "chefin", heute: "2026-12-19" });
    spy.mockRestore();
    expect(await r).not.toBe(await v);
  }, 30000);
  it("LESER (les lecteurs d'hier) inchangés", () => { expect(Object.isFrozen(LESER)).toBe(true); });
});

describe("hôtes épinglés et partagés", () => {
  it("PlanspielTor.jsx intouché (aucune référence à cette clé) ; spaet.js : une ligne complétée (7 lignes)", () => {
    expect(fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8")).not.toMatch(/codeVorladen|quellenVorziehen|vorladen_1219/);
    const sp = fs.readFileSync("src/modules/planspiel1215/host/spaet.js", "utf8");
    expect(sp.split("\n").filter(Boolean)).toHaveLength(7);
    expect(sp).toContain('export { PlanspielAusnahmen, PlanspielEinstellen } from "./vues/VuesInnen.jsx"; export { quellenVorziehen } from "./quellen.js";');
  });
});
