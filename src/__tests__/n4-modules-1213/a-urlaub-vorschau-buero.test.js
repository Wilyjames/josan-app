// N4 (13.12) · app-A MOYEN — useUrlaubVorschau.js:18-22 : la carte d'Antrag ne chiffre plus le
// Rest « vorher → nachher » sans les jours de bureau. Avant : sGet(..., []) + catch muet → Rest trop haut.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { hakenReact, haken } from "./_haken.js";
vi.mock("react", async (orig) => hakenReact(await orig()));
const lecture = { mode: "ok" };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGetStand: vi.fn(async (k, fb) => lecture.mode === "ok" ? { wert: lecture.wert, gefallen: null }
    : lecture.mode === "tombe" ? { wert: fb, gefallen: new Error("Failed to fetch") } : new Promise(() => {})),
  sGet: vi.fn(async (k, fb) => fb) }));
vi.mock("../../modules/verwaltung/hooks.js", () => ({ useVerwaltung: () => KONTEN }));
const KONTEN = { laedt: false, schulungen: [], urlaubKonto: { m1: { jahr: 2026, anspruch: 30, genommen: 0, uebertrag: 0 } } };
import { useUrlaubVorschau } from "../../modules/abwesenheit/useUrlaubVorschau.js";
import { vorschauZeile, genehmigungDetails } from "../../modules/abwesenheit/urlaubGenehmigung.js";

const DATA = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Kim Bank" }] }, weeks: [] };
const A = { id: "u1", typ: "urlaub", art: "Urlaub", maId: "m1", name: "Kim Bank", status: "eingereicht", von: "2026-11-16", bis: "2026-11-17" };
// Deux jours de bureau sur le compte de m1 cette année : le Rest effectif descend.
const BUERO = [{ id: "b1", maId: "m1", name: "Kim Bank", datum: "2026-03-02", tage: 1 }, { id: "b2", maId: "m1", name: "Kim Bank", datum: "2026-03-03", tage: 1 }];

describe("useUrlaubVorschau · state:buero", () => {
  beforeEach(() => { lecture.mode = "ok"; lecture.wert = BUERO; });
  it("avant le retour de la lecture : pas de chiffre (null = « Daten laden noch »)", () => {
    lecture.mode = "jamais";
    const h = haken(() => useUrlaubVorschau(DATA, []));
    expect(h.wert(A)).toBeNull();
  });
  it("lecture tombée : « Rest nicht gelesen », jamais un Rest chiffré ni « ins Minus »", async () => {
    lecture.mode = "tombe";
    const h = haken(() => useUrlaubVorschau(DATA, []));
    const v = (await h.ruhe())(A);
    expect(v.art).toBe("nichtGelesen");
    expect(v.vorher).toBeNull();
    expect(v.insMinus).toBe(false);
    expect(vorschauZeile(v)).toMatch(/Rest nicht gelesen/);
    expect(genehmigungDetails(A, v)).toMatch(/Rest nicht gelesen/);
  });
  it("lecture tombée : un congé non décompté garde son texte (rien à chiffrer)", async () => {
    lecture.mode = "tombe";
    const h = haken(() => useUrlaubVorschau(DATA, []));
    expect((await h.ruhe())({ ...A, art: "Unbezahlt" }).art).not.toBe("nichtGelesen");
  });
  it("lecture réussie : le Rest est chiffré", async () => {
    const h = haken(() => useUrlaubVorschau(DATA, []));
    const v = (await h.ruhe())(A);
    expect(v.art).toBe("anrechenbar");
    expect(typeof v.vorher).toBe("number");
  });
});
