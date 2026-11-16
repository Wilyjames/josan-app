// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU HANDSCHALTER (données inventées)
//  ① détection : coché / non coché / contradictoire ; ② km montants et
//  descendants ; ③ deux voies ; ④ point hors plan, autre Betriebsstelle ;
//  ⑤ saisies (Zentrale, sens, liaison) ; ⑥ chaque code a sa phrase.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";
import { HS_FELD, gleisKurz, handschalterErkennung, handschalterPlan } from "../handschalter.js";
import { HANDSCHALTER_TEXT } from "../hinweisTextHandschalter.js";

const fall = (mehr = {}, optionen = {}) => { const modell = siplaModell(schulfall(mehr)); return { modell, plan: planen(modell, optionen) }; };
const codes = (r) => r.hinweise.map((h) => h.code);
const seite = (km, as, beginnKm, gleis) => ({ km, annaeherungsstreckeM: as, beginnKm, gleis });

describe("① la détection", () => {
  it("coché : case 2.2 Nr. 5, seule", () => {
    const { modell, plan } = fall();
    const e = handschalterErkennung(modell, plan);
    expect(e.erkannt).toBe(true);
    expect(e.widerspruch).toBe(false);
    const g = e.gleise.find((x) => x.gleis === "ngl1");
    expect(g).toMatchObject({ stand: "angekreuzt", kurz: "Ngl. 1", einschaltung: "handschalter" });
    expect(g.feld).toBe(HS_FELD.ngl);
    expect(g.quelle).toContain("2.2 Nr. 5");
    expect(e.gleise.find((x) => x.gleis === "agl1").stand).toBe("nein");
  });
  it("non coché : rien n'est posé, et c'est dit", () => {
    const { modell, plan } = fall({ ngl1: { massnahme: 1 } });
    const r = handschalterPlan(modell, plan, undefined);
    expect(r.erkennung.erkannt).toBe(false);
    expect(r.zeilen).toEqual([]);
    expect(r.anzahlHandschalter).toBe(0);
    expect(codes(r)).toContain("hs_nicht_angekreuzt");
  });
  it("contradictoire : la case Handschalter avec une autre", () => {
    const { modell, plan } = fall({ ngl1: { massnahme: [4, 5] } });
    const r = handschalterPlan(modell, plan, {});
    expect(r.erkennung.widerspruch).toBe(true);
    expect(r.erkennung.gleise.find((x) => x.gleis === "ngl1").stand).toBe("widerspruch");
    expect(codes(r)).toContain("hs_ankreuzung_widerspruechlich");
    expect(codes(r)).not.toContain("hs_nicht_angekreuzt");
  });
  it("coché mais le calcul dit autre chose", () => {
    const modell = { gleise: [{ art: "ngl", nr: 1, name: "N", angekreuzt: [5], massnahme: 5 }] };
    const e = handschalterErkennung(modell, { rechnungen: [{ gleis: "ngl1", einschaltung: "technisch" }] });
    expect(e.gleise[0].stand).toBe("widerspruch");
    expect(e.hinweise[0].code).toBe("hs_plan_weicht_ab");
  });
  it("choisi au dossier, sans case", () => {
    const modell = { gleise: [{ art: "agl", nr: 1, name: "A", angekreuzt: [2], massnahme: 2 }] };
    const e = handschalterErkennung(modell, { rechnungen: [{ gleis: "agl1", einschaltung: "handschalter" }] });
    expect(e.gleise[0]).toMatchObject({ stand: "gewaehlt", feld: null });
    expect(e.erkannt).toBe(true);
  });
});

describe("② les points d'enclenchement", () => {
  it("km montants : limite ∓ AS du plan, un Handschalter par sens", () => {
    const { modell, plan } = fall();
    const r = handschalterPlan(modell, plan, {});
    expect(r.zeilen).toHaveLength(2);
    expect(r.anzahlHandschalter).toBe(2);
    const [a, b] = r.zeilen;
    expect(a).toMatchObject({ richtung: "A", seite: "links", gleis: "ngl1", vKmh: 110, annaeherungsstreckeM: 840, grenzeKm: 12.4, einschaltKm: 11.56, vonNach: "11A" });
    expect(b).toMatchObject({ richtung: "B", seite: "rechts", grenzeKm: 13, einschaltKm: 13.84, vonNach: "22B" });
    expect(a.etikett).toBe("HS Ngl. 1 Ri. A km 11,560");
    expect(a.posten).toMatchObject({ kuerzel: "ZFS", km: 11.56 });
    expect(a.sicht).toMatchObject({ gefordert: true, geprueft: false });
    expect(a.sicht.quelle).toContain("132.0118V10");
    // l'AS vient du plan, elle n'est pas recalculée
    expect(a.annaeherungsstreckeM).toBe(plan.blaetter[0].links.annaeherungsstreckeM);
    expect(codes(r)).not.toContain("hs_beginn_weicht_ab");
    expect(codes(r)).toEqual(expect.arrayContaining(["hs_sicht_vor_ort_pruefen", "hs_verbindung_waehlen", "hs_fahrtrichtung_pruefen", "hs_zentrale_km_angenommen", "hs_plan_km_unbekannt", "hs_wandernde_arbeitsstelle"]));
  });
  it("km descendants sur le plan : le sens A passe à droite, les km ne changent pas", () => {
    const { modell, plan } = fall({}, { planKmAbsteigend: true });
    const r = handschalterPlan(modell, plan, {});
    const a = r.zeilen.find((z) => z.richtung === "A");
    const b = r.zeilen.find((z) => z.richtung === "B");
    expect(a).toMatchObject({ seite: "rechts", einschaltKm: 11.56 });
    expect(b).toMatchObject({ seite: "links", einschaltKm: 13.84 });
    expect(r.blaetter[0].absteigend).toBe(true);
  });
  it("un Beginn de feuille qui contredit le calcul est dit", () => {
    const plan = { blaetter: [{ einschaltArt: "handschalter", links: seite(10, 500, 9.4, "N"), rechts: seite(10.2, 500, 10.7, "N") }] };
    expect(codes(handschalterPlan(null, plan, {}))).toContain("hs_beginn_weicht_ab");
  });
});

describe("③ deux voies", () => {
  const modell = { abschnitte1: [{ ort: "bahnhof" }], gleise: [
    { art: "agl", nr: 1, name: "Gleis A", angekreuzt: [4], massnahme: 4, vArbeitKmh: 60 },
    { art: "ngl", nr: 1, name: "Gleis N", angekreuzt: [5], massnahme: 5, vArbeitKmh: 120 }] };
  const plan = { rechnungen: [{ gleis: "agl1", einschaltung: "handschalter" }, { gleis: "ngl1", einschaltung: "handschalter" }], blaetter: [
    { einschaltArt: "handschalter", schutzgleise: ["Gleis A"], links: seite(20, 420, 19.58, "Gleis A"), rechts: seite(20.3, 420, 20.72, "Gleis A") },
    { einschaltArt: "technisch", schutzgleise: ["X"], links: seite(1, 100, 0.9, "X"), rechts: seite(2, 100, 2.1, "X") },
    { einschaltArt: "handschalter", schutzgleise: ["Gleis N"], links: seite(20, 840, 19.16, "Gleis N"), rechts: seite(20.3, 840, 21.14, "Gleis N") }] };
  it("un Handschalter par sens et par voie, la feuille « technisch » a ses points TD (sans Handschalter)", () => {
    const r = handschalterPlan(modell, plan, { verbindung: "kabel", zentraleKm: { 0: 20.1 }, richtungen: { 0: "beide", 2: "B" } });
    expect(r.zeilen.map((z) => z.id)).toEqual(["0_A", "0_B", "1_A", "1_B", "2_B"]);
    expect(r.anzahlHandschalter).toBe(3);
    expect(r.anzahlDetektion).toBe(2);
    expect(r.anzahlPosten).toBe(3);
    expect(r.zeilen[2]).toMatchObject({ einschaltung: "technisch", handschalter: 0, detektion: 1 });
    expect(r.zeilen[2].posten.kuerzel).toBe("TD");
    expect(r.zeilen[0]).toMatchObject({ gleis: "agl1", vKmh: 60, einschaltKm: 19.58 });
    expect(r.zeilen[0].verbindung).toEqual({ art: "kabel", zentraleKm: 20.1, laengeM: 520, zentraleAngenommen: false });
    expect(r.zeilen[4]).toMatchObject({ gleis: "ngl1", vKmh: 120, einschaltKm: 21.14 });
    expect(r.zeilen[4].verbindung).toMatchObject({ zentraleKm: 20.15, laengeM: 990, zentraleAngenommen: true });
    expect(codes(r)).not.toContain("hs_verbindung_waehlen");
    expect(codes(r)).toContain("hs_betriebsstelle_pruefen");
  });
  it("④ hors des km du plan, autre Betriebsstelle", () => {
    const r = handschalterPlan(modell, plan, { planKmVon: 19.5, planKmBis: 20.8, betriebsstelleKmVon: 19, betriebsstelleKmBis: 21 });
    const z = Object.fromEntries(r.zeilen.map((x) => [x.id, x]));
    expect(z["0_A"]).toMatchObject({ ausserhalbPlan: false, andereBetriebsstelle: false });
    expect(z["2_A"]).toMatchObject({ ausserhalbPlan: true, andereBetriebsstelle: false });
    expect(z["2_B"]).toMatchObject({ ausserhalbPlan: true, andereBetriebsstelle: true });
    // deux points HFE de la feuille 2 et deux points TD de la feuille 1 (km 0,8 / 2,2)
    expect(codes(r).filter((c) => c === "hs_einschaltpunkt_ausserhalb_plan")).toHaveLength(4);
    expect(codes(r)).toContain("hs_einschaltpunkt_andere_betriebsstelle");
    expect(codes(r)).not.toContain("hs_betriebsstelle_pruefen");
    expect(handschalterPlan(modell, plan, {}).zeilen[0].ausserhalbPlan).toBeNull();
  });
});

describe("⑥ les phrases", () => {
  it("chaque code émis a sa phrase allemande", () => {
    const { modell, plan } = fall();
    const alle = [handschalterPlan(modell, plan, {}), handschalterPlan(null, null, null), handschalterPlan(modell, plan, { planKmVon: 12, planKmBis: 13, betriebsstelleKmVon: 12, betriebsstelleKmBis: 13, zentraleKm: { 0: 99 } })];
    for (const r of alle) for (const h of r.hinweise) {
      const t = HANDSCHALTER_TEXT[h.code];
      expect(t, h.code).toBeTruthy();
      expect(typeof t === "function" ? t(h) : t).toMatch(/\S/);
    }
    expect(gleisKurz("agl2")).toBe("Agl. 2");
  });
});
