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
//  LA BARRE DE RECHERCHE ET LES CHIPS VIENNENT DE `ModulNavigation`
//  (K1-NAVI, mergée depuis son RENDU `c1385b0cd`). Ce banc ne remesure pas
//  le moteur commun — il a ses propres bancs — mais il mesure que le
//  carburant lui DONNE ce qu'il faut : ses chips, ses axes, son compteur,
//  son mot de vide. Un écran qui oublierait `filter={…}` serait vert partout
//  ailleurs et n'aurait aucun filtre.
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
import { treffer, gruppieren, aktiveFilterZahl } from "../../gemeinsam/modulNavigation.js";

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

/** L'état de la navigation commune, monté à la main (le hook n'ajoute que
 *  React par-dessus). `schmal` force la forme téléphone, comme le prévoit
 *  `useModulNavigation` pour les bancs. */
const navZustand = ({ suche = "", filter = {}, kw = null, gruppe = "baustelle", schmal = false } = {}) => ({
  modulId: "kraftstoff", suche, filter, kw, gruppe, schmal, sheetOffen: false,
  aktiveFilter: aktiveFilterZahl(filter),
  setSuche: () => {}, setFilter: () => {}, filterLeeren: () => {}, setGruppe: () => {},
  setKw: () => {}, kwSchritt: () => {}, kwHeute: () => {}, setSheetOffen: () => {}, zuruecksetzen: () => {},
  treffer: (liste, felder, opt) => treffer(liste, { suche, filter, kw }, { ...opt, felder }),
  gruppieren: (liste, schluessel, opt) => gruppieren(liste, schluessel, opt),
});

const schirm = ({ nav: n = navZustand(), daten, buch = null }) =>
  renderToStaticMarkup(createElement(KraftstoffNavigationsListe, { nav: n, daten, buch }));

/** Les données rangées du carburant, pour un état de navigation donné. */
const nav = (o = {}) => {
  const n = navZustand(o);
  return { nav: n, daten: kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE, nav: n }) };
};

// ============================================================
describe("① chaque groupe porte son titre et son compteur", () => {
  it("par Baustelle : les titres des chantiers s'affichent", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    expect(h).toContain("Speyer Nord");
    expect(h).toContain("Worms Süd");
  });

  it("par Fahrzeug : le Kennzeichen fait le titre", () => {
    const h = schirm(nav({ gruppe: "fahrzeug" }));
    expect(h).toContain("SP-JO 123");
    expect(h).toContain("LU-XY 9");
  });

  it("par Person : le nom fait le titre", () => {
    const h = schirm(nav({ gruppe: "person" }));
    expect(h).toContain("Ahmet Öztürk");
    expect(h).toContain("Bela Nagy");
  });

  it("le compteur du groupe est AFFICHÉ, pas seulement calculé", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    // Speyer Nord porte 2 lignes (o, nb) ; la Besonderheit est ailleurs.
    expect(h).toMatch(/Speyer Nord<\/span><span class="n">2 Anfragen/);
    // Et les quatre compteurs du carburant, que la tête commune ne sait pas faire.
    expect(h).toMatch(/Speyer Nord[\s\S]{0,600}data-lage="ohne_beleg">1 /);
  });

  it("le groupe sans valeur est NOMMÉ : la Besonderheit ne disparaît pas", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    expect(h).toContain("Ohne Baustelle");
  });

  it("les quatre compteurs de la maison sont en tête", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    for (const w of ["offen", "freigegeben", "abgelehnt", "ohne Beleg"]) expect(h).toContain(w);
  });
});

// ============================================================
describe("② une ligne se lit dans n'importe quelle groupe", () => {
  it("groupée par Fahrzeug, la ligne montre encore l'HOMME et le CHANTIER", () => {
    const h = schirm(nav({ gruppe: "fahrzeug" }));
    expect(h).toContain("Ahmet Öztürk");
    expect(h).toContain("Speyer Nord");
  });

  it("groupée par Person, la ligne montre encore le KENNZEICHEN", () => {
    const h = schirm(nav({ gruppe: "person" }));
    expect(h).toContain("SP-JO 123");
  });

  it("le Betrag est en euros allemands, et le montant LIBÉRÉ est nommé comme tel", () => {
    const h = schirm(nav({ gruppe: "person" }));
    expect(h).toContain("41,90");
    expect(h).toContain("12,50");
  });

  it("la Tankstelle se lit quand la pièce est là", () => {
    expect(schirm(nav({ gruppe: "person" }))).toContain("Shell Worms");
  });

  it("le statut porte sa clé en clair — une couleur ne distingue pas deux statuts", () => {
    const h = schirm(nav({ gruppe: "person" }));
    expect(h).toContain('data-status="eingereicht"');
    expect(h).toContain('data-status="ausgezahlt"');
  });
});

// ============================================================
describe("③ « ohne Beleg » se voit sur la ligne", () => {
  it("la ligne payée sans pièce porte sa marque EN PLUS de son statut", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    const i = h.indexOf('data-id="nb"');
    expect(i).toBeGreaterThan(-1);
    const zeile = h.slice(i, i + 800);
    expect(zeile).toContain("Tankbeleg fehlt");
    expect(zeile).toContain('data-status="ausgezahlt"');
  });

  it("une ligne dont la pièce est là ne porte pas la marque", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    const i = h.indexOf('data-id="f"');
    expect(h.slice(i, i + 800)).not.toContain("Tankbeleg fehlt");
  });
});

// ============================================================
describe("④ le vide se dit, et il dit LEQUEL", () => {
  it("rien du tout : l'écran le dit", () => {
    const n = navZustand();
    const h = schirm({ nav: n, daten: kraftstoffNavigation({ anfragen: [], fahrzeuge: FAHRZEUGE, nav: n }) });
    // La tête commune porte le mot du vide (classe `empty`), et le carburant
    // lui donne LEQUEL : rien du tout n'est pas « rien qui corresponde ».
    expect(h).toContain("empty");
    expect(h).toContain("Keine Kraftstoff-Anfragen.");
    expect(h).not.toContain("Keine Anfrage in dieser Auswahl.");
  });

  it("rien QUI CORRESPONDE : l'écran dit que c'est le filtre, pas le vide", () => {
    const h = schirm(nav({ suche: "zeppelin" }));
    expect(h).toContain("empty");
    expect(h).toContain("Keine Anfrage in dieser Auswahl.");
    expect(h).not.toContain("Keine Kraftstoff-Anfragen.");
    // La tête commune ajoute d'elle-même la raison et la porte de sortie.
    expect(h).toContain("Suche oder Filter schließen alles aus.");
  });
});

// ============================================================
describe("⑤ non lu ne s'affiche pas en zéro", () => {
  it("la liste pas encore revenue du dépôt : l'écran attend, il n'annonce pas 0", () => {
    const n = navZustand();
    const h = schirm({ nav: n, daten: kraftstoffNavigation({ anfragen: null, fahrzeuge: FAHRZEUGE, nav: n }) });
    expect(h).not.toContain("grp-badge");
    expect(h).not.toContain("Keine Kraftstoff-Anfragen");
    expect(h).toContain("wird geladen");
  });
});

// ============================================================
//  ⑥ LA TÊTE COMMUNE EST LÀ, ET LE CARBURANT LUI DONNE SA PART.
//
//  Ce banc ne remesure pas `ModulNavigation` — elle a ses propres bancs. Il
//  mesure que cet écran la MONTE et lui passe ce qu'elle ne peut pas
//  deviner : la promesse de la recherche, les chips du carburant, les trois
//  axes, le compteur, le mot du vide. Un écran qui oublierait `filter={…}`
//  resterait vert partout ailleurs et n'aurait aucun filtre.
// ============================================================
describe("⑥ la tête commune et ce que le carburant lui donne", () => {
  it("la barre de recherche est là, et elle PROMET les cinq champs de l'ordre", () => {
    const h = schirm(nav());
    expect(h).toContain('data-modnav="kopf"');
    expect(h).toContain('data-modul="kraftstoff"');
    for (const w of ["Kennzeichen", "Person", "Baustelle", "Tankstelle", "Betrag"])
      expect(h).toContain(w);
  });

  it("les chips de filtre du carburant sont passées : Status, Baustelle, Fahrzeug", () => {
    const h = schirm(nav());
    for (const id of ["status", "baustelle", "fahrzeug"]) expect(h).toContain(`data-filter="${id}"`);
    // et les Lagen y sont, avec leur nombre
    expect(h).toContain("ohne Beleg");
    expect(h).toContain("chip-pick");
  });

  it("les trois axes sont bedienbar, sous leur mot allemand", () => {
    const h = schirm(nav());
    expect(h).toContain('data-filter="gruppe"');
    expect(h).toContain("Gruppieren nach");
    for (const w of ["Baustelle", "Fahrzeug", "Person"]) expect(h).toContain(w);
  });

  it("le sélecteur ◀ KW nn ▶ est là, avec « Heute »", () => {
    const h = schirm(nav({ kw: "2026-W44" }));
    expect(h).toContain('data-modnav="kw"');
    expect(h).toContain("KW 44");
    expect(h).toContain("Heute");
  });

  it("le compteur dit « n von m », en allemand et dans l'unité du module", () => {
    const h = schirm(nav({ suche: "ahmet" }));
    expect(h).toMatch(/\d+ von \d+ Anfragen?/);
  });

  it("aucune liste NATIVE n'entre dans l'app (clause 459)", () => {
    expect(schirm(nav())).not.toContain("<select");
  });

  it("l'écran ne fabrique PAS une seconde barre : une seule tête dans le rendu", () => {
    const h = schirm(nav());
    expect(h.split('data-modnav="kopf"').length - 1).toBe(1);
    expect(h.split("<input").length - 1).toBe(1);
  });
});

// ============================================================
describe("⑦ chaque axe regroupe vraiment autrement", () => {
  it("le choix de l'axe n'est pas décoratif", () => {
    const parBaustelle = schirm(nav({ gruppe: "baustelle" }));
    const parFahrzeug = schirm(nav({ gruppe: "fahrzeug" }));
    expect(parBaustelle).toContain('data-gruppe="speyer-nord"');
    expect(parFahrzeug).toContain('data-gruppe="f1"');
    expect(parFahrzeug).not.toContain('data-gruppe="speyer-nord"');
  });

  it("les groupes sont ceux de la navigation commune (card ze-gruppe), pas un second dessin", () => {
    const h = schirm(nav());
    expect(h).toContain('data-modnav="gruppe"');
    expect(h).toContain("card ze-gruppe");
  });

  it("chaque groupe porte SON nombre, dans l'unité du module", () => {
    expect(schirm(nav())).toMatch(/Speyer Nord<\/span><span class="n">\d+ Anfragen?/);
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

  it("le carnet d'adresses descend jusqu'à la navigation, et App.jsx ne gagne pas une ligne", () => {
    expect(LT).toContain("baustellenAdr");
    expect(LT).toContain("buch={baustellenAdr}");
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain("baustellenAdr={(props.data.stammdaten||{}).baustellenAdr||null}");
    // Le garde des lignes : 22520, pas une de plus (le prop est collé à la
    // ligne de `preisEurL`, qui lit déjà les mêmes Stammdaten).
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });

  it("l'état de la navigation est tenu par le HOOK COMMUN — un seul endroit s'en souvient", () => {
    expect(LT).toContain('useModulNavigation("kraftstoff"');
    // Le regroupement par défaut est le chantier : c'est le mot de l'ordre.
    expect(LT).toMatch(/standard:\s*\{\s*gruppe:\s*"baustelle",\s*kw:\s*"heute"\s*\}/);
    expect(LT).toContain("nav={modulNav}");
    // Et plus aucun état de navigation en double dans l'écran.
    expect(LT).not.toContain("navAchse");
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
    const h = schirm(nav({ gruppe: "baustelle" }));
    const i = h.indexOf('data-id="o"');
    const zeile = h.slice(i, i + 500);
    expect(zeile).toMatch(/kf-item-t">[^<]*Ahmet Öztürk/);
    expect(zeile).toContain("Speyer Nord");   // le chantier reste lisible, plus bas
  });

  it("groupé par Person, la ligne met le CHANTIER en titre", () => {
    const h = schirm(nav({ gruppe: "person" }));
    const i = h.indexOf('data-id="o"');
    expect(h.slice(i, i + 500)).toMatch(/kf-item-t">[^<]*Speyer Nord/);
  });

  it("groupé par Fahrzeug, la ligne met le CHANTIER en titre et garde l'homme", () => {
    const h = schirm(nav({ gruppe: "fahrzeug" }));
    const i = h.indexOf('data-id="o"');
    const zeile = h.slice(i, i + 500);
    expect(zeile).toMatch(/kf-item-t">[^<]*Speyer Nord/);
    expect(zeile).toContain("Ahmet Öztürk");
  });

  it("une Besonderheit reste une Besonderheit, quel que soit l'axe", () => {
    for (const achse of ["baustelle", "fahrzeug", "person"]) {
      const h = schirm(nav({ gruppe: achse }));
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
      fahrzeuge: FAHRZEUGE, nav: navZustand() });
    const h = schirm({ nav: navZustand(), daten: mitRefus });
    expect(h).toMatch(/kf-chip orange" data-lage="offen"/);
    expect(h).toMatch(/kf-chip gruen" data-lage="freigegeben"/);
    expect(h).toMatch(/kf-chip rot" data-lage="abgelehnt"/);
    expect(h).toMatch(/kf-chip rot" data-lage="ohne_beleg"/);
  });

  it("un compteur à ZÉRO ne crie pas : il reste gris", () => {
    // Une file sans refus ne doit pas porter un « 0 abgelehnt » rouge —
    // la couleur annonce un fait, pas une colonne.
    const h = schirm(nav({ gruppe: "baustelle" }));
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
  const navKm = (o = {}) => {
    const n = navZustand(o);
    return { nav: n, daten: kraftstoffNavigation({ anfragen: MIT_KM, fahrzeuge: FAHRZEUGE, nav: n }) };
  };

  it("les km s'affichent en nombre allemand, avec leur unité", () => {
    const h = schirm(navKm());
    expect(h).toContain("165,8");
    expect(h).toContain("km");
  });

  it("sans km au dossier, la ligne n'invente pas un zéro", () => {
    const h = schirm(nav({ gruppe: "baustelle" }));
    const i = h.indexOf('data-id="o"');
    expect(h.slice(i, i + 500)).not.toMatch(/0 km|0,0 km/);
  });
});

// ============================================================
//  ⑬ UNE BESONDERHEIT DIT AUSSI QUI A ROULÉ.
//
//  Mesuré à l'écran (1440 px, données de démonstration) : le groupe « Ohne
//  Baustelle (Besondere Fahrten) » portait SIX lignes, toutes intitulées
//  « ⭐ Besonderheit », et aucune ne nommait l'homme. Le titre d'une ligne
//  groupée par chantier doit être la personne (c'est la règle ⑨) ; pour une
//  Besonderheit, le titre dit « Besonderheit » — et le nom disparaissait
//  alors des DEUX places, parce que la ligne du dessous ne met la personne
//  que lorsque le titre ne l'a pas prise.
//
//  Six remboursements de suite sans un nom, dans l'écran qui sert à décider
//  de l'argent : c'est exactement ce que la navigation doit empêcher.
// ============================================================
describe("⑬ une Besonderheit nomme son homme", () => {
  const BESONDERE = [anfrage({ id: "b1", name: "Ida Winkler", maId: "m9",
    schichtId: null, schichtInfo: null, rest: { besonderheit: true, besonderheitGrund: "Material holen" } })];
  const navB = (o = {}) => {
    const n = navZustand(o);
    return { nav: n, daten: kraftstoffNavigation({ anfragen: BESONDERE, fahrzeuge: FAHRZEUGE, nav: n }) };
  };

  it("groupée par Baustelle, elle reste « Besonderheit » ET nomme la personne", () => {
    const h = schirm(navB({ gruppe: "baustelle" }));
    expect(h).toContain("Besonderheit");
    expect(h).toContain("Ida Winkler");
  });

  it("sur les trois axes, le nom ne disparaît jamais", () => {
    for (const gruppe of ["baustelle", "fahrzeug", "person"]) {
      const h = schirm(navB({ gruppe }));
      expect(h).toContain("Ida Winkler");
    }
  });

  it("le MOTIF de la course se lit : sans chantier, c'est lui qui l'explique", () => {
    const h = schirm(navB({ gruppe: "baustelle" }));
    expect(h).toContain("Material holen");
  });

  it("le nom n'est pas écrit DEUX fois sur la même ligne", () => {
    const h = schirm(navB({ gruppe: "person" }));
    const i = h.indexOf('data-id="b1"');
    const zeile = h.slice(i, i + 600);
    expect(zeile.split("Ida Winkler").length - 1).toBe(1);
  });
});

// ============================================================
//  ⑭ L'ADRESSE DU CHANTIER, LUE À LA SOURCE CENTRALE.
//
//  Ordre K4, point 5 : « Für Entfernungen liest du die Baustellen-Adressen
//  über die zentrale Lesefunktion `baustellenAdresse(id)` von
//  K1-UNTERKUNFT-ADRESSEN. Baue keine eigene Adressquelle. »
//
//  Groupé par chantier, le carburant est la page où l'on juge un trajet :
//  « 165,8 km pour Kaiserslautern, est-ce que cela se tient ? » ne se juge
//  pas sans savoir d'OÙ à OÙ. L'adresse se lit donc dans le carnet central
//  (`stammdaten.baustellenAdr`, porte `baustellenAdresse`) — aucune seconde
//  source ici, et aucune distance recalculée : les km restent ceux du
//  dossier (`kmDerAnfrage`).
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI : calculer une distance À PARTIR de
//  deux adresses demanderait un géocodeur et un routeur. Les inventer ici
//  serait précisément la « eigene Adressquelle » que l'ordre interdit.
// ============================================================
describe("⑭ l'adresse du chantier vient du carnet central", () => {
  const BUCH = { "Speyer Nord": "Bahnhofstr. 5, 67346 Speyer" };
  const navA = (o = {}, buch = BUCH) => {
    const n = navZustand(o);
    return { nav: n, buch,
      daten: kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE, nav: n }) };
  };

  it("groupé par Baustelle, l'adresse enregistrée se lit dans le titre du groupe", () => {
    const h = schirm(navA({ gruppe: "baustelle" }));
    expect(h).toContain("Bahnhofstr. 5, 67346 Speyer");
  });

  it("aucune adresse au carnet : rien n'est inventé, et surtout pas le nom du chantier", () => {
    const h = schirm(navA({ gruppe: "baustelle" }, {}));
    expect(h).not.toContain("Bahnhofstr.");
    expect(h).toContain("Speyer Nord");     // le groupe reste, évidemment
  });

  it("sans carnet du tout, l'écran se rend quand même", () => {
    const n = navZustand({ gruppe: "baustelle" });
    const h = renderToStaticMarkup(createElement(KraftstoffNavigationsListe,
      { nav: n, daten: kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE, nav: n }) }));
    expect(h).toContain("Speyer Nord");
  });

  it("groupé par Fahrzeug ou par Person, aucune adresse ne s'affiche — le groupe n'est pas un chantier", () => {
    for (const gruppe of ["fahrzeug", "person"])
      expect(schirm(navA({ gruppe }))).not.toContain("Bahnhofstr.");
  });

  it("le nom se reconnaît malgré la casse et les blancs (norme de la maison)", () => {
    const h = schirm(navA({ gruppe: "baustelle" }, { "  speyer   nord " : "Hauptstr. 1, 67346 Speyer" }));
    expect(h).toContain("Hauptstr. 1, 67346 Speyer");
  });
});
