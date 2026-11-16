// ============================================================
//  LOT L1 · phaseSetzen LIT LA COQUILLE {} COMME « PAS DE REC ».
//
//  `phaseZuruecknehmen` laisse sous la clé une coquille `{}` (gardée :
//  aucun retrait de données). L'écran lit ce jour comme « sans rec »
//  (`lnRecMitInhalt`). La porte ① doit lire de même : reposer « entwurf »
//  sur un jour dont la phase vient d'être reprise est le PREMIER pas,
//  pas un saut « angefordert → entwurf ».
//
//  Scénario complet sur le magasin de la démo (MEM), par la vraie porte.
//  Monde inventé : une clé de Kasten au format v1, « Probe Pruefer ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { lnDossierRepository, LN_DOSSIER_KEY } from "../dossierRepository.js";
import { lnRecMitInhalt } from "../logic.js";

const KEY = "21.09-27.09.26|0|1";
const AKTEUR = { akteur: "Probe Pruefer", rolle: "lnb" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.restoreAllMocks();
});

const rec = async (k) => (await sGet(LN_DOSSIER_KEY, {}))[k];

describe("L1 · jour sans rec → entwurf → reprise → entwurf à nouveau", () => {
  it("la coquille laissée par la reprise ne bloque pas la nouvelle pose", async () => {
    expect(await rec(KEY)).toBeUndefined();
    const r1 = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(r1.vorher).toBe(null);

    await lnDossierRepository.phaseZuruecknehmen({ key: KEY, grund: "versehentlich", ...AKTEUR });
    // La coquille est GARDÉE (décision : aucun retrait de données)…
    expect(await rec(KEY)).toEqual({});
    // … et l'écran la lit comme « pas de rec ».
    expect(lnRecMitInhalt(await rec(KEY))).toBe(null);

    // Le même premier pas que sur un jour vierge : accepté, depuis « rien ».
    const r2 = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(r2.vorher).toBe(null);
    expect(r2.unveraendert).toBeUndefined();
    expect((await rec(KEY)).phase).toBe("entwurf");

    // Le rejeu (même phase) reste un rejeu.
    const r3 = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...AKTEUR });
    expect(r3.unveraendert).toBe(true);
  });

  it("un rec v1 avec contenu garde son statut d'avant (la coquille seule est ignorée)", async () => {
    const { sSet } = await import("../../../lib/storage.js");
    await sSet(LN_DOSSIER_KEY, { [KEY]: { st: "abgelehnt", motiv: "x" } });
    const r = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "in_korrektur", grund: "nachbessern", ...AKTEUR }).catch((e) => e);
    if (r instanceof Error) throw r;
    expect(r.vorher).not.toBe(null);
    const nachher = await rec(KEY);
    expect(nachher.st).toBe("abgelehnt");
    expect(nachher.motiv).toBe("x");
  });
});
