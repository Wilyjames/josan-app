// (repris de a/parcours-098-1111, vert depuis rev-statistik P098) « Eigene Kosten erfassen » montre « 🎯 Direkt auf EINE Baustelle » alors que la
// Baustelle est « — Pauschal / global — » ; le coût enregistré part en PAUSCHAL (nach Einsatztagen) —
// le formulaire annonce une ventilation, le moteur en applique une autre. À verdir par la correction
// dans src/modules/statistik/components/StatistikBereich.jsx (KostenTab, `leer` l.1495 et la valeur
// du JosanWahl « Verteilung » l.1653) : afficher la règle EFFECTIVE (`wirkungFuer`, logic.js l.277-292).
//
// Parcours 098 (Administrator · Controlling › Kostenmodell), au navigateur : Freie Kategorie
// « Testkat », Bezeichnung « Miete Lager », Betrag 1000, Speichern sans toucher Baustelle ni
// Verteilung → liste « ⚖ Pauschal auf alle Baustellen (nach Einsatztagen) », Rentabilität :
// Pauschal-Umlage 263,16 € (Karlsruhe Gbf) + 736,84 € (BÜ Wiesloch). Le formulaire disait « Direkt ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import StatistikBereich from "../../modules/statistik/components/StatistikBereich.jsx";
import { wirkungFuer, WIRKUNG_META } from "../../modules/statistik/logic.js";
import { demoData } from "../../lib/demoData.js";

const toast = () => {};

describe("parcours 098 · Kostenmodell — le formulaire dit la ventilation qui s'appliquera", () => {
  it("le moteur ventile une position « direkt » SANS Baustelle en pauschal (fait établi)", () => {
    expect(wirkungFuer({ kategorie: "frei", kategorieFrei: "Testkat", verteilungsregel: "direkt", baustelle: "" })).toBe("pauschal_tage");
  });

  it("formulaire vierge (Baustelle « Pauschal / global ») : la Verteilung affichée n'est pas « Direkt auf EINE Baustelle »", () => {
    // la porte de lecture répond « vide » (aucune position, modèle standard) : l'écran se rend tout de suite
    queryClient.setQueryData(["statistik", "uebersicht"], { zuordnungen: {}, eigeneKosten: [], papierkorb: [], verwaltungKosten: [], fuhrparkKosten: [],
      alleKosten: [], abgeleiteteKosten: [], lagerwert: 0, herkunftsBilanz: [], einstellungen: { kostenmodell: {} } });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <StatistikBereich view="statkosten" data={demoData()} fin={{}} setFin={() => {}} fuelwk={{}} rechnreg={{}} ist={{}} toast={toast} goto={() => {}} drole="master" />
      </QueryClientProvider>);
    const i = html.indexOf("Verteilung");
    expect(i).toBeGreaterThan(-1);
    const feld = html.slice(i, i + 1200);
    expect(feld).not.toContain(WIRKUNG_META.direkt.label);
    expect(feld).toContain(WIRKUNG_META.pauschal_tage.label);
  });
});
