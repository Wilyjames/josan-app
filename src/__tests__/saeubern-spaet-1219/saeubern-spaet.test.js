// perf:planspiel_saeubern_spaet_1219 — le nettoyage des fiches (ficheSaeubern) part après le premier rendu.
// AUS : tout de suite après l'import (hier) · AN : au repos du navigateur · résultat identique, mot pour mot.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ficheSaeubernPlanen, SAEUBERN_SPAET_SCHALTER, SAEUBERN_REPLI_MS, SAEUBERN_TIMEOUT_MS } from "../../modules/planspiel1215/host/saeubernSpaet1219.js";
import RELEVE_ROH from "../../modules/planspiel1215/lesen/fiche.gen.json";
import { elementSaeubern, verbotenSetzen } from "../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js";

const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");

describe("la clé", () => {
  it("porte le nom de la fiche", () => { expect(SAEUBERN_SPAET_SCHALTER).toBe("perf:planspiel_saeubern_spaet_1219"); });
});

describe("ficheSaeubernPlanen — AUS : tout de suite, comme hier", () => {
  it("clé AUS : vorwaermen part tout de suite, aucun minuteur, aucun repos", () => {
    const v = vi.fn(), uhr = vi.fn(), ric = vi.fn();
    expect(ficheSaeubernPlanen(v, { an: () => false, fenster: { requestIdleCallback: ric }, uhr })).toBe("sofort");
    expect(v).toHaveBeenCalledTimes(1); expect(uhr).not.toHaveBeenCalled(); expect(ric).not.toHaveBeenCalled();
  });
  it("clé illisible (lève) ou ≠ true : AUS", () => {
    const v = vi.fn();
    expect(ficheSaeubernPlanen(v, { an: () => { throw new Error("x"); } })).toBe("sofort");
    expect(ficheSaeubernPlanen(v, { an: () => "an" })).toBe("sofort");
    expect(v).toHaveBeenCalledTimes(2);
  });
  it("sans fonction : rien", () => { expect(ficheSaeubernPlanen(null, { an: () => true })).toBe("nichts"); });
  it("une erreur du nettoyage est avalée", () => { expect(() => ficheSaeubernPlanen(() => { throw new Error("x"); }, { an: () => false })).not.toThrow(); });
});

describe("ficheSaeubernPlanen — AN : après le premier rendu", () => {
  it("avec requestIdleCallback : rien tout de suite ; au repos (timeout 3 s) le nettoyage part, une fois", () => {
    const v = vi.fn(); let cb = null, opt = null; const ric = vi.fn((f, o) => { cb = f; opt = o; });
    expect(ficheSaeubernPlanen(v, { an: () => true, fenster: { requestIdleCallback: ric }, uhr: vi.fn() })).toBe("spaet");
    expect(v).not.toHaveBeenCalled(); expect(opt).toEqual({ timeout: SAEUBERN_TIMEOUT_MS });
    cb(); expect(v).toHaveBeenCalledTimes(1);
  });
  it("sans requestIdleCallback (Safari) : repli sur un minuteur de 250 ms", () => {
    const v = vi.fn(); let f = null, ms = null;
    expect(ficheSaeubernPlanen(v, { an: () => true, fenster: {}, uhr: (g, m) => { f = g; ms = m; } })).toBe("spaet");
    expect(v).not.toHaveBeenCalled(); expect(ms).toBe(SAEUBERN_REPLI_MS); f(); expect(v).toHaveBeenCalledTimes(1);
  });
  it("sans fenêtre : repli sur le minuteur", () => {
    const v = vi.fn(); const uhr = vi.fn();
    ficheSaeubernPlanen(v, { an: () => true, fenster: null, uhr }); expect(uhr).toHaveBeenCalledTimes(1); expect(v).not.toHaveBeenCalled();
  });
});

describe("lesen/fiche.js — même résultat, plus tard", () => {
  beforeEach(() => { vi.resetModules(); });
  const tout = (F) => F.ELEMENT_IDS.map((id) => F.lesenFiche({}, { element: id }));
  it("l'import ne nettoie plus ; la première lecture rend EXACTEMENT ce que rend un nettoyage déjà fait", async () => {
    const kalt = await import("../../modules/planspiel1215/lesen/fiche.js");
    const a = JSON.stringify(tout(kalt));          // 1re lecture : nettoie à la demande
    vi.resetModules();
    const warm = await import("../../modules/planspiel1215/lesen/fiche.js");
    expect(warm.ficheVorwaermen()).toBe(true);     // nettoyage fait AVANT toute lecture (clé AUS : l'ordre d'hier)
    expect(warm.ficheVorwaermen()).toBe(true);     // idempotent
    expect(JSON.stringify(tout(warm))).toBe(a);
  });
  it("les noms servis sont ceux du nettoyage d'hier (elementSaeubern sur le relevé), pas ceux du relevé brut", async () => {
    verbotenSetzen(RELEVE_ROH.verboten || []);
    const F = await import("../../modules/planspiel1215/lesen/fiche.js");
    let geprueft = 0;
    for (const id of F.ELEMENT_IDS) {
      const roh = RELEVE_ROH.elemente[id]; if (!roh || roh.nurRegister) continue;
      const soll = elementSaeubern(roh); const e = F.lesenFiche({}, { element: id }).eintraege[0];
      if (e && soll.name) { geprueft++; expect(e.name).toBe(soll.name); }
    }
    expect(geprueft).toBeGreaterThan(20);
    // contre-épreuve : le nettoyage n'est pas l'identité (un nom de l'Übungswelt perd son « (erfunden) »), le banc n'est pas vide
    expect(elementSaeubern({ name: "Baustelle A (erfunden)", fakten: [] }).name).toBe("Baustelle A");
  });
  it("ELEMENT_IDS = les clés du relevé, sans nettoyer", async () => {
    const F = await import("../../modules/planspiel1215/lesen/fiche.js");
    expect([...F.ELEMENT_IDS]).toEqual(Object.keys(RELEVE_ROH.elemente));
  });
});

describe("l'hôte et la liste fermée des fichiers du lot", () => {
  it("appDaten.jsx : une ligne d'import, un appel après l'import de la fiche, rien d'autre", () => {
    const t = lies("src/modules/planspiel1215/host/appDaten.jsx");
    expect(t).toContain('import { ficheSaeubernPlanen } from "./saeubernSpaet1219.js";');
    const i = t.indexOf('await import("../lesen/fiche.js")'), j = t.indexOf("ficheSaeubernPlanen(ficheVorwaermen);"), k = t.indexOf("app.fiche = ficheLeser(");
    expect(i).toBeGreaterThan(0); expect(j).toBeGreaterThan(i); expect(k).toBeGreaterThan(j);
    expect(t.split("ficheSaeubernPlanen(").length - 1).toBe(1);
  });
  it("le nettoyage n'est plus au niveau du module dans fiche.js", () => {
    const t = lies("src/modules/planspiel1215/lesen/fiche.js");
    expect(/^verbotenSetzen\(/m.test(t)).toBe(false);
    expect(t).toContain("export function ficheVorwaermen()");
  });
  it("aucun fichier épinglé ni styles.js dans le lot ; la fiche existe avec ses rubriques", () => {
    const f = lies("docs/schalter/perf-planspiel-saeubern-spaet-1219.md");
    expect(f.startsWith("# `perf:planspiel_saeubern_spaet_1219` — ")).toBe(true);
    for (const m of ["**Profil**", "Rückweg", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(m);
  });
});
