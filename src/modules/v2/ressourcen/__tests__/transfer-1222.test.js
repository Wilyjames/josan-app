// R49 / concept 7.8 l. 555 — le temps de transfert du matériel entre deux Baustellen : fix:v2_material_transfer_1222
// (C2-VITESSE-SERVEUR, 22.12.2026 ; défaut D7 de la recette des 60 cas). Données fictives.
import { describe, it, expect, afterEach } from "vitest";
import { materialPruefen } from "../material.js";
import { V2_TRANSFER_1222, TRANSFER_TEXT, transferMin } from "../transfer1222.js";
import { NACHLAUF_MIN } from "../kalender.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const karte = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [V2_TRANSFER_1222]: w }));
afterEach(() => schalterLeserSetzen(null));
const Hh = (h) => h * 60;
const bedarf = (id, ort, von, bis, menge = 2, geschuetzt = false) => ({ engagementId: id, baustelle: ort, segment: { von: Hh(von), bis: Hh(bis) }, geschuetzt, posten: [{ artikelId: "f", name: "Funkgerät", menge }] });
const lager = (n, jeBaustelle = {}) => [{ id: "f", name: "Funkgerät", imLager: n, jeBaustelle }];
const lauf = (bedarfe, artikel = lager(2), mehr = {}) => materialPruefen({ bedarfe, artikel, ...mehr });
const zust = (r) => Object.fromEntries(r.verdikte.map((v) => [v.engagementId, v.zustand]));
const codes = (r, id) => r.verdikte.find((v) => v.engagementId === id).gruende.map((g) => g.code);
const NACHT = bedarf("A", "Nord", 22, 30), FRUEH = bedarf("B", "Süd", 30, 38);

describe("R49 · rendu sur A, repris sur B", () => {
  it("clé absente, « aus », « AN », true : le calcul d'avant (B « bereit » à 6 h), à l'octet entre eux", () => {
    const s = [undefined, "aus", "AN", true].map((w) => { karte(w); return JSON.stringify(lauf([NACHT, FRUEH])); });
    expect(new Set(s).size).toBe(1); expect(zust(JSON.parse(s[0]))).toEqual({ A: "bereit", B: "bereit" });
    karte(undefined); expect(transferMin()).toBe(0); karte("an"); expect(transferMin()).toBe(NACHLAUF_MIN);
  });
  it("AN : B à 6 h sur une autre Baustelle → « nicht möglich », la raison est dite ; A reste bereit", () => {
    karte("an"); const r = lauf([NACHT, FRUEH]);
    expect(zust(r)).toEqual({ A: "bereit", B: "nicht_moeglich" });
    expect(codes(r, "B")).toEqual(["MAT_FEHLT", "MAT_TRANSFER"]); expect(r.verdikte[1].gruende[1].text).toBe(`Funkgerät: ${TRANSFER_TEXT}`);
    expect(r.zuteilungen.map((z) => z.engagementId)).toEqual(["A"]);
    expect(zust(lauf([FRUEH, NACHT]))).toEqual({ A: "bereit", B: "nicht_moeglich" });   // l'ordre des lignes ne change rien : qui a les pièces les garde
  });
  it("AN : la borne exacte — 59 minutes après : non ; 60 minutes après : oui", () => {
    karte("an"); const ab = (m) => zust(lauf([NACHT, { ...FRUEH, segment: { von: Hh(30) + m, bis: Hh(38) + m } }])).B;
    expect([ab(0), ab(59), ab(60), ab(960)]).toEqual(["nicht_moeglich", "nicht_moeglich", "bereit", "bereit"]);
  });
  it("AN : la MÊME Baustelle reprend tout de suite (écriture du nom sans importance)", () => {
    karte("an"); expect(zust(lauf([NACHT, bedarf("A2", " nord ", 30, 38)]))).toEqual({ A: "bereit", A2: "bereit" });
    const drei = lauf([NACHT, bedarf("A2", "Nord", 30, 38, 1), bedarf("B", "Süd", 30, 38, 1)]);   // Nord ne reprend qu'une radio, l'autre est en route
    expect(zust(drei)).toEqual({ A: "bereit", A2: "bereit", B: "nicht_moeglich" });
  });
  it("AN : assez de pièces au Lager → rien à attendre ; pièces déjà sur place → aucune course", () => {
    karte("an"); expect(zust(lauf([NACHT, FRUEH], lager(4)))).toEqual({ A: "bereit", B: "bereit" });
    expect(zust(lauf([NACHT, FRUEH], lager(2, { Süd: 2 })))).toEqual({ A: "bereit", B: "bereit" });
    const teil = lauf([NACHT, FRUEH], lager(3)); expect(teil.verdikte[1].positionen[0].fehlt).toBe(1);
  });
  it("AN : un engagement protégé qui commence passe d'abord ; la ligne qui devrait rendre plus tôt est refusée", () => {
    karte("an"); const r = lauf([NACHT, { ...FRUEH, geschuetzt: true }]);
    expect(zust(r)).toEqual({ A: "nicht_moeglich", B: "bereit" }); expect(codes(r, "A")).toContain("MAT_TRANSFER");
  });
  it("AN : un manque qui existe même sans transfert ne parle pas de transfert", () => {
    karte("an"); const r = lauf([NACHT, bedarf("C", "Süd", 28, 36)]);
    expect(zust(r)).toEqual({ A: "bereit", C: "nicht_moeglich" }); expect(codes(r, "C")).toEqual(["MAT_FEHLT"]);
  });
  it("AN : les réservations de l'app, datées au jour, gardent leur fin (aucune heure de retour connue)", () => {
    karte("an"); const reservierungen = [{ artikelId: "f", menge: 2, baustelle: "Nord", engagementId: "x", segment: { von: 0, bis: Hh(24) } }];
    expect(zust(lauf([bedarf("B", "Süd", 24, 32)], lager(2), { reservierungen }))).toEqual({ B: "bereit" });
  });
  it("AN n'accorde jamais plus qu'AUS (800 plans tirés, graine fixe)", () => {
    let s = 7; const z = (n) => { s = (s * 48271) % 2147483647; return s % n; }; let strenger = 0;
    for (let i = 0; i < 800; i += 1) {
      const b = Array.from({ length: 2 + z(4) }, (_, k) => { const v = z(40); return bedarf("e" + k, ["Nord", "Süd", "West"][z(3)], v, v + 4 + z(8), 1 + z(3), z(5) === 0); });
      const art = lager(z(6), { Nord: z(3), Süd: z(2) });
      karte("aus"); const aus = lauf(b, art); karte("an"); const an = lauf(b, art);
      const fehlt = (r) => r.verdikte.reduce((n, v) => n + v.positionen.reduce((m, p) => m + (p.fehlt || 0), 0), 0);
      expect(fehlt(an), JSON.stringify(b)).toBeGreaterThanOrEqual(fehlt(aus)); if (fehlt(an) > fehlt(aus)) strenger += 1;
    }
    expect(strenger).toBeGreaterThan(50);
  });
});
