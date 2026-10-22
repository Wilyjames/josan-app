// ============================================================
//  SIM5 · X16-LANG — LES MOTS DE LA MAISON QUI RESTENT ALLEMANDS.
//  Reproduction des ecarts ABW-X16-LANG-02, -05, -08, -11 et -14, mesures a
//  l'ecran du staging les 21.10 entre 13 h 45 et 15 h 35, sous
//  p-rolle-unterkunft et p-rolle-fahrgemeinschaft, en fr, en, tr, pl et ro.
//
//  DEUX CAUSES DISTINCTES, ET LE BANC LES SEPARE.
//   ① LE DICTIONNAIRE N'A PAS L'ENTREE. L'ecran consulte bien `tt()` — les
//      quatre titres du Baustellen-Postfach passent par `Sec`, qui traduit
//      son titre et son sous-titre — mais la clef n'existe que pour le
//      francais. Quatre langues sur cinq retombent donc en allemand sans
//      qu'aucun composant soit en faute.
//   ② L'ECRAN NE CONSULTE PAS. Les formules de la decision Unterkunft et les
//      raisons de l'efficacite Fuhrpark sont composees en allemand par la
//      logique, puis peintes TELLES QUELLES : `{d.naechte.formel}`,
//      `{pk.grund}`. Aucune traduction n'est demandee, et aucune entree de
//      dictionnaire n'y changerait rien tant que l'appel manque.
//
//  La logique garde sa langue : l'allemand EST la clef de cette maison, et
//  une bonne douzaine de bancs mesurent ces phrases mot pour mot. Ce qui
//  doit changer est au bord de l'ecran, la ou le texte sort.
// ============================================================
import { describe, it, expect } from "vitest";
import { ttFor } from "../../../i18n.js";
import { fahrzeugEffizienz } from "../../fuhrpark/effizienz.js";
import { fahrtKosten, unterkunftKosten, ersparnisRechnen } from "../entscheidung.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Les langues qui rendent le mot allemand tel quel — donc sans entree. */
const ohneEintrag = (wort) => LANGUES.filter((l) => ttFor(l, wort) === wort);

// ------------------------------------------------------------
//  ① LE DICTIONNAIRE — les clefs que l'ecran demande deja.
// ------------------------------------------------------------
const POSTFACH = [
  "LEISTUNGSNACHWEISE & RECHNUNG",
  "KRAFTSTOFF & TANKBELEGE",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.",
];

// Les mots que la decision Unterkunft et l'efficacite Fuhrpark ecrivent.
const MOYENS = [
  "Entfernung unbekannt",
  "Preis pro Nacht unbekannt",
  "Fahrt oder Unterkunft unbekannt",
  "Unterkunft bereits vorhanden",
  "keine Panne",
];

describe("SIM5 X16-LANG · le dictionnaire porte ce que l'ecran demande", () => {
  for (const wort of [...POSTFACH, ...MOYENS]) {
    it(`« ${wort.slice(0, 48)} » se dit dans les cinq langues`, () => {
      expect(ohneEintrag(wort), "langues sans entree au dictionnaire").toEqual([]);
    });
  }
});

// ------------------------------------------------------------
//  ② L'ECRAN — ce que la logique rend, et qui doit pouvoir se traduire.
//
//  Le banc ne mesure pas ici le HTML : il mesure que la valeur peinte EST
//  une clef du dictionnaire. Une formule qui porte un nombre n'en est pas
//  une — c'est l'objet du banc voisin (`…-der-satz-mit-der-zahl`) ; celles
//  qui suivent sont des libelles purs, et rien ne les empeche d'etre des
//  clefs sinon l'appel manquant.
// ------------------------------------------------------------
describe("SIM5 X16-LANG · la valeur peinte est une clef", () => {
  it("fahrtKosten sans distance rend « Entfernung unbekannt », et c'est une clef", () => {
    const f = fahrtKosten({ fahrten: 5, distanzKm: null,
      regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 } });
    expect(f.formel).toBe("Entfernung unbekannt");
    expect(ohneEintrag(f.formel)).toEqual([]);
  });

  it("unterkunftKosten sans prix rend « Preis pro Nacht unbekannt », et c'est une clef", () => {
    const u = unterkunftKosten({ naechte: 4, preisProNachtEuro: null });
    expect(u.formel).toBe("Preis pro Nacht unbekannt");
    expect(ohneEintrag(u.formel)).toEqual([]);
  });

  it("ersparnisRechnen sans les deux cotes rend sa phrase, et c'est une clef", () => {
    const e = ersparnisRechnen({ fahrtEuro: null, unterkunftEuro: null });
    expect(e.formel).toBe("Fahrt oder Unterkunft unbekannt");
    expect(ohneEintrag(e.formel)).toEqual([]);
  });

  it("fahrzeugEffizienz sans panne rend « keine Panne », et c'est une clef", () => {
    const e = fahrzeugEffizienz({ id: "p-sim5-fz-1" },
      { periodeTage: 30, einsatzTage: 20, pannen: 0 });
    const grund = e.punkte.map((p) => p.grund).find((g) => g === "keine Panne");
    expect(grund, "le critere « aucune panne » n'est pas joue").toBe("keine Panne");
    expect(ohneEintrag(grund)).toEqual([]);
  });
});
