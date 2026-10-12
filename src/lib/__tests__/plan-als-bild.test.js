// ============================================================
//  12.10.2026 — LE PLAN DE LA SEMAINE EN IMAGE (WhatsApp).
//
//  Wilfrid : « retravailler le Inhalt du WhatsApp de telle sorte que ce soit
//  le screenshot du Baustellenkasten avec toutes les infos qui sont dans le
//  texte actuel ; qu'ils reçoivent plutôt une image avec tout ».
//
//  Ce banc tient trois promesses : l'image est lue du MÊME modèle que le
//  texte (rien de ce que le texte dit ne manque à l'image), une ligne par
//  jour travaillé avec son état, et, au PC, le chat du BON numéro ouvert
//  sans texte, l'image ou le texte formaté prêts à coller (Wilfrid, 12.10 :
//  « le bon chat + Ctrl+V »).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { planModell, planNachricht, planBildBegleittext, PLAN_BITTE } from "../planNachricht.js";
import { planBildLayout, kartenFelder, umbrechen, BILD_BREITE } from "../planBild.js";
import { emptyBlock, weekEinsaetze } from "../woche.js";

const MO = 0, DI = 1;
const SD = { mitarbeiter: [{ id: "m1", name: "Ali Arbeiter", tel: "49111" },
  { id: "m2", name: "Sam Sakra", tel: "49222" }] };
const mkPers = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [MO, DI].forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};
function woche(statusMontag = "") {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, 50667 Köln";
  [MO, DI].forEach((d) => {
    b.titles[d] = "P-BAU-BILD";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-270",
      tp: "Parkplatz Nord", ap: "Herr Bauleiter", kritisch: "JA" };
  });
  b.days[MO].status = statusMontag;
  b.pers = [mkPers("100 SI", "Ali Arbeiter"), mkPers("150 SA", "Sam Sakra")];
  b.mat = [{ tag: MO, name: "Warnkegel", menge: 3, standort: "LKW 7" }];
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}
const T = (s) => s;
const messe = (s) => String(s).length * 14; // une largeur fictive, régulière

describe("le plan en image dit tout ce que dit le texte", () => {
  const w = woche();
  const eins = weekEinsaetze(w);
  const P = planModell("Ali Arbeiter", w, eins, 0, { "0_0": "Warnweste Pflicht" }, SD);
  const text = planNachricht("Ali Arbeiter", w, eins, 0, { "0_0": "Warnweste Pflicht" }, SD);

  // Wilfrid, 12.10.2026 : « l'agenda ne doit pas montrer les jours vides ».
  it("un agenda : une ligne par jour TRAVAILLÉ, dans l'ordre, et aucun jour vide", () => {
    const L = planBildLayout(P, T, messe);
    const tage = L.bloecke.filter((b) => b.art === "tag");
    expect(tage.map((b) => b.tag)).toEqual([MO, DI]);
    expect(tage[1].y).toBeGreaterThan(tage[0].y);
    for (const b of tage) {
      expect(b.teile.some((t) => /P-BAU-BILD/.test(t.text || ""))).toBe(true);
      expect(b.teile.some((t) => /frei/i.test(t.text || ""))).toBe(false);
    }
    expect(L.breite).toBe(BILD_BREITE);
    expect(L.hoehe).toBeGreaterThan(tage[1].y + tage[1].hoehe);
  });

  it("l'état de la réponse se lit sur la date et à côté de l'horaire", () => {
    // le juge du board : lundi confirmé, mardi en attente
    const statusVon = (e) => (e.tag === MO ? "bestaetigt" : "offen");
    const Ps = planModell("Ali Arbeiter", w, eins, 0, {}, SD, { statusVon });
    const [mo, di] = planBildLayout(Ps, T, messe).bloecke.filter((b) => b.art === "tag");
    expect(mo.zustand).toBe("gruen");
    expect(mo.teile.find((t) => t.marke).marke.text).toBe("✓ bestätigt");
    expect(di.zustand).toBe("offen");
    expect(di.teile.find((t) => t.marke).marke.text).toBe("❗ Noch nicht bestätigt");
  });

  it("sans état connu, l'image n'affirme AUCUN vert (mesuré le 12.10 : « offen » sortait « bestätigt »)", () => {
    const ohne = planModell("Ali Arbeiter", w, eins.map((e) => ({ ...e, unbestaetigt: false })), 0, {}, SD);
    const tage = planBildLayout(ohne, T, messe).bloecke.filter((b) => b.art === "tag");
    for (const b of tage) {
      expect(b.zustand).toBe("neutral");
      expect(b.teile.some((t) => t.marke)).toBe(false);
    }
  });

  it("la phrase de fin est celle de Wilfrid, partout", () => {
    expect(PLAN_BITTE).toBe("Bitte kurz bestätigen. Vielen Dank.");
    expect(text).toContain(PLAN_BITTE);
    const L = planBildLayout(P, T, messe);
    expect(L.bloecke.find((b) => b.art === "fuss").zeilen[0]).toBe(PLAN_BITTE);
  });

  it("chaque information du texte a sa place sur la carte", () => {
    const e = P.tage[0].einsaetze[0];
    const karte = kartenFelder(e, T).map((f) => `${f.label || ""} ${f.text}`).join("\n");
    for (const [imText, aufKarte] of [
      ["P-BAU-BILD", "P-BAU-BILD"], ["07:00-15:00", "07:00-15:00"], ["DB Netz · A-Nr. A-270", "DB Netz · A-Nr. A-270"],
      ["Bahnhofstr. 1, 50667 Köln", "Bahnhofstr. 1, 50667 Köln"], ["Parkplatz Nord", "Parkplatz Nord"],
      ["Herr Bauleiter", "Herr Bauleiter"], ["Sam Sakra (+49222)", "Sam Sakra (+49222)"],
      ["Warnkegel ×3 (LKW 7)", "Warnkegel ×3 (LKW 7)"], ["Warnweste Pflicht", "Warnweste Pflicht"],
      ["KRITISCHER EINSATZ", "KRITISCHER EINSATZ"]]) {
      expect(text, `le texte porte « ${imText} »`).toContain(imText);
      expect(karte, `la carte porte « ${aufKarte} »`).toContain(aufKarte);
    }
  });

  // Wilfrid, 12.10 : « un texte lunaire qui n'a rien à voir » — les routes en
  // longues URL noyaient l'image. L'image porte le plan ; la légende la nomme.
  it("ni l'image ni sa légende ne portent d'URL ; la légende tient en trois lignes", () => {
    const mitRoute = woche();
    mitRoute.blocks[0].days[MO].tp = "https://maps.google.com/?q=50.94,6.95";
    const ein2 = weekEinsaetze(mitRoute);
    const P2 = planModell("Ali Arbeiter", mitRoute, ein2, 0, {}, SD);
    const e = P2.tage[0].einsaetze[0];
    expect(e.route).not.toBe("");
    const karte = kartenFelder(e, T).map((f) => `${f.label || ""} ${f.text}`).join("\n");
    expect(karte).not.toContain("https://");
    expect(karte).not.toContain("Route");
    const begleit = planBildBegleittext("Ali Arbeiter", mitRoute, ein2, 0, {}, SD);
    expect(begleit).toBe(`*JOSAN-BAHNBETRIEB · Einsatzplan KW ${P2.kw}*\nAli Arbeiter\n\n${PLAN_BITTE}`);
  });

  it("un jour annulé est une carte grise, sans consigne (n°270)", () => {
    const wa = woche("Ausfallschicht bezahlt");
    const Pa = planModell("Ali Arbeiter", wa, weekEinsaetze(wa), 0, {}, SD);
    const L = planBildLayout(Pa, T, messe);
    const [mo] = L.bloecke.filter((b) => b.art === "tag");
    expect(mo.zustand).toBe("ausfall");
    const felder = kartenFelder(Pa.tage[0].einsaetze[0], T).map((f) => f.text).join("\n");
    expect(felder).toContain("Bitte nicht anreisen.");
    expect(felder).not.toContain("07:00-15:00");
  });

  it("une ligne trop longue se coupe sans dépasser la carte", () => {
    const zeilen = umbrechen("Ein sehr langer Treffpunkt mit vielen Wörtern hinter dem Bahnhof", 200, messe);
    expect(zeilen.length).toBeGreaterThan(1);
    for (const z of zeilen) expect(messe(z)).toBeLessThanOrEqual(200);
    const ohneLeer = umbrechen("Bahnhofstrasse-ohne-Leerzeichen-sehr-lang", 140, messe);
    for (const z of ohneLeer) expect(messe(z)).toBeLessThanOrEqual(140);
  });
});

describe("l'écran WhatsApp : le bon chat, puis Strg+V", () => {
  const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const stueck = (deb, fin) => { const i = APP.indexOf(deb); return i < 0 ? "" : APP.slice(i, APP.indexOf(fin, i) + fin.length); };
  const bild = stueck("const bildSenden=async()=>{", "senden.\"));};");
  const text = stueck("const textSenden=async(ev)=>{", "senden.\"));};");
  it("le chat s'ouvre sur le BON numéro et SANS texte (au PC, le texte d'accompagnement était « lunaire »)", () => {
    expect(APP).toMatch(/const chatOeffnen=\(\)=>window\.open\(waLink\(curTel,""\),"_blank","noopener"\)/);
  });
  it("l'image : partagée au téléphone, copiée au PC (téléchargée si le presse-papiers refuse), puis le chat", () => {
    expect(bild).not.toBe("");
    expect(bild).toMatch(/if\(amTelefon\(\)&&navigator\.canShare&&navigator\.canShare\(\{files:\[datei\]\}\)\)/);
    expect(bild).toMatch(/navigator\.clipboard\.write\(\[new window\.ClipboardItem\(\{"image\/png":bild\.blob\}\)\]\)/);
    expect(bild).toMatch(/if\(!kopiert\)ladeBild\(datei\);\s*chatOeffnen\(\);/);
  });
  it("le texte formaté : copié au PC (émoticônes et gras intacts au collage), puis le chat ; au téléphone, le lien", () => {
    expect(text).not.toBe("");
    expect(text).toMatch(/if\(amTelefon\(\)\)\{gesendet\(\);return;\}/);
    expect(text).toMatch(/navigator\.clipboard\.writeText\(curMsg\)/);
    expect(text).toMatch(/chatOeffnen\(\);/);
    expect(APP).toMatch(/onClick=\{textSenden\}/);
  });
  it("la consigne reste affichée sous les boutons, et l'envoi pose la date d'envoi", () => {
    expect(APP).toMatch(/kopiertHinweis&&kopiertHinweis\.fuer===cur&&<div className="hint wax-kopiert no-print">/);
    expect(bild).toMatch(/gesendet\(\)/);
    expect(APP).toMatch(/const gesendet=\(\)=>setWaState\(\{\.\.\.waState,\[curKey\]:new Date\(\)\.toISOString\(\)\}\)/);
  });
});
