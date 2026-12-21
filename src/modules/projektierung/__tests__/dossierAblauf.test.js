// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'ÉCRAN DU PARCOURS D'UN DOSSIER
//
//  L'écran `components/DossierAblauf.jsx` ne décide rien : il appelle
//  `dossier.js`. Ce banc prouve donc ce qui lui appartient en propre :
//  ① il se peint dans chaque état, avec les bons gestes offerts ou refusés ;
//  ② une saisie tapée devient une valeur signée, et se retire ;
//  ③ les alertes sortent par espèce ; sur une borne officielle,
//     l'acquittement demande une remarque ;
//  ④ le Planer voit que le dossier attend, une deuxième personne contrôle ;
//  ⑤ chaque refus de `dossier.js` a sa phrase, chaque geste du fil son mot ;
//  ⑥ les phrases de l'écran sont des phrases fixes, sans valeur variable.
//  Le dépôt n'a pas de DOM de banc : l'écran est rendu en HTML statique, et
//  les gestes sont éprouvés par les fonctions pures qu'il exporte.
//  Personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import {
  KORREKTUR_FELDER, ZUSTAND, alsExportiertMarkieren, dossierAnlegen, hinweisArt, hinweiseVon, planVon, pruefungAbschliessen, zurPruefungGeben,
} from "../dossier.js";
import { korrigieren, neueLesungUebernehmen, neueVersion, optionSetzen, quittungZuruecknehmen, zurueckInEntwurf } from "../dossier.js";
import { DOSSIER_TEXT } from "../hinweisTextDossier.js";
import { HINWEIS_TEXT } from "../hinweisText.js";
import { schulfall } from "./siplaFixture.js";

const SCHIRM = await import("../components/DossierAblauf.jsx");
const {
  BEMERKUNG_PFLICHT, FEHLER_SATZ, FELD_WORT, ROLLE, SPUR_WORT, ablaufAnsicht, blattAngaben, eingabeEntfernen, eingabeUebernehmen, fehlerSatz,
  gleisAnsicht, gleisName, hinweisQuittieren, letzteRueckgabe, pruefRolle, spurZeilen, wertText, zahlLesen,
} = SCHIRM;
const ORDNER = path.resolve(process.cwd(), "src", "modules", "projektierung");
const QUELLE = fs.readFileSync(path.join(ORDNER, "components", "DossierAblauf.jsx"), "utf8");
const DOSSIER_QUELLE = fs.readFileSync(path.join(ORDNER, "dossier.js"), "utf8");

const PLANER = { id: "u-1", name: "Planer" };
const PRUEFER = { id: "u-2", name: "Prüfer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
// Le cas d'école roule à la vitesse locale pendant les travaux (comme dans
// dossier.test.js) : il n'a alors aucune alerte, et chaque variante en ajoute une.
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const OHNE_V = { tabellen: { v: { agl1: 0, ngl2: 0 } } };
const MIT_RAEUMZEIT = { abschnitt1: { raeumzeit: "5 s" } };
// Feste Absperrung à 140 km/h : une alerte à acquitter sur une borne officielle, et une information.
const FA_140 = { ngl1: { massnahme: 2 }, tabellen: { vzul: { agl1: 120, ngl1: 140, ngl2: 80 }, v: { agl1: 0, ngl1: 140, ngl2: 0 } } };
const neu = (mehr = {}) => dossierAnlegen({
  id: "d-1", modell: siplaModell(schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } })), datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: T(1),
}).dossier;
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };
const inPruefung = (mehr) => ok(zurPruefungGeben(neu(mehr), { akteur: PLANER, zeit: T(2) }));
const geprueft = (mehr) => ok(pruefungAbschliessen(inPruefung(mehr), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }));

const bild = (dossier, akteur = PLANER, mehr = {}) => renderToStaticMarkup(createElement(SCHIRM.default, { dossier, akteur, haus: {}, onDossier: () => {}, ...mehr }));
/** La balise ouvrante de l'élément qui porte cette ancre, ou null. */
const marke = (html, anker) => { const m = html.match(new RegExp(`<[a-z]+[^>]*data-anker="${anker}"[^>]*>`)); return m ? m[0] : null; };
const anzahl = (html, stueck) => html.split(stueck).length - 1;

describe("① l'écran se peint dans chaque état", () => {
  it("sans dossier : rien, et pas de chute", () => {
    expect(bild(null)).toBe("");
    expect(bild(undefined)).toBe("");
    expect(bild({})).toBe("");
  });

  it("entwurf retenu : ce qui manque est nommé, le bouton refuse et dit pourquoi, chaque champ se saisit", () => {
    const html = bild(neu(OHNE_V));
    expect(html).toContain("XX9-26-00001");
    expect(html).toContain("Entwurf");
    expect(html).toContain("plan.pdf");
    const knopf = marke(html, "projektierung-dossier-zur-pruefung");
    expect(knopf).toContain("disabled");
    expect(knopf).toContain(FEHLER_SATZ.noch_offen);
    expect(marke(html, "projektierung-dossier-offen")).not.toBeNull();
    expect(html).toContain("Vor der Planprüfung noch offen (2)");
    expect(html).toContain(HINWEIS_TEXT.geschwindigkeit_2_9_fehlt);
    expect(html).toContain("Nachbargleis 1");
    expect(marke(html, "projektierung-dossier-hinweise-sperrend")).not.toBeNull();
    // Trois voies, six champs chacune : dix-huit saisies possibles, aucune encore posée.
    for (const gleis of ["agl1", "ngl1", "ngl2"]) for (const feld of KORREKTUR_FELDER) expect(marke(html, `projektierung-dossier-eingabe-${gleis}-${feld}`), `${gleis} ${feld}`).not.toBeNull();
    expect(html).not.toContain("projektierung-dossier-entfernen-");
    // Ce que le PDF a donné s'affiche : les km à trois décimales.
    expect(html).toContain("12,400");
    expect(html).toContain("13,000");
    // Rien du contrôle ni de la sortie dans un entwurf.
    expect(marke(html, "projektierung-dossier-pruefen")).toBeNull();
    expect(marke(html, "projektierung-dossier-blatt-pdf")).toBeNull();
  });

  it("entwurf prêt : le bouton s'offre, la feuille se regarde en ENTWURF", () => {
    const html = bild(neu());
    expect(marke(html, "projektierung-dossier-zur-pruefung")).not.toContain("disabled");
    expect(marke(html, "projektierung-dossier-bereit")).not.toBeNull();
    expect(marke(html, "projektierung-dossier-offen")).toBeNull();
    expect(marke(html, "projektierung-dossier-blatt-entwurf")).not.toBeNull();
    // Rien à corriger, rien à acquitter : seules restent les deux informations du système posé
    // (aucune marque choisie ; la figure officielle compte un Warngeber de plus).
    expect(html).toContain("Kein Hersteller gewählt, die Grenzen des Warnsystems werden nicht geprüft.");
    expect(html).not.toContain("muss korrigiert werden");
  });

  it("une saisie se voit comme saisie : la valeur, qui, quand, et le geste pour la retirer", () => {
    const d = ok(eingabeUebernehmen(neu(OHNE_V), { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2) }));
    const html = bild(d);
    expect(html).toContain("eingegeben");
    expect(html).toContain("02.03.2026, 11:00");
    expect(marke(html, "projektierung-dossier-entfernen-ngl1-vArbeitKmh")).not.toBeNull();
    expect(anzahl(html, "projektierung-dossier-entfernen-")).toBe(1);
  });

  it("zur_pruefung, vu par le Planer : le dossier attend, le contrôle lui est refusé avec sa raison", () => {
    const html = bild(inPruefung(), PLANER);
    expect(html).toContain("Zur Prüfung");
    expect(marke(html, "projektierung-dossier-wartet")).not.toBeNull();
    expect(html).toContain("Das Dossier wartet auf die Planprüfung durch eine zweite Person.");
    for (const anker of ["projektierung-dossier-pruefen", "projektierung-dossier-zurueck"]) {
      expect(marke(html, anker)).toContain("disabled");
      expect(marke(html, anker)).toContain(FEHLER_SATZ.planer_darf_nicht_pruefen);
    }
    expect(marke(html, "projektierung-dossier-grund")).toBeNull();
    // Plus de saisie ni d'acquittement sous la main : corriger passe par un geste voulu.
    expect(html).not.toContain("projektierung-dossier-eingabe-");
    expect(marke(html, "projektierung-dossier-korrigieren")).not.toBeNull();
    expect(marke(html, "projektierung-dossier-zur-pruefung")).toBeNull();
  });

  it("zur_pruefung, vu par une deuxième personne : accepter s'offre, renvoyer attend son motif", () => {
    const html = bild(inPruefung(), PRUEFER);
    expect(marke(html, "projektierung-dossier-wartet")).toBeNull();
    expect(marke(html, "projektierung-dossier-pruefhinweis")).not.toBeNull();
    expect(marke(html, "projektierung-dossier-pruefen")).not.toContain("disabled");
    expect(marke(html, "projektierung-dossier-grund")).not.toBeNull();
    const zurueck = marke(html, "projektierung-dossier-zurueck");
    expect(zurueck).toContain("disabled");
    expect(zurueck).toContain(FEHLER_SATZ.grund_fehlt);
  });

  it("zur_pruefung sans compte connecté : personne ne contrôle", () => {
    const html = bild(inPruefung(), null);
    expect(marke(html, "projektierung-dossier-pruefen")).toContain("disabled");
    expect(marke(html, "projektierung-dossier-pruefen")).toContain(FEHLER_SATZ.akteur_fehlt);
  });

  it("geprueft : calcul figé, les deux noms, la feuille sort ; exportiert : elle ressort", () => {
    const d = geprueft();
    const html = bild(d, PLANER);
    expect(html).toContain("Geprüft");
    expect(marke(html, "projektierung-dossier-festgeschrieben")).not.toBeNull();
    expect(marke(html, "projektierung-dossier-blatt-pdf")).not.toContain("disabled");
    expect(marke(html, "projektierung-dossier-blatt-entwurf")).toBeNull();
    expect(html).toContain("Planer: <b>Planer</b>");
    expect(html).toContain("Planprüfer: <b>Prüfer</b>");
    expect(html).toContain("03.03.2026, 11:00");
    expect(html).not.toContain("projektierung-dossier-eingabe-");
    expect(marke(html, "projektierung-dossier-korrigieren")).not.toBeNull();
    const aus = bild(ok(alsExportiertMarkieren(d, { akteur: PLANER, zeit: T(4) })), PLANER);
    expect(aus).toContain("Exportiert");
    expect(marke(aus, "projektierung-dossier-blatt-pdf")).not.toBeNull();
    expect(aus).toContain("Blatt ausgegeben");
  });

  it("un plan sans Projektierung le dit, et n'offre aucune feuille", () => {
    const html = bild(neu({ ngl1: { massnahme: 1 } }));
    expect(html).toContain("Für diesen Plan ist keine Projektierung nötig.");
    expect(marke(html, "projektierung-dossier-blatt-entwurf")).toBeNull();
    // Mais il ne le dit que si c'est sûr : ni quand une vitesse manque (la feuille
    // est seulement cachée par le blocage), ni quand une Feste Absperrung est à poser.
    expect(ablaufAnsicht(neu({ ngl1: { massnahme: 1 } }), PLANER, {}).ohneProjektierung).toBe(true);
    expect(marke(bild(neu(OHNE_V)), "projektierung-dossier-ohne-projektierung")).toBeNull();
    expect(marke(bild(neu(FA_140)), "projektierung-dossier-ohne-projektierung")).toBeNull();
    expect(marke(bild(neu()), "projektierung-dossier-ohne-projektierung")).toBeNull();
  });

  it("le fil : chaque geste, son auteur et son heure, le plus récent en tête", () => {
    const zurueck = ok(pruefungAbschliessen(inPruefung(), { akteur: PRUEFER, zeit: T(3), ergebnis: "zurueck", grund: "km prüfen" }));
    const d = ok(eingabeUebernehmen(zurueck, { gleis: "ngl1", feld: "kmVon", text: "12,350", akteur: PLANER, zeit: T(4) }));
    expect(spurZeilen(d).map((s) => [s.wort, s.name])).toEqual([
      ["Wert eingegeben", "Planer"], ["An den Planer zurückgegeben", "Prüfer"], ["Zur Planprüfung gegeben", "Planer"], ["Dossier angelegt", "Planer"],
    ]);
    const html = bild(d);
    const spur = html.slice(html.indexOf('data-anker="projektierung-dossier-spur"'));
    expect(spur.indexOf("Wert eingegeben")).toBeLessThan(spur.indexOf("Dossier angelegt"));
    expect(spur).toContain("VERLAUF DES DOSSIERS (4)");
    expect(spur).toContain("04.03.2026, 11:00");
    expect(spur).toContain("von km");
    expect(spur).toContain("12,350");
    expect(spur).toContain("km prüfen");
    // Le motif du renvoi est aussi mis sous les yeux du Planer, en tête.
    expect(marke(html, "projektierung-dossier-rueckgabe")).not.toBeNull();
    expect(letzteRueckgabe(d)).toMatchObject({ grund: "km prüfen", von: PRUEFER });
    // Reparti au contrôle, le renvoi n'est plus affiché en tête.
    expect(letzteRueckgabe(ok(zurPruefungGeben(d, { akteur: PLANER, zeit: T(5) })))).toBeNull();
    expect(marke(bild(neu()), "projektierung-dossier-rueckgabe")).toBeNull();
  });

  it("le retrait d'une saisie a son propre mot au fil", () => {
    const d1 = ok(eingabeUebernehmen(neu(OHNE_V), { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2) }));
    const d2 = ok(eingabeEntfernen(d1, { gleis: "ngl1", feld: "vArbeitKmh", akteur: PLANER, zeit: T(3) }));
    expect(spurZeilen(d2)[0]).toMatchObject({ wort: "Eingabe entfernt", gleis: "ngl1", feldWort: "Geschwindigkeit aus 2.9 [km/h]", wert: null });
    expect(spurZeilen({ spur: [{ aktion: "neuer_schritt", von: null, zeit: T(1), version: 1 }] })[0]).toMatchObject({ wort: "Schritt ohne Beschreibung", name: "" });
  });
});

describe("② une saisie tapée devient une valeur signée", () => {
  it("la frappe se lit en nombre : virgule allemande admise, vide ou texte refusés", () => {
    expect(zahlLesen("80")).toBe(80);
    expect(zahlLesen(" 12,400 ")).toBe(12.4);
    expect(zahlLesen("12.4")).toBe(12.4);
    expect(zahlLesen("0")).toBe(0);
    for (const leer of ["", "   ", "abc", "12 km", null, undefined]) expect(zahlLesen(leer), String(leer)).toBeUndefined();
    expect(wertText("kmVon", 12.4)).toBe("12,400");
    expect(wertText("vArbeitKmh", 80)).toBe("80");
    expect(wertText("raeumzeitS", null)).toBe("");
    expect(gleisName("ngl2")).toEqual({ wort: "Nachbargleis", nr: "2" });
    expect(gleisName("agl1")).toEqual({ wort: "Arbeitsgleis", nr: "1" });
  });

  it("chaque champ de KORREKTUR_FELDER a son libellé, et seulement eux", () => {
    expect(FELD_WORT.map(([feld]) => feld)).toEqual([...KORREKTUR_FELDER]);
    for (const [, wort] of FELD_WORT) expect(wort.length).toBeGreaterThan(3);
  });

  it("la vitesse qui manque se saisit : la feuille sort, la saisie porte son auteur et son heure", () => {
    const d = neu(OHNE_V);
    expect(planVon(d).blaetter).toEqual([]);
    const d2 = ok(eingabeUebernehmen(d, { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2) }));
    expect(d2.korrekturen).toEqual({ ngl1: { vArbeitKmh: { wert: 80, von: PLANER, zeit: T(2) } } });
    expect(planVon(d2).blaetter[0].links.annaeherungsstreckeM).toBe(560);
    const feld = gleisAnsicht(d2).find((g) => g.schluessel === "ngl1").felder.find((f) => f.feld === "vArbeitKmh");
    expect(feld).toMatchObject({ gelesen: null, korrektur: { wert: 80, von: PLANER, zeit: T(2) } });
    // Le plan lu n'a pas bougé.
    expect(d2.modell.gleise[1].vArbeitKmh).toBeNull();
  });

  it("les km se tapent à l'allemande", () => {
    const d = ok(eingabeUebernehmen(neu(), { gleis: "ngl1", feld: "kmVon", text: "12,350", akteur: PLANER, zeit: T(2) }));
    expect(d.korrekturen.ngl1.kmVon.wert).toBe(12.35);
  });

  it("refus : rien de tapé, du texte, un nombre négatif, une voie inconnue, pas de compte", () => {
    const d = neu();
    const versuch = (mehr) => eingabeUebernehmen(d, { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2), ...mehr });
    expect(versuch({ text: "" })).toEqual({ fehler: "wert_ungueltig" });
    expect(versuch({ text: "schnell" })).toEqual({ fehler: "wert_ungueltig" });
    expect(versuch({ text: "-5" })).toEqual({ fehler: "wert_ungueltig" });
    expect(versuch({ gleis: "ngl9" })).toEqual({ fehler: "gleis_unbekannt" });
    expect(versuch({ feld: "name" })).toEqual({ fehler: "feld_unbekannt" });
    expect(versuch({ akteur: null })).toEqual({ fehler: "akteur_fehlt" });
  });

  it("retirer la saisie rend le blocage", () => {
    const d2 = ok(eingabeUebernehmen(neu(OHNE_V), { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2) }));
    const d3 = ok(eingabeEntfernen(d2, { gleis: "ngl1", feld: "vArbeitKmh", akteur: PLANER, zeit: T(3) }));
    expect(d3.korrekturen).toEqual({});
    expect(ablaufAnsicht(d3, PLANER, {}).offen.map((h) => h.code)).toEqual(expect.arrayContaining(["geschwindigkeit_2_9_fehlt"]));
  });

  it("la Räumzeit d'une voie de travail se lit dans l'Abschnitt 1, comme le calcul ; une voie voisine n'en a pas", () => {
    const sicht = gleisAnsicht(neu(MIT_RAEUMZEIT));
    const raeumzeit = (k) => sicht.find((g) => g.schluessel === k).felder.find((f) => f.feld === "raeumzeitS").gelesen;
    expect(raeumzeit("agl1")).toBe(5);
    expect(raeumzeit("ngl1")).toBeNull();
    expect(sicht.map((g) => [g.wort, g.nr])).toEqual([["Arbeitsgleis", 1], ["Nachbargleis", 1], ["Nachbargleis", 2]]);
  });

  it("corriger un dossier contrôlé le rouvre : l'écran repasse en entwurf, version 2, et le dit au fil", () => {
    const d = ok(eingabeUebernehmen(geprueft(), { gleis: "ngl1", feld: "vArbeitKmh", text: "160", akteur: PLANER, zeit: T(4) }));
    expect(d).toMatchObject({ zustand: ZUSTAND.ENTWURF, version: 2, pruefer: null, gepruefterPlan: null });
    const html = bild(d);
    expect(html).toContain("Dossier wieder geöffnet");
    expect(marke(html, "projektierung-dossier-festgeschrieben")).toBeNull();
    expect(marke(html, "projektierung-dossier-eingabe-ngl1-vArbeitKmh")).not.toBeNull();
  });
});

describe("③ les alertes, par espèce ; une borne officielle ne s'acquitte pas sans remarque", () => {
  it("trois espèces, dans l'ordre : à corriger, à acquitter, pour information", () => {
    expect(ablaufAnsicht(neu(OHNE_V), PLANER, {}).gruppen.map((g) => g.art)).toEqual(["sperrend", "info"]);
    const sicht = ablaufAnsicht(neu(FA_140), PLANER, {});
    expect(sicht.gruppen.map((g) => g.art)).toEqual(["zu_quittieren", "info"]);
    expect(sicht.gruppen[0].hinweise.map((h) => h.code)).toEqual(["feste_absperrung_121_160"]);
    expect(sicht.gruppen[1].hinweise.map((h) => h.code)).toContain("fa_element_fehlt");
    // Une information ne retient pas le dossier ; l'alerte à acquitter, si.
    expect(sicht.offen.map((h) => h.code)).toEqual(["feste_absperrung_121_160"]);
    const pret = ablaufAnsicht(neu(), PLANER, {});
    expect(pret.gruppen.map((g) => g.art)).toEqual(["info"]);
    // Défaut « punktuell » : le comptage des feuilles signées se dit en information (warngeber_wie_blaetter).
    expect(pret.gruppen[0].hinweise.map((h) => h.code)).toEqual(expect.arrayContaining(["warngeber_wie_blaetter", "system_ohne_grenzen_geprueft"]));
    expect(pret.offen).toEqual([]);
  });

  it("la liste des bornes officielles ne nomme que des alertes connues, et toutes à acquitter", () => {
    expect(BEMERKUNG_PFLICHT.length).toBeGreaterThan(5);
    for (const code of BEMERKUNG_PFLICHT) {
      expect(HINWEIS_TEXT[code], code).toBeTruthy();
      expect(hinweisArt(code), code).toBe("zu_quittieren");
    }
  });

  it("borne officielle : sans remarque, refus en phrase ; avec remarque, acquittée et signée", () => {
    const d = neu(FA_140);
    const h = hinweiseVon(d).find((x) => x.code === "feste_absperrung_121_160");
    for (const bemerkung of [undefined, "", "   "]) {
      expect(hinweisQuittieren(d, { schluessel: h.schluessel, bemerkung, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "bemerkung_fehlt" });
    }
    expect(fehlerSatz("bemerkung_fehlt")).toContain("amtlichen Grenzwert");
    const d2 = ok(hinweisQuittieren(d, { schluessel: h.schluessel, bemerkung: " Regelungen aus 2.15 liegen vor ", akteur: PLANER, zeit: T(2) }));
    expect(d2.quittiert[h.schluessel]).toEqual({ von: PLANER, zeit: T(2), bemerkung: "Regelungen aus 2.15 liegen vor" });
    expect(ablaufAnsicht(d2, PLANER, {}).offen).toEqual([]);
  });

  it("une alerte ordinaire s'acquitte sans remarque ; une bloquante ou une inconnue, jamais", () => {
    const d = neu(MIT_RAEUMZEIT);
    const [h] = hinweiseVon(d);
    expect(h).toMatchObject({ code: "raeumzeit_nicht_in_frist", art: "zu_quittieren" });
    expect(ok(hinweisQuittieren(d, { schluessel: h.schluessel, akteur: PLANER, zeit: T(2) })).quittiert[h.schluessel].bemerkung).toBe("");
    const gesperrt = neu(OHNE_V);
    const sperre = hinweiseVon(gesperrt).find((x) => x.code === "geschwindigkeit_2_9_fehlt");
    expect(hinweisQuittieren(gesperrt, { schluessel: sperre.schluessel, bemerkung: "gelesen", akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "sperrend_nicht_quittierbar" });
    expect(hinweisQuittieren(d, { schluessel: "gibt|es|nicht", bemerkung: "x", akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "hinweis_unbekannt" });
    expect(hinweisQuittieren(d, { schluessel: h.schluessel, akteur: null, zeit: T(2) })).toEqual({ fehler: "akteur_fehlt" });
  });

  it("à l'écran : la remarque exigée est annoncée ; acquittée, l'alerte montre qui, quand et la remarque", () => {
    const d = neu(FA_140);
    const html = bild(d);
    expect(anzahl(html, "Bemerkung (erforderlich)")).toBe(1);   // 17.11.2026 : annoncée dans le champ même (cartes des Hinweise)
    expect(anzahl(html, "projektierung-dossier-quittieren-")).toBe(1);
    expect(marke(html, "projektierung-dossier-zur-pruefung")).toContain("disabled");
    expect(bild(neu(MIT_RAEUMZEIT))).not.toContain("Bemerkung (erforderlich)");
    const h = hinweiseVon(d).find((x) => x.code === "feste_absperrung_121_160");
    const d2 = ok(hinweisQuittieren(d, { schluessel: h.schluessel, bemerkung: "Regelungen aus 2.15 liegen vor", akteur: PLANER, zeit: T(2) }));
    const danach = bild(d2);
    expect(danach).toContain("quittiert");
    expect(danach).toContain("Regelungen aus 2.15 liegen vor");
    expect(danach).not.toContain("projektierung-dossier-quittieren-");
    expect(marke(danach, "projektierung-dossier-zur-pruefung")).not.toContain("disabled");
    // Chez le Planprüfer, l'acquittement se lit, il ne se refait pas.
    const beimPruefer = bild(ok(zurPruefungGeben(d2, { akteur: PLANER, zeit: T(3) })), PRUEFER);
    expect(beimPruefer).toContain("Regelungen aus 2.15 liegen vor");
    expect(beimPruefer).not.toContain("projektierung-dossier-bemerkung-");
  });

  it("les réglages de la maison entrent dans le calcul, mais ne touchent pas un calcul figé", () => {
    const haus = { sicherheitszuschlagS: 35 };
    expect(ablaufAnsicht(neu(), PLANER, {}).plan.blaetter[0].zuschlagS).toBe(25);
    expect(ablaufAnsicht(neu(), PLANER, haus).plan.blaetter[0].zuschlagS).toBe(35);
    expect(ablaufAnsicht(neu(), PLANER, undefined).plan.blaetter[0].zuschlagS).toBe(25);
    expect(ablaufAnsicht(geprueft(), PLANER, haus).plan.blaetter[0].zuschlagS).toBe(25);
  });
});

describe("④ le contrôle à deux", () => {
  it("qui regarde : le Planer, une deuxième personne, ou personne ; le compte se reconnaît à son id", () => {
    const d = inPruefung();
    expect(pruefRolle(d, PLANER)).toBe(ROLLE.PLANER);
    expect(pruefRolle(d, { id: "u-1", name: "Anderer Name" })).toBe(ROLLE.PLANER);
    expect(pruefRolle(d, PRUEFER)).toBe(ROLLE.ZWEITE_PERSON);
    expect(pruefRolle(d, null)).toBe(ROLLE.OHNE_KONTO);
    expect(pruefRolle(d, { name: "ohne id" })).toBe(ROLLE.OHNE_KONTO);
  });

  it("l'affichage suit la décision de dossier.js : refusé au Planer, accordé à l'autre", () => {
    const d = inPruefung();
    expect(pruefungAbschliessen(d, { akteur: PLANER, zeit: T(3), ergebnis: "geprueft" }).fehler).toBe("planer_darf_nicht_pruefen");
    expect(marke(bild(d, PLANER), "projektierung-dossier-pruefen")).toContain("disabled");
    expect(ok(pruefungAbschliessen(d, { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" })).zustand).toBe(ZUSTAND.GEPRUEFT);
    expect(marke(bild(d, PRUEFER), "projektierung-dossier-pruefen")).not.toContain("disabled");
  });

  it("la feuille d'un dossier contrôlé porte les deux noms, dates à l'allemande ; un entwurf n'en porte aucun ; planification terminée, le Planer seul", () => {
    expect(blattAngaben(neu(MIT_RAEUMZEIT), "Banc GmbH")).toEqual({ status: "entwurf", planer: null, pruefer: null });
    // 17.11.2026 : plus aucun Hinweis ouvert, la sortie est complète (ausgabeStatus.js) ; la case du Planprüfer reste à la 2e personne.
    expect(blattAngaben(neu(), "Banc GmbH")).toEqual({ status: "vollstaendig", planer: { firma: "Banc GmbH", name: "Planer", datum: "01.03.2026" }, pruefer: null });
    expect(blattAngaben(geprueft(), "Banc GmbH")).toEqual({
      status: "geprueft",
      planer: { firma: "Banc GmbH", name: "Planer", datum: "02.03.2026" },
      pruefer: { firma: "Banc GmbH", name: "Prüfer", datum: "03.03.2026" },
    });
    expect(blattAngaben(geprueft()).planer.firma).toBe("");
  });
});

describe("⑤ un refus est une phrase, un geste du fil a son mot", () => {
  it("chaque refus que dossier.js peut rendre a sa phrase", () => {
    const codes = new Set([...DOSSIER_QUELLE.matchAll(/fehler: "([a-z0-9_]+)"/g)].map((m) => m[1]));
    expect(codes.size).toBeGreaterThan(10);
    expect([...codes].filter((c) => !FEHLER_SATZ[c])).toEqual([]);
    for (const [code, satz] of Object.entries(FEHLER_SATZ)) {
      expect(satz, code).toMatch(/^[A-ZÄÖÜ].*\.$/);
      expect(satz, code).not.toContain("_");
    }
  });

  it("un code inconnu, ou pas de code du tout, a une phrase de repli", () => {
    expect(fehlerSatz("gibt_es_nicht")).toBe("Dieser Schritt wurde abgelehnt.");
    expect(fehlerSatz(undefined)).toBe("Dieser Schritt wurde abgelehnt.");
    expect(fehlerSatz("planer_darf_nicht_pruefen")).toBe("Wer die Planung durchgeführt hat, darf die Planprüfung nicht durchführen.");
  });

  it("chaque geste que dossier.js écrit au fil a son mot", () => {
    const aktionen = new Set([...DOSSIER_QUELLE.matchAll(/fadenMit\([a-z]+, "([a-z_]+)"/g)].map((m) => m[1]));
    expect(aktionen.size).toBeGreaterThanOrEqual(9);
    expect([...aktionen].filter((a) => !SPUR_WORT[a])).toEqual([]);
  });

  it("l'écran n'écrit aucune règle : pas de stockage, pas de réseau, et le dossier reçu n'est jamais modifié", () => {
    expect(QUELLE).not.toMatch(/localStorage|sessionStorage|indexedDB|supabase|fetch\(/);
    const d = neu(OHNE_V);
    const vorher = JSON.stringify(d);
    eingabeUebernehmen(d, { gleis: "ngl1", feld: "vArbeitKmh", text: "80", akteur: PLANER, zeit: T(2) });
    ablaufAnsicht(d, PLANER, { sicherheitszuschlagS: 35 });
    bild(d);
    expect(JSON.stringify(d)).toBe(vorher);
  });
});

describe("⑥ les phrases de l'écran", () => {
  /** Tout ce que l'écran passe à tt() : les littéraux, et les mots déclarés en tête de fichier. */
  const worte = () => {
    const w = new Set();
    for (const m of QUELLE.matchAll(/\btt\("([^"]+)"\)/g)) w.add(m[1]);
    for (const m of QUELLE.matchAll(/\["[a-zA-Z]+", "([^"]+)"\]/g)) w.add(m[1]);
    for (const m of QUELLE.matchAll(/\]: "([^"]+)"/g)) if (!m[1].startsWith("kf-")) w.add(m[1]);
    return w;
  };

  it("le relevé trouve bien les phrases : littéraux, libellés des champs, refus, mots du fil", () => {
    const w = worte();
    expect(w.size).toBeGreaterThan(50);
    for (const satz of [...Object.values(FEHLER_SATZ), ...Object.values(SPUR_WORT), ...FELD_WORT.map(([, wort]) => wort), "Zur Planprüfung geben", "Exportiert"]) expect(w.has(satz), satz).toBe(true);
  });

  it("aucune phrase ne porte de valeur variable : tt() ne reçoit ni gabarit ni addition", () => {
    expect(QUELLE).not.toMatch(/\btt\(`/);
    expect(QUELLE).not.toMatch(/\btt\("[^"]*" \+/);
  });
});

describe("⑦ les gestes neufs du cycle de vie, à l'écran (16.11.2026)", () => {
  const DRITTER = { id: "u-3", name: "Dritter" };

  it("entwurf : une alerte acquittée offre « Quittung zurücknehmen » ; retirée, elle se réacquitte et le fil le dit", () => {
    const d = neu(MIT_RAEUMZEIT);
    const [h] = hinweiseVon(d);
    const q = ok(hinweisQuittieren(d, { schluessel: h.schluessel, bemerkung: "gelesen", akteur: PLANER, zeit: T(2) }));
    const html = bild(q);
    expect(anzahl(html, "projektierung-dossier-quittung-zurueck-")).toBe(1);
    expect(html).toContain("Quittung zurücknehmen");
    const zurueck = ok(quittungZuruecknehmen(q, { schluessel: h.schluessel, akteur: PLANER, zeit: T(3) }));
    const danach = bild(zurueck);
    expect(danach).not.toContain("projektierung-dossier-quittung-zurueck-");
    expect(anzahl(danach, "projektierung-dossier-quittieren-")).toBe(1);
    expect(spurZeilen(zurueck)[0]).toMatchObject({ wort: "Quittung zurückgenommen", hinweisCode: "raeumzeit_nicht_in_frist", quittung: { von: PLANER, bemerkung: "gelesen" } });
    expect(danach).toContain("Quittung zurückgenommen");
    // Chez le Planprüfer, un acquittement ne se retire pas.
    expect(bild(ok(zurPruefungGeben(q, { akteur: PLANER, zeit: T(3) })), PRUEFER)).not.toContain("projektierung-dossier-quittung-zurueck-");
  });

  it("zur_pruefung : le Planer peut reprendre son dossier avec un motif ; la deuxième personne n'a que « Zurück an den Planer »", () => {
    const beimPlaner = bild(inPruefung(), PLANER);
    expect(marke(beimPlaner, "projektierung-dossier-zurueckholen")).toContain("disabled");
    expect(marke(beimPlaner, "projektierung-dossier-zurueckholen-grund")).not.toBeNull();
    expect(marke(bild(inPruefung(), PRUEFER), "projektierung-dossier-zurueckholen")).toBeNull();
    const geholt = ok(zurueckInEntwurf(inPruefung(), { akteur: PLANER, zeit: T(3), grund: "Eingabe fehlt" }));
    expect(spurZeilen(geholt)[0]).toMatchObject({ wort: "Vom Planer aus der Planprüfung zurückgeholt", grund: "Eingabe fehlt" });
    // Repris par le Planer, ce n'est pas un renvoi du Planprüfer.
    expect(letzteRueckgabe(geholt)).toBeNull();
    expect(marke(bild(geholt), "projektierung-dossier-rueckgabe")).toBeNull();
  });

  it("qui a planifié ne contrôle pas : celui qui a réglé une valeur voit le contrôle refusé", () => {
    const d = ok(zurPruefungGeben(ok(optionSetzen(neu(), { feld: "planKmAbsteigend", wert: true, akteur: PRUEFER, zeit: T(2) })), { akteur: PLANER, zeit: T(3) }));
    expect(pruefRolle(d, PRUEFER)).toBe(ROLLE.PLANER);
    expect(marke(bild(d, PRUEFER), "projektierung-dossier-pruefen")).toContain("disabled");
    expect(pruefRolle(d, DRITTER)).toBe(ROLLE.ZWEITE_PERSON);
    expect(marke(bild(d, DRITTER), "projektierung-dossier-pruefen")).not.toContain("disabled");
    expect(ablaufAnsicht(d, DRITTER, {}).planende.map((p) => p.name).sort()).toEqual(["Planer", "Prüfer"]);
  });

  it("geprueft : « Neue Version anlegen » attend son motif ; la version contrôlée reste listée et se compare", () => {
    const d = geprueft();
    const html = bild(d, PLANER);
    expect(marke(html, "projektierung-dossier-neue-version")).toContain("disabled");
    expect(marke(html, "projektierung-dossier-neue-version")).toContain(FEHLER_SATZ.grund_neue_version_fehlt);
    expect(marke(html, "projektierung-dossier-neue-version-grund")).not.toBeNull();
    expect(marke(html, "projektierung-dossier-versionen")).toBeNull();
    expect(marke(bild(d, null), "projektierung-dossier-neue-version")).toBeNull();
    expect(marke(bild(neu()), "projektierung-dossier-neue-version")).toBeNull();
    const v2 = ok(korrigieren(ok(neueVersion(d, { akteur: PLANER, zeit: T(4), grund: "Verlängerung der Betra" })), { gleis: "ngl1", feld: "kmVon", wert: 12.35, akteur: PLANER, zeit: T(5) }));
    const neuBild = bild(v2, PLANER);
    expect(neuBild).toContain("Geprüfte Versionen (1)");
    expect(marke(neuBild, "projektierung-dossier-version-1")).not.toBeNull();
    expect(marke(neuBild, "projektierung-dossier-version-vergleichen-1")).not.toBeNull();
    expect(neuBild).toContain("Verlängerung der Betra");
    expect(neuBild).toContain("Neue Version angelegt");
    expect(neuBild).toContain("Planprüfer: <b>Prüfer</b>");
    expect(spurZeilen(v2)[1]).toMatchObject({ wort: "Neue Version angelegt", grund: "Verlängerung der Betra", version: 2, aus: "geprueft" });
  });

  it("nouvelle lecture : ce qui n'a pas été repris est listé, et ses alertes ont leur phrase", () => {
    const alt = ok(korrigieren(neu(), { gleis: "ngl1", feld: "kmVon", wert: 12.35, akteur: PLANER, zeit: T(2) }));
    const r = neueLesungUebernehmen(alt, { id: "d-2", modell: siplaModell(schulfall({ ngl1: { km: "von km 12,400 bis km 13,200" }, tabellen: OHNE_LA })), datei: { name: "plan-v2.pdf" }, akteur: PLANER, zeit: T(5) });
    const html = bild(r.dossier);
    expect(marke(html, "projektierung-dossier-uebernahme")).not.toBeNull();
    expect(html).toContain("Neue Lesung des Sicherungsplans");
    expect(anzahl(html, 'data-anker="projektierung-dossier-nicht-uebernommen"')).toBe(1);
    expect(html).toContain(DOSSIER_TEXT.uebernahme_korrektur_gleis_geaendert);
    expect(html).not.toContain("Hinweis ohne Beschreibung");
    expect(html).toContain("Aus der bisherigen Lesung des Plans übernommen");
    expect(ablaufAnsicht(r.dossier, PLANER, {}).offen.map((h) => h.code)).toContain("uebernahme_korrektur_gleis_geaendert");
    expect(marke(bild(neu()), "projektierung-dossier-uebernahme")).toBeNull();
  });
});
