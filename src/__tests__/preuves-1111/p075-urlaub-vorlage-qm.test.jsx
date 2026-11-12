// ROUGE VOULU : le QM (lecture seule) voit « 📤 Vorlage hochladen » dans Personal › Urlaub ; un fichier choisi
// part au serveur (saveFile : file:urlaubvorlage-… + state:fileindex) AVANT que la garde refuse — à verdir par
// la correction dans src/modules/verwaltung/components/VerwaltungBereich.jsx (l.1781-1790 et l.1934).
//
// PARCOURS 075 (QM · Anträge et Abwesenheit), 11.11.2026. Joué dans l'app bâtie (monde de banc local) :
// clic sur « Vorlage hochladen », fichier PDF → 201 POST app_state file:urlaubvorlage-… puis 201 state:fileindex,
// puis trois toasts dont deux « Keine Berechtigung … Personalakte & Verwaltung » identiques. Le fichier reste
// orphelin sur le serveur (aucune Vorlage posée, aucun lecteur).
//
// Ce banc rend le VRAI écran (UrlaubTab) sous un acteur de session, sans regex sur la source.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { UrlaubTab } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const VW = { urlaubKonto: {}, schulungen: [], urlaubVorlage: null, urlaubSaldo: {} };
const MA = [{ id: "ma-1", name: "Probe Eins", vertrag: "vollzeit" }];
const rendre = (drole) => {
  setVerlaufAkteur({ name: "Erika Probe", drole });
  return renderToStaticMarkup(createElement(UrlaubTab, { vw: VW, mitarbeiter: MA, toast: () => {}, akteur: "Erika Probe", rolle: drole }));
};
afterEach(() => setVerlaufAkteur(null));

describe("Personal › Urlaub : la Vorlage ne se téléverse que par qui peut l'écrire", () => {
  it("témoin : la Verwaltung a le bouton « Vorlage hochladen »", () => {
    expect(rendre("verwaltung")).toContain('data-anker="verwaltung-urlaub-vorlage"');
  });
  it("le QM (lecture seule) voit le refus de la garde ET n'a PAS le bouton qui écrit", () => {
    const html = rendre("qm");
    expect(html).toContain('data-testid="verwaltung-urlaub-schreibwache-refus"');   // la garde parle déjà
    expect(html).not.toContain('data-anker="verwaltung-urlaub-vorlage"');           // ROUGE aujourd'hui
  });
});
