// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 09-M4, 09-K1 … 09-K6 — DIE ÜBRIGEN
//  FUHRPARK-BEFUNDE (Leitstand-3, Zusatz zu fix/k3-reparatur-freigabe).
//  Quelle : docs/AUDIT-BUSINESS-2026-10-30/09-fuhrpark-tuev.md.
//  Jede Gruppe war vor dem Fix rot (Gegenlauf auf ad11ace5f, RENDU).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setRechteZeilen, setRechteKatalog } from "../../../lib/rechteSpeicher.js";
import { fuhrparkRepository } from "../repository.js";
import { fahrzeugFehler, ereignisFehler, kfzKostenFehler } from "../logic.js";
import { kfzBetragRueckfrage } from "../plausibel.js";
import { darfFuehrerscheinPflegen } from "../fuehrerscheinRecht.js";
import { fuehrerscheinMeldungen } from "../fuehrerscheinWaechter.js";
import AnfrageZuordnen from "../components/AnfrageZuordnen.jsx";
import { anfrageZuordnen } from "../anfrageZuordnen.js";

const bereich = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const waechter = readFileSync(new URL("../components/FuhrparkWaechter.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setRechteZeilen(null); setRechteKatalog(null);
});
afterEach(() => { setRechteZeilen(null); setRechteKatalog(null); });

describe("09-M4 · die Führerschein-Maske folgt dem Recht „Führerscheine pflegen“", () => {
  it("Standard = Katalog : Fuhrpark und Administrator pflegen, die GF liest", () => {
    expect(darfFuehrerscheinPflegen("fuhrpark")).toBe(true);
    expect(darfFuehrerscheinPflegen("master")).toBe(true);
    expect(darfFuehrerscheinPflegen("chefin")).toBe(false);
  });
  it("die Tabelle entscheidet : gibt der Inhaber der GF das Recht, pflegt sie", () => {
    setRechteKatalog(["sonder.fuehrerschein_pflegen"]);
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "sonder.fuehrerschein_pflegen" }]);
    expect(darfFuehrerscheinPflegen("chefin")).toBe(true);
  });
  it("der Magasin refuse un rôle nommé sans le droit — avant le serveur", async () => {
    await expect(fuhrparkRepository.fuehrerscheinSetzen("ma-probe", { nummer: "B-1", klasse: "B", gueltigBis: "2030-12-31", rolle: "chefin" }))
      .rejects.toThrow(/Führerscheine pflegen/);
  });
  it("das Panel liest das Recht und sperrt ✎ mit Hinweis", () => {
    expect(bereich).toMatch(/function FuehrerscheinPanel\(\{ fp, mitarbeiter, toast, drole = "" \}\)/);
    expect(bereich).toMatch(/disabled=\{!darfPflegen\}/);
    expect(bereich).toMatch(/<FuehrerscheinPanel fp=\{fp\} mitarbeiter=\{ma\} toast=\{toast\} drole=\{drole\} \/>/);
  });
});

describe("09-K1 / 09-K2 · beide Ampeln nennen ihre Skala, der Hinweis nennt drei Stufen", () => {
  it("K2 : J-60 / J-30 / J-7", () => {
    expect(bereich).toMatch(/Erinnerung per Glocke J-60 \/ J-30 \/ J-7/);
    expect(bereich).not.toMatch(/"Erinnerung J-60 \/ J-30:/);
  });
  it("K1 : die Liste nennt den Radar, der Radar nennt die Liste", () => {
    expect(bereich).toMatch(/TÜV-Ampel: grün > 30 Tage[^"]*Radar „TÜV & Wartung“[^"]*orange ≤ 60 · rot ≤ 30/);
    expect(bereich).toMatch(/Die TÜV-Ampel der Fahrzeugliste zeigt orange ≤ 30 · rot ≤ 7/);
  });
});

describe("09-K3 · die TÜV-Sperre gilt an der Porte, nicht nur am Schirm", () => {
  async function abgelaufen() {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "KL-TV 1", typ: "auto", tuevBis: "2020-01-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-probe", { nummer: "B-P", klasse: "B", gueltigBis: "2030-12-31" });
    return f;
  }
  // `zuordnen` (sofort) : FRAGE im RENDU — die VT2609-Welt baut ihre Zuordnungen nach dem TÜV-Ablauf neu.
  it("zuordnungPeriodeSpeichern : gemessen am Beginn der Periode", async () => {
    const f = await abgelaufen();
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-probe", mitarbeiterName: "Mia Probe",
      von: "2026-11-01", bis: "2026-11-30" })).rejects.toThrow(/TÜV abgelaufen/);
  });
  it("eine Periode, die vor dem Ablauf beginnt, bleibt möglich (Nachtrag)", async () => {
    const f = await abgelaufen();
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-probe", mitarbeiterName: "Mia Probe",
      von: "2020-01-02", bis: "2020-01-20" })).resolves.toBeTruthy();
  });
  it("Freigeben (ohne Mitarbeiter) bleibt erlaubt", async () => {
    const f = await abgelaufen();
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: null })).resolves.toBeTruthy();
  });
});

describe("09-K4 · Prüfungen mit Plausibilität", () => {
  const ok = { kennzeichen: "KL-PL 1", typ: "auto" };
  it("das TÜV-Datum 2026-02-30 gibt es nicht", () => {
    expect(fahrzeugFehler({ ...ok, tuevBis: "2026-02-30" })).toMatch(/Kalenderdatum/);
    expect(fahrzeugFehler({ ...ok, tuevBis: "2028-02-29" })).toBe(null);
    expect(fahrzeugFehler({ ...ok, tuevBis: "" })).toBe(null);
  });
  it("ein Ereignis am 31.04. gibt es nicht", () => {
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-04-31", beschreibung: "x" })).toMatch(/Kalenderdatum/);
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-04-30", beschreibung: "x" })).toBe(null);
  });
  it("0 € ist keine Kostenposition, ein Milliardenbetrag fragt nach", () => {
    expect(kfzKostenFehler({ art: "leasing", betrag: 0 })).toMatch(/größer 0/);
    expect(kfzKostenFehler({ art: "leasing", betrag: -5 })).toMatch(/negativ/);
    expect(kfzBetragRueckfrage(1000000000)).toBe(true);
    expect(kfzBetragRueckfrage(420)).toBe(false);
    expect(bereich).toMatch(/onClick=\{\(\) => mitBetragRueckfrage\(zahl\(form\.betrag\), speichern\)\}/);
  });
});

describe("09-K5 · Anfrage beantworten kann zuordnen", () => {
  it("die Karte der Anfrage trägt die Wahl des Fahrzeugs", () => {
    expect(bereich).toMatch(/<AnfrageZuordnen fp=\{fp\} anfrage=\{a\} akteur=\{akteur\} toast=\{toast\} \/>/);
    const h = renderToStaticMarkup(<AnfrageZuordnen fp={{ fahrzeuge: [{ id: "f1", kennzeichen: "KL-AZ 1" }] }}
      anfrage={{ id: "a1", maId: "ma-probe", maName: "Mia Probe", fahrzeugId: "f1" }} />);
    expect(h).toMatch(/KL-AZ 1/);
    expect(h).toMatch(/Zuordnen &amp; beantworten/);
  });
  it("ein Schritt : das Fahrzeug ist zugeordnet und die Anfrage beantwortet, mit dem Kennzeichen", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "KL-AZ 2", typ: "auto", tuevBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-probe", { nummer: "B-P", klasse: "B", gueltigBis: "2030-12-31" });
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "ma-probe", maName: "Mia Probe", grund: "Baustelle Nord" });
    const fp = { zuordnen: (x) => fuhrparkRepository.zuordnen(x),
      fahrzeugAnfrageErledigen: ({ id, antwort }) => fuhrparkRepository.fahrzeugAnfrageErledigen({ id, antwort }) };
    await anfrageZuordnen({ fp, anfrage: a, fahrzeug: f, akteur: "Fritz Probe" });
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("ma-probe");
    const erl = (S.fahrzeugAnfragen || []).find((x) => x.id === a.id);
    expect(erl.status).not.toBe("offen");
    expect(erl.antwort).toMatch(/KL-AZ 2/);
  });
});

describe("09-K6 · der Führerschein-Ablauf hat eine Glocke", () => {
  const JETZT = new Date("2026-10-30T10:00:00Z");
  it("in 5 Tagen : EINE Stufe (7), an den Fuhrpark und an den Mitarbeiter", () => {
    const n = fuehrerscheinMeldungen({ "ma-probe": { nummer: "B-P", gueltigBis: "2026-11-04" } }, { "ma-probe": "Mia Probe" }, JETZT);
    expect(n.map((x) => x.an).sort()).toEqual(["dispo:fuhrpark", "ma:ma-probe"]);
    expect(n.every((x) => x.id.includes(":7:"))).toBe(true);
    expect(n.find((x) => x.an === "dispo:fuhrpark").text).toMatch(/Mia Probe/);
  });
  it("abgelaufen : kritisch ; weit weg oder ohne Datum : nichts", () => {
    const n = fuehrerscheinMeldungen({ a: { gueltigBis: "2026-10-01" }, b: { gueltigBis: "2028-01-01" }, c: { nummer: "x" } }, {}, JETZT);
    expect(n.length).toBe(2);
    expect(n.every((x) => x.prioritaet === "kritisch" && /ABGELAUFEN/.test(x.titel))).toBe(true);
  });
  it("der Wächter hängt am TÜV-Wächter (keine Zeile in App.jsx)", () => {
    expect(waechter).toMatch(/return <FuehrerscheinWaechter fp=\{fp\} \/>;/);
  });
  it("zeilenneutral : die von LAUF-4 zitierten Zeilen bleiben an ihrem Platz", () => {
    const z = bereich.split("\n");
    expect(z[1882 - 1]).toMatch(/data-anker="fuhrpark-panne-leitung"/);   // FuhrparkBereich.jsx:1882
    expect(z[2185 - 1]).toMatch(/data-l=\{tt\("Aktionen"\)\}/);           // FuhrparkBereich.jsx:2185
    expect(z[2321 - 1]).toMatch(/case "fzzuord":/);                        // FuhrparkBereich.jsx:2321
    expect(waechter.split("\n").length - 1).toBe(107);                    // FuhrparkWaechter.jsx wie ad11ace5f
  });
});
