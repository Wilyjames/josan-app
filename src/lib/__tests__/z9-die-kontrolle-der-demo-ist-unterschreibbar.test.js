// ============================================================
//  Z9 · 07.10.2026 — LA KONTROLLE DE LA DÉMO SE SIGNE.
//
//  Proprietaire : « de même pour les Checklisten et la Baustellenkontrolle… et
//  rassure-toi que tous les écrans existent ». La démo ne portait aucune
//  Kontrolle ; la première, semée avec les documents, naissait AVANT la
//  QM-Freigabe de son modèle et sa zone SA restait en attente.
//
//  CE BANC TIENT :
//   ① la Kontrolle est semée, après la QM-Freigabe, sans obligation ouverte ;
//   ② Arvid Brachfeld (150 SA ce jour-là) peut signer sa zone SA, maintenant ;
//   ③ TÉMOIN : sans l'étape « qualitaet », la même Kontrolle attend la
//     QM-Freigabe ; sinon ① et ② ne prouveraient rien de l'ordre des étapes ;
//   ④ l'étape « kontrolle » vient après « qualitaet » dans la démo.
//  Aucune signature n'est posée : la démo ne signe à la place de personne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { demoData } from "../demoData.js";
import { packWeek, unpackWeek } from "../woche.js";
import { seedeDemoOktober, DEMO_OKTOBER_SCHRITTE } from "../demoWeltOktober.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { offenePflicht } from "../dokument/objekt.js";
import { dokumenteZurUnterschrift, ZU_ART } from "../sakra-mappe.js";
import { KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { MEM } from "../storage.js";

const welt = () => { const d = demoData(); return { ...d, weeks: d.weeks.map((w) => unpackWeek(packWeek(w))) }; };
const schritt = (name, pfad) => [name, () => import(pfad)];
const KONTROLLE = schritt("kontrolle", "../demo/kontrolle.demodata.js");
const QUALITAET = schritt("qualitaet", "../demo/qualitaet.demodata.js");
const fuerFabian = (d, liste) => {
  const fabian = d.stammdaten.mitarbeiter.find((m) => m.name === "Arvid Brachfeld");
  return dokumenteZurUnterschrift(d, liste, { name: fabian.name, maId: fabian.id }).liste
    .find((e) => e.vorlage === KONTROLLE_VORLAGE_ID);
};

describe("Z9 · la Kontrolle de la démo", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① ② semée après la QM-Freigabe, Fabian signe sa zone SA", async () => {
    const d = welt();
    const r = await seedeDemoOktober(d, { schritte: [QUALITAET, KONTROLLE] });
    expect(r.fehler).toEqual([]);
    expect(r.stand.kontrolle).toMatch(/QM-Freigabe gelesen/);
    const liste = await dokumentAblage.liste();
    const k = liste.find((x) => x.vorlage === KONTROLLE_VORLAGE_ID);
    expect(k, "la Kontrolle est semée").toBeTruthy();
    expect(offenePflicht(k)).toEqual([]);
    expect(k.unterschriften, "aucune signature fabriquée").toEqual([]);
    const e = fuerFabian(d, liste);
    expect(e.art).toBe(ZU_ART.UNTERSCHREIBEN);
    expect(e.fuerMich).toEqual(["sa"]);
  });

  it("③ TÉMOIN — sans l'étape « qualitaet », la zone attend la QM-Freigabe", async () => {
    const d = welt();
    await seedeDemoOktober(d, { schritte: [KONTROLLE] });
    const liste = await dokumentAblage.liste();
    const e = fuerFabian(d, liste);
    expect(e.art).toBe(ZU_ART.WARTET);
    expect(e.fehlt.join(" ")).toMatch(/QM-Freigabe/);
  });

  it("④ l'étape « kontrolle » vient après « qualitaet »", () => {
    expect(DEMO_OKTOBER_SCHRITTE.indexOf("kontrolle"))
      .toBeGreaterThan(DEMO_OKTOBER_SCHRITTE.indexOf("qualitaet"));
  });
});
