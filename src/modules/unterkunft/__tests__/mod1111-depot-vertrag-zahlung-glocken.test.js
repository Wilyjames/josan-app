// MOD-UNTERKUNFT-1111 — audit du dépôt (repository.js, anlegenMitVertrag.js,
// aufenthaltEntfernen.js). Bancs de COMPORTEMENT, mode démo, monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V, unterkunftZahlungRepository as Z,
  unterkunftEntscheidungRepository as K, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { unterkunftMitVertragAnlegen, vertragZurFiche, lebenderVertrag } from "../anlegenMitVertrag.js";
import { aufenthaltRepository } from "../aufenthaltEntfernen.js";

const A = "MOD1111-Banc";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

async function glocken(typ) {
  const out = [];
  for (const drole of new Set(["unterkunft", ...UNTERKUNFT_BELEGUNG_EMPFAENGER])) {
    const list = await notificationsRepository.list({ art: "dispo", drole });
    out.push(...list.filter((n) => n && n.typ === typ));
  }
  return out;
}

describe("① un bail storniert n'a plus d'échéance ouverte", () => {
  it("stornieren retire le plan posé d'avance — plus de « Überfällig » pour un bail annulé", async () => {
    const u = await U.anlegen({ name: "Haus Storno", adresse: "Weg 1" }, A); await _ukGlockenRuhe();
    const v = await V.anlegen({ unterkunftId: u.id, von: "2099-11-01", bis: "2100-01-31", betrag: 600 }, A); await _ukGlockenRuhe();
    expect((await Z.planErzeugen(v.id, "2100-01", A)).length).toBe(3);
    await V.stornieren(v.id, "Tippfehler", A); await _ukGlockenRuhe();
    expect((await Z.liste()).filter((z) => z.vertragId === v.id)).toEqual([]);
  });
});

describe("② corriger le mois d'un versement ne fait pas disparaître l'échéance d'origine", () => {
  it("600 € encaissés sur janvier, portés sur mars (sans échéance) : janvier reste dû", async () => {
    const u = await U.anlegen({ name: "Haus Monat", adresse: "Weg 2" }, A); await _ukGlockenRuhe();
    const v = await V.anlegen({ unterkunftId: u.id, von: "2099-01-01", bis: "", betrag: 600 }, A); await _ukGlockenRuhe();
    await Z.planErzeugen(v.id, "2099-02", A); await _ukGlockenRuhe();
    const jan = (await Z.liste()).find((x) => x.monat === "2099-01");
    await Z.erfassen(jan.id, { betrag: 600 }, A); await _ukGlockenRuhe();
    await Z.korrigieren(jan.id, { monat: "2099-03" }, "falscher Monat", A); await _ukGlockenRuhe();
    const nach = Object.fromEntries((await Z.liste()).map((x) => [x.monat, [x.betragSoll, x.betragIst || 0]]));
    expect(nach).toEqual({ "2099-01": [600, 0], "2099-02": [600, 0], "2099-03": [600, 600] });
  });
});

describe("③ la fiche corrigée après un storno pose un bail NEUF", () => {
  const FICHE = { name: "Pension Fiche", adresse: "Weg 3", plaetze: 4, kostenMonat: 600,
    vertragsBeginn: "2099-11-01", vertragsEnde: "2100-01-31" };
  it("600 € storniert, puis 700 € dès le 01.12 : un second contrat, vivant, à 700 €", async () => {
    const { unterkunft: u, vertrag } = await unterkunftMitVertragAnlegen(FICHE, A);
    await V.stornieren(vertrag.id, "falsch", A); await _ukGlockenRuhe();
    const neu = await vertragZurFiche(u, { ...FICHE, kostenMonat: 700, vertragsBeginn: "2099-12-01" }, A, await V.liste());
    expect(neu.id).not.toBe(vertrag.id);
    expect([neu.betrag, neu.von, neu.status]).toEqual([700, "2099-12-01", "Aktiv"]);
    const liste = await V.liste();
    expect(liste.length).toBe(2);
    expect(lebenderVertrag(u.id, liste).id).toBe(neu.id);
  });
  it("et le double envoi du même geste ne pose toujours qu'un bail", async () => {
    const { unterkunft: u, vertrag } = await unterkunftMitVertragAnlegen(FICHE, A);
    await V.stornieren(vertrag.id, "falsch", A); await _ukGlockenRuhe();
    const alt = await V.liste();
    const [a, b] = [await vertragZurFiche(u, FICHE, A, alt), await vertragZurFiche(u, FICHE, A, alt)];
    expect(a.id).toBe(b.id);
    expect((await V.liste()).length).toBe(2);
  });
});

describe("④ la cloche part avec son problème", () => {
  const haus = () => U.anlegen({ name: "Haus Bett", adresse: "Weg 4", plaetze: 2 }, A);
  it("retirer un séjour à venir retire sa cloche « ohne Konto » et son « Bett doppelt »", async () => {
    const u = await haus();
    const eins = await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await _ukGlockenRuhe();
    const zwei = await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await _ukGlockenRuhe();
    expect((await glocken("unterkunft_bett_doppelt")).length).toBe(1);
    expect((await glocken("unterkunft_belegung_ohne_konto")).length).toBeGreaterThan(0);
    await aufenthaltRepository.aufenthaltEntfernen(u.id, zwei.id, "Irrtum", A, { heute: "2099-01-01" });
    await aufenthaltRepository.aufenthaltEntfernen(u.id, eins.id, "Irrtum", A, { heute: "2099-01-01" }); await _ukGlockenRuhe();
    expect(await glocken("unterkunft_bett_doppelt")).toEqual([]);
    expect(await glocken("unterkunft_belegung_ohne_konto")).toEqual([]);
  });
  it("changer de lit éteint « Bett doppelt belegt »", async () => {
    const u = await haus();
    await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await _ukGlockenRuhe();
    const zwei = await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await _ukGlockenRuhe();
    expect((await glocken("unterkunft_bett_doppelt")).length).toBe(1);
    await U.belegungAendern(u.id, zwei.id, { bett: "B2" }, A); await _ukGlockenRuhe();
    expect(await glocken("unterkunft_bett_doppelt")).toEqual([]);
  });
  it("raccourcir le PREMIER séjour éteint la cloche posée sur le second", async () => {
    const u = await haus();
    const eins = await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await _ukGlockenRuhe();
    await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await _ukGlockenRuhe();
    await U.belegungAendern(u.id, eins.id, { bis: "2099-05-02" }, A); await _ukGlockenRuhe();
    expect(await glocken("unterkunft_bett_doppelt")).toEqual([]);
  });
  it("et tant que les deux se chevauchent, elle sonne toujours", async () => {
    const u = await haus();
    const eins = await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await _ukGlockenRuhe();
    await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await _ukGlockenRuhe();
    await U.belegungAendern(u.id, eins.id, { bis: "2099-05-05" }, A); await _ukGlockenRuhe();
    expect((await glocken("unterkunft_bett_doppelt")).length).toBeGreaterThanOrEqual(1);
  });
});

describe("⑤ une décision vivante par homme, chantier et début — dans les deux ordres", () => {
  const basis = { baustelle: "Speyer Hbf", mitarbeiterName: "Max Muster", wahl: "fahrt", von: "2099-05-01",
    bis: "2099-05-05", entschiedenVon: "Anna Beispiel" };
  it("d'abord sans mitarbeiterId, puis avec : refus", async () => {
    await K.entscheidungFesthalten({ ...basis }, A); await _ukGlockenRuhe();
    await expect(K.entscheidungFesthalten({ ...basis, mitarbeiterId: "max" }, A)).rejects.toThrow(/bereits/);
  });
  it("d'abord avec, puis sans : refus (comme avant)", async () => {
    await K.entscheidungFesthalten({ ...basis, mitarbeiterId: "max" }, A); await _ukGlockenRuhe();
    await expect(K.entscheidungFesthalten({ ...basis }, A)).rejects.toThrow(/bereits/);
  });
  it("deux ids différents sous le même nom restent deux hommes", async () => {
    await K.entscheidungFesthalten({ ...basis, mitarbeiterId: "max" }, A); await _ukGlockenRuhe();
    await K.entscheidungFesthalten({ ...basis, mitarbeiterId: "max-2" }, A); await _ukGlockenRuhe();
    expect((await K.liste()).length).toBe(2);
  });
});

describe("⑥ le bail de la fiche lit le loyer comme la maison l'écrit", () => {
  it("« 1.150,50 » fait un bail de 1150,50 € — plus 0, donc plus « aucun bail »", async () => {
    const { vertragAusFiche } = await import("../anlegenMitVertrag.js");
    const f = (kostenMonat) => vertragAusFiche({ name: "Haus", kostenMonat, vertragsBeginn: "2099-11-01" });
    expect(f("1.150,50").betrag).toBe(1150.5);
    expect(f("900,50").betrag).toBe(900.5);
    expect(f("900.50").betrag).toBe(900.5);
    expect(f(600).betrag).toBe(600);
    expect(f("")).toBe(null);
    expect(f("abc")).toBe(null);
    expect(f(0)).toBe(null);
  });
});
