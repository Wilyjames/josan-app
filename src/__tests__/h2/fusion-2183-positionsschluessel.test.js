// ============================================================
//  H2 · storage.js:2183 — la fusion de rejeu travaillait CLÉ PAR CLÉ sur les
//  clés d'app_state dont l'index du Kasten est DANS LA CLÉ
//  (state:ist / anwesen / psaq / hinweise / elkontrolle, D6_POSITIONS_SCHLUESSEL),
//  sans les gardes D6 (positionsGeste). Après une ré-indexation de cascade côté
//  serveur, la saisie de l'appareil :
//   · écrasait l'entrée VOISINE décalée sous le même index ;
//   · naissait à un index libéré (mauvais Kasten, ou aucun).
//  Attendu : rien n'est écrit, l'entrée est GARÉE pour une décision explicite.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "./_fusion-welt.js";
import { D6_POSITIONS_SCHLUESSEL } from "../../lib/umzug/d6Ziele.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const W1 = "05.10.26";
const avant = { [`${W1}_3_1_0`]: "Popescu", [`${W1}_4_1_0`]: "Nowak", [`${W1}_5_1_0`]: "Yildiz" };
const server = { [`${W1}_3_1_0`]: "Nowak", [`${W1}_4_1_0`]: "Yildiz" };      // cascade : Kasten 3 retiré, 4 → 3, 5 → 4

describe("H2 · storage.js:2183 · pas de fusion clé par clé sur les clés positionnelles", () => {
  for (const K of D6_POSITIONS_SCHLUESSEL) {
    it(`${K} : saisie sur l'ancien index après ré-indexation → garée, le serveur intact`, async () => {
      const meins = { ...avant, [`${W1}_4_1_0`]: "Nowak (krank)", [`${W1}_5_1_0`]: "Yildiz ✓" };
      W.legeAn(K, avant);
      await S.sGet(K, null);
      W.wirf(NETZ());
      await S.sSet(K, meins);
      W.heile();
      W.fremdSchreibt(K, server, Date.now() - 60_000);
      const r = await S.ausstandSenden();
      expect(r.gesendet, "rien n'est parti").toBe(0);
      expect(W.wert(K), "ni l'entrée décalée écrasée, ni une naissance à l'index libéré").toEqual(server);
      const e = S.ausstehendeSchreibungen().find((x) => x.key === K);
      expect(e && e.grund, "garée").toBe("kollision");
      expect(e.geparkt, "garée, cause dite").toBeTruthy();
      expect(e.wartetAufBestaetigung, "visible").toBe(true);
      expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].json, "conservée entière").toBe(JSON.stringify(meins));
    });
  }

  it("témoin : le serveur n'a PAS bougé dans son contenu (seule la version) → la saisie part", async () => {
    const K = "state:anwesen";
    const meins = { ...avant, [`${W1}_4_1_0`]: "Nowak (krank)" };
    W.legeAn(K, avant);
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, meins);
    W.heile();
    W.fremdSchreibt(K, avant, Date.now() - 60_000);           // réécrit à l'identique
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(K)).toEqual(meins);
  });
  for (const K of D6_POSITIONS_SCHLUESSEL) {
    it(`tour 4 · ${K} : écritures DISJOINTES sans ré-indexation (base connue, mêmes index) → fusion comme ca85, rien n'est garé`, async () => {
      const basis = { [`${W1}_3_1_0`]: "", [`${W1}_7_1_0`]: "" };
      W.legeAn(K, basis);
      await S.sGet(K, null);
      W.wirf(NETZ());
      await S.sSet(K, { ...basis, [`${W1}_3_1_0`]: "8" });              // l'appareil : Kasten 3
      W.heile();
      W.fremdSchreibt(K, { ...basis, [`${W1}_7_1_0`]: "6" }, Date.now() - 60_000);   // le bureau : Kasten 7
      const r = await S.ausstandSenden();
      expect(r.gesendet, "la saisie part").toBe(1);
      expect(W.wert(K), "les deux Kästen sont là").toEqual({ [`${W1}_3_1_0`]: "8", [`${W1}_7_1_0`]: "6" });
      expect(S.ausstehendeSchreibungen().find((x) => x.key === K), "rien n'est garé").toBeUndefined();
    });
  }
});
