// N4 · 13.12.2026 — ligne 203, suite (raccordements 3 et 7 : Erfahrung dans le brouillon de la semaine).
// Clé existante zwilling:ort_im_rang_1213. AUS : le rang et la raison d'hier, aucune lecture. AN : une leçon qui vaut pour
// le chantier d'une ligne (client lu dans le plan, fonction du poste ; juge d'Erfahrung) pèse, et la raison la cite.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const KL = await import("../../modules/zwillingRegler/r36/klassement.js");

const karte = (...an) => _readFromFuerBank(Object.fromEntries(an.map((k) => [k, "an"])));
const woche = (kunden) => ({ monday: "2026-12-14", blocks: Object.entries(kunden).map(([bs, kunde]) => ({ titles: [bs], days: [{ kunde, uhrzeit: "07:00" }], pers: [] })) });
const WOCHEN = [woche({ Nord: "Kunde A", "Süd": "Kunde B" })];
const zeilen = [
  { d: 0, datum: "2026-12-14", baustelle: "Nord", funktion: "SAKRA", vorschlag: "Person A", adresse: "" },
  { d: 0, datum: "2026-12-14", baustelle: "Süd", funktion: "SAKRA", vorschlag: "Person B", adresse: "" }];
const welt = { materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [], lvAlarm: [] };
const L = (id, text, geltung) => ({ id, bereich: "ln", text, geltung, am: "2026-11-01", quelle: { verlaufIds: ["v" + id] } });
const LEHREN = [L("l1", "Beim Kunden A unterschreibt nur die Bauleitung den Nachweis.", { kunde: "Kunde A" })];
const ohneRang = (r) => r.map((x) => ({ b: x.zeile.baustelle, rang: x.rang, grund: x.grund }));

describe("203 suite · Erfahrung dans le brouillon de la semaine", () => {
  it("AUS : leçons données ou non, le rang et la raison d'hier, à l'identique", () => {
    karte();
    const ohne = KL.vorschlaegeNachWirkung(zeilen, { welt });
    const mit = KL.vorschlaegeNachWirkung(zeilen, { welt, lehren: LEHREN, wochen: WOCHEN });
    expect(ohneRang(mit)).toEqual(ohneRang(ohne));
    expect(mit.map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
    expect(JSON.stringify(mit)).not.toContain("Erfahrung");
  });
  it("AN : la ligne dont le client a une leçon passe après, et la raison cite la leçon", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    const r = KL.vorschlaegeNachWirkung(zeilen, { welt, lehren: LEHREN, wochen: WOCHEN });
    expect(r.map((x) => x.zeile.baustelle)).toEqual(["Süd", "Nord"]);
    expect(r[1].grund).toContain("Aus der Erfahrung: Beim Kunden A unterschreibt nur die Bauleitung den Nachweis.");
    expect(r[0].grund).not.toContain("Erfahrung");
  });
  it("AN : magasin non lu (undefined) ou muet (null) — rien ne pèse, rien n'est supposé", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    for (const lehren of [undefined, null]) {
      const r = KL.vorschlaegeNachWirkung(zeilen, { welt, lehren, wochen: WOCHEN });
      expect(r.map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
      expect(JSON.stringify(r)).not.toContain("Erfahrung");
    }
  });
  it("AN : client inconnu dans le plan, leçon d'un autre client, leçon close — rien ne pèse", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    const andere = [L("l2", "Beim Kunden C früh anrufen.", { kunde: "Kunde C" }), { ...LEHREN[0], id: "l3", ereignisse: [{ art: "geschlossen", rang: 1, am: "2026-12-01", grund: "erledigt" }] }];
    expect(KL.vorschlaegeNachWirkung(zeilen, { welt, lehren: andere, wochen: WOCHEN }).map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
    expect(KL.vorschlaegeNachWirkung(zeilen, { welt, lehren: LEHREN, wochen: [] }).map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
  });
  it("AN : le lieu mesuré (3) pèse plus qu'une leçon (2) ; deux leçons au plus", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    expect(KL.ERFAHRUNG_GEWICHT).toBeLessThan(KL.ORT_GEWICHT);
    const drei = [...LEHREN, L("l4", "Beim Kunden A Zugang ab 6 Uhr.", { kunde: "Kunde A" }), L("l5", "Beim Kunden A Parkplatz vorab klären.", { kunde: "Kunde A" })];
    expect(KL.erfahrungAmOrt(drei, { baustelle: "Nord", funktion: "SAKRA", wochen: WOCHEN })).toHaveLength(KL.ERFAHRUNG_MAX);
    // Nord : 2 leçons (4) ; Süd : matériel pas prêt (3) → Süd d'abord
    const w = { ...welt, materialNichtBereit: [{ baustelle: "Süd" }] };
    expect(KL.vorschlaegeNachWirkung(zeilen, { welt: w, lehren: drei, wochen: WOCHEN }).map((x) => x.zeile.baustelle)).toEqual(["Süd", "Nord"]);
    const eine = KL.vorschlaegeNachWirkung(zeilen, { welt: w, lehren: LEHREN, wochen: WOCHEN });
    expect(eine.map((x) => x.zeile.baustelle)).toEqual(["Nord", "Süd"]);
  });
  it("le rang d'UNE Schicht (un seul lieu) ne change pas", () => {
    karte(KL.ORT_IM_RANG_SCHALTER);
    expect(KL.wirkungsRangliste(["Person A", "Person B"], { welt, baustelle: "Nord" }).map((x) => x.name)).toEqual(["Person A", "Person B"]);
  });
  it("source : un seul juge (via r36), lecture par la requête de la carte, aucune lecture sous AUS", () => {
    const k = readFileSync(new URL("../../modules/zwillingRegler/r36/klassement.js", import.meta.url), "utf8");
    // a2ce9bfa434 (clé erfahrung:lehre_wirkt_1224) : deux fichiers purs disent si une Lehre a pesé et de qui elle vient ; rien ne se lit d'ici
    expect(k).not.toMatch(/lib\/erfahrung\/(?!lehreWirkt1224|lehrenEigen1224)|lehrenRepository|supabase|sGet\(/);
    expect(k).toContain('import { lehrenNebenan, kundeAusWochen } from "./gedaechtnis.js";');
    const ln = readFileSync(new URL("../../modules/zwillingRegler/r36/LehrenNebenan.jsx", import.meta.url), "utf8");
    expect(ln).toMatch(/export function useLehrenFuerRang\(an\) \{[\s\S]*?if \(!an\) return undefined;[\s\S]*?lehrenRepository\.liste\(\)[\s\S]*?return an \? daten : undefined;/);
    const pp = readFileSync(new URL("../../modules/einsatzsteuerung/components/PlanungsPanel.jsx", import.meta.url), "utf8");
    expect(pp).toContain("useLehrenFuerRang(r36 && ortImRangAn())");
  });
});
