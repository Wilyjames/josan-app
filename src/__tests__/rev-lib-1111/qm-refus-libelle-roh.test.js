// Repris du parcours 072 (P072-2), vert depuis rev-lib 11.11. Avant : ROUGE : le refus « LO setzen ✓ » (Lohn-Monat) dit « Rolle „qm“ » — le CODE interne — là où les autres portes disent « Rolle „Qualitätsmanagement“ » (DROLE_LABEL) — à verdir par la correction dans src/data/repositories/planung.js (planRechtFehler, l. 723)
//
// PARCOURS 072 (11.11.2026) · profil QM · zone heures / Lohn-Freigabe.
// Mesuré dans l'app locale (compte p-rolle-qm@bank.test, bureau 1366×768) :
// /lohnmonat → « LO setzen ✓ » → toast « Keine Berechtigung: Rolle „qm“ hat
// kein Schreibrecht „Einsatztabelle“ — den Plan schreibt die Einsatzplanung ».
// Sur le même écran LN, la porte de la maison (lib/torwache.js) dit « Rolle
// „Qualitätsmanagement“ ». Un utilisateur ne connaît pas le code « qm ».
// Le refus lui-même est juste (rien n'est écrit) ; seul le mot est faux.
import { describe, it, expect, afterAll } from "vitest";
import { planungRepository } from "../../data/repositories/planung.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const TAG = "2026-11-09";
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);
function semaine() {
  const b = emptyBlock();
  b.titles[0] = "P072 Muster Gbf";
  b.days[0].uhrzeit = "06:00-14:00"; b.days[0].kunde = "Musterkunde"; b.days[0].anr = "A-P072";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Test Person";
  b.mat = [];
  return { tag: TAG, monday: new Date("2026-11-09T12:00:00.000Z"), blocks: [b] };
}
afterAll(() => als(null));

describe("PARCOURS 072 · un refus nomme le profil par son NOM, jamais par son code", () => {
  it("la semaine (LO setzen, Einsatztabelle) : refusée au QM, avec « Qualitätsmanagement »", async () => {
    als("einsatzleiter");
    await planungRepository.writeWeek(TAG, semaine());
    als("qm");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].days[0].lo = "X";
    let fehler = null;
    try { await planungRepository.writeWeek(TAG, w); } catch (e) { fehler = String(e && e.message); }
    expect(fehler, "le QM ne peut pas écrire la semaine").toMatch(/Keine Berechtigung/);
    expect(fehler).toContain(`„${DROLE_LABEL.qm}“`);
    expect(fehler).not.toContain("„qm“");
  });

  // TÉMOIN (vert aujourd'hui) : ici la garde de la maison (seriellesRepository + torWache) refuse AVANT
  // `antwortRechtFehler` (bestaetigung/repository.js:89, même texte brut, mais injoignable pour le QM).
  it("témoin — la Bestätigung stellvertretend : refusée au QM, avec « Qualitätsmanagement »", async () => {
    als("qm");
    let fehler = null;
    try { await bestaetigungRepository.antwort({ tag: TAG, name: "M01 Test Person", schichtKey: "0|0", status: "bestaetigt" }); }
    catch (e) { fehler = String(e && e.message); }
    expect(fehler, "le QM ne confirme pas à la place d'un homme").toMatch(/Keine Berechtigung/);
    expect(fehler).toContain(`„${DROLE_LABEL.qm}“`);
    expect(fehler).not.toContain("„qm“");
  });
});
