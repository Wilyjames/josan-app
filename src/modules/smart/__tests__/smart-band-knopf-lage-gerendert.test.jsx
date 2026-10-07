// ============================================================
//  SMART · LA BANDE, LE BOUTON, LA LAGE ET LA PROVENANCE, VRAIMENT RENDUS.
//
//  POURQUOI CE BANC EXISTE, et c'est le banc du rendu hors ligne qui l'a dit.
//  `audit-schirm-rendu` ⑨ liste les écrans qui ne peignent RIEN, et quatre
//  écrans de la couche SMART y sont tombés : `JosanBand`, `JosanKnopf`,
//  `Lage`, `Herkunft`. Chacun rend `null` tant que sa seule prop obligatoire
//  n'est pas là, ce qui est juste — mais aucun banc ne les MONTAIT avec cette
//  prop. Leur vide n'était donc contredit nulle part, et l'excuse qu'on leur
//  écrit dans cette liste n'aurait eu aucune contrepartie.
//
//  C'est exactement la dette que la nuit du 07.10 a déjà payée pour le volet
//  « Verbunden » et la page du dossier, et pour la même raison : une `const`
//  lue avant sa ligne, une prop mal nommée, un `.map` sur `null` tuent un
//  composant au PREMIER rendu, et aucune lecture de fichier ne le voit.
//
//  CE QU'IL VÉRIFIE, au-delà de « ça rend ».
//   ① LES DEUX VIDES NE SE CONFONDENT PAS. Sans sa prop, l'écran rend `null`
//     et on le mesure ; avec une source NON LUE, il peint et il le DIT. Un
//     écran qui se tairait dans les deux cas cacherait le manque.
//   ② UNE PHRASE NE PORTE NI NOMBRE NI NOM. Les comptes et les noms sont des
//     éléments à part, et c'est ce qui rend le texte traduisible.
//   ③ UN GESTE QUI NE MÈNE NULLE PART N'EST PAS PEINT. La règle est écrite
//     dans les composants ; ici on la MESURE sur le html.
//
//  LE MONDE EST INVENTÉ : aucune personne, aucun chantier réels.
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanBand from "../components/JosanBand.jsx";
import JosanKnopf from "../components/JosanKnopf.jsx";
import Lage from "../components/Lage.jsx";
import Herkunft from "../components/Herkunft.jsx";
import { beifahrerFuer, josanZahl, BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import { herkunftVon, HERKUNFT_ART } from "../../../lib/smart/herkunft.js";
import { DIMENSION } from "../../../lib/smart/dimensionen.js";

const rendu = (C, props) => renderToStaticMarkup(createElement(C, props));

const JETZT = "2026-09-21T09:00:00.000Z";
const SCHICHT = {
  sid: "s1-erfunden", baustelle: "Musterstadt Nord (erfunden)", titel: "AC23",
  tag: "2026-09-22", beginn: "2026-09-22T06:00:00.000Z",
  person: "M. Ohlsen (erfunden)", autor: "Dispo (erfunden)",
  zeit: "2026-09-20T17:30:00.000Z",
};
/** Un monde LU qui porte de quoi remplir la file : chaque liste est présente,
 *  donc mesurée ; deux d'entre elles portent quelque chose. */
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

/** La vue d'une phrase de la bande du master, pour viser le bon écran. */
const bandeMaster = (view) => beifahrerFuer("master", view, WELT, { jetzt: JETZT });

/** Les vues ouvertes au profil qui regarde. SANS ELLE, aucune dimension ne
 *  porte de porte (`dimensionZiel` ne rend une vue que si elle est permise),
 *  et le cas du bouton mesurerait une absence qui n a rien a voir avec le
 *  geste. On la passe donc explicitement.*/
const ERLAUBT = ["lage", "projekte", "plan", "dokumente", "assistent",
  "abwesenheiten", "qmcockpit", "entscheidungen", "postfach"];


// ============================================================
describe("SMART · LA BANDE, rendue", () => {
  it("①  sans son objet, elle rend le vide — et c'est ce que le banc du rendu hors ligne mesure", () => {
    for (const b of [null, undefined]) {
      expect(rendu(JosanBand, { beifahrer: b }), `beifahrer ${String(b)}`).toBe("");
    }
  });

  it("②  une file NON LUE n'est pas un calme : la bande peint et le dit", () => {
    const html = rendu(JosanBand, { beifahrer: beifahrerFuer("master", "plan", null) });
    expect(html).toContain('data-anker="josan-band"');
    expect(html, "le motif est écrit, pas sous-entendu").toContain('data-anker="josan-nicht-gelesen"');
  });

  it("③  elle porte ses phrases, et aucune ne contient un chiffre", () => {
    const vues = ["plan", "ln", "material", "unterkunft", "projekte"];
    const avec = vues.map((v) => ({ v, b: bandeMaster(v) })).filter((x) => x.b.saetze.length);
    expect(avec.length, "le monde inventé ne nourrit aucune vue : le banc mesurerait du vide")
      .toBeGreaterThan(0);
    const html = rendu(JosanBand, { beifahrer: avec[0].b });
    expect(html).toContain('data-anker="josan-satz"');
    for (const s of avec[0].b.saetze) {
      expect(s.text, `« ${s.text} » porte un chiffre`).not.toMatch(/[0-9]/);
    }
  });

  it("④  sans `onGehZu` ni `onSpaeter`, aucun geste n'est offert", () => {
    const b = ["plan", "ln", "material", "unterkunft", "projekte"]
      .map(bandeMaster).find((x) => x.saetze.length);
    const ohne = rendu(JosanBand, { beifahrer: b });
    expect(ohne).not.toContain('data-anker="josan-erledigen"');
    expect(ohne).not.toContain('data-anker="josan-spaeter"');
    // Et avec, ils paraissent — sinon ce cas ne prouverait rien.
    const mit = rendu(JosanBand, { beifahrer: b, onGehZu: () => {}, onSpaeter: () => {} });
    expect(mit).toContain('data-anker="josan-erledigen"');
    expect(mit).toContain('data-anker="josan-spaeter"');
  });

  it("⑤  « rien ici, mais ailleurs » ne se montre que s'il y a une porte vers la Lage", () => {
    const b = { gelesen: true, grund: BEIFAHRER_GRUND.ANDERSWO, saetze: [],
      weitere: 0, anderswo: 3, dringend: 1, stumm: 0, kompassAnsicht: "lage" };
    expect(rendu(JosanBand, { beifahrer: b }), "sans porte, pas de renvoi")
      .not.toContain('data-anker="josan-anderswo"');
    const mit = rendu(JosanBand, { beifahrer: b, onLage: () => {} });
    expect(mit).toContain('data-anker="josan-anderswo"');
    // LE NOMBRE EST UN ÉLÉMENT À PART, jamais dans la phrase.
    expect(mit).toContain('data-anker="josan-anderswo-zahl"');
  });

  it("⑥  chaque forme que `beifahrerFuer` peut rendre se peint sans lever", () => {
    // ON NE LUI DONNE QUE CE QUE SON PRODUCTEUR PRODUIT. Durcir le composant
    // contre des formes que `beifahrerFuer` ne peut pas emettre ajouterait une
    // garde que personne n atteint, et un banc qui la mesure se croirait utile.
    const formes = [
      beifahrerFuer("master", "plan", null),              // file non lue
      beifahrerFuer("master", "lage", WELT, { jetzt: JETZT }), // le Kompass est ici
      beifahrerFuer("master", "lohn", WELT, { jetzt: JETZT }), // rien sur cet ecran
      ...["plan", "ln", "material", "unterkunft", "projekte"].map(bandeMaster),
    ];
    expect(formes.filter((b) => b.saetze.length).length,
      "aucune forme ne porte de phrase : le cas mesurerait du vide").toBeGreaterThan(0);
    for (const b of formes) {
      expect(() => rendu(JosanBand, { beifahrer: b, onGehZu: () => {}, onLage: () => {} }),
        JSON.stringify(b.grund)).not.toThrow();
    }
  });
});

// ============================================================
describe("SMART · LE BOUTON, rendu", () => {
  it("⑦  sans porte, aucun bouton : un geste qui ne mène nulle part n'est pas peint", () => {
    expect(rendu(JosanKnopf, { zahl: josanZahl("master", WELT, { jetzt: JETZT }) })).toBe("");
  });

  it("⑧  avec sa porte, il paraît ; une file non lue le dit dans son titre, pas par un zéro", () => {
    const stumm = rendu(JosanKnopf, { zahl: josanZahl("master", null), onOeffnen: () => {} });
    expect(stumm).toContain('data-anker="josan-knopf"');
    expect(stumm, "une file non lue ne porte PAS de pastille").not.toContain('data-anker="josan-knopf-zahl"');
    expect(stumm).toContain("jd-knopf-stumm");

    const lu = rendu(JosanKnopf, { zahl: josanZahl("master", WELT, { jetzt: JETZT }), onOeffnen: () => {} });
    expect(lu).not.toContain("jd-knopf-stumm");
  });

  it("⑨  la pastille ne paraît qu'au-dessus de zéro, et s'arrête à « 99+ »", () => {
    const avec = (z) => rendu(JosanKnopf, { zahl: z, onOeffnen: () => {} });
    expect(avec({ gelesen: true, zahl: 0, dringend: 0 }),
      "un zéro LU ne porte pas de pastille : il n'y a rien à montrer")
      .not.toContain('data-anker="josan-knopf-zahl"');
    expect(avec({ gelesen: true, zahl: 7, dringend: 0 })).toContain(">7<");
    expect(avec({ gelesen: true, zahl: 1200, dringend: 0 })).toContain(">99+<");
    expect(avec({ gelesen: true, zahl: 3, dringend: 2 })).toContain("jd-knopf-rot");
  });
});

// ============================================================
describe("SMART · LA LAGE, rendue", () => {
  const LAGE = () => lageFuer("master", WELT, { jetzt: JETZT, erlaubt: ERLAUBT });

  it("⑩  sans son objet, elle rend le vide", () => {
    expect(rendu(Lage, { lage: null, drole: "master" })).toBe("");
  });

  it("⑪  elle porte sa tête, ses horizons et ses dimensions", () => {
    const html = rendu(Lage, { lage: LAGE(), drole: "master", name: "W. Muster (erfunden)", jetzt: JETZT });
    for (const anker of ["lage.schirm", "lage.kopf", "lage.horizonte", "lage.dimensionen"]) {
      expect(html, `la zone « ${anker} » manque`).toContain(`data-anker="${anker}"`);
    }
    expect((html.match(/data-anker="lage.dimension"/g) || []).length,
      "les sept dimensions doivent se voir").toBeGreaterThan(4);
  });

  it("⑫  une dimension SANS source se distingue d'une dimension à zéro", () => {
    const l = LAGE();
    const stumm = l.dimensionen.filter((d) => d.zahl === null);
    const zahl = l.dimensionen.filter((d) => d.zahl !== null);
    expect(stumm.length, "le monde inventé doit porter au moins une dimension muette")
      .toBeGreaterThan(0);
    expect(zahl.length, "…et au moins une qui compte").toBeGreaterThan(0);
    for (const d of stumm) expect(d.grund, `${d.id} se tait sans motif`).toBeTruthy();
    const html = rendu(Lage, { lage: l, drole: "master", jetzt: JETZT });
    expect(html, "le muet porte son mot").toContain('data-anker="lage.dimension.stumm"');
  });

  it("⑬  l'Erfahrung lit la liste que la bande découpe (lot J)", () => {
    // La source `lektionen` est celle de `useErfahrungLageQuellen` : une LISTE.
    const avec = lageFuer("master", WELT,
      { jetzt: JETZT, erlaubt: ERLAUBT, quellen: { lektionen: [{ id: "a" }, { id: "b" }] } });
    const d = avec.dimensionen.find((x) => x.id === DIMENSION.ERFAHRUNG);
    expect(d.zahl, "le compte de la Lage est la longueur de la liste").toBe(2);
    expect(() => rendu(Lage, { lage: avec, drole: "master", jetzt: JETZT })).not.toThrow();
  });

  it("⑭  sans `onGehZu`, aucune dimension n'offre de clic", () => {
    const l = LAGE();
    expect(rendu(Lage, { lage: l, drole: "master", jetzt: JETZT }))
      .not.toContain('data-anker="lage.dimension.oeffnen"');
    expect(rendu(Lage, { lage: l, drole: "master", jetzt: JETZT, onGehZu: () => {} }))
      .toContain('data-anker="lage.dimension.oeffnen"');
  });

  it("⑮  chaque forme que `lageFuer` peut rendre se peint sans lever", () => {
    // Meme regle qu au cas 6 : on ne nourrit le composant que de ce que sa
    // fonction produit. Un monde NON LU, un monde lu, et un profil sans vue
    // permise sont trois formes reelles.
    const formes = [
      lageFuer("master", null, { jetzt: JETZT }),
      lageFuer("master", WELT, { jetzt: JETZT }),
      lageFuer("mitarbeiter", WELT, { jetzt: JETZT, erlaubt: [] }),
      LAGE(),
    ];
    for (const l of formes) {
      expect(() => rendu(Lage, { lage: l, drole: "master", jetzt: JETZT, onGehZu: () => {} }),
        String(l && l.profil)).not.toThrow();
    }
  });
});

// ============================================================
describe("SMART · LA PROVENANCE D'UN NOMBRE, rendue", () => {
  it("⑯  sans provenance, elle rend le vide ; avec, elle nomme ses sources", () => {
    expect(rendu(Herkunft, { herkunft: null })).toBe("");
    // La provenance NE RECALCULE RIEN : on lui passe la Lage deja lue, et elle
    // dit d ou vient le nombre de cette dimension.
    const lage = lageFuer("master", WELT, { jetzt: JETZT, erlaubt: ERLAUBT });
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, { dimension: DIMENSION.KOMPASS, lage });
    expect(h, "la dimension Kompass doit avoir une provenance").toBeTruthy();
    // Une nature INCONNUE ne rend pas un objet vide : elle rend `null`, et
    // l ecran n offre alors aucun bouton qui ouvrirait du vide.
    expect(herkunftVon("erfunden", {}), "une nature inconnue rend null").toBeNull();
    const html = rendu(Herkunft, { herkunft: h, titel: "Gemeinsame Warteschlange" });
    expect(html).toContain("data-anker=");
    expect(html).not.toContain("undefined");
    expect(html).not.toContain("[object Object]");
  });
});
