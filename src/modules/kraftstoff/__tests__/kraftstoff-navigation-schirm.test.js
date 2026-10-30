// ============================================================
//  L'ÉCRAN DE NAVIGATION DU KRAFTSTOFF — « ça doit être bien visible »
//  (Inhaber, 30.10.2026).
//
//  CE QUE CE BANC MESURE, ET POURQUOI C'EST ICI ET PAS DANS LA LOGIQUE : la
//  logique sait ranger ; cet écran doit le MONTRER. Un regroupement juste
//  qui n'affiche pas son titre, un compteur calculé qui n'apparaît nulle
//  part, une ligne rangée sous « Ohne Baustelle » qui ne se lit pas — tout
//  cela passe les bancs de `navigation.js` et ne sert à personne.
//
//  LA BARRE DE RECHERCHE ET LES CHIPS NE SONT PAS ICI. Elles viennent de la
//  composante commune `ModulNavigation` (K1-NAVI, `feat/modul-navigation`) :
//  cet écran lui laisse sa place (`kopf`) et n'en fabrique pas une seconde —
//  quatre modules doivent se ressembler, et deux barres qui se ressemblent
//  presque sont pires qu'une seule.
//
//   ① chaque groupe porte son TITRE et SON compteur ;
//   ② une ligne se lit dans N'IMPORTE quelle groupe : qui, quel véhicule,
//      quel chantier, quelle station, combien — sinon grouper par véhicule
//      cache l'homme, et grouper par homme cache le véhicule ;
//   ③ « ohne Beleg » se voit SUR la ligne, en plus de son statut ;
//   ④ le vide se DIT, et il ne dit pas la même chose selon qu'il n'y a rien
//      ou que le filtre ne laisse rien passer ;
//   ⑤ la liste non lue ne s'affiche pas en « 0 » ;
//   ⑥ la place de la navigation commune est prévue et ne contient rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KraftstoffNavigationsListe from "../components/KraftstoffNavigationsListe.jsx";
import { kraftstoffNavigation } from "../navigation.js";

const FAHRZEUGE = [
  { id: "f1", kennzeichen: "SP-JO 123", name: "Caddy" },
  { id: "f2", kennzeichen: "LU-XY 9", name: "Bus 9" },
];

const anfrage = (o = {}) => ({
  id: o.id || "a1",
  maId: o.maId === undefined ? "m1" : o.maId,
  name: o.name === undefined ? "Ahmet Öztürk" : o.name,
  status: o.status || "eingereicht",
  fahrzeugId: o.fahrzeugId === undefined ? "f1" : o.fahrzeugId,
  fahrzeugTyp: o.fahrzeugTyp || "auto",
  schichtId: o.schichtId === undefined ? "26.10-01.11.26_0_1_0" : o.schichtId,
  schichtInfo: o.schichtInfo === undefined
    ? { baustelle: "Speyer Nord", datum: "27.10.2026" } : o.schichtInfo,
  betragVorschlag: o.betragVorschlag === undefined ? 12.5 : o.betragVorschlag,
  betragFreigegeben: o.betragFreigegeben === undefined ? null : o.betragFreigegeben,
  createdAt: o.createdAt || "2026-10-26T06:30:00.000Z",
  ...(o.rest || {}),
});

const ANFRAGEN = [
  anfrage({ id: "o" }),
  anfrage({ id: "f", maId: "m2", name: "Bela Nagy", fahrzeugId: "f2",
    status: "angenommen", betragFreigegeben: 41.9,
    schichtId: "26.10-01.11.26_1_2_0", schichtInfo: { baustelle: "Worms Süd", datum: "28.10.2026" },
    rest: { transaktion: { betrag: 41.9 }, beleg: { status: "eingereicht", tankstelle: "Shell Worms", belegBetrag: 41.9 } } }),
  anfrage({ id: "nb", status: "ausgezahlt", betragFreigegeben: 60,
    rest: { transaktion: { betrag: 60 }, beleg: { status: "fehlt" } } }),
  anfrage({ id: "x", schichtId: null, schichtInfo: null, fahrzeugId: null, maId: null, name: "",
    rest: { besonderheit: true, besonderheitGrund: "Material holen" } }),
];

const schirm = (props) => renderToStaticMarkup(createElement(KraftstoffNavigationsListe, props));
const nav = (o = {}) => kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE,
  zeitraum: { art: "alles" }, ...o });

// ============================================================
describe("① chaque groupe porte son titre et son compteur", () => {
  it("par Baustelle : les titres des chantiers s'affichent", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    expect(h).toContain("Speyer Nord");
    expect(h).toContain("Worms Süd");
  });

  it("par Fahrzeug : le Kennzeichen fait le titre", () => {
    const h = schirm({ nav: nav({ achse: "fahrzeug" }) });
    expect(h).toContain("SP-JO 123");
    expect(h).toContain("LU-XY 9");
  });

  it("par Person : le nom fait le titre", () => {
    const h = schirm({ nav: nav({ achse: "person" }) });
    expect(h).toContain("Ahmet Öztürk");
    expect(h).toContain("Bela Nagy");
  });

  it("le compteur du groupe est AFFICHÉ, pas seulement calculé", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    // Speyer Nord porte 3 lignes (o, nb, et la Besonderheit est ailleurs).
    expect(h).toMatch(/Speyer Nord[\s\S]{0,400}grp-badge[^>]*>2</);
  });

  it("le groupe sans valeur est NOMMÉ : la Besonderheit ne disparaît pas", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    expect(h).toContain("Ohne Baustelle");
  });

  it("les quatre compteurs de la maison sont en tête", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    for (const w of ["offen", "freigegeben", "abgelehnt", "ohne Beleg"]) expect(h).toContain(w);
  });
});

// ============================================================
describe("② une ligne se lit dans n'importe quelle groupe", () => {
  it("groupée par Fahrzeug, la ligne montre encore l'HOMME et le CHANTIER", () => {
    const h = schirm({ nav: nav({ achse: "fahrzeug" }) });
    expect(h).toContain("Ahmet Öztürk");
    expect(h).toContain("Speyer Nord");
  });

  it("groupée par Person, la ligne montre encore le KENNZEICHEN", () => {
    const h = schirm({ nav: nav({ achse: "person" }) });
    expect(h).toContain("SP-JO 123");
  });

  it("le Betrag est en euros allemands, et le montant LIBÉRÉ est nommé comme tel", () => {
    const h = schirm({ nav: nav({ achse: "person" }) });
    expect(h).toContain("41,90");
    expect(h).toContain("12,50");
  });

  it("la Tankstelle se lit quand la pièce est là", () => {
    expect(schirm({ nav: nav({ achse: "person" }) })).toContain("Shell Worms");
  });

  it("le statut porte sa clé en clair — une couleur ne distingue pas deux statuts", () => {
    const h = schirm({ nav: nav({ achse: "person" }) });
    expect(h).toContain('data-status="eingereicht"');
    expect(h).toContain('data-status="ausgezahlt"');
  });
});

// ============================================================
describe("③ « ohne Beleg » se voit sur la ligne", () => {
  it("la ligne payée sans pièce porte sa marque EN PLUS de son statut", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    const i = h.indexOf('data-id="nb"');
    expect(i).toBeGreaterThan(-1);
    const zeile = h.slice(i, i + 800);
    expect(zeile).toContain("Tankbeleg fehlt");
    expect(zeile).toContain('data-status="ausgezahlt"');
  });

  it("une ligne dont la pièce est là ne porte pas la marque", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    const i = h.indexOf('data-id="f"');
    expect(h.slice(i, i + 800)).not.toContain("Tankbeleg fehlt");
  });
});

// ============================================================
describe("④ le vide se dit, et il dit LEQUEL", () => {
  it("rien du tout : l'écran le dit", () => {
    const h = schirm({ nav: kraftstoffNavigation({ anfragen: [], fahrzeuge: FAHRZEUGE, zeitraum: { art: "alles" } }) });
    expect(h).toContain("leer");
    expect(h).toContain("Keine Kraftstoff-Anfragen");
  });

  it("rien QUI CORRESPONDE : l'écran dit que c'est le filtre, pas le vide", () => {
    const h = schirm({ nav: nav({ suche: "zeppelin" }) });
    expect(h).toContain("leer");
    expect(h).toContain("Nichts gefunden");
  });
});

// ============================================================
describe("⑤ non lu ne s'affiche pas en zéro", () => {
  it("la liste pas encore revenue du dépôt : l'écran attend, il n'annonce pas 0", () => {
    const h = schirm({ nav: kraftstoffNavigation({ anfragen: null, fahrzeuge: FAHRZEUGE }) });
    expect(h).not.toContain("grp-badge");
    expect(h).not.toContain("Keine Kraftstoff-Anfragen");
    expect(h).toContain("wird geladen");
  });
});

// ============================================================
describe("⑥ la place de la navigation commune", () => {
  it("le `kopf` reçu se rend AU-DESSUS des groupes", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }),
      kopf: createElement("div", { className: "kf-head" }, "PLATZHALTER-NAVI") });
    expect(h).toContain("PLATZHALTER-NAVI");
    expect(h.indexOf("PLATZHALTER-NAVI")).toBeLessThan(h.indexOf("Speyer Nord"));
  });

  it("sans `kopf`, l'écran ne fabrique AUCUNE barre de recherche ni chip de filtre", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    expect(h).not.toContain("<input");
    expect(h).not.toContain("chip-pick");
    expect(h).not.toContain("Suche");
  });
});
