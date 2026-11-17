// ============================================================
//  ST-11 (train 41, C2b Statistik) — « l'action attend la relecture des 3 files ».
//  Interrupteur `statistik.aktion_wartet_relesen` (fiche docs/schalter/statistik-aktion-wartet-relesen.md).
//  useStatistik().<action> : AUS rend la main avant la relecture de statistik / verwaltung / fuhrpark ;
//  EIN la rend APRÈS les trois. Le banc tient chaque relecture en suspens et regarde quand l'action se termine.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { statistikRepository } from "../../modules/statistik/repository.js";
import { useStatistik, AKTION_WARTET_SCHALTER, AKTION_QUELLEN, dreiQuellenNeuLesen } from "../../modules/statistik/hooks.js";

let api = null;
// eslint-disable-next-line react-hooks/globals -- sonde de banc : le hook se lit hors du composant, c'est l'objet du banc
function Sonde() { api = useStatistik(); return null; }
const montiere = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Sonde /></QueryClientProvider>);

/** Chaque relecture reste en suspens jusqu'à `freigeben()`. */
function haltRelesen() {
  const offen = [];
  const spy = vi.spyOn(queryClient, "invalidateQueries").mockImplementation(({ queryKey }) =>
    new Promise((res) => offen.push({ key: queryKey[0], res })));
  return { offen, spy, freigeben: () => offen.splice(0).forEach((o) => o.res()) };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { api = null; vi.spyOn(statistikRepository, "zuordnungSetzen").mockResolvedValue({ ok: true }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("ST-11 · une action de Statistik et la relecture de ses 3 files", () => {
  it("la clé et les 3 files sont celles de la fiche", () => {
    expect(AKTION_WARTET_SCHALTER).toBe("statistik.aktion_wartet_relesen");
    expect(AKTION_QUELLEN).toEqual([["statistik"], ["verwaltung"], ["fuhrpark"]]);
  });

  it("AUS (défaut) : l'action rend la main sans attendre la relecture (comme avant)", async () => {
    _readFromFuerBank({});
    montiere();
    const h = haltRelesen();
    let fertig = false;
    const p = api.zuordnungSetzen({ id: "x" }).then((r) => { fertig = true; return r; });
    await tick();
    expect(fertig).toBe(true);
    expect(h.offen.map((o) => o.key).sort()).toEqual(["fuhrpark", "statistik", "verwaltung"]);
    expect(await p).toEqual({ ok: true });
    h.freigeben();
  });

  it("EIN : l'action attend les 3 relectures, puis rend le résultat de l'écriture", async () => {
    _readFromFuerBank({ [AKTION_WARTET_SCHALTER]: "an" });
    montiere();
    const h = haltRelesen();
    let fertig = false;
    const p = api.zuordnungSetzen({ id: "x" }).then((r) => { fertig = true; return r; });
    await tick();
    expect(h.offen.map((o) => o.key).sort()).toEqual(["fuhrpark", "statistik", "verwaltung"]);
    expect(fertig, "l'action ne doit pas finir avant la relecture").toBe(false);
    h.freigeben();
    expect(await p).toEqual({ ok: true });
    expect(fertig).toBe(true);
  });

  it("EIN : une relecture qui échoue ne fait pas échouer l'action (l'écriture est faite)", async () => {
    const qc = { invalidateQueries: vi.fn(({ queryKey }) => (queryKey[0] === "verwaltung" ? Promise.reject(new Error("netz")) : Promise.resolve())) };
    await expect(dreiQuellenNeuLesen(qc)).resolves.toBeUndefined();
    expect(qc.invalidateQueries).toHaveBeenCalledTimes(3);
  });

  it("EIN : une écriture qui échoue échoue toujours, et rien n'est relu", async () => {
    _readFromFuerBank({ [AKTION_WARTET_SCHALTER]: "an" });
    statistikRepository.zuordnungSetzen.mockRejectedValue(new Error("Monat geschlossen"));
    montiere();
    const h = haltRelesen();
    await expect(api.zuordnungSetzen({ id: "x" })).rejects.toThrow("Monat geschlossen");
    expect(h.offen).toHaveLength(0);
  });
});
