// ============================================================
//  BANK · KRAFTSTOFF — AUSGABE UND RÜCKGABE, je Baustelle, nach KW
//  (K1-AUSGABE-RUECKGABE, 31.10.2026, Ziel r363.6).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « dans les
//  modules comme Kraftstoff … on doit bien différencier le Ausgabe et le
//  Rückgabe. … Et ça doit être par Baustelle. »
//
//   ① freigegeben/ausgezahlt = Ausgabe ; offen, solange nichts zurück ist
//     (`standDerAnfrage`, Gardes je Fall in k1-kraftstoff-ar-stand), Belegverlust schließt ;
//   ② Beleg zurück und Geld zurückgezahlt = Rückgabe ; « fehlt » ist keine ;
//   ③ eine offene Anfrage und ein eingereichter Beleg stehen bei « Neue
//     Anfragen von Mitarbeitern » ;
//   ④ je Baustelle und KW über die gemeinsame Ordnung ;
//   ⑤ der Leitstand hat den neuen Reiter, die alten bleiben, Standard
//     « anfragen » ; ⑥ nicht gelesen ist nicht leer.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { kraftstoffAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

const bs = (b, datum) => ({ schichtInfo: { baustelle: b, datum }, besonderheit: false, createdAt: `${datum}T08:00:00Z` });
const ANFRAGEN = [
  { id: "1", status: "ausgezahlt", name: "MA-A", betragFreigegeben: 20, transaktion: { gesendetAm: "2026-10-27T09:00:00Z" }, beleg: { status: "geprueft", createdAt: "2026-10-28T10:00:00Z", betrag: 20 }, ...bs("Mannheim Rbf", "2026-10-27") },
  { id: "2", status: "ausgezahlt", name: "MA-B", betragFreigegeben: 24, transaktion: { gesendetAm: "2026-10-26T09:00:00Z" }, beleg: null, ...bs("Mannheim Rbf", "2026-10-26") },
  { id: "3", status: "ausgezahlt", name: "MA-C", betragFreigegeben: 30, transaktion: { gesendetAm: "2026-10-29T09:00:00Z" }, beleg: { status: "eingereicht", createdAt: "2026-10-30T10:00:00Z", betrag: 30 }, ...bs("Bf Landau", "2026-10-29") },
  { id: "4", status: "ausgezahlt", name: "MA-D", betragFreigegeben: 15, transaktion: { gesendetAm: "2026-10-20T09:00:00Z" }, belegVerlust: true, beleg: null, ...bs("Bf Landau", "2026-10-20") },
  { id: "5", status: "ausgezahlt", name: "MA-E", betragFreigegeben: 12, transaktion: { gesendetAm: "2026-10-28T09:00:00Z" }, rueckzahlungStatus: "erledigt", rueckzahlungAm: "2026-10-28T12:00:00Z", beleg: null, ...bs("Wörth Hafen", "2026-10-28") },
  { id: "6", status: "eingereicht", name: "MA-F", betragVorschlag: 18, ...bs("Mannheim Rbf", "2026-10-30") },
  { id: "7", status: "abgelehnt", name: "MA-G", ...bs("Mannheim Rbf", "2026-10-30") },
];
const L = kraftstoffAusgabeRueckgabe(ANFRAGEN);
const idv = (e) => e.anfrage.id;

describe("① Ausgabe = freigegeben/ausgezahlt", () => {
  it("fünf Ausgaben ; die offene und die abgelehnte Anfrage sind keine", () => {
    expect(L.ausgabe.map(idv)).toEqual(["1", "2", "3", "4", "5"]);
  });
  // Q13c (04.11.2026, décision du propriétaire) : « chaque virement doit avoir son Tankbeleg » —
  // le Belegverlust (4) ne ferme plus la paire ; seule la Rückzahlung (5) la ferme (avant : 4 → false, « Belegverlust erfasst »).
  it("offen nur, solange nichts zurück ist ; die Rückzahlung schließt, der Belegverlust nicht (Q13c)", () => {
    expect(Object.fromEntries(L.ausgabe.map((e) => [idv(e), e.offen]))).toEqual({ 1: false, 2: true, 3: false, 4: true, 5: false });
    expect(L.ausgabe.find((e) => idv(e) === "2").marke.text).toBe("Beleg fehlt");
    expect(L.ausgabe.find((e) => idv(e) === "4").marke.text).toBe("Belegverlust erfasst — kein Tankbeleg");
  });
});

describe("② Rückgabe = Beleg zurück oder Geld zurück", () => {
  it("Beleg geprüft, Beleg zu prüfen, Rückzahlung", () => {
    expect(L.rueckgabe.map((e) => [idv(e), e.marke.text])).toEqual([["1", "Beleg geprüft"], ["3", "Beleg zu prüfen"], ["5", "Geld zurück"]]);
  });
});

describe("③ Neue Anfragen von Mitarbeitern", () => {
  it("der eingereichte Beleg und die offene Anfrage", () => {
    expect(L.maAnfragen.map((e) => e.id)).toEqual(["mb:3", "ma:6"]);
  });
});

describe("④ je Baustelle, nach KW", () => {
  it("KW 44 : 4 Ausgaben (1 offen), 3 Rückgaben ; KW 43 : die Belegverlust-Ausgabe", () => {
    const a = ausgabeRueckgabe(L, { kw: { jahr: 2026, kw: 44 } });
    expect([a.ausgabe.anzahl, a.ausgabe.offen, a.rueckgabe.anzahl]).toEqual([4, 1, 3]);
    expect(a.ausgabe.gruppen.map((g) => g.label)).toEqual(["Bf Landau", "Mannheim Rbf", "Wörth Hafen"]);
    const b = ausgabeRueckgabe(L, { kw: { jahr: 2026, kw: 43 } });
    expect(b.ausgabe.gruppen.map((g) => [g.label, g.anzahl])).toEqual([["Bf Landau", 1]]);
  });
});

describe("⑤ der Leitstand : neuer Reiter, nichts entfernt", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"), "utf8");
  it("Reiter « Ausgabe · Rückgabe » und Block der Mitarbeiter", () => {
    expect(q).toContain('data-anker="kraftstoff.reiter-ausgabe-rueckgabe"');
    expect(q).toContain("<KraftstoffAusgabeRueckgabe");   // HOTFIX bureau ③ (le propriétaire 11.11) : Tag / Woche / Monat, vue du module
    expect(q).toContain("<KraftstoffMaEingang");   // HOTFIX bureau ② (le propriétaire 11.11) : le bloc des Mitarbeiter est le panneau défilant Tag / KW / Monat du module
  });
  it("die alten Reiter bleiben, Standard « anfragen »", () => {
    for (const r of ["Anfragen", "Belege & Konten", "Zuordnung", "Rückzahlungen", "Verbrauch", "Navigation", "Bericht"]) expect(q, r).toContain(`tt("${r}")`);
    expect(q).toContain('const [seg, setSeg] = useState("anfragen");');
  });
});

describe("⑥ nicht gelesen ist nicht leer", () => {
  it("undefined", () => { expect(kraftstoffAusgabeRueckgabe(undefined)).toBeUndefined(); });
});
