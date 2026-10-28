// ============================================================
//  EXT-02b · STAT-L · 28.10.2026 — LA CONNEXION DU STATISTIKER LISAIT
//  `state:lohnsaetze` ET `state:lohnkonditionen` (test d'écran 3.4).
//
//  Depuis W4 (20261027040600), les deux clés exigent le droit nommé
//  `lohn.saetze_lesen` (Saat : administrator, geschaeftsfuehrung, lohn,
//  einsatzleiter, qualitaetsmanagement). Le Statistiker ne l'a pas : le
//  serveur refusait, la page démarrait quand même deux lectures pour rien
//  (`stammdatenLesen` → `lohnsaetzeLesen`, et `lade(...)` de l'App).
//  La statistique n'en a pas besoin : les coûts de personnel viennent de
//  `state:lohnkosten` (20261009150000), pas des taux.
//
//  RÈGLE : le catalogue des droits décide (`role_permissions`, lu au
//  démarrage ; tant qu'il n'est pas là, la Saat du serveur). Aucun droit ne
//  change. Sans profil (hors session) : comme avant.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const GELESEN = [];
vi.mock("../storage.js", async (orig) => {
  const e = await orig();
  return { ...e, sGet: async (k, ...r) => { GELESEN.push(k); return e.sGet(k, ...r); } };
});
const { setVerlaufAkteur } = await import("../verlauf.js");
const { setRechteZeilen } = await import("../rechteSpeicher.js");
const { saetzeLesbar, lohnsaetzeLesen, stammdatenLesen, lohnsaetzeVergessen } = await import("../lohnsaetze.js");

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);

beforeEach(() => { GELESEN.splice(0); setRechteZeilen([]); lohnsaetzeVergessen(); als(null); });

describe("EXT-02b · STAT-L — qui n'a pas `lohn.saetze_lesen` ne lit pas les taux", () => {
  it("le catalogue décide : sans table, la Saat du serveur ; avec table, la table", () => {
    expect(saetzeLesbar("statistiker")).toBe(false);
    for (const d of ["master", "chefin", "lohn", "einsatzleiter", "qm"]) expect(saetzeLesbar(d), d).toBe(true);
    setRechteZeilen([{ rolle: "lohn", permission: "lohn.saetze_lesen" }, { rolle: "statistiker", permission: "lohn.saetze_lesen" }]);
    expect(saetzeLesbar("statistiker"), "l'Administrator l'a donné : il lit").toBe(true);
    expect(saetzeLesbar("einsatzleiter"), "retiré dans la table : il ne lit plus").toBe(false);
  });

  it("hors session (aucun profil) : comme avant", () => {
    expect(saetzeLesbar(undefined)).toBe(true);
  });

  it("connexion du Statistiker : `stammdatenLesen` ne demande pas `state:lohnsaetze`", async () => {
    als("statistiker");
    await stammdatenLesen();
    expect(GELESEN).not.toContain("state:lohnsaetze");
    expect(GELESEN).toContain("app:stammdaten");
    expect(await lohnsaetzeLesen()).toBe(null);
  });

  it("connexion de la Lohn : elle lit, comme avant", async () => {
    als("lohn");
    await stammdatenLesen();
    expect(GELESEN).toContain("state:lohnsaetze");
  });

  it("l'App : la lecture groupée saute les deux clés de taux sans le droit", () => {
    expect(APP).toContain("if((k===LOHNSAETZE_KEY||k===LOHN_KONDITIONEN_KEY)&&!saetzeLesbar())return;const losAm=Date.now();");
  });
});
