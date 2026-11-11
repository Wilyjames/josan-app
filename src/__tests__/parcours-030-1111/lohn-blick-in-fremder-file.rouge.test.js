// ROUGE VOULU : « 💶 Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen » entre dans la file de
// l'Einsatzleitung (et du Lohn-Manager, et du QM), qui ne peuvent JAMAIS la fermer — à verdir par la correction
// dans src/lib/entscheidungen.js (règle `lohn_abrechnung_ungesehen`, l. 494 : la porter aux SEULS trois regards,
// `GESEHEN_ROLLEN` = chefin, teamleiter, master ; filtre de `entscheidungenFuer`, l. 1323).
//
// PARCOURS 030 (Einsatzleitung, 11.11.2026) : loupe « Lohn » → « ⚖ Stunden vom Lohn-Manager abgerechnet — noch
// nicht angesehen — nicht gemessen · Entscheidung → » ; un tap ouvre son Dossier : « ABSCHLUSS · Geschäftsführung,
// Teamleiter und Administrator haben die Abweichung alle drei als gesehen markiert. » — l'Einsatzleitung n'est pas
// du nombre, et `gesehenFehler("einsatzleiter")` la refuse (sim5-t11-decisions.test.js:267). Mesurée (une
// abrechnung non vue), l'entrée devient orange dans SA file, avec le nom de la personne et le chantier, sur une
// affaire de paie (G40, roles.js:279 : « l'Einsatzleitung ne voit EN AUCUN CAS les salaires ») — et elle y reste.
// Cause : la règle vise `durchfuehrung` (entscheidungen.js:496) pour atteindre le Teamleiter, et tout profil qui
// atteint `durchfuehrung` la reçoit (`entscheidungenFuer`, l. 1318-1323 : seul filtre = l'écran atteignable).
import { describe, it, expect } from "vitest";
import { entscheidungenFuer } from "../../lib/entscheidungen.js";
import { GESEHEN_ROLLEN, gesehenFehler } from "../../modules/zeitbefund/logic.js";

const welt = { lohnAbrechnungUngesehen: [{ title: "Testa Eins", baustelle: "Bf Testdorf", sid: "s1", id: "k1",
  tag: "2026-11-10", person: "Testa Eins", grund: "8:00 statt 7:30" }] };
const blick = (profil) => entscheidungenFuer(profil, welt).filter((e) => e.regel === "lohn_abrechnung_ungesehen");

describe("PARCOURS 030 · le regard sur le décompte du Lohn ne va qu'aux trois qui peuvent le fermer", () => {
  it("l'Einsatzleitung ne reçoit pas l'entrée (elle ne peut pas la marquer « gesehen »)", () => {
    expect(gesehenFehler("einsatzleiter")).not.toBe("");
    // Obtenu avant correction : 1 entrée « Stunden vom Lohn-Manager abgerechnet » (Testa Eins · Bf Testdorf).
    expect(blick("einsatzleiter")).toEqual([]);
  });
  it("ni le Lohn-Manager (qui ne se vise pas lui-même), ni le QM", () => {
    expect(blick("lohn")).toEqual([]);
    expect(blick("qm")).toEqual([]);
  });
  it("témoin : les trois regards la reçoivent", () => {
    for (const p of GESEHEN_ROLLEN) expect(blick(p).length, p).toBe(1);
  });
});
