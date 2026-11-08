// ============================================================
//  26.10.2026 · W2 P13 — UNE CLÉ ÉCRITE NE RELIT QU'ELLE-MÊME.
//  Le centre ouvert (une requête ACTIVE sur ["datencenter","quellen"]) qui
//  voit `state:fuelreq` écrit relit cette source seule et la reporte sur sa
//  lecture ; il ne relit pas `state:dokumente`. Un signal sans clé, lui,
//  relit tout, comme avant. Et le suivi (`state:dateien_status`) rafraîchit
//  sa propre requête au lieu des seize sources.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { datencenterRepository } from "../repository.js";
import { QUELLEN_QK, quelleGeaendert } from "../hooks.js";

function zaehleLesungen(key) {
  let wert = MEM[key];
  const z = { n: 0 };
  Object.defineProperty(MEM, key, { configurable: true, enumerable: true,
    get() { z.n += 1; return wert; }, set(v) { wert = v; } });
  return z;
}

let ab = null;
// AUD (04.11.2026) — le rouge du soir n'était PAS lié à l'heure (ni Stichtag,
// ni minuit, ni `geplant`/`kette`) : la première lecture de `state:dokumente`
// passe par `import("lib/dokument/listenLeser.js")`, dont la transformation à
// froid par vite prenait ~1,1 s sur une machine chargée — au-delà du délai par
// défaut (1 s) de `vi.waitFor` dans `zentrumOffen`. On chauffe ce module avant
// le banc : la garantie reste entière (`dok.n` compte les LECTURES de
// MEM["state:dokumente"], pas les imports), seul le temps de compilation sort
// du chronomètre.
beforeAll(async () => { await import("../../../lib/dokument/listenLeser.js"); }, 30000);
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  queryClient.clear();
});
afterEach(() => { if (ab) ab(); ab = null; queryClient.clear(); Object.keys(MEM).forEach((k) => delete MEM[k]); });

async function zentrumOffen() {
  const obs = new QueryObserver(queryClient, { queryKey: QUELLEN_QK, queryFn: () => datencenterRepository.quellen() });
  ab = obs.subscribe(() => {});
  await vi.waitFor(() => expect(queryClient.getQueryData(QUELLEN_QK)).toBeTruthy());
}

describe("W2 P13 · la relecture ciblée", () => {
  it("une écriture de state:fuelreq ne relit que state:fuelreq", async () => {
    await sSet("state:dokumente", [{ id: "d1" }]);
    await zentrumOffen();
    const dok = zaehleLesungen("state:dokumente");
    await sSet("state:fuelreq", { belege: [{ id: "b-neu", dateiId: "f" }] });
    quelleGeaendert("state:fuelreq");
    await vi.waitFor(() => expect(queryClient.getQueryData(QUELLEN_QK).fuelreq).toBeTruthy());
    const d = queryClient.getQueryData(QUELLEN_QK);
    expect(d.fuelreq.belege[0].id).toBe("b-neu");
    expect(d.ausgangsdokumente, "les autres sources gardent leur valeur").toEqual([{ id: "d1" }]);
    expect(d._stand.nur, "la lecture reste la lecture COMPLÈTE").toBe(null);
    expect(d._stand.nichtGelesen).toEqual([]);
    expect(dok.n, "state:dokumente relu pour une clé qui n'est pas la sienne").toBe(0);
  });

  it("un signal sans clé relit tout", async () => {
    await zentrumOffen();
    const dok = zaehleLesungen("state:dokumente");
    quelleGeaendert(null);
    await vi.waitFor(() => expect(dok.n).toBe(1));
  });

  it("le suivi rafraîchit sa requête, pas les seize sources", async () => {
    await zentrumOffen();
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    quelleGeaendert("state:dateien_status");
    expect(spy).toHaveBeenCalledWith({ queryKey: ["dateien", "status"] });
    expect(spy.mock.calls.some(([a]) => a && a.queryKey === QUELLEN_QK)).toBe(false);
    spy.mockRestore();
  });
});
