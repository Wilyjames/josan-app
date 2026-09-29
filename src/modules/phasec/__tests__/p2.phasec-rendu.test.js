// ============================================================
//  BANC P2 · SECOND ÉTAGE (CHAÎNE) — LES SIX ÉCRANS DE LA PHASE C
//  RENDUS, PUIS MESURÉS DANS LA CASCADE, AU BUREAU ET À 375 px.
//  29.09.2026 — clause 228 du Wortlaut, section 4C du concept.
//
//  POURQUOI DEUX ÉTAGES, ET POURQUOI CELUI-CI. Le premier étage
//  (`src/__tests__/p2.phasec-premium.test.js`) mesure la FEUILLE : il dit
//  ce que la cascade rend à un élément décrit à la main. Il serait vert
//  pour une règle parfaite que personne n'écrit à l'écran — c'est la leçon
//  du « déclencheur manquant » : la règle était juste, mais rien ne
//  l'appelait quand le fait arrivait.
//
//  Ce banc-ci ferme ce trou. Il REND vraiment les six écrans par
//  `react-dom/server`, récolte les classes qu'ils écrivent, et croise
//  chacune avec la feuille. Trois faits en sortent, qu'aucune relecture ne
//  donne :
//
//    ① toute classe écrite par un écran a une règle — une classe déclarée
//       nulle part n'obtient rien, sans erreur et sans trace, et c'est
//       exactement ce que P0 a trouvé six fois ;
//    ② les STRUCTURES dont les règles de ce lot dépendent existent
//       vraiment : la fermeture est bien un ENFANT de l'en-tête (sinon le
//       sélecteur `.phc-panel > .x > .x-kopf > .x-x` ne trouve personne et
//       la fermeture se pose n'importe où quand l'en-tête colle) ;
//    ③ ce que la cascade rend à ces classes-là, à 375 et à 1280 px, dans
//       les deux thèmes.
//
//  LES FIXTURES SONT INVENTÉES, ET ELLES LE DISENT. Une semaine, un
//  chantier, un client, deux documents : tout est fabriqué ici, tout porte
//  un nom manifestement faux (« Beispiel », « Muster », l'année 2099), et
//  RIEN ne vient d'un monde réel. Aucune donnée personnelle n'entre dans
//  le dépôt par ce fichier.
//
//  CE QU'IL NE PROUVE PAS. `renderToStaticMarkup` ne joue aucun
//  `useEffect`, ne pose aucun pixel, ne connaît pas la largeur d'un
//  glyphe, ne sait pas si un texte tient dans sa boîte, et ne dit pas si
//  un écran est beau. Un banc n'est pas un navigateur. La preuve d'écran
//  reste due : c'est P4.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare } from "../../../__tests__/_kaskade.js";

// ------------------------------------------------------------
//  ① `useQuery` remplacé : les écrans lisent, on leur rend du vide LU
//     (`[]`) plutôt que du non-lu (`undefined`), pour que leurs listes se
//     peignent au lieu de rester sur « wird geladen ».
// ------------------------------------------------------------
vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const data = o.initialData !== undefined ? o.initialData : [];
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

const { default: AkteAnsicht } = await import("../../projekte/components/AkteAnsicht.jsx");
const { default: DokumentAnsicht } = await import("../../dateien/components/DokumentAnsicht.jsx");
const { default: Checkliste } = await import("../../projekte/components/Checkliste.jsx");
const { default: KontrolleVorbereiten } = await import("../../projekte/components/KontrolleVorbereiten.jsx");
const { default: LnwTab } = await import("../../ln/components/LnwTab.jsx");
const { default: KundenStammdaten } = await import("../../verwaltung/components/KundenStammdaten.jsx");
const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
const { PHASEC_SCHIRME } = await import("../../../lib/phasec.js");

// ============================================================
//  LES FIXTURES — INVENTÉES, ET DITES TELLES.
//  Année 2099, « Beispiel », « Muster » : rien de ceci n'existe, ni ne
//  ressemble à quoi que ce soit qui existe.
// ============================================================
const JOUR = (n) => ({
  uhrzeit: "06:00-14:00", kunde: "Beispiel Bahn AG",
  anr: "A-209" + n, pnr: "P-209" + n, sap: "", shareId: "",
});
const SEMAINE = {
  tag: "2099-KW01", monday: "2099-01-05",
  titles: ["Baustelle Musterstrecke Nord"],
  blocks: [{
    titles: ["Baustelle Musterstrecke Nord"],
    addr: "Musterweg 1, 00000 Beispielstadt",
    rechnr: "",
    days: [JOUR(1), JOUR(2), JOUR(3), {}, {}, {}, {}],
  }],
};
const WEEKS = [SEMAINE];
const BAUSTELLE_KEY = "2099-KW01|0";
const DATA = { weeks: WEEKS, stammdaten: { kunden: [] }, ist: {} };

const DOKUMENT = {
  id: "muster-dok-1", wurzel: "muster-dok-1", version: 1,
  vorlage: "MUSTER-BOGEN", akte: "2099/0001", baustelle: BAUSTELLE_KEY,
  zustand: "entwurf", erstelltAm: "2099-01-06T08:00:00.000Z", von: "Beispiel Prüfer",
  felder: { baustelle: "Baustelle Musterstrecke Nord", pruefer: "Beispiel Prüfer" },
  tabellen: { positionen: [{ nr: "1", bezeichnung: "Musterposition", menge: "2" }] },
  rueckgabe: null,
};
/** Le GABARIT est indispensable : sans lui, `DokumentAnsicht` rend `null`
 *  (`if (!dokument || !G) return null`). Un banc qui l'oublierait mesurerait
 *  une page blanche en croyant mesurer un écran. Celui-ci est inventé de
 *  bout en bout, et ses quatre sortes de section sont là pour que l'écran
 *  peigne vraiment sa grille, ses cases, son tableau et ses signatures. */
const GABARIT = {
  id: "MUSTER-BOGEN", version: "1", titel: "Musterbogen",
  untertitel: "Erfundene Vorlage — nur für den Prüfstand",
  kopf: [
    { feld: "baustelle", label: "Baustelle" },
    { feld: "pruefer", label: "Prüfer" },
    { feld: "datum", label: "Datum" },
  ],
  abschnitte: [
    { titel: "Felder", art: "felder", felder: [{ feld: "bemerkung", label: "Bemerkung" }] },
    { titel: "Kästen", art: "kaesten", zeilen: [{ nr: "1", label: "Musterprüfpunkt" }] },
    {
      titel: "Positionen", art: "tabelle", tabelle: "positionen",
      spalten: [
        { feld: "nr", label: "Nr." },
        { feld: "bezeichnung", label: "Bezeichnung" },
        { feld: "menge", label: "Menge" },
      ],
    },
  ],
  unterschriften: [{ label: "Auftraggeber" }, { label: "Auftragnehmer" }],
};
/** `stammdaten.kunden` est une liste de NOMS, pas de fiches : c'est ce que
 *  `App.jsx` y met (« kunden:[...kundenStamm,n] »). Une liste d'objets
 *  passerait par `clean()` et peindrait « [object Object] » dans la bannière
 *  — mesuré au premier tour de ce banc, et c'est le banc qui avait tort. */
const STAMMDATEN = {
  kunden: ["Beispiel Bahn AG", "Muster Infra GmbH"],
  kundenStammdaten: [
    { name: "Beispiel Bahn AG", lnwTyp: "", vorlageVersion: "", gueltigAb: "", bemerkung: "" },
  ],
};

const RIEN = () => {};
const PROMESSE = async () => ({ ok: true });

/** Chaque écran du lot, avec ses props inventées et la classe racine qu'il
 *  DOIT peindre. Si la racine n'apparaît pas, le banc le dit : un écran qui
 *  retombe sur son état vide ne prouve rien de ce qu'on lui demande. */
const ECRANS = [
  ["Akte", () => createElement(AkteAnsicht, {
    data: DATA, baustelleKey: BAUSTELLE_KEY, onSchliessen: RIEN,
  }), "akt"],
  ["Dokument-Ansicht", () => createElement(DokumentAnsicht, {
    dokument: DOKUMENT, kette: [DOKUMENT], gabarit: GABARIT, darfSchreiben: true,
    akteur: "Beispiel Prüfer", toast: RIEN, onVersion: PROMESSE, onExport: PROMESSE,
    onZustand: PROMESSE, onRueckgabe: PROMESSE, onNeueVersion: PROMESSE, onSchliessen: RIEN,
  }), "dka"],
  ["Checkliste", () => createElement(Checkliste, {
    weeks: WEEKS, gruppe: { baustelle: "Baustelle Musterstrecke Nord", namen: [], anrs: ["A-2091"], pnrs: ["P-2091"] },
    aktenRegister: null, projekte: [], dokumente: [], darfSchreiben: true,
    onAkteAnlegen: RIEN, onEntwurfSpeichern: RIEN, onDokumentOeffnen: RIEN, onSchliessen: RIEN,
  }), "ckl"],
  ["Kontrolle vorbereiten", () => createElement(KontrolleVorbereiten, {
    week: SEMAINE, bi: 0, startTag: 0, sd: { kunden: [] }, akte: null,
    dokumente: [], akteur: "Beispiel Prüfer", darfSchreiben: true,
    onVorbereiten: PROMESSE, onSchliessen: RIEN, toast: RIEN,
  }), "kvb"],
  ["LNW-Vorbereitung (onglet)", () => createElement(LnwTab, {
    data: DATA, week: SEMAINE, ist: {}, akteur: "Beispiel Prüfer", darfSchreiben: true, toast: RIEN,
  }), "lnw-tab"],
  ["Kunden (onglet)", () => createElement(KundenStammdaten, {
    stammdaten: STAMMDATEN, setStammdaten: RIEN, darfSchreiben: true, toast: RIEN,
  }), "kst"],
];

/** Rend un écran et rend son HTML — ou l'exception, dite et non tue. */
function peindre(fabrique) {
  try {
    return { html: renderToStaticMarkup(fabrique()), tombe: null };
  } catch (e) {
    return { html: "", tombe: (e && e.message) || String(e) };
  }
}

const PEINTS = ECRANS.map(([nom, fabrique, racine]) => {
  const r = peindre(fabrique);
  return { nom, racine, ...r };
});

/** Le HTML de l'élément qui porte cette classe, balises ÉQUILIBRÉES.
 *  Couper au premier `</div>` venu ne marche pas : un en-tête contient des
 *  boîtes imbriquées, et la coupe tomberait dans la première d'entre elles.
 *  On compte donc les ouvertures et les fermetures de la même balise.
 *  Rend `null` si la classe est absente ou si les balises ne s'équilibrent
 *  pas — un `null` se lit comme un défaut, jamais comme un « rien ». */
function tranche(html, klasse) {
  const marque = 'class="' + klasse + '"';
  const i = String(html).indexOf(marque);
  if (i < 0) return null;
  const ouvre = html.lastIndexOf("<", i);
  const nom = (/^<([a-zA-Z][\w-]*)/.exec(html.slice(ouvre)) || [])[1];
  if (!nom) return null;
  const ouvrante = new RegExp("<" + nom + "(?=[\\s/>])", "g");
  const fermante = new RegExp("</" + nom + ">", "g");
  let profondeur = 0, pos = ouvre;
  while (pos < html.length) {
    ouvrante.lastIndex = pos; fermante.lastIndex = pos;
    const o = ouvrante.exec(html), f = fermante.exec(html);
    if (!f) return null;
    if (o && o.index < f.index) { profondeur++; pos = o.index + 1; continue; }
    profondeur--;
    if (profondeur === 0) return html.slice(ouvre, f.index + f[0].length);
    pos = f.index + 1;
  }
  return null;
}

/** Toutes les classes écrites par un HTML rendu. */
const klassenVon = (html) => {
  const out = new Set();
  for (const [, valeur] of String(html).matchAll(/class="([^"]*)"/g)) {
    for (const k of valeur.split(/\s+/)) if (k) out.add(k);
  }
  return out;
};

const R = resolveur(css);
const FEUILLE_NUE = ohneKommentare(css);
const HTML_C = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const INHALT = { tag: "main", classes: ["content"], attrs: {} };
const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
const mes = (thema, breite, ...els) =>
  R.rechnen([thema === "dunkel" ? HTML_D : HTML_C, INHALT, ...els], { thema, breite });
const deroulen = (v, thema) => {
  let x = v, n = 0;
  while (x && /^var\(--[\w-]+\)$/.test(String(x).trim()) && n++ < 8) {
    x = R.jeton(/^var\((--[\w-]+)\)$/.exec(String(x).trim())[1], thema);
  }
  return x;
};
const rendu = (m, prop, thema) => deroulen(R.wert(m, prop, thema), thema);
const VOILE = [el("div", "phc-voile"), el("div", "phc-panel")];

/** Les classes que la feuille n'a jamais à déclarer : les classes de
 *  service portées par un attribut de test, et celles qui viennent d'un
 *  composant partagé déjà gardé ailleurs. Liste FERMÉE et nommée. */
const SANS_REGLE_ATTENDUE = new Set([]);

// ============================================================
describe("CHAÎNE · les six écrans se peignent vraiment", () => {
  it("aucun écran ne tombe au rendu", () => {
    const tombes = PEINTS.filter((p) => p.tombe).map((p) => p.nom + " — " + p.tombe);
    expect(tombes, "un écran de la phase C ne se peint pas").toEqual([]);
  });

  it("chacun peint sa racine : un écran retombé sur son vide ne prouve rien", () => {
    const muets = PEINTS.filter((p) => !klassenVon(p.html).has(p.racine))
      .map((p) => p.nom + " — ." + p.racine + " absente");
    expect(muets, "un écran n a pas peint sa racine : les fixtures ne le nourrissent plus").toEqual([]);
  });

  it("la toile n est pas blanche : les six écrans écrivent ensemble plus de cent classes", () => {
    const toutes = new Set();
    for (const p of PEINTS) for (const k of klassenVon(p.html)) toutes.add(k);
    expect(toutes.size, "trop peu de classes : le banc mesurerait du vide").toBeGreaterThan(100);
  });

  it("aucun poison dans le HTML des six écrans", () => {
    // Les quatre poisons que la maison traque : un champ absent traversé
    // jusqu'au texte, un objet donné à un gabarit, un calcul parti d'une
    // valeur non numérique, une date que le formateur n'a pas su lire.
    const POISONS = ["undefined", "[object Object]", "NaN", "Invalid Date"];
    const trouves = [];
    for (const p of PEINTS) {
      for (const poison of POISONS) {
        if (p.html.includes(poison)) trouves.push(p.nom + " — " + poison);
      }
    }
    expect(trouves).toEqual([]);
  });
});

describe("CHAÎNE · ① toute classe écrite a une règle dans la feuille", () => {
  for (const p of PEINTS) {
    it(p.nom + " : chacune de ses classes est déclarée", () => {
      const sansRegle = [];
      for (const k of klassenVon(p.html)) {
        if (SANS_REGLE_ATTENDUE.has(k)) continue;
        // Une classe est déclarée si la feuille la nomme dans un sélecteur.
        if (!new RegExp("\\." + k.replace(/[-]/g, "\\-") + "(?![\\w-])").test(FEUILLE_NUE)) {
          sansRegle.push(k);
        }
      }
      expect(sansRegle, "classe écrite à l écran et déclarée nulle part").toEqual([]);
    });
  }

  it("TÉMOIN POSITIF — le détecteur voit bien une classe INCONNUE", () => {
    const faux = '<div class="p2-classe-qui-nexiste-pas"></div>';
    const sansRegle = [...klassenVon(faux)].filter(
      (k) => !new RegExp("\\." + k.replace(/[-]/g, "\\-") + "(?![\\w-])").test(FEUILLE_NUE));
    expect(sansRegle).toEqual(["p2-classe-qui-nexiste-pas"]);
  });
});

describe("CHAÎNE · ② les structures dont les règles de ce lot dépendent", () => {
  const html = (nom) => (PEINTS.find((p) => p.nom === nom) || {}).html || "";

  it("la fermeture est un ENFANT de l en-tête, sur les quatre panneaux", () => {
    // La règle qui colle l en-tête repositionne la fermeture par
    // `.phc-panel > .x > .x-kopf > .x-x`. Si la fermeture n était pas dans
    // l en-tête, le sélecteur ne trouverait personne : la fermeture
    // garderait son `top:0; right:0` d origine et sortirait du cadre dès
    // que l en-tête prend ses marges négatives. Le banc de cascade ne peut
    // pas voir cela — il mesure une pile qu on lui décrit. Ici, on la LIT.
    const cas = [
      ["Akte", "akt-kopf", "akt-x"],
      ["Dokument-Ansicht", "dka-kopf", "dka-x"],
      ["Checkliste", "ckl-kopf", "ckl-x"],
      ["Kontrolle vorbereiten", "kvb-kopf", "kvb-x"],
    ];
    const fautes = [];
    for (const [nom, kopf, x] of cas) {
      const h = html(nom);
      if (!h.includes('class="' + kopf + '"')) { fautes.push(nom + " : pas d en-tête ." + kopf); continue; }
      // La fermeture doit vivre DANS la tranche équilibrée de l en-tête.
      const dedans = tranche(h, kopf);
      if (dedans === null) { fautes.push(nom + " : ." + kopf + " mal formé"); continue; }
      if (!dedans.includes('class="' + x + '"')) fautes.push(nom + " : ." + x + " hors de ." + kopf);
    }
    expect(fautes, "une fermeture n est pas dans son en-tête").toEqual([]);
  });

  it("TÉMOIN POSITIF — la tranche équilibrée ne se laisse pas couper par une boîte imbriquée", () => {
    // Le premier jet de ce banc coupait au premier `</div>` venu : il
    // concluait que les quatre fermetures étaient hors de leur en-tête,
    // alors qu elles y sont. Voici ce que l instrument doit savoir faire.
    const faux = '<header class="a"><div class="b">x</div><button class="c"/></header><div class="c"></div>';
    const t = tranche(faux, "a");
    expect(t).toContain('class="b"');
    expect(t.endsWith("</header>")).toBe(true);
    // …et il dit non quand la classe n est pas là.
    expect(tranche(faux, "classe-absente")).toBeNull();
  });

  it("le pied de la Checkliste est bien la DERNIÈRE chose de son écran", () => {
    // C est la seule des quatre rangées d actions qu on colle au bas. Si un
    // bloc venait après elle, le pied collant le recouvrirait jusqu au bas
    // du panneau — et un pied qui cache un avertissement est pire qu un
    // pied lointain.
    const h = html("Checkliste");
    const i = h.lastIndexOf('class="ckl-akt"');
    expect(i, "la Checkliste ne peint pas son pied d actions").toBeGreaterThan(-1);
    const apres = h.slice(i);
    expect(apres, "un bloc suit le pied collant").not.toMatch(/class="ckl-(sek|tab-wrap|hinweis|fehler)"/);
  });

  it("l état vide de l hôte porte son motif ET son geste", () => {
    // `PhaseCSchirme` avec un écran demandé mais rien à montrer : c est le
    // cas que le concept appelle « un panneau qui ne sait pas de quoi il
    // parle ». Il ne doit ni se taire, ni se fermer tout seul.
    const r = peindre(() => createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: "clé-qui-nexiste-pas" },
      data: DATA, drole: "verwaltung", akteur: "Beispiel Prüfer",
      schreibRechte: null, toast: RIEN,
    }));
    expect(r.tombe, "l hôte tombe sur un écran sans objet").toBeNull();
    const k = klassenVon(r.html);
    expect([...k], "l état vide n a pas sa surface").toContain("phc-leer");
    expect([...k], "l état vide ne dit pas POURQUOI").toContain("empty-grund");
    expect([...k], "l état vide ne propose aucun geste").toContain("empty-tat");
    // Et la fermeture du haut dit pourquoi elle est là.
    expect(r.html, "la fermeture de l hôte n a pas de motif").toMatch(/class="phc-x"[^>]*title="/);
  });

  it("les champs désactivés de la fiche Kunde disent POURQUOI ils refusent", () => {
    const r = peindre(() => createElement(KundenStammdaten, {
      stammdaten: STAMMDATEN, setStammdaten: RIEN, darfSchreiben: false, toast: RIEN,
    }));
    expect(r.tombe).toBeNull();
    const muets = [];
    for (const [balise] of r.html.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)) {
      if (!/\bdisabled\b/.test(balise)) continue;
      if (!/\btitle="[^"]+"/.test(balise)) muets.push(balise.slice(0, 110));
    }
    expect(muets, "un champ refuse sans dire pourquoi").toEqual([]);
  });

  it("TÉMOIN POSITIF — quand le droit est là, aucun champ n est désactivé ni ne porte de motif vide", () => {
    const r = peindre(() => createElement(KundenStammdaten, {
      stammdaten: STAMMDATEN, setStammdaten: RIEN, darfSchreiben: true, toast: RIEN,
    }));
    expect(r.tombe).toBeNull();
    const grises = [...r.html.matchAll(/<(?:input|select|textarea)\b[^>]*\bdisabled\b[^>]*>/g)];
    expect(grises.length, "un champ reste grisé alors que le droit est là").toBe(0);
    expect(r.html, "une infobulle vide écrite en dur est un motif inventé").not.toContain('title=""');
  });

  it("aucun tiret muet ne tient lieu de valeur dans la fiche Kunde", () => {
    // « zu ergänzen » ou « nicht gemessen », jamais un tiret : un tiret ne
    // distingue pas « pas encore réglé » de « rien à régler ».
    const r = peindre(() => createElement(KundenStammdaten, {
      stammdaten: STAMMDATEN, setStammdaten: RIEN, darfSchreiben: false, toast: RIEN,
    }));
    expect(r.html, "un tiret muet tient lieu de valeur").not.toMatch(/>\s*[—–-]\s*</);
  });
});

describe("CHAÎNE · ③ ce que la cascade rend à ces classes, aux deux largeurs et dans les deux thèmes", () => {
  /** Les classes réellement peintes par les quatre panneaux, celles qui
   *  portent une cible : chacune doit atteindre 44 px à 375 px. */
  const CIBLES = ["akt-x", "akt-d-btn", "akt-mehr", "dka-x", "ckl-x", "kvb-x", "kst-tag"];

  it("chaque cible PEINTE atteint 44 px à 375 px, dans les deux thèmes", () => {
    const toutes = new Set();
    for (const p of PEINTS) for (const k of klassenVon(p.html)) toutes.add(k);
    const jugees = CIBLES.filter((c) => toutes.has(c));
    expect(jugees.length, "aucune cible de la liste n est peinte : le banc mesurerait du vide")
      .toBeGreaterThan(3);
    const sous = [];
    for (const thema of ["hell", "dunkel"]) {
      for (const cl of jugees) {
        const m = mes(thema, 375, ...VOILE, el("div", cl.slice(0, 3)), el("button", cl));
        const h = R.px(m, "height", thema);
        const mh = R.px(m, "min-height", thema);
        const haut = h === null ? mh : h;
        if (!(haut >= 44)) sous.push("." + cl + " (" + thema + ") : " + haut);
      }
    }
    expect(sous, "une cible peinte reste sous la loi du pouce").toEqual([]);
  });

  it("les quatre panneaux PEINTS rendent la surface de la maison dans les deux thèmes", () => {
    for (const thema of ["hell", "dunkel"]) {
      const carte = deroulen(R.wert(mes(thema, 1280, el("div", "card")), "background", thema), thema);
      for (const p of PEINTS) {
        const m = mes(thema, 1280, el("div", p.racine));
        const fond = rendu(m, "background", thema) || rendu(m, "background-color", thema);
        // L onglet LNW n est pas une carte : il vit DANS une section de son
        // module, et c est voulu. Il est nommé ici plutôt qu excusé en
        // silence.
        if (p.racine === "lnw-tab") { expect(fond).toBeNull(); continue; }
        expect(fond, p.nom + " (" + thema + ")").toBe(carte);
      }
    }
  });

  it("aucun des six écrans ne rend un défilement horizontal de page à 375 px", () => {
    // Le seul point de la charte 4B que le sweep du 29.09 a trouvé tenu
    // partout, 0 sur 741 : il le reste. Une largeur fixée en pixels sur une
    // racine d écran suffirait à le casser.
    for (const p of PEINTS) {
      const m = mes("hell", 375, ...VOILE, el("div", p.racine));
      const largeur = rendu(m, "width", "hell");
      if (largeur === null) continue;
      expect(largeur, p.nom + " : largeur figée à 375 px").not.toMatch(/^\d{3,}px$/);
    }
  });
});
