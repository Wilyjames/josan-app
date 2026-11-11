// BA-05 — banc de M2.audit-flotte (fuhrpark-R-01-loeschen-server.rouge.test.js) repris SANS « .rouge » ; vert par 20261111418400.
// Le client (fuhrpark/repository.js loeschen, l.950-968, choix F1-2 du 06.11 « l'argent d'hier reste »)
// archive le véhicule et GARDE versicherungen / kfzKosten / Ereignisse chiffrés. La règle serveur R-F2
// (20261031500200, active : schreib_zeile.fuhrpark = ein en prod d'après prod-schalter-0311.json) refuse
// tout enfant qui nomme un véhicule absent de `fahrzeuge` et ne lit pas `fahrzeugeArchiv` → suppression impossible.
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { buehne, abbau, nachweis } from "./_buehne.js";
import { WERTE } from "./_werte.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const FP = "state:fuhrpark";
let S; let start;
beforeAll(async () => { ({ S, start } = await buehne({ werte: WERTE })); }, 300000);
afterAll(abbau);

it("R-01 : supprimer (archiver) un véhicule qui a une assurance est accepté par le serveur", async () => {
  const r = await start(FP, "fuhrpark", true, WERTE[FP]);
  const fz = r.fahrzeuge.find((f) => f.id === "f-2");
  const neu = { ...r, fahrzeuge: r.fahrzeuge.filter((f) => f.id !== "f-2"),
    fahrzeugeArchiv: [...(r.fahrzeugeArchiv || []), { ...fz, archiviertAm: "2026-11-11T10:00:00.000Z", archivGrund: "verkauft" }],
    zuordnungen: r.zuordnungen.filter((z) => z.fahrzeugId !== "f-2"), versicherungen: r.versicherungen || [] };
  const e = await S.sSet(FP, neu).then(() => null, (f) => f);
  expect(e && nachweis(e)).toBeNull();
});

it("garde de l'existant : un enfant NEUF sans véhicule (ni actif ni archivé) reste refusé", async () => {
  const r = await start(FP, "fuhrpark", true, WERTE[FP]);
  const neu = { ...r, versicherungen: [...(r.versicherungen || []), { id: "v-geist", fahrzeugId: "f-geist", versicherungsnummer: "X", beitrag: 1 }] };
  const e = await S.sSet(FP, neu).then(() => null, (f) => f);
  expect(e && nachweis(e)).toMatch(/nennt ein Fahrzeug, das es nicht/);
});
