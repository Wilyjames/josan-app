// ============================================================
//  SIM5 · X16-LANG — LE CENTRE ET LA DOCUMENTATION PARLENT-ILS LA LANGUE
//  CHOISIE ?
//
//  Reproduction, au rendu, des ecarts mesures a l'ecran du staging le 21.10
//  (niveau BROWSER_STAGING, `ist/formes-X16.json` sur `origin/sim5/mesure-s5`,
//  preuve `evidence/s5-formes-base-brut.json`), sous p-rolle-unterkunft et
//  p-rolle-fahrgemeinschaft, en fr, en, tr, pl et ro :
//
//   · ABW-X16-LANG-01/-04/-07/-10/-13 — « Lohnbuchhaltung »,
//     « Einsatzleitung », « LN-Management » restaient ALLEMANDS a l'ecran
//     `datencenter`, alors que le dictionnaire de la maison porte les trois
//     mots dans les cinq langues (i18n.js : « Comptabilite paie »,
//     « Direction des operations », « Gestion des LN »). Le releve brut les
//     donne aussi, mot pour mot, dans une cellule de l'ecran `dokumentation`
//     (`debordes[7].texte = "Lohnbuchhaltung"`, colonne « Erstellt von »).
//     Le mot est donc POSSEDE et jamais DEMANDE : c'est l'appel au
//     traducteur qui manque au moment de peindre.
//
//   · ABW-X16-LANG-02/-05/-08/-11/-14 — « Anhang Anfrage » (ecran
//     `datencenter`) et le sous-titre de l'ecran `dokumentation` n'avaient
//     AUCUNE entree au dictionnaire : il manquait l'entree, pas seulement
//     son application.
//
//  POURQUOI DEUX MESURES PAR DEFAUT. Le dictionnaire peut etre parfait et
//  l'ecran ne jamais le consulter ; l'ecran peut consulter un dictionnaire
//  vide. Chaque defaut est donc mesure DES DEUX COTES — la maison possede le
//  mot, et l'ecran le demande.
//
//  CE QU'IL NE PROUVE PAS. `renderToStaticMarkup` ne pose aucun pixel : la
//  preuve d'ecran reste due a la ligne de mesure, qui seule ferme l'etape.
//
//  LES FIXTURES SONT INVENTEES : des identifiants manifestement faux
//  (« X16-… »), aucune personne reelle, aucune adresse, aucun reseau.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang, uebersetzungenLaden, ttFor } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

// Le centre lit ses sources par react-query. On lui rend un monde minuscule :
// UNE Kraftstoff-Anfrage sans nom de fichier (son nom est donc celui que le
// centre pose lui-meme) et deposee par un PROFIL, pas par une personne.
const ANFRAGE = {
  id: "x16-anf-1", dateiId: "x16-datei-1", createdAt: "2099-10-01T08:00:00.000Z",
  name: "Lohnbuchhaltung", zielAdresse: "X16-ZIEL",
};

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey.join("/") : "";
    const data = cle === "datencenter/quellen"
      ? { fuelreq: { anfragen: [ANFRAGE] } }
      : cle === "datencenter"
        ? { sortFeld: "datum", sortRichtung: "desc", kategorien: null, dokumente: {} }
        : cle === "dateien/status" ? {} : [];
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

const { default: DatencenterView } = await import("../components/DatencenterView.jsx");
const { default: DokumentationBereich } = await import("../../dokumentation/components/DokumentationBereich.jsx");

/** Le sous-titre de l'ecran Dokumentation, tel que la mesure l'a lu. */
const DOK_SUB = "Alles, was in diesem Zeitraum getan wurde: das Buch der Abteilung"
  + " — geplant und geschehen, Abweichungen mit Grund, offene Posten, Belege.";

let DC = "";
let DOK = "";

beforeAll(async () => {
  setActiveLang("fr");
  await uebersetzungenLaden("fr");
  DC = renderToStaticMarkup(createElement(DatencenterView, {
    data: { weeks: [] }, toast: () => {}, drole: "kraftstoff" }));
  DOK = renderToStaticMarkup(createElement(DokumentationBereich, {
    drole: "lohn", akteur: "X16-AKTEUR", schreibRechte: null, toast: () => {} }));
});

afterAll(() => setActiveLang("de"));

describe("SIM5 X16-LANG · la maison POSSEDE le mot du profil dans les cinq langues", () => {
  for (const code of ["lohn", "einsatzleiter", "lnb"]) {
    it(`« ${DROLE_LABEL[code]} » a une traduction dans les cinq langues`, () => {
      for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
        const mot = ttFor(lang, DROLE_LABEL[code]);
        expect(mot, `${lang} : pas d'entree`).toBeTruthy();
        expect(mot, `${lang} : la valeur est sa propre clef`).not.toBe(DROLE_LABEL[code]);
      }
    });
  }
});

describe("SIM5 X16-LANG · l'ecran datencenter DEMANDE la traduction", () => {
  it("l'ecran se peint, et il porte bien la ligne de la piece", () => {
    expect(DC.length).toBeGreaterThan(500);
    expect(DC, "la piece de la fixture n'est pas dans le tableau").toContain("x16-anf-1");
  });

  // ABW-X16-LANG-01/-04/-07/-10/-13 : la colonne « Von » peignait le mot du
  // profil tel quel.
  it("la colonne « Von » rend le mot du profil en francais", () => {
    expect(DC, "le mot allemand est encore peint").not.toContain("Lohnbuchhaltung");
    expect(DC, "la traduction n'arrive pas a l'ecran").toContain("Comptabilit");
  });

  // ABW-X16-LANG-02/-05/-08/-11/-14 : le nom que le centre pose LUI-MEME
  // quand la source n'en porte aucun (`logic.js`, « Anhang Anfrage »).
  it("le nom que le centre pose lui-meme sort traduit", () => {
    expect(DC, "le nom pose par la maison est encore allemand").not.toContain("Anhang Anfrage");
    expect(DC).toContain(ttFor("fr", "Anhang Anfrage"));
    expect(ttFor("fr", "Anhang Anfrage"), "aucune entree au dictionnaire")
      .not.toBe("Anhang Anfrage");
  });
});

describe("SIM5 X16-LANG · l'ecran dokumentation DEMANDE la traduction", () => {
  it("l'ecran se peint", () => {
    expect(DOK.length).toBeGreaterThan(500);
  });

  // Le meme defaut, au meme endroit du meme lot : le chip du profil.
  it("le chip du profil rend le mot en francais", () => {
    expect(DOK, "le mot allemand est encore peint").not.toContain("Lohnbuchhaltung");
    expect(DOK).toContain("Comptabilit");
  });

  // ABW-X16-LANG-02/-05/-08/-11/-14 : le sous-titre compose en dur.
  it("le sous-titre de l'ecran a une entree, dans les cinq langues", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      expect(ttFor(lang, DOK_SUB), `${lang} : aucune entree`).not.toBe(DOK_SUB);
    }
  });

  it("le sous-titre sort en francais a l'ecran", () => {
    expect(DOK, "la phrase allemande est encore peinte").not.toContain("das Buch der Abteilung");
    expect(DOK).toContain(ttFor("fr", DOK_SUB).slice(0, 30));
  });
});
