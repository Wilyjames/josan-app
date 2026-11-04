// ============================================================
//  Q13c (04.11.2026, décision du propriétaire) — « Chaque virement doit avoir
//  obligatoirement son Tankbeleg » · AUD-D11-404 / AUD-D11-408 (g3b.json).
//
//  LE FLUX (repository.annehmen) : la Freigabe ENVOIE l'argent (transaction,
//  Tankbeleg « fehlt ») avant le plein — un Vorschuss. On ne bloque donc pas
//  l'Annahme ; la forme la plus stricte compatible :
//   ① un versement sans Tankbeleg est « ohne Beleg » — Belegverlust compris
//      (la relance s'arrête, cahier §7 ; la pièce manque toujours) ;
//   ② il n'est jamais « erledigt » (Ausgabe ↔ Rückgabe) ;
//   ③ il ne se clôt pas sans Beleg : la Prüfung (seul chemin vers
//      « abgeschlossen ») refuse un Beleg « fehlt » ;
//   ④ le Bericht (récapitulatif) et le Leitstand nomment ces versements.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { auszahlungOhneBeleg, auszahlungenOhneBeleg, belegFehlt } from "../../modules/kraftstoff/logic.js";
import { standDerAnfrage, kraftstoffAusgabeRueckgabe } from "../../modules/kraftstoff/ausgabeRueckgabe.js";
import LeitstandBericht from "../../modules/kraftstoff/components/LeitstandBericht.jsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
const bericht = (anfragen) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(LeitstandBericht, { lt: { anfragen } })));
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

const JETZT = new Date("2026-11-04T10:00:00Z");
const tx = (betrag = 23.05) => ({ id: "t", betrag, gesendetAm: "2026-11-02T09:00:00Z" });
const A = (id, extra = {}) => ({ id, status: "angenommen", maId: "m1", name: "MA-1", betragVorschlag: 23.05, betragFreigegeben: 23.05,
  schichtId: "KW45-2026_0_0_0", schichtInfo: { datum: "2026-11-02", baustelle: "Mannheim Rbf" }, createdAt: "2026-11-01T08:00:00Z",
  transaktion: tx(), beleg: { id: "b-" + id, status: "fehlt" }, ...extra });

describe("Q13c · ① welche Auszahlung ohne Tankbeleg ist", () => {
  const FAELLE = [
    ["Beleg fehlt", {}, true],
    ["Belegverlust erfasst (Mahnung ruht)", { belegVerlust: true }, true],
    ["Rückforderung offen (Geld noch nicht zurück)", { rueckzahlungStatus: "offen" }, true],
    ["Schicht noch nicht gefahren", { schichtInfo: { datum: "2026-11-06" } }, true],
    ["0,00 € ausgezahlt", { transaktion: tx(0), betragFreigegeben: 0 }, false],
    ["Beleg eingereicht", { beleg: { id: "b", status: "eingereicht" } }, false],
    ["Beleg geprüft", { beleg: { id: "b", status: "geprueft" }, status: "abgeschlossen" }, false],
    ["Geld zurückgezahlt", { rueckzahlungStatus: "erledigt" }, false],
    ["fehlendes Geld (Schicht abgesagt, Schuld am Konto)", { fehlendesGeld: true }, false],
    ["noch nichts ausgezahlt", { transaktion: null, beleg: null }, false],
  ];
  for (const [name, extra, soll] of FAELLE) it(name, () => expect(auszahlungOhneBeleg(A("x", extra))).toBe(soll));
  it("der Belegverlust stoppt die Mahnung (cahier §7), aber nicht die Belegpflicht", () => {
    const a = A("x", { belegVerlust: true });
    expect(belegFehlt(a, JETZT)).toBe(false);
    expect(auszahlungOhneBeleg(a)).toBe(true);
  });
  it("Summe auf den Cent, nicht fällig und ohne Mahnung getrennt gezählt", () => {
    const r = auszahlungenOhneBeleg([A("a"), A("b", { belegVerlust: true, transaktion: tx(1.26), betragFreigegeben: 1.26 }),
      A("c", { schichtInfo: { datum: "2026-11-06" } }), A("d", { beleg: { status: "geprueft" } })], JETZT);
    expect([r.n, r.betrag, r.nichtFaellig]).toEqual([3, 47.36, 1]);
    expect(r.ohneMahnung.map((a) => a.id)).toEqual(["b"]);
    expect(auszahlungenOhneBeleg(undefined)).toBe(undefined);
  });
});

describe("Q13c · ② nie « erledigt » ohne Beleg", () => {
  it("Belegverlust : Stand « offen », Marke rot « kein Tankbeleg »", () => {
    const a = A("x", { belegVerlust: true });
    expect(standDerAnfrage(a)).toBe("offen");
    const [e] = kraftstoffAusgabeRueckgabe([a]).ausgabe;
    expect([e.offen, e.status]).toEqual([true, "offen"]);
    expect(e.marke).toEqual({ text: "Belegverlust erfasst — kein Tankbeleg", ton: "red" });
  });
  it("Geld zurück oder Beleg geprüft : erledigt", () => {
    expect(standDerAnfrage(A("x", { rueckzahlungStatus: "erledigt" }))).toBe("erledigt");
    expect(standDerAnfrage(A("x", { beleg: { status: "geprueft" } }))).toBe("erledigt");
  });
});

describe("Q13c · ③ kein Abschluss ohne Beleg", () => {
  beforeEach(() => {
    setDemo(true);
    MEM[FUELREQ_KEY] = { anfragen: [{ ...A("a1"), transaktion: undefined, beleg: undefined }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 23.05, gesendetAm: "2026-11-02T09:00:00Z" }],
      belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 23.05 }], bewegungen: [], konten: {} };
  });
  it("die Prüfung (einziger Weg zu « abgeschlossen ») lehnt einen fehlenden Beleg ab", async () => {
    await expect(kraftstoffRepository.belegPruefen({ belegId: "b1", geprueftBetrag: 23.05, bearbeiter: "km", rolle: "kraftstoff" }))
      .rejects.toThrow(/nicht prüfbar/);
    expect(MEM[FUELREQ_KEY].anfragen[0].status).toBe("angenommen");
  });
});

describe("Q13c · ④ Bericht und Leitstand nennen die Auszahlungen ohne Beleg", () => {
  it("Bericht : Kachel « Ausgezahlt ohne Tankbeleg » mit Summe und Zahl", () => {
    const html = bericht([A("a"), A("b", { belegVerlust: true })]);
    expect(html).toContain("Ausgezahlt ohne Tankbeleg");
    expect(html).toContain("46,10 €");
    expect(html).toContain("2 Auszahlungen — nicht erledigt");
  });
  it("Bericht : alles belegt → die Kachel sagt es", () => {
    const html = bericht([A("a", { beleg: { status: "geprueft" } })]);
    expect(html).toContain("Jede Auszahlung hat ihren Tankbeleg.");
  });
  it("Leitstand : der rote Kasten nennt auch die Auszahlungen, deren Mahnung ruht", () => {
    const s = readFileSync(new URL("../../modules/kraftstoff/components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
    expect(s).toContain("const ob = auszahlungenOhneBeleg(lt.anfragen)");
    expect(s).toContain('data-anker="kraftstoff.auszahlung-ohne-beleg-ruhend"');
    expect(s).toMatch(/gilt nicht als erledigt/);
  });
});
