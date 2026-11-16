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

  it("en-tête sans Betra : le numéro cité dans l'Abschnitt 1.4 est repris, écrit d'une seule façon", () => {
    const mit = (text) => { const s = schulfall(); for (const seite of s) { const i = seite.zeilen.findIndex((x) => /^1\.4 Dauer der Arbeiten/.test(x.text)); if (i >= 0) seite.zeilen[i + 2].text += text; } return siplaModell(s); };
    const m = mit(", Betra F75 1332 26, Arbeiten an einzelnen Tagen");
    expect(m.kopf.betra).toBe("F 751332-26");
    expect(m.kopf.betraQuelle).toBe("abschnitt_1_4");
    // deux numéros différents : aucun n'est choisi
    expect(mit(", Betra F 75133226 und Betra F 75133327").kopf.betra).toBeNull();
    // « Arbeiten nach Betra », sans numéro : rien
    expect(mit(", Arbeiten nach Betra").kopf.betra).toBeNull();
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

// ============================================================
//  16.11.2026 · ⑦ `mitLesung` : où chaque rubrique a été lue, et la lecture
//  plus profonde (sens, Ausschlusskriterien, durée par voie, Betriebsstellen).
//  Les pages sont fabriquées ICI : le tableau du formulaire porte la colonne
//  « Ausschlusskriterium » à droite (titres centrés, cases à gauche des libellés).
// ============================================================
import { betriebsstellenLesen, kaestchenDerZeile, zeitraeumeLesen, SICHERHEIT } from "../siplaModell.js";
import { zeilenBilden } from "../siplaLesen.js";

/** Une ligne de morceaux posés à la main : [[x0, texte], …]. */
const zx = (...stuecke) => zeilenBilden(stuecke.map(([x0, text]) => ({ x0, x1: x0 + text.length * 4, ym: 0, text })))[0];
/** Bloc 2.1 tel que le vrai formulaire le pose : mesures à x 61, critères à x 317. */
function arbeitsgleisTief({ massnahme = 4, kriterien = { 1: "X", 2: "X", 3: "X" }, unklar = {}, dauer = "09.03.2026 / 22:00 Uhr - 10.03.2026 / 05:00 Uhr, Nachtschicht" } = {}) {
  const k = (n) => `[${unklar[n] ? "?" : n === massnahme ? "X" : " "}]`;
  const kr = (n) => `[${kriterien[n] || " "}]`;
  return [
    z("Arbeitsgleis (Freie Strecke von/nach; Bahnhof Gleis Nr.): 9999-1, von Musterstadt nach Beispielheim"),
    z("Lage der Arbeitsstelle (km von/bis):"),
    z("von km 12,400 bis km 13,000"),
    z("Dauer der Arbeiten (am/von - bis, Datum, Uhrzeit):"),
    ...(dauer == null ? [] : [z(dauer)]),
    zx([137, "Sicherungsmaßnahme"], [403, "Ausschlusskriterium"]),
    zx([54, "1"], [61, k(1)], [73, "es finden keine Fahrten statt"], [317, kr(1)], [329, "Baustellenspezifische Gründe"]),
    zx([54, "2"], [61, k(2)], [73, "es finden Fahrten im Arbeitsgleis statt"], [317, kr(2)], [329, "Belastung des Fahrdienstleiters"]),
    zx([75, "[ ]"], [86, "Warnung mittels ATWS/Sipo"]),
    zx([54, "3"], [61, k(3)], [73, "ATWS und Überwachungsposten"], [317, kr(3)], [329, "tGefährdung größer tBauzeit"]),
    zx([54, "4"], [61, k(4)], [73, "Sicherungsposten mit Handschalter"], [317, "[ ]"], [329, "Baustellenspezifische Gründe"]),
    zx([54, "6"], [61, "[ ]"], [73, "persönliches Warngerät"], [317, "[X]"], [329, "persönliche Warnung (derzeit nicht zugelassen)"]),
  ];
}
function tiefPlan(agl = {}, tabellen = {}) {
  return [
    seite(1, [...kopf(), ...abschnitt1({ art: "fest", laengeM: "15,00" })]),
    seite(2, [z("2.1 Sicherungsmaßnahmen vor Fahrten im Arbeitsgleis:"), ...arbeitsgleisTief(agl), z("2.2 Sicherungsmaßnahmen vor Fahrten im Nachbargleis:"), ...nachbargleis(), z("2.3 Durchführung der Sicherungsmaßnahme"), z("Banc Sicherung GmbH")]),
    seite(3, tabellen28und29({
      spalten28: [["agl1", 250], ["ngl1", 400]], spalten29: [["agl1", 250], ["ngl1", 400]],
      vzul: { agl1: 120, ngl1: 120 }, v: { agl1: 0, ngl1: 110 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden" }, ...tabellen,
    })),
  ];
}

describe("⑦ mitLesung : la lecture rendue évidente", () => {
  it("sans l'option, le modèle est exactement celui d'avant (aucun champ neuf)", () => {
    const ohne = siplaModell(schulfall());
    expect("lesung" in ohne).toBe(false);
    const { lesung, ...rest } = siplaModell(schulfall(), { mitLesung: true });
    expect(rest).toStrictEqual(ohne);
    expect(lesung.version).toBe(1);
  });

  it("page et certitude par rubrique : en-tête p. 1, mesure p. 2, vitesses p. 3 ; ce qui manque se dit", () => {
    const { lesung } = siplaModell(tiefPlan(), { mitLesung: true });
    expect(lesung.felder["kopf.nummer"]).toEqual({ seite: 1, sicherheit: SICHERHEIT.SICHER });
    expect(lesung.felder["kopf.betra"]).toEqual({ seite: 1, sicherheit: SICHERHEIT.FEHLT });
    expect(lesung.felder["gleise.agl1.massnahme"]).toEqual({ seite: 2, sicherheit: "sicher" });
    expect(lesung.felder["gleise.ngl1.vArbeitKmh"]).toEqual({ seite: 3, sicherheit: "sicher" });
    expect(lesung.felder["gleise.ngl1.fahrten"]).toEqual({ seite: 3, sicherheit: "sicher" });
    expect(lesung.felder["abschnitte1.0.raeumzeitS"]).toEqual({ seite: 1, sicherheit: "sicher" });
  });

  it("une case douteuse dans la colonne des mesures rend la mesure « unsicher » et se montre", () => {
    const { lesung, gleise } = siplaModell(tiefPlan({ massnahme: 4, unklar: { 3: true } }), { mitLesung: true });
    expect(gleise[0].massnahme).toBe(4);
    expect(lesung.felder["gleise.agl1.massnahme"].sicherheit).toBe("unsicher");
    expect(lesung.unklar).toHaveLength(1);
    expect(lesung.unklar[0]).toMatchObject({ seite: 2, bereich: "agl1" });
    expect(lesung.unklar[0].zeile).toMatch(/^3 \[\?\] ATWS/);
  });

  it("le sens : « Ja, aus beiden » est lu ; un autre « Ja … » ne l'est pas et se dit", () => {
    expect(siplaModell(tiefPlan(), { mitLesung: true }).lesung.gleise.ngl1).toMatchObject({ richtung: "beide", fahrtenText: "Ja, aus beiden" });
    const { lesung } = siplaModell(tiefPlan({}, { fahrten: { agl1: "Nein", ngl1: "Ja, Richtung Ost" } }), { mitLesung: true });
    expect(lesung.gleise.ngl1.richtung).toBeNull();
    expect(lesung.felder["gleise.ngl1.richtung"].sicherheit).toBe("unsicher");
    expect(lesung.hinweise).toContainEqual({ code: "lesung_fahrtrichtung_nicht_lesbar", gleis: "ngl1", text: "Ja, Richtung Ost" });
    expect(lesung.gleise.agl1.richtung).toBeNull();
    expect(lesung.felder["gleise.agl1.richtung"]).toBeUndefined();
  });

  it("les Ausschlusskriterien : rattachés à la mesure au-dessus, la case « persönliche Warnung » marquée", () => {
    const { lesung } = siplaModell(tiefPlan(), { mitLesung: true });
    const a = lesung.gleise.agl1.ausschluss;
    expect(a.gelesen).toBe(true);
    expect(a.angekreuzt.map((e) => [e.massnahme, e.kriterium, e.seite])).toEqual([
      [1, "Baustellenspezifische Gründe", 2], [2, "Belastung des Fahrdienstleiters", 2], [3, "tGefährdung größer tBauzeit", 2],
      [6, "persönliche Warnung (derzeit nicht zugelassen)", 2],
    ]);
    expect(a.angekreuzt[3].immer).toBe(true);
    expect(lesung.hinweise.map((h) => h.code)).not.toContain("lesung_ausschluss_begruendung_fehlt");
    // Le bloc 2.2 du fixture n'a pas l'en-tête de colonne : rien n'est lu, rien n'est deviné.
    expect(lesung.gleise.ngl1.ausschluss).toEqual({ gelesen: false, angekreuzt: [], unklar: [] });
  });

  it("hiérarchie : une mesure plus haute sans critère coché se signale ; une case de critère douteuse aussi", () => {
    const { lesung } = siplaModell(tiefPlan({ kriterien: { 1: "X", 2: "?" } }), { mitLesung: true });
    expect(lesung.gleise.agl1.ausschluss.unklar).toEqual([{ massnahme: 2, kriterium: "Belastung des Fahrdienstleiters", seite: 2 }]);
    expect(lesung.hinweise).toContainEqual({ code: "lesung_ausschluss_unklar", gleis: "agl1", anzahl: 1 });
    expect(lesung.hinweise).toContainEqual({ code: "lesung_ausschluss_begruendung_fehlt", gleis: "agl1", massnahme: 4, ohne: [2, 3] });
  });

  it("la durée par voie : intervalle et reste ; ligne vide ou illisible se dit", () => {
    const { lesung } = siplaModell(tiefPlan(), { mitLesung: true });
    expect(lesung.gleise.agl1.dauer).toEqual({
      text: "09.03.2026 / 22:00 Uhr - 10.03.2026 / 05:00 Uhr, Nachtschicht",
      zeiten: [{ von: { datum: "09.03.2026", uhrzeit: "22:00" }, bis: { datum: "10.03.2026", uhrzeit: "05:00" } }], zusatz: "Nachtschicht",
    });
    expect(lesung.abschnitte1[0].dauer.zeiten).toHaveLength(1);
    expect(siplaModell(tiefPlan({ dauer: null }), { mitLesung: true }).lesung.hinweise).toContainEqual({ code: "lesung_dauer_leer", gleis: "agl1" });
    const krumm = siplaModell(tiefPlan({ dauer: "ab Montag nachts" }), { mitLesung: true }).lesung;
    expect(krumm.hinweise).toContainEqual({ code: "lesung_dauer_nicht_lesbar", gleis: "agl1" });
    expect(krumm.felder["gleise.agl1.dauer"].sicherheit).toBe("unsicher");
  });

  it("les Betriebsstellen qui bornent la voie (« von … nach … ») ; autre forme : null", () => {
    expect(siplaModell(tiefPlan(), { mitLesung: true }).lesung.gleise.agl1.betriebsstellen).toEqual({ streckeNr: "9999-1", von: "Musterstadt", nach: "Beispielheim" });
    expect(betriebsstellenLesen("Gleis 7")).toBeNull();
  });

  it("outils : cases d'une ligne (morceau seul ou noyé dans le texte), intervalles", () => {
    expect(kaestchenDerZeile(z("5 [X] Benachrichtigung [ ] Gleis im Bahnhof")).map((k) => [k.an, k.text])).toEqual([[true, "Benachrichtigung"], [false, "Gleis im Bahnhof"]]);
    expect(zeitraeumeLesen("")).toBeNull();
    expect(zeitraeumeLesen("01.01.2026 / 08:00 Uhr - 01.01.2026 / 16:00 Uhr; 02.01.2026 / 08:00 Uhr - 02.01.2026 / 16:00 Uhr").zeiten).toHaveLength(2);
  });
});
