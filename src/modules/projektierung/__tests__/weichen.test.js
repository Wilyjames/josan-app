// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DES ITINÉRAIRES PAR AIGUILLES (données inventées)
//  ① un point par itinéraire et par côté, AS propre (regeln.js) ;
//  ② aiguille dans l'AS : le reste sur la voie d'origine ; hors AS : commun ;
//  ③ sans itinéraire : Hinweis, deux points ; ④ A08 et profil ;
//  ⑤ handschalterPlan et stueckliste comptent les points ; ⑥ phrases.
// ============================================================
import { describe, it, expect } from "vitest";
import { annaeherungsstrecke, sicherheitsfrist } from "../regeln.js";
import { fahrwegeLesen, fahrwegPunkte, weichenPlan, einschaltstellenVon } from "../weichen.js";
import { handschalterPlan } from "../handschalter.js";
import { stueckliste } from "../systeme.js";
import { HANDSCHALTER_TEXT } from "../hinweisTextHandschalter.js";

const blatt = (mehr = {}) => ({
  einschaltArt: "handschalter", blattArt: "warnsystem", schutzgleise: ["Gleis 1"], raeumzeitS: 5, zuschlagS: 20, fristS: 25, ausdehnungM: 300,
  links: { km: 20, annaeherungsstreckeM: 420, beginnKm: 19.58, gleis: "Gleis 1" },
  rechts: { km: 20.3, annaeherungsstreckeM: 420, beginnKm: 20.72, gleis: "Gleis 1" },
  vonNach: ["Vsig P1", "Asig N1"], warngeber: { gesamt: 14, jeRichtung: 7, abstandM: 30 }, ...mehr,
});
const plan = (b = blatt()) => ({ blaetter: [b], rechnungen: [] });
const codes = (r) => r.hinweise.map((h) => h.code);
const as = (v) => annaeherungsstrecke(v, sicherheitsfrist(5, 20)).meter;

describe("① un point par itinéraire", () => {
  it("deux itinéraires à gauche : deux points de plus, chacun avec l'AS de sa vitesse", () => {
    const e = { fahrwege: [
      { id: "a", seite: "links", name: "Gleis 3 über W 12", vonNach: "Asig N3", vKmh: 40 },
      { id: "b", seite: "links", name: "Gleis 5 über W 14", vonNach: "Asig N5", vKmh: 80 }] };
    const r = weichenPlan(null, plan(), e);
    expect(r.blaetter[0].jeSeite).toEqual({ links: 3, rechts: 1 });
    expect(r.anzahl).toBe(4);
    const [a, b] = r.blaetter[0].punkte;
    expect(a.annaeherungsstreckeM).toBe(as(40));
    expect(b.annaeherungsstreckeM).toBe(as(80));
    expect(a.beginnKm).toBeCloseTo(20 - as(40) / 1000, 6);
    expect(codes(r)).toContain("weichen_weiche_km_fehlt");
  });
  it("à droite (km croissants vers l'extérieur) le Beginn est limite + AS", () => {
    const r = fahrwegPunkte(blatt(), 0, fahrwegeLesen({ fahrwege: [{ seite: "rechts", name: "Gleis 2", vKmh: 60 }] }));
    expect(r.punkte[0].beginnKm).toBeCloseTo(20.3 + as(60) / 1000, 6);
  });
});

describe("② l'aiguille", () => {
  it("aiguille à 100 m, AS plus longue : le reste se reporte sur la voie d'origine", () => {
    const r = fahrwegPunkte(blatt(), 0, fahrwegeLesen({ fahrwege: [{ seite: "links", name: "Gleis 3", vKmh: 60, weicheKm: 19.9 }] }));
    const p = r.punkte[0];
    expect(p).toMatchObject({ lage: "zulaufgleis", bisWeicheM: 100, restM: as(60) - 100, gemeinsam: false });
    expect(p.beginnKm).toBeCloseTo(19.9 - (as(60) - 100) / 1000, 6);
    expect(codes(r)).toContain("weichen_km_zulaufgleis_pruefen");
  });
  it("aiguille au-delà du Beginn de la voie elle-même, itinéraire plus lent : point commun", () => {
    const r = fahrwegPunkte(blatt(), 0, fahrwegeLesen({ fahrwege: [{ seite: "links", name: "Gleis 3", vKmh: 40, weicheKm: 19.0 }] }));
    expect(r.punkte[0]).toMatchObject({ gemeinsam: true, lage: "arbeitsgleis", beginnKm: 19.58 });
    expect(r.jeSeite.links).toBe(1);
  });
  it("aiguille du mauvais côté : le km est écarté et c'est dit", () => {
    const r = fahrwegPunkte(blatt(), 0, fahrwegeLesen({ fahrwege: [{ seite: "links", name: "Gleis 3", vKmh: 40, weicheKm: 20.5 }] }));
    expect(codes(r)).toContain("weichen_weiche_km_falsche_seite");
    expect(r.punkte[0].lage).toBe("unbekannt");
  });
  it("vitesse manquante : point compté, km vide, Hinweis", () => {
    const r = fahrwegPunkte(blatt(), 0, fahrwegeLesen({ fahrwege: [{ seite: "links", name: "Gleis 3" }] }));
    expect(r.punkte[0].beginnKm).toBeNull();
    expect(r.jeSeite.links).toBe(2);
    expect(codes(r)).toContain("weichen_geschwindigkeit_fehlt");
  });
});

describe("③ sans itinéraire", () => {
  it("un point par côté et le Hinweis qui demande de vérifier les aiguilles", () => {
    const r = weichenPlan(null, plan(), {});
    expect(r.anzahl).toBe(2);
    expect(codes(r)).toEqual(["weichen_nicht_erfasst"]);
  });
});

describe("④ A08 et profil", () => {
  it("plus de 2 points : planification simplifiée exclue ; au-delà de la limite du profil : dit", () => {
    const e = { fahrwege: [{ seite: "links", name: "G3", vKmh: 60 }] };
    const r = weichenPlan(null, plan(), e, { einschaltstellenMax: 2 });
    expect(codes(r)).toContain("weichen_vereinfachte_planung_ueberschritten");
    expect(codes(r)).toContain("weichen_ueber_systemgrenze");
  });
  it("chaîne : 820 m → 800/830 ; 900 m → au-delà de 830 ; 500 m sans Ausschaltstelle → 400 m", () => {
    const c = (m) => codes(handschalterPlan(null, plan(blatt({ ausdehnungM: m })), {}));
    expect(c(820)).toContain("hs_kette_800_830");
    expect(c(900)).toContain("hs_kette_ueber_830");
    expect(c(500)).toContain("hs_kette_ueber_400_manuell");
    expect(codes(handschalterPlan(null, plan(blatt({ ausdehnungM: 500 })), {}, { ausschaltstellen: 1 }))).not.toContain("hs_kette_ueber_400_manuell");
  });
});

describe("⑤ les comptes", () => {
  const e = { fahrwege: [{ id: "a", seite: "links", name: "Gleis 3", vonNach: "Asig N3", vKmh: 40 }, { id: "b", seite: "links", name: "Gleis 5", vonNach: "Asig N5", vKmh: 80 }] };
  it("handschalterPlan : 4 Handschalter, 4 postes ZFS, étiquettes par repère", () => {
    const r = handschalterPlan(null, plan(), { ...e, richtungen: { 0: "beide" } });
    expect(r.zeilen.map((z) => z.id)).toEqual(["0_A", "0_A_a", "0_A_b", "0_B"]);
    expect(r.anzahlHandschalter).toBe(4);
    expect(r.anzahlPosten).toBe(4);
    expect(r.zeilen[1].etikett).toBe(`HS Asig N3 km ${(20 - as(40) / 1000).toFixed(3).replace(".", ",")}`);
  });
  it("TD : des détecteurs, pas de Handschalter", () => {
    const r = handschalterPlan(null, plan(blatt({ einschaltArt: "technisch" })), e);
    expect(r.anzahlHandschalter).toBe(0);
    expect(r.anzahlDetektion).toBe(4);
    expect(r.anzahlPosten).toBe(0);
  });
  it("stueckliste : les points des itinéraires s'ajoutent", () => {
    const extra = einschaltstellenVon(blatt(), 0, e).punkte;
    const s = stueckliste(blatt(), "zoellner_autoprowa_kabel", { abstandM: 30, zusatzEinschaltstellen: extra });
    expect(s.einschaltstellen).toHaveLength(4);
    expect(s.handschalter).toBe(4);
  });
});

describe("⑥ les phrases", () => {
  it("chaque code a sa phrase", () => {
    const rs = [
      weichenPlan(null, plan(), { fahrwege: [{ seite: "links", name: "x" }, { seite: "links", name: "y", vKmh: 40, weicheKm: 20.5 }, { seite: "links", name: "z", vKmh: 60, weicheKm: 19.9 }, { seite: "links", name: "w", vKmh: 40, weicheKm: 19 }, { blatt: 4, name: "q", vKmh: 40 }] }, { einschaltstellenMax: 1 }),
      handschalterPlan(null, plan(blatt({ ausdehnungM: 900 })), {}), handschalterPlan(null, plan(blatt({ ausdehnungM: 820 })), {}),
    ];
    for (const r of rs) for (const h of r.hinweise) {
      const t = HANDSCHALTER_TEXT[h.code];
      expect(t, h.code).toBeTruthy();
      expect(typeof t === "function" ? t(h) : t).toMatch(/\S/);
      expect(typeof t === "function" ? t(h) : t).not.toMatch(/undefined|NaN/);
    }
  });
});
