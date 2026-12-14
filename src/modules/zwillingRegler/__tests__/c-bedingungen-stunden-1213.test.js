// ============================================================
//  HF1 · LIGNES C DU TABLEAU (13.12.2026) — CHANTIER A : LES CONDITIONS EN HEURES BLOQUÉES (clé fix:stundenkette_wahrheit_1213).
//  Les écarts du contre-audit Q1 (q1-kapitel-3-1213 : #34 #35 #36 #37 #41), comblés sous la clé :
//   #34 le Leitstand complet compte les conditions sur les 4 semaines À VENIR (comme la Kette der Stunde), plus sur les jours échus ;
//   #35 un Nachweis qui expire bloque TOUTES les Schichten qu'il nomme (`betroffen`) ; « nicht planbar » bloque les Schichten
//       planifiées de la personne ;
//   #36 l'Einweisung due se NOMME (chantier, jour) au lieu d'un nombre → les heures des Schichten de ce chantier ce jour-là ;
//   #37 le TÜV nomme les Schichten conduites avec le véhicule ; le permis voit son `betroffen` lu ;
//   #41 Kraftstoff se convertit en heures dès que le fait nomme sa Schicht.
//  Chaque point a son témoin : la clé éteinte rend exactement la valeur d'hier (celle que le banc Q1 fige).
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel, aucune donnée de paie ni de santé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as W from "./hotfix-kette-1213.welt.js";
import { setDurchfuehrung, setBestaetigungsTor } from "../../../lib/woche.js";
import { entscheidungen } from "../../../lib/entscheidungen.js";
import { fahrzeugTuevQuelle, fuehrerscheinQuelle } from "../../../lib/vorschau/fuhrpark.js";
import { einweisungFehltZahl, einweisungFehltListe } from "../../../lib/smart/qmQuellen.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { bedingungenMessen, bedingungsEinsaetze, faktTrifft } from "../stundenKette.js";
import { bedingungenWahr, zukunftSchichten, zeitraum } from "../kettePremium/wahrheit.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";

const R1 = (x) => Math.round(x * 10) / 10;
const Z = zeitraum(W.HEUTE);
const ZUK = () => zukunftSchichten(W.zukunft(), Z.zukunft);
const SA = (w, d) => `${w}-A-${d}`;
const PERS_A0 = "Mitarbeiter A01 (erfunden)";
const BST_A = W.BAUSTELLEN.A;
const file = (welt) => entscheidungen({ jetzt: W.JETZT, ...welt }).filter((f) => !f.nichtGemessen);
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
const stundenVon = (pred) => R1(ZUK().filter(pred).reduce((s, x) => s + x.stunden, 0));
const BE = () => bedingungsEinsaetze([...W.wochen(), ...W.zukunft()], W.HEUTE);   // l'entrée de la vue d'hier (wocheMessen, 4 semaines)

beforeAll(() => { setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({}); });
afterAll(() => { setBestaetigungsTor(null); setDurchfuehrung({}); });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

describe("#35 · Personne en règle : toutes les Schichten nommées, et « nicht planbar » en heures", () => {
  const betroffen = ["2026-12-14", "2026-12-15", "2026-12-16"].map((t, d) => ({ sid: SA("KW51-zukunft", d), name: PERS_A0, tag: t, baustelle: BST_A }));
  const F = () => file({ nachweisLaeuftAb: [{ title: "Nachweis Arbeitsschutz (erfunden)", id: "n1", person: PERS_A0, baustelle: BST_A, tag: "2026-12-14", frist: "2026-12-14", stand: "laeuft_ab", betroffen }] });
  const drei = () => stundenVon((x) => x.e.name === PERS_A0 && ["2026-12-14", "2026-12-15", "2026-12-16"].includes(x.iso));
  const eine = () => stundenVon((x) => x.e.name === PERS_A0 && x.iso === "2026-12-14");
  it("la file porte `betroffen` jusqu'à la condition", () => {
    expect(F().find((f) => f.regel === "nachweis_laeuft_ab").betroffen).toHaveLength(3);
  });
  it("clé AN : les 3 Schichten (Kette der Stunde et vue d'hier, même lecteur)", () => {
    schalter(true);
    expect(drei()).toBeGreaterThan(eine());
    expect(bedingungenWahr(F(), ZUK()).find((b) => b.key === "person_regel")).toMatchObject({ status: "blockiert", stunden: drei() });
    expect(bedingungenMessen(F(), BE()).find((b) => b.key === "person_regel")).toMatchObject({ stunden: drei(), einheit: "h" });
  });
  it("témoin, clé AUS : 1 Schicht sur 3 (la valeur que fige Q1)", () => {
    schalter(false);
    expect(bedingungenWahr(F(), ZUK()).find((b) => b.key === "person_regel").stunden).toBe(eine());
  });
  it("« nicht planbar » (personne, sans jour) : clé AN, ses Schichten planifiées ; AUS : Fälle", () => {
    const G = [{ regel: "ma_nicht_planbar", person: PERS_A0 }];
    schalter(true);
    expect(bedingungenWahr(G, ZUK()).find((b) => b.key === "person_regel")).toMatchObject({ status: "blockiert", stunden: stundenVon((x) => x.e.name === PERS_A0) });
    schalter(false);
    expect(bedingungenWahr(G, ZUK()).find((b) => b.key === "person_regel")).toMatchObject({ status: "faelle", stunden: null });
  });
  it("une heure nommée deux fois ne compte qu'une fois ; un fait d'une autre personne ne touche rien", () => {
    schalter(true);
    const doppelt = [...F(), { regel: "pflicht_vor_einsatz", sid: SA("KW51-zukunft", 0), person: PERS_A0 }];
    expect(bedingungenWahr(doppelt, ZUK()).find((b) => b.key === "person_regel").stunden).toBe(drei());
    const x = ZUK().find((s) => s.e.name === PERS_A0);
    expect(faktTrifft({ regel: "ma_nicht_planbar", person: "Mitarbeiter Z99 (erfunden)" }, x, true)).toBe(false);
  });
});

describe("#36 · Personne instruite : l'Einweisung due se nomme", () => {
  const woche = () => {
    const w = structuredClone(W.zukunft()[0]);
    const b = w.blocks.find((x) => x && Array.isArray(x.titles) && x.titles.some((t) => t === BST_A)) || w.blocks[0];
    b.days[0] = { ...(b.days[0] || {}), z: { einweisung: { pflicht: true, status: "offen" } } };
    return w;
  };
  it("la liste nomme les mêmes jours que le compte d'hier", () => {
    const l = einweisungFehltListe(woche(), W.JETZT);
    expect(l.length).toBe(einweisungFehltZahl(woche(), W.JETZT));
    expect(l.length).toBeGreaterThan(0);
    expect(l[0]).toMatchObject({ baustelle: BST_A, tag: "2026-12-14" });
  });
  it("clé AN : la condition compte les heures des Schichten du chantier ce jour-là ; témoin, le nombre d'hier → Fälle", () => {
    schalter(true);
    const h = stundenVon((x) => x.baustelle === BST_A && x.iso === "2026-12-14");
    expect(h).toBeGreaterThan(0);
    const genannt = file({ einweisungFehlt: einweisungFehltListe(woche(), W.JETZT) });
    expect(bedingungenWahr(genannt, ZUK()).find((b) => b.key === "einweisung")).toMatchObject({ status: "blockiert", stunden: h });
    const gezaehlt = file({ einweisungFehlt: einweisungFehltZahl(woche(), W.JETZT) });
    expect(bedingungenWahr(gezaehlt, ZUK()).find((b) => b.key === "einweisung")).toMatchObject({ status: "faelle", stunden: null });
  });
});

describe("#37 · Véhicule et conducteur : les Schichten desservies", () => {
  const jetzt = new Date(W.JETZT);
  const quellen = (mitPlan) => {
    const zu = [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-12-01" }];
    const ma = [{ id: "m1", name: PERS_A0 }];
    return {
      tuev: fahrzeugTuevQuelle({ fahrzeuge: [{ id: "f1", kennzeichen: "XX-Q1 (erfunden)", tuevBis: "2026-12-20" }], jetzt, ...(mitPlan ? { weeks: W.zukunft(), mitarbeiter: ma, zuordnungen: zu } : {}) }),
      fs: fuehrerscheinQuelle({ weeks: W.zukunft(), mitarbeiter: ma, fuehrerscheine: { m1: {} }, zuordnungen: zu, jetzt }),
    };
  };
  it("le TÜV nomme les Schichten conduites avec le véhicule à partir de son échéance ; sans plan, la forme d'hier", () => {
    const { tuev } = quellen(true);
    expect(tuev[0].betroffen.length).toBeGreaterThan(0);
    expect(tuev[0].betroffen.every((b) => b.tag >= "2026-12-20")).toBe(true);
    expect(quellen(false).tuev[0]).not.toHaveProperty("betroffen");
  });
  it("clé AN : heures bloquées (TÜV + permis, une heure une fois) ; témoin AUS : 2 Fälle, 0 h", () => {
    const { tuev, fs } = quellen(true);
    const F = file({ fahrzeugTuevLaeuftAb: tuev, fuehrerscheinLaeuftAb: fs });
    const tage = new Set([...tuev[0].betroffen, ...fs[0].betroffen].map((b) => b.tag));   // les jours où la personne conduit (les producteurs nomment jour + chantier)
    schalter(true);
    expect(bedingungenWahr(F, ZUK()).find((x) => x.key === "fahrzeug")).toMatchObject({ status: "blockiert", faelle: 2, stunden: stundenVon((x) => tage.has(x.iso) && x.e.name === PERS_A0) });
    schalter(false);
    expect(bedingungenWahr(F, ZUK()).find((x) => x.key === "fahrzeug")).toMatchObject({ status: "faelle", faelle: 2, stunden: null });
  });
});

describe("#41 · Carburant : en heures quand le fait nomme sa Schicht", () => {
  const F = () => file({ kraftstoffOffen: [{ title: "Tankgeld-Anfrage (erfunden)", id: "k1", sid: SA("KW51-zukunft", 0), baustelle: BST_A, tag: "2026-12-14" }] });
  it("clé AN : les heures de la Schicht ; témoin AUS : Fälle", () => {
    schalter(true);
    expect(bedingungenWahr(F(), ZUK()).find((b) => b.key === "kraftstoff")).toMatchObject({ status: "blockiert", stunden: stundenVon((x) => x.sid === SA("KW51-zukunft", 0)) });
    expect(bedingungenMessen(F(), BE()).find((b) => b.key === "kraftstoff").einheit).toBe("h");
    schalter(false);
    expect(bedingungenWahr(F(), ZUK()).find((b) => b.key === "kraftstoff")).toMatchObject({ status: "faelle", stunden: null });
  });
  it("sans Schicht nommée : toujours des Fälle (jamais 0 h)", () => {
    schalter(true);
    const b = bedingungenWahr(file({ kraftstoffOffen: [{ title: "Tankgeld-Anfrage (erfunden)", id: "k2" }] }), ZUK()).find((x) => x.key === "kraftstoff");
    expect(b).toMatchObject({ status: "faelle", stunden: null });
  });
});

describe("#34 · le Leitstand complet : les conditions sur les 4 semaines à venir", () => {
  const f = [{ regel: "unterkunft_fehlt", baustelle: BST_A, tag: "2026-12-14", person: PERS_A0 }];
  const daten = () => ({ weeks: [...W.wochen(), ...W.zukunft()], lnState: W.lnState() });
  const h = () => stundenVon((x) => x.baustelle === BST_A && x.iso === "2026-12-14" && x.e.name === PERS_A0);
  it("clé AN : Diese Woche et Nächste Woche comptent les heures à venir (même valeur que la Kette der Stunde)", () => {
    schalter(true);
    expect(h()).toBeGreaterThan(0);
    for (const zr of ["woche", "naechste"]) expect(leitstandRechnen(daten(), f, W.HEUTE, zr).bed.find((b) => b.key === "unterkunft"), zr).toMatchObject({ stunden: h(), einheit: "h" });
    expect(bedingungenMessen(f, bedingungsEinsaetze(daten().weeks, W.HEUTE)).find((b) => b.key === "unterkunft").stunden).toBe(h());
  });
  it("Vorwoche : la semaine rejouée (jours échus), comme hier", () => {
    schalter(true);
    expect(leitstandRechnen(daten(), f, W.HEUTE, "vorwoche").bed.find((b) => b.key === "unterkunft")).toMatchObject({ stunden: null, einheit: "Fälle" });
  });
  it("témoin, clé AUS : jours échus → Fälle (la valeur que fige Q1)", () => {
    schalter(false);
    expect(leitstandRechnen(daten(), f, W.HEUTE, "woche").bed.find((b) => b.key === "unterkunft")).toMatchObject({ stunden: null, einheit: "Fälle" });
  });
});
