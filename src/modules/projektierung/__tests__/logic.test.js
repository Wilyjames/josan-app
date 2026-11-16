// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA PLANIFICATION
//
//  Du SiPla inventé (siplaFixture.js) à la Projektierung : le tableau 3.1,
//  les textes de l'Abschnitt 3, la feuille, le nombre de Warngeber et les
//  contrôles. Les trois réponses du propriétaire du 16.11.2026 y sont
//  vérifiées : vitesse lue au plan, Zuschlag 25, Warngeber tous les 30 ou 27 m.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { arbeitsstelle, planen, vonNach } from "../logic.js";
import { pruefen } from "../pruefungen.js";
import { hinweisArt } from "../dossier.js";
import { warngeberAnzahl } from "../regeln.js";
import { schulfall } from "./siplaFixture.js";

const codes = (liste) => liste.map((h) => h.code);

describe("① du SiPla à la Projektierung, d'un trait", () => {
  const plan = planen(siplaModell(schulfall()));

  it("le tableau 3.1 : une colonne par voie, dans l'ordre du plan", () => {
    expect(plan.projektierungNoetig).toBe(true);
    expect(plan.tabelle31).toEqual([
      { gleis: "agl1", name: "9999-1, von Musterstadt nach Beispielheim", sperrung: "Ja", festeAbsperrung: "gestrichen",
        raeumzeit: "entfällt", zuschlag: "entfällt", frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein", arbeitsunterbrechung: "Nein" },
      { gleis: "ngl1", name: "9999-2, von Beispielheim nach Musterstadt", sperrung: "Nein", festeAbsperrung: "Nein",
        raeumzeit: null, zuschlag: 25, frist: 25, annaeherungsstrecke: 840, signal: "Ja", arbeitsunterbrechung: "Nein" },
      // Sur une voie voisine, la ligne « Räumzeit » reste vide dans les plans signés.
      { gleis: "ngl2", name: "9998-1, von Musterstadt nach Dorfhausen", sperrung: "Ja", festeAbsperrung: "Nein",
        raeumzeit: null, zuschlag: "entfällt", frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein", arbeitsunterbrechung: "Nein" },
    ]);
  });

  it("l'Abschnitt 3 : 3.4 reprend 2.10 et 3.8 reprend 2.11, caractère pour caractère", () => {
    expect(plan.abschnitt3).toMatchObject({
      "3.1": "siehe Tabelle nach Punkt 3.8", "3.2": "entfällt",
      "3.4": "Feldseitig, außerhalb des Gefahrenbereichs.", "3.5": "Siehe Projektierung", "3.6": "entfällt", "3.7": "",
      "3.8": "Gleise sind zum Überqueren zu sperren.", anlagen: "Projektierung ATWS", anlage9: true, signalZeile: "Ro 5",
    });
  });

  it("la feuille : 110 km/h → 840 m de chaque côté de 12,400–13,000", () => {
    expect(plan.blaetter).toHaveLength(1);
    const [b] = plan.blaetter;
    expect(b).toMatchObject({
      sicherungsplanNr: "XX9-26-00001", schutzgleise: ["9999-2, von Beispielheim nach Musterstadt"],
      ausdehnungM: 600, zuschlagS: 25, fristS: 25, raeumzeitS: 0,
      links: { km: 12.4, annaeherungsstreckeM: 840, beginnKm: 11.56 },
      rechts: { km: 13, annaeherungsstreckeM: 840, beginnKm: 13.84 },
      auftragsort: "Freie Strecke", vonNach: ["11A", "22B"], wanderndeBaustelle: true,
      einschaltung: "HFE", warnsignal: "WA2", warnsignalpegelDbA: 120,
      roteZeile: "Punktuelle Warnung im Arbeitsbereich 60 m",
      warngeber: { jeRichtung: 1, gesamt: 2, abstandM: 30 },
    });
    expect(b.gueltigVom).toEqual({ datum: "09.03.2026", uhrzeit: "08:00" });
    expect(b).toMatchObject({ verfahren: "handschalter", einschaltArt: "handschalter", blattArt: "warnsystem", quelle: "DGUV Regel 101-024, Anhang 4.1" });
    // 110 km/h pendant les travaux sous 120 km/h autorisés : une seule alerte,
    // celle qui demande si la vitesse réduite vaut sur toute l'approche.
    expect(plan.hinweise.filter((h) => hinweisArt(h.code) !== "info")).toEqual([{ code: "la_annaeherung_pruefen", gleis: "ngl1" }]);
    // Le reste se lit sans rien demander : la figure officielle de pose compte un Warngeber de
    // plus que la règle de la maison, aucune marque de système n'est choisie, et les rappels
    // des voies fermées (la Betra décide des Sh 2) et de la traversée des voies.
    expect([...new Set(plan.hinweise.filter((h) => hinweisArt(h.code) === "info").map((h) => h.code))].sort()).toEqual([
      "sh2_aufstellung_nach_betra", "sh2_sperrgrenzen_aus_betra", "system_ohne_grenzen_geprueft", "warngeber_aufstellregel_mehr", "weg_gleisquerung_frist_20",
    ]);
  });

  it("édition 2023 : la ligne du signal s'appelle « Wa 2 »", () => {
    expect(planen(siplaModell(schulfall({ kopf: { ausgabe: "2023" } }))).abschnitt3.signalZeile).toBe("Wa 2");
  });
});

describe("② quand il n'y a pas de Projektierung à faire", () => {
  it("toutes les voies voisines en UV-Sperrung : tableau 3.1 rempli, aucune feuille, 3.5 vide", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 1 } })));
    expect(plan.projektierungNoetig).toBe(false);
    expect(plan.blaetter).toEqual([]);
    expect(plan.abschnitt3["3.5"]).toBe("");
    expect(plan.abschnitt3.anlagen).toBe("");
    expect(plan.tabelle31.map((s) => s.sperrung)).toEqual(["Ja", "Ja", "Ja"]);
  });

  it("Absperrposten (mesure 8) : la phrase de 3.7, pas de feuille", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 8 } })));
    expect(plan.projektierungNoetig).toBe(false);
    expect(plan.abschnitt3["3.7"]).toBe("Asp mit direktem Zugriff auf die Versicherten");
  });

  it("ATWS (mesure 4) : la feuille sort avec la détection technique, et la colonne se signale sans modèle signé", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 4 } })));
    expect(plan.tabelle31[1]).toMatchObject({ gleis: "ngl1", sperrung: "Nein", festeAbsperrung: "Nein", frist: 25, annaeherungsstrecke: 840, signal: "Ja" });
    expect(plan.hinweise).toContainEqual({ code: "tabelle31_ohne_vorbild", gleis: "ngl1" });
    expect(plan.blaetter).toHaveLength(1);
    expect(plan.blaetter[0]).toMatchObject({ verfahren: "atws", einschaltArt: "technisch", einschaltung: "TD" });
  });

  it("mesure que le module ne calcule pas (persönliches Warngerät, mesure 7) : la colonne porte l'erreur, rien n'est inventé", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 7 } })));
    expect(plan.tabelle31[1]).toMatchObject({ gleis: "ngl1", fehler: "persoenliches_warngeraet_nicht_zugelassen" });
    expect(plan.hinweise).toContainEqual({ code: "persoenliches_warngeraet_nicht_zugelassen", gleis: "ngl1" });
    expect(plan.blaetter).toEqual([]);
  });
});

describe("③ ce qui manque arrête la feuille", () => {
  it("vitesse de 2.9 absente : pas de feuille, et jamais la vzul à sa place", () => {
    const plan = planen(siplaModell(schulfall({ tabellen: { v: { agl1: 0, ngl2: 0 } } })));
    expect(plan.blaetter).toEqual([]);
    expect(codes(plan.hinweise)).toContain("geschwindigkeit_2_9_fehlt");
    expect(codes(plan.hinweise)).toContain("geschwindigkeit_fehlt");
  });

  it("km illisible : pas de feuille", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { km: "gesamter Bahnhof" } })));
    expect(plan.blaetter).toEqual([]);
    expect(codes(plan.hinweise)).toContain("km_fehlt");
  });
});

describe("④ le nombre de Warngeber : un tous les 30 m, ou tous les 27 m", () => {
  it("les deux cas signés : 60 m à 30 m → 1 + 1 ; 400 m à 27 m → 7 + 7", () => {
    expect(warngeberAnzahl(60, 30)).toEqual({ gesamt: 2, jeRichtung: 1, abstandM: 30, abdeckungM: 60 });
    expect(warngeberAnzahl(400, 27)).toEqual({ gesamt: 14, jeRichtung: 7, abstandM: 27, abdeckungM: 378 });
  });

  it("jamais moins d'un par direction, toujours un nombre pair", () => {
    expect(warngeberAnzahl(10).gesamt).toBe(2);
    expect(warngeberAnzahl(0).gesamt).toBe(2);
    expect(warngeberAnzahl(100, 30)).toMatchObject({ gesamt: 4, jeRichtung: 2 });
  });

  it("sans longueur ou sans écart : erreur nommée", () => {
    expect(warngeberAnzahl(undefined).fehler).toBe("laenge_fehlt");
    expect(warngeberAnzahl(60, 0).fehler).toBe("abstand_fehlt");
  });

  it("une zone de 400 m à 27 m : 7 + 7 sur la feuille, et le calcul est annoncé", () => {
    const plan = planen(siplaModell(schulfall({ abschnitt1: { laengeM: "400,00" } })), { abstandWarngeberM: 27 });
    expect(plan.blaetter[0].warngeber).toMatchObject({ jeRichtung: 7, gesamt: 14, abstandM: 27 });
    expect(plan.hinweise).toContainEqual({ code: "warngeber_berechnet", laengeM: 400, abstandM: 27, gesamt: 14 });
  });
});

describe("⑤ l'Arbeitsstelle et « Von und Nach »", () => {
  it("fest, wandernd, punktuell : la remarque et la ligne rouge", () => {
    expect(arbeitsstelle([{ art: "fest", laengeM: 15 }])).toMatchObject({ art: "fest", wandernd: false, rot: "Länge der festen Arbeitsstelle: 15 m" });
    expect(arbeitsstelle([{ art: "wandernd", laengeM: 200 }, { art: "fest", laengeM: 15 }]).rot)
      .toBe("Punktuelle Warnung im Arbeitsbereich\nArbeitsstelle wandernd 200 m, Länge der festen Arbeitsstelle: 15 m");
    const p = arbeitsstelle([{ art: "punktuell", laengeM: 10, punkte: [{}, {}, {}] }]);
    expect(p).toMatchObject({ art: "punktuell", wandernd: true, laengeM: 10 });
    expect(p.bemerkung).toMatch(/^punktuelle Arbeitsstelle \(3 Arbeitsorte\)/);
    expect(arbeitsstelle([])).toMatchObject({ art: null, laengeM: null, bemerkung: null });
  });

  it("les bornes se lisent dans le libellé de 1.3, sous quatre écritures", () => {
    expect(vonNach("Gleis 7 von A-Sig 7P bis A-Sig 7N")).toEqual(["A-Sig 7P", "A-Sig 7N"]);
    expect(vonNach("Richtungsgleis zwischen den Signalen 11A und 22B")).toEqual(["11A", "22B"]);
    expect(vonNach("Gl. 2 v. Bf-A n. Bf-B")).toEqual(["Bf-A", "Bf-B"]);
    expect(vonNach("Gleis von Musterstadt nach Beispielheim (Ri 1)")).toEqual(["Musterstadt", "Beispielheim"]);
    expect(vonNach("Weiche 12")).toBeNull();
  });
});

describe("⑥ les contrôles", () => {
  const mit = (mehr) => codes(pruefen(siplaModell(schulfall(mehr)), { eigenerName: "Banc Sicherung" }));

  it("plan sans piège : aucun contrôle ne sonne", () => {
    expect(mit()).toEqual([]);
  });

  it("une Räumzeit annoncée en 1.5 n'entre pas dans la Frist de la maison : c'est dit", () => {
    expect(mit({ abschnitt1: { raeumzeit: "5 s" } })).toContain("raeumzeit_nicht_in_frist");
  });

  it("« Erhöhung der Sicherheitsfrist » cochée sur la voie avertie", () => {
    expect(mit({ ngl1: { erhoehung: true } })).toContain("erhoehung_sicherheitsfrist_angekreuzt");
  });

  it("une consigne de la BzS en 2.14 ou 2.16 est remise sous les yeux, avec son texte", () => {
    const r = pruefen(siplaModell(schulfall({ texte: { t216: "- Die aktuelle Betra ist zu beachten." } })));
    expect(r).toContainEqual({ code: "vorgabe_beachten", abschnitt: "2.16", text: "- Die aktuelle Betra ist zu beachten." });
  });

  it("une machine plus bruyante que 117 dB(A) couvre le signal de 120", () => {
    expect(mit({ abschnitt1: { maschinen: [["1", "Stopfmaschine", "118"]] } })).toContain("stoerschall_zu_hoch");
    expect(mit({ abschnitt1: { maschinen: [["1", "Stopfmaschine", "117"]] } })).not.toContain("stoerschall_zu_hoch");
  });

  it("un point de travail hors de la plage de km de 1.3", () => {
    expect(mit({ abschnitt1: { art: "punktuell", punkte: [["12,450", "10", "30"], ["13,200", "10", "30"]] } })).toContain("arbeitsort_ausserhalb");
  });

  it("vitesse pendant les travaux au-dessus de la vzul ; mesure 5 sur une voie sans circulation", () => {
    expect(mit({ tabellen: { v: { agl1: 0, ngl1: 140, ngl2: 0 } } })).toContain("geschwindigkeit_ueber_vzul");
    expect(mit({ tabellen: { fahrten: { agl1: "Nein", ngl1: "Nein", ngl2: "Nein" } } })).toContain("warnung_ohne_fahrten");
  });

  it("le plan nomme une autre entreprise de sécurité", () => {
    expect(codes(pruefen(siplaModell(schulfall()), { eigenerName: "Andere Firma" }))).toContain("anderes_sicherungsunternehmen");
  });
});

describe("⑧ le système posé et l'extinction de chaînes", () => {
  const codes = (plan) => plan.hinweise.map((h) => h.code);

  it("chaque feuille d'avertissement porte son système et sa liste de matériel ; sans choix, le profil sans marque", () => {
    const plan = planen(siplaModell(schulfall()));
    expect(plan.blaetter[0].system).toEqual({ id: "generisch", hersteller: null, baureihe: null });
    expect(plan.blaetter[0].stueckliste.warngeber.gesamt).toBe(plan.blaetter[0].warngeber.gesamt);
    expect(codes(plan).filter((c) => c === "system_ohne_grenzen_geprueft")).toHaveLength(1);
  });

  it("un fabricant choisi : son nom sur la feuille, ses limites contrôlées, plus de ligne « sans marque »", () => {
    const plan = planen(siplaModell(schulfall()), { systemProfil: "zoellner_mfw" });
    expect(plan.blaetter[0].system).toMatchObject({ id: "zoellner_mfw", hersteller: "ZÖLLNER Signal GmbH" });
    expect(codes(plan)).not.toContain("system_ohne_grenzen_geprueft");
    expect(codes(plan)).not.toContain("system_profil_unbekannt");
  });

  it("un système inconnu bloque, il n'est jamais remplacé en silence", () => {
    const plan = planen(siplaModell(schulfall()), { systemProfil: "gibt_es_nicht" });
    expect(codes(plan)).toContain("system_profil_unbekannt");
    expect(plan.blaetter[0].stueckliste).toBeNull();
  });

  it("un plan de postes n'a ni système ni liste de matériel", () => {
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 8 } })));
    for (const b of plan.blaetter) { expect(b.system).toBeUndefined(); expect(b.stueckliste).toBeUndefined(); }
    expect(codes(plan)).not.toContain("system_ohne_grenzen_geprueft");
  });

  it("2.12 « entfällt » : 3.6 reste « entfällt », pas d'Anlage 3", () => {
    const plan = planen(siplaModell(schulfall()));
    expect(plan.abschnitt3["3.6"]).toBe("entfällt");
    expect(plan.abschnitt3.anlage3).toBe(false);
    expect(plan.kettenAusschaltung).toMatchObject({ art: "keine", anlage3: false });
  });

  it("2.12 éteint des chaînes : 3.6 attend le texte du planificateur (bloquant), puis le porte ; l'Anlage 3 est due", () => {
    const modell = siplaModell(schulfall({ texte: { t212: "gemäß Bauablaufplan bei den ATWS-Ketten in deren Bereich nicht gearbeitet wird" } }));
    const ohne = planen(modell);
    expect(ohne.abschnitt3["3.6"]).toBeNull();
    expect(ohne.abschnitt3.anlage3).toBe(true);
    expect(codes(ohne)).toEqual(expect.arrayContaining(["ketten_ausschaltung_vorgesehen", "warnbereichsgrenzen_kennzeichnung_fehlt"]));
    const mit = planen(modell, { kennzeichnung36: "Rot-weiße Flatterleine an jeder Warnbereichsgrenze" });
    expect(mit.abschnitt3["3.6"]).toBe("Rot-weiße Flatterleine an jeder Warnbereichsgrenze");
    expect(codes(mit)).not.toContain("warnbereichsgrenzen_kennzeichnung_fehlt");
    expect(mit.kettenAusschaltung.art).toBe("bauablaufplan");
  });

  it("les 150 m du Handschalter en voie non fermée : éteint, la question est posée ; allumé, la distance s'allonge et la question tombe", () => {
    const modell = siplaModell(schulfall({ ngl1: { massnahme: 5 } }));
    const aus = planen(modell);
    const an = planen(modell, { handschalterVerlaengerung: true });
    expect(aus.blaetter[0].einschaltArt).toBe("handschalter");
    expect(an.blaetter[0].links.annaeherungsstreckeM).toBe(aus.blaetter[0].links.annaeherungsstreckeM + 150);
    expect(an.blaetter[0].rechts.annaeherungsstreckeM).toBe(aus.blaetter[0].rechts.annaeherungsstreckeM + 150);
    expect(codes(an)).not.toContain("handschalter_agl_150m_pruefen");
  });
});
