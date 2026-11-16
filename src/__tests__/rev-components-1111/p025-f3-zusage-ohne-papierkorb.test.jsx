// (repris de a/parcours-025-1111 ; vert depuis rev-components 13, 757f2e2552 — rouge sur 757f2e2552^) — était ROUGE VOULU : la boîte « Krankmeldung bestätigen? » (et « Antrag genehmigen? ») s'ouvre avec l'icône CORBEILLE 🗑 et un bouton rouge, comme une suppression, alors qu'on CONFIRME — à verdir par la correction dans src/components/Bestaetigen.jsx l.81 (icône d'avertissement, pas de corbeille) ou, côté appelant, src/legacy/App.jsx l.13595 (`gefahr:kk.length>0` pour la Krank, `gefahr:false` pour « Antrag genehmigen? »).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Anträge.
//  JOUÉ EN LOCAL, 1366×768 : Anträge → Krankmeldung (AU ouverte) →
//  « Bestätigen ». La boîte qui s'ouvre porte une tuile rouge avec 🗑 et
//  « Ja, bestätigen » en rouge. Rien n'est supprimé : la Krankmeldung est
//  CONFIRMÉE. Sur un téléphone, l'icône de la corbeille fait hésiter
//  précisément sur le geste qu'on veut rapide (le remplaçant du matin).
//
//  CAUSE. `FrageHost` passe `gefahr = (option.gefahr !== false)` : TOUTE
//  question sans `gefahr:false` est rendue comme une suppression, et
//  `Bestaetigen` dessine 🗑 pour `gefahr` (l.80-81). App.jsx l.13595 appelle
//  frage({titel:"Krankmeldung bestätigen?", gefahr:true, …}) et
//  frage({titel:"Antrag genehmigen?", …}) sans `gefahr:false`.
//
//  Le banc rend la boîte EXACTEMENT comme l'hôte la rend pour ces deux appels.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../components/Bestaetigen.jsx";

/** Ce que FrageHost.jsx (l.60-72) fait d'une question. */
const wieDerHost = (o) => renderToStaticMarkup(createElement(Bestaetigen, {
  titel: o.titel, text: o.text, details: o.details, okLabel: o.okLabel,
  gefahr: o.gefahr !== false, wort: o.wort || null, eingabe: o.eingabe || null,
  onOk: () => {}, onAbbrechen: () => {} }));

describe("P025-F3 · confirmer une demande n'a pas la tête d'une suppression", () => {
  it("« Krankmeldung bestätigen? » (appel d'App.jsx l.13595, sans conflit d'Ist) : pas de corbeille", () => {
    const html = wieDerHost({ titel: "Krankmeldung bestätigen?", text: "Erika Muster (erfunden) · 11.11.2026", details: null, gefahr: true, okLabel: "Ja, bestätigen" });
    expect(html).toContain("Krankmeldung bestätigen?");
    expect(html).not.toContain("🗑");
  });
  it("« Antrag genehmigen? » (même ligne, sans `gefahr`) : pas de corbeille", () => {
    const html = wieDerHost({ titel: "Antrag genehmigen?", text: "Erika Muster (erfunden) · Urlaub / Abwesenheit", okLabel: "Ja, genehmigen" });
    expect(html).not.toContain("🗑");
  });
});
