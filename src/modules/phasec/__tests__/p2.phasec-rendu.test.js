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
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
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
//  LES FIXTURES VIENNENT DE `_phasec-fixtures.js`, ET C'EST VOULU.
//  Le banc des ancres (`p2.phasec-anker`, clause 232) rend les MÊMES
//  écrans. Deux copies des mêmes fixtures auraient divergé au premier
//  champ ajouté, et l'un des deux bancs aurait mesuré un écran que l'autre
//  ne connaît plus. Année 2099, « Beispiel », « Muster » : rien de tout
//  cela n'existe, et aucune donnée personnelle n'entre ici.
// ============================================================
const { ecransBauen, STAMMDATEN, DATA, RIEN } = await import("./_phasec-fixtures.js");

const ECRANS = ecransBauen(createElement, {
  AkteAnsicht, DokumentAnsicht, Checkliste, KontrolleVorbereiten, LnwTab, KundenStammdaten,
});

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

/** Les balises qui n'ont pas de fermeture : les empiler ferait de tout ce
 *  qui suit leur descendance, et la chaîne d'ancêtres serait fausse. */
const OHNE_SCHLUSS = new Set(["br", "hr", "img", "input", "meta", "link", "source",
  "area", "base", "col", "embed", "param", "track", "wbr"]);

/** Les balises sur lesquelles un doigt se pose : boutons, champs, listes
 *  déroulantes, liens. Chacune doit atteindre la loi du pouce. */
const TASTBAR = new Set(["button", "input", "select", "textarea", "a"]);

/**
 *  CHAQUE ÉLÉMENT TACTILE D'UN HTML RENDU, AVEC SA VRAIE CHAÎNE D'ANCÊTRES.
 *
 *  Un simple relevé de classes ne suffit pas : `.akt-akt>button` et
 *  `.phc-panel>.ckl>.ckl-akt` ne s'appliquent qu'à une profondeur donnée.
 *  Mesurer un bouton sous un parent inventé rendrait une valeur que l'écran
 *  ne rend pas — un vert qui ne prouve rien.
 *
 *  Rend `[{ el, kette }]`, `kette` de la racine vers le parent immédiat.
 */
function interaktiveVon(html) {
  const out = [];
  const pile = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
  let m;
  while ((m = re.exec(String(html)))) {
    const [, fermante, tag, attrs, auto] = m;
    if (fermante) {
      for (let i = pile.length - 1; i >= 0; i--) {
        if (pile[i].tag === tag) { pile.length = i; break; }
      }
      continue;
    }
    const trouve = /class="([^"]*)"/.exec(attrs);
    const classes = (trouve ? trouve[1] : "").split(/\s+/).filter(Boolean);
    const el = { tag, classes, attrs: {} };
    // `disabled` compte pour la cascade : un champ refusé a sa propre règle.
    if (/(^|\s)disabled(\s|=|$)/.test(attrs)) el.attrs.disabled = "";
    if (TASTBAR.has(tag)) out.push({ el, kette: pile.slice() });
    if (!OHNE_SCHLUSS.has(tag) && !auto) pile.push(el);
  }
  return out;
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
  it("chaque cible PEINTE atteint 44 px à 375 px, dans les deux thèmes", () => {
    // ------------------------------------------------------------
    //  29.09.2026 · P2 — LA LISTE DES CIBLES ÉTAIT ÉCRITE À LA MAIN, et
    //  c'était le trou. Sept classes y figuraient ; les six écrans en
    //  peignent bien davantage, et une cible neuve n'y entrait que si
    //  quelqu'un y pensait. Un garde qui ne juge que ce qu'on lui a nommé
    //  laisse passer tout le reste sans rien dire — le garde-fou qui cache
    //  le manque, appliqué à un banc.
    //
    //  Les cibles sont donc RÉCOLTÉES dans le HTML rendu : chaque bouton,
    //  chaque select, chaque champ, avec SA VRAIE CHAÎNE D'ANCÊTRES. La
    //  chaîne n'est pas un détail : `.akt-akt>button` et
    //  `.phc-panel>.ckl>.ckl-akt` ne s'appliquent qu'à cette profondeur-là,
    //  et une mesure faite sur un parent inventé dirait autre chose que
    //  l'écran.
    // ------------------------------------------------------------
    const cibles = [];
    for (const p of PEINTS) {
      // Les quatre panneaux vivent DANS le voile ; les deux onglets vivent
      // dans leur module. Coiffer un onglet du voile activerait des règles
      // qui ne le concernent pas.
      const dessus = ["akt", "dka", "ckl", "kvb"].includes(p.racine) ? VOILE : [];
      for (const c of interaktiveVon(p.html)) cibles.push({ ...c, dessus, ecran: p.nom });
    }
    expect(cibles.length, "aucune cible peinte : le banc mesurerait du vide").toBeGreaterThan(20);

    const sous = [];
    const versteckt = new Set();
    for (const thema of ["hell", "dunkel"]) {
      for (const c of cibles) {
        const m = R.rechnen(
          [thema === "dunkel" ? HTML_D : HTML_C, INHALT, ...c.dessus, ...c.kette, c.el],
          { thema, breite: 375 });
        const nom = c.el.tag + (c.el.classes.length ? "." + c.el.classes.join(".") : "");
        // CE QUE LA FEUILLE CACHE N'A PAS DE CIBLE, et on le MESURE plutôt
        // que de le supposer : le champ de fichier de la Dokument-Ansicht
        // est `display:none` et c'est le bouton à côté qui l'ouvre. Une
        // exception écrite à la main aurait aussi couvert le jour où la
        // règle disparaît.
        if (String(R.wert(m, "display", thema) || "").trim() === "none") {
          versteckt.add(nom);
          continue;
        }
        const h = R.px(m, "height", thema);
        const mh = R.px(m, "min-height", thema);
        const haut = h === null ? mh : h;
        if (!(haut >= 44)) {
          const ligne = c.ecran + " · " + nom + " (" + thema + ") : " + haut;
          if (!sous.includes(ligne)) sous.push(ligne);
        }
      }
    }
    expect(sous, "une cible peinte reste sous la loi du pouce").toEqual([]);
    // Ce qui a été écarté est NOMMÉ, jamais tu : une liste qui grossirait en
    // silence redeviendrait la liste écrite à la main qu'on vient de retirer.
    expect([...versteckt].sort(), "la liste des cibles cachées a changé")
      .toEqual(["input.dka-datei"]);
  });

  it("aucune cible PEINTE n éteint son anneau de focus", () => {
    // CLAUSE 228 : « focus visible ». Au clavier, un geste qu'on ne voit pas
    // recevoir le focus est un geste perdu — et c'est le seul chemin de
    // celui qui ne se sert pas d'une souris.
    //
    // CE QUE CE CONTRÔLE MESURE VRAIMENT, ET CE QU'IL NE MESURE PAS. La
    // feuille porte une règle NUE, `:focus-visible{outline:2px solid …}`
    // (styles.js l.67, l.1028, l.5094) : tout élément en reçoit un. Ce
    // contrôle ne prouve donc pas que quelqu'un a pensé au focus — il
    // prouve qu'aucune règle plus précise ne l'ÉTEINT au passage. Le
    // risque est réel et il existe déjà ailleurs dans cette feuille
    // (`.td-karte-h:focus-visible{outline:none;…}`) : un `outline:none`
    // écrit pour le style enlève le seul repère du clavier, et rien ne
    // crie. Un remplacement par une ombre compte comme un signe ; un
    // `outline:none` tout seul ne compte pas.
    const sans = [];
    for (const p of PEINTS) {
      const dessus = ["akt", "dka", "ckl", "kvb"].includes(p.racine) ? VOILE : [];
      for (const c of interaktiveVon(p.html)) {
        const el = { ...c.el, etat: ["focus-visible"] };
        const m = R.rechnen([HTML_C, INHALT, ...dessus, ...c.kette, el], { thema: "hell", breite: 1280 });
        if (String(R.wert(m, "display", "hell") || "").trim() === "none") continue;
        const anneau = String(R.wert(m, "outline", "hell") || "");
        const ombre = String(R.wert(m, "box-shadow", "hell") || "");
        if (!/\d+px\s+solid/.test(anneau) && !/\d/.test(ombre)) {
          const nom = c.el.tag + (c.el.classes.length ? "." + c.el.classes.join(".") : "");
          const ligne = p.nom + " · " + nom;
          if (!sans.includes(ligne)) sans.push(ligne);
        }
      }
    }
    expect(sans, "une cible peinte ne montre pas son focus").toEqual([]);

    // TÉMOIN POSITIF — LES DEUX BRANCHES DU DÉTECTEUR RÉAGISSENT. Sans ce
    // témoin, une branche cassée rendrait le contrôle vert pour n'importe
    // quoi. `.td-karte-h` est le cas réel qui existe déjà dans cette
    // feuille : il ÉTEINT l'anneau (première branche : non) et le remplace
    // par une ombre (seconde branche : oui).
    const eteint = R.rechnen(
      [HTML_C, INHALT, { tag: "div", classes: ["td-karte-h"], attrs: {}, etat: ["focus-visible"] }],
      { thema: "hell", breite: 1280 });
    expect(String(R.wert(eteint, "outline", "hell") || "").trim(),
      "le cas témoin n éteint plus son anneau : le détecteur ne prouve plus rien").toBe("none");
    expect(/\d/.test(String(R.wert(eteint, "box-shadow", "hell") || "")),
      "le cas témoin ne remplace plus l anneau par une ombre").toBe(true);
  });

  it("TÉMOIN POSITIF — le récolteur voit la chaîne, pas seulement l élément", () => {
    // Sans ce témoin, un récolteur cassé rendrait des chaînes vides et la
    // mesure ci-dessus jugerait des boutons hors de tout contexte.
    const trouve = interaktiveVon(
      '<div class="a"><span class="b"><button class="c">x</button></span></div>');
    expect(trouve.length).toBe(1);
    expect(trouve[0].kette.map((x) => x.classes.join("."))).toEqual(["a", "b"]);
    expect(trouve[0].el.classes).toEqual(["c"]);
    // Une balise auto-fermante ne doit pas avaler ce qui la suit.
    const deux = interaktiveVon('<div class="a"><input class="i"/><button class="c">x</button></div>');
    expect(deux.map((x) => x.el.tag)).toEqual(["input", "button"]);
    expect(deux[1].kette.map((x) => x.classes.join("."))).toEqual(["a"]);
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
