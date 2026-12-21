// AUDIT-1111 Flotte — Fuhrpark R-01 (porteur chef-serveur-2). Cas inventés. Rouge sur la prod 32i.
// Le client (fuhrpark/repository.js loeschen, l.950-968, choix F1-2 du 06.11 « l'argent d'hier reste »)
// archive le véhicule et GARDE versicherungen / kfzKosten / Ereignisse chiffrés. La règle serveur R-F2
// (20261031500200, active : schreib_zeile.fuhrpark = ein en prod d'après prod-schalter-0311.json) refuse
// tout enfant qui nomme un véhicule absent de `fahrzeuge` et ne lit pas `fahrzeugeArchiv` → suppression impossible.
// M2.chef-serveur-2 (11.11, wagon m2/zero-flotte-1111) : corrigé par 20261111429420 derrière
// read_from["fuhrpark.rf2_archiv"] ; ce cas le joue EIN (AUS = le rouge : banc zero-flotte-1111/r01-rf2-archiv-pglite).
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { buehne, abbau, nachweis, admin } from "../umzug-d5/_buehne.js";
import { WERTE } from "../umzug-d5/_werte.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const FP = "state:fuhrpark";
let S; let start;
beforeAll(async () => { ({ S, start } = await buehne({ werte: WERTE })); }, 300000);
afterAll(abbau);

it("R-01 : supprimer (archiver) un véhicule qui a une assurance est accepté par le serveur", async () => {
  const r = await start(FP, "fuhrpark", true, WERTE[FP]);
  await admin(`update public.app_config set value = value || '{"fuhrpark.rf2_archiv": "ein"}'::jsonb where key = 'read_from'`);
  const fz = r.fahrzeuge.find((f) => f.id === "f-2");
  const neu = { ...r, fahrzeuge: r.fahrzeuge.filter((f) => f.id !== "f-2"),
    fahrzeugeArchiv: [...(r.fahrzeugeArchiv || []), { ...fz, archiviertAm: "2026-11-11T10:00:00.000Z", archivGrund: "verkauft" }],
    zuordnungen: r.zuordnungen.filter((z) => z.fahrzeugId !== "f-2"), versicherungen: r.versicherungen || [] };
  const e = await S.sSet(FP, neu).then(() => null, (f) => f);
  expect(e && nachweis(e)).toBeNull();
});
