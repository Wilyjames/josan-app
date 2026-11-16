// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU JEU DE RÈGLES GÉNÉRALISÉ
//
//  Demande du propriétaire : le module sert pour toute voie, toute mesure
//  et tout matériel, avec des règles détectées dans le plan ou réglables.
//
//  ① Les tableaux officiels (DGUV Regel 101-024, Anhang 4.1 à 4.3, et
//     FBBAU-004) sont recopiés juste : la formule les recoupe.
//  ② Les paramètres : défauts, étages (maison, plan, dossier), bornes.
//  ③ Chaque mesure du catalogue du Vordruck a son procédé.
//  ④ Les bornes officielles lèvent une alerte, jamais un nombre arrangé.
//  ⑤ Langsamfahrstelle au seul droit du chantier ; supplément de 150 m.
//  ⑥ Les feuilles : voie de travail avertie, postes seuls, deux procédés.
//  ⑦ Feste Absperrung et signalisation Lf : rien n'est deviné.
// ============================================================
import { describe, it, expect } from "vitest";
import { ANHANG_4_1, ANHANG_4_3, FRISTEN, LA_KMH, LA_SPALTEN, LA_TABELLE, ausLaTabelle, ausTabelle, fristZeile } from "../annaeherungTabellen.js";
import { MIT_VORBILD, PARAMETER, VERFAHREN, regelwerk, verfahrenVon } from "../regelwerk.js";
import { annaeherungsstrecke, blaetter, entscheidung, gleisRechnung, spalte31 } from "../regeln.js";
import { festeAbsperrung } from "../festeAbsperrung.js";
import { lfSignalisierung } from "../lfSignalisierung.js";
import { planen } from "../logic.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";
import { OPTION_FELDER, dossierAnlegen, hinweisArt, optionSetzen } from "../dossier.js";
import * as pdfLib from "pdf-lib";
import { blattPdf } from "../blatt.js";
import { blattPlan } from "../blattPlan.js";

const zehner = (x) => Math.ceil((x - 1e-6) / 10) * 10;
/** Distance parcourue pendant `t` secondes avant le chantier par un train qui
 *  freine de `v0` à `vLa` à 1,6 m/s² et arrive au chantier à `vLa`. */
function bremsStrecke(v0, vLa, t, a = 1.6) {
  const u = vLa / 3.6;
  const w = v0 / 3.6;
  const tb = (w - u) / a;
  return t <= tb ? u * t + (a * t * t) / 2 : (w * w - u * u) / (2 * a) + w * (t - tb);
}

describe("① les tableaux officiels sont recopiés juste", () => {
  it.each([["Anhang 4.1", ANHANG_4_1, 88], ["Anhang 4.3", ANHANG_4_3, 48]])("%s : chaque case vaut v × t / 3,6 à la dizaine supérieure", (_nom, tab, anzahl) => {
    let n = 0;
    tab.meter.forEach((zeile, i) => zeile.forEach((m, j) => { n += 1; expect(m, `${tab.kmh[j]} km/h, ${FRISTEN[i]} s`).toBe(zehner((tab.kmh[j] / 3.6) * FRISTEN[i])); }));
    expect(n).toBe(anzahl);
  });

  it("Langsamfahrstellen : 1 352 cases, 13 vitesses de chantier, un freinage de 1,6 m/s² à trois cases près", () => {
    expect(LA_KMH).toEqual([50, 70, 90, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200]);
    let n = 0;
    const ecarts = [];
    for (const la of LA_KMH) {
      expect(LA_TABELLE[la]).toHaveLength(8);
      LA_TABELLE[la].forEach((zeile, i) => {
        // La ligne s'arrête à la première vitesse locale qui ne dépasse plus celle du chantier.
        expect(LA_SPALTEN[zeile.length - 1], `La ${la}`).toBeGreaterThan(la);
        zeile.forEach((m, j) => {
          n += 1;
          if (m !== zehner(bremsStrecke(LA_SPALTEN[j], la, FRISTEN[i]))) ecarts.push([la, LA_SPALTEN[j], FRISTEN[i], m]);
          // Jamais plus long quand le train arrive moins vite ; toujours plus long quand la Frist croît.
          if (j > 0) expect(zeile[j - 1]).toBeGreaterThanOrEqual(m);
          if (i > 0) expect(LA_TABELLE[la][i - 1][j]).toBeLessThan(m);
        });
      });
    }
    expect(n).toBe(1352);
    // Les trois cases que la règle de 2008 arrondit autrement, et que FBBAU-004 garde telles quelles.
    expect(ecarts).toEqual([[90, 200, 15, 550], [120, 200, 10, 410], [130, 200, 10, 440]]);
  });

  it("lecture : vitesse supérieure la plus proche, Frist au multiple de 5 supérieur", () => {
    expect(ausTabelle(110, 25)).toMatchObject({ meter: 840, vTabelleKmh: 120, fristTabelleS: 25 });
    expect(ausTabelle(70, 25).meter).toBe(490);
    expect(ausTabelle(20, 25)).toMatchObject({ meter: 180, vTabelleKmh: 25 });
    expect(ausTabelle(170, 25)).toMatchObject({ meter: 1250, vTabelleKmh: 180, quelle: "DGUV Regel 101-024, Anhang 4.3" });
    expect(ausTabelle(250, 32)).toMatchObject({ meter: 2440, fristTabelleS: 35 });
    expect(ausTabelle(281, 25).fehler).toBe("geschwindigkeit_ueber_tabelle");
    expect(fristZeile(25)).toBe(25);
    expect(fristZeile(26)).toBe(30);
    expect(fristZeile(46)).toBeNull();
    expect(ausLaTabelle(160, 80, 25)).toMatchObject({ meter: 1000, vTabelleKmh: 160, vLaTabelleKmh: 90 });
    expect(ausLaTabelle(300, 200, 45).meter).toBe(3510);
    expect(ausLaTabelle(300, 201, 25).fehler).toBe("la_geschwindigkeit_ueber_tabelle");
    expect(ausLaTabelle(301, 50, 25).fehler).toBe("geschwindigkeit_ueber_tabelle");
  });
});

describe("② les paramètres : défauts, étages, bornes", () => {
  it("chaque paramètre a une source ; les valeurs de la maison sont les défauts", () => {
    for (const [k, p] of Object.entries(PARAMETER)) expect(p.quelle, k).toMatch(/\S/);
    const { werte, verstoesse } = regelwerk();
    expect(werte).toMatchObject({ sicherheitszuschlagS: 25, raeumzeitNglS: 0, asVerfahren: "tabelle", laVerfahren: "durchgehend", abstandWarngeberM: 30 });
    expect(verstoesse).toEqual([]);
    // Ce qu'aucune source publique ne fixe n'a pas de défaut : cela se saisit.
    expect(werte.lfBremswegM).toBeNull();
    expect(werte.faElementLaengeM).toBeNull();
    expect(werte.raeumzeitAglS).toBeNull();
  });

  it("maison, puis plan, puis dossier : le plus précis l'emporte, et l'origine se lit", () => {
    const r = regelwerk({ abstandWarngeberM: 27, sicherheitszuschlagS: 20 }, { raeumzeitAglS: 12 }, { sicherheitszuschlagS: 30 });
    expect(r.werte).toMatchObject({ abstandWarngeberM: 27, raeumzeitAglS: 12, sicherheitszuschlagS: 30 });
    expect(r.herkunft).toMatchObject({ abstandWarngeberM: 1, raeumzeitAglS: 2, sicherheitszuschlagS: 3, asVerfahren: 0 });
  });

  it("hors des bornes d'une règle officielle : refusé, signalé, le défaut reste", () => {
    const r = regelwerk({ sicherheitszuschlagS: 8, raeumzeitMaxSipoS: 25, asVerfahren: "gefuehl" });
    expect(r.werte).toMatchObject({ sicherheitszuschlagS: 25, raeumzeitMaxSipoS: 20, asVerfahren: "tabelle" });
    expect(r.verstoesse.map((v) => v.parameter)).toEqual(["sicherheitszuschlagS", "raeumzeitMaxSipoS", "asVerfahren"]);
    const plan = planen(siplaModell(schulfall()), { sicherheitszuschlagS: 8 });
    expect(plan.hinweise).toContainEqual({ code: "parameter_ausserhalb_regel", name: "sicherheitszuschlagS" });
    expect(hinweisArt("parameter_ausserhalb_regel")).toBe("sperrend");
    expect(plan.tabelle31[1].zuschlag).toBe(25);
  });

  it("un nom hérité de tout objet (constructor, toString) n'est pas un paramètre", () => {
    const r = regelwerk({ constructor: 5, toString: 7, hasOwnProperty: 1 });
    expect(r.verstoesse).toEqual([]);
    expect(Object.hasOwn(r.werte, "constructor")).toBe(false);
    expect(Object.keys(r.werte).sort()).toEqual(Object.keys(PARAMETER).sort());
  });

  it("au dossier : tout paramètre se règle, une valeur hors bornes n'entre pas", () => {
    for (const k of Object.keys(PARAMETER)) expect(OPTION_FELDER).toContain(k);
    const akteur = { id: "u-1", name: "Planer" };
    const { dossier } = dossierAnlegen({ id: "d", modell: siplaModell(schulfall()), akteur, zeit: "2026-03-01T08:00:00Z" });
    expect(optionSetzen(dossier, { feld: "sicherheitszuschlagS", wert: 5, akteur, zeit: "2026-03-01T09:00:00Z" })).toEqual({ fehler: "wert_ausserhalb_regel" });
    const ok = optionSetzen(dossier, { feld: "sicherheitszuschlagS", wert: 30, akteur, zeit: "2026-03-01T09:00:00Z" });
    expect(ok.dossier.optionen.sicherheitszuschlagS).toBe(30);
  });
});

describe("③ chaque mesure du catalogue a son procédé", () => {
  const faelle = [
    ["agl", 1, {}, "sperrung"], ["agl", 2, { hoechstens20: true }, "sperrung_fahrten_20"], ["agl", 2, { warnungAtwsSipo: true }, "sperrung_fahrten_warnung"],
    ["agl", 3, {}, "atws_ueberwachung"], ["agl", 4, {}, "handschalter_ueberwachung"], ["agl", 5, {}, "benachrichtigung"], ["agl", 7, {}, "sicherungsposten"],
    ["ngl", 1, {}, "sperrung"], ["ngl", 2, {}, "feste_absperrung"], ["ngl", 3, {}, "feste_absperrung_atws"], ["ngl", 4, {}, "atws"],
    ["ngl", 5, {}, "handschalter"], ["ngl", 5, { ueberwachungsposten: true }, "handschalter_ueberwachung"], ["ngl", 6, {}, "benachrichtigung"],
    ["ngl", 8, { absperrposten: true }, "absperrposten"], ["ngl", 8, { sicherungspostenOhneWarnsystem: true }, "sicherungsposten"],
    ["ngl", 5, { asa: true }, "asa"],
  ];
  it.each(faelle)("%s mesure %i %o → %s", (art, nr, unter, verfahren) => {
    expect(verfahrenVon(art, nr, unter)).toEqual({ verfahren });
    expect(VERFAHREN[verfahren]).toBeDefined();
    expect(entscheidung(art, nr, unter)).toMatchObject({ verfahren, warnung: VERFAHREN[verfahren].warnung });
  });

  it("ce qui ne se calcule pas rend un code, jamais un procédé par défaut", () => {
    expect(verfahrenVon("agl", 6, {})).toEqual({ fehler: "persoenliches_warngeraet_nicht_zugelassen" });
    expect(verfahrenVon("ngl", 7, {})).toEqual({ fehler: "persoenliches_warngeraet_nicht_zugelassen" });
    expect(verfahrenVon("agl", 2, { hoechstens20: true, warnungAtwsSipo: true })).toEqual({ fehler: "agl_2_beide_unterkaestchen" });
    expect(verfahrenVon("ngl", 5, { besondere: true })).toEqual({ fehler: "besondere_massnahme_2_13" });
    expect(verfahrenVon("bahnsteig", 1, {})).toEqual({ fehler: "gleisart_unbekannt" });
  });

  it("une feuille d'avertissement est due dès qu'un système ou des postes avertissent", () => {
    const mitBlatt = (art, nr, unter) => entscheidung(art, nr, unter).projektierung;
    expect(mitBlatt("ngl", 4)).toBe(true);
    expect(mitBlatt("ngl", 3)).toBe(true);
    expect(mitBlatt("agl", 3)).toBe(true);
    expect(mitBlatt("agl", 7)).toBe(true);
    expect(mitBlatt("agl", 2, { warnungAtwsSipo: true })).toBe(true);
    expect(mitBlatt("agl", 5)).toBe(false);
    expect(mitBlatt("ngl", 2)).toBe(false);
    expect(mitBlatt("ngl", 8, { absperrposten: true })).toBe(false);
  });

  it("le lecteur du plan : Sicherungsposten coché sous le numéro 8 n'est plus une mesure absente", () => {
    const sipo = siplaModell(schulfall({ ngl1: { massnahme: 0, sicherungsposten: true } })).gleise[1];
    expect(sipo.massnahme).toBe(8);
    expect(sipo.unter).toEqual({ sicherungspostenOhneWarnsystem: true });
    expect(entscheidung(sipo.art, sipo.massnahme, sipo.unter).verfahren).toBe("sicherungsposten");
    const asp = siplaModell(schulfall({ ngl1: { massnahme: 8 } })).gleise[1];
    expect(asp.unter).toEqual({ absperrposten: true });
    // Au-dessus du catalogue : l'installation de la ligne, ou le renvoi à 2.13.
    expect(siplaModell(schulfall({ ngl1: { massnahme: 0, asa: true } })).gleise[1].unter).toMatchObject({ asa: true });
    expect(planen(siplaModell(schulfall({ ngl1: { besondere: true } }))).hinweise).toContainEqual({ code: "besondere_massnahme_2_13", gleis: "ngl1" });
    expect(MIT_VORBILD).toContain("handschalter");
  });
});

describe("④ les bornes officielles lèvent une alerte", () => {
  it("voie de travail avertie : la Räumzeit entre dans la Frist ; absente, rien ne se calcule", () => {
    expect(spalte31({ art: "agl", massnahme: 7, vArbeitKmh: 90 })).toEqual({ fehler: "raeumzeit_fehlt" });
    expect(spalte31({ art: "agl", massnahme: 7, vArbeitKmh: 90, raeumzeitS: 12 })).toEqual({
      sperrung: "Nein", festeAbsperrung: "gestrichen", raeumzeit: 12, zuschlag: 25, frist: 37,
      annaeherungsstrecke: 1000, signal: "Ja", arbeitsunterbrechung: "Ja",
    });
    // 37 s monte à la ligne des 40 s : 90 km/h × 40 s = 1000 m.
    expect(gleisRechnung({ art: "agl", massnahme: 7, vArbeitKmh: 90, raeumzeitS: 12 }).as).toMatchObject({ fristTabelleS: 40, quelle: "DGUV Regel 101-024, Anhang 4.1" });
  });

  it("Räumzeit au-delà de 20 s avec des postes, de 30 s avec l'ATWS (4.5.6)", () => {
    expect(gleisRechnung({ art: "agl", massnahme: 7, vArbeitKmh: 60, raeumzeitS: 20 }).hinweise).not.toContain("raeumzeit_ueber_grenze");
    expect(gleisRechnung({ art: "agl", massnahme: 7, vArbeitKmh: 60, raeumzeitS: 21 }).hinweise).toContain("raeumzeit_ueber_grenze");
    expect(gleisRechnung({ art: "agl", massnahme: 3, vArbeitKmh: 60, raeumzeitS: 10 }).hinweise).not.toContain("raeumzeit_ueber_grenze");
    expect(gleisRechnung({ art: "agl", massnahme: 3, vArbeitKmh: 60, raeumzeitS: 31 }).hinweise).toContain("raeumzeit_ueber_grenze");
  });

  it("Überwachungsposten : Frist de 20 à 35 s (pied 1 du tableau 3.1)", () => {
    expect(gleisRechnung({ art: "agl", massnahme: 4, vArbeitKmh: 60, raeumzeitS: 10 }).hinweise).not.toContain("frist_ausserhalb_ueberwachungsposten");
    expect(gleisRechnung({ art: "agl", massnahme: 4, vArbeitKmh: 60, raeumzeitS: 11 }).hinweise).toContain("frist_ausserhalb_ueberwachungsposten");
    expect(gleisRechnung({ art: "ngl", massnahme: 5, unter: { ueberwachungsposten: true }, vArbeitKmh: 60 }).hinweise).not.toContain("frist_ausserhalb_ueberwachungsposten");
  });

  it("au-delà de 200 km/h la voie de travail se ferme ; Absperrposten et Feste Absperrung jusqu'à 160 km/h", () => {
    expect(gleisRechnung({ art: "agl", massnahme: 3, vArbeitKmh: 160, vZulKmh: 230, raeumzeitS: 5 }).hinweise).toContain("agl_ueber_200_sperren");
    expect(gleisRechnung({ art: "ngl", massnahme: 8, unter: { absperrposten: true }, vArbeitKmh: 170 }).hinweise).toEqual(["absperrposten_ueber_160"]);
    expect(gleisRechnung({ art: "ngl", massnahme: 2, vArbeitKmh: 170 }).hinweise).toEqual(["feste_absperrung_ueber_160"]);
    expect(gleisRechnung({ art: "ngl", massnahme: 2, vArbeitKmh: 140 }).hinweise).toEqual(["feste_absperrung_121_160"]);
    expect(gleisRechnung({ art: "ngl", massnahme: 2, vArbeitKmh: 120 }).hinweise).toEqual([]);
  });

  it("une mesure jamais vue sur un plan signé le dit ; les cinq du corpus se taisent", () => {
    expect(gleisRechnung({ art: "ngl", massnahme: 4, vArbeitKmh: 100 }).hinweise).toContain("tabelle31_ohne_vorbild");
    expect(gleisRechnung({ art: "ngl", massnahme: 5, vArbeitKmh: 100 }).hinweise).toEqual([]);
    expect(gleisRechnung({ art: "agl", massnahme: 1 }).hinweise).toEqual([]);
  });

  it("grande vitesse sur la voie voisine : jusqu'à 280 km/h le tableau répond", () => {
    expect(spalte31({ art: "ngl", massnahme: 4, vArbeitKmh: 250 }).annaeherungsstrecke).toBe(1740);
    expect(spalte31({ art: "ngl", massnahme: 4, vArbeitKmh: 300 })).toEqual({ fehler: "geschwindigkeit_ueber_grenze" });
  });

  it("Frist au-delà de 45 s : la loi du tableau continue, et c'est dit", () => {
    const r = gleisRechnung({ art: "agl", massnahme: 3, vArbeitKmh: 100, raeumzeitS: 27 });
    expect(r.as).toMatchObject({ meter: 1450, ausserhalbTabelle: true });
    expect(r.hinweise).toContain("as_ausserhalb_tabelle");
  });
});

describe("⑤ Langsamfahrstelle et supplément", () => {
  const voie = { art: "ngl", massnahme: 5, vZulKmh: 160, vArbeitKmh: 80 };

  it("par défaut la vitesse réduite vaut sur toute l'approche — et le module demande de le vérifier", () => {
    const r = gleisRechnung(voie);
    expect(r.as.meter).toBe(560);
    expect(r.hinweise).toEqual(["la_annaeherung_pruefen"]);
  });

  it("réduite au seul droit du chantier : Anhang 4.2, le train freine encore (1000 m, pas 560)", () => {
    const r = gleisRechnung(voie, { laVerfahren: "arbeitsstelle" });
    expect(r.as).toMatchObject({ meter: 1000, vLaKmh: 90, quelle: "DGUV Regel 101-024, Anhang 4.2, erweitert durch FBBAU-004 (10.05.2024)" });
    expect(r.hinweise).toEqual([]);
  });

  it("le tableau des Langsamfahrstellen ne dépasse jamais la valeur sans réduction", () => {
    // 60 km/h au chantier, 70 km/h en ligne : la colonne supérieure donnerait 560 ; sans réduction, 490.
    expect(annaeherungsstrecke(60, 25, { laVerfahren: "arbeitsstelle", vOrtKmh: 70 }).meter).toBe(490);
  });

  it("installation d'avertissement propre à une machine : 150 m de plus (pied 2 du tableau 3.1)", () => {
    expect(gleisRechnung({ art: "ngl", massnahme: 4, vArbeitKmh: 100 }, { maschineneigeneWarnanlage: true }).as).toMatchObject({ meter: 850, zuschlagM: 150 });
  });

  it("les trois façons de calculer, au choix : tableau, palier, vitesse exacte", () => {
    expect(annaeherungsstrecke(70, 25).meter).toBe(490);
    expect(annaeherungsstrecke(70, 25, { asVerfahren: "stufe", stufeKmh: 20 }).meter).toBe(560);
    expect(annaeherungsstrecke(75, 25, { asVerfahren: "formel" }).meter).toBe(530);
    expect(gleisRechnung({ art: "ngl", massnahme: 5, vArbeitKmh: 70 }, { asVerfahren: "stufe" }).as.meter).toBe(560);
  });
});

describe("⑥ les feuilles", () => {
  it("voie de travail avertie par des postes : un plan de postes, la Räumzeit dans la Frist", () => {
    const r = blaetter([{ art: "agl", name: "A", kmVon: "10,000", kmBis: "10,300", massnahme: 7, vArbeitKmh: 80, raeumzeitS: 15 }]);
    expect(r.blaetter).toHaveLength(1);
    expect(r.blaetter[0]).toMatchObject({
      schutzgleise: ["A"], schutzgleisArt: "agl", verfahren: "sicherungsposten", einschaltArt: "posten", blattArt: "postenplan",
      raeumzeitS: 15, zuschlagS: 25, fristS: 40,
      links: { km: 10, annaeherungsstreckeM: 890, beginnKm: 9.11 }, rechts: { km: 10.3, beginnKm: 11.19 },
    });
  });

  it("voie de travail et voie voisine averties : une feuille chacune, chacune avec sa Frist", () => {
    const r = blaetter([
      { art: "agl", name: "A", kmVon: "10,000", kmBis: "10,300", massnahme: 3, vArbeitKmh: 80, raeumzeitS: 10 },
      { art: "ngl", name: "N", kmVon: "10,000", kmBis: "10,300", massnahme: 4, vArbeitKmh: 120 },
    ]);
    expect(r.blaetter.map((b) => [b.schutzgleise[0], b.fristS, b.links.annaeherungsstreckeM, b.einschaltArt])).toEqual([["A", 35, 780, "technisch"], ["N", 25, 840, "technisch"]]);
  });

  it("voie fermée où roulent des véhicules, avec avertissement : le déclenchement se choisit", () => {
    const g = { art: "agl", name: "A", kmVon: "1,000", kmBis: "1,200", massnahme: 2, unter: { warnungAtwsSipo: true }, vArbeitKmh: 40, raeumzeitS: 10 };
    expect(gleisRechnung(g).hinweise).toContain("einschaltung_waehlen");
    expect(hinweisArt("einschaltung_waehlen")).toBe("sperrend");
    expect(gleisRechnung(g, { einschaltungWahl: "posten" })).toMatchObject({ einschaltung: "posten" });
    expect(spalte31(g)).toMatchObject({ sperrung: "Ja", signal: "Ja", frist: 35, annaeherungsstrecke: 390 });
  });

  it("le plan entier : la Räumzeit de l'Abschnitt 1 vaut pour la voie de travail avertie", () => {
    const tabellen = { v: { agl1: 80, ngl1: 110, ngl2: 0 }, fahrten: { agl1: "Ja, aus beiden", ngl1: "Ja, aus beiden", ngl2: "Nein" } };
    // Sans Räumzeit lisible dans l'Abschnitt 1 : la voie de travail ne se calcule pas, et c'est bloquant.
    const ohne = planen(siplaModell(schulfall({ agl: { massnahme: 7 }, tabellen })));
    expect(ohne.rechnungen[0]).toEqual({ gleis: "agl1", fehler: "raeumzeit_fehlt" });
    expect(hinweisArt("raeumzeit_fehlt")).toBe("sperrend");
    // « 15 s » dans l'Abschnitt 1 : détecté, et la voie de travail a sa feuille de postes.
    const mit = planen(siplaModell(schulfall({ agl: { massnahme: 7 }, abschnitt1: { raeumzeit: "15 s" }, tabellen })));
    expect(mit.regelwerk.werte.raeumzeitAglS).toBe(15);
    expect(mit.regelwerk.herkunft.raeumzeitAglS).toBe(2);
    expect(mit.rechnungen[0]).toMatchObject({ verfahren: "sicherungsposten", raeumzeitS: 15, fristS: 40 });
    expect(mit.tabelle31[0]).toMatchObject({ raeumzeit: 15, frist: 40, annaeherungsstrecke: 890, signal: "Ja" });
    expect(mit.blaetter.map((b) => [b.blattArt, b.einschaltung, b.zentrale, b.warngeber])).toEqual([["postenplan", null, null, null], ["warnsystem", "HFE", "bei den Versicherten", expect.any(Object)]]);
    // Le planificateur peut corriger la Räumzeit sur le dossier : elle l'emporte sur le plan.
    expect(planen(siplaModell(schulfall({ agl: { massnahme: 7 }, abschnitt1: { raeumzeit: "15 s" }, tabellen })), { raeumzeitAglS: 10 }).rechnungen[0].fristS).toBe(35);
  });
});

describe("⑥ bis — la feuille PDF suit le procédé", () => {
  it("postes seuls et ATWS : deux feuilles, sans débordement ; la légende nomme ce qui déclenche", async () => {
    const tabellen = { v: { agl1: 80, ngl1: 110, ngl2: 0 }, fahrten: { agl1: "Ja, aus beiden", ngl1: "Ja, aus beiden", ngl2: "Nein" } };
    const plan = planen(siplaModell(schulfall({ agl: { massnahme: 7 }, ngl1: { massnahme: 4 }, abschnitt1: { raeumzeit: "15 s" }, tabellen })));
    expect(plan.blaetter.map((b) => b.blattArt)).toEqual(["postenplan", "warnsystem"]);
    const messen = (text, size) => String(text).length * size * 0.5;
    const worte = plan.blaetter.map((b) => blattPlan(b, messen, { status: "entwurf" }).elemente.filter((e) => e.text).map((e) => e.text));
    // Le dessin d'un plan de postes ne porte ni centrale ni Warngeber ; celui de l'ATWS, si.
    expect(worte[0].join(" ")).toContain("Sipo = Sicherungsposten");
    expect(worte[0]).toContain("Sipo");
    expect(worte[0]).not.toContain("Zentrale");
    expect(worte[0]).not.toContain("WG");
    expect(worte[1].join(" ")).toContain("TD = technische Detektion");
    expect(worte[1]).toEqual(expect.arrayContaining(["TD", "WG", "Zentrale"]));
    const { bytes } = await blattPdf(pdfLib, plan.blaetter, { status: "entwurf" });
    expect(bytes.length).toBeGreaterThan(2000);
  });
});

describe("⑦ Feste Absperrung et signalisation Lf", () => {
  it("Feste Absperrung : la longueur sort toujours, les quantités seulement avec le système", () => {
    const g = { kmVon: "5,100", kmBis: "5,460" };
    expect(festeAbsperrung(g)).toMatchObject({ laengeM: 360, gesamtM: 360, elemente: null, pfosten: null, hoeheMinM: 0.75, hinweise: ["fa_element_fehlt"] });
    expect(festeAbsperrung(g, { faElementLaengeM: 2.5, faUeberstandM: 10 })).toMatchObject({ kmVon: 5.09, kmBis: 5.47, gesamtM: 380, elemente: 152, pfosten: 153, hinweise: [] });
    expect(festeAbsperrung({ kmVon: "", kmBis: "5,460" })).toEqual({ fehler: "km_fehlt" });
    const plan = planen(siplaModell(schulfall({ ngl1: { massnahme: 2 } })));
    expect(plan.festeAbsperrungen).toHaveLength(1);
    expect(plan.festeAbsperrungen[0]).toMatchObject({ gleis: "ngl1", laengeM: 600 });
    expect(plan.projektierungNoetig).toBe(false);
  });

  it("Lf : sans Bremsweg de la ligne, aucun emplacement ; avec lui, Lf 1, Lf 2 et Lf 3 par sens", () => {
    const stelle = { gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 };
    expect(lfSignalisierung(stelle)).toEqual({ fehler: "lf_bremsweg_fehlt" });
    const r = lfSignalisierung(stelle, { lfBremswegM: 1000 });
    expect(r).toMatchObject({ kennziffer: 7, laengeM: 600, bedarf: { lf1: 2, lf2: 2, lf3: 2, magnete: {} } });
    expect(r.richtungen).toEqual([
      { richtung: "steigend", lf1Km: 19, lf2Km: 20, lf3Km: 20.6, magnete: [] },
      { richtung: "fallend", lf1Km: 21.6, lf2Km: 20.6, lf3Km: 20, magnete: [] },
    ]);
  });

  it("Lf : un seul sens, un recul de l'Endscheibe, et les aimants que la Betra demande — jamais d'aimant de son propre chef", () => {
    const r = lfSignalisierung(
      { kmVon: "20,600", kmBis: "20,000", vKmh: 50, richtungen: ["fallend"], magnete: [{ art: "1000 Hz", bezug: "lf1" }, { art: "500 Hz", bezug: "lf2", versatzM: -150 }] },
      { lfBremswegM: 700, lfEndeVersatzM: 200 },
    );
    expect(r.richtungen).toEqual([{
      richtung: "fallend", lf1Km: 21.3, lf2Km: 20.6, lf3Km: 19.8,
      magnete: [{ art: "1000 Hz", bezug: "lf1", versatzM: 0, km: 21.3 }, { art: "500 Hz", bezug: "lf2", versatzM: -150, km: 20.75 }],
    }]);
    expect(r.bedarf).toEqual({ lf1: 1, lf2: 1, lf3: 1, magnete: { "1000 Hz": 1, "500 Hz": 1 } });
    expect(lfSignalisierung({ kmVon: "1,0", kmBis: "2,0", vKmh: 75 }, { lfBremswegM: 700 })).toEqual({ fehler: "lf_geschwindigkeit_kein_zehner" });
    expect(lfSignalisierung({ kmVon: "1,0", kmBis: "2,0", vKmh: 70, magnete: [{ art: "1000 Hz", bezug: "irgendwo" }] }, { lfBremswegM: 700 })).toEqual({ fehler: "lf_magnet_unvollstaendig" });
  });
});
