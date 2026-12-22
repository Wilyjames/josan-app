// fix:soll_bedingung_1222 — le Ziel d'une Bedingung depuis la ville : même setter que le Leitstand ; AUS : fermé comme hier. Aucun réseau.
import { describe, it, expect, vi, beforeEach } from "vitest";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => (k === "fix:soll_bedingung_1222" ? S.an : o.schalterAn(k)) }; });
import * as soll from "../soll.js";
import { zuordnen } from "../index.js";
import { eingabeAus, einstellenBauen } from "../../host/gestenBruecke.js";
import { eingabeAus as eingabe2, zuruecknehmenEingabe } from "../../host/einstellen/steuerung.js";
import { lesenRegelkreis } from "../../lesen/regelkreis.js";

const O = { profil: "chefin", rechte: { sollRegeln: true } }, K = "soll.bedingung.unterkunft";
beforeEach(() => { S.an = true; });
describe("Ziel d'une Bedingung", () => {
  it("AN : la ville l'enregistre, dans son unité, sans le diviser par cent", async () => {
    const rufe = [], porten = { sollSetzen: async (a) => { rufe.push(a); return { ok: 1 }; } }, e = eingabeAus(K, 8).eingabe;
    await soll.ja(e, { ...O, porten }); await soll.ja({ ziel: "bedingung:kraftstoff", geste: "ersetzen", wert: 0 }, { ...O, porten }); await soll.ja({ ziel: "bedingung:fahrt", geste: "zuruecksetzen" }, { ...O, porten });
    expect(rufe).toMatchObject([{ ziel: "bedingung:unterkunft", geste: "ersetzen", wert: 8, einheit: "stunden" }, { ziel: "bedingung:kraftstoff", wert: 0, einheit: "faelle" }, { geste: "zuruecksetzen", wert: null, einheit: null }]);
    expect(eingabe2(K, "8").eingabe).toMatchObject({ ziel: "bedingung:unterkunft", wert: 8 });
    const E = einstellenBauen({ ...O, quellen: { soll: { soll: [{ ziel: "bedingung:unterkunft", wert: 4 }] } } });
    expect([E.art(K), E.darf(K)]).toEqual(["geste", true]); expect(E.probe(K, 8)).toEqual({ ok: true, satz: "Probe · nichts wird gespeichert: erlaubt sind 8 Std. statt 4 Std." });
    expect(einstellenBauen({ profil: "lnb", rechte: O.rechte }).darf(K)).toBe(false);
  });
  it("valeurs fausses, Bedingung inconnue : rien ne part ; « Zurück » remet la valeur d'avant", () => {
    for (const wert of [null, "", -1, 1000, "x"]) expect(soll.pruefen({ ziel: "bedingung:fahrt", geste: "ersetzen", wert }), String(wert)).toMatch(/0 bis 999/);
    expect(eingabeAus("soll.bedingung.zurueck", 1)).toBeNull(); expect(zuordnen("soll.bedingung.fremd")).toBeNull();
    expect(zuruecknehmenEingabe("soll", { ziel: "bedingung:fahrt", geste: "ersetzen", wert: 8 }, 4)).toEqual({ ziel: "bedingung:fahrt", geste: "ersetzen", wert: 4 });
    expect(zuruecknehmenEingabe("soll", { ziel: "bedingung:fahrt", geste: "ersetzen", wert: 8 }, 0)).toEqual({ ziel: "bedingung:fahrt", geste: "zuruecksetzen" });
  });
  it("AUS : fermé partout, comme hier", () => {
    S.an = false; expect(eingabeAus(K, 8)).toBeNull(); expect(eingabe2(K, 8)).toBeNull(); expect(soll.pruefen({ ziel: "bedingung:unterkunft", geste: "ersetzen", wert: 8 })).toBe("Dieses Ziel kennt die App nicht.");
  });
  it("Regelkreis : ouvert seulement clé AN", () => {
    const e = (karte) => lesenRegelkreis({ schalter: { "zwilling:q1_konzept_1213": "an" }, karte, soll: { soll: [], darf_regeln: true }, bedingungen: [{ key: "unterkunft", label: "Unterkunft" }] }, { profil: "chefin", heute: "2026-12-22" }).eintraege.find((x) => x.id === "rk.soll.bedingung.unterkunft");
    expect(e({ "fix:soll_bedingung_1222": "an" })).toMatchObject({ darfEinstellen: true, gesperrt: false }); expect(e({})).toMatchObject({ darfEinstellen: false, gesperrt: true });
  });
});
