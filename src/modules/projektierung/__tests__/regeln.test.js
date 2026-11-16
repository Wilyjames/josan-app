// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DES RÈGLES
//
//  Les nombres de ce banc viennent des Sicherungspläne signés lus pour
//  docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md. Aucun nom, aucun plan réel :
//  seulement des vitesses, des km et les valeurs que la BzS a acceptées.
//
//  ① Les 20 Annäherungsstrecken du corpus sortent de la formule.
//  ② La mesure cochée décide de la colonne du tableau 3.1.
//  ③ Le Beginn der Annäherungsstrecke se calcule par côté — c'est là que
//     quatre feuilles faites à la main portaient une erreur.
// ============================================================
import { describe, it, expect } from "vitest";
import { annaeherungsstrecke, blaetter, entscheidung, kmZahl, spalte31 } from "../regeln.js";

describe("① Annäherungsstrecke : vitesse de 2.9, palier de 20 km/h, Frist 25 s", () => {
  // [vitesse 2.9, Annäherungsstrecke signée, nombre de plans]
  const corpus = [[60, 420, 6], [80, 560, 2], [100, 700, 1], [110, 840, 5], [140, 980, 3], [150, 1120, 1], [160, 1120, 2]];

  it.each(corpus)("%i km/h → %i m", (v, meter) => {
    expect(annaeherungsstrecke(v).meter).toBe(meter);
  });

  it("le corpus compte bien 20 valeurs", () => {
    expect(corpus.reduce((s, c) => s + c[2], 0)).toBe(20);
  });

  it("sans palier, 110 et 150 donneraient 770 et 1050 : le palier est la règle", () => {
    expect(annaeherungsstrecke(110, 25, { stufeKmh: 10 }).meter).toBe(770);
    expect(annaeherungsstrecke(150, 25, { stufeKmh: 10 }).meter).toBe(1050);
  });

  it("vzul 100 mais 80 pendant les travaux : c'est 80 qui compte (560, pas 700)", () => {
    const gleis = { art: "ngl", massnahme: 5, vZulKmh: 100, vArbeitKmh: 80 };
    expect(spalte31(gleis).annaeherungsstrecke).toBe(560);
  });

  it("ne devine rien : vitesse absente, nulle ou au-delà du tableau officiel (280 km/h)", () => {
    expect(annaeherungsstrecke(undefined).fehler).toBe("geschwindigkeit_fehlt");
    expect(annaeherungsstrecke(0).fehler).toBe("geschwindigkeit_fehlt");
    expect(annaeherungsstrecke(200).meter).toBe(1390);
    expect(annaeherungsstrecke(280).meter).toBe(1950);
    expect(annaeherungsstrecke(281).fehler).toBe("geschwindigkeit_ueber_grenze");
  });
});

describe("② la mesure cochée décide", () => {
  it("Arbeitsgleis sans circulation, ou à 20 km/h au plus : Sperrung, pas de Projektierung", () => {
    expect(entscheidung("agl", 1)).toMatchObject({ projektierung: false, art31: "sperrung" });
    expect(entscheidung("agl", 2, { hoechstens20: true })).toMatchObject({ projektierung: false, art31: "sperrung" });
    expect(spalte31({ art: "agl", massnahme: 1 })).toEqual({
      sperrung: "Ja", festeAbsperrung: "gestrichen", raeumzeit: "entfällt", zuschlag: "entfällt",
      frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein", arbeitsunterbrechung: "Nein",
    });
  });

  it("Nachbargleis : 1 UV-Sperrung, 2 Feste Absperrung, 8 Absperrposten → pas de Projektierung", () => {
    expect(spalte31({ art: "ngl", massnahme: 1 })).toMatchObject({ sperrung: "Ja", festeAbsperrung: "Nein", annaeherungsstrecke: "entfällt" });
    expect(spalte31({ art: "ngl", massnahme: 2 })).toMatchObject({ sperrung: "Nein", festeAbsperrung: "Ja", annaeherungsstrecke: "entfällt" });
    expect(spalte31({ art: "ngl", massnahme: 8 })).toMatchObject({ sperrung: "Nein", festeAbsperrung: "Nein", signal: "Nein" });
    for (const m of [1, 2, 8]) expect(entscheidung("ngl", m).projektierung).toBe(false);
  });

  it("Nachbargleis mesure 5 : la seule qui demande une Projektierung", () => {
    expect(entscheidung("ngl", 5).projektierung).toBe(true);
    expect(spalte31({ art: "ngl", massnahme: 5, vArbeitKmh: 110 })).toEqual({
      sperrung: "Nein", festeAbsperrung: "Nein", raeumzeit: null, zuschlag: 25, frist: 25,
      annaeherungsstrecke: 840, signal: "Ja", arbeitsunterbrechung: "Nein",
    });
  });

  it("case vide, numéro hors catalogue, Arbeitsgleis à circulation sans sous-case : arrêt, pas de règle inventée", () => {
    expect(entscheidung("ngl", 9).fehler).toBe("ngl_massnahme_ohne_regel");
    expect(entscheidung("agl", 8).fehler).toBe("agl_massnahme_ohne_regel");
    expect(entscheidung("ngl", null).fehler).toBe("keine_massnahme_angekreuzt");
    expect(entscheidung("agl", 2).fehler).toBe("agl_massnahme_ohne_regel");
  });
});

describe("③ les feuilles : un Beginn der Annäherungsstrecke par côté", () => {
  const agl = (name, kmVon, kmBis) => ({ art: "agl", name, kmVon, kmBis, massnahme: 1 });
  const uv = (name, kmVon, kmBis) => ({ art: "ngl", name, kmVon, kmBis, massnahme: 1 });
  const m5 = (name, kmVon, kmBis, vArbeitKmh) => ({ art: "ngl", name, kmVon, kmBis, massnahme: 5, vArbeitKmh });

  it("gare, une voie voisine à 60 : 71,440–72,043 → 71,020 et 72,463", () => {
    const r = blaetter([agl("A", "71,440", "72,043"), uv("N1", "72,043", "71,440"), m5("N2", "71,440", "72,043", 60)]);
    expect(r.blaetter).toHaveLength(1);
    expect(r.blaetter[0].links).toMatchObject({ beginnKm: 71.02, annaeherungsstreckeM: 420 });
    expect(r.blaetter[0].rechts).toMatchObject({ beginnKm: 72.463, annaeherungsstreckeM: 420 });
    expect(r.blaetter[0].ausdehnungM).toBe(603);
  });

  it("le SiPla écrit von > bis : on ordonne d'abord (70,981, et non 71,821)", () => {
    const r = blaetter([m5("N2", "72,001", "71,401", 60)]);
    expect(r.blaetter[0].links.beginnKm).toBe(70.981);
    expect(r.blaetter[0].rechts.beginnKm).toBe(72.421);
  });

  it("plan à km décroissants : le grand km est à gauche (136,355 | 132,765)", () => {
    const r = blaetter([m5("N1", "135,515", "133,605", 110)], { planKmAbsteigend: true });
    expect(r.blaetter[0].links).toMatchObject({ km: 135.515, beginnKm: 136.355 });
    expect(r.blaetter[0].rechts).toMatchObject({ km: 133.605, beginnKm: 132.765 });
    expect(r.blaetter[0].ausdehnungM).toBe(1910);
  });

  it("deux voies voisines bout à bout, 80 puis 100 : UNE feuille, 560 d'un côté et 700 de l'autre", () => {
    const r = blaetter([m5("kurz", "139,136", "139,005", 80), m5("lang", "139,005", "135,515", 100)], { planKmAbsteigend: true });
    expect(r.blaetter).toHaveLength(1);
    expect(r.blaetter[0].schutzgleise).toEqual(["lang", "kurz"]);
    expect(r.blaetter[0].links).toMatchObject({ km: 139.136, annaeherungsstreckeM: 560, beginnKm: 139.696 });
    // La feuille faite à la main portait 134,955 (560 m) : 140 m de trop peu.
    expect(r.blaetter[0].rechts).toMatchObject({ km: 135.515, annaeherungsstreckeM: 700, beginnKm: 134.815 });
    expect(r.hinweise).toContain("annaeherungsstrecke_je_seite_verschieden");
  });

  it("deux voies voisines parallèles, 140 et 160 : une feuille par voie, chacune nomme la sienne", () => {
    const r = blaetter([m5("Ri2", "53,190", "52,000", 140), m5("Ri1", "52,000", "53,190", 160)]);
    expect(r.blaetter).toHaveLength(2);
    const nach = Object.fromEntries(r.blaetter.map((b) => [b.schutzgleise[0], b]));
    expect(nach.Ri2.links.beginnKm).toBe(51.02);
    expect(nach.Ri2.rechts.beginnKm).toBe(54.17);
    expect(nach.Ri1.links.beginnKm).toBe(50.88);
    expect(nach.Ri1.rechts.beginnKm).toBe(54.31);
    expect(r.hinweise).toContain("mehrere_blaetter_schutzgleis_nennen");
  });

  it("toutes les voies en UV-Sperrung : aucune feuille", () => {
    expect(blaetter([uv("1", "9,660", "9,945"), uv("2", "9,660", "9,945")])).toEqual({ blaetter: [], hinweise: [] });
  });

  it("km absent ou vitesse absente sur une voie en mesure 5 : arrêt avec le nom de la voie", () => {
    expect(blaetter([m5("N", "", "72,001", 60)])).toEqual({ fehler: "km_fehlt", gleis: "N" });
    expect(blaetter([m5("N", "71,401", "72,001", undefined)])).toEqual({ fehler: "geschwindigkeit_fehlt", gleis: "N" });
  });

  it("kmZahl lit la virgule allemande et refuse le texte libre", () => {
    expect(kmZahl("139,136")).toBe(139.136);
    expect(kmZahl("139,136 (5321)")).toBeNull();
    expect(kmZahl("Weiche 702")).toBeNull();
  });
});

describe("décisions du 16.11.2026 · comptage des Warngeber et les 150 m", () => {
  it("règle de pose : ⌈L ÷ Abstand⌉ + 1 par chaîne, arrondi à la paire ; la règle de la maison reste le défaut de la fonction", async () => {
    const { warngeberAnzahl, verlaengerung150 } = await import("../regeln.js");
    const { regelwerk, PARAMETER, A08_GRENZEN } = await import("../regelwerk.js");
    expect(warngeberAnzahl(60, 30)).toEqual({ gesamt: 2, jeRichtung: 1, abstandM: 30, abdeckungM: 60 });
    expect(warngeberAnzahl(60, 30, "aufstellregel")).toMatchObject({ gesamt: 4, jeRichtung: 2, nachAufstellregel: 3, nachHausregel: 2 });
    expect(warngeberAnzahl(0, 30, "aufstellregel")).toMatchObject({ gesamt: 2, nachAufstellregel: 2 });
    expect(warngeberAnzahl(90, 30)).toMatchObject({ gesamt: 4, abdeckungM: 120 });
    expect(PARAMETER.abstandWarngeberM).toMatchObject({ wert: 30, max: 30 });
    expect(regelwerk({ abstandWarngeberM: 31 }).verstoesse).toEqual([{ code: "parameter_ausserhalb_regel", parameter: "abstandWarngeberM", wert: 31 }]);
    expect(A08_GRENZEN.zuschlagMinAtwsS.wert).toBe(20);
    const w = regelwerk().werte;
    expect(w.handschalterVerlaengerung).toBeNull();
    expect(verlaengerung150({ art: "agl", massnahme: 4 }, "handschalter", w)).toMatchObject({ meter: 150, grund: "handschalter_agl" });
    expect(verlaengerung150({ art: "ngl", massnahme: 5 }, "handschalter", w)).toMatchObject({ meter: 0, grund: null });
    expect(verlaengerung150({ art: "ngl", massnahme: 4 }, "technisch", { ...w, maschineneigeneWarnanlage: true })).toMatchObject({ meter: 150, grund: "maschineneigene_warnanlage" });
  });
});

describe("règle du propriétaire (16.11.2026) · Warngeber = Annäherungsstrecke ÷ Abstand, arrondi au-dessus", () => {
  it("420 m à 30 m → 14 ; à 27 m → 16 ; le paramètre a quatre valeurs ; choisi au dossier, la feuille le porte", async () => {
    const { warngeberNachAnnaeherung, annaeherungsstrecke } = await import("../regeln.js");
    const { PARAMETER } = await import("../regelwerk.js");
    const { HAUS_PROFILE, PROFILE } = await import("../systeme.js");
    expect(annaeherungsstrecke(60, 25, { asVerfahren: "formel" }).meter).toBe(420);
    expect(warngeberNachAnnaeherung(420, 30)).toMatchObject({ gesamt: 14, jeRichtung: 7, zaehlung: "annaeherung" });
    expect(warngeberNachAnnaeherung(420, 27)).toMatchObject({ gesamt: 16, jeRichtung: 8 });
    expect(warngeberNachAnnaeherung(420, 30, 60)).toMatchObject({ gesamt: 14, nachHausregel: 2, nachAufstellregel: 3 });
    expect(warngeberNachAnnaeherung(null, 30)).toEqual({ fehler: "annaeherungsstrecke_fehlt" });
    // Essai du 16.11.2026 contre les 19 feuilles signées de la maison : 18 portent 1 + 1 (« Punktuelle Warnung »),
    // la 19e 7 + 7 à 27 m sur machine ; « annaeherung » n'en redonne aucune → défaut "punktuell", la règle reste réglable.
    expect(PARAMETER.warngeberZaehlung.werte).toEqual(["punktuell", "annaeherung", "haus", "aufstellregel"]);
    expect(PARAMETER.warngeberZaehlung.wert).toBe("punktuell");
    expect(PARAMETER.abstandWarngeberM.min).toBeLessThanOrEqual(27);
    expect(Object.keys(PROFILE).slice(0, HAUS_PROFILE.length)).toEqual(HAUS_PROFILE);
    expect(HAUS_PROFILE.every((id) => /Schweizer|ZÖLLNER/.test(PROFILE[id].hersteller))).toBe(true);
  });
});
