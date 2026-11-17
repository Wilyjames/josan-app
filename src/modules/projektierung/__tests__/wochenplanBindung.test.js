// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA LIAISON DOSSIER ↔ WOCHENPLAN
//
//  ① un dossier retrouve ses Schichten et leurs écarts (validité au jour et à
//     l'heure, état du dossier, Betra, km, heures de 1.4) ;
//  ② le personnel exigé contre le personnel posé entre dans la liaison ;
//  ③ la proposition d'écriture : champ vide rempli, champ occupé jamais
//     écrasé, écriture Schicht par Schicht ou toutes, refaite au moment d'écrire ;
//  ④ le tableau de bord : classes, compteurs, urgence par date ;
//  ⑤ semaine vide et données manquantes : des Hinweise, pas de chute ;
//  ⑥ les deux écrans se peignent, avec des classes de la maison seulement ;
//  ⑦ chaque code a sa phrase.
//  Semaines, personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, planVon } from "../dossier.js";
import { emptyBlock } from "../../../lib/woche.js";
import { wocheAendern } from "../../../lib/wocheEntwurf.js";
import { arbeitszeiten, bindung, bindungPatch, dringlichkeit, tafel, tageZwischen, wochenplanVon, zustandAm } from "../wochenplanBindung.js";
import { projektierungKurz, schichtenLesen, vorschlagFuerSchicht, wochenplanMutator, zusatzAbgleich } from "../wochenplan.js";
import { WOCHENPLAN_TEXT } from "../hinweisTextWochenplan.js";
import { schulfall } from "./siplaFixture.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const Abschnitt = (await import("../components/WochenplanAbschnitt.jsx")).default;
const Tafel = (await import("../components/WochenplanTafel.jsx")).default;

const NR = "XX9-26-00001";
const PLANER = { id: "u-1", name: "Planer" };
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const neu = (mehr = {}) => dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } })), datei: { name: "plan.pdf" }, akteur: PLANER, zeit: "2026-03-01T10:00:00.000Z" }).dossier;
const geprueft = (d, zeit = "2026-03-05T10:00:00.000Z") => ({ ...d, zustand: "geprueft", pruefer: { id: "u-2", name: "Prüfer", zeit }, gepruefterPlan: planVon(d, { haus: {} }), spur: [...d.spur, { aktion: "zur_pruefung", zeit }, { aktion: "geprueft", zeit }] });
const VOLL = [["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]];

/** Une semaine : kaesten = [[titel, { jour: { uhrzeit, z, status } }, personnel]]. */
function woche(montag, kaesten) {
  return {
    tag: `W-${montag}`, monday: new Date(`${montag}T00:00:00`),
    blocks: kaesten.map(([titel, tage, pers = []]) => {
      const b = emptyBlock();
      b.titles = Array(7).fill(titel);
      for (const [d, t] of Object.entries(tage)) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", ...t };
      b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(null).map(() => ({ funktion, gemeldet, abgerechnet: "", auto: "" })) }));
      return b;
    }),
  };
}
const zit = (mehr = {}) => ({ z: { sipla: NR, ...mehr } });
const codes = (s) => s.befunde.map((b) => b.code);
const am = (b, datum) => b.schichten.find((s) => s.datum === datum);

describe("① le dossier retrouve ses Schichten et leurs écarts", () => {
  const weeks = [
    woche("2026-03-09", [["Musterstadt Gleismessung", { 0: { ...zit(), uhrzeit: "07:00-15:00" }, 1: zit(), 4: zit({ betra: "Betra 9999" }) }, VOLL], ["Dorfhausen", { 2: { z: { sipla: "ZZ3-26-00005" } } }]]),
    woche("2026-03-16", [["Musterstadt Gleismessung km 14,900", { 3: zit(), 4: { ...zit(), uhrzeit: "10:00-18:00" }, 5: zit(), 6: { ...zit(), status: "Storniert" } }, VOLL]]),
  ];

  it("cas nominal : dossier contrôlé, Schicht dans la validité, personnel complet → rien à dire", () => {
    const register = [["anna-beispiel", "150"], ["emil-probe", "400"], ["bert-muster", "425"], ["cem-probe", "425"]].map(([maId, code]) => ({ id: `q-${maId}`, maId, name: `Nachweis ${code}`, ablauf: "2027-12-31", fuerFunktionen: [code] }));
    const b = bindung({ dossier: geprueft(neu()), weeks, heute: "2026-03-08", qualis: register });
    expect(b.schichten.map((s) => s.datum)).toEqual(["2026-03-09", "2026-03-10", "2026-03-13", "2026-03-19", "2026-03-20", "2026-03-21", "2026-03-22"]);
    const di = am(b, "2026-03-10");
    expect(di.lage).toBe("innerhalb");
    expect(di.befunde.filter((f) => f.stufe === "abweichung")).toEqual([]);
    expect(di.ziel).toEqual({ view: "plan", weekTag: "W-2026-03-09", bi: 0 });
    expect(b.naechste.datum).toBe("2026-03-09");
    expect(b.dringlichkeit).toBe("sofort");
    expect(b.geprueft).toBe(true);
  });

  it("hors validité : avant l'heure d'entrée en vigueur, après l'heure de fin, après le dernier jour", () => {
    const b = bindung({ dossier: geprueft(neu()), weeks, heute: "2026-03-08", qualis: [] });
    expect(codes(am(b, "2026-03-09"))).toContain("schicht_beginn_vor_inkrafttreten");
    expect(am(b, "2026-03-09").lage).toBe("rand_vor");
    expect(codes(am(b, "2026-03-20"))).toContain("schicht_ende_nach_ausserkrafttreten");
    expect(codes(am(b, "2026-03-21"))).toContain("schicht_nach_geltung");
    expect(am(b, "2026-03-21").imZeitraum).toBe(false);
    expect(b.zaehler.ausserhalbGeltung).toBe(3);
  });

  it("Betra et km : la Betra d'une autre mesure et un km hors du plan sont des écarts", () => {
    const b = bindung({ dossier: geprueft(neu({ kopf: { betra: "4711/26" } })), weeks, heute: "2026-03-08", qualis: [] });
    expect(am(b, "2026-03-13").befunde.find((f) => f.code === "betra_weicht_ab")).toMatchObject({ schicht: "Betra 9999", plan: "4711/26", stufe: "abweichung" });
    expect(codes(am(b, "2026-03-10"))).not.toContain("betra_weicht_ab");
    expect(am(b, "2026-03-19").befunde.find((f) => f.code === "km_ausserhalb_plan")).toMatchObject({ km: [14.9] });
    const ohne = bindung({ dossier: geprueft(neu()), weeks, heute: "2026-03-08", qualis: [] });
    expect(codes(am(ohne, "2026-03-13"))).toContain("plan_ohne_betra");
  });

  it("une Schicht annulée n'est ni contrôlée ni à pourvoir", () => {
    const b = bindung({ dossier: geprueft(neu()), weeks, heute: "2026-03-08", qualis: [] });
    const so = am(b, "2026-03-22");
    expect(codes(so)).toEqual(["schicht_entfaellt"]);
    expect(so.besetzung).toBeNull();
    expect(so.uebernahme.uebernehmbar).toBe(false);
    expect(b.zaehler.entfallen).toBe(1);
  });

  it("dossier non contrôlé : écart quand la Schicht tourne demain, Hinweis quand elle est plus loin", () => {
    const b = bindung({ dossier: neu(), weeks, heute: "2026-03-09", qualis: [] });
    expect(am(b, "2026-03-10").befunde.find((f) => f.code === "dossier_nicht_geprueft_schicht_steht_an")).toMatchObject({ stufe: "abweichung", tage: 1 });
    expect(am(b, "2026-03-13").befunde.find((f) => f.code === "dossier_nicht_geprueft")).toMatchObject({ stufe: "hinweis" });
    expect(b.hinweise.map((h) => h.code)).toContain("kurzfassung_erst_nach_pruefung");
  });

  it("une Schicht passée qui a tourné avant le contrôle se dit ; après le contrôle, non", () => {
    const d = geprueft(neu(), "2026-03-10T09:00:00.000Z");
    expect(zustandAm(d, "2026-03-09")).toBe("entwurf");
    expect(zustandAm(d, "2026-03-10")).toBe("geprueft");
    const b = bindung({ dossier: d, weeks, heute: "2026-03-12", qualis: [] });
    expect(codes(am(b, "2026-03-09"))).toContain("schicht_lief_ohne_gepruefte_projektierung");
    expect(codes(am(b, "2026-03-10"))).not.toContain("schicht_lief_ohne_gepruefte_projektierung");
    expect(am(b, "2026-03-10").besetzung).toBeNull();
    expect(b.zaehler.vergangen).toBe(2);
  });

  it("les heures de 1.4 : période lue, horaire quotidien lu, autre forme signalée", () => {
    expect(arbeitszeiten(siplaModell(schulfall())).fenster[0]).toMatchObject({ art: "zeitraum", vonTag: "2026-03-09", vonZeit: "08:00", bisTag: "2026-03-20", bisZeit: "17:00" });
    expect(arbeitszeiten({ abschnitte1: [{ dauer: "09.03.2026 - 20.03.2026, jeweils 22:00 - 05:00 Uhr" }] }).fenster[0]).toMatchObject({ art: "taeglich", vonZeit: "22:00", bisZeit: "05:00", vonTag: "2026-03-09", bisTag: "2026-03-20" });
    expect(arbeitszeiten({ abschnitte1: [{ dauer: "nach Absprache" }] })).toEqual({ fenster: [], unlesbar: ["nach Absprache"] });
    const nachts = [woche("2026-03-09", [["Musterstadt", { 2: { ...zit(), uhrzeit: "22:00-06:00" } }, VOLL]])];
    const b = bindung({ dossier: geprueft(neu()), weeks: nachts, heute: "2026-03-08", qualis: [] });
    expect(am(b, "2026-03-11").befunde.find((f) => f.code === "schicht_ausserhalb_tageszeit_des_plans")).toMatchObject({ stufe: "hinweis", schicht: "22:00–06:00" });
  });

  it("les jours et l'urgence", () => {
    expect(tageZwischen("2026-02-27", "2026-03-02")).toBe(3);
    expect([-1, 0, 1, 2, 5, 30, null].map((t) => dringlichkeit(t))).toEqual(["ueberfaellig", "sofort", "sofort", "hoch", "mittel", "normal", "ohne_termin"]);
  });
});

describe("② le personnel dans la liaison", () => {
  it("un Handschalter manque, un titre est échu : deux écarts de la Schicht, comptés", () => {
    const weeks = [woche("2026-03-09", [["Musterstadt", { 1: zit(), 2: zit() }, VOLL.slice(0, 3)]])];
    const qualis = [{ id: "q1", maId: "anna-beispiel", name: "Sakra Befähigung", ablauf: "2026-03-10" }];
    const b = bindung({ dossier: geprueft(neu()), weeks, heute: "2026-03-08", qualis });
    expect(codes(am(b, "2026-03-10"))).toContain("besetzung_fehlt");
    expect(codes(am(b, "2026-03-10"))).not.toContain("qualifikation_abgelaufen");
    expect(codes(am(b, "2026-03-11"))).toContain("qualifikation_abgelaufen");
    expect(b.zaehler).toMatchObject({ besetzungFehlt: 2, qualifikationAbgelaufen: 1, abweichungen: 2 });
    expect(b.bedarf.rollen.map((r) => r.rolle)).toEqual(["sicherungsaufsicht", "bediener_warnsystem", "posten_handschalter"]);
  });
});

describe("③ la proposition d'écriture", () => {
  const weeks = [woche("2026-03-09", [["Musterstadt", { 1: zit(), 2: zit({ betra: "Betra 9999", artDerArbeit: "Stopfarbeiten" }), 3: { z: { sipla: `SiPla ${NR} liegt vor`, unterlagen: "Mappe 3" } } }, VOLL]])];
  const d = geprueft(neu({ kopf: { betra: "4711/26" } }));

  it("la ligne compacte et les quatre champs, d'un dossier contrôlé", () => {
    const b = bindung({ dossier: d, weeks, heute: "2026-03-08", qualis: [] });
    expect(b.vorschlag.kurz.text).toBe("Warnsystem mit Handschalter (HFE), 1 ATWS BED, 2 Sipo HFE, AS 840 m, 2 WG"); // wandernd, 60 m → punktuelle Warnung : 1 + 1
    expect(b.vorschlag.felder).toEqual({
      sipla: `SiPla ${NR} — Warnsystem mit Handschalter (HFE), 1 ATWS BED, 2 Sipo HFE, AS 840 m, 2 WG — gültig 09.03.2026 08:00 – 20.03.2026 17:00`,
      betra: "4711/26", artDerArbeit: "Gleismessung (Banc)", unterlagen: `Sicherungsplan ${NR}, Projektierungsblatt (1), Betra 4711/26`,
    });
  });

  it("avant le contrôle, la ligne calculée n'est pas proposée", () => {
    const m = siplaModell(schulfall());
    const v = vorschlagFuerSchicht(m, planVon(neu(), { haus: {} }), { zustand: "entwurf" });
    expect(v.felder.sipla).toBe(`SiPla ${NR} — gültig 09.03.2026 08:00 – 20.03.2026 17:00`);
    expect(v.felder.unterlagen).toBe(`Sicherungsplan ${NR}`);
    expect(v.hinweise).toEqual([{ code: "kurzfassung_erst_nach_pruefung" }]);
    expect(projektierungKurz({ blaetter: [], tabelle31: [{ sperrung: "Ja" }] }).text).toBe("Sperrung aller Gleise");
  });

  it("champs occupés : jamais écrasés, montrés comme conflit ; champs vides : proposés", () => {
    const b = bindung({ dossier: d, weeks, heute: "2026-03-08", qualis: [] });
    const mi = am(b, "2026-03-11");
    expect(mi.uebernahme.felder.sipla.status).toBe("nennt_plan");
    expect(mi.uebernahme.konflikte.map((k) => [k.feld, k.vorhanden])).toEqual([["artDerArbeit", "Stopfarbeiten"], ["betra", "Betra 9999"]]);
    expect(mi.uebernahme.gesetzt).toEqual(["unterlagen"]);
    expect(am(b, "2026-03-10").uebernahme.gesetzt).toEqual(["artDerArbeit", "betra", "unterlagen"]);
    expect(zusatzAbgleich({ betra: "Betra Nr. 4711/26 (Berichtigung 1)" }, b.vorschlag).felder.betra.status).toBe("enthaelt");
    expect(b.zaehler).toMatchObject({ uebernehmbar: 3, konflikte: 2 });
  });

  it("le patch : toutes les Schichten ou une seule ; l'écriture ne touche que les champs vides", () => {
    const b = bindung({ dossier: d, weeks, heute: "2026-03-08", qualis: [] });
    const alle = bindungPatch(b);
    expect(alle.eintraege.map((e) => [e.datum, e.monat, e.gesetzt.length])).toEqual([["2026-03-10", "2026-03", 3], ["2026-03-11", "2026-03", 1], ["2026-03-12", "2026-03", 2]]);
    expect(alle.wochen).toEqual(["W-2026-03-09"]);
    const eine = bindungPatch(b, { auswahl: [am(b, "2026-03-11").schluessel] });
    expect(eine.eintraege).toHaveLength(1);
    const bericht = [];
    const nach = wocheAendern(weeks[0], wochenplanMutator(alle, "W-2026-03-09", bericht));
    expect(nach.blocks[0].days[1].z).toEqual({ sipla: NR, artDerArbeit: "Gleismessung (Banc)", betra: "4711/26", unterlagen: b.vorschlag.felder.unterlagen });
    expect(nach.blocks[0].days[2].z).toMatchObject({ sipla: NR, betra: "Betra 9999", artDerArbeit: "Stopfarbeiten", unterlagen: b.vorschlag.felder.unterlagen });
    expect(nach.blocks[0].days[3].z).toMatchObject({ sipla: `SiPla ${NR} liegt vor`, unterlagen: "Mappe 3", betra: "4711/26" });
    expect(weeks[0].blocks[0].days[1].z).toEqual({ sipla: NR });
    expect(bericht.map((r) => r.geschrieben.length)).toEqual([3, 1, 2]);
  });

  it("un champ rempli entre-temps n'est pas écrasé ; une autre Schicht à la même place n'est pas touchée", () => {
    const b = bindung({ dossier: d, weeks, heute: "2026-03-08", qualis: [] });
    const patch = bindungPatch(b, { auswahl: [am(b, "2026-03-10").schluessel] });
    const spaeter = JSON.parse(JSON.stringify(weeks[0]));
    spaeter.blocks[0].days[1].z = { sipla: NR, betra: "anders", artDerArbeit: "anders", unterlagen: "anders" };
    const bericht = [];
    wochenplanMutator(patch, "W-2026-03-09", bericht)(spaeter);
    expect(spaeter.blocks[0].days[1].z.betra).toBe("anders");
    expect(bericht[0]).toMatchObject({ geschrieben: [], grund: "inzwischen_belegt" });
    const fremd = JSON.parse(JSON.stringify(weeks[0]));
    fremd.blocks[0].days[1].sid = "eine-andere";
    const b2 = [];
    wochenplanMutator(patch, "W-2026-03-09", b2)(fremd);
    expect(b2[0].grund).toBe("schicht_verschoben");
  });
});

describe("④ le tableau de bord", () => {
  const weeks = [
    woche("2026-03-09", [
      ["Musterstadt", { 1: zit(), 3: zit() }, VOLL],
      ["Beispielheim", { 2: { z: { sipla: "YY2-26-00417" } } }],
      ["Dorfhausen", { 0: { z: { sipla: "ZZ3-26-00005" } }, 4: { z: { sipla: "ZZ3-26-00005" } } }],
      ["Altstadt", { 2: { z: { sipla: "SiPla folgt" } }, 4: {} }, [["400 ATWS BED", "Emil Probe"]]],
      ["Lager", { 1: {} }, [["200 HELFER", "Fritz Egal"]]],
    ]),
    woche("2026-03-23", [["Musterstadt", { 0: zit() }, VOLL]]),
  ];
  const eintraege = [
    { id: "d-1", nummer: NR, zustand: "geprueft", version: 1, angelegt: "2026-03-01T10:00:00.000Z" },
    { id: "d-2", nummer: "ZZ3-26-00005", zustand: "entwurf", version: 2, angelegt: "2026-03-02T10:00:00.000Z" },
    { id: "d-3", nummer: "ZZ3-26-00005", zustand: "geprueft", version: 1, angelegt: "2026-02-20T10:00:00.000Z" },
    { id: "d-4", nummer: "WW4-26-00009", zustand: "zur_pruefung", version: 1, angelegt: "2026-03-03T10:00:00.000Z" },
  ];
  const t = tafel({ weeks, eintraege, heute: "2026-03-09", geltungen: { "d-1": { von: "2026-03-09", bis: "2026-03-20" } } });
  const z = (nr) => t.zeilen.find((x) => x.nummer === nr);

  it("classes, marques et tâches", () => {
    expect(z("YY2-26-00417")).toMatchObject({ klasse: "ohne_dossier", aufgabe: "lesen", id: null, schichtenZahl: 1, naechste: "2026-03-11" });
    expect(z("ZZ3-26-00005")).toMatchObject({ klasse: "entwurf", aufgabe: "projektieren", id: "d-2", dringlichkeit: "sofort" });
    expect(z("ZZ3-26-00005").marken).toEqual(expect.arrayContaining(["neue_fassung", "wieder_geoeffnet", "frist", "geltung_unbekannt"]));
    expect(z("WW4-26-00009")).toMatchObject({ klasse: "zur_pruefung", aufgabe: "pruefen", schichtenZahl: 0, dringlichkeit: "ohne_termin" });
    expect(z(NR)).toMatchObject({ klasse: "geprueft", aufgabe: "plan_erneuern", nachAblauf: 1, ablaufInTagen: 11 });
    expect(z(NR).marken).toContain("schichten_nach_ablauf");
  });

  it("l'ordre : la Schicht la plus proche d'abord, le dossier sans Schicht en dernier", () => {
    expect(t.zeilen.map((x) => x.nummer)).toEqual(["ZZ3-26-00005", NR, "YY2-26-00417", "WW4-26-00009"]);
  });

  it("les Schichten sans numéro : seulement là où un plan est attendu, avec le motif", () => {
    expect(t.ohneSipla.map((s) => [s.baustelle, s.datum, s.gruende])).toEqual([
      ["Altstadt", "2026-03-11", ["sipla_text_ohne_nummer", "warnsystem_im_personal"]],
      ["Altstadt", "2026-03-13", ["warnsystem_im_personal"]],
    ]);
  });

  it("les compteurs des tuiles", () => {
    expect(t.kpis).toMatchObject({ ohneSipla: 2, ohneDossier: 1, entwurf: 1, zurPruefung: 1, geprueft: 1, abgelaufen: 0, laeuftAb: 1, neueFassung: 1, frist: 1, aufgaben: 4, plaene: 3 });
    expect(t.kpis.schichten).toEqual({ ohneDossier: 1, entwurf: 2, zurPruefung: 0, geprueft: 3 });
  });

  it("plan expiré : la tâche est de le renouveler", () => {
    const spaet = tafel({ weeks, eintraege, heute: "2026-03-22", geltungen: { "d-1": { von: "2026-03-09", bis: "2026-03-20" } } });
    expect(spaet.zeilen.find((x) => x.nummer === NR)).toMatchObject({ aufgabe: "plan_erneuern", ablaufInTagen: -2 });
    expect(spaet.kpis.abgelaufen).toBe(1);
  });
});

describe("⑤ semaine vide, données manquantes", () => {
  it("aucune semaine : la liaison le dit, le tableau de bord reste vide", () => {
    const b = bindung({ dossier: neu(), weeks: [], heute: "2026-03-08" });
    expect(b.schichten).toEqual([]);
    expect(b.hinweise.map((h) => h.code)).toContain("keine_schicht_im_wochenplan");
    expect(b.dringlichkeit).toBe("ohne_termin");
    expect(tafel({ weeks: [], eintraege: [], heute: "2026-03-08" })).toMatchObject({ zeilen: [], ohneSipla: [] });
    expect(tafel({}).hinweise.map((h) => h.code)).toContain("heute_fehlt");
    expect(schichtenLesen([null, { blocks: [null, {}] }, undefined])).toEqual([]);
  });

  it("sans dossier, sans validité, sans heure de Schicht : des Hinweise", () => {
    expect(bindung({}).hinweise[0].code).toBe("kein_sicherungsplan");
    const d = neu();
    const ohne = { ...d, modell: { ...d.modell, kopf: { ...d.modell.kopf, inKraft: null, ausserKraft: null } } };
    const weeks = [woche("2026-03-09", [["Musterstadt", { 0: { ...zit(), uhrzeit: "" } }]])];
    const b = bindung({ dossier: ohne, weeks, heute: "2026-03-08", qualis: null });
    expect(b.hinweise.map((h) => h.code)).toContain("geltung_unbekannt");
    expect(b.schichten[0].lage).toBeNull();
    expect(codes(b.schichten[0])).toEqual(expect.arrayContaining(["schichtzeit_fehlt", "kein_personal_gesetzt"]));
    const rand = bindung({ dossier: d, weeks, heute: "2026-03-08", qualis: null });
    expect(codes(rand.schichten[0])).toContain("randtag_ohne_schichtzeit");
  });

  it("l'entrée unique du contrat rend la même liaison", () => {
    const d = neu();
    const r = wochenplanVon(d.modell, planVon(d, { haus: {} }), undefined, { dossier: d, weeks: [], heute: "2026-03-08" });
    expect(r.nummer).toBe(NR);
    expect(Array.isArray(r.hinweise)).toBe(true);
  });
});

describe("⑥ les deux écrans", () => {
  const weeks = [woche("2026-03-09", [["Musterstadt", { 1: zit(), 2: zit({ betra: "Betra 9999" }) }, VOLL.slice(0, 3)], ["Beispielheim", { 2: { z: { sipla: "YY2-26-00417" } } }]])];
  const html = (k, props) => renderToStaticMarkup(createElement(k, props));
  const d = geprueft(neu({ kopf: { betra: "4711/26" } }));

  it("la section du dossier : Schichten, écarts, besoin, proposition ; le bouton seulement avec onWochenplan", () => {
    const basis = { dossier: d, plan: planVon(d, { haus: {} }), data: { weeks }, heute: "2026-03-08", qualis: [], oeffneZiel: () => true };
    const mit = html(Abschnitt, { ...basis, onWochenplan: () => {} });
    for (const anker of ["projektierung-wochenplan", "projektierung-wochenplan-kennzahlen", "projektierung-planung-personal", "projektierung-wochenplan-schichten", "projektierung-wochenplan-vorschlag", "projektierung-wochenplan-alle", "projektierung-wochenplan-uebernehmen", "projektierung-wochenplan-schicht-oeffnen"]) expect(mit, anker).toContain(`data-anker="${anker}"`);
    // 17.11.2026 · aucune pastille : plus de frise de jours, et la source de chaque exigence se lit sous le rôle.
    expect(mit).not.toContain("wchip");
    expect(mit).not.toContain("projektierung-wochenplan-fries");
    expect(mit).toContain("In den Wochenplan übernehmen");
    expect(mit).toContain("Sicherungsposten mit Handschalter");
    expect(mit).toContain(WOCHENPLAN_TEXT.betra_weicht_ab);
    expect(mit).toContain(WOCHENPLAN_TEXT.besetzung_fehlt);
    const ohne = html(Abschnitt, basis);
    expect(ohne).not.toContain("projektierung-wochenplan-alle");
    expect(ohne).not.toContain("projektierung-wochenplan-uebernehmen");
    expect(html(Abschnitt, { ...basis, onWochenplan: () => {}, nurLesen: true })).not.toContain("projektierung-wochenplan-alle");
    expect(html(Abschnitt, {})).toBe("");
    expect(html(Abschnitt, { dossier: d })).toContain("projektierung-wochenplan-ohne-daten");
  });

  it("le tableau de bord : tuiles, liste, ouvrir ou lire", () => {
    const text = html(Tafel, { data: { weeks }, eintraege: [{ id: "d-1", nummer: NR, zustand: "entwurf", version: 1, angelegt: "2026-03-01T10:00:00.000Z" }], heute: "2026-03-09", onOeffnen: () => {}, onLesen: () => {}, oeffneZiel: () => true });
    for (const anker of ["projektierung-tafel", "projektierung-tafel-kennzahlen", "projektierung-tafel-liste", "projektierung-tafel-oeffnen", "projektierung-tafel-lesen", "projektierung-tafel-zur-schicht"]) expect(text, anker).toContain(`data-anker="${anker}"`);
    expect(text).toContain("YY2-26-00417");
    expect(text).toContain("Schicht steht an");
    const leer = html(Tafel, {});
    expect(leer).toContain("projektierung-tafel-leer");
    expect(leer).toContain("projektierung-tafel-ohne-daten");
  });

  it("aucune classe hors de la feuille de style de la maison, aucun style hors la couleur d'une tuile", () => {
    // 17.11.2026 · la feuille du module (projektierung.css) compte avec celle de la maison.
    const css = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8") + readFileSync(new URL("../projektierung.css", import.meta.url), "utf8");
    for (const datei of ["WochenplanAbschnitt.jsx", "WochenplanTafel.jsx", "PlanungAusSipla.jsx", "Schritte.jsx"]) {
      const quelle = readFileSync(new URL(`../components/${datei}`, import.meta.url), "utf8");
      const klassen = new Set([...quelle.matchAll(/className=(?:"([^"]+)"|\{`([^`]+)`\})/g)].flatMap((m) => (m[1] || m[2]).replace(/\$\{[^}]*\}/g, " ").split(/\s+/)).filter(Boolean));
      for (const k of [...klassen, "orange", "grau", "gruen", "blau", "red", "amber", "green", "slate"]) expect(css.includes(`.${k}`), `${datei}: ${k}`).toBe(true);
      expect([...quelle.matchAll(/style=\{\{([^}]*)\}\}/g)].every((m) => /^\s*background:/.test(m[1])), datei).toBe(true);
    }
  });
});

describe("⑦ chaque code a sa phrase", () => {
  it("tout code écrit dans les trois fichiers de calcul est dans WOCHENPLAN_TEXT", () => {
    const gefunden = new Set();
    for (const datei of ["wochenplanBindung.js", "besetzung.js"]) {
      const quelle = readFileSync(new URL(`../${datei}`, import.meta.url), "utf8");
      for (const m of quelle.matchAll(/(?:code: |melde\(|gruende\.push\(|grund: )"([a-z0-9_]+)"/g)) gefunden.add(m[1]);
      for (const m of quelle.matchAll(/\? "([a-z_]+)" : "([a-z_]+)", nah/g)) { gefunden.add(m[1]); gefunden.add(m[2]); }
    }
    const teileDesBedarfs = new Set(["handschalter", "postenplan", "aussenposten", "zwischenposten", "innenposten", "ueberwachungsposten", "absperrposten", "sicherungsmassnahme", "warnsystem", "bahnerdung"]);
    const fehlt = [...gefunden].filter((c) => !teileDesBedarfs.has(c) && !WOCHENPLAN_TEXT[c]);
    expect(fehlt).toEqual([]);
    expect(gefunden.size).toBeGreaterThan(40);
    for (const c of ["schicht_nicht_gefunden", "schicht_verschoben", "inzwischen_belegt"]) expect(WOCHENPLAN_TEXT[c]).toBeTruthy();
  });
});
