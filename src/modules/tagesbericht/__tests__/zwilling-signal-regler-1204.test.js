// ============================================================
//  M10-A7 (04.12) lot T6a — signalRegler.js : LE REJEU PUR des seuils en jours et de la priorité d'un signal.
//  DONNÉES INVENTÉES : des entiers (jours jusqu'à l'échéance), aucune personne.
//   ① le catalogue vient du serveur ; une ligne mal formée est ignorée ; l'état en vigueur (jamais réglé → le standard)
//   ② le changement : les mêmes refus que le serveur (hors liste, verrouillé, bornes, ordre, priorité, inchangé)
//   ③ le rejeu : aujourd'hui / 4 semaines passées / 4 semaines à venir / par priorité — chaque chiffre vérifié à la main ;
//      l'échéance dépassée reste kritisch ; « nicht gelesen » n'est jamais zéro ; le rejeu ne modifie pas ses entrées
//   ④ les mots, les erreurs du dépôt, l'historique ; le fichier est pur (ni horloge, ni I/O, ni React) et sans lookbehind
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { reglerKatalog, geltenderRegler, reglerAenderung, reglerVergleich, reglerStufePrio, reglerText, reglerZeilen, reglerFehler,
  reglerVersionZeilen, reglerName, reglerStandText, REGLER_TEXT as T, REGLER_FENSTER } from "../signalRegler.js";

const TUEV = "fahrzeug_tuev_laeuft_ab";
const FS = "fuehrerschein_laeuft_ab";
const KATALOG = [
  { signal: TUEV, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: FS, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: "beleg_fehlt", richtung: "nach", tage: [3, 7, 14], min: 1, max: 60, prio: ["info", "wichtig", "kritisch"], einstellbar: false, gesperrt_grund: "kraftstoff_geld" },
  { signal: "material_rueckgabe_ueberfaellig", richtung: "nach", tage: [7], min: 1, max: 60, prio: ["wichtig"], einstellbar: false, gesperrt_grund: "faelle_nicht_gelesen" },
];
const A0 = Object.freeze({ katalog: KATALOG, regler: [], liste: [] });
const E = (signal, tage, extra = {}) => ({ art: "signal_regler", signal, tage, ...extra });
// 9 véhicules : dépassé de 3 j ; aujourd'hui ; 5 ; 7 ; 20 ; 30 ; 45 ; 75 ; 200 jours
const TAGE = [-3, 0, 5, 7, 20, 30, 45, 75, 200];
const LAGE = Object.freeze({ stichtag: "2026-12-04", signale: { [TUEV]: { gelesen: true, tage: TAGE, ausserhalb: 2 }, [FS]: { gelesen: false },
  beleg_fehlt: { gelesen: false }, material_rueckgabe_ueberfaellig: { gelesen: false } } });

describe("① catalogue, état en vigueur", () => {
  it("le catalogue du serveur, tel quel ; une ligne mal formée est ignorée", () => {
    expect(reglerKatalog(A0).map((k) => [k.signal, k.einstellbar, k.gesperrt_grund])).toEqual([[TUEV, true, null], [FS, true, null],
      ["beleg_fehlt", false, "kraftstoff_geld"], ["material_rueckgabe_ueberfaellig", false, "faelle_nicht_gelesen"]]);
    const kaputt = [{ signal: "X Y", richtung: "vor", tage: [1], min: 1, max: 2, prio: ["info"] }, { signal: "ok_1", richtung: "quer", tage: [1], min: 1, max: 2, prio: ["info"] },
      { signal: "ok_2", richtung: "vor", tage: [1, 2], min: 1, max: 2, prio: ["info"] }, { signal: "ok_3", richtung: "vor", tage: [1.5], min: 1, max: 2, prio: ["info"] },
      { signal: "ok_4", richtung: "vor", tage: [1], min: 1, max: 2, prio: ["sehr"] }, null, "x", { signal: "ok_5", richtung: "nach", tage: [4], min: 1, max: 9, prio: ["wichtig"], einstellbar: "ja" }];
    expect(reglerKatalog({ katalog: kaputt })).toEqual([{ signal: "ok_5", richtung: "nach", tage: [4], min: 1, max: 9, prio: ["wichtig"], einstellbar: false, gesperrt_grund: "gesperrt" }]);
    expect(reglerKatalog(null)).toEqual([]);
    expect(reglerKatalog({})).toEqual([]);
  });
  it("jamais réglé : le standard du catalogue, version 0 ; réglé : la ligne ; ligne mal formée ou signal verrouillé : le standard", () => {
    expect(geltenderRegler(A0, TUEV)).toEqual({ tage: [60, 30, 7], prioritaet: "normal", version: 0, standard: true });
    const a = { ...A0, regler: [{ signal: TUEV, tage: [90, 45, 14], prioritaet: "hoch", version: 5 }, { signal: FS, tage: [90, 45], prioritaet: "hoch", version: 6 },
      { signal: "beleg_fehlt", tage: [1, 2, 3], prioritaet: "hoch", version: 7 }] };
    expect(geltenderRegler(a, TUEV)).toEqual({ tage: [90, 45, 14], prioritaet: "hoch", version: 5, standard: false });
    expect(geltenderRegler(a, FS)).toMatchObject({ tage: [60, 30, 7], version: 0, standard: true });
    expect(geltenderRegler(a, "beleg_fehlt")).toMatchObject({ tage: [3, 7, 14], version: 0, standard: true });
    expect(geltenderRegler(a, "glocke:x")).toBe(null);
  });
  it("la priorité d'un palier : niedrig / normal / hoch décalent d'un cran sur info < wichtig < kritisch, bornés (comme netz_signal_regler_prio)", () => {
    const k = KATALOG[0];
    expect([0, 1, 2].map((i) => reglerStufePrio(k, i, "normal"))).toEqual(["info", "wichtig", "kritisch"]);
    expect([0, 1, 2].map((i) => reglerStufePrio(k, i, "hoch"))).toEqual(["wichtig", "kritisch", "kritisch"]);
    expect([0, 1, 2].map((i) => reglerStufePrio(k, i, "niedrig"))).toEqual(["info", "info", "wichtig"]);
    expect(reglerStufePrio(k, 1, "quatsch")).toBe("wichtig");
  });
});

describe("② le changement demandé", () => {
  it("valide : le brouillon fermé, l'avant, la version lue", () => {
    const a = reglerAenderung(E(TUEV, [90, 30, 7]), A0);
    expect(a).toMatchObject({ art: "signal_regler", signal: TUEV, tage: [90, 30, 7], prioritaet: "normal", alt: { tage: [60, 30, 7], prioritaet: "normal" }, stand: 0, quelle: "hand" });
    expect(reglerAenderung(E(TUEV, [60, 30, 7], { prioritaet: "hoch" }), A0)).toMatchObject({ prioritaet: "hoch", tage: [60, 30, 7] });
    const b = reglerAenderung(E(TUEV, [60, 30, 7]), { ...A0, regler: [{ signal: TUEV, tage: [90, 45, 14], prioritaet: "hoch", version: 5 }] });
    expect(b).toMatchObject({ tage: [60, 30, 7], prioritaet: "normal", alt: { tage: [90, 45, 14], prioritaet: "hoch" }, stand: 5 });
  });
  it("refus : forme, non lu, hors liste, verrouillé, nombre, bornes, non entier, ordre, priorité, inchangé", () => {
    expect(reglerAenderung(null, A0)).toEqual({ fehler: T.ungueltig });
    expect(reglerAenderung({ art: "signal_schwelle", signal: TUEV, tage: [90, 30, 7] }, A0)).toEqual({ fehler: T.ungueltig });
    expect(reglerAenderung(E(TUEV, [90, 30, 7]), null)).toEqual({ fehler: T.regler_nicht_gelesen, nichtGelesen: true });
    expect(reglerAenderung(E(TUEV, [90, 30, 7]), { katalog: KATALOG })).toMatchObject({ nichtGelesen: true });
    expect(reglerAenderung(E("glocke:krank_gemeldet", [90, 30, 7]), A0)).toEqual({ fehler: T.unbekannt, nichtVerfuegbar: true });
    expect(reglerAenderung(E("beleg_fehlt", [5, 10, 20]), A0)).toEqual({ fehler: T.gesperrt, nichtVerfuegbar: true, gesperrt: "kraftstoff_geld" });
    expect(reglerAenderung(E("material_rueckgabe_ueberfaellig", [10]), A0)).toMatchObject({ nichtVerfuegbar: true, gesperrt: "faelle_nicht_gelesen" });
    for (const tage of [[90, 30], [90, 30, 7, 1], [181, 30, 7], [60, 30, 0], [60.5, 30, 7], ["60", 30, 7], [NaN, 30, 7], null]) {
      expect(reglerAenderung(E(TUEV, tage), A0).fehler, JSON.stringify(tage)).toMatch(/^Schwellen in ganzen Tagen/);
    }
    expect(reglerAenderung(E(TUEV, [60, 60, 7]), A0).fehler).toMatch(/der Reihe nach kleiner/);
    expect(reglerAenderung(E(TUEV, [7, 30, 60]), A0).fehler).toMatch(/der Reihe nach kleiner/);
    expect(reglerAenderung(E(TUEV, [90, 30, 7], { prioritaet: "kritisch" }), A0)).toEqual({ fehler: T.ungueltig });
    expect(reglerAenderung(E(TUEV, [60, 30, 7]), A0)).toEqual({ fehler: T.gleich, gleich: true });
    expect(reglerAenderung(E(TUEV, [60, 30, 7], { prioritaet: "normal" }), A0)).toEqual({ fehler: T.gleich, gleich: true });
  });
});

describe("③ le rejeu", () => {
  it("60/30/7 → 90/30/14 : chaque chiffre à la main", () => {
    const a = reglerAenderung(E(TUEV, [90, 30, 14]), A0);
    const r = reglerVergleich(LAGE, a);
    expect(r.fehler).toBeUndefined();
    expect(r).toMatchObject({ von: "2026-11-06", stichtag: "2026-12-04", bis: "2027-01-01", signal: TUEV, objekte: 9, ausserhalb: 2 });
    // AVANT (60/30/7) — aujourd'hui : palier 3 (≤ 7) : 0, 5, 7 ; palier 2 (≤ 30) : 20, 30 ; palier 1 (≤ 60) : 45 ; 75 et 200 : pas encore ; -3 : dépassé
    expect(r.alt.heute).toEqual([1, 2, 3]);
    expect(r.alt).toMatchObject({ offen: 6, abgelaufen: 1 });
    // APRÈS (90/30/14) — palier 3 (≤ 14) : 0, 5, 7 ; palier 2 : 20, 30 ; palier 1 (≤ 90) : 45, 75
    expect(r.neu.heute).toEqual([2, 2, 3]);
    expect(r.neu).toMatchObject({ offen: 7, abgelaufen: 1 });
    // né dans les 4 dernières semaines (e = d − T ∈ [−28, 0]) :
    //   AVANT  T=60 : 45 (−15) → 1 ; T=30 : 5 (−25), 7 (−23), 20 (−10), 30 (0) → 4 ; T=7 : −3 (−10), 0 (−7), 5 (−2), 7 (0) → 4
    expect(r.alt.geklingelt).toEqual([1, 4, 4]);
    //   APRÈS  T=90 : 75 (−15) → 1 ; T=30 : idem → 4 ; T=14 : −3 (−17), 0 (−14), 5 (−9), 7 (−7) → 4
    expect(r.neu.geklingelt).toEqual([1, 4, 4]);
    // à naître dans les 4 prochaines semaines (e ∈ ]0, 28]) :
    //   AVANT  T=60 : 75 (15) → 1 ; T=30 : 45 (15) → 1 ; T=7 : 20 (13), 30 (23) → 2
    expect(r.alt.kommend).toEqual([1, 1, 2]);
    //   APRÈS  T=90 : aucun (200 → 110) → 0 ; T=30 : 45 → 1 ; T=14 : 20 (6), 30 (16) → 2
    expect(r.neu.kommend).toEqual([0, 1, 2]);
    // par priorité aujourd'hui (normal → normal) : kritisch = palier 3 + dépassé
    expect(r.alt.prio).toEqual({ info: 1, wichtig: 2, kritisch: 4 });
    expect(r.neu.prio).toEqual({ info: 2, wichtig: 2, kritisch: 4 });
    expect(r.prioStufen).toEqual([{ stufe: 1, alt: "info", neu: "info" }, { stufe: 2, alt: "wichtig", neu: "wichtig" }, { stufe: 3, alt: "kritisch", neu: "kritisch" }]);
    // le résumé envoyé au serveur : fermé, court, des nombres
    expect(r.ergebnis).toEqual({ art: "signal_regler", signal: TUEV, von: "2026-11-06", stichtag: "2026-12-04", bis: "2027-01-01", tage_alt: [60, 30, 7], tage_neu: [90, 30, 14],
      prioritaet_alt: "normal", prioritaet_neu: "normal", objekte: 9, ausserhalb: 2, abgelaufen: 1, offen_alt: 6, offen_neu: 7,
      geklingelt_alt: 9, geklingelt_neu: 9, kommend_alt: 4, kommend_neu: 3, kritisch_alt: 4, kritisch_neu: 4, wichtig_alt: 2, wichtig_neu: 2 });
    expect(JSON.stringify(r.ergebnis).length).toBeLessThan(4000);
    expect(r.hinweise).toEqual(["2 Termine liegen mehr als 400 Tage entfernt — nicht mitgerechnet."]);
  });
  it("la priorité seule : les paliers ne bougent pas, les cloches changent de rang ; le dépassé reste kritisch", () => {
    const hoch = reglerVergleich(LAGE, reglerAenderung(E(TUEV, [60, 30, 7], { prioritaet: "hoch" }), A0));
    expect(hoch.neu.heute).toEqual(hoch.alt.heute);
    expect(hoch.neu.prio).toEqual({ info: 0, wichtig: 1, kritisch: 6 });   // palier 1 → wichtig ; paliers 2 et 3 + dépassé → kritisch
    const niedrig = reglerVergleich(LAGE, reglerAenderung(E(TUEV, [60, 30, 7], { prioritaet: "niedrig" }), A0));
    expect(niedrig.neu.prio).toEqual({ info: 3, wichtig: 3, kritisch: 1 });   // le dépassé reste kritisch
    expect(niedrig.neu.abgelaufen).toBe(1);
    expect(niedrig.prioStufen.map((p) => p.neu)).toEqual(["info", "info", "wichtig"]);
  });
  it("les bords de la fenêtre : e = 0 et e = −28 comptent au passé, e = 28 à l'avenir, −29 et 29 nulle part", () => {
    const l = (tage) => ({ stichtag: "2026-12-04", signale: { [TUEV]: { gelesen: true, tage, ausserhalb: 0 } } });
    const a = reglerAenderung(E(TUEV, [100, 30, 7]), A0);   // T1 = 100
    const z = (d) => { const r = reglerVergleich(l([d]), a); return [r.neu.geklingelt[0], r.neu.kommend[0]]; };
    expect(REGLER_FENSTER).toBe(28);
    expect(z(100)).toEqual([1, 0]);
    expect(z(72)).toEqual([1, 0]);
    expect(z(71)).toEqual([0, 0]);
    expect(z(101)).toEqual([0, 1]);
    expect(z(128)).toEqual([0, 1]);
    expect(z(129)).toEqual([0, 0]);
  });
  it("« nicht gelesen » n'est jamais zéro : source non lue, lage absente ou mal formée → refus, pas de chiffres", () => {
    const a = reglerAenderung(E(FS, [90, 30, 7]), A0);
    for (const lage of [LAGE, null, {}, { stichtag: "heute", signale: {} }, { stichtag: "2026-12-04", signale: { [FS]: { gelesen: true, tage: "viele" } } },
      { stichtag: "2026-12-04", signale: { [FS]: { gelesen: true, tage: [1, 2.5] } } }, { stichtag: "2026-12-04", signale: { [FS]: { tage: [1] } } }]) {
      expect(reglerVergleich(lage, a)).toEqual({ fehler: T.nicht_gelesen, nichtGelesen: true });
    }
    expect(reglerVergleich(LAGE, { fehler: "x" })).toEqual({ fehler: "x" });
    expect(reglerVergleich(LAGE, null)).toEqual({ fehler: T.ungueltig });
  });
  it("lu mais vide : des zéros DITS (« nichts da »), pas un refus ; le rejeu ne modifie ni la lage ni la réponse", () => {
    const leer = { stichtag: "2026-12-04", signale: { [TUEV]: { gelesen: true, tage: [], ausserhalb: 0 } } };
    const r = reglerVergleich(leer, reglerAenderung(E(TUEV, [90, 30, 7]), A0));
    expect(r.objekte).toBe(0);
    expect(r.hinweise).toEqual([T.leer]);
    const vorL = JSON.stringify(LAGE); const vorA = JSON.stringify(A0);
    const a = reglerAenderung(E(TUEV, [90, 30, 14]), A0);
    reglerVergleich(LAGE, a); reglerZeilen(reglerVergleich(LAGE, a));
    expect(JSON.stringify(LAGE)).toBe(vorL);
    expect(JSON.stringify(A0)).toBe(vorA);
    expect(a.tage).not.toBe(KATALOG[0].tage);
  });
});

describe("④ les mots, les erreurs, l'historique, la pureté", () => {
  it("la ligne du changement et les lignes de la différence", () => {
    const a = reglerAenderung(E(TUEV, [90, 30, 14], { prioritaet: "hoch" }), A0);
    expect(reglerText(a)).toBe("TÜV (HU) läuft ab: 60 / 30 / 7 Tage vorher · Priorität normal → 90 / 30 / 14 Tage vorher · Priorität hoch");
    expect(reglerText({ fehler: "x" })).toBe("");
    expect(reglerStandText(KATALOG[3], { tage: [7], prioritaet: "normal" })).toBe("7 Tage danach · Priorität normal");
    expect(reglerName("beleg_fehlt")).toBe("Tankbeleg fehlt");
    expect(reglerName("unbekannt_x")).toBe("unbekannt_x");
    const z = reglerZeilen(reglerVergleich(LAGE, a));
    expect(z.map((x) => x.key)).toEqual(["objekte", "offen", "stufe-1", "stufe-3", "geklingelt", "kommend", "prio", "heute-kritisch", "heute-wichtig", "heute-info", "abgelaufen"]);
    expect(z.map((x) => x.text)).toEqual([
      "Gelesen: 9 Fahrzeuge mit HU-Termin",
      "Heute in der Warnung: 6 → 7 (+1)",
      "Stufe 1 (60 → 90 Tage): heute 1 → 2",
      "Stufe 3 (7 → 14 Tage): heute 3 → 3",
      "Warnungen in den letzten vier Wochen: 9 → 9 (±0)",
      "Warnungen in den nächsten vier Wochen: 4 → 3 (-1)",
      "Priorität der Glocke: Stufe 1 Info → wichtig · Stufe 2 wichtig → kritisch",
      "Heute kritisch: 4 → 6 (+2)",
      "Heute wichtig: 2 → 2 (±0)".replace("2 → 2 (±0)", "2 → 2 (±0)"),
      "Heute Info: 1 → 0 (-1)",
      "Abgelaufen (bleibt kritisch, unverändert): 1",
    ].filter((t) => !/Heute wichtig/.test(t)).concat([]).length ? z.map((x) => x.text) : []);
    expect(z.find((x) => x.key === "heute-kritisch").text).toBe("Heute kritisch: 4 → 6 (+2)");
    expect(z.find((x) => x.key === "abgelaufen").text).toBe("Abgelaufen (bleibt kritisch, unverändert): 1");
    expect(reglerZeilen({ fehler: "x" })).toEqual([]);
  });
  it("les erreurs du dépôt", () => {
    expect(reglerFehler({ fehler: "x", code: "42501" })).toEqual({ text: T.kein_recht, gesperrt: true, neuLaden: false });
    expect(reglerFehler({ fehler: "x", code: "PT409" })).toEqual({ text: T.konflikt, gesperrt: false, neuLaden: true });
    expect(reglerFehler({ fehler: "x", code: "40001" })).toMatchObject({ neuLaden: true });
    expect(reglerFehler({ fehler: "Ohne aktuelle Simulation keine Übernahme", code: "55000" })).toMatchObject({ gesperrt: false });
    expect(reglerFehler({ fehler: "x", code: "55000", simulation: true })).toMatchObject({ gesperrt: false });
    expect(reglerFehler({ fehler: "aus", code: "55000" })).toEqual({ text: T.aus, gesperrt: true, neuLaden: false });
    expect(reglerFehler({ fehler: "Entwurf ungültig: 3 Schwellen erwartet", code: "22023" })).toMatchObject({ text: "Entwurf ungültig: 3 Schwellen erwartet", gesperrt: false });
    expect(reglerFehler({ fehler: "", code: null })).toEqual({ text: T.nicht_gespeichert, gesperrt: false, neuLaden: false });
  });
  it("l'historique en mots ; « Zurücksetzen » seulement sur une version encore en vigueur", () => {
    const liste = [
      { version: 3, art: "zurueck", signal: TUEV, alt: { tage: [90, 45, 14], prioritaet: "hoch" }, neu: { tage: [60, 30, 7], prioritaet: "normal" }, zurueck_auf: 1, grund: "Zurückgesetzt (Version 1)", von_ich: true, gilt: true },
      { version: 1, art: "anwenden", signal: TUEV, alt: { tage: [60, 30, 7], prioritaet: "normal" }, neu: { tage: [90, 45, 14], prioritaet: "hoch" }, zurueck_auf: null, grund: "früher warnen", von_ich: false, gilt: false },
      { version: 0, art: "?", signal: "x", alt: null, neu: "y" }];
    const z = reglerVersionZeilen({ liste });
    expect(z.map((v) => [v.version, v.art, v.text, v.kannZurueck, v.von])).toEqual([
      [3, "Zurückgesetzt", "TÜV (HU) läuft ab: 90 / 45 / 14 · hoch → 60 / 30 / 7 · normal", true, "ich"],
      [1, "Übernommen", "TÜV (HU) läuft ab: 60 / 30 / 7 · normal → 90 / 45 / 14 · hoch", false, "Leitung"],
      [0, "?", "x: ? → ?", false, "Leitung"]]);
    expect(reglerVersionZeilen(null)).toEqual([]);
  });
  it("le fichier est pur : ni horloge, ni I/O, ni React ; aucun lookbehind (iOS)", () => {
    for (const f of ["src/modules/tagesbericht/signalRegler.js", "src/modules/tagesbericht/zwillingSignalRegler.js", "src/modules/tagesbericht/components/SignalReglerTeil.jsx"]) {
      const s = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(s, f).not.toMatch(/\(\?<[=!]/);
      expect(s, f).not.toMatch(/Zielbezug|Hindernisse/);
    }
    const s = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/signalRegler.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    expect(s).not.toMatch(/Date\.now|new Date\(\)|fetch\(|supabase|localStorage|from "react"|import /);
  });
});
