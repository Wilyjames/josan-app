// perf:planspiel_saeubern_spaet_1219 (hotfix prod) — AUS : le nettoyage des fiches au chargement, comme hier (octet) ;
// AN : au premier accès, ou au repos après l'ouverture du Planspiel ; la sortie est la même (deep-equal) pour tous les ids.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ficheSaeubernPlanen, SAEUBERN_REPLI_MS, SAEUBERN_TIMEOUT_MS } from "../../modules/planspiel1215/host/saeubernSpaet1219.js";

const KEY = "perf:planspiel_saeubern_spaet_1219";
const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
const zaehler = { n: 0 };
vi.mock("../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js", async (orig) => { const m = await orig(); return { ...m, elementSaeubern: (...a) => { zaehler.n++; return m.elementSaeubern(...a); } }; });
const laden = async (an) => { vi.resetModules(); zaehler.n = 0; (await import("../../lib/imLeerlauf.js")).perfStartLeserSetzen(an ? (n) => n === KEY : null); return import("../../modules/planspiel1215/lesen/fiche.js"); };

describe("ficheSaeubernPlanen (l'hôte)", () => {
  it("AUS (clé absente, illisible, ≠ true) : rien, aucun minuteur", () => {
    const v = vi.fn(), uhr = vi.fn(), ric = vi.fn();
    expect(ficheSaeubernPlanen(v, { an: () => false, fenster: { requestIdleCallback: ric }, uhr })).toBe("aus");
    expect(ficheSaeubernPlanen(v, { an: () => { throw new Error("x"); }, uhr })).toBe("aus");
    expect(ficheSaeubernPlanen(v, { an: () => "an", uhr })).toBe("aus");
    expect(v).not.toHaveBeenCalled(); expect(uhr).not.toHaveBeenCalled(); expect(ric).not.toHaveBeenCalled();
  });
  it("sans fonction : rien", () => { expect(ficheSaeubernPlanen(null, { an: () => true })).toBe("nichts"); });
  it("AN avec requestIdleCallback : rien tout de suite ; au repos (timeout 3 s) une fois", () => {
    const v = vi.fn(); let cb = null, opt = null;
    expect(ficheSaeubernPlanen(v, { an: () => true, fenster: { requestIdleCallback: (f, o) => { cb = f; opt = o; } } })).toBe("spaet");
    expect(v).not.toHaveBeenCalled(); expect(opt).toEqual({ timeout: SAEUBERN_TIMEOUT_MS }); cb(); expect(v).toHaveBeenCalledTimes(1);
  });
  it("AN sans requestIdleCallback (Safari) ou sans fenêtre : minuteur de 250 ms ; une erreur est avalée", () => {
    const v = vi.fn(() => { throw new Error("x"); }); let f = null, ms = null;
    expect(ficheSaeubernPlanen(v, { an: () => true, fenster: {}, uhr: (g, m) => { f = g; ms = m; } })).toBe("spaet");
    expect(ms).toBe(SAEUBERN_REPLI_MS); expect(() => f()).not.toThrow(); expect(v).toHaveBeenCalledTimes(1);
    const uhr = vi.fn(); ficheSaeubernPlanen(vi.fn(), { an: () => true, fenster: null, uhr }); expect(uhr).toHaveBeenCalledTimes(1);
  });
});

describe("lesen/fiche.js — AUS = hier ; AN = même sortie, plus tard", () => {
  beforeEach(() => {});
  it("AUS : le relevé est nettoyé AU CHARGEMENT (elementSaeubern appelé dès l'import), elemente est une propriété simple", async () => {
    const F = await laden(false); expect(zaehler.n).toBeGreaterThan(20); const n0 = zaehler.n;
    F.ficheVorwaermen(); expect(zaehler.n).toBe(n0);   // idempotent : rien de plus
  });
  it("AN : 0 nettoyage à l'import et à ELEMENT_IDS ; nettoyé une fois au premier accès (ficheVorwaermen ou une lecture)", async () => {
    const F = await laden(true); expect(F.ELEMENT_IDS.length).toBeGreaterThan(20); expect(zaehler.n).toBe(0);
    expect(F.ficheVorwaermen()).toBe(true); const n1 = zaehler.n; expect(n1).toBeGreaterThan(20);
    F.ficheVorwaermen(); F.lesenFiche({}, { element: F.ELEMENT_IDS[0] }); expect(zaehler.n).toBe(n1);   // mémorisé
    const G = await laden(true); G.lesenFiche({}, { element: G.ELEMENT_IDS[0] }); expect(zaehler.n).toBeGreaterThan(20);   // une lecture suffit aussi
  });
  it("pour TOUS les ids : lesenFiche AN deep-equal AUS, avec et sans ohneMaquette ; ELEMENT_IDS identiques, ordre compris ; sortie complète sans élément aussi", async () => {
    const aus = await laden(false);
    const A = { ids: [...aus.ELEMENT_IDS], mit: aus.ELEMENT_IDS.map((id) => aus.lesenFiche({}, { element: id })), ohne: aus.ELEMENT_IDS.map((id) => aus.lesenFiche({}, { element: id, ohneMaquette: true })), alle: aus.lesenFiche({}, {}) };
    const an = await laden(true);
    expect([...an.ELEMENT_IDS]).toEqual(A.ids);
    expect(an.ELEMENT_IDS.map((id) => an.lesenFiche({}, { element: id }))).toEqual(A.mit);
    expect(an.ELEMENT_IDS.map((id) => an.lesenFiche({}, { element: id, ohneMaquette: true }))).toEqual(A.ohne);
    expect(an.lesenFiche({}, {})).toEqual(A.alle);
    expect(JSON.stringify(an.lesenFiche({}, {}))).toBe(JSON.stringify(A.alle));   // octet pour octet
  });
  it("contre-épreuve : le nettoyage n'est pas l'identité (« (erfunden) » retiré), le banc n'est pas vide", async () => {
    const { elementSaeubern } = await vi.importActual("../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js");
    expect(elementSaeubern({ name: "Baustelle A (erfunden)", fakten: [] }).name).toBe("Baustelle A");
  });
});

describe("liste fermée du lot", () => {
  it("fiche.js : la branche AUS de la ligne du relevé est celle d'hier ; l'hôte appelle une fois, après l'import de la fiche", () => {
    const f = lies("src/modules/planspiel1215/lesen/fiche.js");
    expect(f).toContain(": { ...RELEVE_ROH, elemente: releveSauber() };");
    const t = lies("src/modules/planspiel1215/host/appDaten.jsx");
    const i = t.indexOf('await import("../lesen/fiche.js")'), j = t.indexOf("ficheSaeubernPlanen(ficheVorwaermen);"), k = t.indexOf("app.fiche = ficheLeser(");
    expect(i).toBeGreaterThan(0); expect(j).toBeGreaterThan(i); expect(k).toBeGreaterThan(j); expect(t.split("ficheSaeubernPlanen(").length - 1).toBe(1);
  });
  it("fichenIndex : la clé est dans l'index (union à la main) ; la fiche a ses rubriques", () => {
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[KEY]).toBe(true);
    const f = lies("docs/schalter/perf-planspiel-saeubern-spaet-1219.md");
    expect(f.startsWith("# `perf:planspiel_saeubern_spaet_1219` — ")).toBe(true);
    for (const m of ["**Profil**", "Rückweg", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(m);
  });
});
