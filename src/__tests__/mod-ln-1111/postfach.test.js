// ============================================================
//  MOD-LN 1111 · 28 à 33 — LE POSTFACH DES LEISTUNGSNACHWEISE.
//  Chaque cas affirme l'ATTENDU ; tous étaient rouges avant leur correction.
//   F1 la cloche « zur Unterschrift » disait « [object Object] » à la place du chantier ;
//   F2 un LN reçu entre 00:00 et 02:00 (heure de Berlin) était rangé la veille —
//      autre jour, autre KW, autre année ; fausse Nachprüfung d'une semaine close ;
//   F3 un filtre de la file allumait « Nach dem Abschluss erneut zu prüfen » ;
//   F4 « geprüft » après un refus plus ancien restait compté refusé par la Deckung ;
//   F5 la recherche trouvait des dossiers par leur identifiant technique ;
//   F6 « Löschen abgebrochen » comptait les versions d'un document.
//  Le fuseau des utilisateurs est posé par le banc (Europe/Berlin).
//  DONNÉES INVENTÉES : « Karlsruhe Gbf », « Ida Beispiel », « Baustelle Nord ».
// ============================================================
import process from "node:process";
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const P = await import("../../modules/ln/postfach.js");
const R = await import("../../modules/ln/postfachRadar.js");
const A = await import("../../modules/ln/postfachAdapter.js");
const L = await import("../../modules/ln/postfachLage.js");
const KN = await import("../../modules/ln/kastenNummern.js");
const { LNW_PAPIER_VORLAGE, LNW_VORLAGE_ID } = await import("../../lib/lnwVordruck.js");
const { berlinTag } = await import("../../lib/dates.js");
const { readFileSync } = await import("node:fs");
const JSX = readFileSync(new URL("../../modules/ln/components/LnPostfach.jsx", import.meta.url), "utf8");

describe("F1 cloche [object Object]", () => {
  it("LN né de lnwEntwurf", async () => {
    const { lnwEntwurf, lnwPerioden } = await import("../../lib/lnw.js");
    const { normKunde, LNW_FWD, AUSFALL_NACH_STATUS } = await import("../../lib/kunden.js");
    const { normDokument } = await import("../../lib/dokument/objekt.js");
    const { zurUnterschriftGlocken } = await import("../../modules/ln/zurUnterschrift.js");
    const kunde = normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD, vorlageVersion: "x", ausfallRegel: AUSFALL_NACH_STATUS });
    const e = (datum) => ({ id: datum, datum, name: "Ida Beispiel", funktion: "100 SI", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
    const r = lnwEntwurf({ kunde, periode: lnwPerioden({ von: "2026-11-02", bis: "2026-11-03" })[0],
      einsaetze: [e("2026-11-02"), e("2026-11-03")], kopf: { baustelle: "Karlsruhe Gbf", anr: "A-17" }, material: [] });
    const lot = zurUnterschriftGlocken(normDokument({ ...r.entwurf, id: "dok-lnw" }), [{ an: "ma:m1" }]);
    expect(lot[0].text).toBe("Leistungsnachweis · Karlsruhe Gbf · 02.11.2026 – 03.11.2026 — bitte in der App unterschreiben.");   // attendu : « … · Karlsruhe Gbf · … »
  });
});

describe("F2 empfangAm en UTC (jouer avec TZ=Europe/Berlin)", () => {
  const lies = (lokal) => {
    const am = new Date(...lokal).toISOString();
    const dok = { id: "dok-n1", wurzel: "dok-n1", version: 1, vorlage: LNW_PAPIER_VORLAGE, zustand: "zurück erhalten", erstelltAm: am,
      eingang: { art: "papier", am, von: "M", quelle: "" }, rueckgabe: { dateiId: "f1", name: "", woche: "", version: 1, am, von: null } };
    return P.postfachLesen({ dokumente: [dok], klassisch: {}, kaesten: [] }).dossiers;
  };
  it("scan du 01.01.2027 00:30 (Berlin) rangé en 2026", () => {
    const D = lies([2027, 0, 1, 0, 30]);
    expect(berlinTag(D[0].empfangAm)).toBe("2027-01-01");
    expect(P.ACHSEN.map((a) => P.nachZeitraum(D, a).gruppen[0].schluessel)).toEqual(["2027-01-01", "2026-KW53", "2027-01", "2027"]);   // attendu : 2027-01-01, 2026-KW53, 2027-01, 2027
    expect(P.dossierName(D[0])).toBe("Papier-LN vom 01.01.2027");   // attendu : 01.01.2027
  });
  it("scan du lundi 09.11.2026 00:30 : KW45 au lieu de KW46, et fausse Nachprüfung", () => {
    const D = lies([2026, 10, 9, 0, 30]);
    expect(P.nachZeitraum(D, "woche").gruppen[0].schluessel).toBe("2026-KW46");   // attendu 2026-KW46
    const zu = (kw) => R.kwNachpruefung({ kw, am: "2026-11-08T18:00:00.000Z" }, { dossiers: D }).noetig;
    expect([zu("2026-KW45"), zu("2026-KW46")]).toEqual([false, true]);   // attendu [false, true]
  });
});

describe("F3 Nachprüfung lue sur la Deckung filtrée", () => {
  it("un filtre de la file déclenche « wieder offen »", () => {
    const WOCHE = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [
      { titles: ["Baustelle Nord"], days: [{ kunde: "DB", anr: "A-104", uhrzeit: "07:00", sid: "s-n0" }] },
      { titles: ["Baustelle Sued"], days: [{ kunde: "FWD", anr: "A-200", uhrzeit: "07:00", sid: "s-s0" }] }] };
    const am = "2026-11-03T09:00:00.000Z";
    const dok = (id, modell, bi) => ({ id, wurzel: id, version: 1, vorlage: LNW_VORLAGE_ID(modell), vorlageVersion: "1", zustand: "zurück erhalten",
      erstelltAm: am, felder: {}, baustelle: `02.11-08.11.26|${bi}`, zeitraum: { von: "2026-11-02", bis: "2026-11-02" },
      rueckgabe: { dateiId: "f" + bi, name: "a.pdf", woche: "", version: 1, am, von: null },
      entscheidungen: [{ art: "angenommen", am: "2026-11-04T09:00:00.000Z", von: "M", version: 1 }] });
    const stand = { kwAbschluesse: [], ausnahmen: [], prioritaeten: {}, erwartungen: [
      { id: "e1", sid: "s-n0", art: "bestaetigt", am, von: "M", grund: "g" }, { id: "e2", sid: "s-s0", art: "bestaetigt", am, von: "M", grund: "g" }] };
    const r = L.postfachRechnen({ dokumente: [dok("dok-nord", "InfraGO", 0), dok("dok-sued", "FWD", 1)], lnState: {}, weeks: [WOCHE], stand, zeiger: [], einsaetzeVon: () => [] });
    const abschluss = { kw: "2026-KW45", am: "2026-11-08T18:00:00.000Z", ausnahmen: [] };
    // ce que LnPostfach.jsx fait : l.244 gefiltert = filtern(...), l.288 deck = deckung(erwartungen, gefiltert), l.475 kwNachpruefung(kwStand, { deckungsStand: deck })
    const wie = (f) => R.kwNachpruefung(abschluss, { dossiers: r.lesung.dossiers,
      deckungsStand: P.deckung(r.erwartungen, P.filtern(r.lesung.dossiers, { ...f, von: "2026-11-02" }), { ausnahmen: [], zeiger: [] }) });
    // La faute : lue sur la Deckung FILTRÉE, la Nachprüfung s'allumait (témoin de la mécanique).
    expect(wie({}).noetig).toBe(false);
    expect(wie({ modell: "FWD" }).noetig).toBe(true);
    // L'écran la lit désormais sur la Deckung de clôture, NON filtrée (`abschlussDeck`).
    expect(JSX).toContain("() => kwNachpruefung(kwStand, { dossiers: lesung.dossiers, deckungsStand: abschlussDeck }),");
    expect(JSX).toContain("[kwStand, lesung, abschlussDeck]);");
    expect(JSX).not.toMatch(/kwNachpruefung\(kwStand, \{[^}]*deckungsStand: deck \}/);
  });
});

describe("F4 klassischZustand = dernier rec de l'objet, pas le plus récent", () => {
  it("geprüft le 05.11 après un refus du 04.11 : compté refusé par la Deckung", () => {
    const W = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [{ titles: ["Nord"], days: [{ kunde: "DB", anr: "A1", uhrzeit: "07:00" }, { kunde: "DB", anr: "A1", uhrzeit: "07:00" }] }] };
    const ln = { "02.11-08.11.26|0|0": { st: "geprueft", fileId: "f1", ts: "2026-11-05T09:00:00.000Z", wer: "M" },
      "02.11-08.11.26|0|1": { st: "abgelehnt", fileId: "f1", ts: "2026-11-04T09:00:00.000Z", motiv: "unleserlich" } };
    const d = P.postfachLesen({ dokumente: [], klassisch: ln, kaesten: A.kaestenAusWochen([W]) }).dossiers[0];
    expect([d.kontrolle.stand, d.klassischZustand, P.dossierAbgelehnt(d)]).toEqual(["klassisch_geprueft", "abgelehnt", false]);   // attendu : dossierAbgelehnt false
    const dk = P.deckung(P.attentenAusPlan([{ sid: "s0", datum: "2026-11-02", baustelleKey: "02.11-08.11.26|0", bestaetigt: true }]), [d]);
    expect(dk.erwartungen[0]).toMatchObject({ stand: "pruefung_erwartet", abgelehnte: [] });   // attendu : pruefung_erwartet
      });
});

describe("F5 recherche par identifiant technique", () => {
  it("« 11 » et « 80 » trouvent des dossiers par leur id interne", () => {
    const W = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [{ titles: ["Baustelle Nord"], days: [{ kunde: "DB", anr: "A-104", uhrzeit: "07:00" }] }] };
    const l = P.postfachLesen({ dokumente: [{ id: "dok-80lxlfl", wurzel: "dok-80lxlfl", version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), zustand: "Entwurf", kunde: "DB", felder: {} }],
      klassisch: { "02.11-08.11.26|0|0": { st: "hochgeladen", fileId: "file-abc", ts: "2026-11-03T09:00:00.000Z" } }, kaesten: A.kaestenAusWochen([W]) });
    expect(P.filtern(l.dossiers, { suche: "80" }).map((d) => d.id)).toEqual([]);   // attendu []
    expect(P.filtern(l.dossiers, { suche: "11" }).map((d) => d.id)).toEqual([]);   // attendu []
  });
});

describe("F6 kastenNummern compte les versions", () => {
  it("un LN à deux versions = « 2 Leistungsnachweise »", () => {
    const plan = { maps: new Map([["W", { entfernen: new Set([0]), indexMap: new Map([[1, 0]]) }]]) };
    const v1 = { id: "d1", wurzel: "d1", version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), baustelle: "W|1", zustand: "gesendet", anr: "A-1" };
    const t = KN.lnUmnummerierung(plan, [v1, { ...v1, id: "d1-v2", version: 2 }]);
    expect(KN.lnUmnummerierungText(t)).toMatch(/^Löschen abgebrochen: 1 Leistungsnachweis hängt an einem nachfolgenden Baustellenkasten \(W · Kasten 2\)/);   // attendu : 1
    expect(KN.lnUmnummerierungText([t[0], { ...t[0], key: "W|2", bezeichnung: "x" }])).toMatch(/^Löschen abgebrochen: 2 Leistungsnachweise hängen an nachfolgenden/);   // singulier faux
  });
});
