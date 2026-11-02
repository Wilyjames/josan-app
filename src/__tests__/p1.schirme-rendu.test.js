// ============================================================
//  P1 · LE BANC DE RENDU DES ECRANS DES PHASES A ET B —
//  BUREAU ET 375 px, STRUCTURE, ANCRES ET ETATS.
//
//  POURQUOI CE SECOND BANC. `p1.schirme-premium.test.js` mesure LA
//  FEUILLE : il resout la cascade hors ligne et dit ce que rend une
//  classe, a 375 et a 1280 px, dans les deux themes. Il ne dit rien de ce
//  que les ecrans EMETTENT vraiment. Une classe peut etre parfaitement
//  stylee et n etre ecrite nulle part ; une largeur peut etre parfaitement
//  prevue par une media query et l ecran ne jamais poser le modificateur
//  qui la declenche. Ce banc-ci RESOUT LES COMPOSANTS, aux deux largeurs,
//  et confronte leur sortie a la feuille.
//
//  CE QU IL MESURE, ET CE QU IL NE PEUT PAS MESURER. Il rend par
//  `renderToStaticMarkup` — la maison n a pas de DOM au banc (ni jsdom ni
//  happy-dom dans les dependances), et un banc n est pas un navigateur.
//  Il lit donc une STRUCTURE et des ATTRIBUTS, jamais une geometrie
//  peinte. Tout ce qui se mesure en pixels reste au banc de cascade, et
//  tout ce qui ne se mesure qu a l oeil reste a la capture (mission P4).
//  Ce qu il prouve : les zones existent, elles portent leurs ancres, les
//  classes qu elles ecrivent sont declarees, le modificateur de telephone
//  est bien pose sous 430 px, et chaque etat rend SA phrase et pas celle
//  du voisin.
//
//  LA LARGEUR EST LUE, PAS SUPPOSEE. Les deux ecrans lisent
//  `window.innerWidth` par leur propre `fensterBreite()`, avec un
//  try/catch et un repli a 0 qui vaut « bureau ». Le banc pose donc un
//  `globalThis.window` MINIMAL le temps d une mesure et le retire ensuite
//  — un banc qui laisserait `window` derriere lui changerait le monde des
//  bancs suivants, et c est la neuvieme forme du faux vert de la maison
//  (la sonde qui efface sa propre preuve).
//
//  CLAUSE 232 — LES ANCRES. Chaque zone et chaque geste de ces deux ecrans
//  porte un `data-anker` de la forme `<ecran>.<zone>[.<geste>]`. Le banc
//  exige qu elles soient STABLES : aucune ancre ne porte de texte traduit,
//  de chiffre, ni de valeur de donnee. C est ce qui permet a une recette
//  du registre des 191 pages de viser un geste par son nom et de survivre
//  a un changement de langue, de tri ou de jeu de donnees.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, afterEach } from "vitest";
import { css } from "../styles.js";
import SchichtDetail from "../modules/einsatzsteuerung/components/SchichtDetail.jsx";
import ImportVorschau from "../modules/einsatzsteuerung/components/ImportVorschau.jsx";

// ------------------------------------------------------------
//  LE MONDE INVENTE POUR CE BANC — aucune donnee personnelle, aucun
//  nom reel, aucune adresse reelle.
// ------------------------------------------------------------
const VORSCHAU = [{
  week: { tag: "21.09-27.09.26" },
  statistik: { uebernommen: 12, duplikate: 1 },
  zellen: [
    { adresse: "M46", roh: "Einweisung SAS Frau Beispiel", ziel: "kontakt" },
    { adresse: "AC23", roh: "abgesagt wegen Sperrpause", ziel: "hinweis", duplikat: true },
    { adresse: "B34", roh: "Maßnahme ist nicht von Josan", unbekannt: true },
    { adresse: "M49", roh: "130m ATWS", unbekannt: true },
  ],
}];

const PROPRE = [{
  week: { tag: "28.09-04.10.26" },
  statistik: { uebernommen: 2, duplikate: 0 },
  zellen: [{ adresse: "M46", roh: "Einweisung SAS", ziel: "kontakt" }],
}];

const ZELLE = {
  kontakte: [{ art: "ansprechpartner", name: "Muster", tel: "0900 000005",
    geltung: "schicht", quelle: "import", roh: "Ansprechpartner Muster 0900 000005" }],
  hinweise: [{ id: "h1", text: "Sperrpause beachten", kategorie: "sicherheit", kritisch: true,
    geltung: "baustelle", klassifizierung: "vorgeschlagen", quelle: "import", roh: "Sperrpause" }],
  bemerkungen: [{ id: "b1", text: "Nichts besonderes", autor: "EL", zeit: "10:00", geltung: "schicht" }],
  eigentum: { massnahme: "unbekannt", personal: "josan", material: "fremd", leistung: "unbekannt", firma: "" },
  einweisung: { pflicht: true, status: "geplant", zeit: "09:00", akteur: "EL" },
  artDerArbeit: "Gleisbau",
};

/** Le rendu a une largeur donnee. `0` veut dire « pas de fenetre » : c est
 *  le cas du banc, du rendu serveur, et la mise en page du bureau. */
function rendre(composant, props, breite = 0) {
  if (breite > 0) globalThis.window = { innerWidth: breite };
  else delete globalThis.window;
  try {
    return renderToStaticMarkup(createElement(composant, props));
  } finally {
    delete globalThis.window;
  }
}

afterEach(() => { delete globalThis.window; });

const BUREAU = 0;      // aucune fenetre lue : la maison rend le bureau
const TELEFON = 375;   // le telephone du releve, sous le seuil de 430

const detail = (props = {}, breite = BUREAU) => rendre(SchichtDetail, {
  z: ZELLE, tag: 1, kasten: { name: "Baustelle A" }, baustelleKey: "2026-09-21|3",
  akteur: "EL", jetzt: () => "2026-09-29T08:00:00.000Z",
  onAendern: () => {}, onSchliessen: () => {}, onKopieren: () => {}, ...props,
}, breite);

const vorschau = (props = {}, breite = BUREAU) => rendre(ImportVorschau, {
  ergebnis: VORSCHAU, von: "21.09.2026", bis: "27.09.2026",
  onBestaetigen: () => {}, onAbbrechen: () => {}, ...props,
}, breite);

const ancren = (html) => [...String(html).matchAll(/data-anker="([^"]*)"/g)].map((m) => m[1]);

const klassen = (html) => {
  const raus = new Set();
  for (const m of String(html).matchAll(/class="([^"]*)"/g)) {
    for (const k of m[1].split(/\s+/)) if (k) raus.add(k);
  }
  return raus;
};

/** La balise d un bouton, lue par son ancre — l ordre des attributs que
 *  React ecrit n est pas un contrat, l ancre en est un. */
const knopfNachAnker = (html, anker) => {
  const m = new RegExp(`<button[^>]*data-anker="${anker}"[^>]*>`).exec(String(html));
  return m ? m[0] : "";
};

const deklariert = (k) =>
  new RegExp("\\." + k.replace(/[^a-zA-Z0-9_-]/g, "\\$&") + "(?![a-zA-Z0-9_-])").test(css);

// ============================================================
//  1 — LES DEUX ECRANS RENDENT, AUX DEUX LARGEURS
// ============================================================
describe("RENDU · les deux ecrans se rendent au bureau et a 375 px", () => {
  it("le Schicht-Detail pose son modificateur de telephone SOUS 430 px, et pas au bureau", () => {
    expect(detail({}, BUREAU), "au bureau, aucun modificateur").toContain('class="sd"');
    expect(detail({}, BUREAU)).not.toContain("sd-telefon");
    expect(detail({}, TELEFON), "a 375 px, le modificateur est pose").toContain("sd sd-telefon");
  });

  it("l Import-Vorschau pose le sien aussi — la media query seule ne suffirait pas", () => {
    expect(vorschau({}, BUREAU)).toContain('class="iv"');
    expect(vorschau({}, BUREAU)).not.toContain("iv-telefon");
    expect(vorschau({}, TELEFON)).toContain("iv iv-telefon");
  });

  it("TEMOIN POSITIF — le banc sait rendre une largeur qui N EST PAS un telephone", () => {
    // 431 px est un pixel au-dessus du seuil : si le banc posait le
    // modificateur ici, il ne mesurerait pas la largeur mais l intention.
    expect(vorschau({}, 431)).not.toContain("iv-telefon");
    expect(vorschau({}, 430)).toContain("iv-telefon");
  });

  it("aucun rendu ne laisse une fenetre derriere lui — la sonde n efface pas sa preuve", () => {
    detail({}, TELEFON);
    vorschau({}, TELEFON);
    expect(typeof globalThis.window, "le banc suivant doit retrouver le monde intact").toBe("undefined");
  });
});

// ============================================================
//  2 — LES ANCRES (clause 232)
// ============================================================
describe("RENDU · les ancres de la clause 232", () => {
  const ZONEN_SD = ["schicht-detail", "schicht-detail.kopf", "schicht-detail.phasec",
    "schicht-detail.badges", "schicht-detail.kontakte", "schicht-detail.hinweise",
    "schicht-detail.eigentum", "schicht-detail.einweisung", "schicht-detail.arbeit",
    "schicht-detail.bemerkungen"];
  const GESTEN_SD = ["schicht-detail.kopf.schliessen", "schicht-detail.phasec.checkliste",
    "schicht-detail.phasec.kontrolle", "schicht-detail.kontakte.entfernen",
    "schicht-detail.kontakte.hinzufuegen", "schicht-detail.hinweise.bestaetigen",
    "schicht-detail.hinweise.kopieren", "schicht-detail.hinweise.entfernen",
    "schicht-detail.hinweise.hinzufuegen", "schicht-detail.hinweise.neu.kritisch",
    "schicht-detail.einweisung.pflicht.umschalten", "schicht-detail.bemerkungen.hinzufuegen"];
  const ZONEN_IV = ["import-vorschau", "import-vorschau.kopf", "import-vorschau.summe",
    "import-vorschau.unbekannt", "import-vorschau.doppelt", "import-vorschau.fuss"];
  const GESTEN_IV = ["import-vorschau.fuss.bestaetigen", "import-vorschau.fuss.abbrechen"];

  it("le Schicht-Detail porte ses dix zones et ses douze gestes, aux deux largeurs", () => {
    for (const b of [BUREAU, TELEFON]) {
      const a = new Set(ancren(detail({}, b)));
      for (const z of ZONEN_SD) expect(a.has(z), z + " manque a " + b).toBe(true);
      for (const g of GESTEN_SD) expect(a.has(g), g + " manque a " + b).toBe(true);
    }
  });

  it("l Import-Vorschau porte ses six zones et ses deux gestes de porte", () => {
    for (const b of [BUREAU, TELEFON]) {
      const a = new Set(ancren(vorschau({}, b)));
      for (const z of ZONEN_IV) expect(a.has(z), z + " manque a " + b).toBe(true);
      for (const g of GESTEN_IV) expect(a.has(g), g + " manque a " + b).toBe(true);
    }
  });

  it("les six cibles d une cellule inconnue ont chacune leur ancre, par NOM de cible", () => {
    const a = new Set(ancren(vorschau()));
    for (const ziel of ["kontakt", "hinweis", "bemerkung", "artDerArbeit", "sipla",
      "unterlagen", "ignorieren"]) {
      expect(a.has("import-vorschau.unbekannt.ziel." + ziel), ziel).toBe(true);
    }
  });

  it("AUCUNE ancre ne porte un mot traduit, un chiffre de donnee ou une valeur saisie", () => {
    // Une ancre est un NOM de place dans l ecran. Si elle portait le libelle
    // allemand, elle changerait avec la langue ; si elle portait un
    // identifiant de donnee, elle changerait avec le jeu d essai. Ni l un
    // ni l autre ne survivrait a une recette rejouee.
    // Le souligne est ADMIS, et c est une decision : il ne vient jamais
    // d un texte ni d une donnee, mais du jeton du domaine lui-meme —
    // `zu_tun`, `nachweis_erhalten`, `artDerArbeit` sont les valeurs que
    // le modele stocke. Une ancre qui les cite reste vraie dans les cinq
    // langues et sur n importe quel jeu d essai ; une ancre qui citerait
    // « Zu tun » ne survivrait pas au premier lecteur turc.
    const STABLE = /^[a-z][a-zA-Z0-9._-]*$/;
    const toutes = [...ancren(detail()), ...ancren(vorschau()), ...ancren(detail({}, TELEFON))];
    expect(toutes.length).toBeGreaterThan(20);
    for (const a of toutes) {
      expect(a, a + " n est pas un nom de place").toMatch(STABLE);
      expect(a, a + " porte un chiffre de donnee").not.toMatch(/\d/);
      expect(a, a + " porte une majuscule allemande").not.toMatch(/[ÄÖÜß]/);
      expect(a, a + " porte un espace").not.toMatch(/\s/);
    }
    // Les valeurs de donnees vivent a cote, dans leur propre attribut, et
    // elles n entrent jamais dans l ancre.
    expect(detail()).toContain('data-hinweis="h1"');
    expect(vorschau()).toMatch(/data-zelle="[^"]+"/);
  });

  it("TEMOIN POSITIF — la regle des ancres sait condamner une ancre instable", () => {
    const juge = (a) => /^[a-z][a-zA-Z0-9._-]*$/.test(a) && !/\d/.test(a)
      && !/[ÄÖÜß]/.test(a) && !/\s/.test(a);
    // Une capitale de titre, un identifiant de donnee, une lettre
    // allemande, un espace : quatre facons de rendre une recette fragile.
    for (const m of ["Schicht-Detail.Kopf", "import-vorschau.zeile.42",
      "schicht-detail.fußzeile", "schicht detail.kopf"]) {
      expect(juge(m), m + " aurait du etre refusee").toBe(false);
    }
    // …et elle laisse passer celles que la maison ecrit vraiment.
    for (const b of ["schicht-detail.einweisung.wahl.zu_tun",
      "import-vorschau.unbekannt.ziel.artDerArbeit", "import-vorschau.fuss"]) {
      expect(juge(b), b + " aurait du passer").toBe(true);
    }
  });
});

// ============================================================
//  3 — LES ETATS : VIDE, CHARGEMENT, LECTURE ABSENTE, ERREUR, REFUS
// ============================================================
describe("RENDU · les etats de l Import-Vorschau : null n est pas []", () => {
  it("LECTURE ABSENTE — l ecran parle de la lecture, JAMAIS du classeur", () => {
    for (const rien of [null, undefined]) {
      const h = vorschau({ ergebnis: rien });
      expect(ancren(h), String(rien)).toContain("import-vorschau.ungelesen");
      expect(h, "il ne se prononce pas sur des semaines qu il n a pas lues")
        .not.toContain("enthalten keine einzige Zelle");
      expect(h).toContain("weil noch nichts gelesen wurde");
    }
  });

  it("CLASSEUR VIDE — la seule phrase qui affirme quelque chose sur la mappe", () => {
    const h = vorschau({ ergebnis: [] });
    expect(ancren(h)).toContain("import-vorschau.leer");
    expect(ancren(h)).not.toContain("import-vorschau.ungelesen");
    expect(h).toContain("die gewählten Wochen enthalten keine einzige Zelle");
    // 01.10.2026 · clause 310 : un classeur LU et VIDE ne se confirme pas.
    // `darfBestaetigen([], {})` vaut `true` ; la porte restait ouverte sur
    // « nichts zu importieren ». Le bouton est fermé et dit pourquoi.
    const knopf = h.match(/<button[^>]*data-anker="import-vorschau\.fuss\.bestaetigen"[^>]*>/);
    expect(knopf, "le bouton de confirmation est rendu").toBeTruthy();
    expect(knopf[0]).toContain(" disabled");
    expect(knopf[0]).toContain("Die Datei enthält keine Woche");
  });

  it("LECTURE ECHOUEE — le motif de l appelant, et AUCUNE des trois autres phrases", () => {
    // Une lecture qui echoue n est pas une lecture qui n a pas eu lieu.
    // Sans ce quatrieme etat, l ecran repondait « noch nicht gelesen » a
    // un classeur illisible : vrai sur la forme, faux sur le fond.
    const h = vorschau({ ergebnis: null, fehler: "Blatt KW39 fehlt" });
    expect(ancren(h)).toContain("import-vorschau.fehler");
    expect(h, "le motif de l appelant est montre tel quel").toContain("Blatt KW39 fehlt");
    expect(ancren(h)).not.toContain("import-vorschau.ungelesen");
    expect(ancren(h)).not.toContain("import-vorschau.leer");
    expect(ancren(h)).not.toContain("import-vorschau.laedt");
    // Il passe meme devant le chargement : rien ne se lit plus.
    const h2 = vorschau({ ergebnis: null, laedt: true, fehler: "Blatt KW39 fehlt" });
    expect(ancren(h2)).toContain("import-vorschau.fehler");
    expect(ancren(h2)).not.toContain("import-vorschau.laedt");
    // …et la porte est fermee, avec SON motif.
    const b = knopfNachAnker(h, "import-vorschau.fuss.bestaetigen");
    expect(b).toContain("disabled");
    expect(b).toContain("Die Datei konnte nicht gelesen werden");
    expect(deklariert("iv-fehler"), ".iv-fehler n est declaree nulle part").toBe(true);
  });

  it("un motif qui n est QUE des espaces n est pas un motif — l ecran ne l affiche pas", () => {
    // Un champ d erreur rempli d espaces donnerait un bandeau rouge vide :
    // l ecran dirait « ennui » sans jamais dire lequel.
    const h = vorschau({ ergebnis: null, fehler: "   " });
    expect(ancren(h)).not.toContain("import-vorschau.fehler");
    expect(ancren(h)).toContain("import-vorschau.ungelesen");
  });

  it("CHARGEMENT — le squelette de P0, et ses classes sont declarees", () => {
    const h = vorschau({ ergebnis: null, laedt: true });
    expect(ancren(h)).toContain("import-vorschau.laedt");
    expect(h, "le squelette DIT la forme de ce qui arrive").toContain("skel-karte");
    expect(h).toContain('aria-busy="true"');
    expect(h, "et il ne dit rien du classeur tant qu il lit")
      .not.toContain("enthalten keine einzige Zelle");
    for (const k of ["skel", "skel-karte", "skel-z", "iv-laedt"]) {
      expect(deklariert(k), "." + k + " n est declaree nulle part").toBe(true);
    }
  });

  it("LA PORTE NE S OUVRE PAS SUR UNE LECTURE QUI N A PAS EU LIEU", () => {
    // `darfBestaetigen([], {})` rend `true` : sans semaine, aucune cellule
    // inconnue ne retient la porte. Le bouton etait donc ACTIF tant que
    // `ergebnis` manquait — un vert qui ne mesure rien.
    for (const props of [{ ergebnis: null }, { ergebnis: undefined },
      { ergebnis: null, laedt: true }, { ergebnis: null, fehler: "Blatt KW39 fehlt" },
      { ergebnis: [], fehler: "Blatt KW39 fehlt" }]) {
      const h = vorschau(props);
      const b = knopfNachAnker(h, "import-vorschau.fuss.bestaetigen");
      expect(b, JSON.stringify(Object.keys(props))).toContain("disabled");
      expect(b, "et il DIT pourquoi").toMatch(/title="[^"]+"/);
    }
  });

  it("et le motif du refus est le MEME au title et a l ecran, pour les quatre refus", () => {
    const faelle = [
      [{ ergebnis: null, fehler: "Blatt KW39 fehlt" }, "Die Datei konnte nicht gelesen werden"],
      [{ ergebnis: null, laedt: true }, "Die Datei wird noch gelesen"],
      [{ ergebnis: null }, "Noch keine Datei gelesen — es gibt nichts zu bestätigen"],
      [{}, "Erst entscheiden"],
    ];
    for (const [props, motif] of faelle) {
      const h = vorschau(props);
      expect(knopfNachAnker(h, "import-vorschau.fuss.bestaetigen"), motif).toContain(motif);
      expect(ancren(h), motif).toContain("import-vorschau.fuss.warnung");
      expect(h, motif).toContain(motif);
    }
  });

  it("le compte des cellules ouvertes ne se montre que lorsqu il y en a", () => {
    // « Noch offen 0 » sur une lecture absente serait un chiffre invente.
    expect(vorschau({ ergebnis: null })).not.toContain("iv-offen");
    expect(vorschau(), "et il se montre quand il compte vraiment").toContain("iv-offen");
  });

  it("une lecture SANS cellule inconnue ouvre la porte, et elle ne dit plus rien", () => {
    const h = vorschau({ ergebnis: PROPRE });
    expect(knopfNachAnker(h, "import-vorschau.fuss.bestaetigen")).not.toContain("disabled");
    expect(ancren(h)).not.toContain("import-vorschau.fuss.warnung");
  });
});

describe("RENDU · les etats du Schicht-Detail", () => {
  it("VIDE — chaque section sans contenu DIT pourquoi, elle n affiche pas un tiret", () => {
    const h = detail({ z: {} });
    for (const a of ["schicht-detail.kontakte.leer", "schicht-detail.hinweise.leer",
      "schicht-detail.bemerkungen.leer"]) {
      expect(ancren(h), a).toContain(a);
    }
    expect(h).not.toMatch(/>\s*—\s*</);
  });

  it("REFUS — sans chantier, les deux portes de la phase C sont fermees ET disent pourquoi", () => {
    const h = detail({ baustelleKey: "" });
    for (const a of ["schicht-detail.phasec.checkliste", "schicht-detail.phasec.kontrolle"]) {
      const b = knopfNachAnker(h, a);
      expect(b, a).toContain("disabled");
      expect(b, a + " refuse sans motif").toContain("Ohne Baustelle lässt sich der Schirm nicht öffnen.");
    }
  });

  it("et avec un chantier elles s ouvrent, en disant ce qu elles ouvrent", () => {
    const h = detail();
    for (const a of ["schicht-detail.phasec.checkliste", "schicht-detail.phasec.kontrolle"]) {
      const b = knopfNachAnker(h, a);
      expect(b, a).not.toContain("disabled");
      expect(b, a).toMatch(/title="[^"]+"/);
    }
  });

  it("CHAMP VIDE — les trois portes de saisie refusent avec leur motif", () => {
    const h = detail({ z: {} });
    const attendu = {
      "schicht-detail.kontakte.hinzufuegen": "Ein Kontakt braucht mindestens einen Namen",
      "schicht-detail.hinweise.hinzufuegen": "Ein Hinweis braucht einen Text.",
      "schicht-detail.bemerkungen.hinzufuegen": "Eine Bemerkung braucht einen Text.",
    };
    for (const [a, motif] of Object.entries(attendu)) {
      const b = knopfNachAnker(h, a);
      expect(b, a).toContain("disabled");
      expect(b, a + " refuse sans motif").toContain(motif);
    }
  });

  it("LECTURE SEULE — aucune porte d ecriture ne s affiche, et l en-tete le DIT", () => {
    const h = detail({ nurLesen: true });
    expect(h).toContain("Nur lesen");
    for (const a of ["schicht-detail.kontakte.hinzufuegen", "schicht-detail.hinweise.hinzufuegen",
      "schicht-detail.bemerkungen.hinzufuegen", "schicht-detail.kontakte.entfernen",
      "schicht-detail.hinweise.entfernen"]) {
      expect(ancren(h), a + " ne devrait pas exister en lecture seule").not.toContain(a);
    }
    // …mais la lecture, elle, reste entiere : les zones sont toutes la.
    for (const z of ["schicht-detail.kontakte", "schicht-detail.hinweise",
      "schicht-detail.eigentum", "schicht-detail.einweisung", "schicht-detail.bemerkungen"]) {
      expect(ancren(h), z).toContain(z);
    }
  });

  it("UN INCONNU RESTE INCONNU — la propriete de la mesure ne devient jamais Josan", () => {
    const h = detail({ z: { eigentum: { massnahme: "unbekannt" } } });
    expect(h).toContain("unbekannt");
    expect(h, "et l inconnu se lit dans sa pastille ambre, pas dans un bouton")
      .toMatch(/class="wchip amber"[^>]*>[^<]*unbekannt/);
  });
});

// ============================================================
//  4 — LA FEUILLE ET LE RENDU SE RENCONTRENT
// ============================================================
describe("RENDU · aucune classe ecrite par ces ecrans ne dessine dans le vide", () => {
  it("toute classe emise, a l une ou l autre largeur, est declaree dans la feuille", () => {
    const tous = new Set();
    for (const b of [BUREAU, TELEFON]) {
      for (const h of [
        detail({}, b), detail({ z: {} }, b), detail({ nurLesen: true }, b),
        vorschau({}, b), vorschau({ ergebnis: null }, b),
        vorschau({ ergebnis: null, laedt: true }, b), vorschau({ ergebnis: [] }, b),
        vorschau({ ergebnis: PROPRE }, b),
        vorschau({ ergebnis: null, fehler: "Blatt KW39 fehlt" }, b),
      ]) for (const k of klassen(h)) tous.add(k);
    }
    expect(tous.size, "le banc doit avoir vu de quoi juger").toBeGreaterThan(25);
    const absentes = [...tous].filter((k) => !deklariert(k)).sort();
    expect(absentes, "classes rendues sans declaration : " + absentes.join(" ")).toEqual([]);
  });

  it("TEMOIN POSITIF — la regle sait voir une classe qui n existe pas", () => {
    expect(deklariert("iv-fuss")).toBe(true);
    expect(deklariert("klasse-die-es-nicht-gibt")).toBe(false);
    // …et elle ne se laisse pas tromper par un prefixe commun.
    expect(deklariert("iv-fuss-zeile")).toBe(false);
  });

  it("les modificateurs de telephone que les ecrans posent sont bien cibles par la feuille", () => {
    for (const k of ["sd-telefon", "iv-telefon"]) {
      expect(deklariert(k), "." + k + " est ecrite par l ecran et n est pas declaree").toBe(true);
    }
  });
});
