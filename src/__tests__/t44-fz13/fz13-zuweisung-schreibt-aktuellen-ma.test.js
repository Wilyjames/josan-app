// ============================================================
//  T44 · 42 FZ-13 — « fahrzeuge.aktueller_mitarbeiter_id n'est pas rempli
//  par l'app à chaque attribution » (repository.js:1656 et le chemin
//  d'attribution).
//
//  Le banc joue le chemin du DOUBLE ÉCRIVAIN (`dualSchreiben()` vrai,
//  `d5EinSchreiber("fuhrpark")` faux) : c'est la seule main client qui écrit
//  la ligne `fahrzeuge` — `fuhrparkBackend()` rend « kv » dans tous les cas
//  (repository.js:163), la branche « tables » de la façade est morte.
//  Le serveur n'est pas ici : le miroir du lot E3 est prouvé par son propre
//  banc PGlite (`src/__tests__/audit-e3/`), et ce lot ne le touche pas.
//  DONNÉES INVENTÉES.
//
//  ROUGE ATTENDU sur la base 8b2c35a640 avec le seul module d'interrupteur
//  greffé : ②, ③ et ④ — aucune requête ne partait, la colonne ne bougeait
//  à aucune attribution.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const gerufen = [];
const tisch = (name) => ({
  upsert: (daten, opt) => { gerufen.push({ tisch: name, art: "upsert", daten, opt }); return Promise.resolve({ error: null }); },
  update: (daten) => ({
    eq: (spalte, wert) => { gerufen.push({ tisch: name, art: "update", daten, spalte, wert }); return Promise.resolve({ error: null }); },
  }),
  select: () => ({
    eq: (spalte, wert) => ({
      maybeSingle: () => {
        gerufen.push({ tisch: name, art: "select", spalte, wert });
        return Promise.resolve({ data: UUID_VON[wert] ? { id: UUID_VON[wert] } : null, error: null });
      },
    }),
  }),
});
const UUID_VON = { "ma-1": "00000000-0000-4000-8000-0000000f1301", "ma-2": "00000000-0000-4000-8000-0000000f1302" };
vi.mock("../../supabase.js", () => ({ supabase: { from: (t) => tisch(t) } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), dualSchreiben: () => true }));
vi.mock("../../lib/umzug/d5Zeilen.js", async (orig) => ({ ...(await orig()), d5EinSchreiber: () => false }));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
const { aktuellerMaSchreibenSetzen, aktuellerMaFeld, AKTUELLER_MA_SCHREIBEN_SCHALTER }
  = await import("../../modules/fuhrpark/aktuellerMaSchalter.js");

const spalte = () => gerufen.filter((g) => g.tisch === "fahrzeuge" && g.art === "update");
const fahrzeugMit = async () => {
  const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 13", typ: "auto" });
  gerufen.length = 0;   // l'upsert de la création ne regarde pas ce lot
  return f;
};

// Le permis que la porte exige (décision Propriétaire 07.08) — deux conducteurs,
// posés par la porte du dépôt elle-même, comme les autres bancs du module.
const mitScheinen = async () => {
  for (const id of ["ma-1", "ma-2"])
    await fuhrparkRepository.fuehrerscheinSetzen(id, { nummer: "B-" + id, klassen: "B", gueltigBis: "2030-12-31" });
  gerufen.length = 0;
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gerufen.length = 0;
});
afterEach(() => aktuellerMaSchreibenSetzen(null));

describe("42 FZ-13 — la colonne suit l'attribution", () => {
  it("① AUS : rien ne bouge — aucune requête, ni correspondance ni colonne", async () => {
    aktuellerMaSchreibenSetzen(false);
    const f = await fahrzeugMit();
    await mitScheinen();
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-1", mitarbeiterName: "Fahrer Eins" });
    expect(gerufen.filter((g) => g.tisch === "fahrzeuge")).toHaveLength(0);
    expect(gerufen.filter((g) => g.tisch === "mitarbeiter")).toHaveLength(0);
  });

  it("② AN : l'attribution pose l'uuid, sur la seule colonne, filtrée par source_key", async () => {
    aktuellerMaSchreibenSetzen(true);
    const f = await fahrzeugMit();
    await mitScheinen();
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-1", mitarbeiterName: "Fahrer Eins" });
    const u = spalte();
    expect(u).toHaveLength(1);
    expect(u[0].daten).toEqual({ aktueller_mitarbeiter_id: UUID_VON["ma-1"] });
    expect(u[0].spalte).toBe("source_key");
    expect(u[0].wert).toBe(f.id);
  });

  it("③ AN : le véhicule rendu remet la colonne à null — une valeur, pas un oubli", async () => {
    aktuellerMaSchreibenSetzen(true);
    const f = await fahrzeugMit();
    await mitScheinen();
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-1", mitarbeiterName: "Fahrer Eins" });
    gerufen.length = 0;
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "", mitarbeiterName: "" });
    expect(spalte().map((x) => x.daten)).toEqual([{ aktueller_mitarbeiter_id: null }]);
  });

  it("④ AN : une période OUVERTE déplace la colonne, une période BORNÉE ne la touche pas", async () => {
    aktuellerMaSchreibenSetzen(true);
    const f = await fahrzeugMit();
    await mitScheinen();
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-1",
      mitarbeiterName: "Fahrer Eins", von: "2026-11-01", bis: "" });
    expect(spalte().map((x) => x.daten)).toEqual([{ aktueller_mitarbeiter_id: UUID_VON["ma-1"] }]);
    gerufen.length = 0;
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-2",
      mitarbeiterName: "Fahrer Zwei", von: "2026-09-01", bis: "2026-09-30", grund: "Banc : periode bornee" });
    expect(spalte()).toHaveLength(0);   // de l'histoire, pas le conducteur courant
  });

  it("⑤ correspondance introuvable : on n'écrit RIEN — on n'efface pas ce que le serveur a posé", () => {
    aktuellerMaSchreibenSetzen(true);
    expect(aktuellerMaFeld(null, "ma-inconnu")).toEqual({});
    expect(aktuellerMaFeld(null, null)).toEqual({ aktueller_mitarbeiter_id: null });
    expect(aktuellerMaFeld(UUID_VON["ma-1"], "ma-1")).toEqual({ aktueller_mitarbeiter_id: UUID_VON["ma-1"] });
    aktuellerMaSchreibenSetzen(false);
    expect(aktuellerMaFeld(UUID_VON["ma-1"], "ma-1")).toEqual({});
  });

  it("⑥ carte absente ou illisible : AUS, et la clef porte son nom", async () => {
    aktuellerMaSchreibenSetzen(null);
    expect(AKTUELLER_MA_SCHREIBEN_SCHALTER).toBe("fuhrpark:aktueller_ma_schreiben");
    expect(aktuellerMaFeld(UUID_VON["ma-1"], "ma-1")).toEqual({});
    const f = await fahrzeugMit();
    await mitScheinen();
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-1", mitarbeiterName: "Fahrer Eins" });
    expect(gerufen.filter((g) => g.tisch === "fahrzeuge")).toHaveLength(0);
  });
});
