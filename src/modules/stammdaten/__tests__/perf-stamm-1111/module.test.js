// M3.perf-stamm (11.11.2026) — les deux pièces du module : le préchargement du Büro-Personal
// (mêmes clés, même garde que BueroPersonal.jsx) et le monde du tiroir 🔗 (Lohnabzüge absents tant que non lus).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { QueryClient } from "@tanstack/react-query";

vi.mock("../../../../lib/storage.js", () => ({ sGet: vi.fn(async () => ({ "x": 1 })) }));
vi.mock("../../../lohn/buero.js", () => ({ BUERO_QK: ["lohn", "buero"], bueroRepository: { konfigListe: vi.fn(async () => ({})) } }));
vi.mock("../../../lohn/bueroPersonal.js", () => ({ DISPO_VERZEICHNIS_KEY: "state:dispoprofiles", siehtBueroPersonal: (d) => ["verwaltung", "chefin", "master"].includes(d) }));

const { stammVorladen, BUERO_PERSONAL_LESUNGEN } = await import("../../stammVorladen.js");
const { weltMitAbzuegen } = await import("../../verbundenWelt.js");
const { sGet } = await import("../../../../lib/storage.js");

describe("stammVorladen — les lectures du Büro-Personal partent au début du rendu", () => {
  it("mêmes clés TanStack que BueroPersonal.jsx (sinon deux lectures au lieu d'une)", () => {
    const quelle = fs.readFileSync("src/modules/lohn/components/BueroPersonal.jsx", "utf8");
    expect(quelle).toContain('queryKey: [...BUERO_QK, "personal-konfig"], queryFn: () => bueroRepository.konfigListe()');
    expect(quelle).toContain('queryKey: [...BUERO_QK, "dispo-verzeichnis"], queryFn: () => sGet(DISPO_VERZEICHNIS_KEY, {})');
    expect(BUERO_PERSONAL_LESUNGEN.map((q) => q.queryKey)).toEqual([["lohn", "buero", "personal-konfig"], ["lohn", "buero", "dispo-verzeichnis"]]);
  });
  it("un profil qui ne voit pas le Büro-Personal ne lit rien", async () => {
    const c = new QueryClient();
    expect(stammVorladen("einsatzleiter", c)).toBe(false);
    expect(c.getQueryCache().getAll()).toHaveLength(0);
  });
  it("Büro : deux lectures, et un second appel (re-rendu) n'en ajoute aucune", async () => {
    const c = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
    sGet.mockClear();
    expect(stammVorladen("verwaltung", c)).toBe(true);
    stammVorladen("verwaltung", c);
    await new Promise((r) => setTimeout(r, 0));
    expect(c.getQueryCache().getAll()).toHaveLength(2);
    expect(sGet).toHaveBeenCalledTimes(1);
  });
});

describe("VerbundenTiroir — les Lohnabzüge entrent dans le monde une fois lus, jamais comme un zéro non lu", () => {
  const welt = { jetzt: "2026-11-11" };
  it("en lecture : absents", () => {
    expect(weltMitAbzuegen(welt, { laedt: true, offen: [] })).toBe(welt);
    expect("lohnabzuege" in weltMitAbzuegen(welt, { laedt: true, offen: [] })).toBe(false);
  });
  it("lus : présents (la liste ouverte), le monde d'origine intact", () => {
    const offen = [{ id: "a" }];
    const w = weltMitAbzuegen(welt, { laedt: false, offen });
    expect(w.lohnabzuege).toBe(offen);
    expect(welt.lohnabzuege).toBeUndefined();
  });
});
