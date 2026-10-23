// ============================================================
//  SIM5 · X16-LANG — L'ECRAN DEMANDE-T-IL LA TRADUCTION ?
//
//  Reproduction, au rendu, des ecarts mesures a l'ecran du staging le 21.10
//  entre 13 h 45 et 15 h 35 sous p-rolle-unterkunft et
//  p-rolle-fahrgemeinschaft, en fr, en, tr, pl et ro :
//   · ABW-X16-LANG-02/-05/-08/-11/-14 — « Entfernung unbekannt », « Preis
//     pro Nacht unbekannt », « Fahrt oder Unterkunft unbekannt »,
//     « Unterkunft bereits vorhanden », « keine Panne » restaient allemands ;
//   · ABW-X16-LANG-03/-06/-09/-12/-15 — « 5 Tage − 1 = 4 Nächte »,
//     « Einsatz läuft seit 3 Tag(en) », « 5 Tage in Folge », « kaum genutzt
//     (12 % der Tage) » : des phrases qui portent un nombre.
//
//  POURQUOI CE BANC A COTE DE CELUI DU DICTIONNAIRE. Le banc voisin
//  (`…-die-worte-ohne-eintrag`) mesure que la maison POSSEDE le mot. Il
//  serait vert avec un dictionnaire parfait que l'ecran ne consulte jamais —
//  c'est exactement la moitie du defaut : la decision Unterkunft et
//  l'efficacite Fuhrpark composent leur texte en allemand, et le composant le
//  peignait TEL QUEL (`{d.naechte.formel}`, `{g}`, `{pk.grund}`). Celui-ci
//  rend vraiment l'ecran, en francais, et lit ce qui en sort.
//
//  CE QU'IL NE PROUVE PAS. `renderToStaticMarkup` ne pose aucun pixel : la
//  preuve d'ecran reste due a la ligne de mesure, qui seule ferme l'etape.
//
//  LES FIXTURES SONT INVENTEES : des noms manifestement faux (« P-X16-… »),
//  aucune adresse reelle, aucune donnee personnelle, aucun reseau.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang, uebersetzungenLaden } from "../../../i18n.js";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-regeln")
      ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 }
      : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient {}
  const QueryClientProvider = ({ children }) => children;
  return { useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");
const { FahrzeugEffizienz } = await import("../../fuhrpark/components/FuhrparkBereich.jsx");

/** Un dossier sans distance ni prix : la decision ne peut rien chiffrer et
 *  ecrit ses « unbekannt » ; cinq jours de suite nourrissent les phrases a
 *  nombre (nuits, jours en file). */
const FAELLE = [{
  mitarbeiterId: "p-x16-ma-1", mitarbeiterName: "P-X16-MA-OHNE-MASS",
  baustelle: "P-X16-BAUSTELLE",
  tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"],
  nachtSchicht: false, routeKm: null, routeMinuten: null, plzStufe: "fern",
  fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
}];

let HTML = "";
let HTML_FZ = "";

beforeAll(async () => {
  setActiveLang("fr");
  await uebersetzungenLaden("fr");
  HTML = renderToStaticMarkup(createElement(UnterkunftEntscheidung, {
    faelle: FAELLE, messen: () => {}, toast: () => {},
    unterkuenfte: [{ id: "p-x16-haus-1", name: "P-X16-HAUS-EINS" }],
    akteur: "P-X16-VERWALTUNG", geladen: true }));
  HTML_FZ = renderToStaticMarkup(createElement(FahrzeugEffizienz, { e: {
    stufe: "pruefen", wort: "prüfen", summe: -20, luecken: [],
    punkte: [{ p: 5, grund: "keine Panne" }, { p: -25, grund: "kaum genutzt (12 % der Tage)" }],
  } }));
});

afterAll(() => setActiveLang("de"));

describe("SIM5 X16-LANG · la decision Unterkunft parle la langue choisie", () => {
  it("l'ecran se peint (sinon rien de ce qui suit ne prouve quoi que ce soit)", () => {
    expect(HTML.length).toBeGreaterThan(500);
  });

  // ABW-X16-LANG-02/-05/-08/-11/-14 : des libelles purs, rien ne les
  // empechait d'etre des clefs sinon l'appel manquant.
  for (const [allemand, francais] of [
    ["Entfernung unbekannt", "Distance inconnue"],
    ["Preis pro Nacht unbekannt", "Prix par nuit inconnu"],
  ]) {
    it(`« ${allemand} » sort traduit, pas en allemand`, () => {
      expect(HTML, "le mot allemand est encore peint").not.toContain(allemand);
      expect(HTML, "la traduction n'arrive pas a l'ecran").toContain(francais);
    });
  }

  // ABW-X16-LANG-03/-06/-09/-12/-15 : le nombre change a chaque dossier, le
  // gabarit NU est la clef, et les nombres reviennent apres la traduction.
  it("« 5 Tage − 1 = 4 Nächte » sort en francais, nombres compris", () => {
    expect(HTML).not.toContain("5 Tage − 1 = 4 Nächte");
    expect(HTML).toContain("5 jours − 1 = 4 nuits");
  });

  it("« 5 Tage in Folge » sort en francais", () => {
    expect(HTML).not.toContain("5 Tage in Folge");
    expect(HTML).toContain("5 jours consécutifs");
  });

  // La liste des motifs (`uke-motiv`) peignait elle aussi sa phrase nue : le
  // meme defaut, a un deuxieme endroit du meme ecran.
  it("le motif du dossier, qui porte lui aussi un nombre, sort en francais", () => {
    expect(HTML).not.toContain("Tage in Folge täglich hin und zurück");
    // L'apostrophe sort echappee (`&#x27;`) : on lit un morceau qui n'en
    // porte pas, plutot que de mesurer l'echappement de React.
    expect(HTML).toContain("aller-retour quotidien");
  });

  // ABW-X16-LANG-02, 1440 px : « Budget gesamt: offen » dans la fiche de
  // recherche. La fiche est COPIEE puis envoyee : elle se traduit la ou elle
  // est composee, pour que le texte lu et le texte copie soient le meme.
  it("la fiche de recherche ne garde pas « Budget gesamt: offen »", () => {
    expect(HTML).not.toContain("Budget gesamt: offen");
    expect(HTML).toContain("Budget total : non fixé");
  });
});

describe("SIM5 X16-LANG · l'efficacite Fuhrpark parle la langue choisie", () => {
  it("« keine Panne » sort traduit", () => {
    expect(HTML_FZ).not.toContain("keine Panne");
    expect(HTML_FZ).toContain("aucune panne");
  });

  it("« kaum genutzt (12 % der Tage) » sort traduit, son pourcentage garde", () => {
    expect(HTML_FZ).not.toContain("kaum genutzt");
    expect(HTML_FZ).toContain("peu utilisé (12 % des jours)");
  });
});
