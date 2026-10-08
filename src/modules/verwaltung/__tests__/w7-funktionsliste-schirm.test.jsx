// ============================================================
//  BANC W7 · L'ÉCRAN DE LA CLASSIFICATION — RENDU ET FORME
//  (Wortlaut 259 · clause 228 · clause 249 · clause 232)
//
//  LE WORTLAUT (259, Wilfrid, 30.09.2026) : « oui mais les noms ne sont pas
//  encore classé..il va falloir une liste de tout les mitarbeiter classée
//  avec leur fonction..c est pas encore le cas ». Wortlaut 372 : « les nom
//  des mitarbeiter qui sont proposer doivent etre ceux qui match avec la
//  fonction voulu..par exemple dans la planification ». `FunktionsListe`
//  EST cette liste, et ce banc mesure ce qu'elle rend.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE BANC PEUT DIRE, ET CE QU'IL NE PEUT PAS.
//
//  ① LE RENDU. `renderToStaticMarkup`, parce que ce dépôt n'a NI jsdom NI
//    testing-library — on ne simule pas un navigateur qu'on n'a pas (« un
//    banc n'est pas un navigateur »). Ce qui dépend d'un clic — le panneau
//    de retour qui s'ouvre, le refus qui s'affiche après un appel — n'est
//    donc PAS mesuré ici ; c'est dit, et c'est la recette F7 qui le prend.
//  ② LA FORME. Le résolveur de cascade HORS LIGNE (`_kaskade.js`) lit la
//    feuille telle qu'elle est CONSTRUITE et rend la valeur gagnante : la
//    clause 228 se mesure ainsi sans navigateur — 44 px, une colonne sous
//    430 px, encre et surface qui suivent le thème sombre, aucune couleur
//    en dur, aucun `!important` neuf.
//  ③ LA LANGUE. Le même rendu, langue par langue : cinq langues avec leurs
//    signes, et le compte qui reste un compte.
//
//  Fixtures inventées, aucune donnée personnelle.
// ============================================================
import { describe, it, expect, afterAll, vi } from "vitest";

// W459 : en balisage statique, la feuille de JosanWahl est FERMEE : ses
// options ne se rendent pas. Ce banc juge CE QUI EST OFFERT (quelles
// fonctions le filtre et le choix a la main proposent), pas l'habillage de la
// liste : un double minimal rend les memes <option> dans un <select>, de sorte
// que la regle (le catalogue offert) reste mesuree, jamais effacee.
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ children, value, className, "data-testid": tid, "aria-label": al }) =>
      createElement("select", { value, className, "data-testid": tid, "aria-label": al, onChange: () => {} }, children),
  };
});
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FunktionsListe from "../components/FunktionsListe.jsx";
import { funktionslisteBauen } from "../../../lib/funktionsliste.js";
import { setActiveLang, ttFor } from "../../../i18n.js";
import AUTO from "../../../i18n.auto.js";
import { css } from "../../../styles.js";
import { ohneKommentare, resolveur } from "../../../__tests__/_kaskade.js";

const LANGS5 = ["fr", "en", "tr", "pl", "ro"];

/** CE QUE LE DICTIONNAIRE DÉCLARE, ET NON CE QU'IL REND. `ttFor` retombe sur
 *  l'allemand quand la clé MANQUE : mesurer « la valeur diffère » prendrait
 *  un mot de la maison gardé tel quel (« Schein », « Schicht ») pour une
 *  traduction oubliée, et surtout l'inverse — une clé absente dont la
 *  traduction aurait de toute façon été le même mot passerait pour présente. */
const deklariert = (lang, de) => {
  const d = AUTO[lang];
  return d && Object.prototype.hasOwnProperty.call(d, de) ? d[de] : null;
};

const HEUTE = "2026-09-30";

const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] },
    { id: "MA-2", name: "Ost Bruno" },
    { id: "MA-3", name: "Süd Carla" },
    { id: "MA-4", name: "West Dorin" },
  ],
  austritte: { "MA-9": { name: "Alt Ferdi", datum: "2026-06-30" } },
};

const QUALIS = [{ maId: "MA-2", name: "SAKRA-Grundschein (Muster)", ablauf: "2027-03-31" }];

const WOCHEN = [{
  tag: "KW37", monday: "2026-09-07",
  blocks: [{
    titles: ["Baustelle Muster", "Baustelle Muster", "Baustelle Muster", "", "", "", ""],
    days: [0, 1, 2].map(() => ({ uhrzeit: "07:00-15:00", kunde: "Musterkunde", anr: "A-0001" })),
    pers: [
      { perDay: [0, 1, 2].map(() => ({ gemeldet: "Süd Carla", funktion: "100 SI" })) },
      { perDay: [{ gemeldet: "Alt Ferdi", funktion: "250 BE" }] },
    ],
  }],
}];

const rendre = (props = {}) => renderToStaticMarkup(createElement(FunktionsListe, {
  stammdaten: SD, qualis: QUALIS, wochen: WOCHEN, heute: HEUTE,
  maFunktionen: null, darfSchreiben: true, onUebernehmen: () => {}, ...props,
}));

afterAll(() => setActiveLang("de"));

// ============================================================
describe("① le compte en tête — le manque se VOIT (Wortlaut 259)", () => {
  const html = rendre();

  it("l'écran porte son ancre et celles de ses parties", () => {
    for (const a of ["funktionsliste", "funktionsliste.kopf", "funktionsliste.zahlen",
      "funktionsliste.filter", "funktionsliste.suche", "funktionsliste.liste",
      "funktionsliste.zeile", "funktionsliste.uebernehmen", "funktionsliste.nicht-eingeordnet",
      "funktionsliste.vorschlag", "funktionsliste.rueckweg-auf", "funktionsliste.ausgetretene"]) {
      expect(html, `l'ancre ${a} manque`).toContain(`data-anker="${a}"`);
    }
  });

  it("« 4 Mitarbeiter · 3 nicht eingeordnet » : les deux nombres sont à l'écran", () => {
    expect(html).toContain("4 Mitarbeiter");
    expect(html).toContain("3 nicht eingeordnet");
    // et ils viennent du noyau, pas d'un second comptage du composant
    const zahl = funktionslisteBauen({ sd: SD, wochen: WOCHEN, qualis: QUALIS, heute: HEUTE }).zahl;
    expect(zahl.gesamt).toBe(4);
    expect(zahl.nichtEingeordnet).toBe(3);
  });

  it("le compte du manque est AMBRE tant qu'il reste quelqu'un, vert quand il n'en reste plus", () => {
    expect(html).toContain('class="wchip amber"');
    const alleEingeordnet = rendre({
      stammdaten: { mitarbeiter: [{ id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] }] },
    });
    expect(alleEingeordnet).toContain("0 nicht eingeordnet");
    expect(alleEingeordnet).toContain('class="wchip green"');
  });

  it("le « Wozu » dit à quoi sert l'écran — sans lui, personne ne sait pourquoi classer", () => {
    expect(html).toContain('data-anker="funktionsliste.wozu"');
    expect(html).toContain("Planung");
    expect(html).toContain("markiert");
  });
});

// ============================================================
describe("② la ligne — confirmé, proposé, ou RIEN, et jamais l'un pour l'autre", () => {
  const html = rendre();

  it("ce qui est confirmé se lit dans une pastille, avec le libellé complet en infobulle", () => {
    expect(html).toContain('title="150 SA · Sakra"');
    expect(html).toContain('data-anker="funktionsliste.bestaetigt"');
  });

  it("celui qui n'est pas classé porte la marque, et elle DIT ce qu'elle constate", () => {
    expect(html).toContain('data-testid="fnl-offen-MA-2"');
    expect(html).toContain("Für diesen Mitarbeiter ist keine Funktion hinterlegt.");
  });

  it("une proposition porte sa SOURCE et sa PREUVE — personne ne clique sans lire le motif", () => {
    // Le papier, nommé, daté.
    expect(html).toContain("Schein");
    expect(html).toContain("SAKRA-Grundschein (Muster)");
    expect(html).toContain("31.03.2027");
    // Le constat, compté, daté.
    expect(html).toContain("Geleistete Schichten");
    expect(html).toContain("3 Schichten in dieser Funktion");
    expect(html).toContain("09.09.2026");
  });

  it("chaque proposition a SON bouton, et il nomme l'homme et le code", () => {
    expect(html).toContain('data-testid="fnl-uebernehmen-MA-2-150 SA"');
    expect(html).toContain('data-testid="fnl-uebernehmen-MA-3-100 SI"');
    // celui qui n'a rien à prendre n'a pas de bouton
    expect(html).not.toContain('data-testid="fnl-uebernehmen-MA-4');
  });

  it("celui dont personne ne sait rien le dit tel quel — sa ligne ne s'invente pas une fonction", () => {
    expect(html).toContain('data-testid="fnl-nichts-MA-4"');
    expect(html).toContain("das Haus weiß nichts über die Funktionen dieser Person");
  });

  it("la provenance de ce qui est confirmé est nommée : la fiche, ou la Verwaltung", () => {
    expect(html).toContain("Aus der Personalakte");
    const ausVerwaltung = rendre({ maFunktionen: { "MA-2": ["300 SAS"] } });
    expect(ausVerwaltung).toContain("Zuordnung der Verwaltung");
    expect(ausVerwaltung).toContain("2 nicht eingeordnet");
  });
});

// ============================================================
describe("③ le refus DIT pourquoi — jamais un bouton mort sans motif", () => {
  it("sans droit, le bouton est fermé ET son infobulle nomme le droit qui manque", () => {
    const html = rendre({ darfSchreiben: false });
    expect(html).toContain("disabled");
    expect(html).toContain("fehlt die Berechtigung für die Verwaltung");
    // et le chemin de retour ne s'offre même pas
    expect(html).not.toContain('data-anker="funktionsliste.rueckweg-auf"');
  });

  it("avec le droit, l'infobulle dit ce que le bouton FAIT — jamais vide", () => {
    const html = rendre();
    expect(html).toContain("Diese Funktion in die Personalakte übernehmen");
    // aucun title vide : le banc `audit-knopf-ohne-grund` compte les infobulles nues
    expect(html).not.toContain('title=""');
  });

  it("le motif du refus n'est pas écrit en dur quand rien ne refuse", () => {
    expect(rendre()).not.toContain("fehlt die Berechtigung");
  });
});

// ============================================================
describe("④ ce qu'on n'a PAS lu se dit (défaut n°450 : `null` n'est pas `[]`)", () => {
  it("les Scheine non chargés : l'écran le dit au lieu de promettre « aucun Schein »", () => {
    const html = rendre({ qualis: null });
    expect(html).toContain('data-anker="funktionsliste.unbekannt"');
    expect(html).toContain("Die Scheine sind nicht geladen");
  });

  it("le plan non chargé se dit aussi, et les deux ensemble tiennent dans la même phrase", () => {
    const html = rendre({ qualis: null, wochen: null });
    expect(html).toContain("Die Scheine sind nicht geladen");
    expect(html).toContain("Der Plan ist nicht geladen");
  });

  it("tout chargé : aucune réserve affichée (une réserve inutile est un faux avertissement)", () => {
    expect(rendre()).not.toContain('data-anker="funktionsliste.unbekannt"');
  });

  it("la PÉRIODE comptée est écrite — « 3 Schichten » n'est pas un total de carrière", () => {
    const html = rendre();
    expect(html).toContain('data-anker="funktionsliste.zeitraum"');
    expect(html).toContain("07.09.2026");
    expect(html).toContain("13.09.2026");
    expect(html).toContain("Ältere Wochen liegen nicht im Speicher");
  });

  it("sans plan chargé, aucune période n'est annoncée (rien d'inventé)", () => {
    expect(rendre({ wochen: null })).not.toContain('data-anker="funktionsliste.zeitraum"');
    expect(rendre({ wochen: [] })).not.toContain('data-anker="funktionsliste.zeitraum"');
  });
});

// ============================================================
describe("⑤ les sortis, à part et marqués — et hors du total", () => {
  const html = rendre();

  it("ils sont repliés dans leur propre tiroir, comptés à part", () => {
    expect(html).toContain('data-testid="fnl-ausgetretene"');
    expect(html).toContain("1 ausgeschiedene Mitarbeiter");
    expect(html).toContain("Alt Ferdi");
    expect(html).toContain("30.06.2026");
  });

  it("leur fiche n'existe plus : aucun bouton « Übernehmen » ne leur est offert", () => {
    expect(html).not.toContain('data-testid="fnl-uebernehmen-MA-9');
    expect(html).toContain("Was hier steht, stammt allein aus dem Plan.");
  });

  it("le total du haut ne les compte pas", () => {
    expect(html).toContain("4 Mitarbeiter");
  });
});

// ============================================================
describe("⑥ la liste vide et la recherche vide ne disent PAS la même chose", () => {
  it("aucune fiche du tout : la phrase le dit", () => {
    const html = rendre({ stammdaten: { mitarbeiter: [] }, wochen: null, qualis: null });
    expect(html).toContain("Noch kein Mitarbeiter in den Stammdaten.");
    expect(html).toContain("0 Mitarbeiter");
  });

  it("le filtre de fonction ne propose que les fonctions que CETTE maison emploie", () => {
    // 07.10.2026 · clause 393 : le CHOIX À LA MAIN offre, lui, tout le
    // catalogue (on classe aussi dans une fonction que personne n'exerce
    // encore). La loi de ce test vaut pour le FILTRE : on le lit seul.
    const page = rendre();
    const a = page.indexOf('data-testid="fnl-funktion"');
    const html = page.slice(a, page.indexOf("</select>", a));
    expect(html).toContain("Alle Funktionen");
    expect(html).toContain("100 SI · Sicherungsposten");
    expect(html).toContain("150 SA · Sakra");
    // « 400 ATWS » n'est employée par personne ici : elle n'encombre pas le filtre
    expect(html).not.toContain("400 ATWS");
    expect(page, "TÉMOIN : le choix à la main, lui, l'offre").toContain("400 ATWS");
  });
});

// ============================================================
describe("⑦ la saisie n'est pas refusée lettre par lettre (clause 249)", () => {
  it("la recherche passe par GeduldigesFeld, qui annonce QUAND il jugera", () => {
    const html = rendre();
    expect(html).toContain('data-anker="funktionsliste.suche"');
    // Le `title` du champ patient : il dit l'attente au lieu de la laisser
    // passer pour une panne.
    expect(html).toContain("Wird geprüft, wenn das Feld verlassen wird");
    // et il n'annonce AUCUN refus tant que rien n'a été jugé
    expect(html).not.toContain('aria-invalid="true"');
  });

  it("le champ ne juge d'ailleurs rien : il FILTRE — aucune porte n'est branchée dessus", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/FunktionsListe.jsx", import.meta.url), "utf8");
    expect(src).toContain("GeduldigesFeld");
    expect(src, "un `pruefen` sur la recherche referait un refus par touche").not.toContain("pruefen=");
  });
});

// ============================================================
describe("⑧ les cinq langues, et leurs signes", () => {
  const CLES = [
    "Funktionen der Mitarbeiter", "nicht eingeordnet", "Vorschläge des Systems",
    "Übernehmen", "Einordnung zurücknehmen", "Grund", "Suche", "Alle Funktionen",
    "Nicht eingeordnete zuerst", "ausgeschiedene Mitarbeiter",
    "Zum Einordnen der Mitarbeiter fehlt die Berechtigung für die Verwaltung.",
    "Kein Schein, keine geleistete Schicht, kein Dispo-Eintrag — das Haus weiß nichts über die Funktionen dieser Person.",
    "Die Scheine sind nicht geladen — aus dieser Quelle kommt hier kein Vorschlag.",
    "Zuordnung der Verwaltung", "Aus der Personalakte",
    "Schichten und Dispo werden über den geladenen Plan gezählt",
    "Ältere Wochen liegen nicht im Speicher und zählen hier nicht mit.",
    "Schein", "Geleistete Schichten", "Laut Dispo",
    "gültig bis", "ohne Ablaufdatum", "zuletzt am", "nächste am",
    "Schichten in dieser Funktion", "Schicht in dieser Funktion",
    "geplante Schichten laut Dispo", "geplante Schicht laut Dispo",
  ];

  it("chaque texte de l'écran est DÉCLARÉ dans les cinq dictionnaires, et servi tel quel", () => {
    for (const de of CLES) {
      for (const lang of LANGS5) {
        const v = deklariert(lang, de);
        expect(v, `« ${de} » n'est pas déclaré en ${lang}`).toBeTruthy();
        expect(ttFor(lang, de), `« ${de} » est déclaré en ${lang} mais n'est pas servi`).toBe(v);
      }
    }
  });

  it("les PHRASES changent vraiment de langue ; les mots de la maison, eux, restent", () => {
    // Une phrase entière qui reviendrait identique serait une clé oubliée
    // que la déclaration ci-dessus ne verrait pas.
    for (const de of ["Funktionen der Mitarbeiter", "Vorschläge des Systems",
      "Zum Einordnen der Mitarbeiter fehlt die Berechtigung für die Verwaltung.",
      "Die Scheine sind nicht geladen — aus dieser Quelle kommt hier kein Vorschlag."]) {
      for (const lang of LANGS5) {
        expect(ttFor(lang, de), `« ${de} » revient identique en ${lang}`).not.toBe(de);
      }
    }
    // Et c'est une DÉCISION, pas un oubli : le français de cette maison garde
    // les mots du métier allemands (« Schein », « Schicht », « Mitarbeiter »),
    // comme le montre la phrase complète qui, elle, est traduite.
    expect(deklariert("fr", "Schein")).toBe("Schein");
    expect(ttFor("fr", "Kein Schein, keine geleistete Schicht, kein Dispo-Eintrag — das Haus weiß nichts über die Funktionen dieser Person."))
      .toContain("Aucun Schein");
    expect(deklariert("en", "Schein")).not.toBe("Schein");
  });

  it("l'écran rendu dans chaque langue garde ses signes, ses nombres et ses codes", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(lang);
      const html = rendre();
      expect(html, `le titre n'est pas traduit en ${lang}`)
        .toContain(ttFor(lang, "Funktionen der Mitarbeiter"));
      expect(html, `le compte a disparu en ${lang}`).toContain("4 ");
      expect(html, `le code de fonction a été traduit en ${lang}`).toContain("150 SA");
      // la date reste au format de la maison, quelle que soit la langue
      expect(html, `la date a changé de forme en ${lang}`).toContain("31.03.2027");
    }
    setActiveLang("de");
  });

  it("le turc et le polonais gardent leurs caractères propres (aucun repli en ASCII)", () => {
    setActiveLang("tr");
    const tr = rendre();
    setActiveLang("pl");
    const pl = rendre();
    setActiveLang("de");
    expect(tr, "le turc a perdu ses signes").toMatch(/[çğıöşüÇĞİÖŞÜ]/);
    expect(pl, "le polonais a perdu ses signes").toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/);
  });
});

// ============================================================
describe("⑨ la forme, mesurée dans la feuille construite (clause 228)", () => {
  const res = resolveur(css);
  const el = (tag, classes, attrs = {}, etat = []) => ({ tag, classes, attrs, etat });
  const pile = (classes, tag = "div") => [
    el("div", ["fnl"]), el("div", ["fnl-liste"]), el("div", ["card", "fnl-zeile"]),
    el(tag, classes),
  ];

  it("chaque classe que le composant écrit existe dans la feuille", () => {
    const brut = ohneKommentare(css);
    for (const c of ["fnl", "fnl-kopf", "fnl-kopf-text", "fnl-wozu", "fnl-zahlen",
      "fnl-unbekannt", "fnl-filter", "fnl-feld", "fnl-breit", "fnl-schalter", "fnl-refus",
      "fnl-liste", "fnl-zeile", "fnl-offen", "fnl-kopfzeile", "fnl-name", "fnl-chips",
      "fnl-quelle", "fnl-vorschlaege", "fnl-titel", "fnl-vorschlag", "fnl-beleg",
      "fnl-beleg-text", "fnl-beleg-mehr", "fnl-uebernehmen", "fnl-nichts", "fnl-leer",
      "fnl-rueckweg", "fnl-rueckweg-auf", "fnl-aus", "fnl-zeile-aus"]) {
      expect(brut, `.${c} doit être déclarée`).toMatch(new RegExp(`\\.${c}[\\s,.:{>]`));
    }
  });

  it("le bouton « Übernehmen » atteint la cible du pouce, au téléphone comme au bureau", () => {
    for (const breite of [375, 768, 1280]) {
      const m = res.rechnen(pile(["btn-ghost", "fnl-uebernehmen"], "button"), { breite });
      expect(res.px(m, "min-height"), `à ${breite} px`).toBe(44);
    }
  });

  it("le chemin de retour et le tiroir des sortis atteignent la même cible", () => {
    expect(res.px(res.rechnen(pile(["fnl-rueckweg-auf"], "button"), { breite: 375 }), "min-height")).toBe(44);
    expect(res.px(res.rechnen([el("div", ["fnl"]), el("details", ["fnl-aus"]), el("summary", [])],
      { breite: 375 }), "min-height")).toBe(44);
  });

  it("sous 430 px la ligne passe en UNE colonne et le bouton prend toute la largeur", () => {
    const v = res.rechnen(pile(["fnl-vorschlag"]), { breite: 375 });
    expect(res.wert(v, "flex-direction")).toBe("column");
    expect(res.wert(res.rechnen(pile(["btn-ghost", "fnl-uebernehmen"], "button"), { breite: 375 }), "width")).toBe("100%");
    // Au-dessus, AUCUNE règle ne force la colonne : la rangée par défaut de
    // `display:flex` reprend la main — c'est le téléphone qui a la règle,
    // pas le bureau (et le banc le dit ainsi plutôt que d'inventer un
    // `flex-direction:row` que la feuille n'écrit pas).
    expect(res.wert(res.rechnen(pile(["fnl-vorschlag"]), { breite: 1280 }), "flex-direction")).toBe(null);
    expect(res.wert(res.rechnen(pile(["fnl-vorschlag"]), { breite: 1280 }), "display")).toBe("flex");
  });

  it("rien ne déborde en largeur — ni un nom long, ni une preuve qui cite un Schein", () => {
    for (const [c, tag] of [["fnl-name", "span"], ["fnl-beleg", "span"], ["fnl-nichts", "p"]]) {
      const m = res.rechnen(pile([c], tag), { breite: 375 });
      expect(res.wert(m, "overflow-wrap"), `.${c} ne se replie pas`).toBe("break-word");
    }
    // Les enfants de flex, eux, doivent en plus renoncer à leur largeur
    // minimale de contenu : sans `min-width:0`, un nom sans espace pousse la
    // ligne entière hors de l'écran.
    for (const [c, tag] of [["fnl-name", "span"], ["fnl-beleg", "span"]]) {
      expect(res.wert(res.rechnen(pile([c], tag), { breite: 375 }), "min-width"),
        `.${c} garde sa largeur minimale de contenu`).toBe("0");
    }
  });

  it("l'encre et la surface suivent le thème sombre — aucune règle sombre écrite ici", () => {
    for (const [c, prop] of [["fnl-name", "color"], ["fnl-wozu", "color"], ["fnl-unbekannt", "background"]]) {
      const hell = res.wert(res.rechnen(pile([c]), { breite: 1280, thema: "hell" }), prop, "hell");
      const dunkel = res.wert(res.rechnen(pile([c]), { breite: 1280, thema: "dunkel" }), prop, "dunkel");
      expect(hell, `${c}/${prop} en clair`).toMatch(/^#[0-9A-Fa-f]{3,8}$/);
      expect(dunkel, `${c}/${prop} en sombre`).toMatch(/^#[0-9A-Fa-f]{3,8}$/);
      expect(hell, `${c}/${prop} rend la même valeur dans les deux thèmes`).not.toBe(dunkel);
    }
  });

  it("celui qui n'est pas classé porte un filet ambre — le statut reste dans sa pastille", () => {
    const m = res.rechnen([el("div", ["fnl"]), el("div", ["fnl-liste"]),
      el("div", ["card", "fnl-zeile", "fnl-offen"])], { breite: 1280 });
    expect(res.wert(m, "border-left-color", "hell")).toMatch(/^#[0-9A-Fa-f]{3,8}$/);
    expect(res.durch(m, "border-left-color")).toContain("fnl-offen");
  });

  // Le bloc nommé, pris entre sa PREMIÈRE règle et sa marque de fin : couper
  // sur le titre laisserait un commentaire ouvert, que `ohneKommentare` ne
  // peut plus fermer — et le banc lirait la prose comme du CSS.
  const BLOC = css.slice(css.indexOf(".fnl{"), css.indexOf("/* ---- fin ANKER-W7-FUNKTIONSLISTE ---- */"));

  it("le bloc n'écrit AUCUNE couleur en dur et n'ajoute AUCUN !important", () => {
    const regles = ohneKommentare(BLOC);
    expect(regles.length, "le bloc W7 est introuvable dans la feuille").toBeGreaterThan(500);
    expect(regles).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(regles).not.toMatch(/\brgba?\(/);
    expect(regles).not.toMatch(/!important/);
  });

  it("le téléphone garde le dernier mot : la media query est en FIN de bloc", () => {
    const media = BLOC.indexOf("@media");
    expect(media).toBeGreaterThan(0);
    expect(BLOC.slice(media)).toContain("@media (max-width:430px)");
    expect(ohneKommentare(BLOC.slice(BLOC.lastIndexOf("}") + 1)).trim()).toBe("");
  });

  it("la marque de la cellule du plan est SOURDE, et distingue ses deux raisons", () => {
    const marke = (grund) => res.rechnen([el("ul", ["nwahl-liste"]),
      el("li", ["nwahl-zeile", "nwahl-fremd"]),
      el("span", ["nwahl-marke"], grund ? { "data-grund": grund } : {})], { breite: 1280 });
    const andere = res.wert(marke(null), "background", "hell");
    const keine = res.wert(marke("nicht_eingeordnet"), "background", "hell");
    expect(andere).toMatch(/^#[0-9A-Fa-f]{3,8}$/);
    expect(keine, "les deux raisons se ressemblent : un seul geste pour deux problèmes")
      .not.toBe(andere);
  });
});

// ============================================================
//  07.10.2026 · CLAUSE 393 — LE CHOIX À LA MAIN (⑤ de l'en-tête).
//  Mesuré : la seule action était « Übernehmen » sur une proposition, et une
//  proposition naît d'un Schein, d'une Schicht ou d'une Dispo. Dans l'app
//  réelle, un nom sans trace restait sans aucun bouton. TÉMOIN : « West
//  Dorin » n'a ni Schein, ni Schicht, ni Dispo — il n'a aucune proposition,
//  et c'est lui qui doit pouvoir être classé.
// ============================================================
describe("W7 · clause 393 — classer à la main celui dont le système ne sait rien", () => {
  it("TÉMOIN : West Dorin n'a aucune proposition, mais il a le choix du catalogue", () => {
    const l = funktionslisteBauen({ sd: SD, wochen: WOCHEN, qualis: QUALIS, heute: HEUTE, maFunktionen: null });
    const dorin = l.zeilen.find((z) => z.maId === "MA-4");
    expect(dorin.vorgeschlagen).toEqual([]);
    const h = rendre();
    // 08.10.2026 · clause 521 — LA RÈGLE N'A PAS CHANGÉ, LA FORME SI. Le
    // choix était une liste déroulante, qui ne rend qu'UNE valeur et
    // forçait un geste par fonction ; ce sont des cases, et l'identifiant
    // porte désormais le code. On vérifie donc la MÊME règle (le catalogue
    // est offert, le bouton attend un choix) sur la forme d'aujourd'hui.
    expect(h).toMatch(/data-testid="fnl-wahl-MA-4-[^"]+"/);
    expect(h).toContain('data-testid="fnl-zuordnen-MA-4"');
    expect(h).toContain("Zuerst mindestens eine Funktion wählen.");
  });
  it("le catalogue offert ne repropose pas ce que la personne porte déjà", () => {
    const h = rendre();
    // Alma porte « 150 SA » : sa case ne doit pas exister, celle de « 100 SI » si.
    expect(h).not.toContain('data-testid="fnl-wahl-MA-1-150 SA"');
    expect(h).toContain('data-testid="fnl-wahl-MA-1-100 SI"');
  });
  it("clause 521 — on en coche PLUSIEURS et on pose UNE fois", () => {
    // La règle que Wilfrid a demandée deux fois : « On doit pouvoir zuordnen
    // plusieurs fonctions a un meme mitarbeiter ». Une case par fonction
    // offerte, donc une poignée se coche ; et UN seul bouton les pose, donc
    // UNE écriture, UNE ligne de Verlauf, UNE cloche.
    const h = rendre();
    const bloc = h.slice(h.indexOf('data-anker="funktionsliste.von-hand"'));
    const kaesten = (bloc.match(/data-testid="fnl-wahl-MA-4-[^"]+"/g) || []);
    expect(kaesten.length, "le catalogue doit offrir plusieurs cases")
      .toBeGreaterThan(1);
    expect((bloc.match(/data-testid="fnl-zuordnen-MA-4"/g) || []).length,
      "un seul bouton pose toute la poignée").toBe(1);
  });
  it("sans droit, le choix est fermé et dit pourquoi", () => {
    const h = rendre({ darfSchreiben: false });
    const i = h.indexOf('data-testid="fnl-zuordnen-MA-4"');
    const knopf = h.slice(h.lastIndexOf("<button", i), h.indexOf(">", i));
    expect(knopf).toContain("disabled");
    expect(knopf).toContain("Berechtigung");
  });
  it("chaque fonction du catalogue passe la porte (normCodes ne l'efface pas)", async () => {
    const { normCodes } = await import("../../../lib/funktionsliste.js");
    const { FUNKTIONEN } = await import("../../../lib/funktionen.js");
    expect(FUNKTIONEN.length).toBeGreaterThan(5);
    expect(normCodes(FUNKTIONEN).length).toBe(FUNKTIONEN.length);
  });
  it("les phrases neuves ont leurs cinq langues", () => {
    // 08.10.2026 · clauses 518 et 521 — les phrases de la forme d'aujourd'hui.
    // « Funktion wählen » et « Zuerst eine Funktion wählen. » étaient celles
    // de la liste déroulante, qui n'existe plus : les exiger encore ferait
    // garder au dictionnaire des mots que l'écran ne dit plus.
    for (const de of ["Von Hand zuordnen", "Zuerst mindestens eine Funktion wählen.",
      "Diese Funktionen in die Personalakte übernehmen", "Von Hand zugeordnet",
      "Von Hand zugeordnet (mehrere)", "Diese Person trägt bereits jede Funktion des Katalogs.",
      "Diese Funktion zurücknehmen", "Keine dieser Funktionen steht im Katalog"])
      for (const l of LANGS5) expect(deklariert(l, de), `${l} : ${de}`).toBeTruthy();
  });
});
