// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw) — BANC DE RENDU de fuhrpark:fahrzeug_notiz_eng = "an" (migration 432910, A3-01).
//  v3 : le monde porte les modes de prod (kraftstoff=kv, kvs:fuhrpark=tables ; instantané prod-read-from-1112.json) et
//  3 véhicules INVENTÉS. En prod l'écran lit les véhicules par le KV : la clé ferme la lecture REST DIRECTE de notiz/daten.
//  Jugé, 390 px : écrans MA (Tank, Neue Anfrage), fuhrpark et kraftstoff (Lage) ouverts, propres, rien de neuf sous EIN ;
//  même nombre de boutons véhicule AUS / EIN ; SONDE directe (session du profil, MA et fuhrpark) : la liste se lit sous AUS
//  et sous EIN (3 véhicules), la note se lit sous AUS (témoin) et plus sous EIN. 0 sortie. Lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { laufen, finde, gemeinsam, schluessel } from "./rendu-serveur-hilfe.js";

let aus, ein;
beforeAll(() => { ({ aus, ein } = laufen("notiz")); }, 3600000);
const s = (r, nr) => finde(r, nr).sonde || {};

describe("notiz_eng : le monde porte la clé seule", () => {
  it("EIN : an ; AUS : absente ; modes de prod des deux côtés", () => {
    schluessel(aus, ein, "fuhrpark:fahrzeug_notiz_eng", "an");
    for (const r of [aus, ein]) { expect(r.readFrom.kraftstoff).toBe("kv"); expect(r.readFrom["kvs:fuhrpark"]).toBe("tables"); }
  });
});

describe("notiz_eng : rendu 390 px, rien de neuf sous EIN", () => {
  for (const nr of ["notiz-ma-tank", "notiz-ma-anfrage", "notiz-fuhrpark", "notiz-kraftstoff"]) {
    it(`${nr} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie`, () => { gemeinsam(aus, ein, nr); });
  }
  it("Neue Anfrage (MA) : même nombre de boutons véhicule sous AUS et sous EIN", () => {
    expect(finde(ein, "notiz-ma-anfrage").zeichen).toBe(finde(aus, "notiz-ma-anfrage").zeichen);
  });
});

describe("notiz_eng : ce que le SERVEUR rend en lecture directe (session du profil)", () => {
  for (const nr of ["notiz-ma-anfrage", "notiz-fuhrpark"]) {
    it(`${nr} : la liste des véhicules se lit sous AUS et sous EIN (3 inventés)`, () => {
      expect(s(aus, nr).fehler, "sonde AUS").toBeUndefined();
      expect(s(aus, nr).listeStatus).toBe(200); expect(s(aus, nr).listeN).toBe(3);
      expect(s(ein, nr).listeStatus).toBe(200); expect(s(ein, nr).listeN).toBe(3);
    });
    it(`${nr} : la note se lit sous AUS (témoin), plus sous EIN`, () => {
      expect(s(aus, nr).notizGesehen, "AUS : témoin").toBe(true);
      expect(s(ein, nr).notizStatus, "EIN : lecture refusée").toBeGreaterThanOrEqual(400);
      expect(s(ein, nr).notizGesehen, "EIN : note plus servie").toBe(false);
    });
  }
  it("relevé (non jugé) : sondes", () => {
    console.log("NOTIZ-SONDE", JSON.stringify({ aus: { ma: s(aus, "notiz-ma-anfrage"), fp: s(aus, "notiz-fuhrpark") }, ein: { ma: s(ein, "notiz-ma-anfrage"), fp: s(ein, "notiz-fuhrpark") } }));
    expect(true).toBe(true);
  });
});
