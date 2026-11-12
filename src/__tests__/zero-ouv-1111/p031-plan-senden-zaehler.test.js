// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la ligne « Plan senden » dit « N / N haben den Plan noch nicht erhalten » en comptant aussi ceux qui L'ONT reçu (version périmée), et « 1 Änderungen » — à verdir par la correction dans src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx (l.78 et l.84)
//
// PARCOURS 031 (Disposition · Einsatzsteuerung, 11.11.2026). Geste joué au
// téléphone, profil Einsatzleitung, KW 46 : Wochenplan → volet « PLAN SENDEN ».
// Obtenu : « 5 / 5 haben den Plan noch nicht erhalten » ET « ⚠ 1 Änderungen
// noch nicht gesendet » — les deux phrases se contredisent (la seconde suppose
// un envoi), et « 1 Änderungen » est un pluriel faux.
//
// Cause : `n = lage.zuSenden.length` (PlanSendenKnopf.jsx:62) — `zuSenden`
// = `[...offen, ...veraltet]` (planSenden.js:375), les deux dettes (ordre du
// 24.10, épinglé par src/__tests__/sim5-plansenden-knopf.test.js ③ : on GARDE
// `${n} / ${lage.mitFiche.length}`). C'est la PHRASE qui ment pour l'homme
// « veraltet » : il a reçu un plan, pas le plan actuel. Correction minimale :
// « haben den aktuellen Plan noch nicht erhalten » (l.78), et le singulier
// « Änderung » quand `lage.veraltet.length === 1` (l.84).
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../lib/woche.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import PlanSendenZeile from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";

const KW = { tag: "16.11-22.11.26", monday: "2026-11-15T23:00:00.000Z" };
const GESENDET = "2026-11-12T10:00:00.000Z";
const SPAETER = "2026-11-12T15:30:00.000Z";

function zeile() {
  const b = emptyBlock();
  b.titles = Array(7).fill("Baustelle Ost");
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Kunde Ost", anr: "A-1001",
    // la Schicht a été changée APRÈS l'envoi à Erika (tampon du planificateur)
    stand: { am: SPAETER, von: "Dispo" } };
  b.pers = [0, 1].map(() => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Erika Probe", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "Otto Probe", abgerechnet: "", auto: "" };
  const week = { ...KW, blocks: [b] };
  const stammdaten = { mitarbeiter: [{ id: "ma-erika", name: "Erika Probe" }, { id: "ma-otto", name: "Otto Probe" }] };
  // Erika a reçu le plan (avant le changement) ; Otto ne l'a jamais reçu.
  const waState = { [wKey(KW.tag, "Erika Probe")]: GESENDET };
  return renderToStaticMarkup(createElement(PlanSendenZeile, {
    data: { stammdaten, weeks: [week] }, week, wi: 0, hinweise: [], drole: "einsatzleiter",
    toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState,
  }));
}
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("PARCOURS 031 · Plan senden — les deux dettes se disent chacune avec son chiffre", () => {
  it("témoin : les deux dettes existent (le bouton envoie aux deux)", () => {
    expect(text(zeile())).toMatch(/Plan an alle senden \(2\)/);
  });

  it("la phrase ne dit pas qu'Erika n'a RIEN reçu : 1 / 2 « noch nicht erhalten », ou 2 / 2 « den aktuellen Plan »", () => {
    const t = text(zeile());
    expect(t).not.toMatch(/2 \/ 2 haben den Plan noch nicht erhalten/);
    expect(t).toMatch(/1 \/ 2 haben den Plan noch nicht erhalten|2 \/ 2 haben den aktuellen Plan noch nicht erhalten/);
  });

  it("la puce ambre ne dit pas « 1 Änderungen » (singulier, et ce sont des personnes)", () => {
    const t = text(zeile());
    expect(t).not.toMatch(/\b1 Änderungen\b/);
  });
});
