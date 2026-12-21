// (repris de a/parcours-098-1111, vert depuis rev-statistik P098) dans « Eigene Kosten erfassen », le champ « Freie Kategorie » affiche le texte d'aide
// « Bezeichnung » — alors que le champ suivant S'APPELLE « Bezeichnung ». On tape la désignation du coût
// dans la catégorie ; formulaire vide → « Freie Kategorie: Bezeichnung ist Pflicht ». À verdir par la
// correction dans src/modules/statistik/components/StatistikBereich.jsx l.1600 :
// `placeholder={tt("z. B. Miete Lager")}` (ou `tt("Name der Kategorie")`) — jamais « Bezeichnung ».
//
// Parcours 098 (Administrator · Controlling › Kostenmodell), au navigateur : capture du formulaire,
// colonnes « FREIE KATEGORIE [Bezeichnung] » puis « BEZEICHNUNG [ ] ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import StatistikBereich from "../../modules/statistik/components/StatistikBereich.jsx";
import { demoData } from "../../lib/demoData.js";

describe("parcours 098 · Kostenmodell — le champ « Freie Kategorie » ne se fait pas passer pour « Bezeichnung »", () => {
  it("le texte d'aide du champ Freie Kategorie n'est pas le nom du champ voisin", () => {
    queryClient.setQueryData(["statistik", "uebersicht"], { zuordnungen: {}, eigeneKosten: [], papierkorb: [], verwaltungKosten: [], fuhrparkKosten: [],
      alleKosten: [], abgeleiteteKosten: [], lagerwert: 0, herkunftsBilanz: [], einstellungen: { kostenmodell: {} } });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <StatistikBereich view="statkosten" data={demoData()} fin={{}} setFin={() => {}} fuelwk={{}} rechnreg={{}} ist={{}} toast={() => {}} goto={() => {}} drole="master" />
      </QueryClientProvider>);
    const i = html.indexOf("Freie Kategorie<input");
    expect(i).toBeGreaterThan(-1);
    const feld = html.slice(i, html.indexOf(">", i + 20) + 1);
    expect(feld).toMatch(/placeholder="[^"]+"/);
    expect(feld).not.toContain('placeholder="Bezeichnung"');
  });
});
