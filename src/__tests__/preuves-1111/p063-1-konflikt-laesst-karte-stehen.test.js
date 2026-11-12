// ROUGE VOULU : après un refus « Anfrage bereits bearbeitet » (deux onglets sur la même Anfrage), le Leitstand ne relit pas et garde la carte périmée avec « Annehmen » — à verdir par la correction dans src/modules/kraftstoff/hooks.js (useLeitstand : aktion / revision / entscheidung relisent aussi en cas d'échec)
// ============================================================
//  PARCOURS 063 (Geschäftsführung · Kraftstoff) — F1.
//  Joué au navigateur (monde de banc local) : onglet 1 libère kfa-demo-1,
//  onglet 2 (déjà ouvert) libère la même → toast « Anfrage bereits bearbeitet
//  (Status angenommen) », et 10 s plus tard la carte est toujours
//  « eingereicht » avec « Annehmen & senden ». La personne réessaie, reçoit le
//  même refus, et doit recharger la page à la main.
//  Cause : hooks.js#useLeitstand — `entscheidung`, `aktion`, `revision` ne
//  lancent `refresh()` qu'APRÈS un succès ; un refus de la porte saute la
//  relecture.
//  Ce banc rend le VRAI hook (react-dom/server, comme les bancs du module),
//  fait refuser la porte, et compte les relectures demandées.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { useLeitstand } from "../../modules/kraftstoff/hooks.js";

function haken() {
  let lt = null;
  const Sonde = () => { lt = useLeitstand({ enabled: false, bearbeiter: "Geschäftsführung", rolle: "chefin" }); return null; };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  return lt;
}
const kraftstoffRelesen = (spy) => spy.mock.calls.filter(([f]) => f && Array.isArray(f.queryKey) && f.queryKey[0] === "kraftstoff").length;

afterEach(() => vi.restoreAllMocks());

describe("P063-F1 — un refus de la porte relit le Leitstand", () => {
  for (const [aktion, porte] of [["annehmen", "annehmen"], ["ablehnen", "ablehnen"], ["freigabeKorrigieren", "freigabeKorrigieren"], ["anfrageWiederOeffnen", "anfrageWiederOeffnen"]]) {
    it(`${aktion} : « bereits bearbeitet » → la carte périmée est relue`, async () => {
      vi.spyOn(kraftstoffRepository, porte).mockRejectedValue(new Error("Anfrage bereits bearbeitet (Status angenommen)"));
      const spy = vi.spyOn(queryClient, "invalidateQueries");
      const lt = haken();
      await expect(lt[aktion]({ anfrageId: "kfa-x", betragFreigegeben: 10, notiz: "n", grund: "g", betragNeu: 10 }))
        .rejects.toThrow(/bereits bearbeitet/);
      expect(kraftstoffRelesen(spy), "après un refus, l'écran doit relire l'état réel (sinon la carte « eingereicht » reste avec son bouton)")
        .toBeGreaterThan(0);
    });
  }
});
