// ============================================================
//  F2 — LA RECETTE DE L'UNTERKUNFT-ENTSCHEIDUNG.
//  Update 13 du concept de professionnalisation (Wortlaut 219), paramètres
//  de la clause 224, portes au format de la clause 232.
//
//  CE QUE CE BANC PROUVE, ET D'OÙ IL TIENT SES ATTENDUS. Les cinq cas ci-
//  dessous sont la recette ÉCRITE du concept, recopiée mot pour mot :
//
//    « mission éloignée de cinq jours avec trajet plus cher qu'une offre =
//      dossier prioritaire auditable ; mission proche d'un jour = pas
//      d'alerte ; adresse ou tarif manquant = prüfen sans verdict chiffré ;
//      logement déjà réservé = pas de doublon ; annulation ou
//      replanification = coût et urgence recalculés, contrat préservé. »
//
//  Les seuils viennent de la clause 224 (400 km, 3 h 00, deux jours, 15 %),
//  et le banc vérifie AUSSI qu'ils portent leur marque « Vorschlag, von
//  JOSAN zu bestätigen » : une valeur que Wilfrid n'a pas confirmée ne doit
//  pas se lire comme une politique.
//
//  DEUX ÉTAGES, et le second n'est pas une répétition du premier :
//   · UNIT — la règle par la surface exportée de `entscheidung.js`, sur des
//     mondes inventés (aucune donnée personnelle, aucune adresse réelle) ;
//   · KETTE — les VRAIES portes du dépôt, le vrai magasin (en mémoire), le
//     vrai journal et les vraies cloches. Une règle juste que rien n'appelle
//     n'est pas une règle : c'est la leçon du « déclencheur manquant ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  ENTSCHEIDUNG_PARAMETER_STANDARD, PARAMETER_MARKE, VORSCHLAG_FELDER,
  parameterMarken, parameterMitStandard,
  messwert, entfernungLesen, tageInFolge, naechteRechnen, istNachtschicht,
  fahrtRegelStand, fahrtKosten, unterkunftKosten, ersparnisRechnen,
  kandidatPruefen, dringlichkeit, zimmerTeilenPruefen, sucheVorlage,
  entscheidungFuerMitarbeiter, entscheidungenSortieren,
  entscheidungFehler, entscheidungMonat, zuordnungAusEntscheidung,
} from "../entscheidung.js";
// KETTE — le vrai dépôt, le vrai journal, le vrai magasin (en mémoire).
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository,
  unterkunftVertragRepository, unterkunftRepository, unterkunftZuordnungRepository,
  UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER,
} from "../repository.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { ttFor } from "../../../i18n.js";

const AKTEUR = "P-F2-VERWALTUNG";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

/** La règle du trajet, DITE. Sans elle, rien ne se chiffre : c'est l'objet
 *  du cas ⑥ plus bas. Ces chiffres sont inventés pour le banc. */
const REGEL_KM = { fahrtRegel: "km_satz", kmSatzEuro: 0.3 };
const REGEL_TANK = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 1.8 };

/** Cinq jours qui se suivent, sur un monde inventé. */
const FUENF_TAGE = ["2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09"];

const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

beforeEach(() => {
  leereDenSpeicher();
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle pure, par la surface exportée.
// ════════════════════════════════════════════════════════════
describe("F2 · UNIT — les entrées disent D'OÙ elles viennent", () => {
  it("① une valeur absente n'est pas zéro : elle est « unbekannt »", () => {
    for (const leer of [null, undefined, "", "abc", NaN]) {
      const m = messwert(leer, "berechnet");
      expect(m.wert, String(leer)).toBeNull();
      expect(m.bekannt).toBe(false);
      expect(m.quelle).toBe("unbekannt");
    }
    expect(messwert(412, "berechnet")).toEqual({ wert: 412, quelle: "berechnet", bekannt: true });
  });

  it("② l'heuristique PLZ est nommée « geschaetzt », et ne fabrique AUCUN kilomètre", () => {
    const e = entfernungLesen({ plzStufe: "fern" });
    expect(e.km.wert, "deux chiffres de code postal ne sont pas une route").toBeNull();
    expect(e.km.quelle).toBe("unbekannt");
    expect(e.stufe).toBe("fern");
    expect(e.stufenQuelle, "le concept l'exige : nommée comme telle").toBe("geschaetzt");
  });

  it("③ un itinéraire routier est « berechnet », et il prime sur la stufe", () => {
    const e = entfernungLesen({ routeKm: 412.5, routeMinuten: 265, plzStufe: "fern" });
    expect(e.km).toEqual({ wert: 412.5, quelle: "berechnet", bekannt: true });
    expect(e.minuten.wert).toBe(265);
  });
});

describe("F2 · UNIT — les jours, les nuits, et l'équipe qui change", () => {
  it("④ la plus longue suite de jours, et une répétition ne fait pas un jour de plus", () => {
    expect(tageInFolge(FUENF_TAGE).laenge).toBe(5);
    expect(tageInFolge([...FUENF_TAGE, ...FUENF_TAGE]).laenge,
      "le classeur répète la même note : ce n'est pas un jour de plus").toBe(5);
    const troue = ["2026-10-05", "2026-10-06", "2026-10-09", "2026-10-10", "2026-10-11"];
    expect(tageInFolge(troue).laenge, "le plus long bloc, pas le total").toBe(3);
    expect(tageInFolge(troue).von).toBe("2026-10-09");
    expect(tageInFolge([]).laenge).toBe(0);
  });

  it("⑤ cinq jours de JOUR font quatre nuits ; cinq nuits de NUIT en font cinq", () => {
    const tag = naechteRechnen({ tage: 5 });
    expect(tag.naechte, "on dort ENTRE deux journées").toBe(4);
    expect(tag.formel).toContain("5 Tage − 1 = 4 Nächte");
    const nacht = naechteRechnen({ tage: 5, nachtSchicht: true });
    expect(nacht.naechte, "l'homme dort le jour QUI SUIT sa dernière nuit").toBe(5);
    // L'équipe qui change : arrivée la veille, départ le lendemain.
    expect(naechteRechnen({ tage: 5, anreiseVorabend: true }).naechte).toBe(5);
    expect(naechteRechnen({ tage: 5, anreiseVorabend: true, abreiseFolgetag: true }).naechte).toBe(6);
    // Zéro jour : zéro nuit, et le banc refuse un « bekannt » de complaisance.
    expect(naechteRechnen({ tage: 0 })).toMatchObject({ naechte: 0, bekannt: false });
  });

  it("⑥ la Schicht de nuit se lit dans l'horaire ; un horaire illisible reste `null`", () => {
    expect(istNachtschicht("20:00 - 06:00")).toBe(true);
    expect(istNachtschicht("22:00 - 05:30")).toBe(true);
    expect(istNachtschicht("07:00 - 16:00")).toBe(false);
    for (const rien of ["", null, "Nachtschicht", "xx:yy"])
      expect(istNachtschicht(rien), String(rien)).toBeNull();
  });
});

describe("F2 · UNIT — « Regel fehlt », et jamais les deux règles", () => {
  it("⑦ sans règle dite, aucun montant de trajet ne sort, et l'état se nomme", () => {
    const stand = fahrtRegelStand(null);
    expect(stand.regel).toBeNull();
    expect(stand.bereit).toBe(false);
    expect(stand.text).toBe("Regel fehlt");
    const f = fahrtKosten({ distanzKm: 412, fahrten: 2, regeln: null });
    expect(f.betrag, "un comparatif sur une règle devinée serait deviné").toBeNull();
    expect(f.grund).toBe("regel_fehlt");
    expect(f.formel).toBe("Regel fehlt");
  });

  it("⑧ une règle INCOMPLÈTE est aussi « Regel fehlt », et elle dit ce qui manque", () => {
    expect(fahrtRegelStand({ fahrtRegel: "km_satz" }).fehlt).toEqual(["kmSatzEuro"]);
    expect(fahrtRegelStand({ fahrtRegel: "tankgeld" }).fehlt).toEqual(["verbrauchL100", "preisEurL"]);
    expect(fahrtRegelStand({ fahrtRegel: "erfunden" }).text).toBe("Regel fehlt");
  });

  it("⑨ Tankgeld OU coût kilométrique : une seule règle chiffre, et la formule le dit", () => {
    // 2 allers-retours × 2 × 400 km = 1600 km
    const km = fahrtKosten({ distanzKm: 400, fahrten: 2, regeln: REGEL_KM });
    expect(km.kmGesamt).toBe(1600);
    expect(km.betrag, "1600 × 0,30").toBe(480);
    expect(km.regel).toBe("km_satz");
    expect(km.formel).toContain("€/km");
    expect(km.formel, "jamais les deux dans la même formule").not.toContain("l/100 km");
    const tank = fahrtKosten({ distanzKm: 400, fahrten: 2, regeln: REGEL_TANK });
    expect(tank.betrag, "1600 × 8/100 × 1,80").toBe(230.4);
    expect(tank.formel).toContain("l/100 km");
    expect(tank.formel).not.toContain("€/km");
  });

  it("⑩ une distance inconnue ne devient pas zéro", () => {
    const f = fahrtKosten({ distanzKm: null, fahrten: 2, regeln: REGEL_KM });
    expect(f.betrag).toBeNull();
    expect(f.grund).toBe("entfernung_unbekannt");
  });
});

describe("F2 · UNIT — le coût de l'offre, le plafond absent, l'économie", () => {
  it("⑪ nuits × prix + frais fixes + déplacements locaux + annulation", () => {
    const u = unterkunftKosten({ naechte: 4, preisProNachtEuro: 70,
      fixkostenEuro: 20, lokaleFahrtenEuro: 15, stornoEuro: 0 });
    expect(u.betrag, "4 × 70 + 20 + 15").toBe(315);
    expect(u.teile.map((t) => t.was)).toEqual(["Nächte", "Fixkosten", "lokale Fahrten"]);
  });

  it("⑫ sans prix par nuit, AUCUN verdict chiffré (recette : tarif manquant)", () => {
    const u = unterkunftKosten({ naechte: 4, preisProNachtEuro: null });
    expect(u.betrag).toBeNull();
    expect(u.grund).toBe("preis_unbekannt");
    expect(u.formel).toBe("Preis pro Nacht unbekannt");
  });

  it("⑬ le plafond par nuit n'existe pas (clause 224 ⑥) : « kein_deckel », jamais « innerhalb »", () => {
    expect(ENTSCHEIDUNG_PARAMETER_STANDARD.maxProNachtEuro,
      "aucun plafond officiel n'est présent dans les pièces").toBeNull();
    const ohne = unterkunftKosten({ naechte: 2, preisProNachtEuro: 900 });
    expect(ohne.deckelStand, "un plafond absent n'est pas un plafond infini").toBe("kein_deckel");
    expect(ohne.ueberDeckel).toBe(false);
    const mit = unterkunftKosten({ naechte: 2, preisProNachtEuro: 900,
      regeln: { maxProNachtEuro: 120 } });
    expect(mit.deckelStand).toBe("ueber");
    expect(mit.ueberDeckel).toBe(true);
    expect(unterkunftKosten({ naechte: 2, preisProNachtEuro: 80,
      regeln: { maxProNachtEuro: 120 } }).deckelStand).toBe("innerhalb");
  });

  it("⑬ bis · DÉFAUT TROUVÉ AU BANC DE RENDU : une sortie anticipée disait « innerhalb »", () => {
    // Les deux sorties anticipées ne portaient pas `deckelStand` : l'écran
    // lisait `undefined` et écrivait « innerhalb des Deckels » pour un
    // dossier SANS PRIX et SANS PLAFOND. Un inconnu montré comme un fait.
    for (const cas of [
      { naechte: 0, preisProNachtEuro: 70 },
      { naechte: 4, preisProNachtEuro: null },
    ]) {
      const ohne = unterkunftKosten(cas);
      expect(ohne.deckelStand, JSON.stringify(cas)).toBe("kein_deckel");
      expect(ohne.ueberDeckel).toBe(false);
      const mit = unterkunftKosten({ ...cas, regeln: { maxProNachtEuro: 120 } });
      expect(mit.deckelStand, "un plafond sans prix ne se juge pas").toBe("unbekannt");
      expect(mit.deckel).toBe(120);
    }
    // Aucune sortie ne laisse le champ absent : un `undefined` retomberait
    // dans la dernière branche de l'écran.
    for (const cas of [{ naechte: 0 }, { naechte: 4, preisProNachtEuro: null },
      { naechte: 4, preisProNachtEuro: 70 }])
      expect(unterkunftKosten(cas).deckelStand, JSON.stringify(cas)).toBeTruthy();
  });

  it("⑭ l'économie compare, et refuse de comparer un chiffre à une absence", () => {
    const e = ersparnisRechnen({ fahrtEuro: 480, unterkunftEuro: 315 });
    expect(e.ersparnisEuro).toBe(165);
    expect(e.ersparnisProzent, "165 / 480").toBeCloseTo(34.4, 1);
    expect(e.schwelleProzent, "clause 224 : 15 %").toBe(15);
    expect(e.empfehlung).toBe("unterkunft");
    const knapp = ersparnisRechnen({ fahrtEuro: 100, unterkunftEuro: 90 });
    expect(knapp.ersparnisProzent).toBe(10);
    expect(knapp.empfehlung, "10 % < 15 % : la route reste moins chère à ce seuil").toBe("fahrt");
    const leer = ersparnisRechnen({ fahrtEuro: null, unterkunftEuro: 315 });
    expect(leer.ersparnisEuro).toBeNull();
    expect(leer.empfehlung).toBe("pruefen");
  });
});

describe("F2 · UNIT — le candidat, l'urgence et la chambre", () => {
  it("⑮ clause 224 : candidat dès 400 km OU 180 min, avec deux jours en suite", () => {
    const loin = entfernungLesen({ routeKm: 412 });
    expect(kandidatPruefen({ entfernung: loin, tageInFolge: 5 }).kandidat).toBe(true);
    expect(kandidatPruefen({ entfernung: loin, tageInFolge: 1 }).kandidat,
      "un seul jour : la distance ne suffit pas").toBe(false);
    const lent = entfernungLesen({ routeKm: 250, routeMinuten: 200 });
    expect(kandidatPruefen({ entfernung: lent, tageInFolge: 3 }).kandidat,
      "la durée seule ouvre l'examen").toBe(true);
    const proche = entfernungLesen({ routeKm: 40, routeMinuten: 35 });
    expect(kandidatPruefen({ entfernung: proche, tageInFolge: 5 }).stand).toBe("kein_kandidat");
    expect(kandidatPruefen({ entfernung: entfernungLesen({}), tageInFolge: 5 }).stand,
      "sans mesure, on examine, on ne tranche pas").toBe("pruefen");
  });

  it("⑯ l'urgence dit POURQUOI et JUSQU'À QUAND ; sans date de départ elle est inconnue", () => {
    const d = dringlichkeit({ abfahrtDatum: "2026-10-05", heute: "2026-10-03",
      tageInFolge: 5, entfernung: entfernungLesen({ routeKm: 412 }), freiePlaetze: 0,
      ersparnis: { empfehlung: "unterkunft", ersparnisEuro: 165, ersparnisProzent: 34.4 } });
    expect(d.stufe).toBe("hoch");
    expect(d.tageBisAbfahrt).toBe(2);
    expect(d.entscheidenBis, "départ le 05, vorlauf 3 jours").toBe("2026-10-02");
    expect(d.gruende.length, "chaque raison est nommée").toBeGreaterThanOrEqual(4);
    const ohne = dringlichkeit({ abfahrtDatum: "", heute: "2026-10-03" });
    expect(ohne.stufe).toBe("unbekannt");
    expect(ohne.entscheidenBis).toBe("");
  });

  it("⑰ une capacité NON MESURÉE ne prouve pas un manque de place", () => {
    const inconnu = dringlichkeit({ abfahrtDatum: "2026-10-05", heute: "2026-10-03",
      tageInFolge: 5, entfernung: entfernungLesen({ routeKm: 412 }), freiePlaetze: null });
    expect(inconnu.gruende.join(" ")).not.toContain("kein freier Platz");
    const zero = dringlichkeit({ abfahrtDatum: "2026-10-05", heute: "2026-10-03",
      tageInFolge: 5, entfernung: entfernungLesen({ routeKm: 412 }), freiePlaetze: 0 });
    expect(zero.gruende.join(" ")).toContain("kein freier Platz");
  });

  it("⑱ chambre individuelle par DÉFAUT : le partage demande accord, capacité et horaires", () => {
    expect(ENTSCHEIDUNG_PARAMETER_STANDARD.zimmerTeilenErlaubt).toBe(false);
    expect(zimmerTeilenPruefen({}).grund).toBe("einzelzimmer_standard");
    const erlaubt = { zimmerTeilenErlaubt: true };
    expect(zimmerTeilenPruefen({ regeln: erlaubt }).grund).toBe("keine_zustimmung");
    expect(zimmerTeilenPruefen({ regeln: erlaubt, zustimmung: true }).grund).toBe("kapazitaet_unbekannt");
    expect(zimmerTeilenPruefen({ regeln: erlaubt, zustimmung: true, freieBetten: 1 }).grund)
      .toBe("kapazitaet_reicht_nicht");
    expect(zimmerTeilenPruefen({ regeln: erlaubt, zustimmung: true, freieBetten: 2 }).grund)
      .toBe("zeiten_unbekannt");
    expect(zimmerTeilenPruefen({ regeln: erlaubt, zustimmung: true, freieBetten: 2,
      gleicheSchichtzeit: false }).grund).toBe("zeiten_unvereinbar");
    expect(zimmerTeilenPruefen({ regeln: erlaubt, zustimmung: true, freieBetten: 2,
      gleicheSchichtzeit: true }).erlaubt).toBe(true);
  });
});

describe("F2 · UNIT — la recherche externe ne porte JAMAIS une adresse privée", () => {
  const PRIVAT = "P-F2-Erfundenweg 7, 00000 Nirgendwo";

  it("⑲ la fonction n'a même pas de paramètre pour le domicile, et son URL ne le porte pas", () => {
    const v = sucheVorlage({ ort: "P-F2-BAUSTELLE-FERN", von: "2026-10-05", bis: "2026-10-09",
      personen: 1, regeln: { sucheBasisUrl: "https://example.invalid/suche" } });
    expect(v.url).toContain("ort=");
    expect(v.url).toContain("von=2026-10-05");
    expect(v.url).toContain("bis=2026-10-09");
    for (const morceau of ["Erfundenweg", "00000", "Nirgendwo", PRIVAT])
      expect(v.url, morceau).not.toContain(morceau);
    // Et l'appel lui-même : passer le domicile ne le fait pas entrer.
    const versuch = sucheVorlage({ ort: "P-F2-BAUSTELLE-FERN", startAdresse: PRIVAT,
      regeln: { sucheBasisUrl: "https://example.invalid/suche" } });
    expect(versuch.url).not.toContain("Erfundenweg");
  });

  it("⑳ sans service VÉRIFIÉ, aucun lien : l'application n'affirme pas réserver", () => {
    const v = sucheVorlage({ ort: "P-F2-BAUSTELLE-FERN", von: "2026-10-05" });
    expect(v.url).toBeNull();
    expect(v.grund).toBe("kein_geprueftes_ziel");
    expect(v.ziel).toBe("P-F2-BAUSTELLE-FERN");
  });
});

describe("F2 · UNIT — les paramètres de la clause 224 portent leur marque", () => {
  it("㉑ les valeurs du 29.09, et chacune marquée « Vorschlag, von JOSAN zu bestätigen »", () => {
    const P = parameterMitStandard(null);
    expect(P.kandidatAbKm).toBe(400);
    expect(P.kandidatAbMinuten, "3 h 00 aller simple").toBe(180);
    expect(P.mindestTageInFolge).toBe(2);
    expect(P.empfehlungAbErsparnisProzent).toBe(15);
    const marken = parameterMarken(null);
    expect(marken.map((m) => m.feld)).toEqual([...VORSCHLAG_FELDER]);
    for (const m of marken) {
      expect(m.marke, m.feld).toBe("vorschlag");
      expect(m.text, m.feld).toBe(PARAMETER_MARKE);
    }
  });

  it("㉒ une fois JOSAN passé, la marque DATE la confirmation et nomme qui a confirmé", () => {
    const marken = parameterMarken({ bestaetigtAm: "2026-10-01", bestaetigtVon: "JOSAN" });
    for (const m of marken) {
      expect(m.marke).toBe("bestaetigt");
      // 01.10.2026 — DÉCISION 37 : le jour se STOCKE en ISO et s'AFFICHE au
      // format de la maison. La ligne voisine du même panneau, les seuils du
      // Tankgeld, dit « am 30.09.2026 » : deux formes dans un seul panneau, et
      // l'une des deux se lit comme une absence. L'intention de ce cas ne
      // change pas — la marque DATE et NOMME — seule sa forme est fixée.
      expect(m.text).toContain("01.10.2026");
      expect(m.text).not.toContain("2026-10-01");
      expect(m.text).toContain("JOSAN");
    }
  });

  it("㉓ la marque et les mots de l'écran parlent les cinq langues, avec leurs signes", () => {
    const WORTE = [PARAMETER_MARKE, "Regel fehlt", "Unterkunft-Entscheidung",
      "kein Deckel — von JOSAN festzulegen",
      "Die Privatadresse des Mitarbeiters wird nie mitgegeben.",
      "Tage in Folge", "Wiederholte Fahrten", "Ersparnis", "Dringlichkeit",
      "Entfernung (einfach)", "Entscheidung festhalten", "Grund der Rücknahme",
      "Unterkunft-Entscheidung festgehalten", "Unterkunft-Entscheidung zurückgenommen"];
    const fehlend = [];
    for (const w of WORTE)
      for (const lang of SPRACHEN)
        if (ttFor(lang, w) === w) fehlend.push(`${lang}:${w}`);
    expect(fehlend, `sans traduction : ${fehlend.join(", ")}`).toEqual([]);
    // …et la traduction GARDE ses signes : un « é » perdu est une traduction
    // perdue (leçon du n°337, le dictionnaire qui désaccentuait).
    expect(ttFor("fr", "Ersparnis")).toBe("Économie");
    expect(ttFor("ro", "Dringlichkeit")).toBe("Urgență");
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 bis — LA RECETTE DU CONCEPT, cas par cas, sur la logique.
// ════════════════════════════════════════════════════════════
describe("F2 · UNIT — la recette écrite du concept, mot pour mot", () => {
  const FERN = {
    mitarbeiterId: "p-f2-ma-1", mitarbeiterName: "P-F2-MA-FERN",
    baustelle: "P-F2-BAUSTELLE-FERN", tage: FUENF_TAGE,
    routeKm: 400, heute: "2026-10-03",
    angebot: { preisProNachtEuro: 70, fixkostenEuro: 20, lokaleFahrtenEuro: 15 },
    freiePlaetze: 0, regeln: REGEL_KM,
  };

  it("㉔ mission éloignée de cinq jours, trajet plus cher qu'une offre : dossier prioritaire ET auditable", () => {
    // 5 allers-retours (un par jour) × 2 × 400 km = 4000 km × 0,30 = 1200 €
    const d = entscheidungFuerMitarbeiter({ ...FERN, fahrtenProWoche: 5 });
    expect(d.stand).toBe("kandidat");
    expect(d.fahrt.betrag).toBe(1200);
    expect(d.naechte.naechte).toBe(4);
    expect(d.unterkunft.betrag, "4 × 70 + 20 + 15").toBe(315);
    expect(d.ersparnis.empfehlung).toBe("unterkunft");
    expect(d.empfehlung).toBe("unterkunft");
    expect(d.dringlichkeit.stufe).toBe("hoch");
    // AUDITABLE : la formule et les hypothèses sortent avec le chiffre.
    expect(d.fahrt.formel).toContain("4000 km × 0,30 €/km");
    expect(d.fahrt.annahmen[0]).toContain("5 Hin- und Rückfahrten");
    expect(d.unterkunft.formel).toContain("4 × 70,00 €");
    // WORTLAUT 269 — « lui donner seulement le Tank pour l'aller au début et
    // le retour à la fin » : le logement garde UN aller-retour (2 × 400 km ×
    // 0,30 € = 240 €). L'ancienne formule l'oubliait et flattait l'Unterkunft.
    expect(d.anAbreise.betrag).toBe(240);
    expect(d.ersparnis.formel).toContain("1200,00 € Fahrten − (315,00 € Unterkunft + 240,00 € Hin- und Rückfahrt) = 645,00 €");
    expect(d.ersparnis.ersparnisEuro).toBe(645);
    expect(d.dringlichkeit.entscheidenBis).toBe("2026-10-02");
  });

  it("㉔ bis (Wortlaut 269) : sans nombre de trajets donné, l'homme sans lit fait la route TOUS LES JOURS", () => {
    const d = entscheidungFuerMitarbeiter({ ...FERN });
    expect(d.fahrt.annahmen[0], "cinq jours planifiés = cinq allers-retours").toContain("5 Hin- und Rückfahrten");
    expect(d.fahrt.betrag).toBe(1200);
  });

  it("㉕ mission proche d'un jour : pas d'alerte, et le motif est nommé", () => {
    const d = entscheidungFuerMitarbeiter({ ...FERN, tage: ["2026-10-05"], routeKm: 30 });
    expect(d.stand).toBe("kein_kandidat");
    expect(d.empfehlung, "aucune préférence logement automatique").toBe("keine");
    expect(d.dringlichkeit.stufe).not.toBe("hoch");
    expect(d.grundText).toContain("unter 400 km");
  });

  it("㉖ adresse ou tarif manquant : « prüfen », sans verdict chiffré", () => {
    const ohneAdresse = entscheidungFuerMitarbeiter({ ...FERN, routeKm: null, plzStufe: "fern" });
    expect(ohneAdresse.stand).toBe("pruefen");
    expect(ohneAdresse.fehlt).toContain("entfernung");
    expect(ohneAdresse.fahrt.betrag, "aucun chiffre de trajet").toBeNull();
    expect(ohneAdresse.empfehlung).toBe("keine");
    const ohneTarif = entscheidungFuerMitarbeiter({ ...FERN,
      angebot: { preisProNachtEuro: null } });
    expect(ohneTarif.stand).toBe("pruefen");
    expect(ohneTarif.fehlt).toContain("preis_pro_nacht");
    expect(ohneTarif.unterkunft.betrag).toBeNull();
    expect(ohneTarif.empfehlung).toBe("keine");
  });

  it("㉗ logement déjà là : rien ne se propose, donc rien ne se double", () => {
    const d = entscheidungFuerMitarbeiter({ ...FERN,
      vorhandeneUnterkunft: { id: "u-f2", name: "P-F2-HAUS" } });
    expect(d.stand).toBe("vorhanden");
    expect(d.empfehlung).toBe("keine");
    expect(d.grundText).toContain("P-F2-HAUS");
    expect(d.fahrt, "aucun comparatif pour un lit déjà pris").toBeNull();
    expect(d.dringlichkeit.stufe).toBe("keine");
  });

  it("㉘ sans règle de trajet, l'écran dit « Regel fehlt » et ne recommande rien", () => {
    const d = entscheidungFuerMitarbeiter({ ...FERN, regeln: null });
    expect(d.stand).toBe("regel_fehlt");
    expect(d.empfehlung).toBe("keine");
    expect(d.fahrt.betrag).toBeNull();
    expect(d.grundText).toContain("Regel fehlt");
  });

  it("㉙ la file se trie : l'urgent d'abord, puis la plus grande économie ; « prüfen » ne double personne", () => {
    const urgent = entscheidungFuerMitarbeiter({ ...FERN, fahrtenProWoche: 5 });
    const ruhig = entscheidungFuerMitarbeiter({ ...FERN, mitarbeiterName: "P-F2-MA-NAH",
      tage: ["2026-10-05"], routeKm: 30 });
    const frage = entscheidungFuerMitarbeiter({ ...FERN, mitarbeiterName: "P-F2-MA-FRAGE",
      routeKm: null, plzStufe: "fern" });
    const sortiert = entscheidungenSortieren([ruhig, frage, urgent]);
    expect(sortiert[0].mitarbeiterName).toBe("P-F2-MA-FERN");
    expect(sortiert.at(-1).ersparnis.ersparnisEuro, "une question n'est pas une priorité").toBeNull();
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les VRAIES portes, le vrai magasin, le vrai journal.
// ════════════════════════════════════════════════════════════
const BASIS = {
  mitarbeiterId: "p-f2-ma-1", mitarbeiterName: "P-F2-MA-FERN",
  baustelle: "P-F2-BAUSTELLE-FERN", von: "2026-10-05", bis: "2026-10-09",
  wahl: "unterkunft", angebotName: "P-F2-PENSION", quelle: "P-F2-Portal",
  kostenEuro: 315, naechte: 4, formel: "4 × 70 € + 20 € + 15 €",
  entschiedenVon: AKTEUR,
};

describe("F2 · KETTE — la porte d'enregistrement tient ses refus", () => {
  it("㉚ la règle de validité refuse, et dit pourquoi, champ par champ", async () => {
    expect(entscheidungFehler({ ...BASIS, baustelle: "" })).toBe("Baustelle ist Pflicht.");
    expect(entscheidungFehler({ ...BASIS, mitarbeiterName: "", mitarbeiterId: "" }))
      .toBe("Mitarbeiter ist Pflicht.");
    expect(entscheidungFehler({ ...BASIS, wahl: "erfunden" })).toContain("Entscheidung");
    expect(entscheidungFehler({ ...BASIS, von: "05.10.2026" })).toContain("JJJJ-MM-TT");
    expect(entscheidungFehler({ ...BASIS, bis: "2026-10-01" })).toBe("Ende liegt vor dem Beginn.");
    expect(entscheidungFehler({ ...BASIS, entschiedenVon: "" }))
      .toBe("Wer entschieden hat, ist Pflicht.");
    expect(entscheidungFehler({ ...BASIS, angebotName: "" }))
      .toBe("Das gewählte Angebot ist Pflicht.");
    expect(entscheidungFehler({ ...BASIS, quelle: "" }))
      .toBe("Die Quelle des Angebots ist Pflicht.");
    expect(entscheidungFehler({ ...BASIS, kostenEuro: null }))
      .toBe("Die Kosten des Angebots sind Pflicht.");
    expect(entscheidungFehler(BASIS)).toBeNull();
    // Le mois touché est celui du début : c'est lui que le verrou regarde.
    expect(entscheidungMonat(BASIS)).toBe("2026-10");
    await expect(unterkunftEntscheidungRepository
      .entscheidungFesthalten({ ...BASIS, wahl: "" }, AKTEUR)).rejects.toThrow(/Entscheidung/);
  });

  it("㉛ le fait se pose, s'écrit au Verlauf et sonne chez les trois profils", async () => {
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR);
    expect(e.id).toBeTruthy();
    expect(e.zurueckgenommen).toBe(false);
    expect(e.kostenEuro).toBe(315);
    expect(e.quelle).toBe("P-F2-Portal");
    // AUCUNE RÉSERVATION AUTOMATIQUE : `gebucht` n'est pas `true` par la porte.
    expect(e.gebucht, "null n'est pas false : personne n'a dit").toBeNull();
    const liste = await unterkunftEntscheidungRepository.liste();
    expect(liste).toHaveLength(1);
    const spur = (await verlaufListe())
      .filter((x) => x.aktion === "unterkunft_entscheidung_festgehalten");
    expect(spur, "un acte non tracé n'a pas eu lieu").toHaveLength(1);
    expect(AKTION_LABEL.unterkunft_entscheidung_festgehalten, "K-1676").toBeTruthy();
    expect(UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER)
      .toEqual(["unterkunft", "verwaltung", "einsatzleiter"]);
  });

  it("㉜ logement déjà décidé : la porte REFUSE le doublon et nomme le geste à faire", async () => {
    await unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR);
    await expect(unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR))
      .rejects.toThrow(/bereits eine Entscheidung festgehalten/);
    await expect(unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR))
      .rejects.toThrow(/Erst zurücknehmen/);
    expect(await unterkunftEntscheidungRepository.liste()).toHaveLength(1);
  });

  it("㉝ le chemin de retour EXIGE son motif, et il ne se joue qu'une fois", async () => {
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR);
    await expect(unterkunftEntscheidungRepository
      .entscheidungZuruecknehmen({ id: e.id, grund: "  ", akteur: AKTEUR }))
      .rejects.toThrow(/braucht einen Grund/);
    const zurueck = await unterkunftEntscheidungRepository.entscheidungZuruecknehmen({
      id: e.id, grund: "P-F2-Baustelle verschoben", akteur: AKTEUR });
    expect(zurueck.zurueckgenommen).toBe(true);
    expect(zurueck.ruecknahmeGrund).toBe("P-F2-Baustelle verschoben");
    await expect(unterkunftEntscheidungRepository
      .entscheidungZuruecknehmen({ id: e.id, grund: "nochmal", akteur: AKTEUR }))
      .rejects.toThrow(/bereits zurückgenommen/);
    await expect(unterkunftEntscheidungRepository
      .entscheidungZuruecknehmen({ id: "p-f2-nicht-da", grund: "x", akteur: AKTEUR }))
      .rejects.toThrow(/nicht gefunden/);
    const spur = (await verlaufListe())
      .filter((x) => x.aktion === "unterkunft_entscheidung_zurueckgenommen");
    expect(spur).toHaveLength(1);
    expect(spur[0].grund).toBe("P-F2-Baustelle verschoben");
  });

  it("㉞ annulation : le CONTRAT est préservé, et la place se rouvre pour une nouvelle décision", async () => {
    const haus = await unterkunftRepository.anlegen({ name: "P-F2-HAUS", typ: "Pension",
      plaetze: 2, baustelle: "P-F2-BAUSTELLE-FERN" }, AKTEUR);
    const vertrag = await unterkunftVertragRepository.anlegen({ unterkunftId: haus.id,
      partner: "P-F2-VERMIETER", von: "2026-10-01", bis: "2026-12-31", betrag: 900 }, AKTEUR);
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten(BASIS, AKTEUR);
    await unterkunftEntscheidungRepository.entscheidungZuruecknehmen({
      id: e.id, grund: "P-F2-Umplanung", akteur: AKTEUR });
    const vertraege = await unterkunftVertragRepository.liste();
    expect(vertraege, "reprendre une décision ne résilie pas un bail").toHaveLength(1);
    expect(vertraege[0].id).toBe(vertrag.id);
    expect(vertraege[0].status).toBe("Aktiv");
    // …et la place se rouvre : la même décision se repose, sans doublon.
    const neu = await unterkunftEntscheidungRepository
      .entscheidungFesthalten({ ...BASIS, wahl: "fahrt", angebotName: "", quelle: "",
        kostenEuro: 1200, formel: "4000 km × 0.3 €/km" }, AKTEUR);
    expect(neu.wahl).toBe("fahrt");
    const lebend = (await unterkunftEntscheidungRepository.liste())
      .filter((x) => !x.zurueckgenommen);
    expect(lebend, "une seule décision vivante").toHaveLength(1);
  });
});

describe("F2 · KETTE — le Wochenplan se met à jour SANS double saisie", () => {
  it("㉞ bis · la Zuordnung se remplit avec ce que la décision porte déjà", async () => {
    const haus = await unterkunftRepository.anlegen({ name: "P-F2-HAUS-ZU", typ: "Wohnung",
      plaetze: 3, baustelle: "P-F2-BAUSTELLE-FERN" }, AKTEUR);
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten({
      ...BASIS, unterkunftId: haus.id, angebotName: "P-F2-HAUS-ZU",
      quelle: "Eigene Unterkunft" }, AKTEUR);
    const daten = zuordnungAusEntscheidung(e);
    expect(daten).toMatchObject({ unterkunftId: haus.id, baustelle: "P-F2-BAUSTELLE-FERN",
      von: "2026-10-05", bis: "2026-10-09", geplant: 1, quelle: "einsatzplanung" });
    expect(daten.notiz, "la Zuordnung dit d'où elle vient").toContain("Unterkunft-Entscheidung");
    // …et c'est la porte EXISTANTE qui écrit : ses gardes ne se recopient pas.
    const z = await unterkunftZuordnungRepository.anlegen(daten, AKTEUR);
    expect(z.unterkunftId).toBe(haus.id);
    expect((await unterkunftZuordnungRepository.liste())).toHaveLength(1);
  });

  it("㉞ ter · rien ne se propose quand il n'y a rien d'honnête à remplir", async () => {
    // La route choisie, une offre EXTERNE, une décision reprise : aucune des
    // trois n'a de Zuordnung, et on n'en fabrique pas une.
    expect(zuordnungAusEntscheidung({ wahl: "fahrt", unterkunftId: "u1", von: "2026-10-05" })).toBeNull();
    expect(zuordnungAusEntscheidung({ wahl: "unterkunft", unterkunftId: "", von: "2026-10-05" }),
      "une offre externe n'est pas une de nos maisons").toBeNull();
    expect(zuordnungAusEntscheidung({ wahl: "unterkunft", unterkunftId: "u1",
      von: "2026-10-05", zurueckgenommen: true })).toBeNull();
    expect(zuordnungAusEntscheidung({ wahl: "unterkunft", unterkunftId: "u1", von: "" })).toBeNull();
    expect(zuordnungAusEntscheidung(null)).toBeNull();
  });
});

describe("F2 · KETTE — les paramètres de la clause 224 se règlent par leur porte", () => {
  it("㉟ la porte refuse un chiffre impossible, et une règle de trajet inventée", async () => {
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ kandidatAbKm: 0 }, AKTEUR)).rejects.toThrow(/positive Zahl/);
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ empfehlungAbErsparnisProzent: 140 }, AKTEUR))
      .rejects.toThrow(/zwischen 0 und 100/);
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ fahrtRegel: "beides" }, AKTEUR)).rejects.toThrow(/tankgeld/);
  });

  it("㊱ le réglage s'écrit une fois ; reposé à l'identique, il ne raconte rien", async () => {
    const neu = await unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ fahrtRegel: "km_satz", kmSatzEuro: 0.3 }, AKTEUR);
    expect(neu.fahrtRegel).toBe("km_satz");
    await unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ fahrtRegel: "km_satz", kmSatzEuro: 0.3 }, AKTEUR);
    const spur = (await verlaufListe())
      .filter((x) => x.aktion === "unterkunft_entscheidung_regeln_geaendert");
    expect(spur, "un formulaire renvoyé sans rien changer n'est pas une décision").toHaveLength(1);
    // La confirmation de JOSAN DATE les paramètres, et la marque tombe.
    await unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ bestaetigtAm: "2026-10-02", bestaetigtVon: "JOSAN" }, AKTEUR);
    const P = await unterkunftEntscheidungRegelnRepository.lesen();
    expect(parameterMarken(P).every((m) => m.marke === "bestaetigt")).toBe(true);
  });

  it("㊲ le plafond par nuit se laisse vider : « kein Deckel » reste un état possible", async () => {
    await unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ maxProNachtEuro: 120 }, AKTEUR);
    expect((await unterkunftEntscheidungRegelnRepository.lesen()).maxProNachtEuro).toBe(120);
    await unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ maxProNachtEuro: null }, AKTEUR);
    const P = await unterkunftEntscheidungRegelnRepository.lesen();
    expect(P.maxProNachtEuro, "clause 224 ⑥ : aucun plafond officiel").toBeNull();
    expect(unterkunftKosten({ naechte: 2, preisProNachtEuro: 900, regeln: P }).deckelStand)
      .toBe("kein_deckel");
  });
});
