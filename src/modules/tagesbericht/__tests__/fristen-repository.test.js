// ============================================================
//  TAGESBERICHT · D5 — LA PORTE CLIENT DES FRISTEN (fristenRepository.js) : les noms EN LITTÉRAL, chacun dans la
//  migration 20261126120000 ; les paramètres du contrat ; un refus reste `{ fehler, code }` (PT409 → le conflit) ;
//  aucun champ glissé n'est envoyé. Aucun réseau : client simulé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";

const Z = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { Z.aufrufe.push([name, args]); return Z.antwort(name, args); } } }));
vi.mock("../repository.js", async (orig) => ({ ...(await orig()), demoAktiv: () => false }));

import { fristenRepository, FRISTEN_RPC, fristNutzlast } from "../fristenRepository.js";
import { KONFLIKT_CODE } from "../repository.js";

beforeEach(() => { Z.aufrufe = []; Z.antwort = () => ({ data: { ok: true }, error: null }); });

describe("D5 · la porte des Fristen", () => {
  it("les noms sont EN LITTÉRAL dans le code et chacun existe dans la migration D5", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/fristenRepository.js"), "utf8");
    const genannt = [...new Set([...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]))].sort();
    expect(genannt).toEqual([...FRISTEN_RPC].sort());
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261126120000_tagesbericht_fristen.sql"), "utf8");
    for (const n of FRISTEN_RPC) {
      expect(mig, n).toContain(`create or replace function public.${n}(`);
      expect(mig, n).toMatch(new RegExp(`grant execute on function public\\.${n}\\([^)]*\\) to authenticated, service_role;`));
    }
  });
  it("les paramètres du contrat", async () => {
    await fristenRepository.lesen();
    await fristenRepository.erledigen({ frist_id: "f1", faellig_am: "2026-11-27T10:00", zurueck: true });
    await fristenRepository.regeln();
    await fristenRepository.schreiben({ frist: { thema_id: "t1", regel: { art: "monatlich", tag: 10, x: 1 }, profil_id: "x", grund: "y" }, version: "2" });
    await fristenRepository.woche({ von: "2026-11-23" });
    expect(Z.aufrufe).toEqual([
      ["tagesbericht_fristen_lesen", {}],
      ["tagesbericht_frist_erledigen", { p_frist_id: "f1", p_faellig_am: "2026-11-27", p_zurueck: true }],
      ["tagesbericht_frist_regeln", {}],
      ["tagesbericht_frist_schreiben", { p_frist: { thema_id: "t1", regel: { art: "monatlich", tag: 10 } }, p_version: 2 }],
      ["tagesbericht_fristen_woche", { p_von: "2026-11-23" }],
    ]);
    expect(fristNutzlast({ id: "r1", archiviert: true, motiv: "x" })).toEqual({ id: "r1", archiviert: true });
  });
  it("un refus reste un refus : PT409 → le conflit, 42501 → « Keine Berechtigung », le réseau → ohneNetz", async () => {
    Z.antwort = () => ({ data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } });
    expect(await fristenRepository.schreiben({ frist: { id: "r1", regel: { art: "monatlich_letzter" } }, version: 1 }))
      .toEqual({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE });
    Z.antwort = () => ({ data: null, error: { code: "42501", message: "Fristen sind ausgeschaltet" } });
    expect(await fristenRepository.lesen()).toEqual({ fehler: "Fristen sind ausgeschaltet", code: "42501" });
    Z.antwort = () => { throw new TypeError("fetch failed"); };
    expect(await fristenRepository.woche({ von: "2026-11-23" })).toMatchObject({ ohneNetz: true });
  });
});
