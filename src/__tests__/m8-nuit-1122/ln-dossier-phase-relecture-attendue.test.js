// ============================================================
//  M8 · nuit du 22.11.2026 — LN-Dossier : la porte attend la relecture avant de rendre la main.
//  DÉFAUT (1b24, src/modules/ln/dossierRepository.js `invalidiere`) : l'invalidation de ["ln"] et
//  ["lnDossier"] partait sans être attendue. L'écran (LnDossier.jsx `phaseSetzen` / `phaseZurueck`)
//  fait `await onPhaseSetzen(...)` puis vide Grund et pose le toast de succès : le toast partait
//  pendant que l'ancienne phase restait affichée, le temps d'une relecture.
//  CORRECTIF (repris de sim5/korrektur-o5) : les deux portes attendent les deux relectures ; une
//  relecture en échec ne défait pas l'écriture (avertissement console, la porte rend son résultat).
//  Sur 1b24 : ①② ROUGES, ③④ VERTS. Monde inventé (MEM), « Probe Pruefer ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { lnDossierRepository, LN_DOSSIER_KEY } from "../../modules/ln/dossierRepository.js";

const KEY = "21.09-27.09.26|0|1";
const AKTEUR = { akteur: "Probe Pruefer", rolle: "lnb" };
const tick = () => new Promise((r) => setTimeout(r, 20));

function aufgehalteneRelecture() {
  const offen = []; const echt = queryClient.invalidateQueries.bind(queryClient);
  const unsere = (f) => !!(f && Array.isArray(f.queryKey) && f.queryKey.length === 1 && ["ln", "lnDossier"].includes(f.queryKey[0]));
  const spy = vi.spyOn(queryClient, "invalidateQueries").mockImplementation((f, ...rest) => (unsere(f)
    ? new Promise((res) => { offen.push({ key: f.queryKey, res }); }) : echt(f, ...rest)));   // le journal et la cloche relisent comme avant
  return { spy, offen, freigeben: () => offen.splice(0).forEach((o) => o.res()) };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { vi.restoreAllMocks(); });

describe("M8 1122 · LN-Dossier — la phase posée ou reprise n'est rendue qu'après la relecture", () => {
  it("① « Phase setzen » : la porte ne rend pas la main tant que ['ln'] et ['lnDossier'] ne sont pas relus", async () => {
    const r = aufgehalteneRelecture(); const folge = [];
    const p = lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR }).then((x) => { folge.push("rendu"); return x; });
    await tick();
    expect(r.offen.map((o) => o.key)).toEqual([["ln"], ["lnDossier"]]);
    expect(folge, "le toast de l'écran attendrait ici").toEqual([]);
    folge.push("relu"); r.freigeben();
    const erg = await p;
    expect(folge).toEqual(["relu", "rendu"]);
    expect(erg.phase).toBe("entwurf");
  });

  it("② « Phase zurücknehmen » : même règle", async () => {
    await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    const r = aufgehalteneRelecture(); const folge = [];
    const p = lnDossierRepository.phaseZuruecknehmen({ key: KEY, grund: "versehentlich", ...AKTEUR }).then((x) => { folge.push("rendu"); return x; });
    await tick();
    expect(r.offen.map((o) => o.key)).toEqual([["ln"], ["lnDossier"]]);
    expect(folge).toEqual([]);
    folge.push("relu"); r.freigeben();
    await p;
    expect(folge).toEqual(["relu", "rendu"]);
  });

  it("③ une relecture en échec ne défait pas l'écriture : la porte rend son résultat", async () => {
    const echt = queryClient.invalidateQueries.bind(queryClient);
    vi.spyOn(queryClient, "invalidateQueries").mockImplementation((f, ...rest) => (f && Array.isArray(f.queryKey) && ["ln", "lnDossier"].includes(f.queryKey[0])
      ? Promise.reject(new Error("netz weg")) : echt(f, ...rest)));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const erg = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(erg.phase).toBe("entwurf");
    expect((await sGet(LN_DOSSIER_KEY, {}))[KEY].phase).toBe("entwurf");
    const z = await lnDossierRepository.phaseZuruecknehmen({ key: KEY, grund: "versehentlich", ...AKTEUR });
    expect(z.phase).toBe(null);
  });

  it("④ l'écriture elle-même ne change pas : rec, rejeu sans relecture", async () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    const erg = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(erg.vorher).toBe(null);
    const n = spy.mock.calls.length;
    const r2 = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(r2.unveraendert).toBe(true);
    expect(spy.mock.calls.length, "le rejeu ne relit rien, comme avant").toBe(n);
  });
});
