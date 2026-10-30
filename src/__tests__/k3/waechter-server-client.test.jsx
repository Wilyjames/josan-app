// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 — die Client-Befunde aus 08 und 10
//  (Audit Business 08-B4, 08-B7, 08-B8, 10-M1, 10-M2, 10-M4, 10-K3, 10-K4).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import UnterkunftUebersicht from "../../modules/unterkunft/components/UnterkunftUebersicht.jsx";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

const lies = (f) => readFileSync(path.join(process.cwd(), f), "utf8");
afterEach(() => { setRechteZeilen(null); });

const HAUS = { id: "u-test-1", name: "Haus Test", status: "Aktiv", betten: 2, adresse: "Teststraße 1",
  belegungen: [{ id: "b-test-1", bett: "1", name: "Test Person", von: "2026-01-01", bis: "" }] };
const uebersicht = (drole) => renderToStaticMarkup(createElement(UnterkunftUebersicht, {
  unterkuenfte: [HAUS], zuordnungen: [], vertraege: [], zahlungen: [], regeln: {}, baustellen: [], geladen: true, drole }));
const GESTE = 'data-anker="unterkunft.uebersicht.nachfassen.geste"';

describe("08-B7 · „Noch aktuell“ nur mit Schreibrecht", () => {
  it("die Unterkunft sieht den Knopf", () => {
    expect(uebersicht("unterkunft")).toContain(GESTE);
  });
  it("der Teamleiter (nur lesen) sieht ihn nicht, die Zeile bleibt", () => {
    const h = uebersicht("teamleiter");
    expect(h).not.toContain(GESTE);
    expect(h).toContain("Test Person");
  });
  it("die Rechte-Tabelle entscheidet", () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "schreiben.unterkunft" }]);
    expect(uebersicht("teamleiter")).toContain(GESTE);
  });
});

describe("08-B8 · schreibRechte erreicht alle Reiter", () => {
  it("App reicht schreibRechte an UnterkunftBereich", () => {
    expect(lies("src/legacy/App.jsx")).toMatch(/<UnterkunftBereich [\s\S]{0,400}drole=\{drole\} schreibRechte=\{data\.stammdaten\.schreibrechte\|\|null\}/);
  });
  it("UnterkunftBereich gibt sie an die fünf Reiter weiter", () => {
    const B = lies("src/modules/unterkunft/components/UnterkunftBereich.jsx");
    for (const k of ["UnterkunftEntscheidung", "UnterkunftUebersicht", "UnterkunftHaeuser", "UnterkunftZuordnungen", "UnterkunftVertraege"]) {
      const i = B.indexOf("<" + k + " ");
      expect(i, k).toBeGreaterThan(0);
      expect(B.slice(i, B.indexOf("/>}", i)), k).toContain("schreibRechte={schreibRechte}");
    }
  });
  it("jeder Reiter fragt darfSchreiben mit der Überschreibung", () => {
    for (const f of ["UnterkunftEntscheidung", "UnterkunftUebersicht", "UnterkunftHaeuser", "UnterkunftZuordnungen", "UnterkunftVertraege"]) {
      expect(lies(`src/modules/unterkunft/components/${f}.jsx`), f).toMatch(/darfSchreiben\("unterkunft", drole, schreibRechte\)/);
    }
  });
});

describe("08-B4 · state:unterkunft_entscheidungen wird einmal gelesen", () => {
  it("Cockpit, Entscheidung und Wächter teilen einen Abfrage-Schlüssel", () => {
    for (const f of ["UnterkunftBereich", "UnterkunftEntscheidung", "UnterkunftWaechter"]) {
      const C = lies(`src/modules/unterkunft/components/${f}.jsx`);
      expect(C, f).toContain("queryKey: UK_ENTSCHEIDUNG_ROH_QK, queryFn: () => unterkunftEntscheidungRepository.beides()");
      expect(C, f).not.toMatch(/queryKey: \["unterkunft", "entscheidung(en|-kandidaten)"\]/);
    }
  });
  it("Messung: drei Leser, eine Lesung (vorher zwei)", async () => {
    const { QueryClient, QueryObserver } = await import("@tanstack/react-query");
    const { UK_ENTSCHEIDUNG_ROH_QK, ukEntscheidungenAus, ukKandidatenAus } = await import("../../modules/unterkunft/entscheidungRoh.js");
    let n = 0;
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const queryFn = async () => { n++; return { entscheidungen: [{ id: "e1" }], kandidaten: [{ id: "k1" }, { id: "k2", entfernt: true }] }; };
    const beob = [ukEntscheidungenAus, ukKandidatenAus, ukEntscheidungenAus, ukKandidatenAus]
      .map((select) => new QueryObserver(qc, { queryKey: UK_ENTSCHEIDUNG_ROH_QK, queryFn, select }));
    const werte = await Promise.all(beob.map((o) => new Promise((ok) => { const ab = o.subscribe((r) => { if (r.isSuccess) { ab(); ok(r.data); } }); })));
    expect(n).toBe(1);
    expect(werte[0]).toEqual([{ id: "e1" }]);
    expect(werte[1]).toHaveLength(2);   // retirés compris : le veilleur en a besoin, l'écran filtre lui-même
  });
});

describe("10-M1 · fehlende Beträge sind „nicht sichtbar“, nicht 0,00 €", async () => {
  const { saldenListe } = await import("../../modules/kraftstoff/logic.js");
  const LeitstandBelege = (await import("../../modules/kraftstoff/components/LeitstandBelege.jsx")).default;
  const voll = { anfragen: [{ maId: "ma-t1", name: "Test Eins" }],
    bewegungen: [{ id: "bw1", maId: "ma-t1", betrag: -12.5, grund: "differenz", createdAt: "2026-10-01" }],
    konten: { "ma-t1": { aufrechnungFreigeschaltet: true } } };
  // die Projektion ohne kraftstoff.bearbeiten|lohn.betraege_lesen (spec 040770): betrag und konto fehlen
  const gestrichen = { anfragen: voll.anfragen, bewegungen: [{ id: "bw1", maId: "ma-t1", grund: "differenz", createdAt: "2026-10-01" }], konten: {} };

  it("mit Beträgen: Saldo und Aufrechnung wie bisher", () => {
    const [s] = saldenListe(voll);
    expect(s.saldo).toBe(-12.5);
    expect(s.aufrechnung).toBe(true);
    expect(s.betragSichtbar).toBe(true);
  });
  it("ohne Beträge: Saldo und Aufrechnung null", () => {
    const [s] = saldenListe(gestrichen);
    expect(s.saldo).toBeNull();
    expect(s.aufrechnung).toBeNull();
    expect(s.betragSichtbar).toBe(false);
  });
  it("der Schirm zeigt „—“ und den Hinweis statt 0,00 €", () => {
    const lt = { ...gestrichen, lohnabzuege: [], chats: [], fahrzeugSalden: [] };
    const h = renderToStaticMarkup(createElement(LeitstandBelege, { lt, wer: "Test", toast: null, drole: "teamleiter" }));
    expect(h).toContain("Beträge nur für Kraftstoff und Lohn sichtbar");
    expect(h).not.toMatch(/0,00\s*€/);
    expect(h).not.toContain("kf-frei-tgl");
  });
});

describe("10-M4 · „TANKBELEG FEHLT“ führt zur Anfrage", () => {
  const APP = lies("src/legacy/App.jsx");
  it("die Warnung trägt einen Knopf, der denselben Weg nimmt wie die Glocke", () => {
    const i = APP.indexOf("function MaGrosseWarnung(");
    const W = APP.slice(i, APP.indexOf("\nfunction ", i + 10));
    expect(W).toMatch(/onBelegOeffnen&&<button className="btn-ghost sm" onClick=\{onBelegOeffnen\}>📷 \{tt\("Beleg jetzt hochladen"\)\}<\/button>/);
  });
  it("beide Aufrufe (Heute, Plan) öffnen Anträge → Kraftstoff", () => {
    const n = APP.match(/<MaGrosseWarnung data=\{data\} name=\{name\} me=\{me\} onBelegOeffnen=\{\(\)=>\{setTab\("antr"\);setAntrOeffne\(\{bereich:"kraftstoff",t:Date\.now\(\)\}\);\}\}\/>/g) || [];
    expect(n).toHaveLength(2);
  });
  it("die Glocke der Mahnung nennt dasselbe Ziel", () => {
    expect(lies("src/modules/kraftstoff/logic.js")).toContain('ziel: { tab: "antr", bereich: "kraftstoff" }');
  });
});

describe("10-K3 · der MA erfährt, ob die Aufrechnung für ihn freigeschaltet ist", async () => {
  const { MEM, setDemo } = await import("../../lib/storage.js");
  const { kraftstoffRepository, FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
  const welt = (an) => ({ anfragen: [], transaktionen: [], belege: [], chats: [], lohnabzuege: [], rueckzahlungen: [],
    bewegungen: [{ id: "bw-t1", maId: "ma-t1", betrag: -9.4, grund: "differenz", createdAt: "2026-10-02" }],
    konten: { "ma-t1": { aufrechnungFreigeschaltet: an }, "ma-t2": { aufrechnungFreigeschaltet: true } } });
  const setzen = (v) => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); MEM[FUELREQ_KEY] = JSON.parse(JSON.stringify(v)); };

  it("uebersicht nennt den eigenen Stand (aus)", async () => {
    setzen(welt(false));
    const u = await kraftstoffRepository.uebersicht("ma-t1");
    expect(u.saldo).toBe(-9.4);
    expect(u.aufrechnungFreigeschaltet).toBe(false);
  });
  it("uebersicht nennt den eigenen Stand (an), nicht den eines Kollegen", async () => {
    setzen(welt(true));
    expect((await kraftstoffRepository.uebersicht("ma-t1")).aufrechnungFreigeschaltet).toBe(true);
    setzen(welt(false));
    expect((await kraftstoffRepository.uebersicht("ma-t1")).aufrechnungFreigeschaltet).toBe(false);
  });
  it("der Schirm wählt den Text nach dem Stand", () => {
    const M = lies("src/modules/kraftstoff/components/MeineAnfragen.jsx");
    expect(M).not.toContain("sobald freigeschaltet");
    expect(M).toMatch(/aufrechnungFreigeschaltet\s*\?\s*tt\("Offene Differenz — wird mit der nächsten Freigabe verrechnet\."\)/);
    expect(lies("src/modules/kraftstoff/hooks.js")).toMatch(/export function useAufrechnungFreigeschaltet\(me\)[\s\S]{0,300}queryKey: \["kraftstoff", "uebersicht", maId \|\| "\?"\][\s\S]{0,200}select: aufrechnungAus/);
    expect(lies("src/modules/kraftstoff/hooks.js")).toContain("const aufrechnungAus = (d) => !!(d && d.aufrechnungFreigeschaltet);");
  });
});

describe("10-K4 · ganz verrechnete Freigabe: die Glocke erklärt, warum der Beleg trotzdem nötig ist", async () => {
  const L = { ...(await import("../../modules/kraftstoff/logic.js")), ...(await import("../../modules/kraftstoff/k3Hinweise.js")) };
  it("die Regel", () => {
    expect(L.vollVerrechnet({ auszahlung: 0, aufrechnung: 20 })).toBe(true);
    expect(L.vollVerrechnet({ auszahlung: 5, aufrechnung: 15 })).toBe(false);
    expect(L.vollVerrechnet({ auszahlung: 0, aufrechnung: 0 })).toBe(false);
  });
  it("die Mahnung nennt den Grund nur im ganz verrechneten Fall", () => {
    const jetzt = new Date("2026-10-20T10:00:00Z");
    const a = (id, gesendet, ausgezahlt) => ({ id, maId: "ma-t1", name: "Test", status: "freigegeben",
      transaktion: { id: "tx-" + id, gesendetAm: "2026-10-01T10:00:00Z" },
      beleg: { id: "bl-" + id, status: "fehlt", betragGesendet: gesendet, betragAusgezahlt: ausgezahlt, createdAt: "2026-10-01T10:00:00Z" },
      freigegebenAm: "2026-10-01T10:00:00Z", gesendetAm: "2026-10-01T10:00:00Z" });
    const { meldungen } = L.tankbelegMahnungen([a("v", 0, 20), a("t", 5, 20)], jetzt);
    const ma = meldungen.filter((m) => m.an === "ma:ma-t1");
    expect(ma.length).toBe(2);
    expect(ma.find((m) => m.id.includes("bl-v")).text).toContain(L.VOLL_VERRECHNET_HINWEIS);
    expect(ma.find((m) => m.id.includes("bl-t")).text).not.toContain(L.VOLL_VERRECHNET_HINWEIS);
  });
  it("die Freigabe-Glocke nimmt denselben Hinweis statt „Bitte Tankbeleg einreichen.“", () => {
    expect(lies("src/modules/kraftstoff/repository.js")).toContain('+ (vollVerrechnet({ auszahlung, aufrechnung }) ? " " + VOLL_VERRECHNET_HINWEIS : " Bitte Tankbeleg einreichen."),');
  });
});
