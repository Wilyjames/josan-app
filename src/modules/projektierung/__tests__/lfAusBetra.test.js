// ============================================================
//  LA LF-SIGNALISIERUNG PREND LES LANGSAMFAHRSTELLEN DE LA BETRA.
//
//  La Betra lue (betraLesenDb.js) porte ses Langsamfahrstellen avec les km de
//  ses Lf 1, Lf 2, Lf 3 et de ses Lf 1 répétés (« Lf 1w »). Ce banc tient :
//    · le sens de marche déduit de la place des signaux ;
//    · la saisie pré-remplie (`lfAusBetra`) : une ligne par La et par sens,
//      la distance Lf 1 – Lf 2 de la Betra, le Lf 1w en signal supplémentaire ;
//    · la comparaison (`lfBetraVergleich`) : aucun écart quand le calcul tombe
//      sur les km de la Betra, un écart chiffré sinon ;
//    · le Lf 1 répété posé AU km du Lf 2 (« unmittelbar vor dem Lf 2 »).
//
//  Données inventées (Strecke 0000, Bf Musterstadt).
// ============================================================
import { describe, it, expect } from "vitest";
import { lfAusBetra, lfBerechnen, lfBetraVergleich, lfEingabePlanen, lfGewicht, lfRichtungAusBetra } from "../lfAusPlan.js";
import { lfPlanen } from "../lfSignalisierung.js";
import { HINWEIS_TEXT, hinweisText } from "../hinweisText.js";

const LA_AUF = { gleis: null, planGleis: null, kmVon: 12.1, kmBis: 12.6, vKmh: 50, signale: [
  { signal: "Lf 1", kennziffer: 5, km: 10.9 }, { signal: "Lf 1w", kennziffer: 5, km: 12.1 }, { signal: "Lf 2", kennziffer: null, km: 12.1 }, { signal: "Lf 3", kennziffer: null, km: 12.6 }] };
const LA_AB = { gleis: null, planGleis: null, kmVon: 12.6, kmBis: 12.15, vKmh: 50, signale: [
  { signal: "Lf 1", kennziffer: 5, km: 13.6 }, { signal: "Lf 2", kennziffer: null, km: 12.6 }, { signal: "Lf 3", kennziffer: null, km: 12.15 }] };
const BETRA = { nummer: "F 000001-00", gueltigVon: "2000-01-03", gueltigBis: "2000-01-14", langsamfahrstellen: [LA_AUF, LA_AB] };
const MODELL = { kopf: { betra: "F 000001-00" }, abschnitte1: [{ ort: "freie_strecke", strecke: "0000", betriebsstelle: "Musterstadt" }], gleise: [] };
const codes = (liste) => liste.map((h) => h.code);

describe("le sens de marche d'une La de la Betra", () => {
  it("le Lf 1 avant le petit km : le train monte ; après le grand km : il descend", () => {
    expect(lfRichtungAusBetra(LA_AUF)).toBe("steigend");
    expect(lfRichtungAusBetra(LA_AB)).toBe("fallend");
  });
  it("sans Lf 1, le Lf 2 et le Lf 3 le disent ; sans signal, rien n'est deviné", () => {
    expect(lfRichtungAusBetra({ kmVon: 5, kmBis: 5.4, signale: [{ signal: "Lf 2", km: 5.4 }, { signal: "Lf 3", km: 5 }] })).toBe("fallend");
    expect(lfRichtungAusBetra({ kmVon: 5, kmBis: 5.4, signale: [{ signal: "Lf 2", km: 5 }] })).toBe("steigend");
    expect(lfRichtungAusBetra({ kmVon: 5, kmBis: 5.4 })).toBeNull();
    expect(lfRichtungAusBetra({ kmVon: null, kmBis: 5.4, signale: [{ signal: "Lf 1", km: 4 }] })).toBeNull();
    expect(lfRichtungAusBetra(null)).toBeNull();
  });
});

describe("lfAusBetra : la saisie pré-remplie", () => {
  const r = lfAusBetra(MODELL, null, { betra: BETRA, lfBremswegM: 1000 });
  it("une ligne par Langsamfahrstelle et par sens, avec la distance Lf 1 – Lf 2 de la Betra", () => {
    expect(r.eingabe.stellen).toHaveLength(2);
    expect(r.eingabe.stellen[0]).toMatchObject({ kmVon: "12,100", kmBis: "12,600", vKmh: "50", richtung: "steigend", lfAbstandM: "1200", zusatz: "12,100", ort: "strecke" });
    expect(r.eingabe.stellen[1]).toMatchObject({ kmVon: "12,150", kmBis: "12,600", vKmh: "50", richtung: "fallend", lfAbstandM: "1000", zusatz: "" });
    expect(r.eingabe.kopf).toMatchObject({ betraNr: "F 000001-00", gueltigVom: "2000-01-03", gueltigBis: "2000-01-14", strecke: "0000" });
    expect(Number(r.eingabe.bremsweg)).toBe(1000);
  });
  it("ce qui reste à vérifier est dit : la reprise, et la voie que la Betra ne nomme pas", () => {
    expect(codes(r.hinweise)).toEqual(["lf_aus_betra_pruefen", "lf_aus_betra_gleis_offen"]);
    expect(r.eingabe.planHinweise).toEqual(["lf_aus_betra_pruefen", "lf_aus_betra_gleis_offen"]);
  });
  it("la voie est posée quand elle est nommée, ou quand UNE seule voie du plan couvre la zone à cette vitesse", () => {
    const gleise = [{ art: "N", nr: 1, name: "0000-1, von A nach B", kmVon: "12,0", kmBis: "12,7", vArbeitKmh: 50, vZulKmh: 120 }, { art: "N", nr: 2, name: "0000-2", kmVon: "12,0", kmBis: "12,7", vArbeitKmh: 90 }];
    const eins = lfAusBetra({ ...MODELL, gleise }, null, { betra: BETRA });
    expect(eins.eingabe.stellen[0]).toMatchObject({ gleis: "0000-1, von A nach B", vStrecke: "120" });
    expect(codes(eins.hinweise)).toEqual(["lf_aus_betra_pruefen"]);
    const zwei = lfAusBetra({ ...MODELL, gleise: [gleise[0], { ...gleise[1], vArbeitKmh: 50 }] }, null, { betra: BETRA });
    expect(zwei.eingabe.stellen[0].gleis, "deux voies possibles : aucune n'est choisie").toBe("");
    const genannt = lfAusBetra(MODELL, null, { betra: { ...BETRA, langsamfahrstellen: [{ ...LA_AUF, planGleis: "N1" }] } });
    expect(genannt.eingabe.stellen[0].gleis).toBe("N1");
  });
  it("un sens illisible : la ligne vaut pour les deux sens, et c'est dit", () => {
    const x = lfAusBetra(MODELL, null, { betra: { langsamfahrstellen: [{ kmVon: 3, kmBis: 3.2, vKmh: 30 }] } });
    expect(x.eingabe.stellen[0].richtung).toBe("beide");
    expect(codes(x.hinweise)).toContain("lf_aus_betra_richtung_offen");
  });
  it("sans Langsamfahrstelle complète : aucune saisie, une phrase", () => {
    for (const betra of [null, {}, { langsamfahrstellen: [] }, { langsamfahrstellen: [{ kmVon: 3, kmBis: null, vKmh: 30 }] }]) {
      const x = lfAusBetra(MODELL, null, { betra });
      expect(x.eingabe).toBeNull();
      expect(codes(x.hinweise)).toEqual(["lf_aus_betra_keine_la"]);
    }
  });
  it("le numéro de la saisie suit ceux du dossier", () => {
    expect(lfAusBetra(MODELL, null, { betra: BETRA, lf: [{ id: 4 }, { id: 2 }] }).eingabe.id).toBe(5);
  });
});

describe("le calcul retrouve les signaux de la Betra", () => {
  const { eingabe } = lfAusBetra(MODELL, null, { betra: BETRA, lfBremswegM: 1000 });
  it("chaque signal écrit par la Betra sort du calcul au même km", () => {
    const plan = lfEingabePlanen(eingabe).plan;
    const auf = plan.signale.filter((s) => s.richtung === "steigend").map((s) => `${s.signal}@${s.km}`);
    const ab = plan.signale.filter((s) => s.richtung === "fallend").map((s) => `${s.signal}@${s.km}`);
    expect(auf).toEqual(["lf1@10.9", "lf1@12.1", "lf2@12.1", "lf3@12.6"]);
    expect(ab).toEqual(["lf1@13.6", "lf2@12.6", "lf3@12.15"]);
    expect(lfBetraVergleich([plan], BETRA)).toEqual([]);
    expect(lfBerechnen(MODELL, null, [eingabe], BETRA).hinweise.filter((h) => /^lf_betra_/.test(h.code))).toEqual([]);
  });
  it("un Lf 1 répété au km du Lf 2 est une répétition, pas un signal hors zone", () => {
    const p = lfPlanen([{ gleis: "N1", kmVon: "12,100", kmBis: "12,600", vKmh: 50, richtungen: ["steigend"], lf1AbstandM: 1200, zusatz: [{ km: "12,100" }] }], { lfBremswegM: 1000 });
    expect(p.signale.filter((s) => s.signal === "lf1").map((s) => [s.km, s.zweck])).toEqual([[10.9, "regel"], [12.1, "wiederholung"]]);
    expect(codes(p.hinweise)).not.toContain("lf_zusatzsignal_ausserhalb");
    expect(codes(p.hinweise)).toContain("lf_zweites_lf1_bekanntgeben");
  });
});

describe("lfBetraVergleich : les écarts", () => {
  const plan = lfEingabePlanen(lfAusBetra(MODELL, null, { betra: BETRA, lfBremswegM: 1000 }).eingabe).plan;
  const mit = (signale) => ({ ...BETRA, langsamfahrstellen: [{ ...LA_AUF, signale }, LA_AB] });
  it("un signal de la Betra à 20 m du calcul : l'écart est chiffré", () => {
    const r = lfBetraVergleich([plan], mit([{ signal: "Lf 1", kennziffer: 5, km: 10.92 }, LA_AUF.signale[2], LA_AUF.signale[3]]));
    expect(r).toEqual([{ code: "lf_betra_signal_weicht_ab", la: 1, kmVon: 12.1, kmBis: 12.6, vKmh: 50, signal: "Lf 1", km: 10.92, berechnetKm: 10.9, differenzM: 20 }]);
  });
  it("une autre Kennziffer au même km", () => {
    const r = lfBetraVergleich([plan], mit([{ signal: "Lf 1", kennziffer: 4, km: 10.9 }]));
    expect(r).toEqual([{ code: "lf_betra_kennziffer_weicht_ab", la: 1, kmVon: 12.1, kmBis: 12.6, vKmh: 50, signal: "Lf 1", km: 10.9, kennziffer: 4, berechnet: 5 }]);
  });
  it("un signal que le calcul ne porte pas (Lf 1w sans répétition saisie)", () => {
    const ohne = lfEingabePlanen({ ...lfAusBetra(MODELL, null, { betra: BETRA, lfBremswegM: 1000 }).eingabe, stellen: lfAusBetra(MODELL, null, { betra: BETRA }).eingabe.stellen.map((s) => ({ ...s, zusatz: "" })) }).plan;
    expect(codes(lfBetraVergleich([ohne], BETRA))).toEqual(["lf_betra_signal_fehlt"]);
  });
  it("une La de la Betra sans zone calculée dans le dossier", () => {
    expect(codes(lfBetraVergleich([], BETRA))).toEqual(["lf_betra_ohne_signalisierung", "lf_betra_ohne_signalisierung"]);
    expect(codes(lfBerechnen(MODELL, null, [], BETRA).hinweise)).toEqual(["lf_betra_ohne_signalisierung", "lf_betra_ohne_signalisierung"]);
    expect(lfBerechnen(MODELL, null, [], null).hinweise).toEqual([]);
  });
});

describe("les phrases", () => {
  const NEU = ["lf_aus_betra_pruefen", "lf_aus_betra_richtung_offen", "lf_aus_betra_gleis_offen", "lf_aus_betra_keine_la",
    "lf_betra_ohne_signalisierung", "lf_betra_signal_weicht_ab", "lf_betra_signal_fehlt", "lf_betra_kennziffer_weicht_ab"];
  it("chaque code neuf a sa phrase et son poids", () => {
    for (const code of NEU) {
      expect(HINWEIS_TEXT[code], code).toBeTruthy();
      expect(lfGewicht(code), code).toBe("zu_quittieren");
    }
  });
  it("les phrases chiffrées se lisent, sans « undefined »", () => {
    const t = hinweisText({ code: "lf_betra_signal_weicht_ab", signal: "Lf 1", km: 10.92, berechnetKm: 10.9, differenzM: 20 });
    expect(t).toBe("Die Betra stellt das Signal Lf 1 bei km 10,920 auf, berechnet ist km 10,900 (Unterschied 20 m).");
    expect(hinweisText({ code: "lf_betra_ohne_signalisierung", kmVon: 12.1, kmBis: 12.6, vKmh: 50 })).toBe("Die Betra nennt eine Langsamfahrstelle von km 12,100 bis km 12,600 mit 50 km/h, im Dossier ist dazu keine Lf-Signalisierung berechnet.");
    for (const code of NEU) expect(hinweisText({ code })).not.toMatch(/undefined|NaN/);
  });
});
