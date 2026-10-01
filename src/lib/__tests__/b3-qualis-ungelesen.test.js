// ============================================================
//  B3 · 01.10.2026 — `state:qualis` N'AVAIT PAS DE MARQUE DE « PAS ENCORE LU ».
//
//  LE FAIT (mesuré par l'agent I2, relevé par B3). L'hôte tenait les
//  qualifications dans `useState([])` et les chargeait avec un repli `[]` :
//  entre le premier rendu et la réponse du magasin, TOUS les lecteurs
//  recevaient `[]` et concluaient « la maison n'a aucune qualification ».
//
//  LES TROIS ÉTATS, dits par la forme :  null = pas lu · [] = lu et vide ·
//  [ … ] = lu. Ce banc prouve, famille par famille, qu'un « pas lu » ne
//  devient JAMAIS un « non » :
//
//    famille 1 — ceux qui COMPTENT   (meineAngaben.unvollstaendig, qualisMitDatei)
//    famille 2 — ceux qui CHERCHENT  (qualifikationFuer, kandidatScore, rangliste,
//                                     kandidatenBefund, scoreBeitraege, befund,
//                                     funktionsliste, Audit-Probe, les écrivains)
//    famille 3 — ceux qui LISTENT    (planungsKontext, meineAngaben.scheine)
//
//  DEUX ÉTAGES (exigence du 15.08) :
//   · UNIT  — la règle seule, sa surface exportée, avec le témoin « lu » et le
//             témoin « lu et vide » à côté de chaque « pas lu » : un banc qui ne
//             sépare pas les trois états ne prouve rien.
//   · KETTE — les VRAIS voisins, importés, qui se passent le même `null` : le
//             contexte, le Befund, l'assistant, l'explication du score, la
//             liste des fonctions, l'Audit-Probe. Aucun ne dit « non » seul.
//
//  CE BANC EST UN BANC DE SOURCE ET DE LOGIQUE. Il n'a vu aucun écran : ce que
//  l'écran montre (les trois états dans `ZertPflege`, `MaProfil`, la liste des
//  fonctions) se prouve au navigateur, et ce banc ne le déclare pas prouvé.
//
//  LE MUTANT ROUGE. Le garde de source est dans
//  `b3-qualis-ungelesen-garde.test.js` : il rejoue les trois fautes (`useState
//  ([])`, le repli « liste vide », un écrivain qui ajoute sans lire) sur des
//  copies cassées et exige qu'il tombe.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  QUALIS_STAND, qualisStand, qualisGelesen, qualisVon, qualisMit, qualisOhne,
  qualisMitDatei, qualisOderNull, qualisAusLesung, QUALIS_UNGELESEN_TEXT,
} from "../qualisStand.js";
import {
  qualifikationFuer, scheineFuer, kandidatScore, kandidatenBefund, freieKandidaten,
  SCHEIN_GEWICHT,
} from "../planungsAssistent.js";
import {
  planungsKontext, befund, meineAngaben, scoreBeitraege, expiredCerts,
  HINWEIS, EBENE,
} from "../../modules/einsatzsteuerung/logic.js";
import { qualisMitSaat, qualisOhneSaat } from "../../modules/einsatzsteuerung/saat.js";
import { funktionslisteBauen } from "../funktionsliste.js";
import { qualifikationenFuerProbe } from "../audit/quellen.js";
import { kandidatErklaerung } from "../planungsErklaerung.js";

const ANNA = { id: "ma-anna", name: "Anna Muster", start: "67346 Speyer" };    // porte le Sakra
const BERND = { id: "ma-bernd", name: "Bernd Beispiel", start: "67346 Speyer" }; // aucun Schein
const SD = { mitarbeiter: [ANNA, BERND] };
const HEUTE = new Date(2026, 9, 1);
const DATUM = new Date(2026, 9, 5);

const LISTE = [
  { id: "q1", maId: "ma-anna", name: "Sakra-Schein", ablauf: "2028-01-01", fileId: "f1" },
  { id: "q2", maId: "ma-bernd", name: "Sehtest G25", ablauf: "2028-01-01" },
];

const semaine = () => ({
  tag: "KW41", monday: new Date("2026-10-05T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "", anr: "", status: "" })),
    pers: [], mat: [],
  }],
});
const ctxMit = (qualis) => ({ sd: SD, namen: SD.mitarbeiter.map((m) => m.name), qualis });
const entwurf = { datum: DATUM, tag: 0, baustelle: "Musterstadt",
  posten: [{ ma: ANNA, funktion: "150 SA" }] };

// ============================================================
//  ETAGE UNIT
// ============================================================
describe("UNIT · B3 — les trois états de state:qualis", () => {
  it("la forme dit l'état : null/undefined = pas lu, [] = lu et vide, liste = lu", () => {
    expect(qualisStand(null)).toBe(QUALIS_STAND.UNGELESEN);
    expect(qualisStand(undefined)).toBe(QUALIS_STAND.UNGELESEN);
    expect(qualisStand([])).toBe(QUALIS_STAND.LEER);
    expect(qualisStand(LISTE)).toBe(QUALIS_STAND.GELESEN);
    // une valeur qui n'est pas une liste n'est PAS un registre vide
    expect(qualisStand({})).toBe(QUALIS_STAND.UNGELESEN);
    expect(qualisStand("")).toBe(QUALIS_STAND.UNGELESEN);
    expect(qualisGelesen(null)).toBe(false);
    expect(qualisGelesen([])).toBe(true);
  });

  it("les trois états sont trois états : aucun ne se confond avec un autre", () => {
    const etats = [null, [], LISTE].map(qualisStand);
    expect(new Set(etats).size).toBe(3);
    expect(qualisOderNull(null)).toBeNull();
    // `[]` reste `[]` : « lu et vide » ne redevient pas « pas lu » (l'erreur
    // inverse de l'hôte, qui passait `qualis.length ? qualis : null`).
    expect(qualisOderNull([])).toEqual([]);
    expect(qualisOderNull(LISTE)).toBe(LISTE);
  });
});

describe("UNIT · B3 — la LECTURE : une clé absente n'est pas une lecture tombée", () => {
  it("une liste lue reste la liste, vide ou non, fraîche ou non", () => {
    expect(qualisAusLesung(LISTE, true)).toBe(LISTE);
    expect(qualisAusLesung(LISTE, false)).toBe(LISTE);
    expect(qualisAusLesung([], true)).toEqual([]);
    expect(qualisAusLesung([], false)).toEqual([]);
  });

  it("clé ABSENTE, le serveur a répondu (frais) : lu et vide", () => {
    expect(qualisAusLesung(null, true)).toEqual([]);
    expect(qualisAusLesung(undefined, true)).toEqual([]);
  });

  it("lecture TOMBÉE (pas frais) : pas lu — jamais `[]`", () => {
    expect(qualisAusLesung(null, false)).toBeNull();
    expect(qualisAusLesung(undefined, false)).toBeNull();
    // et une valeur qui n'est pas une liste n'est pas un registre
    expect(qualisAusLesung({}, false)).toBeNull();
    expect(qualisAusLesung("x", true)).toEqual([]);
  });

  it("les trois cas rendent trois états distincts", () => {
    const etats = [qualisAusLesung(LISTE, true), qualisAusLesung(null, true), qualisAusLesung(null, false)].map(qualisStand);
    expect(new Set(etats).size).toBe(3);
  });
});

describe("UNIT · B3 — famille 1 : ceux qui COMPTENT", () => {
  it("le compte de pièces porteuses d'un fichier est null quand le registre n'est pas lu", () => {
    expect(qualisMitDatei(null), "pas lu : pas de chiffre, surtout pas 0").toBeNull();
    expect(qualisMitDatei([]), "lu et vide : zéro, et c'est vrai").toEqual([]);
    expect(qualisMitDatei(LISTE).map((q) => q.id), "lu : le compte").toEqual(["q1"]);
  });

  it("« unvollständig » ne compte pas une requête qui n'est pas revenue", () => {
    const ungelesen = meineAngaben(planungsKontext({ stammdaten: SD, qualis: null }), ANNA, { heute: HEUTE });
    const leer = meineAngaben(planungsKontext({ stammdaten: SD, qualis: [] }), ANNA, { heute: HEUTE });
    // La fiche de l'homme n'est pas incomplète parce que le magasin n'a pas
    // répondu : le compteur reste à sa vraie valeur.
    expect(ungelesen.unvollstaendig).toBe(leer.unvollstaendig);
  });
});

describe("UNIT · B3 — famille 2 : ceux qui CHERCHENT une pièce précise", () => {
  const dd = new Date("2026-10-05");

  it("qualifikationFuer : pas lu ≠ fehlt ≠ ja — trois réponses pour trois états", () => {
    expect(qualifikationFuer(null, ANNA.name, "150 SA", dd, ANNA.id),
      "pas lu : JAMAIS « fehlt », qui pèse -400 et accuse").toBe("ungelesen");
    expect(qualifikationFuer([], ANNA.name, "150 SA", dd, ANNA.id),
      "lu et vide : le titre manque vraiment").toBe("fehlt");
    expect(qualifikationFuer(LISTE, ANNA.name, "150 SA", dd, ANNA.id)).toBe("ja");
    expect(qualifikationFuer(LISTE, BERND.name, "150 SA", dd, BERND.id)).toBe("fehlt");
  });

  it("une fonction sans exigence reste `unbekannt` — l'état du registre n'y change rien", () => {
    expect(qualifikationFuer(null, ANNA.name, "Fonction inconnue", dd)).toBe("unbekannt");
    expect(qualifikationFuer([], ANNA.name, "Fonction inconnue", dd)).toBe("unbekannt");
  });

  it("scheineFuer porte sa marque `gelesen` : ni `meine` ni `passt` ne veulent rien dire sans elle", () => {
    expect(scheineFuer(null, ANNA.name, "150 SA", ANNA.id).gelesen).toBe(false);
    expect(scheineFuer([], ANNA.name, "150 SA", ANNA.id).gelesen).toBe(true);
    expect(scheineFuer(LISTE, ANNA.name, "150 SA", ANNA.id).gelesen).toBe(true);
    expect(scheineFuer(null, ANNA.name, "Fonction inconnue")).toBeNull();
  });

  it("le score : un registre non lu pèse 0, jamais -400", () => {
    const opt = { datum: DATUM, tag: 0, funktion: "150 SA" };
    const ungelesen = kandidatScore(BERND.name, ctxMit(null), opt);
    const unbekanntFkt = kandidatScore(BERND.name, ctxMit(null), { ...opt, funktion: "Fonction inconnue" });
    const fehlt = kandidatScore(BERND.name, ctxMit([]), opt);
    expect(ungelesen, "pas lu = autant que « fonction sans exigence »").toBe(unbekanntFkt);
    expect(fehlt - ungelesen, "lu et vide = fehlt = -400").toBe(SCHEIN_GEWICHT.fehlt);
  });

  it("la table des poids n'a pas bougé : `ungelesen` n'y a pas de ligne et vaut 0", () => {
    expect(SCHEIN_GEWICHT).toEqual({ ja: 60, unbekannt: 0, fehlt: -400, abgelaufen: -500 });
    expect(SCHEIN_GEWICHT.ungelesen || 0).toBe(0);
  });

  it("l'assistant : pas lu ne fait reculer personne et ne dit pas « kein Schein hinterlegt »", () => {
    const u = kandidatenBefund(semaine(), 0, ctxMit(null), { funktion: "150 SA" });
    const l = kandidatenBefund(semaine(), 0, ctxMit([]), { funktion: "150 SA" });
    const g = kandidatenBefund(semaine(), 0, ctxMit(LISTE), { funktion: "150 SA" });
    expect(u.kandidaten, "tout le monde reste proposé").toHaveLength(2);
    expect(u.nachgereiht.anzahl, "personne n'est reculé faute de titre").toBe(0);
    expect(u.keinScheinHinterlegt, "« aucun Schein » serait un fait inventé").toBe(false);
    expect(u.scheineUngelesen, "et l'écran peut dire pourquoi").toBe(true);
    // lu et vide : le fait est vrai, et il se dit
    expect(l.keinScheinHinterlegt).toBe(true);
    expect(l.scheineUngelesen).toBe(false);
    // lu : le titulaire est devant, l'autre est nommé derrière
    expect(g.kandidaten[0]).toBe(ANNA.name);
    expect(g.nachgereiht.namen).toEqual([BERND.name]);
    expect(g.scheineUngelesen).toBe(false);
  });

  it("l'assistant sans fonction demandée n'a rien à dire du registre", () => {
    expect(kandidatenBefund(semaine(), 0, ctxMit(null), {}).scheineUngelesen).toBe(false);
  });

  it("freieKandidaten : un ctx SANS la clé `qualis` est « pas lu », pas « aucun titre »", () => {
    const ohneKey = { sd: SD, namen: SD.mitarbeiter.map((m) => m.name) };
    const frei = freieKandidaten(semaine(), 0, ohneKey, { funktion: "150 SA" });
    expect(frei).toHaveLength(2);
    expect(kandidatScore(BERND.name, ohneKey, { datum: DATUM, tag: 0, funktion: "150 SA" }))
      .toBe(kandidatScore(BERND.name, ctxMit(null), { datum: DATUM, tag: 0, funktion: "150 SA" }));
  });

  it("scoreBeitraege : la ligne « schein » dit `ungelesen` et vaut 0 point", () => {
    const opt = { datum: DATUM, tag: 0, funktion: "150 SA" };
    const zeile = (q) => scoreBeitraege(BERND.name, ctxMit(q), opt).beitraege.find((x) => x.code === "schein");
    expect(zeile(null).wert).toBe("ungelesen");
    expect(zeile(null).punkte).toBe(0);
    expect(zeile([]).wert).toBe("fehlt");
    expect(zeile([]).punkte).toBe(-400);
  });

  it("expiredCerts : pas lu rend une liste vide pour les lecteurs de forme, jamais un faux périmé", () => {
    expect(expiredCerts(null, ANNA.name, DATUM, ANNA.id)).toEqual([]);
    expect(expiredCerts({}, ANNA.name, DATUM, ANNA.id), "un objet n'est pas un registre").toEqual([]);
  });

  it("le Befund dit « Nachweise noch nicht gelesen » UNE fois par Schicht — et seulement alors", () => {
    const zeilen = (q) => befund(planungsKontext({ stammdaten: SD, qualis: q }), entwurf).d
      .filter((x) => x.code === HINWEIS.QUALIS_UNGELESEN);
    expect(zeilen(null)).toHaveLength(1);
    expect(zeilen(null)[0].ebene, "couche D : elle ne bloque jamais").toBe(EBENE.D);
    expect(zeilen([]), "lu et vide : rien à dire").toHaveLength(0);
    expect(zeilen(LISTE), "lu : rien à dire").toHaveLength(0);
    // deux postes, une seule ligne : le registre est un seul magasin
    const deux = befund(planungsKontext({ stammdaten: SD, qualis: null }),
      { ...entwurf, posten: [{ ma: ANNA, funktion: "150 SA" }, { ma: BERND, funktion: "150 SA" }] }).d
      .filter((x) => x.code === HINWEIS.QUALIS_UNGELESEN);
    expect(deux).toHaveLength(1);
    // et elle ne BLOQUE rien
    expect(befund(planungsKontext({ stammdaten: SD, qualis: null }), entwurf).erlaubt).toBe(true);
  });

  it("le Befund sans personne au poste se tait", () => {
    const leerEntwurf = { datum: DATUM, tag: 0, baustelle: "Musterstadt", posten: [] };
    expect(befund(planungsKontext({ stammdaten: SD, qualis: null }), leerEntwurf).d).toEqual([]);
  });

  it("la ligne du Befund a sa réparation écrite : on attend, on ne conclut pas", () => {
    const z = befund(planungsKontext({ stammdaten: SD, qualis: null }), entwurf).d
      .find((x) => x.code === HINWEIS.QUALIS_UNGELESEN);
    expect(z.fix).toMatch(/abwarten/);
    expect(z.text).toBe("Nachweise noch nicht gelesen");
  });

  it("les écrivains qui AJOUTENT refusent un registre non lu : null, jamais « les seuls ajoutés »", () => {
    const neu = { id: "q9", maId: ANNA.id, name: "Sehtest G25", ablauf: "2028-01-01" };
    expect(qualisMit(null, neu), "réécrire le magasin avec UN élément l'effacerait").toBeNull();
    expect(qualisMit([], neu)).toEqual([neu]);
    expect(qualisMit(LISTE, neu)).toHaveLength(3);
    expect(qualisOhne(null, "q1")).toBeNull();
    expect(qualisOhne(LISTE, "q1").map((q) => q.id)).toEqual(["q2"]);
    expect(qualisMitSaat(null, new Date(2026, 9, 1))).toBeNull();
    expect(qualisOhneSaat(null)).toBeNull();
    expect(qualisMitSaat([], new Date(2026, 9, 1)).length, "lu et vide : la Saat s'ajoute").toBeGreaterThan(0);
  });

  it("la liste d'une personne : null quand pas lu, [] quand lu et vide", () => {
    expect(qualisVon(null, ANNA.id)).toBeNull();
    expect(qualisVon([], ANNA.id)).toEqual([]);
    expect(qualisVon(LISTE, ANNA.id).map((q) => q.id)).toEqual(["q1"]);
    expect(QUALIS_UNGELESEN_TEXT).toMatch(/noch/);
  });
});

describe("UNIT · B3 — famille 3 : ceux qui LISTENT", () => {
  it("planungsKontext garde les trois états tels quels (frozen)", () => {
    expect(planungsKontext({ stammdaten: SD, qualis: null }).qualis).toBeNull();
    expect(planungsKontext({ stammdaten: SD }).qualis, "clé absente = pas lu").toBeNull();
    expect(planungsKontext({ stammdaten: SD, qualis: [] }).qualis).toEqual([]);
    expect(planungsKontext({ stammdaten: SD, qualis: LISTE }).qualis).toBe(LISTE);
  });

  it("meineAngaben : les pièces de l'homme, ou la ligne qui dit qu'elles ne sont pas lues", () => {
    const a = (q) => meineAngaben(planungsKontext({ stammdaten: SD, qualis: q }), ANNA, { heute: HEUTE });
    expect(a(null).scheineGelesen).toBe(false);
    expect(a(null).scheine).toEqual([]);
    expect(a(null).luecken.map((l) => l.code)).toContain(HINWEIS.QUALIS_UNGELESEN);
    expect(a([]).scheineGelesen).toBe(true);
    expect(a([]).luecken.map((l) => l.code)).not.toContain(HINWEIS.QUALIS_UNGELESEN);
    expect(a(LISTE).scheine).toHaveLength(1);
    expect(a(LISTE).scheineGelesen).toBe(true);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais voisins se passent le même `null`
// ============================================================
describe("KETTE · B3 — du contexte jusqu'à la probe, aucun voisin ne dit « non » seul", () => {
  it("contexte → Befund → assistant : le même `null` arrive à chacun et chacun dit « pas lu »", () => {
    const kontext = planungsKontext({ stammdaten: SD, qualis: null });
    // 1. le Befund de la Schicht nomme le manque de lecture
    const b = befund(kontext, entwurf);
    expect(b.d.some((x) => x.code === HINWEIS.QUALIS_UNGELESEN)).toBe(true);
    expect(b.b.some((x) => x.code === HINWEIS.ZERTIFIKAT), "et n'invente aucun périmé").toBe(false);
    // 2. l'assistant, alimenté par le MÊME contexte, ne classe pas sur un faux « fehlt »
    const u = kandidatenBefund(semaine(), 0, { ...ctxMit(kontext.qualis) }, { funktion: "150 SA" });
    expect(u.scheineUngelesen).toBe(true);
    expect(u.nachgereiht.anzahl).toBe(0);
    // 3. la décomposition du score, lue par l'écran « pourquoi ce rang », le dit en mots
    const zeile = scoreBeitraege(BERND.name, ctxMit(kontext.qualis), { datum: DATUM, tag: 0, funktion: "150 SA" })
      .beitraege.find((x) => x.code === "schein");
    expect(zeile.wert).toBe("ungelesen");
  });

  it("l'explication du score nomme le registre non lu, et le marque INCONNU (pas « ne compte pas »)", () => {
    const schein = (q) => kandidatErklaerung({ name: BERND.name, datum: DATUM, tag: 0, funktion: "150 SA" },
      ctxMit(q)).find((x) => x.code === "schein");
    const u = schein(null);
    expect(u.wertText).toBe("Nachweise noch nicht gelesen");
    expect(u.unbekannt, "un inconnu, dit comme tel").toBe(true);
    expect(u.punkte).toBe(0);
    const l = schein([]);
    expect(l.wertText).toBe("kein Schein hinterlegt");
    expect(l.unbekannt).toBe(false);
    expect(l.punkte).toBe(-400);
  });

  it("la liste des fonctions : `quellenGelesen.schein` suit l'état du registre, dans les trois cas", () => {
    const bau = (q) => funktionslisteBauen({ sd: SD, wochen: [semaine()], qualis: q, heute: HEUTE, maFunktionen: {} });
    expect(bau(null).quellenGelesen.schein).toBe(false);
    expect(bau([]).quellenGelesen.schein).toBe(true);
    expect(bau(LISTE).quellenGelesen.schein).toBe(true);
  });

  it("l'Audit-Probe : pas lu ne devient jamais un manque CONNU (gueltigAmTag: false)", () => {
    const zeitraum = { von: "2026-10-05", bis: "2026-10-09" };
    const team = [{ name: ANNA.name, funktion: "150 SA" }];
    const probe = (q) => qualifikationenFuerProbe({ team, qualis: q, zeitraum, jetzt: HEUTE });
    const ungelesen = probe(null);
    expect(ungelesen.some((z) => z.gueltigAmTag === false),
      "pas lu : au plus un inconnu (null), jamais un manque connu").toBe(false);
    const leer = probe([]);
    expect(leer.some((z) => z.gueltigAmTag === false),
      "lu et vide : le manque est connu — et la différence est exactement ce que B3 sépare").toBe(true);
  });

  it("le même registre lu par les deux chemins rend la même réponse (une seule vérité)", () => {
    // `qualifikationFuer` et la probe jugent le MÊME titre : s'ils divergeaient,
    // l'écran de planification et l'AKTE se contrediraient le même jour.
    expect(qualifikationFuer(LISTE, ANNA.name, "150 SA", new Date("2026-10-05"), ANNA.id)).toBe("ja");
    const probe = qualifikationenFuerProbe({ team: [{ name: ANNA.name, funktion: "150 SA" }],
      qualis: LISTE.map((q) => ({ ...q, maId: ANNA.name })), zeitraum: { von: "2026-10-05", bis: "2026-10-09" }, jetzt: HEUTE });
    expect(probe.every((z) => z.gueltigAmTag !== false)).toBe(true);
  });
});
