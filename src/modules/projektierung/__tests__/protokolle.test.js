// ============================================================
//  BANC · les protocoles du Warnsystem (protokolle.js, protokollePdf.js)
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import * as pdfLib from "pdf-lib";
import { blaetter } from "../regeln.js";
import { PROFILE, stueckliste } from "../systeme.js";
import { PROTOKOLL_ARTEN, TAGE_JE_BLATT, protokolle } from "../protokolle.js";
import { SEITE, protokollLayout, protokollSeiten, protokollePdf } from "../protokollePdf.js";
import { AUFBAU_TEXT } from "../hinweisTextAufbau.js";
import { druckbar } from "../blatt.js";

function blattVon(profil, wg, opt = {}, o = {}) {
  const r = blaetter([{ art: "ngl", name: "Gleis 2", kmVon: "71,440", kmBis: "71,500", massnahme: 5, vArbeitKmh: 110, ...o }]);
  const b = { ...r.blaetter[0], warngeber: wg, sicherungsplanNr: "XX9-26-00001", strecke: "9999", einschaltArt: "technisch" };
  const p = PROFILE[profil];
  return { ...b, system: { id: p.id, hersteller: p.hersteller, baureihe: p.baureihe }, stueckliste: stueckliste(b, p, opt) };
}
const WG3 = { jeRichtung: 2, gesamt: 3, abstandM: 30, abdeckungM: 90 };
const blatt = blattVon("zoellner_mfw", WG3, { detektor: "F500-SEN", ausschaltstellen: 1 });
const plan = { blaetter: [blatt] };
const AUFBAU = { seite: "links", ausschaltKm: [71.52] };
const KONTEXT = { optionen: { zentraleKm: 71.47 } };
const r = protokolle({}, plan, AUFBAU, KONTEXT);
const von = (art) => r.protokolle.find((p) => p.art === art);
const tab = (p, titel) => p.abschnitte.find((a) => a.art === "tabelle" && a.titel.startsWith(titel));
const messen = (t, size) => String(t).length * size * 0.5;

describe("① cinq protocoles par feuille, pré-remplis", () => {
  it("les cinq, dans l'ordre, avec les deux signatures", () => {
    expect(r.protokolle.map((p) => p.art)).toEqual([...PROTOKOLL_ARTEN]);
    for (const p of r.protokolle) expect(p.unterschriften.map((u) => u.rolle)).toEqual(["Sicherungsaufsicht", "Monteur"]);
    expect(r.hinweise).toEqual([]);
  });
  it("l'en-tête vient du plan ; date et heure restent à écrire", () => {
    const kopf = Object.fromEntries(von("aufbau").kopf);
    expect(kopf["Sicherungsplan Nr."]).toBe("XX9-26-00001");
    expect(kopf.Warnbereich).toBe("km 71,440 bis km 71,500");
    expect(kopf.Warnsystem).toContain("MFW");
    expect(kopf.Datum).toBeNull();
    expect(kopf.Uhrzeit).toBeNull();
  });
  it("Aufbau : une ligne par appareil, dans l'ordre de montage ; hauteur et orientation sourcées", () => {
    const t = tab(von("aufbau"), "Geräte");
    expect(t.zeilen).toHaveLength(r.aufstellplan.blaetter[0].geraete.length);
    expect(t.zeilen[0][2]).toBe("Zentrale");
    expect(t.zeilen.map((z) => z[0])).toEqual(t.zeilen.map((_, i) => String(i + 1)));
    const punkte = von("aufbau").abschnitte.find((a) => a.art === "punkte").punkte;
    expect(punkte[0]).toContain("0,8 m");
    expect(punkte[0]).toContain("BahnPraxis 7-8/2013");
    expect(punkte[1]).toContain("15°");
    expect(punkte.some((x) => x.includes("Funkverbindung"))).toBe(true);
    expect(punkte.some((x) => x.includes("Kabel verlegt"))).toBe(false);
    // Sans minutes de la maison : aucune ligne de temps de montage.
    expect(von("aufbau").abschnitte.some((a) => a.titel === "Montagezeit")).toBe(false);
  });
  it("Funktionsprüfung : chaque Warngeber déclenché/entendu, chaque entrée testée, temps calculé contre mesuré", () => {
    const p = von("funktionspruefung");
    const wg = tab(p, "Warngeber");
    expect(wg.zeilen.map((z) => z[1])).toEqual(["WG 1", "WG 2", "WG 3"]);
    expect(wg.spalten.filter((s) => s.art === "kasten").map((s) => s.titel)).toEqual(["ausgelöst", "gehört"]);
    const ein = tab(p, "Einschaltstellen");
    expect(ein.zeilen).toHaveLength(2);
    const iBerechnet = ein.spalten.findIndex((s) => s.titel.startsWith("Warnzeit berechnet"));
    expect(ein.zeilen.every((z) => z[iBerechnet] === String(blatt.fristS).replace(".", ","))).toBe(true);
    expect(ein.spalten.find((s) => s.titel === "gemessen [s]").art).toBe("leer");
    expect(tab(p, "Ausschaltstellen").zeilen).toHaveLength(1);
    expect(p.abschnitte.find((a) => a.titel === "Ergebnis").punkte[1]).toContain(`${String(blatt.fristS).replace(".", ",")} s`);
  });
  it("tägliche Prüfung : sept jours, une ligne par point d'enclenchement", () => {
    const t = tab(von("taeglich"), "Prüfung");
    expect(t.spalten).toHaveLength(1 + TAGE_JE_BLATT);
    expect(t.zeilen[0][0]).toBe("Datum");
    expect(t.zeilen[0][1]).toEqual({ art: "leer" });
    expect(t.zeilen.filter((z) => /^ES \d/.test(z[0]))).toHaveLength(2);
    expect(t.zeilen.some((z) => z[0].includes("Alle Warngeber (3)"))).toBe(true);
  });
  it("Störung et Abbau : tous les appareils ; le démontage à l'envers du montage", () => {
    expect(tab(von("stoerung"), "Betroffenes").zeilen).toHaveLength(7);
    const auf = tab(von("aufbau"), "Geräte").zeilen.map((z) => z[1]);
    const ab = tab(von("abbau"), "Geräte").zeilen.map((z) => z[1]);
    expect(ab).toEqual([...auf].reverse());
  });
  it("le temps de montage n'apparaît qu'avec les minutes de la maison", () => {
    const haus = { aufbau: { montageMinuten: { zentrale: 15, warngeber: 5, einschaltstelle: 10, ausschaltstelle: 10 } } };
    const mit = protokolle({}, plan, AUFBAU, { ...KONTEXT, haus }).protokolle[0];
    expect(mit.abschnitte.find((a) => a.titel === "Montagezeit").felder[0]).toContain("60 min");
  });
  it("câble : la ligne de contrôle du câble remplace celle de la radio", () => {
    const b = blattVon("zoellner_autoprowa_kabel", WG3, { detektor: "F500-SEN" });
    const p = protokolle({}, { blaetter: [b] }, AUFBAU, KONTEXT).protokolle[0];
    const punkte = p.abschnitte.find((a) => a.art === "punkte").punkte;
    expect(punkte.some((x) => x.includes("Kabel verlegt") && x.includes("ohne Reserve"))).toBe(true);
    expect(punkte.some((x) => x.includes("Funkverbindung"))).toBe(false);
  });
});

describe("② ce qui manque sort en Hinweis", () => {
  it("sans Stückliste : aucun protocole", () => {
    const x = protokolle({}, { blaetter: [{ blattArt: "warnsystem", schutzgleise: ["Gleis 2"] }] }, {}, {});
    expect(x.protokolle).toEqual([]);
    expect(x.hinweise.map((h) => h.code)).toEqual(["protokoll_ohne_aufstellplan"]);
  });
  it("sans Sicherheitsfrist : la case du temps calculé reste vide", () => {
    const x = protokolle({}, { blaetter: [{ ...blatt, fristS: undefined }] }, AUFBAU, KONTEXT);
    expect(x.hinweise.map((h) => h.code)).toEqual(["protokoll_warnzeit_fehlt"]);
    const ein = tab(x.protokolle.find((p) => p.art === "funktionspruefung"), "Einschaltstellen");
    expect(ein.zeilen[0][5]).toBe("");
    expect(AUFBAU_TEXT.protokoll_warnzeit_fehlt).toBeTruthy();
    expect(AUFBAU_TEXT.protokoll_ohne_aufstellplan).toBeTruthy();
  });
  it("aucun plan : rien ne casse", () => {
    expect(protokolle(null, null, undefined).protokolle).toEqual([]);
  });
});

describe("③ la mise en page", () => {
  it("tout tient dans la page, les cases et les lignes de signature sont là", () => {
    for (const p of r.protokolle) {
      const l = protokollLayout(p, messen);
      expect(l.seiten.length).toBeGreaterThan(0);
      for (const s of l.seiten) for (const e of s.elemente) {
        const unten = e.t === "rect" ? e.y + e.h : e.t === "linie" ? Math.max(e.y1, e.y2) : e.y;
        expect(unten).toBeLessThanOrEqual(SEITE.hoehe - 20);
        const rechts = e.t === "rect" ? e.x + e.w : e.t === "linie" ? Math.max(e.x1, e.x2) : e.x;
        expect(rechts).toBeLessThanOrEqual(SEITE.breite - SEITE.rand + 0.01);
      }
      const alle = l.seiten.flatMap((s) => s.elemente);
      expect(alle.filter((e) => e.unterschrift).map((e) => e.unterschrift)).toEqual(["Sicherungsaufsicht", "Monteur"]);
      expect(alle.filter((e) => e.kasten).length).toBeGreaterThan(0);
    }
  });
  it("Funktionsprüfung : deux cases par Warngeber, deux par entrée, une par sortie, quatre au résultat", () => {
    const l = protokollLayout(von("funktionspruefung"), messen);
    expect(l.seiten.flatMap((s) => s.elemente).filter((e) => e.kasten)).toHaveLength(3 * 2 + 2 * 2 + 1 + 4);
  });
  it("un long tableau continue sur la page suivante, avec son en-tête", () => {
    const viele = blattVon("zoellner_autoprowa_kabel", { jeRichtung: 30, gesamt: 60, abstandM: 30, abdeckungM: 1800 }, { detektor: "F500-SEN" }, { kmVon: "71,000", kmBis: "72,770" });
    const p = protokolle({}, { blaetter: [viele] }, AUFBAU, KONTEXT).protokolle.find((x) => x.art === "funktionspruefung");
    const l = protokollLayout(p, messen);
    expect(l.seiten.length).toBeGreaterThan(1);
    expect(l.seiten[1].elemente.some((e) => e.t === "text" && String(e.text).includes("(Fortsetzung)"))).toBe(true);
    expect(l.seiten.flatMap((s) => s.elemente).filter((e) => e.t === "text" && /^WG \d+$/.test(e.text))).toHaveLength(60);
  });
  it("un texte trop long est coupé et signalé", () => {
    const p = { ...von("aufbau"), kopf: [["Strecke", "x".repeat(200)]] };
    expect(protokollLayout(p, messen).ueberlaeufe).toContainEqual({ feld: "Strecke", text: "x".repeat(200) });
  });
});

describe("④ le PDF (pdf-lib reçu en paramètre)", () => {
  it("un document à part : au moins une page par protocole", async () => {
    const x = await protokollePdf(pdfLib, r.protokolle, { firma: "Banc Sicherung GmbH" });
    const doc = await pdfLib.PDFDocument.load(x.bytes);
    expect(doc.getPageCount()).toBe(x.seiten);
    expect(x.seiten).toBeGreaterThanOrEqual(5);
    expect(doc.getPage(0).getSize()).toEqual({ width: SEITE.breite, height: SEITE.hoehe });
    expect(x.ueberlaeufe).toEqual([]);
  });
  it("protokollSeiten ajoute ses pages à un document existant, et sait n'en tracer qu'une sorte", async () => {
    const doc = await pdfLib.PDFDocument.create();
    doc.addPage([842, 595]);
    const x = await protokollSeiten(pdfLib, doc, r.protokolle, { arten: ["stoerung"] });
    expect(x.seiten).toBe(1);
    expect(doc.getPageCount()).toBe(2);
  });
  it("les textes des protocoles passent en WinAnsi sans signe perdu", () => {
    const texte = r.protokolle.flatMap((p) => protokollLayout(p, messen).seiten.flatMap((s) => s.elemente.filter((e) => e.t === "text").map((e) => e.text)));
    expect(texte.length).toBeGreaterThan(100);
    expect(texte.filter((t) => druckbar(t) !== String(t))).toEqual([]);
  });
});
