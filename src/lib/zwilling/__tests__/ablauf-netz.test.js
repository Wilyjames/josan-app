// ============================================================
//  BANC · ZWILLING — LE RÉSEAU DES ABLÄUFE (src/lib/zwilling/ablaufNetz.js).
//  Monde de banc : quatre modèles calqués sur l'écran « Ablaufvorlagen » de la prod (capture du 28.11 :
//  Nachweis-Erneuerung, Arbeitsunfall, Audit-Probe « Ergänzung zur Kette », Auslagenerstattung), des ids de
//  fonction NEUTRES et aucun nom de personne.
//   ① le réseau : sources lues / non lues ;
//   ② le contrôle : ce qui n'est pas relié (lacunes, erreurs, cycles), dans l'ordre de gravité ;
//   ③ l'état en cours : qui porte l'étape, ce qui est en retard, ce qui attend un relais ;
//   ④ la simulation : la cascade d'un signal, une fonction absente, un cycle jamais rejoué ;
//   ⑤ la pureté : aucune écriture, aucune horloge, entrées intactes.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { netzBauen, netzPruefen, netzStand, simuliereSignal, ausfallWirkung, NETZ_QUELLEN, KANTE } from "../ablaufNetz.js";
import { folgeAufgabeId } from "../../../modules/tagesbericht/ablauf.js";

const tief = (o) => { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === "object" && !Object.isFrozen(v)) tief(v); return o; };

const FUNKTIONEN = [
  { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung & Baustellenkoordination" },
  { id: "verwaltung", name: "Verwaltung & Versicherungen" }, { id: "qm", name: "QM & Nachhaltigkeit" },
  { id: "personal", name: "Personal & Lohn" }, { id: "ln_ausgang", name: "LN & Ausgangsrechnung" },
  { id: "bilanz", name: "Bilanz & Eingangsrechnungen" }, { id: "buchhaltung", name: "Buchhaltung & Digitalisierung" },
  { id: "alt", name: "Alte Funktion", archiviert_am: "2026-11-01T00:00:00Z" },
];
const AUFGABEN = [
  { id: "a1", funktion_id: "einsatzleitung", titel: "Baustelle verfolgen" },
  { id: "a2", funktion_id: "verwaltung", titel: "Nachweise erneuern" },
  { id: "a3", funktion_id: "qm", titel: "Audit vorbereiten" },
  { id: "a4", funktion_id: "sicherung", titel: "Unfallstelle sichern" },
  { id: "a5", funktion_id: "personal", titel: "Meldung an die BG" },
  { id: "a6", funktion_id: "bilanz", titel: "Belege prüfen" },
  { id: "a7", funktion_id: "buchhaltung", titel: "Belege buchen" },
];
const s = (nr, funktion_id, frist_werktage, titel = `Schritt ${nr}`) => ({ nr, funktion_id, titel, frist_werktage });
const ABLAEUFE = [
  { id: "erneuerung", name: "Ablauf eines Nachweises: Erneuerung", version: 1,
    schritte: [s(1, "verwaltung", 5), s(2, "einsatzleitung", 2), s(3, "verwaltung", 3), s(4, "qm", 2)] },
  { id: "arbeitsunfall", name: "Arbeitsunfall eines Mitarbeiters", version: 1,
    schritte: [s(1, "einsatzleitung", 1), s(2, "sicherung", 2), s(3, "verwaltung", 3), s(4, "qm", 2), s(5, "personal", 5)] },
  { id: "audit_probe", name: "Audit-Probe und Nachweis-Paket (Ergänzung zur Kette)", version: 1, schritte: [s(1, "ln_ausgang", 3)] },
  { id: "auslagen", name: "Auslagenerstattung eines Mitarbeiters", version: 1,
    schritte: [s(1, "verwaltung", 2), s(2, "einsatzleitung", 2), s(3, "personal", 3), s(4, "bilanz", 2), s(5, "buchhaltung", 2)] },
];
const REGELN = [
  { typ: "arbeitsunfall_gemeldet", funktion_id: "einsatzleitung", aufgabe: "Baustelle verfolgen" },
  { typ: "nachweis_laeuft_ab", funktion_id: "verwaltung", aufgabe: "Nachweise erneuern" },
  { typ: "ln_fehlt", funktion_id: "ln_ausgang", aufgabe: "LN pflegen" },
  { typ: "einweisung_fehlt", funktion_id: "einsatzleitung", aufgabe: null },
  { typ: "auslage_eingereicht", funktion_id: "verwaltung", aufgabe: "Nachweise erneuern" },
];
const KETTEN = [{ code: "audit_probe", schritte: ["pruefen"] }, { code: "abwesenheit", schritte: ["ersatz"] }];
const LINKS = [
  { art: KANTE.STARTET, von: "arbeitsunfall_gemeldet", nach: "arbeitsunfall" },
  { art: KANTE.MELDET, von: "arbeitsunfall", nach: "nachweis_laeuft_ab" },
  { art: KANTE.STARTET, von: "nachweis_laeuft_ab", nach: "erneuerung" },
  { art: KANTE.STARTET, von: "auslage_eingereicht", nach: "auslagen" },
  { art: KANTE.ERGAENZT, von: "audit_probe", nach: "audit_probe" },
];
const welt = (extra = {}) => tief({ funktionen: FUNKTIONEN, aufgaben: AUFGABEN, ablaeufe: ABLAEUFE, signalRegeln: REGELN,
  ketten: KETTEN, verknuepfungen: LINKS, ...extra });

describe("① le réseau : ce qui est lu, ce qui ne l'est pas", () => {
  it("toutes les sources lues : aucune source manquante, les liens lus et déclarés sont des arêtes", () => {
    const n = netzBauen(welt());
    expect(n.nichtGelesen).toEqual([]);
    expect(n.kanten.filter((k) => k.art === KANTE.SCHRITT)).toHaveLength(15);
    expect(n.kanten.filter((k) => k.art === KANTE.TRAEGT)).toHaveLength(7);
    expect(n.kanten.filter((k) => k.art === KANTE.STARTET)).toHaveLength(3);
  });
  it("une source absente (null) est nommée ; une liste vide est lue et vide", () => {
    const n = netzBauen({ ...welt(), verknuepfungen: undefined, ketten: [] });
    expect(n.nichtGelesen).toEqual(["verknuepfungen"]);
    expect(n.verknuepfungen).toBeNull();
    expect(n.ketten).toEqual([]);
    expect(netzBauen(null).nichtGelesen).toEqual([...NETZ_QUELLEN]);
  });
});

describe("② le contrôle : ce qui n'est pas relié", () => {
  const codes = (bs) => bs.map((b) => b.code);
  it("les lacunes du monde de banc, nommées une à une", () => {
    const b = netzPruefen(netzBauen(welt()));
    expect(b.find((x) => x.code === "signal_aufgabe_fehlt")).toMatchObject({ signal: "ln_fehlt", funktion: "ln_ausgang", schwere: "luecke" });
    expect(b.find((x) => x.code === "signal_ohne_aufgabe")).toMatchObject({ signal: "einweisung_fehlt" });
    expect(b.filter((x) => x.code === "ablauf_ohne_ausloeser").map((x) => x.ablauf)).toEqual(["audit_probe"]);
    expect(b.filter((x) => x.code === "ablauf_ohne_folge").map((x) => x.ablauf).sort()).toEqual(["audit_probe", "auslagen", "erneuerung"]);
    expect(b.filter((x) => x.code === "signal_ohne_ablauf").map((x) => x.signal).sort()).toEqual(["einweisung_fehlt", "ln_fehlt"]);
    expect(codes(b)).not.toContain("kreislauf");
    expect(codes(b)).not.toContain("verknuepfung_ungueltig");
    expect(codes(b)).not.toContain("schritt_funktion_fehlt");
  });
  it("une étape d'une fonction archivée ou inconnue, un lien vers rien : erreurs, rangées en tête", () => {
    const ablaeufe = [...ABLAEUFE, { id: "vieux", name: "Vieux", schritte: [s(1, "alt", 1), s(2, "inconnue", 1)] }];
    const b = netzPruefen(netzBauen(welt({ ablaeufe, verknuepfungen: [...LINKS, { art: KANTE.STARTET, von: "ln_fehlt", nach: "nirgends" }] })));
    expect(b.filter((x) => x.code === "schritt_funktion_fehlt").map((x) => x.funktion)).toEqual(["alt", "inconnue"]);
    expect(b.find((x) => x.code === "verknuepfung_ungueltig")).toMatchObject({ von: "ln_fehlt", nach: "nirgends" });
    const rang = { fehler: 0, luecke: 1, hinweis: 2 };
    const r = b.map((x) => rang[x.schwere]);
    expect(r).toEqual([...r].sort((x, y) => x - y));
  });
  it("un cycle Ablauf → signal → Ablauf est une erreur, nommée une seule fois", () => {
    const zyklus = [...LINKS, { art: KANTE.MELDET, von: "erneuerung", nach: "arbeitsunfall_gemeldet" }];
    const k = netzPruefen(netzBauen(welt({ verknuepfungen: zyklus }))).filter((x) => x.code === "kreislauf");
    expect(k).toHaveLength(1);
    expect([...k[0].ablaeufe].sort()).toEqual(["arbeitsunfall", "erneuerung"]);
  });
  it("sans liens lus, aucun contrôle de lien n'affirme quoi que ce soit : nicht_gelesen", () => {
    const b = netzPruefen(netzBauen({ ...welt(), verknuepfungen: null }));
    expect(b.find((x) => x.code === "nicht_gelesen")).toMatchObject({ quelle: "verknuepfungen" });
    for (const c of ["ablauf_ohne_ausloeser", "ablauf_ohne_folge", "signal_ohne_ablauf", "kreislauf"]) expect(codes(b)).not.toContain(c);
  });
  it("une fonction que rien n'atteint est signalée ; une fonction sans Aufgabe aussi", () => {
    const funktionen = [...FUNKTIONEN, { id: "einsam", name: "Einsam" }];
    const b = netzPruefen(netzBauen(welt({ funktionen })));
    expect(b.find((x) => x.code === "funktion_ungenutzt")).toMatchObject({ funktion: "einsam" });
    expect(b.filter((x) => x.code === "funktion_ohne_aufgabe").map((x) => x.funktion)).toEqual(["ln_ausgang", "einsam"]);
  });
});

describe("③ l'état en cours : qui porte quoi, ce qui avance, ce qui bloque", () => {
  const dossier = (id, ablauf, extra = {}) => ({ id, code: "funktion_folge", schritte: [],
    kontext: { anlass: `Anlass ${id}`, folge: { modell: { id: ablauf.id, version: 1 }, schritte: ablauf.schritte } }, ...extra });
  const unfall = ABLAEUFE[1];
  const D1 = dossier("funktion_folge:arbeitsunfall:a", unfall);
  const D2 = dossier("funktion_folge:arbeitsunfall:b", unfall);
  const D3 = dossier("funktion_folge:erneuerung:c", ABLAEUFE[0]);
  const todos = [
    { id: folgeAufgabeId(D1.id, 1), status: "erledigt" }, { id: folgeAufgabeId(D1.id, 2), status: "offen", deadline: "2026-11-20" },
    { id: folgeAufgabeId(D2.id, 1), status: "erledigt" },
    { id: folgeAufgabeId(D3.id, 1), status: "offen", deadline: "2026-12-10" },
  ];
  it("en retard, en attente de relais, en cours ; la charge de chaque fonction", () => {
    const st = netzStand(netzBauen(welt()), { dossiers: [D3, D2, D1], todos, heute: "2026-11-28" });
    expect(st.gelesen).toBe(true);
    expect(st.laeufe.map((l) => [l.dossier, l.stand])).toEqual([
      [D1.id, "ueberfaellig"], [D2.id, "wartet"], [D3.id, "laeuft"]]);
    expect(st.laeufe[0].aktuell).toMatchObject({ nr: 2, funktion_id: "sicherung", frist: "2026-11-20", funktion_bekannt: true });
    expect(st.jeFunktion).toEqual({ sicherung: { offen: 0, ueberfaellig: 1, wartet: 1 }, verwaltung: { offen: 1, ueberfaellig: 0, wartet: 0 } });
  });
  it("toutes les étapes faites : erledigt ; une tâche stornée : abgebrochen ; rien compté pour elles", () => {
    const fait = unfall.schritte.map((x) => ({ id: folgeAufgabeId(D1.id, x.nr), status: "erledigt" }));
    const st = netzStand(netzBauen(welt()), { dossiers: [D1, D2], todos: [...fait, { id: folgeAufgabeId(D2.id, 1), status: "storniert" }], heute: "2026-11-28" });
    expect(st.laeufe.map((l) => l.stand)).toEqual(["erledigt", "abgebrochen"]);
    expect(st.jeFunktion).toEqual({});
  });
  it("tâches non lues : aucun état affirmé", () => {
    expect(netzStand(netzBauen(welt()), { dossiers: [D1], todos: null, heute: "2026-11-28" })).toMatchObject({ gelesen: false, quelle: "todos", laeufe: [] });
  });
});

describe("④ la simulation : un signal arrive — que se passe-t-il dans la maison ?", () => {
  const n = () => netzBauen(welt());
  it("Arbeitsunfall le mardi 01.12 : l'Ablauf, puis l'Erneuerung qu'il déclenche, en jours ouvrés RP", () => {
    const r = simuliereSignal(n(), { signal: "arbeitsunfall_gemeldet", am: "2026-12-01" });
    expect(r).toMatchObject({ gueltig: true, schreibt: false });
    const unfall = r.zeitlinie.filter((z) => z.ablauf === "arbeitsunfall").map((z) => [z.nr, z.funktion_id, z.tag, z.faellig]);
    expect(unfall).toEqual([
      [1, "einsatzleitung", "2026-12-01", "2026-12-02"], [2, "sicherung", "2026-12-02", "2026-12-04"],
      [3, "verwaltung", "2026-12-04", "2026-12-09"], [4, "qm", "2026-12-09", "2026-12-11"], [5, "personal", "2026-12-11", "2026-12-18"]]);
    const ern = r.zeitlinie.filter((z) => z.ablauf === "erneuerung");
    expect(ern.map((z) => z.ebene)).toEqual([1, 1, 1, 1]);
    expect(ern[0]).toMatchObject({ tag: "2026-12-18", funktion_id: "verwaltung" });
    expect(r.signale.map((x) => [x.signal, x.am])).toEqual([["arbeitsunfall_gemeldet", "2026-12-01"], ["nachweis_laeuft_ab", "2026-12-18"]]);
    expect(r.last).toEqual({ einsatzleitung: 2, sicherung: 1, verwaltung: 3, qm: 2, personal: 1 });
    expect(r.ende > "2026-12-18").toBe(true);
    expect(r.blockiert).toEqual([]);
  });
  it("la Sicherung manque : l'étape 2 bloque, la suite attend, rien n'est déclenché derrière", () => {
    const r = simuliereSignal(n(), { signal: "arbeitsunfall_gemeldet", am: "2026-12-01", ausfall: ["sicherung"] });
    expect(r.blockiert).toEqual([{ ablauf: "arbeitsunfall", nr: 2, funktion_id: "sicherung", ab: "2026-12-02", ebene: 0 }]);
    expect(r.zeitlinie.map((z) => [z.ablauf, z.nr, z.stand])).toEqual([["arbeitsunfall", 1, "geplant"], ["arbeitsunfall", 2, "blockiert"]]);
    expect(r.signale).toHaveLength(1);
  });
  it("un cycle n'est jamais rejoué : nommé, la branche s'arrête", () => {
    const zyklus = [...LINKS, { art: KANTE.MELDET, von: "erneuerung", nach: "arbeitsunfall_gemeldet" }];
    const r = simuliereSignal(netzBauen(welt({ verknuepfungen: zyklus })), { signal: "arbeitsunfall_gemeldet", am: "2026-12-01" });
    expect(r.kreise).toEqual([["arbeitsunfall", "erneuerung", "arbeitsunfall"]]);
    expect(r.zeitlinie.filter((z) => z.ablauf === "arbeitsunfall")).toHaveLength(5);
  });
  it("un signal un samedi : la première étape part le lundi ouvré", () => {
    const r = simuliereSignal(n(), { signal: "auslage_eingereicht", am: "2026-11-28" });
    expect(r.zeitlinie[0]).toMatchObject({ ablauf: "auslagen", nr: 1, tag: "2026-11-30" });
  });
  it("sans liens lus ou sans date : aucune cascade inventée", () => {
    expect(simuliereSignal(netzBauen({ ...welt(), verknuepfungen: null }), { signal: "x", am: "2026-12-01" }))
      .toEqual({ gueltig: false, grund: "nicht_gelesen", quelle: "verknuepfungen" });
    expect(simuliereSignal(n(), { signal: "x" })).toMatchObject({ gueltig: false, grund: "signal_oder_datum_fehlt" });
  });
  it("une fonction absente : chaque Ablauf touché, l'étape qui bloque et ce qu'elle retient", () => {
    const w = ausfallWirkung(n(), "verwaltung");
    expect(w.betroffen).toEqual([
      { ablauf: "erneuerung", nr: 1, dahinter: 3, folgeSignale: [] },
      { ablauf: "arbeitsunfall", nr: 3, dahinter: 2, folgeSignale: ["nachweis_laeuft_ab"] },
      { ablauf: "auslagen", nr: 1, dahinter: 4, folgeSignale: [] }]);
    expect(w.signale).toEqual(["nachweis_laeuft_ab", "auslage_eingereicht"]);
  });
});

describe("⑥ une fin programmée n'est pas une archive (coordinateur zwab, 28.11 : 6 Aufgaben de la prod)", () => {
  // Une Aufgabe ouverte avec un gueltig_bis FUTUR (fin programmée au 30.11), et une qui n'a pas encore commencé.
  const aufgaben = [...AUFGABEN,
    { id: "fin", funktion_id: "ln_ausgang", titel: "LN pflegen", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-30" },
    { id: "neu", funktion_id: "qm", titel: "Neue Pflicht", gueltig_ab: "2026-12-07", gueltig_bis: null }];
  const am = (stichtag) => netzBauen(welt({ aufgaben }), { stichtag });
  const fehlt = (n) => netzPruefen(n).filter((b) => b.code === "signal_aufgabe_fehlt").map((b) => b.signal);
  it("avant et le jour même de la fin : active ; le lendemain : inactive", () => {
    const vor = am("2026-11-28");
    expect(vor.stichtag).toBe("2026-11-28");
    expect(vor.aufgaben.find((a) => a.id === "fin")).toMatchObject({ archiviert: false, gueltig_bis: "2026-11-30", gueltigkeit_beurteilt: true });
    expect(fehlt(vor)).toEqual([]);
    expect(am("2026-11-30").aufgaben.find((a) => a.id === "fin").archiviert).toBe(false);
    const nach = am("2026-12-01");
    expect(nach.aufgaben.find((a) => a.id === "fin").archiviert).toBe(true);
    expect(fehlt(nach)).toEqual(["ln_fehlt"]);
  });
  it("une Aufgabe qui n'a pas encore commencé est inactive jusqu'à son gueltig_ab", () => {
    expect(am("2026-12-06").aufgaben.find((a) => a.id === "neu").archiviert).toBe(true);
    expect(am("2026-12-07").aufgaben.find((a) => a.id === "neu").archiviert).toBe(false);
  });
  it("sans jour de référence : les bornes ne sont pas jugées (aucune horloge), seule l'archive compte", () => {
    const n = netzBauen(welt({ aufgaben }));
    expect(n.stichtag).toBeNull();
    expect(n.aufgaben.find((a) => a.id === "fin")).toMatchObject({ archiviert: false, gueltigkeit_beurteilt: false });
    expect(netzBauen(welt({ aufgaben: [{ ...aufgaben[0], archiviert_am: "2026-11-01T00:00:00Z" }] })).aufgaben[0].archiviert).toBe(true);
  });
});

describe("⑤ la pureté", () => {
  it("aucune horloge, aucun réseau, aucun magasin dans le fichier ; entrées gelées acceptées telles quelles", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/ablaufNetz.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/Date\.now|new Date\(|fetch\(|supabase|localStorage|useState|import React/);
    expect(src).not.toMatch(/lohn|urlaub|zeitbefund|stundenzettel/i);
    expect(() => simuliereSignal(netzBauen(welt()), { signal: "arbeitsunfall_gemeldet", am: "2026-12-01" })).not.toThrow();
  });
});
