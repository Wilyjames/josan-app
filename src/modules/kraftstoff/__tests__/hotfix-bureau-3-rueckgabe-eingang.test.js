// ============================================================
//  HOTFIX BUREAU ③ (le propriétaire 11.11 13:45Z) — « le Rückgabe, c'est le
//  classement des Tankbelege REÇUS ». Capture : en KW 44, une Ausgabe dit
//  « Beleg zurück » et Rückgabe (0) dit « kein Beleg zurückgekommen ».
//  La Rückgabe se range au jour d'ARRIVÉE du Beleg (eingereicht) ou du
//  remboursement — jamais au jour de l'Anfrage ou de la Schicht — et la
//  marque de l'Ausgabe dit QUAND le Beleg est revenu. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { kraftstoffAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { arPeriode } from "../zeitOrdnung.js";

const basis = { maId: "ma-1", name: "Testa Eins", status: "angenommen", betragFreigegeben: 40, betragVorschlag: 40,
  schichtInfo: { baustelle: "Baustelle Nord", datum: "2026-10-28T00:00:00Z" }, createdAt: "2026-10-27T08:00:00Z" };
const A = [
  // Schicht en KW 44 ; le Tankbeleg arrive le mardi 03.11 (KW 45)
  { ...basis, id: "k1", transaktion: { id: "t1", betrag: 40 }, beleg: { id: "b1", status: "eingereicht", belegBetrag: 38, createdAt: "2026-11-03T10:00:00Z" } },
  // Schicht en KW 44 ; l'argent est rendu le 10.11 (KW 46)
  { ...basis, id: "k2", transaktion: { id: "t2", betrag: 40 }, beleg: { id: "b2", status: "fehlt" }, rueckzahlungStatus: "erledigt", rueckzahlungAm: "2026-11-10T09:00:00Z" },
];

describe("③ la Rückgabe se range au jour où le Beleg (ou l'argent) est ARRIVÉ", () => {
  const ar = kraftstoffAusgabeRueckgabe(A);
  it("le Beleg est daté de son arrivée ; l'argent rendu, du jour du remboursement", () => {
    expect(ar.rueckgabe.find((r) => r.id === "r:k1").datum).toBe("2026-11-03T10:00:00Z");
    expect(ar.rueckgabe.find((r) => r.id === "rz:k2").datum).toBe("2026-11-10T09:00:00Z");
  });
  it("l'Ausgabe de KW 44 dit QUAND le Beleg est revenu (plus de « Beleg zurück » contre « Rückgabe (0) » sans explication)", () => {
    expect(ar.ausgabe.find((a) => a.id === "a:k1").marke.text).toBe("Beleg zurück am 03.11.2026 (KW 45)");
  });
  it("KW 44 : deux Ausgaben, aucune Rückgabe ; KW 45 : le Beleg ; KW 46 : l'argent", () => {
    expect(arPeriode(ar, { einheit: "kw", periode: "2026-W44" }).ausgabe.anzahl).toBe(2);
    expect(arPeriode(ar, { einheit: "kw", periode: "2026-W44" }).rueckgabe.anzahl).toBe(0);
    expect(arPeriode(ar, { einheit: "kw", periode: "2026-W45" }).rueckgabe.gruppen[0].eintraege.map((e) => e.id)).toEqual(["r:k1"]);
    expect(arPeriode(ar, { einheit: "kw", periode: "2026-W46" }).rueckgabe.gruppen[0].eintraege.map((e) => e.id)).toEqual(["rz:k2"]);
  });
  it("Tag / Woche / Monat : la période et, dedans, le niveau en dessous (Baustelle / Tag / KW)", () => {
    const m = arPeriode(ar, { einheit: "monat", periode: "2026-11" });
    expect(m.rueckgabe.gruppen.map((g) => [g.label, g.anzahl])).toEqual([["KW 45 · 02.11.–08.11.2026", 1], ["KW 46 · 09.11.–15.11.2026", 1]]);
    const w = arPeriode(ar, { einheit: "kw", periode: "2026-W44" });
    expect(w.ausgabe.gruppen.map((g) => [g.label, g.anzahl])).toEqual([["Mi 28.10.2026", 2]]);
    const t = arPeriode(ar, { einheit: "tag", periode: "2026-10-28" });
    expect(t.ausgabe.gruppen.map((g) => [g.label, g.anzahl])).toEqual([["Baustelle Nord", 2]]);
    expect(t.ausgabe.offen).toBe(0);   // Beleg revenu et argent rendu : plus rien d « offen »
  });
  it("un Beleg sans jour d'arrivée n'est pas rangé au jour de l'Anfrage : il est dit « ohne Eingangsdatum »", () => {
    const x = kraftstoffAusgabeRueckgabe([{ ...basis, id: "k3", transaktion: { id: "t3", betrag: 40 }, beleg: { id: "b3", status: "geprueft", belegBetrag: 40 } }]);
    const r = x.rueckgabe.find((e) => e.id === "r:k3");
    expect(r.datum).toBe(null);
    expect(r.ohneDatum).toBe(true);
  });
});

describe("③ le magasin porte le jour du remboursement avec la carte", () => {
  it("leitstand() : rueckzahlungAm = erledigtAm de la réclamation soldée", async () => {
    const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
    const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    await sSet(FUELREQ_KEY, { anfragen: [{ id: "k9", maId: "ma-1", name: "Testa Eins", status: "angenommen", createdAt: "2026-10-27T08:00:00Z" }],
      transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [],
      rueckzahlungen: [{ id: "rz1", anfrageId: "k9", status: "erledigt", erledigtAm: "2026-11-10T09:00:00Z" }] });
    const lt = await kraftstoffRepository.leitstand();
    const a = lt.anfragen.find((x) => x.id === "k9");
    expect(a.rueckzahlungStatus).toBe("erledigt");
    expect(a.rueckzahlungAm).toBe("2026-11-10T09:00:00Z");
  });
});

describe("③ la vue : Tag / Woche / Monat, la période et ses groupes", () => {
  it("rendu : sélecteur de période, ◀ ▶, deux colonnes ; KW 45 montre le Beleg arrivé le 03.11", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: V } = await import("../components/KraftstoffAusgabeRueckgabe.jsx");
    const ar = kraftstoffAusgabeRueckgabe(A);
    const html = renderToStaticMarkup(createElement(V, { ar, heute: "2026-11-04" }));
    expect(html).toContain('data-anker="kraftstoff.ar-zeitraum"');
    expect(html).toContain("KW 45 · 02.11.–08.11.2026");
    expect(html).toContain("Rückgabe (1)");
    expect(html).toContain("Di 03.11.2026");
  });
  it("le Leitstand monte cette vue", async () => {
    const { readFileSync } = await import("node:fs");
    const s = readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/<KraftstoffAusgabeRueckgabe ar=\{ar\}/);
  });
});
