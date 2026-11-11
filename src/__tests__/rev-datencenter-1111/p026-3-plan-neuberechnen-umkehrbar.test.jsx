// rev-datencenter 1111 · P026-3 (M1.r15a, parcours 026), repris de a/parcours-026-1111 @9ee16a370c — était ROUGE (1 témoin + 3 rouges), vert depuis la correction du module.
// ROUGE VOULU : « Plan ansehen » d'une Pflicht non couverte dit « Nicht umkehrbar. » (au plan ET dans la confirmation) pour un recalcul qui ne change rien, et ne dit jamais qui peut fournir la pièce — à verdir par la correction dans src/modules/datencenter/components/DatencenterPlan.jsx (l.9, l.20, l.32) et src/modules/datencenter/planSchritt.js (l.56)
// ============================================================
//  PARCOURS 026 (11.11.2026) — Einsatzleiter · Pflichten · Datencenter.
//
//  JOUÉ DANS L'APP (monde de banc, compte einsatzleiter) : Datencenter ›
//  « Zu klären » › carte « Pflicht nicht gedeckt vor dem Einsatz · <Person> ·
//  Testschein Pflicht » › « Plan ansehen ». S'ouvre « Plan — ein Ja pro
//  Schritt » avec UNE étape : « 1. Deckung neu berechnen · bereit ·
//  Nicht umkehrbar. · ✓ Schritt ausführen ».
//   ① « Nicht umkehrbar. » : l'étape ne change rien — c'est écrit dans la
//     source même (`lib/dokument/aktionsplan.js:44` : `neuBerechnen: null,
//     // ne change rien : rien à défaire`). L'écran (`DatencenterPlan.jsx:32-34`)
//     traduit « pas de chemin de retour » par « irréversible » : l'Einsatz-
//     leiter hésite devant un geste anodin, ou apprend à cliquer sans lire
//     les « Nicht umkehrbar. » qui comptent (« Neues Dokument beim Träger
//     anfordern » : une cloche partie ne se rappelle pas).
//   ② Pour une pièce jamais déposée (`fehlt`), le plan « se limite à dire qui
//     peut la fournir » (docstring de `planFuerFehlendeDeckung`, l.68-70) et
//     le range dans `anlass.loesbarDurch` (l.80) — mais AUCUN écran ne le
//     lit (grep : `loesbarDurch` n'a aucun lecteur hors aktionsplan.js et
//     impakt.js). Le plan montré ne dit donc rien d'utile.
//   ①bis La question « Schritt ausführen? » répète « Nicht umkehrbar. »
//     dans ses détails (`planSchritt.js:56`) : confirmer un geste anodin
//     présenté comme irréversible.
//  ATTENDU : pas de « Nicht umkehrbar. » sur un recalcul ; le plan nomme le
//  profil qui peut fournir la pièce (« Verantwortlich: Verwaltung »).
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { planFuerFehlendeDeckung } from "../../lib/dokument/aktionsplan.js";
import { planSchrittAusfuehren } from "../../modules/datencenter/planSchritt.js";
import DatencenterPlan from "../../modules/datencenter/components/DatencenterPlan.jsx";

const FEHLT = { id: "p026-fall", person: "Bank Person", bezeichnung: "Testschein Pflicht", ergebnis: "fehlt", autoritaet: "verwaltung", belege: [] };
const ABGELAUFEN = { ...FEHLT, id: "p026-fall-2", ergebnis: "abgelaufen", belege: ["md:d-p026"] };
const zeigen = (fall) => renderToStaticMarkup(createElement(DatencenterPlan, { plan: planFuerFehlendeDeckung(fall), erledigt: [] }));

describe("Parcours 026 · Datencenter › Plan ansehen (Pflicht nicht gedeckt)", () => {
  it("témoin : « Neues Dokument beim Träger anfordern » reste « Nicht umkehrbar. » (une cloche partie ne se rappelle pas)", () => {
    const html = zeigen(ABGELAUFEN);
    expect(html).toContain("Neues Dokument beim Träger anfordern");
    expect(html.split("Nicht umkehrbar.").length - 1).toBeGreaterThanOrEqual(1);
  });

  it("ROUGE ① : le recalcul (« Deckung neu berechnen ») n'est pas déclaré « Nicht umkehrbar. »", () => {
    const html = zeigen(FEHLT);
    expect(html).toContain("Deckung neu berechnen");
    expect(html, "un recalcul qui ne change rien n'est pas « irréversible »").not.toContain("Nicht umkehrbar.");
  });

  it("ROUGE ② : le plan d'une pièce manquante nomme qui peut la fournir (Verwaltung)", () => {
    const html = zeigen(FEHLT);
    expect(html).toContain("Verantwortlich");
    expect(html).toContain("Verwaltung");
  });

  it("ROUGE ①bis : la question « Schritt ausführen? » du recalcul ne dit pas « Nicht umkehrbar. »", async () => {
    const plan = planFuerFehlendeDeckung(FEHLT);
    let gefragt = null;
    const r = await planSchrittAusfuehren({ plan, schritt: plan.schritte[0], drole: "einsatzleiter",
      neuBerechnen: async () => "neu", fragen: async (q) => { gefragt = q; return true; },
      ausfuehren: async () => ({ stand: "fertig", erledigt: [{ gemessen: true }] }) });
    expect(gefragt && gefragt.text).toBe("Deckung neu berechnen");
    expect(r.ausgefuehrt).toBe(true);
    expect(gefragt.details, "la confirmation d'un recalcul ne parle pas d'irréversible").not.toContain("Nicht umkehrbar.");
  });
});
