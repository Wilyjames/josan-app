// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — 075-2 (parcours 075, QM), part antraege :
//  UNE KRANKMELDUNG MASQUÉE PAR LE SERVEUR (typ « abwesend ») N'AVAIT AUCUN DÉCIDEUR.
//
//  Pour qui ne doit pas lire le motif, le serveur livre l'Antrag en
//  `typ: "abwesend"` (voulu). `antragZiel("abwesend").entscheiden` rendait [] :
//  l'écran affichait « ⏳ Entscheidung: » suivi de RIEN.
//  Attendu : ceux qui décident dans les DEUX cas (Urlaub ET Krank) — la ligne
//  dit vrai quel que soit le motif caché, et ne le trahit pas (nommer les
//  seuls décideurs Krank, ou les seuls décideurs Urlaub, le dévoilerait).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { antragZiel, antragEntscheiderWort, antragEntscheidetWirklich } from "../logic.js";

afterEach(() => setSchreibRechteAktuell(null));

describe("075-2 · l'Antrag masqué « abwesend » nomme ses décideurs sans trahir le motif", () => {
  it("① la liste n'est plus vide : Geschäftsführung et Administrator", () => {
    expect(antragZiel("abwesend").entscheiden).toEqual(["chefin", "master"]);
    expect(antragEntscheiderWort("abwesend")).toBe("Geschäftsführung oder Administrator");
  });
  it("② chaque profil nommé décide VRAIMENT un Urlaub ET un Krank", () => {
    for (const d of antragZiel("abwesend").entscheiden) {
      expect(antragEntscheidetWirklich(d, "urlaub"), d).toBe(true);
      expect(antragEntscheidetWirklich(d, "krank"), d).toBe(true);
    }
  });
  it("③ le motif ne se devine pas : ni la liste Krank, ni la liste Urlaub", () => {
    const a = antragZiel("abwesend").entscheiden;
    expect(a).not.toEqual(antragZiel("krank").entscheiden);
    expect(a).not.toEqual(antragZiel("urlaub").entscheiden);
    expect(a).not.toContain("einsatzleiter");   // décide Krank seulement
    expect(a).not.toContain("lohn");            // décide Urlaub seulement
    expect(a).not.toContain("verwaltung");
  });
  it("④ témoins : Urlaub, Krank et un type inconnu ne changent pas", () => {
    expect(antragZiel("urlaub").entscheiden).toEqual(["chefin", "master", "lohn", "verwaltung"]);
    expect(antragZiel("krank").entscheiden).toEqual(["einsatzleiter", "chefin", "master"]);
    expect(antragZiel("nimporte").entscheiden).toEqual([]);
    expect(antragZiel("").entscheiden).toEqual([]);
  });
});
