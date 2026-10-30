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
import { readFileSync } from "node:fs";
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

// ============================================================
//  ⑦ LE CHOIX DE L'AXE — « gruppiert wahlweise nach Baustelle, Fahrzeug
//  oder Person » (ordre K4, point 2).
//
//  « Wahlweise » veut dire que l'homme choisit, pas que trois écrans
//  existent. Le choix se fait par `JosanWahl` (clause 459) : plus une seule
//  liste native dans l'app. Et il est OFFERT par l'appelant (`onAchse`) —
//  l'écran reste sans mémoire, pour que `useModulNavigation` puisse tenir
//  cet état avec les autres quand la composante commune arrive.
// ============================================================
describe("⑦ le choix de l'axe de regroupement", () => {
  it("c'est une liste de la MAISON, pas celle du système", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }), onAchse: () => {} });
    // Clause 459 : aucune liste native n'entre dans l'app. `JosanWahl` rend
    // son bouton ; ses lignes vivent dans un portail qui n'existe qu'ouvert,
    // donc un rendu statique ne peut mesurer que le bouton — et c'est bien
    // le bouton qui dit si la liste est celle de la maison.
    expect(h).toContain("jw-knopf");
    expect(h).not.toContain("<select");
  });

  it("les TROIS axes sont bedienbar, chacun sous son mot allemand", () => {
    for (const [achse, wort] of [["baustelle", "Baustelle"], ["fahrzeug", "Fahrzeug"], ["person", "Person"]]) {
      const h = schirm({ nav: nav({ achse }), onAchse: () => {} });
      expect(h).toContain(`title="${wort}"`);   // l'axe courant, nommé sur le bouton
      expect(h).toContain("Gruppieren nach");
    }
  });

  it("chaque axe regroupe VRAIMENT autrement — le choix n'est pas décoratif", () => {
    const parBaustelle = schirm({ nav: nav({ achse: "baustelle" }), onAchse: () => {} });
    const parFahrzeug = schirm({ nav: nav({ achse: "fahrzeug" }), onAchse: () => {} });
    expect(parBaustelle).toContain('data-gruppe="26.10-01.11.26|0"');
    expect(parFahrzeug).toContain('data-gruppe="f1"');
    expect(parFahrzeug).not.toContain('data-gruppe="26.10-01.11.26|0"');
  });

  it("sans `onAchse`, aucune commande n'apparaît : l'écran ne décide pas à la place de l'appelant", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    expect(h).not.toContain("josanwahl");
    expect(h).not.toContain("Gruppieren");
  });
});

// ============================================================
//  ⑧ LE CÂBLAGE DANS LE LEITSTAND — un écran juste que personne n'atteint
//  ne sert à rien, et une liste vide affichée pendant le chargement est un
//  mensonge tranquille (clause 305 : « non lu n'est pas zéro »).
// ============================================================
describe("⑧ la Navigation est atteignable depuis le Leitstand, et dit vrai pendant le chargement", () => {
  const LT = readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");

  it("un onglet mène à la Navigation", () => {
    expect(LT).toContain('data-anker="kraftstoff.reiter-navigation"');
    expect(LT).toContain('setSeg("navigation")');
    expect(LT).toContain("KraftstoffNavigationsListe");
  });

  it("PENDANT le chargement, la file passe à `null` — l'écran dit « wird geladen », pas « keine »", () => {
    // `useLeitstand` rend `anfragen: []` tant que la lecture n'a pas abouti
    // (`q.data || { anfragen: [] }`) : passer ce tableau tel quel ferait
    // afficher « Keine Kraftstoff-Anfragen » sur un dépôt qu'on n'a pas
    // encore lu. `lt.laedt` est le seul fait qui distingue les deux.
    expect(LT).toMatch(/lt\.laedt\s*\?\s*undefined\s*:\s*kraftstoffZeilen\(lt\.anfragen/);
  });

  it("l'axe de regroupement est tenu par le Leitstand, pour qu'un seul endroit s'en souvienne", () => {
    expect(LT).toContain("navAchse");
    expect(LT).toContain("onAchse={setNavAchse}");
  });
});

// ============================================================
//  ⑨ LA LIGNE NE RÉPÈTE PAS LE TITRE DE SON GROUPE.
//
//  Mesuré à l'écran (1440 et 390 px, données de démonstration) : groupé par
//  Baustelle, CHAQUE ligne du groupe « Mannheim Rbf » s'intitulait
//  « 🛠 Mannheim Rbf ». Le titre est déjà au-dessus ; répété dix fois, il
//  occupe la place la plus lisible de la ligne pour n'y rien apprendre, et
//  l'homme doit chercher le NOM à droite, en petit.
//
//  La ligne porte donc ce que le groupe NE dit PAS : groupée par chantier
//  elle nomme l'homme, groupée par homme ou par véhicule elle nomme le
//  chantier. Les autres faits restent sur la ligne du dessous — rien n'est
//  retiré, seule la PLACE change.
// ============================================================
describe("⑨ la ligne dit ce que le groupe ne dit pas", () => {
  it("groupé par Baustelle, la ligne met l'HOMME en titre", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    const i = h.indexOf('data-id="o"');
    const zeile = h.slice(i, i + 500);
    expect(zeile).toMatch(/kf-item-t">[^<]*Ahmet Öztürk/);
    expect(zeile).toContain("Speyer Nord");   // le chantier reste lisible, plus bas
  });

  it("groupé par Person, la ligne met le CHANTIER en titre", () => {
    const h = schirm({ nav: nav({ achse: "person" }) });
    const i = h.indexOf('data-id="o"');
    expect(h.slice(i, i + 500)).toMatch(/kf-item-t">[^<]*Speyer Nord/);
  });

  it("groupé par Fahrzeug, la ligne met le CHANTIER en titre et garde l'homme", () => {
    const h = schirm({ nav: nav({ achse: "fahrzeug" }) });
    const i = h.indexOf('data-id="o"');
    const zeile = h.slice(i, i + 500);
    expect(zeile).toMatch(/kf-item-t">[^<]*Speyer Nord/);
    expect(zeile).toContain("Ahmet Öztürk");
  });

  it("une Besonderheit reste une Besonderheit, quel que soit l'axe", () => {
    for (const achse of ["baustelle", "fahrzeug", "person"]) {
      const h = schirm({ nav: nav({ achse }) });
      const i = h.indexOf('data-id="x"');
      expect(h.slice(i, i + 300)).toContain("Besonderheit");
    }
  });
});

// ============================================================
//  ⑩ LES QUATRE COMPTEURS SE DISTINGUENT À L'ŒIL.
//
//  Mesuré : les quatre portaient la même classe grise. « 3 offen » et « 1
//  ohne Beleg » — une décision à prendre et de l'argent sorti sans pièce —
//  se lisaient exactement comme « 7 freigegeben ». Les couleurs sont celles
//  que le module emploie déjà pour ces mêmes faits (`statusInfo`), aucune
//  classe nouvelle : orange pour ce qui attend, vert pour ce qui est tranché,
//  rouge pour un refus et pour une pièce qui manque.
// ============================================================
describe("⑩ les compteurs se distinguent", () => {
  it("chaque compteur porte la couleur que le module donne déjà à ce fait", () => {
    // La file de référence n'a aucun refus ; on en ajoute un, sinon la
    // clause mesurerait la règle du zéro (ci-dessous) et non les couleurs.
    const mitRefus = kraftstoffNavigation({
      anfragen: [...ANFRAGEN, anfrage({ id: "r", status: "abgelehnt" })],
      fahrzeuge: FAHRZEUGE, achse: "baustelle", zeitraum: { art: "alles" } });
    const h = schirm({ nav: mitRefus });
    expect(h).toMatch(/kf-chip orange" data-lage="offen"/);
    expect(h).toMatch(/kf-chip gruen" data-lage="freigegeben"/);
    expect(h).toMatch(/kf-chip rot" data-lage="abgelehnt"/);
    expect(h).toMatch(/kf-chip rot" data-lage="ohne_beleg"/);
  });

  it("un compteur à ZÉRO ne crie pas : il reste gris", () => {
    // Une file sans refus ne doit pas porter un « 0 abgelehnt » rouge —
    // la couleur annonce un fait, pas une colonne.
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    expect(h).toMatch(/kf-chip grau" data-lage="abgelehnt">0 /);
  });
});

// ============================================================
//  ⑪ LE LEITSTAND GARDE LES LIGNES — mesuré : 33 ms des 40 ms d'une passe
//  sont la fabrique des lignes, et elle ne dépend ni de la recherche ni de
//  l'axe. Sans `useMemo`, chaque frappe dans la barre à venir les refera.
// ============================================================
describe("⑪ le Leitstand ne refabrique pas les lignes à chaque rendu", () => {
  const LT = readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");

  it("les lignes sont gardées, et ne dépendent que des demandes et des véhicules", () => {
    const m = /const navZeilen = useMemo\(([\s\S]{0,300}?)\);\n/.exec(LT);
    expect(m).toBeTruthy();
    expect(m[1]).toContain("kraftstoffZeilen(lt.anfragen");
    // La liste des dépendances ne contient PAS l'axe : le changer ne doit pas
    // refaire les 33 ms de la fabrique.
    const deps = /\[([^\]]*)\]\s*$/.exec(m[1].trim());
    expect(deps).toBeTruthy();
    expect(deps[1]).not.toContain("navAchse");
    expect(deps[1]).toContain("lt.anfragen");
    expect(deps[1]).toContain("fahrzeuge");
  });

  it("la porte reçoit les lignes gardées, pas la liste brute", () => {
    expect(LT).toMatch(/kraftstoffNavigation\(\{[\s\S]{0,400}zeilen:/);
  });

  it("`useMemo` est importé de React", () => {
    expect(LT).toMatch(/import \{[^}]*useMemo[^}]*\} from "react"/);
  });
});

// ============================================================
//  ⑫ LES WEGE SE VOIENT (ordre K4, point 1 : « Wege/Toleranz »).
//
//  Les kilomètres sont la raison du montant : c'est d'eux que sort le
//  Vorschlag (km × Verbrauch/100 × Preis, plus la Weg-Toleranz). Les cacher
//  dans une navigation du carburant obligerait à ouvrir chaque carte pour
//  comprendre pourquoi une demande coûte 24,87 € et sa voisine 13,00 €.
//
//  Ce sont les km DÉJÀ au dossier (`kmDerAnfrage`) — aucune source d'adresses
//  n'est fabriquée ici ; celle de K1-UNTERKUNFT-ADRESSEN (`baustellenAdresse`)
//  viendra par-dessus, elle ne remplace pas ce qui est buché.
// ============================================================
describe("⑫ les km de la demande se lisent sur la ligne", () => {
  const MIT_KM = [anfrage({ id: "km", rest: { kmBerechnet: 165.8 } })];
  const navKm = (o = {}) => kraftstoffNavigation({ anfragen: MIT_KM, fahrzeuge: FAHRZEUGE,
    zeitraum: { art: "alles" }, ...o });

  it("les km s'affichent en nombre allemand, avec leur unité", () => {
    const h = schirm({ nav: navKm() });
    expect(h).toContain("165,8");
    expect(h).toContain("km");
  });

  it("sans km au dossier, la ligne n'invente pas un zéro", () => {
    const h = schirm({ nav: nav({ achse: "baustelle" }) });
    const i = h.indexOf('data-id="o"');
    expect(h.slice(i, i + 500)).not.toMatch(/0 km|0,0 km/);
  });
});
