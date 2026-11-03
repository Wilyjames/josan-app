// ============================================================
//  HOTFIX 03.11.2026 (audit serveur) — LE FILTRE DES VÉHICULES DU BACKEND
//  « tables » DEMANDAIT UNE VALEUR QUE L'ENUM NE CONNAÎT PAS.
//
//  `tablesFahrzeuge()` filtrait `.neq("status", "ausgemustert")` ; l'enum
//  public.fahrzeug_status (20260717200000) est verfuegbar, unterwegs,
//  werkstatt, stillgelegt → PostgREST rend 22P02 à chaque lecture dès
//  read_from.kraftstoff = tables. Le filtre exclut désormais « stillgelegt »,
//  la même règle que le chemin KV (fuhrpark/logic.js listeFuerAnfrage).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const aufrufe = [];
vi.mock("../../../supabase.js", () => {
  const kette = {
    select(s) { aufrufe.push(["select", s]); return kette; },
    neq(c, v) { aufrufe.push(["neq", c, v]); return kette; },
    order(c) { aufrufe.push(["order", c]); return Promise.resolve({ data: [
      { id: "f1", kennzeichen: "DA-1", typ: "Bus", verbrauch_l_100km: 9, status: "verfuegbar", aktueller_mitarbeiter_id: null, tuev_bis: "2027-01-01" }], error: null }); },
  };
  return { supabase: { from: (t) => { aufrufe.push(["from", t]); return kette; } } };
});

const ENUM = (() => {
  const sql = readFileSync("supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql", "utf8");
  const m = sql.match(/create type public\.fahrzeug_status as enum \(([^)]*)\)/);
  return m[1].split(",").map((x) => x.trim().replace(/'/g, ""));
})();

describe("Kraftstoff · tablesFahrzeuge filtre une valeur de l'enum", () => {
  it("la valeur exclue est « stillgelegt », et elle est dans l'enum fahrzeug_status", async () => {
    const { FAHRZEUG_AUSSER_DIENST } = await import("../repository.js");
    const { FAHRZEUG_STATUS } = await import("../../fuhrpark/logic.js");
    expect(ENUM).toEqual(["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"]);
    expect(FAHRZEUG_AUSSER_DIENST).toBe("stillgelegt");
    expect(ENUM).toContain(FAHRZEUG_AUSSER_DIENST);
    expect(FAHRZEUG_STATUS).toContain(FAHRZEUG_AUSSER_DIENST);
  });

  it("la requête envoie .neq(status, stillgelegt) — plus jamais « ausgemustert »", async () => {
    const { tablesFahrzeuge } = await import("../repository.js");
    aufrufe.length = 0;
    const liste = await tablesFahrzeuge();
    expect(aufrufe).toContainEqual(["from", "fahrzeuge"]);
    const neq = aufrufe.filter((a) => a[0] === "neq");
    expect(neq).toEqual([["neq", "status", "stillgelegt"]]);
    for (const [, , v] of neq) expect(ENUM, `${v} est une valeur de l'enum`).toContain(v);
    expect(liste).toEqual([{ id: "f1", kennzeichen: "DA-1", typ: "Bus", verbrauch: 9, status: "verfuegbar", mitarbeiterUuid: null, tuevBis: "2027-01-01" }]);
    expect(readFileSync("src/modules/kraftstoff/repository.js", "utf8")).not.toMatch(/"ausgemustert"/);
  });
});
