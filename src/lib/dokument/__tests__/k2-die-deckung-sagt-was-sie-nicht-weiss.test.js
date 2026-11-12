// ============================================================
//  K2 · 01.10.2026 — LA COUVERTURE DIT CE QU'ELLE NE SAIT PAS.
//  (Concept Datencenter v3 §8 ; mission K2, livrable ③.)
//
//  CE QUE CE BANC TIENT, et c'est la phrase du concept : « l'inconnu ne
//  devient ni couvert ni manquant, et une absence d'accès ne prouve pas une
//  absence de pièce ». Les trois résultats neufs (teilweise, konflikt,
//  nicht_bewertet) existent précisément pour que cinq états cessent de mentir
//  par omission.
//
//  LES QUATRE FAUX VERTS QU'IL REFUSE, un par un :
//   · juger alors qu'une source n'a pas répondu ;
//   · compter une PROPOSITION non confirmée comme une preuve ;
//   · conclure « couvert » sur une pièce dont la validité est inconnue ;
//   · cacher une exigence bloquante derrière un pourcentage flatteur.
//
//  DONNÉES INVENTÉES : « Mitarbeiter Muster », A-MUSTER-40.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DECKUNG, DECKUNG_SATZ, REGIME, normAnforderung, anforderungenAusTypen,
  deckeAnforderung, deckungFuerObjekt, deckungAusLesung,
} from "../deckung.js";
import { dokumentRegel, DOKUMENT_REGEL_STANDARD } from "../../../modules/verwaltung/logic.js";

const ZIEL = { art: "person", id: "ma-muster" };
const STICHTAG = "2026-10-15";
const STAND_VOLL = { quelle: "sammleDokumente", fehlendeQuellen: [] };
const STAND_LOCH = { quelle: "sammleDokumente", fehlendeQuellen: ["state:qualis"] };

/** Une pièce telle que le lecteur commun la rend. */
const stueck = ({ wurzel = "dr:q:x", typ = "g25", bis = "2026-12-31", von = null,
  bearbeitung = "bearbeitet", bestaetigt = true, ziel = ZIEL, zeiger = undefined,
  // K2 (suite) : la pièce est ACCEPTÉE par son autorité, comme « bearbeitet »
  // le laissait entendre. Le moteur ne compte plus une pièce sans acceptation
  // connue (banc k2-ein-richter-nicht-drei) ; la fixture le dit donc.
  pruefung = { stand: "geprueft", autoritaet: "Verwaltung" } } = {}) => ({
  wurzel, typ, kategorie: typ, pruefung,
  gueltig: { von, bis, quelleFeld: "ablaufAm" },
  zustand: { bearbeitung, notiz: null, objekt: null },
  zeiger: zeiger !== undefined ? zeiger
    : [{ id: `${wurzel}>person:${ziel.id}>weistNach`, wurzel, ziel, rolle: "weistNach",
      bestaetigt, geschlossenAm: null, herkunft: bestaetigt ? "quelle" : "vorschlag" }],
  geloescht: false,
});

const G25 = normAnforderung({ code: "g25", typ: "g25", bezeichnung: "Sehtest G25",
  quelle: "dokumentTypen", autoritaet: "Verwaltung", regelVersion: "2026-09",
  funktionen: [], regime: REGIME.AUCH_FEHLEND, blockierend: true });

// ============================================================
describe("K2 · une lecture partielle ne se juge pas", () => {
  it("une source illisible rend NICHT_BEWERTET, la nomme, et ne dit surtout pas FEHLT", () => {
    const r = deckeAnforderung(G25, [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_LOCH });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].quelle).toBe("state:qualis");
    expect(r.erklaerung).toBe(DECKUNG_SATZ.nicht_bewertet);
  });

  it("ne pas savoir si toutes les sources ont répondu est AUSSI un non-jugement", () => {
    const r = deckeAnforderung(G25, [], { ziel: ZIEL, stichtag: STICHTAG, stand: { fehlendeQuellen: null } });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    const sansStand = deckeAnforderung(G25, [], { ziel: ZIEL, stichtag: STICHTAG });
    expect(sansStand.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
  });

  it("sans jour de référence, rien n'est jugé", () => {
    const r = deckeAnforderung(G25, [stueck()], { ziel: ZIEL, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].art).toBe("stichtag");
  });
});

describe("K2 · une proposition n'est pas une preuve", () => {
  it("un Zeiger NON confirmé ne couvre rien", () => {
    const r = deckeAnforderung(G25, [stueck({ bestaetigt: false })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis, "une proposition a été comptée comme une preuve").toBe(DECKUNG.FEHLT);
  });

  it("un Zeiger CLOS ne couvre plus rien", () => {
    const e = stueck();
    e.zeiger[0].geschlossenAm = "2026-10-01T00:00:00.000Z";
    expect(deckeAnforderung(G25, [e], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL }).ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("des Zeiger JAMAIS LUS (`null`) ne se lisent pas comme « aucun Zeiger »", () => {
    const r = deckeAnforderung(G25, [stueck({ zeiger: null })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.FEHLT);
    expect(r.belege).toEqual([]);
  });

  it("une pièce qui vise QUELQU'UN D'AUTRE ne couvre pas cet objet", () => {
    const autre = stueck({ ziel: { art: "person", id: "ma-andere" } });
    expect(deckeAnforderung(G25, [autre], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL }).ergebnis).toBe(DECKUNG.FEHLT);
  });
});

describe("K2 · la validité se juge au jour, et l'inconnu reste à vérifier", () => {
  it("une pièce valable au jour demandé couvre, et nomme sa preuve", () => {
    const r = deckeAnforderung(G25, [stueck({ wurzel: "dr:q:g25-1" })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.belege).toEqual(["dr:q:g25-1"]);
    expect(r.blockierend).toBe(false);
  });

  it("une pièce périmée la veille est ABGELAUFEN, pas couverte", () => {
    const r = deckeAnforderung(G25, [stueck({ bis: "2026-10-14" })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.ABGELAUFEN);
    expect(r.fehlend[0].bis).toBe("2026-10-14");
    expect(r.blockierend).toBe(true);
  });

  it("une pièce dont la validité est INCONNUE n'est pas couverte : elle est à vérifier", () => {
    const r = deckeAnforderung(G25, [stueck({ bis: null })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis, "une validité inconnue a été prise pour valable").toBe(DECKUNG.PRUEFUNG);
  });

  it("une pièce qui ne vaut pas ENCORE ne couvre pas davantage", () => {
    const r = deckeAnforderung(G25, [stueck({ von: "2026-11-01", bis: "2027-11-01" })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.ABGELAUFEN);
  });

  it("une pièce valable l'emporte sur une pièce périmée du même type", () => {
    const r = deckeAnforderung(G25, [stueck({ wurzel: "alt", bis: "2026-01-01" }), stueck({ wurzel: "neu" })],
      { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.belege).toEqual(["neu"]);
  });
});

describe("K2 · le refus, le conflit, et ce qui ne s'applique pas", () => {
  it("une pièce refusée pour cet usage est ABGELEHNT, avec sa preuve", () => {
    const r = deckeAnforderung(G25, [stueck({ bearbeitung: "abgelehnt" })], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.ABGELEHNT);
    expect(r.belege.length).toBe(1);
  });

  it("deux états inconciliables ne se tranchent pas : KONFLIKT, et les deux se montrent", () => {
    const r = deckeAnforderung(G25, [stueck({ wurzel: "a", bearbeitung: "uneinheitlich" })],
      { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.KONFLIKT);
    // K2 (suite) — LE MÊME DOCUMENT accepté ici et refusé là se contredit :
    // conflit, et les deux exemplaires se montrent.
    const meme = deckeAnforderung(G25, [stueck({ wurzel: "a", bearbeitung: "abgelehnt" }), stueck({ wurzel: "a" })],
      { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(meme.ergebnis).toBe(DECKUNG.KONFLIKT);
    expect(meme.belege).toEqual(["a"]);
  });

  it("DEUX documents distincts ne se contredisent pas : le refusé est écarté, le valable couvre", () => {
    // Ce cas rendait KONFLIKT jusqu'au 01.10 ; la porte de planification
    // (`maPlanbar`) laisse pourtant passer l'homme, parce que « l'historique
    // n'a pas à punir ». Deux juges, deux verdicts : c'est le défaut que le
    // banc k2-ein-richter-nicht-drei a mesuré.
    const melange = deckeAnforderung(G25, [stueck({ wurzel: "a", bearbeitung: "abgelehnt" }), stueck({ wurzel: "b" })],
      { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(melange.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(melange.belege).toEqual(["b"]);
  });

  it("une exigence qui ne vise pas les fonctions de cet homme ne lui est pas reprochée", () => {
    const sipo = normAnforderung({ ...G25, code: "bue", typ: "bue", funktionen: ["SIPO"] });
    const r = deckeAnforderung(sipo, [], { ziel: ZIEL, stichtag: STICHTAG, funktionen: ["HIBA"], stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.nichtAnwendbar).toBe(true);
    // Et elle lui est reprochée dès qu'il exerce la fonction visée.
    expect(deckeAnforderung(sipo, [], { ziel: ZIEL, stichtag: STICHTAG, funktionen: ["SIPO"], stand: STAND_VOLL }).ergebnis)
      .toBe(DECKUNG.FEHLT);
  });

  it("une exigence qui n'était pas en vigueur ce jour-là ne s'applique pas", () => {
    const futur = normAnforderung({ ...G25, gilt: { von: "2027-01-01", bis: null } });
    const r = deckeAnforderung(futur, [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.nichtAnwendbar).toBe(true);
  });
});

describe("K2 · le régime se LIT, il ne se décide pas ici", () => {
  it("sous « nur_abgelaufen », une pièce absente manque mais ne bloque pas", () => {
    const doux = normAnforderung({ ...G25, regime: REGIME.NUR_ABGELAUFEN });
    const r = deckeAnforderung(doux, [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.ergebnis).toBe(DECKUNG.FEHLT);
    expect(r.blockierend, "le régime de production a été durci sans que personne ne le décide").toBe(false);
  });

  it("sous « auch_fehlend », la même absence bloque", () => {
    const r = deckeAnforderung(G25, [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(r.blockierend).toBe(true);
  });

  it("le catalogue se lit des types de la maison, et n'invente aucune exigence", () => {
    const typen = [
      { id: "bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true },
      { id: "bue", name: "Prüfungsschein BÜP", voraussetzungFuerFunktionen: ["SIPO"] },
      { id: "sonst", name: "Sonstiges Papier" },
    ];
    const aus = anforderungenAusTypen(typen, { regime: REGIME.AUCH_FEHLEND, regelVersion: "2026-10" });
    expect(aus.map((a) => a.code)).toEqual(["bahnarzt", "bue"]);
    expect(aus[0].funktionen, "un Pflicht ne nomme aucune fonction : il les ferme toutes").toEqual([]);
    expect(aus[1].funktionen).toEqual(["SIPO"]);
    // La règle garde sa source, son autorité et sa version : une décision
    // passée doit se relire avec la règle qui valait alors.
    expect(aus[0].quelle).toBe("dokumentTypen");
    expect(aus[0].autoritaet).toBe("Verwaltung");
    expect(aus[0].regelVersion).toBe("2026-10");
  });
});

describe("K2 · la synthèse ne cache rien derrière un pourcentage", () => {
  const typen = [G25, normAnforderung({ ...G25, code: "unterweisung", typ: "unterweisung", blockierend: false })];

  it("une exigence BLOQUANTE ouverte emporte la synthèse, même si tout le reste est couvert", () => {
    const eintraege = [stueck({ wurzel: "u", typ: "unterweisung" })];
    const d = deckungFuerObjekt(typen, eintraege, { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(d.anteil).toEqual({ gedeckt: 1, anwendbar: 2, gesamt: 2 });
    expect(d.ergebnis, "la moitié couverte a masqué une exigence bloquante").toBe(DECKUNG.FEHLT);
    expect(d.blockierend).toEqual(["g25"]);
  });

  it("tout couvert donne GEDECKT, et le compte dit son périmètre", () => {
    const eintraege = [stueck({ wurzel: "g", typ: "g25" }), stueck({ wurzel: "u", typ: "unterweisung" })];
    const d = deckungFuerObjekt(typen, eintraege, { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(d.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(d.anteil.gedeckt).toBe(2);
  });

  it("une seule chose non évaluée empêche de conclure sur l'ensemble", () => {
    const d = deckungFuerObjekt(typen, [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_LOCH });
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(d.nichtBewertet).toBe(2);
  });

  it("une couverture partielle sans exigence bloquante se dit TEILWEISE", () => {
    const doux = [normAnforderung({ ...G25, blockierend: false }),
      normAnforderung({ ...G25, code: "unterweisung", typ: "unterweisung", blockierend: false })];
    const d = deckungFuerObjekt(doux, [stueck({ wurzel: "u", typ: "unterweisung" })],
      { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(d.ergebnis).toBe(DECKUNG.TEILWEISE);
  });

  it("sans exigence applicable, on ne conclut pas « tout va bien »", () => {
    const d = deckungFuerObjekt([], [], { ziel: ZIEL, stichtag: STICHTAG, stand: STAND_VOLL });
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
  });

  it("les huit résultats ont tous leur phrase", () => {
    for (const code of Object.values(DECKUNG)) expect(DECKUNG_SATZ[code], code).toBeTruthy();
  });
});

describe("K2 · le pont vers les vraies données de la maison", () => {
  const TYPEN = [
    { id: "bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true },
    { id: "bue", name: "Prüfungsschein BÜP", voraussetzungFuerFunktionen: ["SIPO"] },
    { id: "sonst", name: "Sonstiges Papier" },
  ];

  it("il compose le catalogue et la couverture d'un geste, et dit avec quelle règle", () => {
    const d = deckungAusLesung({ eintraege: [], stand: STAND_VOLL, typen: TYPEN,
      regime: REGIME.AUCH_FEHLEND, regelVersion: "2026-10", ziel: ZIEL, stichtag: STICHTAG, funktionen: ["SIPO"] });
    expect(d.katalog).toEqual({ anzahl: 2, regime: "auch_fehlend", regelVersion: "2026-10", autoritaet: "Verwaltung" });
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    expect(d.blockierend.sort()).toEqual(["bahnarzt", "bue"]);
  });

  it("LE RÉGIME EST CELUI DE LA MAISON, pas un second défaut écrit ici", () => {
    // Si ce fichier réinventait le défaut, les deux divergeraient le jour où
    // le propriétaire change le sien. On mesure donc qu'ils sont le même.
    expect(DOKUMENT_REGEL_STANDARD).toBe(REGIME.NUR_ABGELAUFEN);
    expect(dokumentRegel(null)).toBe(REGIME.NUR_ABGELAUFEN);
    expect(dokumentRegel({ dokumentRegel: "auch_fehlend" })).toBe(REGIME.AUCH_FEHLEND);
    // Et sous le régime de production, la même absence ne bloque plus.
    const d = deckungAusLesung({ eintraege: [], stand: STAND_VOLL, typen: TYPEN,
      regime: dokumentRegel(null), ziel: ZIEL, stichtag: STICHTAG, funktionen: ["SIPO"] });
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    expect(d.blockierend, "le régime de production a été durci au passage").toEqual([]);
  });

  it("une lecture partielle ne devient pas une couverture parce qu elle passe par le pont", () => {
    const d = deckungAusLesung({ eintraege: [], stand: STAND_LOCH, typen: TYPEN,
      regime: REGIME.AUCH_FEHLEND, ziel: ZIEL, stichtag: STICHTAG });
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
  });
});
