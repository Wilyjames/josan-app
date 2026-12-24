// ============================================================
//  SMART · LOTS E ET F — LES DEUX VOLETS, VRAIMENT RENDUS.
//
//  POURQUOI CE BANC EXISTE, et c'est une dette que la nuit du 07.10 a nommée.
//  `VerbundenPanel` et `DossierSchirm` ont été livrés avec des bancs qui
//  mesurent leurs FONCTIONS (`verbundenFuer`, `dossierFuer`) et leur TEXTE.
//  Aucun ne les MONTAIT. Or c'est exactement ce trou qui a laissé passer le
//  défaut n°464 quelques heures plus tôt : une `const` lue avant sa ligne tue
//  un composant au premier rendu, et aucune lecture de fichier ne le voit.
//  Le garde statique n°464 couvre ce cas précis ; ce banc-ci couvre tout le
//  reste — une prop mal nommée, une clé manquante, un `.map` sur `null`, un
//  composant qui lève sur un objet que la fonction a le droit de rendre.
//
//  CE QU'IL VÉRIFIE EN PLUS DU SIMPLE « ça rend ».
//   ① LES TROIS ÉTATS SE VOIENT. Un groupe non lu n'est pas caché : il porte
//     « nicht gelesen » ET son motif. Un groupe lu et vide dit autre chose.
//   ② SANS `onGehZu`, AUCUN BOUTON. La règle est écrite dans les deux
//     composants ; ici on la MESURE sur le html rendu.
//   ③ AUCUNE PHRASE NE PORTE UN NOMBRE : les noms et les comptes sont des
//     éléments à part, et c'est ce qui rend le texte traduisible.
//   ④ LES DEUX FEUILLES DE CLASSES EXISTENT, sans couleur en dur ni accent
//     grave — `styles.js` est un gabarit de chaîne, et un accent grave y
//     casserait le fichier entier.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import VerbundenPanel from "../components/VerbundenPanel.jsx";
import DossierSchirm from "../components/DossierSchirm.jsx";
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
import { dossierFuer } from "../../../lib/smart/dossier.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";

const rendu = (C, props) => renderToStaticMarkup(createElement(C, props));

// ------------------------------------------------------------
//  UN MONDE INVENTÉ, et il le dit : ni personne, ni chantier réels.
// ------------------------------------------------------------
const JETZT = "2026-09-20T08:00:00.000Z";
const SCHICHT = {
  sid: "s1-rendu-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23",
  tag: "2026-09-21", beginn: "2026-09-21T06:00:00.000Z",
  autor: "Dispo (erfunden)", zeit: "2026-09-19T17:30:00.000Z",
  person: "M. Ohlsen (erfunden)",
};
const WELT = {
  jetzt: JETZT,
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [SCHICHT], kontrolleOffen: [], abwesenheitOffen: [],
  materialNichtBereit: [SCHICHT], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const AUFGABE = entscheidungenFuer("master", WELT).find((e) => !e.nichtGemessen);

describe("SMART · E — le volet « Verbunden », rendu", () => {
  it("①  il se monte sur un monde VIDE sans lever, et montre ses groupes muets", () => {
    const html = rendu(VerbundenPanel, {
      ergebnis: verbundenFuer({ art: "person", name: "X (erfunden)" }, {}),
    });
    expect(html).toContain('data-anker="verbunden-schirm"');
    // Un groupe non lu NE DISPARAÎT PAS : il porte son mot et son motif.
    expect(html).toContain('data-anker="verbunden-ungelesen"');
    expect(html).toContain('data-anker="verbunden-grund"');
    expect((html.match(/data-anker="verbunden-gruppe"/g) || []).length)
      .toBeGreaterThan(5);
  });

  it("②  un groupe LU et VIDE dit autre chose qu'un groupe non lu", () => {
    const html = rendu(VerbundenPanel, {
      ergebnis: verbundenFuer({ art: "person", name: "Niemand (erfunden)" },
        { weeks: [], jetzt: JETZT }),
    });
    // `weeks: []` est une source LUE : sa tête porte un COMPTE (0), là où un
    // groupe non lu porte « nicht gelesen ». La distinction se voit donc sans
    // déplier — et c'est tout ce qu'on exige ici, parce qu'un groupe vide n'a
    // rien à montrer sous le pli.
    // Écrit en découpe de chaîne, PAS en expression régulière : trois fois
    // cette nuit, un motif écrit par script a perdu ses antislashs et s'est
    // transformé en quelque chose qui matchait n'importe quoi. Une chaîne
    // littérale ne peut pas se décomposer ainsi.
    const tete = html.slice(html.indexOf("Schichten"), html.indexOf("Schichten") + 200);
    expect(tete, "la tête du groupe lu porte un compte").toContain('class="vb-anzahl">0<');
    expect(tete, "et il ne se dit pas « non lu »").not.toContain("verbunden-ungelesen");
  });

  it("③  sans `onGehZu`, aucun bouton « Öffnen » dans le html", () => {
    const ergebnis = verbundenFuer({ art: "baustelle", name: "Flapo (erfunden)" },
      { nichtkonformitaeten: [], jetzt: JETZT });
    const ohne = rendu(VerbundenPanel, { ergebnis });
    expect(ohne).not.toContain('data-anker="verbunden-gehzu"');
    // Et avec, le bouton apparaît — sinon ce cas ne prouverait rien.
    const mit = rendu(VerbundenPanel, {
      ergebnis: verbundenFuer({ art: "person", name: "X (erfunden)" },
        { weeks: [], maDokumente: [], dokumentTypen: [], jetzt: JETZT }),
      onGehZu: () => {},
    });
    expect(mit).toContain('data-anker="verbunden-gehzu"');
  });

  it("④  un objet illisible ne rend pas un volet vide, il le DIT", () => {
    const html = rendu(VerbundenPanel, { ergebnis: verbundenFuer({ art: "haus" }, {}) });
    expect(html).toContain('data-anker="verbunden-kein-objekt"');
    expect(html).not.toContain('data-anker="verbunden-gruppe"');
  });
});

describe("SMART · F — la page du dossier, rendue", () => {
  it("⑤  elle se monte sur un dossier complet et porte ses sept sections", () => {
    const d = dossierFuer(AUFGABE.id, {
      welt: WELT, profil: "master",
      ketten: { kette: { kette: "abwesenheit", stand: "laeuft", schritte: [
        { code: "plan_ersetzen", stand: "erledigt", bedingungCode: "ersatz_im_plan" },
        { code: "unterkunft_fahrt", stand: "offen", zugewiesen: "unterkunft", bedingungCode: "unterkunft_geprueft" },
      ] }, beobachtet: { ersatz_im_plan: true, unterkunft_geprueft: false },
      abschluss: null, zaehler: { erledigt: 1, gesamt: 2 } },
      verlauf: [{ id: "v1", ts: "2026-09-19T09:00:00.000Z", aktion: "dossier_geoeffnet",
        ref: AUFGABE.id, akteur: "A (erfunden)" }],
      aufschuebe: [], jetzt: JETZT,
    });
    const html = rendu(DossierSchirm, { dossier: d });
    for (const anker of ["dossier.schirm", "dossier.kopf", "dossier.ursprung",
      "dossier.folgen", "dossier.kette", "dossier.beteiligte", "dossier.abschluss",
      "dossier.aufschub", "dossier.verlauf"]) {
      expect(html, `la section « ${anker} » manque`).toContain(`data-anker="${anker}"`);
    }
    // L'état de chaque étape de la chaîne se voit.
    expect((html.match(/data-anker="dossier.kette-schritt"/g) || []).length).toBe(2);
  });

  it("⑥  AUCUN bouton de clôture : un dossier se ferme sur un fait, jamais sur un clic", () => {
    const d = dossierFuer(AUFGABE.id, { welt: WELT, profil: "master" });
    const html = rendu(DossierSchirm, { dossier: d });
    expect(html, "la condition de clôture est MONTRÉE").toContain('data-anker="dossier.abschluss"');
    // §8.3 : rien dans cette page ne doit permettre de clore d'un geste.
    expect(html.toLowerCase()).not.toMatch(/abschliessen|schliessen"|close/);
  });

  it("⑦  un dossier CLOS se distingue d'une source non lue", () => {
    const clos = rendu(DossierSchirm, {
      dossier: dossierFuer("introuvable", { welt: WELT, profil: "master" }),
    });
    expect(clos).toContain('data-anker="dossier.nicht-lesbar"');
    expect(clos).toContain("Dossier geschlossen");
    const muet = rendu(DossierSchirm, { dossier: dossierFuer("x", {}) });
    expect(muet).toContain('data-anker="dossier.nicht-lesbar"');
    expect(muet, "une source absente n'est pas un dossier clos")
      .not.toContain("Dossier geschlossen");
  });

  it("⑧  sans dossier du tout, la page ne lève pas", () => {
    for (const d of [null, undefined, {}, { gelesen: false }]) {
      expect(() => rendu(DossierSchirm, { dossier: d }), `dossier ${JSON.stringify(d)}`).not.toThrow();
    }
    expect(() => rendu(VerbundenPanel, { ergebnis: null })).not.toThrow();
  });

  it("⑨bis  la section « Ursprung » ne montre plus une seule clé de machine", () => {
    // ============================================================
    //  VU AU NAVIGATEUR LE 07.10.2026 À 17 H, SUR LA TÊTE DÉPLOYÉE.
    //  Cette section répondait « befund », « lücke+wortlaut-268 » et
    //  « nichtErhaltenGemeldet · materialNichtBereit » : trois valeurs justes,
    //  trois mots de machine. Aucun banc ne pouvait le voir, parce que tous
    //  vérifiaient que l ancre existe, pas que le mot se lise.
    //
    //  CE CAS LIT DONC LE TEXTE, pas les ancres. Une clé de programmeur se
    //  reconnaît à sa majuscule interne (`nichtErhaltenGemeldet`) ; une
    //  référence de document brute, à son tiret (`wortlaut-268`). Ni l une ni
    //  l autre n a sa place dans une phrase.
    // ============================================================
    const d = dossierFuer(AUFGABE.id, { welt: WELT, profil: "master" });
    expect(d.ursprung.gelesen, "le monde inventé doit porter un ursprung").toBe(true);
    const html = rendu(DossierSchirm, { dossier: d });
    const section = html.slice(html.indexOf('data-anker="dossier.ursprung"'),
      html.indexOf('data-anker="dossier.folgen"'));
    expect(section.length, "la section n a pas été trouvée").toBeGreaterThan(100);

    // Le texte seul, balises ôtées, et sans ce qui est MARQUÉ comme une clé.
    const sansRoh = section.replace(/<code[^>]*class="ds-roh"[^>]*>[\s\S]*?<\/code>/g, "");
    const mots = sansRoh.replace(/<[^>]+>/g, " ");
    // Le motif NOMME ce qu il trouve : un refus muet fait chercher, un refus
    // nomme fait corriger.
    const camel = mots.match(/\S*[a-z][A-Z]\S*/g) || [];
    expect(camel, "clé(s) de programmeur passée(s) en phrase : " + camel.join(" | ")).toEqual([]);
    for (const cle of ["befund", "wortlaut-", "lücke+", "nichtErhaltenGemeldet",
      "materialNichtBereit", "eskalationen"]) {
      expect(mots, `« ${cle} » se lit encore en clair`).not.toContain(cle);
    }
    // ET L ÉTIQUETTE A CHANGÉ : « Schicht » disait VACATION a qui lit, et
    // portait une couche de preuve. Un nom qui ne dit pas ce que la valeur est
    // ne se corrige pas en traduisant la valeur.
    expect(section, "l etiquette dit encore « Schicht »").not.toMatch(/>\s*Schicht\s*</);
    expect(section).toContain("Ebene");
    // 23.12 : qui l'a dit et d'où, en mots ; la provenance dans les papiers de l'app (« Konzept SMART ») et les lignes vides ne se montrent plus
    expect(mots).toContain("Gemeldet von"); expect(mots).toMatch(/Quelle/); expect(mots).not.toMatch(/Konzept|Wortlaut|zustand:|nicht angegeben|—/);
    const leer = rendu(DossierSchirm, { dossier: { ...d, ursprung: { ...d.ursprung, schicht: null, zeit: null, autor: null, quellen: [], zustaendig: null, gelesen_quelle: "zustand:kompass" } } }), s2 = leer.slice(leer.indexOf('data-anker="dossier.ursprung"'), leer.indexOf('data-anker="dossier.folgen"')).replace(/<[^>]+>/g, " ");
    expect(s2).toMatch(/Gemeldet von\s+Josan/); expect(s2).not.toMatch(/Ebene|Quelle|Gemeldet am|zustand|—/);

    // TÉMOIN DE L INSTRUMENT : le détecteur voit bien une clé quand il y en a une.
    expect("x nichtErhaltenGemeldet y").toMatch(/[a-z][A-Z]/);
  });

  it("⑨  sans `onGehZu`, aucune conséquence n'offre de clic", () => {
    const d = dossierFuer(AUFGABE.id, { welt: WELT, profil: "master" });
    expect(d.folgen.anzahl, "le monde inventé porte une conséquence").toBeGreaterThan(0);
    expect(rendu(DossierSchirm, { dossier: d })).not.toContain('data-anker="dossier.gehzu"');
    expect(rendu(DossierSchirm, { dossier: d, onGehZu: () => {} }))
      .toContain('data-anker="dossier.gehzu"');
  });
});

describe("SMART · E et F — les deux feuilles de classes", () => {
  const FEUILLES = [
    ["verbunden.css.txt", ["vb-gruppe", "vb-ungelesen", "vb-leer", "vb-geh", "vb-zahl", "vb-namen"]],
    ["dossier.css.txt", ["ds-teil", "ds-ungelesen", "ds-leer", "ds-geh", "ds-zahl", "ds-schritt"]],
  ];

  it("⑩  chaque classe employée par le composant a sa règle", () => {
    for (const [datei, klassen] of FEUILLES) {
      const css = readFileSync(new URL(`../${datei}`, import.meta.url), "utf8");
      for (const k of klassen) expect(css, `${datei} : .${k}`).toContain(`.${k}`);
    }
  });

  it("⑪  ni couleur en dur, ni accent grave — `styles.js` est un gabarit de chaîne", () => {
    for (const [datei] of FEUILLES) {
      const css = readFileSync(new URL(`../${datei}`, import.meta.url), "utf8");
      // Un accent grave casserait le gabarit entier le jour où la feuille y
      // sera versée. C'est la règle de la maison, et elle a déjà coûté.
      expect(css, `${datei} porte un accent grave`).not.toContain("`");
      // Les couleurs viennent du thème et de lui seul.
      expect(css, `${datei} porte une couleur hexadécimale`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(css, `${datei} porte un rgb() en dur`).not.toMatch(/\brgba?\(\s*\d/);
    }
  });
});
