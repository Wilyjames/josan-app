// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA COMPARAISON DE VERSIONS
//
//  ① deux états identiques : aucun écart ;
//  ② le plan lu : voies, mesures, vitesses, km, validité, textes ;
//  ③ les saisies et les réglages ;
//  ④ le résultat : Annäherungsstrecken, Warngeber, feuilles, alertes ;
//  ⑤ une version contrôlée face à la version en cours ;
//  ⑥ chaque paramètre et chaque réglage a son libellé ; l'écran se peint.
//  Personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { DOSSIER_ANGABEN, OPTION_FELDER, dossierAnlegen, korrigieren, neueLesungUebernehmen, neueVersion, optionSetzen, planVon, pruefungAbschliessen, versionLesen, zurPruefungGeben } from "../dossier.js";
import { BEREICH, dossierVergleich, eingabenVergleich, ergebnisVergleich, gleisBezug, lesungVergleich, modellVergleich, optionWort, optionenVergleich, wertText } from "../dossierVergleich.js";
import { ANGABE_WORT, DOSSIER_FEHLER_SATZ, DOSSIER_TEXT, PARAMETER_WORT, VERGLEICH_WORT } from "../hinweisTextDossier.js";
import { PARAMETER } from "../regelwerk.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";
import { schulfall } from "./siplaFixture.js";

const VersionVergleich = (await import("../components/VersionVergleich.jsx")).default;
const PLANER = { id: "u-1", name: "A. Planer" };
const PRUEFER = { id: "u-2", name: "B. Pruefer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const modell = (mehr = {}) => siplaModell(schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } }));
const neu = (mehr, id = "d-1") => dossierAnlegen({ id, modell: modell(mehr), datei: { name: "plan.pdf" }, akteur: PLANER, zeit: T(1) }).dossier;
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };
const codes = (zeilen) => zeilen.map((z) => z.code);
const eine = (zeilen, code) => zeilen.find((z) => z.code === code);

describe("① deux états identiques", () => {
  it("aucun écart, dans aucune part ; sans l'un des deux, un refus", () => {
    const v = dossierVergleich(neu(), neu());
    expect(v).toMatchObject({ gleich: true, anzahl: 0, bereiche: [], zeilen: [] });
    expect(v.kopf.alt).toMatchObject({ nummer: "XX9-26-00001", version: 1, zustand: "entwurf", datei: "plan.pdf" });
    expect(dossierVergleich(null, neu())).toEqual({ fehler: "vergleich_unvollstaendig" });
    expect(dossierVergleich(neu(), {})).toEqual({ fehler: "vergleich_unvollstaendig" });
    expect(lesungVergleich(modell(), modell())).toMatchObject({ gleich: true, anzahl: 0 });
    expect(lesungVergleich(null, modell())).toEqual({ fehler: "vergleich_unvollstaendig" });
    expect(DOSSIER_FEHLER_SATZ.vergleich_unvollstaendig).toMatch(/\.$/);
  });
});

describe("② le plan lu", () => {
  it("vitesse, km, mesure d'une voie : une ligne chacune, avec la voie, l'avant, l'après et la phrase", () => {
    const z = modellVergleich(modell(), modell({ ngl1: { km: "von km 12,400 bis km 13,200", massnahme: 4 }, tabellen: { v: { agl1: 0, ngl1: 80, ngl2: 0 } } }));
    expect(codes(z)).toEqual(["km_bis", "massnahme", "v_arbeit"]);
    expect(eine(z, "v_arbeit")).toEqual({ bereich: "plan", code: "v_arbeit", bezug: "Nachbargleis 1", was: "Geschwindigkeit aus 2.9", alt: "110 km/h", neu: "80 km/h",
      text: "Nachbargleis 1: Geschwindigkeit aus 2.9 geändert von 110 km/h auf 80 km/h." });
    expect(eine(z, "km_bis").text).toBe("Nachbargleis 1: bis km geändert von km 13,000 auf km 13,200.");
    expect(eine(z, "massnahme")).toMatchObject({ alt: "5", neu: "4" });
  });

  it("la validité, la Betra, un texte de l'Abschnitt 2, l'Abschnitt 1", () => {
    const a = modell();
    const b = JSON.parse(JSON.stringify(a));
    b.kopf.ausserKraft = { datum: "21.03.2026", uhrzeit: "17:00" };
    b.kopf.betra = "B-77";
    b.texte["2.14"] = "TWS höchstens 400 m";
    b.abschnitte1[0].laengeM = 200;
    b.abschnitte1[0].raeumzeitText = "5 s";
    const z = modellVergleich(a, b);
    expect(codes(z)).toEqual(["betra", "ausser_kraft", "arbeitsstelle_laenge", "raeumzeit_text", "text"]);
    expect(eine(z, "ausser_kraft").text).toBe("Außer Kraft ab geändert von 20.03.2026 17:00 auf 21.03.2026 17:00.");
    expect(eine(z, "betra").text).toBe("Betra neu: B-77.");
    expect(eine(z, "text")).toMatchObject({ was: "Text in Abschnitt 2.14", alt: "entfällt", neu: "TWS höchstens 400 m" });
    expect(eine(z, "arbeitsstelle_laenge")).toMatchObject({ bezug: "Abschnitt 1", alt: "60 m", neu: "200 m" });
  });

  it("une voie apparue ou disparue est un fait, pas huit lignes", () => {
    const a = modell();
    const b = JSON.parse(JSON.stringify(a));
    b.gleise = b.gleise.filter((g) => !(g.art === "ngl" && g.nr === 2));
    expect(modellVergleich(a, b).map((x) => x.text)).toEqual(["Gleis entfallen: Nachbargleis 2 · 9998-1, von Musterstadt nach Dorfhausen."]);
    expect(modellVergleich(b, a).map((x) => [x.code, x.alt, x.neu])).toEqual([["gleis_neu", "—", "9998-1, von Musterstadt nach Dorfhausen"]]);
    expect(gleisBezug("agl1")).toBe("Arbeitsgleis 1");
    expect(gleisBezug("irgendwas")).toBe("irgendwas");
  });
});

describe("③ les saisies et les réglages", () => {
  it("une saisie posée, changée, retirée", () => {
    const k = (wert) => ({ ngl1: { kmVon: { wert, von: PLANER, zeit: T(2) } } });
    expect(eingabenVergleich({}, k(12.35)).map((z) => z.text)).toEqual(["Nachbargleis 1: Eingabe von km neu: km 12,350."]);
    expect(eingabenVergleich(k(12.35), k(12.3))[0]).toMatchObject({ bereich: BEREICH.EINGABEN, alt: "km 12,350", neu: "km 12,300" });
    expect(eingabenVergleich(k(12.35), {})[0].text).toBe("Nachbargleis 1: Eingabe von km entfällt, bisher km 12,350.");
    expect(eingabenVergleich(k(12.35), k(12.35))).toEqual([]);
  });

  it("un paramètre avec son unité, un choix en mots, un réglage composé, un réglage par voie", () => {
    const z = optionenVergleich(
      { sicherheitszuschlagS: 30, asVerfahren: "tabelle", gleisWerte: { ngl1: { faMitReduzierung: true } } },
      { sicherheitszuschlagS: 35, asVerfahren: "formel", tunnel: { kmVon: 12.5, kmBis: 12.9, nischen: false }, gleisWerte: { ngl1: { faMitReduzierung: true }, ngl2: { gbm: true } }, planKmAbsteigend: true },
    );
    expect(z.map((x) => x.text)).toEqual([
      "Ermittlung der Annäherungsstrecke geändert von nach amtlicher Tabelle auf genaue Geschwindigkeit, Formel.",
      "Nachbargleis 2: Angaben zum Gleis neu: Gleisbaumaschinen ja.",
      "Kilometer fallen im Lageplan von links nach rechts neu: ja.",
      "Sicherheitszuschlag geändert von 30 s auf 35 s.",
      "Tunnel neu: von km 12,500, bis km 12,900, Nischen oder Sicherheitsraum nein.",
    ]);
    expect(wertText(undefined)).toBe("—");
    expect(wertText([])).toBe("—");
    expect(optionWort("gibt_es_nicht")).toBe("gibt_es_nicht");
  });
});

describe("④ le résultat calculé", () => {
  it("vitesse plus haute : Annäherungsstrecken, débuts, tableau 3.1 ; le nombre de feuilles ne bouge pas", () => {
    const a = neu();
    const b = ok(korrigieren(a, { gleis: "ngl1", feld: "vArbeitKmh", wert: 160, akteur: PLANER, zeit: T(2) }));
    const z = ergebnisVergleich(planVon(a), planVon(b));
    expect(eine(z, "as_links")).toMatchObject({ alt: "840 m", neu: "1120 m", bezug: "Blatt 9999-2, von Beispielheim nach Musterstadt" });
    expect(eine(z, "as_rechts").text).toBe("Blatt 9999-2, von Beispielheim nach Musterstadt: Annäherungsstrecke rechts geändert von 840 m auf 1120 m.");
    expect(eine(z, "beginn_links")).toMatchObject({ alt: "km 11,560", neu: "km 11,280" });
    expect(eine(z, "tabelle31_annaeherungsstrecke")).toMatchObject({ bezug: "Tabelle 3.1, Nachbargleis 1", alt: "840 m", neu: "1120 m" });
    expect(eine(z, "blaetter_anzahl")).toBeUndefined();
    expect(z.filter((x) => x.code === "hinweis_neu").map((x) => x.hinweisCode)).toContain("geschwindigkeit_ueber_vzul");
  });

  it("chantier plus long : le nombre de Warngeber ; voie fermée : la feuille disparaît, plus de Projektierung", () => {
    const lang = ergebnisVergleich(planVon(neu()), planVon(neu({ abschnitt1: { laengeM: "200,00" } })));
    expect(eine(lang, "warngeber_summe")).toMatchObject({ was: "Warngeber aller Blätter", alt: "2" });
    expect(Number(eine(lang, "warngeber_summe").neu)).toBeGreaterThan(2);
    expect(eine(lang, "warngeber")).toBeTruthy();
    const zu = ergebnisVergleich(planVon(neu()), planVon(neu({ ngl1: { massnahme: 1 } })));
    expect(eine(zu, "projektierung_noetig").text).toBe("Projektierung nötig geändert von ja auf nein.");
    expect(eine(zu, "blaetter_anzahl")).toMatchObject({ alt: "1", neu: "0" });
    expect(eine(zu, "blatt_weg").text).toBe("Projektierungsblatt entfallen: 9999-2, von Beispielheim nach Musterstadt.");
    expect(zu.some((x) => x.code === "hinweis_weg")).toBe(true);
  });
});

describe("⑤ une version contrôlée face à la version en cours, et deux lectures", () => {
  it("la version 1 contrôlée garde son calcul ; la comparaison dit ce que la version 2 change", () => {
    const v1 = ok(pruefungAbschliessen(ok(zurPruefungGeben(neu(), { akteur: PLANER, zeit: T(2) })), { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }));
    let v2 = ok(neueVersion(v1, { akteur: PLANER, zeit: T(4), grund: "Zuschlag" }));
    v2 = ok(optionSetzen(v2, { feld: "sicherheitszuschlagS", wert: 35, akteur: PLANER, zeit: T(5) }));
    const v = dossierVergleich(versionLesen(v2, 1).dossier, v2, { haus: {} });
    expect(v.kopf).toMatchObject({ alt: { version: 1, zustand: "geprueft", archiv: true }, neu: { version: 2, zustand: "entwurf", archiv: false } });
    expect(v.bereiche.map((b) => b.bereich)).toEqual(["optionen", "ergebnis"]);
    expect(v.bereiche[0]).toMatchObject({ titel: "Einstellungen und Angaben" });
    expect(v.bereiche[0].zeilen[0].text).toBe("Sicherheitszuschlag neu: 35 s.");
    expect(eine(v.zeilen, "frist")).toMatchObject({ alt: "25 s", neu: "35 s" });
    expect(v.gleich).toBe(false);
    // Un réglage de la maison changé depuis ne touche pas la version contrôlée, seulement la version en cours.
    const mitHaus = dossierVergleich(versionLesen(v2, 1).dossier, ok(neueVersion(v1, { akteur: PLANER, zeit: T(4), grund: "x" })), { haus: { sicherheitszuschlagS: 30 } });
    expect(eine(mitHaus.zeilen, "zuschlag")).toMatchObject({ alt: "25 s", neu: "30 s" });
  });

  it("deux lectures du même plan : le fichier, la validité, et rien d'autre quand seules les dates changent", () => {
    const a = neu();
    const m2 = JSON.parse(JSON.stringify(a.modell)); m2.kopf.ausserKraft = { datum: "27.03.2026", uhrzeit: "17:00" };
    const b = neueLesungUebernehmen(a, { id: "d-2", modell: m2, datei: { name: "plan-v2.pdf" }, akteur: PLANER, zeit: T(5) }).dossier;
    const v = dossierVergleich(a, b);
    expect(codes(v.zeilen)).toEqual(["datei", "ausser_kraft"]);
    expect(v.kopf.neu).toMatchObject({ lesung: 2, datei: "plan-v2.pdf" });
  });
});

describe("⑥ les libellés, et l'écran", () => {
  it("chaque paramètre de règle et chaque réglage du dossier a son libellé, sans code nu", () => {
    for (const k of [...Object.keys(PARAMETER), ...Object.keys(PARAMETER_WEITERE)]) expect(PARAMETER_WORT[k], k).toBeTruthy();
    expect(Object.keys(PARAMETER_WORT).filter((k) => !(k in PARAMETER) && !(k in PARAMETER_WEITERE))).toEqual([]);
    for (const k of [...DOSSIER_ANGABEN, "planKmAbsteigend", "einschaltungWahl"]) expect(ANGABE_WORT[k], k).toBeTruthy();
    for (const k of OPTION_FELDER) expect(optionWort(k), k).not.toBe(k);
    for (const satz of [...Object.values(DOSSIER_TEXT), ...Object.values(DOSSIER_FEHLER_SATZ)]) { expect(satz).toMatch(/^[A-ZÄÖÜ].*\.$/); expect(satz).not.toContain("_"); }
    for (const titel of Object.values(VERGLEICH_WORT.bereich)) expect(titel.length).toBeGreaterThan(5);
  });

  it("VersionVergleich : les parts, les lignes, « kein Unterschied », et le refus en phrase", () => {
    const a = neu();
    const b = ok(optionSetzen(a, { feld: "sicherheitszuschlagS", wert: 35, akteur: PLANER, zeit: T(2) }));
    const html = renderToStaticMarkup(createElement(VersionVergleich, { alt: a, neu: b, haus: {} }));
    expect(html).toContain('data-anker="projektierung-vergleich-optionen"');
    expect(html).toContain('data-anker="projektierung-vergleich-ergebnis"');
    expect(html).not.toContain('data-anker="projektierung-vergleich-plan"');
    expect(html).toContain("Sicherheitszuschlag");
    expect(html).toContain("35 s");
    expect(html).toContain("XX9-26-00001");
    const gleich = renderToStaticMarkup(createElement(VersionVergleich, { alt: a, neu: a }));
    expect(gleich).toContain("Kein Unterschied.");
    expect(gleich).toContain("VERGLEICH (0)");
    expect(renderToStaticMarkup(createElement(VersionVergleich, { alt: null, neu: a }))).toContain("Zum Vergleich fehlt eine der beiden Versionen.");
  });
});
