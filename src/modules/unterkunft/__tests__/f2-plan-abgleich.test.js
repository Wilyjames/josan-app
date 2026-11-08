// AUDIT-KOSTEN F2 (lot unterkunft-f2) — les gardes autour du plan aligné sur le contrat.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } from "../repository.js";
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const A = "BANC-F2";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" }); });
const haus = () => unterkunftRepository.anlegen({ name: "F2-Haus", typ: "Haus", adresse: "F2-Str. 1, 68159 Mannheim", baustelle: "F2-BS", plaetze: 2 }, A);
const zs = async (v) => (await unterkunftZahlungRepository.liste()).filter((z) => z.vertragId === v.id);

describe("F2 · plan aligné sur le contrat", () => {
  it("une échéance posée à un faux Soll se répare par « Zahlungsplan bis heute »", async () => {
    const h = await haus();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "F2-V", von: "2026-11-01", bis: "2027-01-31", betrag: 800 }, A);
    await unterkunftZahlungRepository.planen({ unterkunftId: h.id, vertragId: v.id, monat: "2026-12", faelligAm: "2026-12-01", betragSoll: 700 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-01", A);
    expect((await zs(v)).map((z) => [z.monat, z.betragSoll])).toEqual([["2026-12", 800], ["2026-11", 800], ["2027-01", 800]]);
  });
  it("beenden : l'échéance déjà versée ou « In Klärung » reste, la seule ouverte part", async () => {
    const h = await haus();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "F2-V", von: "2026-01-01", bis: "", betrag: 500 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-12", A);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-11`, { betrag: 500 }, A);
    await unterkunftZahlungRepository.klaerung(`uz:${v.id}:2026-10`, true, A, "Streit");
    await unterkunftVertragRepository.beenden(v.id, "2026-08-31", A, "Auszug");
    expect((await zs(v)).filter((z) => z.monat > "2026-08").map((z) => z.monat).sort()).toEqual(["2026-10", "2026-11"]);
    expect((await zs(v)).filter((z) => z.monat <= "2026-08")).toHaveLength(8);
  });
  it("réserve C.aud-kosten : l'échéance payée d'avance suit la hausse (Soll), son versement reste", async () => {
    const h = await haus();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "F2-V", von: "2026-11-01", bis: "2027-06-30", betrag: 700 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-06", A);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2027-03`, { betrag: 700 }, A);
    await unterkunftVertragRepository.aendern(v.id, { betrag: 800 }, A);
    const z = (await zs(v)).find((x) => x.monat === "2027-03");
    expect([z.betragSoll, z.betragIst]).toEqual([800, 700]);
  });
  it("legacy : un mois déjà tenu par la clé sœur n'est pas compté deux fois", async () => {
    const h = await haus();
    await unterkunftRepository.zahlungErfassen(h.id, { monat: "2026-10", betrag: 600 }, A);
    const unterkuenfte = await unterkunftRepository.liste();
    const pos = kostenAusUnterkunft({ unterkuenfte }, { bisMonat: "2026-10", unterkunftZuordnungen: [], unterkunftVertraege: [],
      unterkunftZahlungen: [{ unterkunftId: h.id, monat: "2026-10", betragIst: 600 }] }).filter((p) => p.quelleId === h.id);
    expect(pos.reduce((s, p) => s + p.betrag, 0)).toBe(600);
  });
});
