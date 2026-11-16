// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA LF-SIGNALISIERUNG
//
//  ① la Kennziffer : seules celles du Signalbuch existent ;
//  ② une zone : Lf 1 au Bremsweg, Lf 2 au début, Lf 3 à la fin, sans
//     longueur de train ; distance raccourcie ; Bremsweg par ligne ;
//  ③ des zones qui se suivent : allongement, Lf 3 supprimé, Lf 1 déplacé ;
//  ④ le côté de la voie, les sens, plusieurs voies ;
//  ⑤ les cas particuliers : bifurcation, signaux répétés, Lf 1/2 ;
//  ⑥ la PZB : jamais d'aimant de son propre chef, la Ril 483.0101A01 telle
//     qu'elle est écrite, et sa contradiction laissée ouverte ;
//  ⑦ les alertes et les paramètres ;
//  ⑧ le schéma à l'échelle ;
//  ⑨ la feuille : rien ne déborde, « ENTWURF », aucune signature fabriquée ;
//  ⑩ le PDF relu ;
//  ⑪ l'écran se peint.
//  Toutes les zones sont inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import {
  LF_HINWEIS_ART, LF_KENNZIFFERN, LF_PARAMETER, LF_QUELLE_BREMSWEG, PZB_483,
  lfHinweisArt, lfKennziffer, lfPlanen, lfSignalisierung, lfZeilen, pzbRegelanordnung,
} from "../lfSignalisierung.js";
import { lfGleise, lfSchema } from "../lfSchema.js";
import { GLEISE_SEITE_1, MATERIAL_SEITE_1, SEITE, ZEILEN_SEITE_1, blattLfPlan, lfMaterialZeilen } from "../blattLfPlan.js";
import { blattLfPdf } from "../blattLf.js";
import * as W from "../blattLfWortlaut.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const SCHIRM = await import("../components/LfBereich.jsx");

const BW = { lfBremswegM: 1000 };
const codes = (plan) => plan.hinweise.map((h) => h.code);
const kurz = (plan, gleis, richtung) => plan.signale.filter((s) => (gleis == null || s.gleis === gleis) && s.richtung === richtung).map((s) => `${s.signal}@${s.km}`);
const messen = (t, size) => String(t).length * size * 0.5;
const texte = (seite) => seite.elemente.filter((e) => e.t === "text").map((e) => e.text);

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
  const seiten = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    seiten.push({ breite: page.view[2], hoehe: page.view[3], texte: tc.items.map((i) => i.str).filter((s) => s.trim()) });
  }
  return seiten;
}

/** Un plan chargé : deux voies, des zones qui se suivent, tous les cas à la fois. */
const reich = () => lfPlanen([
  { gleis: "1", kmVon: "20,000", kmBis: "20,600", vKmh: 70, streckenart: "zweigleisig", ort: "strecke", gewoehnlicheRichtung: "steigend", magnete: [{ art: "1000 Hz", bezug: "lf1" }] },
  { gleis: "1", kmVon: "20,600", kmBis: "21,000", vKmh: 30, streckenart: "zweigleisig", ort: "strecke", gewoehnlicheRichtung: "steigend", pzbRegel: true,
    verzweigungen: [{ km: "19,950" }], zusatz: [{ km: "20,800", richtung: "steigend" }], bue: true },
  { gleis: "2", kmVon: "19,500", kmBis: "22,000", vKmh: { steigend: 120, fallend: 90 }, pzbRegel: true, hauptsignale: [{ km: "22,400" }] },
  { gleis: "3", kmVon: "20,100", kmBis: "20,400", vKmh: 20, art: "lf12", richtungen: ["steigend"] },
], { ...BW, pzbGm500Bezug: "lf2" });

describe("① la Kennziffer", () => {
  it("0,5 et 1 à 15 : 5 km/h et les dizaines jusqu'à 150 km/h (Ril 301.0501, 2 (7))", () => {
    expect(LF_KENNZIFFERN).toEqual([0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    expect(lfKennziffer(5)).toEqual({ kennziffer: 0.5 });
    expect(lfKennziffer(70)).toEqual({ kennziffer: 7 });
    expect(lfKennziffer(150)).toEqual({ kennziffer: 15 });
    expect(lfKennziffer(160)).toEqual({ fehler: "lf_geschwindigkeit_ueber_kennziffer" });
    expect(lfKennziffer(75)).toEqual({ fehler: "lf_geschwindigkeit_kein_zehner" });
    expect(lfKennziffer(15)).toEqual({ fehler: "lf_geschwindigkeit_kein_zehner" });
    expect(lfKennziffer(0)).toEqual({ fehler: "lf_geschwindigkeit_fehlt" });
    expect(lfKennziffer("70")).toEqual({ fehler: "lf_geschwindigkeit_fehlt" });
  });
});

describe("② une zone", () => {
  it("Lf 1 au Bremsweg avant Lf 2, Lf 2 au début, Lf 3 à la fin — sans longueur de train", () => {
    const plan = lfPlanen([{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }], BW);
    expect(kurz(plan, "N", "steigend")).toEqual(["lf1@19", "lf2@20", "lf3@20.6"]);
    expect(kurz(plan, "N", "fallend")).toEqual(["lf1@21.6", "lf2@20.6", "lf3@20"]);
    expect(plan.hinweise).toEqual([]);
    expect(plan.signale.every((s) => s.seite === "rechts")).toBe(true);
    // Le Lf 1 porte les deux feux jaunes ; lui seul porte la Kennziffer.
    expect(plan.signale.filter((s) => s.lichter).map((s) => s.signal)).toEqual(["lf1", "lf1"]);
    expect(plan.signale.filter((s) => s.kennziffer != null).map((s) => s.kennziffer)).toEqual([7, 7]);
    expect(plan.material).toMatchObject({ lf1: 2, lf1Lichter: 2, lf2: 2, lf3: 2, lf12: 0, richtungspfeile: 0, bueTafeln: 0, magnete: {}, jeKennziffer: { "lf1|7": 2 } });
    expect(plan.magnete).toEqual([]);
    expect([plan.kmMin, plan.kmMax]).toEqual([19, 21.6]);
  });

  it("sans Bremsweg de la ligne, rien ne se place ; hors bornes, il n'est pas repris", () => {
    const stelle = { kmVon: "1,0", kmBis: "2,0", vKmh: 50 };
    expect(lfPlanen([stelle]).stellen[0]).toMatchObject({ fehler: "lf_bremsweg_fehlt" });
    const plan = lfPlanen([stelle], { lfBremswegM: 5000 });
    expect(codes(plan)).toEqual(["parameter_ausserhalb_regel", "lf_bremsweg_fehlt"]);
    expect(plan.signale).toEqual([]);
    expect(lfPlanen([{ ...stelle, bremswegM: 50 }], BW).stellen[0].fehler).toBe("parameter_ausserhalb_regel");
  });

  it("le Bremsweg d'une ligne, propre à la zone ; au-delà du plafond de l'EBO, une alerte", () => {
    const plan = lfPlanen([{ gleis: "A", kmVon: "5,000", kmBis: "5,200", vKmh: 40, bremswegM: 700, richtungen: ["steigend"] },
      { gleis: "B", kmVon: "5,000", kmBis: "5,200", vKmh: 40, bremswegM: 1300, richtungen: ["steigend"] },
      { gleis: "C", kmVon: "5,000", kmBis: "5,200", vKmh: 40, bremswegM: 1000, bahnart: "nebenbahn", richtungen: ["steigend"] }], BW);
    expect(plan.signale.filter((s) => s.signal === "lf1").map((s) => s.km)).toEqual([4.3, 3.7, 4]);
    expect(plan.hinweise.filter((h) => h.code === "lf_bremsweg_ueber_ebo").map((h) => [h.gleis, h.meter])).toEqual([["B", 1300], ["C", 1000]]);
  });

  it("distance plus courte que le Bremsweg : placée comme saisie, et à acquitter (2 (11))", () => {
    const plan = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 70, lf1AbstandM: 600, richtungen: ["steigend"] }], BW);
    expect(kurz(plan, null, "steigend")).toEqual(["lf1@19.4", "lf2@20", "lf3@20.6"]);
    expect(plan.hinweise).toEqual([{ code: "lf1_abstand_verkuerzt", stelle: 0, gleis: null, meter: 600 }]);
    expect(lfHinweisArt("lf1_abstand_verkuerzt")).toBe("zu_quittieren");
    expect(codes(lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 70, lf1AbstandM: 1200 }], BW))).toEqual(["lf1_abstand_ueber_bremsweg"]);
  });

  it("la forme d'origine reste : mêmes clés, mêmes nombres, mêmes refus", () => {
    const r = lfSignalisierung({ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }, BW);
    expect(r.richtungen).toEqual([
      { richtung: "steigend", lf1Km: 19, lf2Km: 20, lf3Km: 20.6, magnete: [] },
      { richtung: "fallend", lf1Km: 21.6, lf2Km: 20.6, lf3Km: 20, magnete: [] },
    ]);
    expect(r.bedarf).toEqual({ lf1: 2, lf2: 2, lf3: 2, magnete: {} });
    expect(r.signale).toHaveLength(6);
    expect(lfSignalisierung({ kmVon: "", kmBis: "2" })).toEqual({ fehler: "km_fehlt" });
    expect(lfSignalisierung({ kmVon: "1", kmBis: "2", vKmh: 160 }, BW)).toEqual({ fehler: "lf_geschwindigkeit_ueber_kennziffer" });
    expect(lfSignalisierung({ kmVon: "1", kmBis: "2", vKmh: 50, richtungen: ["quer"] }, BW)).toEqual({ fehler: "lf_richtung_unbekannt" });
  });

  it("un recul de l'Endscheibe n'a pas de règle : il se signale", () => {
    const plan = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 50, richtungen: ["steigend"] }], { ...BW, lfEndeVersatzM: 200 });
    expect(kurz(plan, null, "steigend")).toEqual(["lf1@19", "lf2@20", "lf3@20.8"]);
    expect(codes(plan)).toEqual(["lf_endscheibe_versetzt"]);
  });
});

describe("③ des zones qui se suivent sans intervalle (2 (10), 5 (4))", () => {
  const A = { gleis: "1", kmVon: "20,000", kmBis: "20,600", vKmh: 70 };
  const B = { gleis: "1", kmVon: "20,600", kmBis: "21,000", vKmh: 30 };

  it("la seconde plus lente : son Lf 1 derrière le Lf 2 de la première, qui s'allonge jusqu'au Bremsweg ; pas de Lf 3 entre elles", () => {
    const plan = lfPlanen([A, B], BW);
    // Sens croissant : A (70) puis B (30). A mesure 600 m : elle s'allonge de 400 m.
    expect(kurz(plan, "1", "steigend")).toEqual(["lf1@18.6", "lf2@19.6", "lf1@19.6", "lf2@20.6", "lf3@21"]);
    const a = plan.stellen[0].richtungen.find((r) => r.richtung === "steigend");
    expect(a).toMatchObject({ verlaengertM: 400, beginnKm: 19.6, lf3Km: null });
    expect(plan.stellen[1].richtungen.find((r) => r.richtung === "steigend")).toMatchObject({ lf1Modus: "hinter_lf2", lf1Km: 19.6 });
    expect(plan.hinweise.filter((h) => h.richtung === "steigend").map((h) => [h.code, h.stelle, h.meter])).toEqual([
      ["lf3_entfaellt_anschluss", 0, undefined], ["lf_erste_stelle_verlaengert", 0, 400]]);
  });

  it("dans l'autre sens la seconde est plus rapide : son Lf 1 juste devant son Lf 2", () => {
    const plan = lfPlanen([A, B], BW);
    // Sens décroissant : B (30) puis A (70).
    expect(kurz(plan, "1", "fallend")).toEqual(["lf1@22", "lf2@21", "lf1@20.6", "lf2@20.6", "lf3@20"]);
    expect(plan.stellen[0].richtungen.find((r) => r.richtung === "fallend")).toMatchObject({ lf1Modus: "unmittelbar", lf1Km: 20.6, lf2Km: 20.6, verlaengertM: 0 });
    expect(plan.stellen[1].richtungen.find((r) => r.richtung === "fallend").lf3Km).toBeNull();
    expect(plan.material).toMatchObject({ lf1: 4, lf2: 4, lf3: 2 });
  });

  it("une première zone assez longue ne s'allonge pas ; trois zones s'enchaînent", () => {
    const lang = lfPlanen([{ ...A, kmVon: "19,000" }, B], BW);
    expect(kurz(lang, "1", "steigend")).toEqual(["lf1@18", "lf2@19", "lf1@19.6", "lf2@20.6", "lf3@21"]);
    expect(codes(lang)).not.toContain("lf_erste_stelle_verlaengert");
    const drei = lfPlanen([{ kmVon: "10,000", kmBis: "10,300", vKmh: 90 }, { kmVon: "10,300", kmBis: "10,500", vKmh: 60 }, { kmVon: "10,500", kmBis: "10,900", vKmh: 20 }]
      .map((s) => ({ ...s, richtungen: ["steigend"] })), BW);
    // La deuxième s'allonge de 800 m (jusqu'au km 9,5) ; la première, qui la touchait, la recouvre alors.
    expect(drei.stellen[1].richtungen[0]).toMatchObject({ verlaengertM: 800, beginnKm: 9.5 });
    expect(codes(drei)).toContain("lf_stellen_ueberlappen");
  });

  it("même vitesse, ou recouvrement : bloquant ; écart plus court que l'annonce : à vérifier", () => {
    expect(codes(lfPlanen([A, { ...B, vKmh: 70 }], BW)).filter((c) => c === "lf_anschliessend_gleiche_geschwindigkeit")).toHaveLength(2);
    expect(lfHinweisArt("lf_anschliessend_gleiche_geschwindigkeit")).toBe("sperrend");
    const ueber = lfPlanen([A, { ...B, kmVon: "20,400" }], BW);
    expect(ueber.hinweise.filter((h) => h.code === "lf_stellen_ueberlappen")).toHaveLength(2);
    expect(lfHinweisArt("lf_stellen_ueberlappen")).toBe("sperrend");
    const luecke = lfPlanen([A, { ...B, kmVon: "21,000", kmBis: "21,400" }].map((s) => ({ ...s, richtungen: ["steigend"] })), BW);
    expect(luecke.hinweise).toEqual([{ code: "lf1_vor_ende_anderer_stelle", gleis: "1", richtung: "steigend", stelle: 1, andere: 0 }]);
    expect(kurz(luecke, "1", "steigend")).toEqual(["lf1@19", "lf2@20", "lf1@20", "lf3@20.6", "lf2@21", "lf3@21.4"]);
    // À un Bremsweg ou plus l'une de l'autre, deux zones ne se gênent pas.
    expect(lfPlanen([A, { ...B, kmVon: "21,600", kmBis: "22,000" }], BW).hinweise).toEqual([]);
  });
});

describe("④ le côté, les sens, plusieurs voies", () => {
  it("ligne à deux voies, pleine voie, contre le sens habituel : à gauche (301.0002, 2 (3) a)", () => {
    const basis = { gleis: "1", kmVon: "20,000", kmBis: "20,600", vKmh: 70, streckenart: "zweigleisig", gewoehnlicheRichtung: "steigend" };
    const strecke = lfPlanen([{ ...basis, ort: "strecke" }], BW);
    expect(strecke.signale.map((s) => [s.richtung, s.seite])).toEqual([
      ["steigend", "rechts"], ["steigend", "rechts"], ["steigend", "rechts"], ["fallend", "links"], ["fallend", "links"], ["fallend", "links"]]);
    expect(strecke.hinweise).toEqual([{ code: "lf_signale_links_gegenrichtung", stelle: 0, gleis: "1", richtung: "fallend" }]);
    expect(lfHinweisArt("lf_signale_links_gegenrichtung")).toBe("info");
    const bahnhof = lfPlanen([{ ...basis, ort: "bahnhof" }], BW);
    expect(bahnhof.signale.every((s) => s.seite === "rechts")).toBe(true);
    expect(bahnhof.hinweise).toEqual([]);
  });

  it("deux voies sans le sens habituel ou sans le lieu : le côté n'est pas affirmé sans le dire", () => {
    expect(codes(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 50, streckenart: "zweigleisig", ort: "strecke" }], BW))).toEqual(["lf_seite_pruefen"]);
    expect(codes(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 50, streckenart: "zweigleisig", gewoehnlicheRichtung: "steigend" }], BW))).toEqual(["lf_seite_pruefen"]);
    const ein = lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 50, streckenart: "eingleisig" }], BW);
    expect(ein.hinweise).toEqual([]);
    // Voie unique : le Lf 3 reste à droite (301.0501, 5 (3), DB AG).
    expect(ein.signale.filter((s) => s.signal === "lf3").map((s) => s.seite)).toEqual(["rechts", "rechts"]);
  });

  it("vitesses différentes par sens ; un seul sens", () => {
    const plan = lfPlanen([{ gleis: "2", kmVon: "19,500", kmBis: "22,000", vKmh: { steigend: 120, fallend: 90 } }], BW);
    expect(plan.signale.filter((s) => s.signal === "lf1").map((s) => [s.richtung, s.kennziffer, s.km])).toEqual([["steigend", 12, 18.5], ["fallend", 9, 23]]);
    expect(plan.material.jeKennziffer).toEqual({ "lf1|12": 1, "lf1|9": 1 });
    const nur = lfPlanen([{ kmVon: "19,500", kmBis: "22,000", vKmh: { fallend: 90 } }], BW);
    expect(nur.signale.map((s) => s.richtung)).toEqual(["fallend", "fallend", "fallend"]);
    expect(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: { steigend: 50, fallend: 55 } }], BW).stellen[0].fehler).toBe("lf_geschwindigkeit_kein_zehner");
  });

  it("plusieurs voies : chaque signal appartient à sa voie, deux voies ne se gênent pas", () => {
    const plan = lfPlanen([{ gleis: "10", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }, { gleis: "2", kmVon: "20,300", kmBis: "21,000", vKmh: 30 }], BW);
    expect(plan.hinweise).toEqual([]);
    expect(lfGleise(plan)).toEqual(["2", "10"]);
    expect(plan.signale.map((s) => s.gleis)).toEqual(["2", "2", "2", "2", "2", "2", "10", "10", "10", "10", "10", "10"]);
    expect(codes(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 50 }, { gleis: "2", kmVon: "5", kmBis: "6", vKmh: 50 }], BW))).toEqual(["lf_gleis_fehlt"]);
  });

  it("une zone fausse n'empêche pas les autres ; une zone sans longueur se signale", () => {
    const plan = lfPlanen([{ gleis: "1", kmVon: "x", kmBis: "2", vKmh: 50 }, { gleis: "2", kmVon: "5,000", kmBis: "5,000", vKmh: 50, richtungen: ["steigend"] }], BW);
    expect(plan.stellen[0]).toEqual({ index: 0, gleis: "1", fehler: "km_fehlt" });
    expect(codes(plan)).toEqual(["km_fehlt", "lf_stelle_ohne_laenge"]);
    expect(kurz(plan, "2", "steigend")).toEqual(["lf1@4", "lf2@5", "lf3@5"]);
  });
});

describe("⑤ les cas particuliers", () => {
  it("début après une bifurcation : Richtungspfeil au Lf 1 (2 (9)) ; bifurcation dans la zone : à trancher", () => {
    const plan = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 40, richtungen: ["steigend"], verzweigungen: [{ km: "19,700" }, { km: "20,200" }, { km: "25,000" }] }], BW);
    expect(plan.signale.map((s) => [s.signal, s.richtungspfeil])).toEqual([["lf1", true], ["lf2", false], ["lf3", false]]);
    expect(plan.hinweise.map((h) => [h.code, h.km])).toEqual([["lf_richtungspfeil_lf1", 19.7], ["lf_verzweigung_in_langsamfahrstelle", 20.2]]);
    expect(plan.material.richtungspfeile).toBe(1);
    // La flèche répétée au Lf 2 ne se décide pas par le km : le planificateur la demande (4 (6)).
    const beide = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 40, richtungen: ["steigend"], richtungspfeil: "lf1_lf2" }], BW);
    expect(beide.signale.map((s) => s.richtungspfeil)).toEqual([true, true, false]);
    // Une bifurcation ne vaut que pour le sens où on l'aborde, quand il est dit.
    const sinn = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 40, verzweigungen: [{ km: "19,700", richtung: "fallend" }] }], BW);
    expect(sinn.material.richtungspfeile).toBe(0);
  });

  it("signaux répétés : devant la zone un second Lf 1 sans feux (2 (12)) ; dans la zone, Lf 1 sans feux puis Lf 2 (4 (7))", () => {
    const plan = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 40, richtungen: ["steigend"], zusatz: [{ km: "19,500" }, { km: "20,300" }] }], BW);
    expect(plan.signale.map((s) => [s.signal, s.km, s.zweck, s.lichter])).toEqual([
      ["lf1", 19, "regel", true], ["lf1", 19.5, "wiederholung", false], ["lf2", 20, "regel", false],
      ["lf1", 20.3, "innen", false], ["lf2", 20.3, "innen", false], ["lf3", 20.6, "regel", false]]);
    expect(codes(plan)).toEqual(["lf_zweites_lf1_bekanntgeben"]);
    expect(plan.material).toMatchObject({ lf1: 3, lf1Lichter: 1, lf2: 2, lf3: 1 });
    const zeilen = lfZeilen(plan);
    expect(zeilen.map((z) => z.merkmale)).toEqual([[], ["ohne_lichter", "wiederholung"], [], ["ohne_lichter", "innen"], ["innen"], []]);
    const aussen = lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: 40, richtungen: ["steigend"], zusatz: [{ km: "30,000" }] }], BW);
    expect(aussen.hinweise).toEqual([{ code: "lf_zusatzsignal_ausserhalb", stelle: 0, gleis: null, richtung: "steigend", km: 30 }]);
    expect(lfHinweisArt("lf_zusatzsignal_ausserhalb")).toBe("sperrend");
  });

  it("Lf 1/2 : au début de la voie, sans annonce donc sans Bremsweg ; Lf 3 à la fin (301.0501, 3)", () => {
    const plan = lfPlanen([{ gleis: "3", kmVon: "20,100", kmBis: "20,400", vKmh: 20, art: "lf12", richtungen: ["steigend"] }]);
    expect(plan.signale.map((s) => [s.signal, s.km, s.kennziffer, s.seite])).toEqual([["lf12", 20.1, 2, "rechts"], ["lf3", 20.4, null, "rechts"]]);
    expect(plan.stellen[0]).toMatchObject({ art: "lf12", bremswegM: null });
    expect(codes(plan)).toEqual(["lf12_nur_dv301_bahnhofsgleis"]);
    expect(plan.material).toMatchObject({ lf1: 0, lf2: 0, lf12: 1, lf3: 1, jeKennziffer: { "lf12|2": 1 } });
  });

  it("Tafel « BÜ » au Lf 3, section sous LZB ou ETCS, Hauptsignal entre Lf 1 et Lf 2, km négatif", () => {
    const plan = lfPlanen([{ kmVon: "0,400", kmBis: "0,900", vKmh: 20, richtungen: ["steigend"], bue: true, anzeigefuehrung: true, hauptsignale: [{ km: "0,100" }, { km: "3,000" }] }], BW);
    expect(plan.signale.find((s) => s.signal === "lf3").bue).toBe(true);
    expect(plan.material.bueTafeln).toBe(1);
    expect(plan.hinweise.map((h) => [h.code, h.km])).toEqual([["lf_anzeigegefuehrt_befehl", undefined], ["lf_km_negativ", -0.6], ["lf_hauptsignal_zwischen_lf1_lf2", 0.1]]);
  });
});

describe("⑥ la PZB", () => {
  it("le tableau est celui de la Ril 483.0101A01 (14.12.2025)", () => {
    const zeile = (v, o) => pzbRegelanordnung(v, o).map((z) => [z.art, z.bezug, z.versatzM, z.pruefKmh]);
    expect(zeile(5)).toEqual([["gm1000", "lf1", 0, null], ["gm500", null, -150, null]]);
    expect(zeile(30)).toEqual([["gm1000", "lf1", 0, null], ["gm500", null, -150, null]]);
    expect(zeile(40)).toEqual([["gm1000", "lf1", 0, null]]);
    expect(zeile(70)).toEqual([["gm1000", "lf1", 0, null]]);
    expect(zeile(80)).toEqual([["gue1000", "lf1", 0, 95]]);
    expect(zeile(90)).toEqual([["gue1000", "lf1", 0, 105]]);
    expect([100, 110, 120, 130, 140].map((v) => zeile(v)[0])).toEqual([
      ["gue2000", "lf2", -485, 120], ["gue2000", "lf2", -405, 130], ["gue2000", "lf2", -355, 135], ["gue2000", "lf2", -315, 140], ["gue2000", "lf2", -215, 150]]);
    expect(zeile(150)).toEqual([]);
    expect(zeile(75)).toEqual([]);
    // Sortie d'un domaine ETCS Level 2 : une ligne de plus, 150 m avant le Lf 2.
    expect([40, 50, 60, 70, 80, 90].map((v) => zeile(v, { etcsAusfahrt: true }).find((z) => z[0] === "gue2000"))).toEqual(
      [55, 65, 75, 85, 95, 105].map((p) => ["gue2000", "lf2", -150, p]));
    expect(PZB_483.every((z) => /^\d\/\d+$/.test(z.ref))).toBe(true);
  });

  it("aucun aimant de son propre chef, à aucune vitesse", () => {
    for (const v of LF_KENNZIFFERN.map((k) => k * 10)) expect(lfPlanen([{ kmVon: "20,000", kmBis: "20,600", vKmh: v }], BW).magnete, `${v} km/h`).toEqual([]);
  });

  it("les aimants de la Betra : leur km, la file de droite, et l'écart à la Ril 483 signalé", () => {
    const plan = lfPlanen([{ kmVon: "20,600", kmBis: "20,000", vKmh: 50, richtungen: ["fallend"], magnete: [{ art: "1000 Hz", bezug: "lf1" }, { art: "500 Hz", bezug: "lf2", versatzM: -150 }] }], { lfBremswegM: 700 });
    expect(plan.magnete.map((m) => [m.art, m.km, m.seite, m.herkunft])).toEqual([["1000 Hz", 21.3, "rechts", "betra"], ["500 Hz", 20.75, "rechts", "betra"]]);
    // 50 km/h : la Ril 483 ne décrit un GM 500 Hz que pour les Kennziffern 0,5 à 3.
    expect(plan.hinweise).toEqual([{ code: "lf_pzb_weicht_von_483_ab", stelle: 0, gleis: null, richtung: "fallend", name: "500 Hz" }]);
    expect(plan.material.magnete).toEqual({ "1000 Hz": 1, "500 Hz": 1 });
    expect(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 70, magnete: [{ art: "1000 Hz", bezug: "irgendwo" }] }], BW).stellen[0].fehler).toBe("lf_magnet_unvollstaendig");
    // Un aimant à 6 m du signal est encore « au signal » ; à 7 m il ne l'est plus.
    const nah = (versatzM) => codes(lfPlanen([{ kmVon: "1", kmBis: "2", vKmh: 70, richtungen: ["steigend"], magnete: [{ art: "GM 1000 Hz", bezug: "lf1", versatzM }] }], BW));
    expect(nah(-6)).toEqual([]);
    expect(nah(7)).toEqual(["lf_pzb_weicht_von_483_ab"]);
  });

  it("la disposition de la Ril 483 quand elle est demandée ; le GM 500 Hz n'a pas de signal de référence par défaut", () => {
    const stelle = { kmVon: "20,000", kmBis: "20,600", vKmh: 30, richtungen: ["steigend"], pzbRegel: true };
    const offen = lfPlanen([stelle], BW);
    expect(LF_PARAMETER.pzbGm500Bezug.wert).toBeNull();
    expect(offen.magnete.map((m) => [m.art, m.bezug, m.km, m.herkunft, m.ref])).toEqual([["gm1000", "lf1", 19, "ril483", "3/4"], ["gm500", null, null, "ril483", "4/7"]]);
    expect(codes(offen)).toEqual(["lf_pzb_500_bezug_offen"]);
    expect(lfPlanen([stelle], { ...BW, pzbGm500Bezug: "lf2" }).magnete.map((m) => [m.art, m.km])).toEqual([["gm1000", 19], ["gm500", 19.85]]);
    expect(lfPlanen([stelle], { ...BW, pzbGm500Bezug: "lf1" }).magnete.map((m) => [m.art, m.km])).toEqual([["gm500", 18.85], ["gm1000", 19]]);
    expect(codes(lfPlanen([stelle], { ...BW, pzbGm500Bezug: "lf3" }))).toEqual(["parameter_ausserhalb_regel", "lf_pzb_500_bezug_offen"]);
    const schnell = lfPlanen([{ ...stelle, vKmh: 120 }], BW);
    expect(schnell.magnete.map((m) => [m.art, m.km, m.pruefKmh])).toEqual([["gue2000", 19.645, 135]]);
    expect(codes(lfPlanen([{ ...stelle, vKmh: 150 }], BW))).toEqual(["lf_pzb_keine_regelanordnung"]);
  });
});

describe("⑦ les alertes et les paramètres", () => {
  it("chaque code que le calcul peut rendre a son poids", () => {
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "projektierung", "lfSignalisierung.js"), "utf8");
    const gefunden = new Set();
    for (const m of quelle.matchAll(/(?:melden\(|code: |fehler: )"([a-z0-9_]+)"/g)) gefunden.add(m[1]);
    expect(gefunden.size).toBeGreaterThan(25);
    expect([...gefunden].filter((c) => !LF_HINWEIS_ART[c])).toEqual([]);
    expect(Object.keys(LF_HINWEIS_ART).filter((c) => !gefunden.has(c))).toEqual([]);
    expect(new Set(Object.values(LF_HINWEIS_ART))).toEqual(new Set(["sperrend", "zu_quittieren", "info"]));
    expect(lfHinweisArt("unbekannt")).toBe("zu_quittieren");
  });

  it("chaque paramètre a une source et, quand une règle en fixe, des bornes", () => {
    for (const [k, p] of Object.entries(LF_PARAMETER)) expect(p.quelle, k).toMatch(/Ril 483\.0101A01|EBO § 35/);
    expect(LF_QUELLE_BREMSWEG).toMatch(/301\.0002 Abschnitt 2 Abs\. 4/);
    expect(LF_PARAMETER.pzbGm500AbstandM).toMatchObject({ wert: 150, min: 150, max: 150 });
    expect(LF_PARAMETER.pzbGmAmSignalToleranzM).toMatchObject({ wert: 6, max: 6 });
    expect(codes(lfPlanen([], { pzbGmAmSignalToleranzM: 20 }))).toEqual(["parameter_ausserhalb_regel"]);
    expect(lfPlanen([], BW)).toMatchObject({ stellen: [], signale: [], magnete: [], hinweise: [], kmMin: null, kmMax: null });
  });
});

describe("⑧ le schéma", () => {
  const RAHMEN = { x: 0, y: 0, w: 900, h: 200 };

  it("les km sont à l'échelle ; le signal est du côté où il se pose", () => {
    const plan = lfPlanen([{ gleis: "1", kmVon: "20,000", kmBis: "20,600", vKmh: 70, streckenart: "zweigleisig", ort: "strecke", gewoehnlicheRichtung: "steigend" }], BW);
    const s = lfSchema(plan, RAHMEN);
    const x = (signal, richtung) => s.signale.find((q) => q.signal === signal && q.richtung === richtung).x;
    expect((x("lf2", "steigend") - x("lf1", "steigend")) / (x("lf3", "steigend") - x("lf2", "steigend"))).toBeCloseTo(1000 / 600, 6);
    expect(s.meterJePunkt).toBeCloseTo(1000 / (x("lf2", "steigend") - x("lf1", "steigend")), 6);
    // Vue en plan, km croissants vers la droite : à droite du train = en bas ;
    // le sens contraire, posé à gauche, tombe du même côté du dessin.
    expect(s.signale.every((q) => q.unten)).toBe(true);
    expect(s.zonen).toEqual([expect.objectContaining({ x0: x("lf2", "steigend"), x1: x("lf3", "steigend"), text: "70 km/h", verlaengert: false })]);
    expect(s.signale.map((q) => q.zeichen).sort()).toEqual(["7", "7", "A", "A", "E", "E"]);
    const spiegel = lfSchema(plan, RAHMEN, { absteigend: true });
    expect(spiegel.signale.every((q) => !q.unten)).toBe(true);
    expect(spiegel.achse.kmLinks).toBeGreaterThan(spiegel.achse.kmRechts);
  });

  it("une voie par ligne ; deux signaux au même km s'écartent ; aimants et allongement y sont", () => {
    const plan = reich();
    const s = lfSchema(plan, { x: 0, y: 0, w: 900, h: 44 + 3 * 112 });
    expect(s.bahnen.map((b) => b.name)).toEqual(["1", "2", "3"]);
    const gleich = s.signale.filter((q) => q.km === 19.6 && q.richtung === "steigend");
    expect(gleich.map((q) => q.signal).sort()).toEqual(["lf1", "lf2"]);
    expect(gleich[0].y).not.toBe(gleich[1].y);
    expect(s.magnete.map((m) => m.kurz).sort()).toEqual(["1000", "1000", "1000", "1000", "1000", "2000", "500", "500"]);
    expect(s.zonen.filter((z) => z.verlaengert)).toHaveLength(1);
    expect(s.signale.every((q) => q.x >= s.achse.x0 && q.x <= s.achse.x1)).toBe(true);
    // Deux étiquettes de km ne se touchent jamais.
    const labels = s.marken.filter((m) => m.label).map((m) => m.x);
    labels.slice(1).forEach((xx, i) => expect(xx - labels[i]).toBeGreaterThanOrEqual(40));
    expect(lfSchema(plan, RAHMEN, { gleise: ["3"] }).bahnen.map((b) => b.name)).toEqual(["3"]);
  });

  it("sans km, pas de schéma inventé", () => {
    expect(lfSchema(lfPlanen([], BW), RAHMEN)).toEqual({ fehler: "km_fehlt" });
    expect(lfSchema(null, RAHMEN)).toEqual({ fehler: "km_fehlt" });
  });
});

describe("⑨ la feuille est mesurée avant d'être écrite", () => {
  const KOPF = { strecke: "9999", betriebsstelle: "Musterstadt – Beispieldorf", betraNr: "B-000/26", gueltigVom: "01.12.2026 08:00", gueltigBis: "05.12.2026 16:00" };

  it("une zone : une page, « ENTWURF », le tableau dans l'ordre de marche, rien ne déborde", () => {
    const plan = lfPlanen([{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }], BW);
    const blatt = blattLfPlan(plan, messen, { kopf: KOPF });
    expect(blatt.seiten).toHaveLength(1);
    expect(blatt.ueberlaeufe).toEqual([]);
    const t = texte(blatt.seiten[0]);
    expect(t).toContain("Lf-Signalisierung zur Betra Nr. B-000/26");
    expect(t).toContain(W.LF_ENTWURF);
    expect(t).toContain("1000 m");
    for (const km of ["19,000", "20,000", "20,600", "21,600"]) expect(t).toContain(km);
    expect(t.filter((x) => x === W.LF_SIGNAL.lf1)).toHaveLength(2);
    expect(t).toContain("Lf 1 Langsamfahrscheibe, Kennziffer 7");
    expect(t).toContain("2 Stück");
    expect(texte(blattLfPlan(plan, messen, { kopf: KOPF, status: "geprueft" }).seiten[0])).not.toContain(W.LF_ENTWURF);
  });

  it("les signatures ne sont jamais fabriquées : sans nom donné, les cases restent vides", () => {
    const plan = lfPlanen([{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }], BW);
    const leer = texte(blattLfPlan(plan, messen, { kopf: KOPF }).seiten[0]);
    for (const rolle of [W.LF_ROLLE_PLANER, W.LF_ROLLE_PRUEFER, W.LF_ROLLE_AUFSTELLUNG]) expect(leer).toContain(rolle);
    const mit = texte(blattLfPlan(plan, messen, { kopf: KOPF, planer: { firma: "Beispiel GmbH", name: "N. N.", datum: "16.11.2026" } }).seiten[0]);
    // Ce que l'appelant donne s'écrit ; rien d'autre n'apparaît.
    expect(mit.filter((x) => !leer.includes(x)).sort()).toEqual(["16.11.2026", "Beispiel GmbH", "N. N."]);
  });

  it("un plan chargé : pages de suite pour les voies, les lignes et le matériel, sans rien couper", () => {
    const plan = reich();
    const blatt = blattLfPlan(plan, messen, { kopf: KOPF, bemerkung: "Aufstellung in der Sperrpause." });
    const zeilen = lfZeilen(plan);
    const material = lfMaterialZeilen(plan.material);
    expect(lfGleise(plan).length).toBeGreaterThan(GLEISE_SEITE_1);
    expect(zeilen.length).toBeGreaterThan(ZEILEN_SEITE_1);
    expect(material.length).toBeGreaterThan(MATERIAL_SEITE_1);
    expect(blatt.seiten).toHaveLength(4);
    expect(blatt.ueberlaeufe).toEqual([]);
    const alle = blatt.seiten.map(texte);
    expect(alle[0][0]).toBe("Lf-Signalisierung zur Betra Nr. B-000/26 · Blatt 1 von 4");
    expect(alle[1][0]).toContain(W.LF_FORTSETZUNG_SCHEMA);
    expect(alle[2][0]).toContain(W.LF_FORTSETZUNG_TABELLE);
    expect(alle[3][0]).toContain(W.LF_FORTSETZUNG_MATERIAL);
    expect(alle.every((t) => t.includes(W.LF_ENTWURF))).toBe(true);
    expect(alle[0]).toContain("siehe Blatt 4");
    // Chaque ligne du tableau est sur une page, une seule fois.
    const kmSpalte = alle.flat().filter((x) => x === "19,145");
    expect(kmSpalte.length).toBeGreaterThanOrEqual(1);
    const signalNamen = Object.values(W.LF_SIGNAL);
    expect([...alle[0], ...alle[2]].filter((x) => signalNamen.includes(x))).toHaveLength(zeilen.filter((z) => z.typ === "signal").length);
    expect(alle[3].filter((x) => / Stück$/.test(x))).toHaveLength(material.length);
    expect(alle[0].some((x) => x.includes("Offene Hinweise aus der Berechnung: "))).toBe(true);
    expect(alle[0].join(" ")).toContain("Aufstellung in der Sperrpause.");
  });

  it("un texte trop long pour sa case est coupé et RENDU, jamais écrit par-dessus la voisine", () => {
    const plan = lfPlanen([{ gleis: "Gleis mit einem viel zu langen Namen für seine Spalte", kmVon: "20,000", kmBis: "20,600", vKmh: 70, richtungen: ["steigend"] }], BW);
    const blatt = blattLfPlan(plan, messen, { kopf: { ...KOPF, strecke: "eine Streckenbezeichnung, die für ihr Feld viel zu lang ist" } });
    expect(blatt.ueberlaeufe.map((u) => u.feld)).toEqual(expect.arrayContaining(["kopf_strecke", "tabelle_Gleis"]));
    expect(blatt.ueberlaeufe.every((u) => u.seite === 1)).toBe(true);
    expect(texte(blatt.seiten[0]).some((x) => x.endsWith("…"))).toBe(true);
  });
});

describe("⑩ le PDF", () => {
  it("A4 paysage, relu : les km, « ENTWURF », la Betra — et rien ne déborde aux vraies largeurs", async () => {
    const plan = lfPlanen([{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }], BW);
    const r = await blattLfPdf(pdfLib, plan, { status: "entwurf", kopf: { betraNr: "B-000/26", strecke: "9999" } });
    expect(r.seiten).toBe(1);
    expect(r.ueberlaeufe).toEqual([]);
    const [seite] = await pdfText(r.bytes);
    expect([seite.breite, seite.hoehe]).toEqual([SEITE.breite, SEITE.hoehe]);
    for (const wort of ["19,000", "20,000", "20,600", "21,600", W.LF_ENTWURF, "B-000/26", W.LF_SIGNAL.lf1, W.LF_SIGNAL.lf2, W.LF_SIGNAL.lf3, W.LF_ROLLE_PLANER]) expect(seite.texte).toContain(wort);
  });

  it("le plan chargé : quatre pages, aucun débordement, les aimants avec leur Prüfgeschwindigkeit", async () => {
    const r = await blattLfPdf(pdfLib, reich(), { status: "entwurf", kopf: { betraNr: "B-000/26", strecke: "9999", betriebsstelle: "Musterstadt – Beispieldorf" } });
    expect(r.seiten).toBe(4);
    expect(r.ueberlaeufe).toEqual([]);
    const seiten = await pdfText(r.bytes);
    expect(seiten).toHaveLength(4);
    const alle = seiten.flatMap((s) => s.texte);
    expect(alle).toContain("355 m vor Lf 2 · Vprüf 135 km/h · Ril 483.0101A01");
    expect(alle).toContain("am Lf 1 · laut Betra");
    expect(alle).toContain("mit Richtungspfeil, hinter Lf 2 der ersten Lfst (Abschn. 2 Abs. 10)");
    expect(alle).toContain(W.LF_SIGNAL.lf12);
    expect(alle.filter((x) => x === W.LF_ENTWURF)).toHaveLength(4);
  });

  it("contrôlé : plus d'« ENTWURF » ; sans zone : une feuille vide plutôt qu'un échec", async () => {
    const plan = lfPlanen([{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: 70 }], BW);
    const [seite] = await pdfText((await blattLfPdf(pdfLib, plan, { status: "geprueft" })).bytes);
    expect(seite.texte).not.toContain(W.LF_ENTWURF);
    const leer = await blattLfPdf(pdfLib, lfPlanen([], BW), {});
    const [s] = await pdfText(leer.bytes);
    expect(s.texte).toContain(W.LF_SCHEMA_FEHLT);
    expect(s.texte).toContain(W.LF_MATERIAL_LEER);
  });
});

describe("⑪ l'écran se peint", () => {
  const malen = (props) => renderToStaticMarkup(createElement(SCHIRM.default, props));

  it("vide : la saisie, pas de tableau, pas d'alerte", () => {
    for (const props of [{}, { toast: () => {}, firma: "Beispiel GmbH" }, undefined]) {
      const html = malen(props);
      expect(html).toContain('data-anker="projektierung-lf"');
      expect(html).toContain('data-anker="projektierung-lf-bremsweg"');
      expect(html).toContain('data-anker="projektierung-lf-stelle-1"');
      expect(html).toContain('data-anker="projektierung-lf-regeln"');
      expect(html).not.toContain('data-anker="projektierung-lf-tabelle"');
      expect(html).not.toContain('data-anker="projektierung-lf-hinweise"');
    }
  });

  it("une zone saisie : le tableau, le schéma, le matériel, le bouton de la feuille", () => {
    const html = malen({ start: { bremsweg: 1000, kopf: { betraNr: "B-000/26" }, stellen: [{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: "70" }] } });
    for (const anker of ["tabelle", "bild", "schema", "material", "pdf"]) expect(html).toContain(`data-anker="projektierung-lf-${anker}"`);
    for (const wort of ["19,000", "20,000", "20,600", "21,600", W.LF_SIGNAL.lf1, W.LF_SIGNAL.lf2, W.LF_SIGNAL.lf3, "<svg", "<polygon", "B-000/26"]) expect(html).toContain(wort);
    expect(html).not.toContain('data-anker="projektierung-lf-hinweise"');
    expect(html).not.toMatch(/data-anker="projektierung-lf-pdf"[^>]*disabled/);
  });

  it("une alerte bloquante retient la feuille ; chaque alerte porte son ancre", () => {
    const html = malen({ start: { bremsweg: 1000, stellen: [
      { gleis: "1", kmVon: "20,000", kmBis: "20,600", vKmh: "70", magnete: [{ art: "fuenfhundert", bezug: "lfzwei", versatzM: "-150" }] },
      { gleis: "1", kmVon: "20,400", kmBis: "21,000", vKmh: "30", pzbRegel: true }] } });
    expect(html).toContain('data-anker="projektierung-lf-hinweis-lf_stellen_ueberlappen"');
    expect(html).toContain('data-anker="projektierung-lf-hinweis-lf_pzb_500_bezug_offen"');
    expect(html).toContain('data-anker="projektierung-lf-hinweis-lf_pzb_weicht_von_483_ab"');
    expect(html).toMatch(/data-anker="projektierung-lf-pdf"[^>]*disabled|disabled[^>]*data-anker="projektierung-lf-pdf"/);
    expect(html).toContain("GM 500 Hz");
    expect(html).toContain("offen");
  });

  it("sans Bremsweg : l'alerte, et aucun signal placé", () => {
    const html = malen({ start: { stellen: [{ gleis: "N", kmVon: "20,000", kmBis: "20,600", vKmh: "70" }] } });
    expect(html).toContain('data-anker="projektierung-lf-hinweis-lf_bremsweg_fehlt"');
    expect(html).not.toContain('data-anker="projektierung-lf-tabelle"');
  });
});
