// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU MODÈLE (lignes → SiPla)
//
//  Le SiPla de ce banc est inventé (siplaFixture.js). Chaque essai porte un
//  piège rencontré à la lecture des plans réels :
//  ① l'en-tête et les deux éditions du formulaire ;
//  ② les trois sortes d'Arbeitsstelle de l'Abschnitt 1 ;
//  ③ la mesure cochée, voie par voie ;
//  ④ les km : von > bis, deux tronçons, texte libre ;
//  ⑤ les tableaux 2.8 / 2.9 : la colonne se lit à son en-tête ;
//  ⑥ ce qui manque se dit, rien ne se devine.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell, zahl, zellen } from "../siplaModell.js";
import { abschnitt1, arbeitsgleis, kopf, nachbargleis, reihe, schulfall, seite, tabellen28und29, texte, z } from "./siplaFixture.js";

const codes = (m) => m.hinweise.map((h) => (h.gleis ? `${h.code}:${h.gleis}` : h.code));

describe("① l'en-tête", () => {
  it("numéro, validité, date d'entrée, édition 2.0", () => {
    const m = siplaModell(schulfall());
    expect(m.kopf).toEqual({
      nummer: "XX9-26-00001", betra: null,
      inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" },
      eingang: "02.03.2026", ausgabe: "2.0",
    });
    expect(m.hinweise).toEqual([]);
  });

  it("édition 2023 et numéro de Betra", () => {
    const m = siplaModell(schulfall({ kopf: { ausgabe: "2023", betra: "B-123456" } }));
    expect(m.kopf.ausgabe).toBe("2023");
    expect(m.kopf.betra).toBe("B-123456");
  });

  it("un PDF qui n'est pas un Sicherungsplan : dit, pas interprété", () => {
    const m = siplaModell([seite(1, [z("Rechnung Nr. 4711"), z("Betrag  |  100,00")])]);
    expect(m.kopf.nummer).toBeNull();
    expect(codes(m)).toEqual(["kein_sicherungsplan"]);
    expect(m.gleise).toEqual([]);
  });
});

describe("② l'Abschnitt 1 : trois sortes d'Arbeitsstelle", () => {
  it("kontinuierlich wandernd : progression et longueur de la zone mobile", () => {
    const [a] = siplaModell(schulfall()).abschnitte1;
    expect(a).toMatchObject({
      art: "wandernd", fortschrittMProStd: 300, laengeM: 60, ort: "freie_strecke", nebenDemGleis: false,
      kmVon: 12.4, kmBis: 13, arbeiten: "Gleismessung (Banc)", beschaeftigte: "2",
      raeumzeitText: "gesperrt", raeumzeitS: null,
      maschinen: [{ anzahl: 1, maschine: "Messwagen", dbA: 0 }],
    });
    expect(a.gleis).toBe("Richtungsgleis zwischen den Signalen 11A und 22B");
  });

  it("feste Arbeitsstelle en gare, Räumzeit chiffrée", () => {
    const [a] = siplaModell(schulfall({ abschnitt1: { art: "fest", laengeM: "15,00", raeumzeit: "5 s", bahnhof: true } })).abschnitte1;
    expect(a).toMatchObject({
      art: "fest", laengeM: 15, ort: "bahnhof", betriebsstelle: "Musterstadt Hbf", raeumzeitS: 5,
      gleis: "Gleis 7 von A-Sig 7P bis A-Sig 7N", kmVon: 12.4, kmBis: 13,
    });
  });

  it("punktuelle Arbeitsstelle : la liste des points, la longueur seulement si elle est la même partout", () => {
    const punkte = [["12,450", "10", "30", "Zugang Nord"], ["12,700", "10", "45"], ["12,950", "10", "30"]];
    const [a] = siplaModell(schulfall({ abschnitt1: { art: "punktuell", punkte } })).abschnitte1;
    expect(a.art).toBe("punktuell");
    expect(a.punkte).toEqual([
      { km: 12.45, laengeM: 10, dauerMin: 30, weg: "Zugang Nord" },
      { km: 12.7, laengeM: 10, dauerMin: 45, weg: null },
      { km: 12.95, laengeM: 10, dauerMin: 30, weg: null },
    ]);
    expect(a.laengeM).toBe(10);
    const [b] = siplaModell(schulfall({ abschnitt1: { art: "punktuell", punkte: [["12,450", "10", "30"], ["12,700", "25", "45"]] } })).abschnitte1;
    expect(b.laengeM).toBeNull();
  });

  it("deux Abschnitt 1 (deux entreprises) : les deux sont gardés", () => {
    const seiten = schulfall();
    seiten.splice(1, 0, seite(9, abschnitt1({ art: "fest", laengeM: "15,00" })));
    const m = siplaModell(seiten);
    expect(m.abschnitte1.map((a) => a.art)).toEqual(["wandernd", "fest"]);
  });
});

describe("③ la mesure cochée, voie par voie", () => {
  it("les voies se comptent dans l'ordre d'apparition, chacune avec sa mesure", () => {
    const m = siplaModell(schulfall());
    expect(m.gleise.map((g) => [g.art, g.nr, g.massnahme])).toEqual([["agl", 1, 1], ["ngl", 1, 5], ["ngl", 2, 1]]);
    expect(m.gleise[1].name).toBe("9999-2, von Beispielheim nach Musterstadt");
    expect(m.gleise[1].lage).toBe("im_gesperrten_agl");
    expect(m.sicherungsunternehmen).toBe("Banc Sicherung GmbH, Teststraße 1, 00000 Musterstadt");
  });

  it("Arbeitsgleis à circulation avec la sous-case « höchstens 20 km/h »", () => {
    const m = siplaModell(schulfall({ agl: { massnahme: 2, hoechstens20: true } }));
    expect(m.gleise[0]).toMatchObject({ massnahme: 2, unter: { hoechstens20: true } });
  });

  it("la mesure 8 n'a pas de case en début de ligne : elle se lit à la ligne suivante", () => {
    const m = siplaModell(schulfall({ ngl1: { massnahme: 8 } }));
    expect(m.gleise[1].massnahme).toBe(8);
  });

  it("deux mesures cochées, ou aucune : pas de choix à la place de la BzS", () => {
    const zwei = siplaModell(schulfall({ ngl1: { massnahme: [2, 5] } }));
    expect(zwei.gleise[1].massnahme).toBeNull();
    expect(zwei.gleise[1].angekreuzt).toEqual([2, 5]);
    expect(codes(zwei)).toContain("mehrere_massnahmen_angekreuzt:ngl1");
    const keine = siplaModell(schulfall({ ngl1: { massnahme: 0 } }));
    expect(codes(keine)).toContain("keine_massnahme_angekreuzt:ngl1");
  });

  it("un bloc de voie enjambe un saut de page : l'en-tête et le pied de page n'y entrent pas", () => {
    const block = nachbargleis();
    const seiten = [
      seite(1, [...kopf(), ...abschnitt1()]),
      seite(2, [...arbeitsgleis(), ...block.slice(0, 8), z("Seite 2  |  Gültig ab: 01.05.2026")]),
      seite(3, [z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTTEST001"), z("Sicherungsplan Nr. XX9-26-00001 zu Betra Nr."), ...block.slice(8)]),
    ];
    const m = siplaModell(seiten);
    expect(m.gleise).toHaveLength(2);
    expect(m.gleise[1].massnahme).toBe(5);
  });

  it("« Es ist kein Nachbargleis vorhanden »", () => {
    const m = siplaModell([seite(1, [...kopf(), ...abschnitt1(), ...arbeitsgleis(), z("Es ist kein Nachbargleis vorhanden")])]);
    expect(m.keinNachbargleis).toBe(true);
    expect(m.keinArbeitsgleis).toBe(false);
    expect(m.gleise.map((g) => g.art)).toEqual(["agl"]);
  });
});

describe("④ les km", () => {
  it("von > bis est gardé tel qu'écrit (c'est regeln.js qui ordonne)", () => {
    const m = siplaModell(schulfall({ ngl1: { km: "von km 13,000 bis km 12,400" } }));
    expect(m.gleise[1]).toMatchObject({ kmVon: 13, kmBis: 12.4 });
  });

  it("deux tronçons, « Km » en capitale et « bis » oublié : la zone va d'un extrême à l'autre, et c'est signalé", () => {
    const m = siplaModell(schulfall({ ngl1: { km: "Bf Musterstadt Km 12,400 - Km 12,650 und Strecke 9999 von km 12,650 km 13,000" } }));
    expect(m.gleise[1]).toMatchObject({ kmVon: 12.4, kmBis: 13 });
    expect(codes(m)).toContain("km_mehrere_abschnitte:ngl1");
  });

  it("pas de km lisible sur une voie en mesure 5 : null et signalé", () => {
    const m = siplaModell(schulfall({ ngl1: { km: "gesamter Bahnhof" } }));
    expect(m.gleise[1].kmVon).toBeNull();
    expect(m.gleise[1].kmText).toBe("gesamter Bahnhof");
    expect(codes(m)).toContain("km_fehlt:ngl1");
  });
});

describe("⑤ les tableaux 2.8 et 2.9", () => {
  it("la valeur suit l'EN-TÊTE de colonne : 2.9 range les voies autrement que 2.8", () => {
    const m = siplaModell(schulfall());
    expect(m.gleise.map((g) => [g.vZulKmh, g.vArbeitKmh, g.fahrten])).toEqual([[120, 0, false], [120, 110, true], [80, 0, false]]);
  });

  it("vitesse de 2.9 absente sur une voie en mesure 5 : signalé, jamais remplacé par vzul", () => {
    const m = siplaModell(schulfall({ tabellen: { v: { agl1: 0, ngl2: 0 } } }));
    expect(m.gleise[1].vArbeitKmh).toBeNull();
    expect(m.gleise[1].vZulKmh).toBe(120);
    expect(codes(m)).toContain("geschwindigkeit_2_9_fehlt:ngl1");
  });

  it("le tableau 3.1 signé, quand il existe, est relu colonne par colonne", () => {
    const seiten = schulfall();
    seiten.splice(4, 0, seite(6, [
      z("Angaben des für die Sicherungsplanung Verantwortlichen zu Punkt 3.1 auf vorhergehender Seite"),
      ...tabellen28und29({ spalten28: [["agl1", 250], ["ngl1", 400]], spalten29: [], vzul: {}, v: {}, fahrten: {} }).slice(1, 2),
      reihe("Sperrung", [[250, "Ja"], [400, "Nein"]]),
      reihe("Feste Absperrung", [[400, "Nein"]]),
      reihe("Sicherheitszuschlag [s] 1)", [[250, "entfällt"], [400, "25"]]),
      reihe("Annäherungsstrecke [m]", [[250, "entfällt"], [400, "840"]]),
      reihe("Ro 5", [[250, "Nein"], [400, "Ja"]]),
    ], { drehung: 270 }));
    const m = siplaModell(seiten);
    expect(m.tabelle31.agl1).toEqual({ sperrung: "Ja", zuschlag: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein" });
    expect(m.tabelle31.ngl1).toEqual({ sperrung: "Nein", festeAbsperrung: "Nein", zuschlag: "25", annaeherungsstrecke: "840", signal: "Ja" });
  });
});

describe("⑥ les textes de la BzS et les annexes", () => {
  it("2.10 à 2.16, sans les lignes de suite du libellé", () => {
    const m = siplaModell(schulfall({ texte: { t214: "Standort der Posten in der Planung kennzeichnen.", t216: "- Die aktuelle Betra ist zu beachten." } }));
    expect(m.texte["2.10"]).toBe("Feldseitig, außerhalb des Gefahrenbereichs.");
    expect(m.texte["2.11"]).toBe("Gleise sind zum Überqueren zu sperren.");
    expect(m.texte["2.14"]).toBe("Standort der Posten in der Planung kennzeichnen.");
    expect(m.texte["2.16"]).toBe("- Die aktuelle Betra ist zu beachten.");
  });

  it("la lecture du formulaire s'arrête à la première annexe ; l'annexe est seulement comptée", () => {
    const m = siplaModell(schulfall());
    expect(m.anlagen).toEqual([{ seite: 5, zu: "Abschnitt 1", bilder: 1, pfade: 0, drehung: 0 }]);
  });

  it("plan stoppé après l'Abschnitt 2 : ni Abschnitt 3 ni tableau 3.1", () => {
    const m = siplaModell(schulfall());
    expect(m.abschnitt3).toBeNull();
    expect(m.tabelle31).toBeNull();
  });
});

describe("les deux petits outils", () => {
  it("zahl : virgule allemande, point des milliers, sinon null", () => {
    expect(zahl("15,00")).toBe(15);
    expect(zahl("1.234,50")).toBe(1234.5);
    expect(zahl("2 Ma / 1 Trupp")).toBeNull();
    expect(zahl("gesperrt")).toBeNull();
    expect(zahl(null)).toBeNull();
  });

  it("zellen : deux morceaux voisins font une cellule, un grand blanc en fait deux", () => {
    const zeile = { teile: [{ x0: 88, x1: 94, text: "v" }, { x0: 94, x1: 103, text: "zul" }, { x0: 106, x1: 134, text: "[km/h]" }, { x0: 245, x1: 262, text: "100" }] };
    expect(zellen(zeile).map((c) => c.text)).toEqual(["vzul [km/h]", "100"]);
  });

  it("des textes de Abschnitt 2 seuls ne créent aucune voie", () => {
    expect(siplaModell([seite(1, [...kopf(), ...texte()])]).gleise).toEqual([]);
  });
});
