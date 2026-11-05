// ============================================================
//  05.11.2026 · LAUF 4, Gate Sweep, lot D — TROIS CORRECTIONS DU BANC,
//  CHACUNE ÉPINGLÉE PAR CE QU'ELLE RENDAIT FAUX.
//
//  ① `todoOrganisationZurueckziehen` et `todoPruefungAufheben` jugent `wer`.
//     L'écran passe `wer: akteur` (TeamleiterBereich.jsx:1561 et :689), et
//     `akteur` est la drole de session (App.jsx:6076). Le cahier écrivait
//     `wer: "chefin"` en dur : l'einsatzleiter signait « chefin » et passait
//     (WRONG ACTOR en FAIL, 28.11). La session l'emporte.
//  ② l'adaptateur de `todoStatus` jetait `grund` : le Wiederöffnen
//     (aufgabe.js:483, « braucht: grund ») ne pouvait jamais montrer sa garde.
//  ③ `kanonisch` rendait « <zeit> » pour une FRIST (minuit UTC pile, ce que
//     rend un champ date de l'écran) : 02.12 → 03.12 se lisait « le geste
//     n'écrit rien ». L'horloge reste volatile ; la date redevient juge.
// ============================================================
import { describe, it, expect } from "vitest";
import { argumenteBauen } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { kanonisch } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

const ctx = (drole) => ({ akteur: { name: "Marek Wolf", drole, rolle: drole }, tor: null, geste: { id: "t" } });

describe("① la rolle de session signe le retrait et la levée", () => {
  it("todoOrganisationZurueckziehen : wer = drole de session, pas le wer du cahier", async () => {
    const b = await argumenteBauen("koordinationRepository.todoOrganisationZurueckziehen",
      { id: "a-1", wer: "chefin", grund: "Frist passt nicht" }, ctx("einsatzleiter"));
    expect(b.args[0]).toEqual({ id: "a-1", wer: "einsatzleiter", grund: "Frist passt nicht" });
  });
  it("todoPruefungAufheben : même règle", async () => {
    const b = await argumenteBauen("koordinationRepository.todoPruefungAufheben",
      { id: "a-1", wer: "chefin", grund: "zu früh geprüft" }, ctx("teamleiter"));
    expect(b.args[0].wer).toBe("teamleiter");
    expect(b.args[0].grund).toBe("zu früh geprüft");
  });
});

describe("③ une Frist n'est pas une horloge", () => {
  it("minuit UTC pile se garde comme date, une heure d'écriture reste volatile", () => {
    expect(kanonisch({ organisationDeadline: "2026-12-03T00:00:00.000Z" }))
      .toEqual({ organisationDeadline: "2026-12-03" });
    expect(kanonisch({ organisationDeadline: "2026-12-03T00:00:00.000Z" }))
      .not.toEqual(kanonisch({ organisationDeadline: "2026-12-02T00:00:00.000Z" }));
    expect(kanonisch({ erledigt: "2026-11-26T22:05:00.000Z" })).toEqual({ erledigt: "<zeit>" });
  });
});
