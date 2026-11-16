// ============================================================
//  t-mateam · PR-ma-l-06 (M2.p-ma-l, mineur, lenteur) — à l'ouverture de Team, team_fuer_dich_lesen partait DEUX fois
//  (mêmes arguments, même fenêtre). Le second lecteur nommé (useTeamMaHeld, useTeamMaChats.js:72) est coupé depuis
//  rev-mateam (eigeneLesung:false, banc rev-mateam-1111/held-eine-lesung). Ici, la garde de fond : deux lectures
//  PENDANT la même attente partagent UNE requête (aucun cache : une fois rendue, la lecture suivante repart).
//  ① deux appels simultanés → un appel au dépôt, le même résultat ; ② après la réponse → un nouvel appel ;
//  ③ une erreur se propage aux deux, et ne bloque pas la lecture suivante ; ④ Nur-Ansicht : aucun appel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

let rufe = 0, loesen = [];
vi.mock("../../anforderungen/anforderungen.js", () => ({ anforderungenRepository: { fuerDich: () => { rufe++; return new Promise((ok, nein) => loesen.push({ ok, nein })); } } }));
vi.mock("../../chat/gruppen.js", () => ({ gruppenServer: { meine: async () => null } }));
vi.mock("../../chat/teamRechte.js", () => ({ teamServer: { alleLesen: async () => null } }));
vi.mock("../../anforderungen/tauschRepository.js", () => ({ tauschRepository: { lesen: async () => null } }));
vi.mock("../../antraege/repository.js", () => ({ sonstigeAntraegeRepository: { uebersicht: async () => null } }));
vi.mock("../paletteLaden.js", () => ({ paletteLaden: async () => null }));
const { teamLeser } = await import("../teamLeser.js");
const warte = () => new Promise((r) => setTimeout(r, 0));

describe("PR-ma-l-06 · une lecture de Für dich à la fois", () => {
  beforeEach(() => { rufe = 0; loesen = []; });
  it("① deux appels simultanés : une requête", async () => {
    const a = teamLeser(false).fuerDich(); const b = teamLeser(false).fuerDich();
    await warte(); expect(rufe).toBe(1);
    loesen[0].ok({ n: 3 }); expect(await a).toEqual({ n: 3 }); expect(await b).toEqual({ n: 3 });
  });
  it("② après la réponse, la lecture suivante repart", async () => {
    const a = teamLeser(false).fuerDich(); await warte(); loesen[0].ok(1); await a;
    const b = teamLeser(false).fuerDich(); await warte(); expect(rufe).toBe(2); loesen[1].ok(2); expect(await b).toBe(2);
  });
  it("③ une erreur : pour les deux, puis la suivante repart", async () => {
    const a = teamLeser(false).fuerDich(); const b = teamLeser(false).fuerDich(); await warte();
    loesen[0].nein(new Error("x"));
    await expect(a).rejects.toThrow("x"); await expect(b).rejects.toThrow("x");
    const c = teamLeser(false).fuerDich(); await warte(); expect(rufe).toBe(2); loesen[1].ok(0); await c;
  });
  it("④ Nur-Ansicht : rien ne part", async () => {
    expect(await teamLeser(true).fuerDich()).toBe(null); await warte(); expect(rufe).toBe(0);
  });
});
