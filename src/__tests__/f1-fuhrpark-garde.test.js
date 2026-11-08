// LAUF 4 · fuhrpark-f1 (06.11.2026) — les bords des quatre corrections F1-1..F1-4,
// pour que chaque mutant d'une correction tombe sur un banc.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../modules/fuhrpark/repository.js";
import { fahrzeugKaskadeUmfang, fahrzeugKaskadeText } from "../modules/fuhrpark/logic.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { kostenAusFuhrpark } from "../modules/statistik/hooks.js";
import { kostenAusEreignissen } from "../modules/statistik/sammler.js";

const RECHT = { rolle: "fuhrpark" };
const basis = (extra = {}) => ({ fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-1", typ: "auto" },
  { id: "fz-2", kennzeichen: "XX-2", typ: "auto" }],
  zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [], protokolle: [], dokumente: [],
  fahrzeugAnfragen: [], einstellungen: {}, ...extra });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-01");
});
afterEach(() => vi.restoreAllMocks());

describe("F1-1 garde du lien au contrat", () => {
  it("un versicherungId d'un AUTRE véhicule n'est pas gardé (il ferait taire un vrai contrat)", async () => {
    await sSet(FUHRPARK_KEY, basis({ versicherungen: [{ id: "v2", fahrzeugId: "fz-2", von: "2026-03-01", bis: "2026-03-31", beitrag: 600 }] }));
    const neu = await fuhrparkRepository.kfzKostenSpeichern({ art: "versicherung", fahrzeugId: "fz-1", betrag: 50,
      datum: "2026-03-05", versicherungId: "v2", ...RECHT });
    expect(neu.versicherungId).toBeUndefined();
    const summe = kostenAusFuhrpark(await sGet(FUHRPARK_KEY, {})).reduce((s, p) => s + p.betrag, 0);
    expect(summe).toBe(650);
  });
  it("un versicherungId inconnu n'est pas gardé", async () => {
    await sSet(FUHRPARK_KEY, basis());
    const neu = await fuhrparkRepository.kfzKostenSpeichern({ art: "versicherung", fahrzeugId: "fz-1", betrag: 50,
      datum: "2026-03-05", versicherungId: "nix", ...RECHT });
    expect(neu.versicherungId).toBeUndefined();
  });
});

describe("F1-2 archive", () => {
  it("la fiche part en archive avec son motif ; les Ereignisse sans coût partent ; l'argent reste", async () => {
    await sSet(FUHRPARK_KEY, basis({
      ereignisse: [{ id: "e0", fahrzeugId: "fz-1", typ: "tuev", datum: "2026-02-01" },
        { id: "e1", fahrzeugId: "fz-1", typ: "panne", datum: "2026-01-10", kosten: 800 }],
      kfzKosten: [{ id: "k1", art: "leasing", fahrzeugId: "fz-1", betrag: 400, datum: "2026-01-02" }] }));
    const vorher = fahrzeugKaskadeUmfang(await sGet(FUHRPARK_KEY, {}), "fz-1");
    expect(vorher.ereignisse).toBe(1);
    expect(vorher.kostenBleiben).toBe(2);
    expect(fahrzeugKaskadeText(vorher)).toContain("2 Kosten-Posten bleiben in der Statistik");
    await fuhrparkRepository.loeschen("fz-1", "Audit", { ...RECHT, grund: "verkauft" });
    const S = await sGet(FUHRPARK_KEY, {});
    expect(S.fahrzeuge.map((f) => f.id)).toEqual(["fz-2"]);
    expect(S.ereignisse.map((e) => e.id)).toEqual(["e1"]);
    expect(S.kfzKosten.map((k) => k.id)).toEqual(["k1"]);
    expect(S.fahrzeugeArchiv).toHaveLength(1);
    expect(S.fahrzeugeArchiv[0]).toMatchObject({ id: "fz-1", kennzeichen: "XX-1", archivGrund: "verkauft", archiviertVon: "Audit" });
    expect(S.fahrzeugeArchiv[0].archiviertAm).toBeTruthy();
  });
});

describe("F1-3 mois ouvert : la police vit normalement", () => {
  const V = { id: "v1", fahrzeugId: "fz-1", versicherungsnummer: "P-1", von: "2026-03-01", bis: "2026-12-31", beitrag: 1200 };
  it("se modifie et s'efface hors mois clos", async () => {
    await sSet(FUHRPARK_KEY, basis({ versicherungen: [V] }));
    await fuhrparkRepository.versicherungSpeichern({ ...V, von: "2026-04-01", ...RECHT });
    expect((await sGet(FUHRPARK_KEY, {})).versicherungen[0].von).toBe("2026-04-01");
    await fuhrparkRepository.versicherungLoeschen({ id: "v1", grund: "audit", ...RECHT });
    expect((await sGet(FUHRPARK_KEY, {})).versicherungen).toEqual([]);
  });
  it("le refus du mois clos nomme le mois", async () => {
    await sSet(FUHRPARK_KEY, basis({ versicherungen: [{ ...V, von: "2026-01-01" }] }));
    await expect(fuhrparkRepository.versicherungLoeschen({ id: "v1", grund: "audit", ...RECHT })).rejects.toThrow(/2026-01/);
  });
});

describe("F1-4 familles", () => {
  it("panne/unfall/wartung → frei · Kfz-Reparatur ; TÜV reste steuern", () => {
    const fp = { fahrzeuge: [{ id: "f" }], ereignisse: ["panne", "unfall", "wartung", "tuev"].map((typ, i) =>
      ({ id: "e" + i, fahrzeugId: "f", typ, datum: "2026-03-01", kosten: 10 })) };
    const k = kostenAusEreignissen(fp);
    expect(k.map((p) => p.kategorie)).toEqual(["frei", "frei", "frei", "steuern"]);
    expect(k.map((p) => p.kategorieFrei || null)).toEqual(["Kfz-Reparatur", "Kfz-Reparatur", "Kfz-Reparatur", null]);
  });
});

describe("K13 bords", () => {
  const p = (extra) => kostenAusEreignissen({ fahrzeuge: [{ id: "f" }],
    ereignisse: [{ id: "e", fahrzeugId: "f", typ: "panne", kosten: 10, datum: "2026-03-01", ...extra }] })[0];
  it("an_leitung reste provisoire, erledigt est définitif, hors cycle est définitif", () => {
    expect(p({ panneStatus: "an_leitung" }).vorlaeufig).toBe(true);
    expect(p({ panneStatus: "erledigt" }).vorlaeufig).toBe(false);
    expect(p({}).vorlaeufig).toBe(false);
    expect(p({ panneStatus: "geschaetzt" }).betrag, "la somme ne change pas").toBe(10);
  });
});
