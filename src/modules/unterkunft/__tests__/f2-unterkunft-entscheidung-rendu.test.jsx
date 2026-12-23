// ============================================================
//  F2 · SECOND ÉTAGE (CHAÎNE) — L'ÉCRAN UNTERKUNFT-ENTSCHEIDUNG PEINT,
//  PUIS MESURÉ DANS LA CASCADE, AU BUREAU ET À 375 px.
//  Update 13 du concept (Wortlaut 219), rendu de la clause 228, ancres du
//  registre F7, champs patients de la clause 249.
//
//  POURQUOI CE BANC EXISTE À CÔTÉ DE LA RECETTE. Le banc de recette
//  (`f2-unterkunft-entscheidung-rezept`) mesure la RÈGLE et les PORTES. Il
//  serait vert pour un calcul parfait que personne n'affiche : c'est la
//  leçon du « déclencheur manquant ». Celui-ci rend vraiment l'écran par
//  `react-dom/server` et croise ce qu'il écrit avec la feuille construite.
//
//  CE QU'IL PROUVE :
//   ① l'écran se peint, et il peint sa racine ;
//   ② toute classe qu'il écrit a une règle dans la feuille ;
//   ③ aucun des quatre poisons de la maison (« undefined », « [object
//      Object] », « NaN », « Invalid Date ») ne sort à l'écran ;
//   ④ les ancres du registre F7 sont là, et elles sont STABLES : un mot
//      traduit n'est pas une prise ;
//   ⑤ à 375 px, chaque cible peinte atteint 44 px, dans les deux thèmes ;
//   ⑥ le bloc de style de F2 n'écrit aucune couleur en dur et n'ajoute
//      aucun `!important` ;
//   ⑦ ce que l'écran REFUSE, il l'explique : un bouton désactivé porte son
//      `title` ;
//   ⑧ un inconnu reste un inconnu : « prüfen », « Regel fehlt »,
//      « unbekannt » se lisent à l'écran, jamais un zéro de complaisance.
//
//  CE QU'IL NE PROUVE PAS. `renderToStaticMarkup` ne joue aucun
//  `useEffect`, ne pose aucun pixel et ne dit pas si l'écran est beau. Un
//  banc n'est pas un navigateur : la preuve d'écran reste due.
//
//  LES FIXTURES SONT INVENTÉES. Des noms manifestement faux (« P-F2-… »),
//  aucune adresse réelle, aucune donnée personnelle, aucun réseau, aucune
//  écriture.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL } from "../../../__tests__/_kaskade.js";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";

// Les lectures de l'écran rendent du vide LU (`[]` / les paramètres par
// défaut), pas du non-lu : sinon l'écran reste sur son squelette et le banc
// mesurerait une attente au lieu d'un écran.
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
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");

/** Deux cas inventés : un lointain de cinq jours (le dossier prioritaire de
 *  la recette) et un proche d'un jour (celui qui ne doit rien déclencher). */
const FAELLE = [
  {
    mitarbeiterId: "p-f2-ma-1", mitarbeiterName: "P-F2-MA-FERN",
    baustelle: "P-F2-BAUSTELLE-FERN",
    tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"],
    nachtSchicht: false, routeKm: 400, routeMinuten: null, plzStufe: "fern",
    fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
  },
  {
    mitarbeiterId: "p-f2-ma-2", mitarbeiterName: "P-F2-MA-NAH",
    baustelle: "P-F2-BAUSTELLE-NAH", tage: ["2099-10-05"],
    nachtSchicht: false, routeKm: null, routeMinuten: null, plzStufe: "nah",
    fahrtenProWoche: 1, vorhandeneUnterkunft: null, freiePlaetze: 3, heute: "2099-10-03",
  },
];

function peindre(props) {
  try {
    return { html: renderToStaticMarkup(createElement(UnterkunftEntscheidung, props)), tombe: null };
  } catch (e) { return { html: "", tombe: (e && e.message) || String(e) }; }
}

const PEINT = peindre({ faelle: FAELLE, messen: () => {}, toast: () => {},
  unterkuenfte: [{ id: "p-f2-haus-1", name: "P-F2-HAUS-EINS" }],
  akteur: "P-F2-VERWALTUNG", geladen: true });
const HTML = PEINT.html;

const klassenVon = (html) => {
  const out = new Set();
  for (const [, v] of String(html).matchAll(/class="([^"]*)"/g))
    for (const k of v.split(/\s+/)) if (k) out.add(k);
  return out;
};

const OHNE_SCHLUSS = new Set(["br", "hr", "img", "input", "meta", "link", "source",
  "area", "base", "col", "embed", "param", "track", "wbr"]);
const TASTBAR = new Set(["button", "input", "select", "textarea", "a"]);

/** Chaque cible tactile avec sa VRAIE chaîne d'ancêtres : une mesure faite
 *  sous un parent inventé dirait autre chose que l'écran. */
function interaktiveVon(html) {
  const out = [], pile = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
  let m;
  while ((m = re.exec(String(html)))) {
    const [, fermante, tag, attrs, auto] = m;
    if (fermante) {
      for (let i = pile.length - 1; i >= 0; i--) if (pile[i].tag === tag) { pile.length = i; break; }
      continue;
    }
    const trouve = /class="([^"]*)"/.exec(attrs);
    const el = { tag, classes: (trouve ? trouve[1] : "").split(/\s+/).filter(Boolean), attrs: {} };
    if (/(^|\s)disabled(\s|=|$)/.test(attrs)) el.attrs.disabled = "";
    // 01.10.2026 : le `type` aussi — DatumFeld pose un champ de date natif
    // sans classe dans son cadre, et sa hauteur vient de la règle
    // `.datum-feld input[type=date]` ; sans l'attribut, le résolveur ne la
    // voyait pas et mesurait « null » (faux rouge).
    const typ = /(^|\s)type="([^"]*)"/.exec(attrs);
    if (typ) el.attrs.type = typ[2];
    if (TASTBAR.has(tag)) out.push({ el, kette: pile.slice() });
    if (!OHNE_SCHLUSS.has(tag) && !auto) pile.push(el);
  }
  return out;
}

const R = resolveur(css);
const FEUILLE_NUE = ohneKommentare(css);
const HTML_C = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const INHALT = { tag: "main", classes: ["content"], attrs: {} };

/** Le bloc de F2 dans la feuille, isolé par ses deux bornes nommées.
 *
 *  LA COUPE PART DU `/*` QUI OUVRE L'EN-TÊTE, pas du marqueur lui-même.
 *  Premier jet : je coupais sur « == ANKER-F2… == », donc AU MILIEU du
 *  commentaire d'en-tête. `ohneKommentare` ne voyait plus son ouverture, ne
 *  pouvait plus le retirer, et le banc lisait le mot « !important » dans MA
 *  PROPRE PHRASE (« aucun !important ») comme une déclaration de la feuille.
 *  Un instrument qui accuse son propre commentaire fabrique un faux rouge. */
const BLOC_F2 = (() => {
  const marque = css.indexOf("== ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG ==");
  const a = marque >= 0 ? css.lastIndexOf("/*", marque) : -1;
  const fin = css.indexOf("---- fin ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG ----");
  const b = fin >= 0 ? css.indexOf("*/", fin) + 2 : -1;
  return a >= 0 && b > a ? ohneKommentare(css.slice(a, b)) : "";
})();

// ============================================================
describe("F2 · CHAÎNE — l'écran se peint vraiment", () => {
  it("① il ne tombe pas, et il peint sa racine", () => {
    expect(PEINT.tombe, "l'écran ne se peint pas").toBeNull();
    expect(klassenVon(HTML).has("uke"), ".uke absente : les fixtures ne le nourrissent plus").toBe(true);
    expect(klassenVon(HTML).has("uke-fall"), "aucun dossier peint").toBe(true);
  });

  it("② toute classe écrite a une règle dans la feuille", () => {
    const sansRegle = [...klassenVon(HTML)].filter((k) =>
      !new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![\\w-])").test(FEUILLE_NUE));
    expect(sansRegle, "classe écrite à l'écran et déclarée nulle part").toEqual([]);
    // TÉMOIN POSITIF : le détecteur voit bien une classe inconnue.
    const faux = [...klassenVon('<div class="f2-klasse-die-es-nicht-gibt"></div>')].filter((k) =>
      !new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![\\w-])").test(FEUILLE_NUE));
    expect(faux).toEqual(["f2-klasse-die-es-nicht-gibt"]);
  });

  it("③ aucun poison dans le HTML de l'écran", () => {
    const trouves = ["undefined", "[object Object]", "NaN", "Invalid Date"]
      .filter((p) => HTML.includes(p));
    expect(trouves).toEqual([]);
  });
});

describe("F2 · CHAÎNE — les ancres du registre F7 sont là, et stables", () => {
  const ANKER = [
    "unterkunft-entscheidung",
    "unterkunft-entscheidung.parameter",
    "unterkunft-entscheidung.liste",
    "unterkunft-entscheidung.fall",
    "unterkunft-entscheidung.fall.stand",
    "unterkunft-entscheidung.fall.entfernung",
    "unterkunft-entscheidung.fall.naechte",
    "unterkunft-entscheidung.fall.fahrt",
    "unterkunft-entscheidung.fall.unterkunft",
    "unterkunft-entscheidung.fall.ersparnis",
    "unterkunft-entscheidung.fall.dringlichkeit",
    "unterkunft-entscheidung.fall.suche",
    "unterkunft-entscheidung.fall.messen",
    "unterkunft-entscheidung.fall.angebot.haus",
    "unterkunft-entscheidung.fall.angebot.name",
    "unterkunft-entscheidung.fall.angebot.quelle",
    "unterkunft-entscheidung.fall.angebot.preis",
    "unterkunft-entscheidung.fall.angebot.fix",
    "unterkunft-entscheidung.fall.angebot.lokal",
    "unterkunft-entscheidung.fall.angebot.storno",
    "unterkunft-entscheidung.fall.wahl.unterkunft",
    "unterkunft-entscheidung.fall.wahl.fahrt",
    "unterkunft-entscheidung.fall.wahl.offen",
    "unterkunft-entscheidung.fall.festhalten",
  ];

  it("④ chaque ancre annoncée au registre est écrite par l'écran", () => {
    const fehlend = ANKER.filter((a) => !HTML.includes(`data-anker="${a}"`));
    expect(fehlend, "ancre annoncée et jamais peinte").toEqual([]);
  });

  it("⑤ une ancre ne contient aucun mot traduit : une recette la vise par son nom", () => {
    const anker = [...HTML.matchAll(/data-anker="([^"]*)"/g)].map((m) => m[1]);
    expect(anker.length).toBeGreaterThan(20);
    const suspects = anker.filter((a) => !/^[a-z0-9.-]+$/.test(a));
    expect(suspects, "une ancre porte autre chose que son nom stable").toEqual([]);
  });
});

describe("F2 · CHAÎNE — la loi du pouce et le rendu premium", () => {
  it("⑥ à 375 px, chaque cible peinte atteint 44 px, dans les deux thèmes", () => {
    const cibles = interaktiveVon(HTML);
    expect(cibles.length, "aucune cible peinte : le banc mesurerait du vide").toBeGreaterThan(8);
    const sous = [], versteckt = new Set();
    for (const thema of ["hell", "dunkel"]) {
      for (const c of cibles) {
        const m = R.rechnen([thema === "dunkel" ? HTML_D : HTML_C, INHALT, ...c.kette, c.el],
          { thema, breite: 375 });
        const nom = c.el.tag + (c.el.classes.length ? "." + c.el.classes.join(".") : "");
        if (String(R.wert(m, "display", thema) || "").trim() === "none") { versteckt.add(nom); continue; }
        const h = R.px(m, "height", thema);
        const mh = R.px(m, "min-height", thema);
        const haut = h === null ? mh : h;
        const ligne = `${nom} (${thema}) : ${haut}`;
        if (!(haut >= 44) && !sous.includes(ligne)) sous.push(ligne);
      }
    }
    expect(sous, "une cible peinte reste sous la loi du pouce").toEqual([]);
    expect([...versteckt].sort(), "la liste des cibles cachées a changé").toEqual([]);
    // UN BUDGET DIT VAUT MIEUX QU UN ROUGE DE MACHINE CHARGEE (08.10.2026,
    // decision 456 de la coordination). Ce cas a rendu ROUGE dans la suite de
    // la chaine 7 bis en depassant les 20 secondes par defaut : 21,9 s. Ce
    // n etait PAS une assertion, et la regle est tenue : rejoue sur machine
    // libre il passe et ne prend que 8,85 s, mesure faite avant d ecrire ce
    // budget plutot que supposee.
    //
    // POURQUOI CE CAS EST LENT, ET POURQUOI IL LE RESTERA. Il resout la
    // cascade de la feuille UNE FOIS PAR CIBLE ET PAR THEME, et la feuille
    // grandit a chaque lot : le cout suit sa taille, pas la qualite du code
    // mesure. Un budget de 20 s le rendait donc rouge chaque fois que six
    // fenetres se partagent la machine, et quelqu un repartait chasser un
    // defaut qui n existe pas. Soixante secondes laissent sept fois la
    // mesure a chaud, et restent un PLAFOND : si ce cas vient a les
    // depasser, c est que son cout a vraiment change et il faut le regarder,
    // pas relever le chiffre.
  }, 60000);

  it("⑦ à 375 px, les faits et l'offre passent en UNE colonne", () => {
    for (const klasse of ["uke-fakten", "uke-angebot"]) {
      const m = R.rechnen([HTML_C, INHALT, { tag: "div", classes: ["uke"], attrs: {} },
        { tag: "div", classes: [klasse], attrs: {} }], { thema: "hell", breite: 375 });
      expect(String(R.wert(m, "grid-template-columns", "hell") || "").trim(), klasse).toBe("1fr");
    }
  });

  it("⑧ le bloc de F2 n'écrit aucune couleur en dur et n'ajoute aucun !important", () => {
    expect(BLOC_F2.length, "le bloc nommé de F2 est introuvable dans la feuille").toBeGreaterThan(500);
    const enDur = [...BLOC_F2.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0]);
    expect(enDur, "charte 4B : aucune couleur en dur").toEqual([]);
    const gabarit = [...BLOC_F2.matchAll(/\$\{[^}]+\}/g)].map((m) => m[0]);
    expect(gabarit, "une couleur citée par le gabarit échappe au thème sombre").toEqual([]);
    expect(BLOC_F2.includes("!important"), "plafond des !important").toBe(false);
    // TÉMOIN POSITIF : le détecteur de couleur en dur voit bien un hex.
    expect(HEX_SEUL.test("#B0893C")).toBe(true);
  });
});

describe("F2 · CHAÎNE — ce que l'écran refuse, il l'explique", () => {
  it("⑨ un geste désactivé porte son motif dans son `title`", () => {
    const boutons = [...HTML.matchAll(/<button[^>]*>/g)].map((m) => m[0])
      .filter((b) => /(^|\s)disabled(\s|=|>)/.test(b));
    expect(boutons.length, "aucun bouton désactivé : le cas n'est pas mesuré")
      .toBeGreaterThan(0);
    const muets = boutons.filter((b) => !/title="[^"]+"/.test(b));
    expect(muets, "un refus sans motif est un mur").toEqual([]);
  });

  it("⑩ un inconnu reste un inconnu : ni zéro ni tiret muet à la place d'un manque", () => {
    // Le cas proche n'a AUCUNE distance mesurée : l'écran doit le dire.
    expect(HTML, "la distance inconnue se nomme").toContain("unbekannt");
    // Le prix par nuit n'est pas saisi : le coût de l'offre reste « prüfen ».
    expect(HTML).toContain("Preis pro Nacht unbekannt");
    // Le plafond n'existe pas (clause 224 ⑥) : jamais « innerhalb des
    // Deckels ». C'est le défaut que ce banc a trouvé le 30.09 : les deux
    // sorties anticipées de `unterkunftKosten` ne portaient pas
    // `deckelStand`, et l'écran affirmait être dans une limite qui n'existe
    // pas, pour un dossier sans prix.
    // WORTLAUT 273 ④ : pas de plafond fixe, la limite suit la
    // Wirtschaftlichkeit de chaque dossier ; l'écran le dit.
    expect(HTML).toContain("kein fester Deckel");
    expect(HTML).not.toContain("innerhalb des Deckels");
    expect(HTML).not.toContain("über dem hinterlegten Deckel");
    // Les seuils de la clause 224 portent leur marque, même repliés.
    expect(HTML).toContain("Vorschlag, von JOSAN zu bestätigen");
  });

  it("⑪ l'adresse privée du salarié n'est nulle part dans le HTML rendu", () => {
    // Les fixtures ne portent aucune adresse : le contrôle est donc posé sur
    // ce que l'écran PROMET, la phrase qu'il affiche, et sur les liens.
    expect(HTML).toContain("Die Privatadresse des Mitarbeiters wird nie mitgegeben.");
    // CONCEPT DU 30.09, §4 : Proprietaire a choisi les services, « des boutons
    // vers Booking, Airbnb ». Un lien externe n'est donc plus interdit ; ce
    // qui reste interdit, c'est un AUTRE domaine, et une personne dans l'URL
    // (ni son nom, ni son adresse, ni son identifiant).
    const hrefs = [...HTML.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
    const extern = hrefs.filter((h) => /^https?:/.test(h));
    expect(extern.length, "les deux boutons du concept sont peints").toBeGreaterThanOrEqual(2);
    const fremd = extern.filter((h) => !/^https:\/\/www\.(booking\.com|airbnb\.de)\//.test(h));
    expect(fremd, "aucun domaine hors des deux services choisis").toEqual([]);
    const mitPerson = extern.filter((h) => /P-F2-MA|p-f2-ma/.test(decodeURIComponent(h)));
    expect(mitPerson, "aucune personne dans un lien externe").toEqual([]);
  });
});
