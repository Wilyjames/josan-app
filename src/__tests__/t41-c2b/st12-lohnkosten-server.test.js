// ============================================================
//  ST-12 (train 41, C2b Statistik) — côté client de la fonction serveur `lohnkosten_je_baustelle(p_monat, p_demo)`.
//  Interrupteur `statistik:lohnkosten_server` (fiche docs/schalter/statistik-lohnkosten-server.md).
//  La fonction (SQL de M1.a3-sql, posé par M4) rend { baustelle, summe_ct } par chantier pour UN mois.
//  0 ligne = « ? » (pas mesuré, jamais zéro) ; un refus remonte ; AUS = la clé state:lohnkosten, comme avant.
//  DONNÉES INVENTÉES. Aucun appel réseau : `rpc` est une doublure.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { LOHNKOSTEN_KEY, LOHNKOSTEN_SERVER_SCHALTER, lohnkostenServerAn, lohnkostenLaden, serverMonate, serverZeilenAgregat }
  from "../../modules/statistik/lohnkosten.js";

const KEY_OKT = "2026-10";
const DEPOT = { [KEY_OKT]: { "B02 Mannheim": 100000, _ts: "2026-10-31T10:00:00.000Z" }, "2026-W44": { "B02 Mannheim": 25000 } };
const aufrufe = [];
const rpcMit = (antwort) => async (name, args) => { aufrufe.push({ name, args }); return typeof antwort === "function" ? antwort(args) : antwort; };

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  aufrufe.length = 0;
  await sSet(LOHNKOSTEN_KEY, DEPOT);
});
afterEach(() => { _readFromFuerBank(null); });

describe("ST-12 · le Lohn par chantier lu au serveur", () => {
  it("la clé de l'interrupteur est celle de la fiche ; AUS hors carte, et jamais hors mode équipe", () => {
    expect(LOHNKOSTEN_SERVER_SCHALTER).toBe("statistik:lohnkosten_server");   // …k0eb : la clé du serveur 433299, deux-points
    _readFromFuerBank({});
    expect(lohnkostenServerAn()).toBe(false);
    _readFromFuerBank({ [LOHNKOSTEN_SERVER_SCHALTER]: "an" });
    expect(lohnkostenServerAn(), "le banc tourne hors mode équipe : la clé seule ne suffit pas").toBe(false);
  });

  it("serverMonate : seulement les périodes « monat », sans doublon", () => {
    expect(serverMonate([{ periode: "monat", anker: "2026-10-15" }, { periode: "woche", anker: "2026-10-26" },
      { periode: "monat", anker: "2026-10-01" }, { periode: "monat", anker: "2026-09-15" }, { periode: "jahr", anker: "2026-06-01" }]))
      .toEqual(["2026-09", "2026-10"]);
  });

  it("serverZeilenAgregat : centimes par chantier ; 0 ligne → null (« ? »), jamais {} ni 0", () => {
    expect(serverZeilenAgregat([{ baustelle: " B02  Mannheim ", summe_ct: "107202" }, { baustelle: "B05 Karlsruhe", summe_ct: 5000 }]))
      .toEqual({ "B02 Mannheim": 107202, "B05 Karlsruhe": 5000 });
    expect(serverZeilenAgregat([])).toBeNull();
    expect(serverZeilenAgregat(null)).toBeNull();
    expect(serverZeilenAgregat([{ baustelle: "", summe_ct: 1 }, { baustelle: "B09", summe_ct: null }])).toBeNull();
  });

  it("AUS : la clé déposée, telle quelle, et aucun appel au serveur", async () => {
    const r = await lohnkostenLaden([KEY_OKT], { an: false, rpc: rpcMit({ data: [], error: null }) });
    expect(r[KEY_OKT]["B02 Mannheim"]).toBe(100000);
    expect(r["2026-W44"]).toEqual({ "B02 Mannheim": 25000 });
    expect(aufrufe).toHaveLength(0);
  });

  it("EIN : le mois vient du serveur (p_monat, p_demo), les semaines gardent la clé", async () => {
    const r = await lohnkostenLaden([KEY_OKT], { an: true, rpc: rpcMit({ data: [{ baustelle: "B02 Mannheim", summe_ct: 107202 }], error: null }) });
    expect(aufrufe).toEqual([{ name: "lohnkosten_je_baustelle", args: { p_monat: KEY_OKT, p_demo: false } }]);
    expect(r[KEY_OKT]).toEqual({ "B02 Mannheim": 107202 });
    expect(r["2026-W44"]).toEqual({ "B02 Mannheim": 25000 });
  });

  it("EIN : 0 ligne au serveur → le mois n'a PAS d'agrégat (« ? »), même si la clé en avait un", async () => {
    const r = await lohnkostenLaden([KEY_OKT], { an: true, rpc: rpcMit({ data: [], error: null }) });
    expect(KEY_OKT in r).toBe(false);
  });

  it("EIN : le monde de démonstration global passe p_demo = true", async () => {
    setGlobalDemo(true);
    try { await lohnkostenLaden([KEY_OKT], { an: true, rpc: rpcMit({ data: [], error: null }) }); } finally { setGlobalDemo(false); }
    expect(aufrufe[0].args.p_demo).toBe(true);
  });

  it("EIN : un refus du serveur remonte avec son motif (il ne devient pas « 0 ligne »)", async () => {
    await expect(lohnkostenLaden([KEY_OKT], { an: true, rpc: rpcMit({ data: null, error: { message: "Kein Recht: personalkosten.select" } }) }))
      .rejects.toThrow("lohnkosten_je_baustelle: Kein Recht: personalkosten.select");
  });

  it("EIN sans mois regardé : la clé, aucun appel", async () => {
    const r = await lohnkostenLaden([], { an: true, rpc: rpcMit({ data: [], error: null }) });
    expect(r[KEY_OKT]["B02 Mannheim"]).toBe(100000);
    expect(aufrufe).toHaveLength(0);
  });
});
