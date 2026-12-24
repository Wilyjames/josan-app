// P1 (24.12.2026) — « Auftragssumme (netto) » am Projekt; ohne sie rechnet die Marge mit den Rechnungen und sagt es. ERFUNDENE DATEN.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { leseFehlerFrei, leseFehlerMelden } from "../../../lib/leseFehler.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { auftragssumme, auftragssummeAus, margeZeile, rechnungenDesProjekts } from "../auftragssumme1224.js";
import { stammdatenForm, stammdatenPatch } from "../projektStammdaten.js";
import { projektForecast } from "../nachtrag.js";
import { LV_QK } from "../projektPremium.js";
import { PROJEKTE_KEY } from "../logic.js";
import { projekteRepository as R } from "../repository.js";
import MargeAusRechnungen from "../components/MargeAusRechnungen.jsx";

const P = { id: "p1", titel: "Strecke (erfunden)", pnr: "P-1", anrs: ["A-1", "A-2"], lose: [{ id: "l", abrufe: [{ rechnungNr: "R-5" }] }] };
const REG = [
  { nr: "R-1", anr: "A-1", netto: 1000, status: "offen" }, { nr: "R-2", anr: "a-1, A-2", netto: 500.5, status: "bezahlt" },
  { nr: "R-3", anr: "A-1", netto: 9000, status: "Storniert" }, { nr: "R-4", anr: "A-1; A-9", netto: 700, status: "offen" },
  { nr: "R-5", anr: "", netto: 200, status: "offen" }, { nr: "R-6", anr: "A-2", netto: null, status: "offen" }, { nr: "R-7", anr: "A-9", netto: 80, status: "offen" },
  { nr: "G-1", anr: "A-1", netto: 100, status: "Gutschrift" }];
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { setDemo(false); setVerlaufAkteur(null); });

describe("das Feld", () => {
  it("wird gelesen, geschrieben, geleert; unlesbar oder 0: ein Satz, nichts geht raus", async () => {
    expect([auftragssummeAus("125.000,50"), auftragssummeAus("125000.5"), auftragssummeAus("")]).toEqual([125000.5, 125000.5, ""]);
    for (const x of ["abc", "0", "-5"]) expect(() => auftragssummeAus(x)).toThrow(/größer als 0/);
    setVerlaufAkteur({ name: "PM (erfunden)", drole: "projektmanager", droles: ["projektmanager"] });
    const p = await R.anlegen({ titel: "T", kunde: "K" }, "PM"); const lesen = () => MEM[Object.keys(MEM).find((k) => k.endsWith(PROJEKTE_KEY))].find((x) => x.id === p.id);
    const start = stammdatenForm(p); expect(start.summe).toBe("");
    await R.aendern(p.id, stammdatenPatch(start, { ...start, summe: "15000" }), "PM"); expect(auftragssumme(lesen())).toBe(15000);
    const s2 = stammdatenForm(lesen()); expect(stammdatenPatch(s2, { ...s2 })).toBe(null);
    await R.aendern(p.id, stammdatenPatch(s2, { ...s2, summe: "" }), "PM"); expect(auftragssumme(lesen())).toBe(null);
  });
  it("wer das Projekt nicht ändern darf, trägt sie nicht ein (kein neues Recht)", async () => {
    setVerlaufAkteur({ name: "PM (erfunden)", drole: "projektmanager", droles: ["projektmanager"] }); const p = await R.anlegen({ titel: "T", kunde: "K" }, "PM");
    setVerlaufAkteur({ name: "TL (erfunden)", drole: "teamleiter", droles: ["teamleiter"] }); const s = stammdatenForm(p);
    await expect(R.aendern(p.id, stammdatenPatch(s, { ...s, summe: "1" }), "TL")).rejects.toThrow();
  });
  it("mit Auftragssumme misst die Marge wie bisher (Summe + genehmigte Nachträge − Kosten)", () => {
    const f = projektForecast({ projekt: { erloes: 15000 }, stand: { verbraucht: 10000 }, nachtraege: [{ status: "genehmigt", betrag: 500 }], ohneErloesNichtMessbar: true });
    expect([f.erloesFehlt, f.margeSicherCt]).toEqual([false, 550000]);
  });
});

describe("ohne Auftragssumme: die Rechnungen", () => {
  it("nur die des Projekts, jede einmal; storniert nicht, Gutschrift ab, geteilt und ohne Betrag genannt", () => {
    expect(rechnungenDesProjekts(P, REG)).toEqual({ nettoCt: 160050, anzahl: 4, ohneBetrag: ["R-6"], geteilt: ["R-4"] });
    expect(rechnungenDesProjekts({ ...P, anrs: [], lose: [] }, REG)).toMatchObject({ nettoCt: 0, anzahl: 0 });
  });
  const bild = (reg) => { const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } }); if (reg) qc.setQueryData(LV_QK, { reg, zuordnung: {}, nachtraege: [] });
    return renderToStaticMarkup(<QueryClientProvider client={qc}><MargeAusRechnungen projekt={P} kostenCt={100000} /></QueryClientProvider>).replace(/ /g, " "); };
  it("der Schirm nennt die Quelle", () => { const h = bild(REG); expect(h).toContain("Marge nach Rechnungen: 600,50 €"); expect(h).toContain("Keine Auftragssumme eingetragen: gerechnet mit den gestellten Rechnungen (4 · 1.600,50 € netto)"); expect(h).toContain("R-6: ohne Betrag, R-4: auch für ein anderes Projekt"); });
  it("noch nicht gelesen, Panne, kein Recht und keine Rechnung sind vier Sätze, nie 0 €", () => {
    expect(bild(null)).toContain("werden gelesen"); expect(bild([])).toContain("keine Rechnung zum Projekt");
    leseFehlerMelden("state:rechnreg", Object.assign(new Error("Failed to fetch"), { status: 0 })); try { expect(bild([])).toContain("konnten nicht gelesen werden"); } finally { leseFehlerFrei("state:rechnreg"); }
    expect(new Set(["laedt", "fehlt", "verboten", "da"].map((z) => margeZeile(null, 5, z).text)).size).toBe(4);
  });
});
