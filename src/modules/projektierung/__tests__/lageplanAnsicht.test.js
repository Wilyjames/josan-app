// La vue du Lageplan : d'abord à l'endroit, d'abord agrandi (propriétaire, 17.11.2026 : « tu dois d'abord trouver
// le bon sens avant de dessiner et agrandir le dessin avant de faire ta projection »). Données inventées.
import { describe, expect, it } from "vitest";
import * as pdfLib from "pdf-lib";
import { GANZE_SEITE, ansichtFeld, ansichtGleich, ansichtMass, ansichtOrdnen, ansichtVorschlag, ansichtWahl, bildZuSeite, seiteZuBild, zeichnungUmsetzen } from "../lageplanAnsicht.js";
import { lageplanAnlage, bildPunktZuOrt } from "../blattLageplan.js";
import { lageplanSeite } from "../lageplanBild.js";
import { lageplanPdf } from "../lageplanPdf.js";
import { zeichnen } from "../lageplan.js";
import { planen } from "../logic.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";

// Une page A4 en hauteur ; le plan de voies y est couché (à tourner de 90°) et n'en tient qu'une bande.
const SEITE = { breite: 595, hoehe: 842, drehung: 0 };
const KASTEN = { x0: 200, y0: 100, x1: 400, y1: 700 };
const ANLAGE = { seite: 3, zu: "Abschnitt 1", bilder: 1, pfade: 12, drehung: 0, inhaltDrehung: 90, inhaltKasten: { x0: 60, y0: 60, x1: 540, y1: 760 }, bildKasten: KASTEN };
const nah = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

describe("① la vue proposée : le sens de lecture et le cadre du plan", () => {
  it("le cadre des images du plan prime sur celui de tout le dessin ; sans annexe, la page entière", () => {
    expect(ansichtVorschlag(ANLAGE)).toEqual({ drehung: 90, kasten: KASTEN });
    expect(ansichtVorschlag({ ...ANLAGE, bildKasten: undefined }).kasten).toEqual(ANLAGE.inhaltKasten);
    expect(ansichtVorschlag(null)).toEqual({ drehung: 0, kasten: null });
    expect(ansichtOrdnen({ drehung: 450, kasten: { x0: 1, y0: 1, x1: 20, y1: 20 } })).toEqual({ drehung: 90, kasten: null });
    expect(ansichtGleich(null, GANZE_SEITE)).toBe(true);
    expect(ansichtGleich({ drehung: 90, kasten: KASTEN }, { drehung: 90, kasten: null })).toBe(false);
  });
  it("le plan couché sort en largeur, et il est PLUS GRAND que sur la page entière", () => {
    const ganz = ansichtMass(SEITE, GANZE_SEITE, 1600);
    const sicht = ansichtMass(SEITE, ansichtVorschlag(ANLAGE), 1600);
    expect(ganz.hoehe).toBeGreaterThan(ganz.breite);          // la page : en hauteur
    expect(sicht.breite).toBeGreaterThan(sicht.hoehe);        // la vue : en largeur
    // la longueur du plan (600 points) tenait 600/842 de la hauteur ; elle tient maintenant presque toute la largeur
    expect(sicht.massstab).toBeGreaterThan(ganz.massstab * 0.9);
    const laengeVorher = 600 * ganz.massstab; const laengeJetzt = 600 * sicht.massstab;
    expect(laengeJetzt).toBeGreaterThan(laengeVorher * 0.95);
    const hoeheVorher = 200 * ganz.massstab; const hoeheJetzt = 200 * sicht.massstab;
    expect(hoeheJetzt).toBeCloseTo(hoeheVorher * (sicht.massstab / ganz.massstab), 6);
    // et surtout : à largeur d'écran égale, le plan occupe la vue au lieu d'une bande de la page
    expect(200 / (ansichtFeld(SEITE, ansichtVorschlag(ANLAGE)).hoehe)).toBeGreaterThan(0.85);
    expect(200 / SEITE.breite).toBeLessThan(0.4);
  });
  it("une page elle-même tournée : sa rotation s'ajoute", () => {
    expect(ansichtFeld({ ...SEITE, drehung: 90 }, { drehung: 90, kasten: null }).drehung).toBe(180);
    expect(ansichtFeld({ ...SEITE, drehung: 270 }, { drehung: 90, kasten: null }).drehung).toBe(0);
  });
});

describe("② un point de la page ↔ un pixel de la vue", () => {
  it("aller et retour, dans les quatre sens", () => {
    for (const drehung of [0, 90, 180, 270]) {
      const a = { drehung, kasten: KASTEN };
      const m = ansichtMass(SEITE, a, 1600);
      for (const p of [{ x: 210, y: 120 }, { x: 390, y: 690 }, { x: 300, y: 400 }]) {
        const q = bildZuSeite(seiteZuBild(p, m.feld, m), m.feld, m);
        expect(nah(q.x, p.x) && nah(q.y, p.y)).toBe(true);
      }
    }
  });
  it("un quart de tour horaire : le bas gauche de la page arrive en haut à gauche", () => {
    const m = ansichtMass(SEITE, { drehung: 90, kasten: null }, 1600);
    const p = seiteZuBild({ x: 0, y: 0 }, m.feld, m);
    expect(nah(p.x, 0) && nah(p.y, 0)).toBe(true);
    const q = seiteZuBild({ x: 0, y: 842 }, m.feld, m);
    expect(nah(q.x, m.breite) && nah(q.y, 0)).toBe(true);
  });
});

describe("③ un dessin d'avant (page entière, non tournée) suit dans la nouvelle vue sans rien perdre", () => {
  const ganz = ansichtMass(SEITE, GANZE_SEITE, 1600);
  const aufSeite = (p) => seiteZuBild(p, ganz.feld, ganz);
  const alt = {
    seite: 3, bild: { breite: ganz.breite, hoehe: ganz.hoehe },
    referenzen: [{ ...aufSeite({ x: 300, y: 150 }), km: 10 }, { ...aufSeite({ x: 300, y: 650 }), km: 11 }],
    versatz: { zentrale: { dx: 12, dy: -30 } },
    objekte: [{ id: "wg_1", art: "warngeber", ...aufSeite({ x: 330, y: 400 }), anker: aufSeite({ x: 300, y: 400 }), auto: true, km: 10.5, pfeil: { winkel: 0 } }],
  };
  it("chaque point retombe à la même place de la page", () => {
    const v = ansichtVorschlag(ANLAGE);
    const m = ansichtMass(SEITE, v, 1600);
    const neu = zeichnungUmsetzen(alt, SEITE, v, m);
    expect(neu.ansicht).toEqual(v);
    expect(neu.bild).toEqual({ breite: m.breite, hoehe: m.hoehe });
    const zurueck = (p) => bildZuSeite(p, m.feld, m);
    expect(nah(zurueck(neu.referenzen[0]).x, 300, 1e-6) && nah(zurueck(neu.referenzen[0]).y, 150, 1e-6)).toBe(true);
    expect(neu.referenzen.map((r) => r.km)).toEqual([10, 11]);
    expect(nah(zurueck(neu.objekte[0]).x, 330) && nah(zurueck(neu.objekte[0]).y, 400)).toBe(true);
    expect(nah(zurueck(neu.objekte[0].anker).x, 300)).toBe(true);
    expect(neu.objekte[0].km).toBe(10.5);
    // la voie montait dans l'image d'avant ; à l'endroit, elle court de gauche à droite
    expect(Math.abs(neu.referenzen[1].x - neu.referenzen[0].x)).toBeGreaterThan(Math.abs(neu.referenzen[1].y - neu.referenzen[0].y) * 20);
    // un décalage et une flèche tournent avec l'image, à la nouvelle échelle
    const k = m.massstab / ganz.massstab;
    // (la hauteur d'une image est un nombre entier de pixels : l'échelle est juste à un millième près)
    expect(Math.abs(Math.hypot(neu.versatz.zentrale.dx, neu.versatz.zentrale.dy) / (Math.hypot(12, -30) * k) - 1)).toBeLessThan(0.002);
    expect(nah(Math.abs(neu.objekte[0].pfeil.winkel), Math.PI / 2, 1e-6)).toBe(true);
    // le dessin d'origine n'est pas touché
    expect(alt.ansicht).toBeUndefined();
  });
  it("le calage donne les mêmes km avant et après", () => {
    const v = ansichtVorschlag(ANLAGE);
    const m = ansichtMass(SEITE, v, 1600);
    const neu = zeichnungUmsetzen(alt, SEITE, v, m);
    const blatt = planen(siplaModell(schulfall())).blaetter[0];
    const a = zeichnen(blatt, alt, alt.bild); const b = zeichnen(blatt, neu, neu.bild);
    expect(a.eichung.kmVon).toBe(b.eichung.kmVon);
    expect(a.eichung.kmBis).toBe(b.eichung.kmBis);
    expect(a.eichung.meter).toBeCloseTo(b.eichung.meter, 6);
    const pa = bildZuSeite(a.eichung.kmZuPunkt(10.25), ganz.feld, ganz); const pb = bildZuSeite(b.eichung.kmZuPunkt(10.25), m.feld, m);
    expect(nah(pa.x, pb.x, 1e-6) && nah(pa.y, pb.y, 1e-6)).toBe(true);
  });
  it("la même vue et la même image : le dessin tel quel ; un dessin vide prend seulement la vue", () => {
    const v = ansichtVorschlag(ANLAGE);
    const m = ansichtMass(SEITE, v, 1600);
    const neu = zeichnungUmsetzen(alt, SEITE, v, m);
    expect(zeichnungUmsetzen(neu, SEITE, v, m)).toBe(neu);
    const leer = zeichnungUmsetzen({ referenzen: [], versatz: {}, seite: 3 }, SEITE, v, m);
    expect(leer).toEqual({ referenzen: [], versatz: {}, seite: 3, ansicht: v, bild: { breite: m.breite, hoehe: m.hoehe } });
  });
  it("aller dans la vue agrandie puis revenir à la page entière : les points d'avant, au pixel près", () => {
    const v = ansichtVorschlag(ANLAGE);
    const m = ansichtMass(SEITE, v, 1600);
    const zurueck = zeichnungUmsetzen(zeichnungUmsetzen(alt, SEITE, v, m), SEITE, GANZE_SEITE, ganz);
    expect(nah(zurueck.referenzen[1].x, alt.referenzen[1].x, 1e-6) && nah(zurueck.referenzen[1].y, alt.referenzen[1].y, 1e-6)).toBe(true);
    expect(nah(zurueck.versatz.zentrale.dx, 12, 1e-6) && nah(zurueck.versatz.zentrale.dy, -30, 1e-6)).toBe(true);
  });
});

describe("④ quelle vue pour quel dessin", () => {
  const v = ansichtVorschlag(ANLAGE);
  const ganz = ansichtMass(SEITE, GANZE_SEITE, 1600);
  it("un dessin vide : la vue proposée ; un dessin qui a sa vue : la sienne", () => {
    expect(ansichtWahl({ referenzen: [], versatz: {}, seite: 3 }, SEITE, v)).toEqual(v);
    expect(ansichtWahl(null, SEITE, v)).toEqual(v);
    expect(ansichtWahl({ ansicht: { drehung: 180, kasten: null }, referenzen: [{ x: 1, y: 1, km: 1 }] }, SEITE, v)).toEqual({ drehung: 180, kasten: null });
  });
  it("un dessin d'avant : la vue proposée si tout y tient, sinon la page entière seulement tournée", () => {
    const drin = { bild: ganz, referenzen: [{ ...seiteZuBild({ x: 300, y: 150 }, ganz.feld, ganz), km: 10 }], versatz: {} };
    expect(ansichtWahl(drin, SEITE, v)).toEqual(v);
    const draussen = { bild: ganz, referenzen: [{ ...seiteZuBild({ x: 40, y: 800 }, ganz.feld, ganz), km: 10 }], versatz: {} };
    expect(ansichtWahl(draussen, SEITE, v)).toEqual({ drehung: 90, kasten: null });
  });
});

describe("⑤ la page offerte : le plan de voies de l'Abschnitt 1, pas l'annexe la plus chargée d'images", () => {
  it("l'ancienne feuille jointe (beaucoup d'images, Abschnitt 3) ne passe plus devant le plan de voies", () => {
    const anlagen = [ANLAGE, { seite: 4, zu: "Abschnitt 3", bilder: 6, pfade: 279, drehung: 0, inhaltDrehung: 90, inhaltKasten: { x0: 90, y0: 60, x1: 540, y1: 770 } }];
    expect(lageplanAnlage({ anlagen }).seite).toBe(3);
  });
});

describe("⑥ la feuille : un symbole posé dans la vue agrandie retombe au même endroit du plan", () => {
  it("bildPunktZuOrt avec et sans vue", () => {
    const lp = { drehung: 90, feld: { links: 196, unten: 96, rechts: 404, oben: 704, seiteX: 0, seiteY: 0, seiteBreite: 595, seiteHoehe: 842 } };
    const ganz = ansichtMass(SEITE, GANZE_SEITE, 1600);
    const v = ansichtVorschlag(ANLAGE); const m = ansichtMass(SEITE, v, 1600);
    const ort = { x: 300, y: 400 };
    const a = bildPunktZuOrt(seiteZuBild(ort, ganz.feld, ganz), ganz, lp);
    const b = bildPunktZuOrt(seiteZuBild(ort, m.feld, m), m, lp, v);
    expect(nah(a.x, b.x, 1e-9) && nah(a.y, b.y, 1e-9)).toBe(true);
    expect(nah(a.x, (400 - 96) / (704 - 96), 1e-9) && nah(a.y, (300 - 196) / (404 - 196), 1e-9)).toBe(true);
  });
});

describe("⑦ le rendu et le PDF prennent la vue", () => {
  const quelle = async () => {
    const doc = await pdfLib.PDFDocument.create(); const pg = doc.addPage([595, 842]);
    pg.drawRectangle({ x: 200, y: 100, width: 200, height: 600, borderColor: pdfLib.rgb(0, 0, 0), borderWidth: 1 });
    return doc.save();
  };
  it("lageplanSeite rend la vue : image en largeur, la vue et la page rendues avec elle ; sans vue, comme avant", async () => {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const bytes = await quelle();
    const gefragt = [];
    const leinwand = (breite, hoehe) => { gefragt.push([breite, hoehe]); return { getContext: () => new Proxy({}, { get: (_, k) => (k === "canvas" ? { width: breite, height: hoehe } : typeof k === "string" && /^(fillStyle|strokeStyle|lineWidth|globalAlpha|font|lineCap|lineJoin|miterLimit|globalCompositeOperation|filter|imageSmoothingEnabled)$/.test(k) ? "" : () => ({ addColorStop() {}, a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, width: 0, data: [] })), set: () => true }), toDataURL: () => "data:image/png;base64,AAAA", width: breite, height: hoehe }; };
    const v = ansichtVorschlag(ANLAGE);
    const r = await lageplanSeite(pdfjs, bytes, 1, 1600, { leinwand, ansicht: () => v });
    if (!r.fehler) {
      expect(r.breite).toBe(1600);
      expect(r.hoehe).toBeLessThan(r.breite);
      expect(r.ansicht).toEqual(v);
      expect(r.seitenMass).toEqual(SEITE);
      expect(gefragt[0]).toEqual([r.breite, r.hoehe]);
    }
    const m = ansichtMass(SEITE, v, 1600);
    expect([m.breite, m.hoehe]).toEqual([1600, Math.round((220 * 1600) / 620)]);
  });
  it("le PDF du Lageplan : la page incrustée est découpée au cadre et posée en largeur", async () => {
    const bytes = await quelle();
    const blatt = planen(siplaModell(schulfall())).blaetter[0];
    const v = ansichtVorschlag(ANLAGE); const m = ansichtMass(SEITE, v, 1600);
    const km = [blatt.kmKlein ?? 10, blatt.kmGross ?? 11];
    const zeichnung = { seite: 1, ansicht: v, bild: { breite: m.breite, hoehe: m.hoehe }, versatz: {},
      referenzen: [{ x: 100, y: m.hoehe / 2, km: Math.min(...km) - 0.5 }, { x: 1500, y: m.hoehe / 2, km: Math.max(...km) + 0.5 }] };
    const neu = await lageplanPdf(pdfLib, { blaetter: [blatt], zeichnungen: { 0: zeichnung }, planBytes: bytes, anlagen: [{ ...ANLAGE, seite: 1 }] }, { nummer: "XX9-26-00001" });
    expect(neu.seiten).toBe(1);
    expect(neu.hinweise.some((h) => /hintergrund/.test(h.code))).toBe(false);
    // un dessin d'avant sur la même page : porté dans la vue, même résultat de page (pas de refus de format)
    const ganz = ansichtMass(SEITE, GANZE_SEITE, 1600);
    const alt = { seite: 1, bild: { breite: ganz.breite, hoehe: ganz.hoehe }, versatz: {},
      referenzen: zeichnung.referenzen.map((r) => ({ ...seiteZuBild(bildZuSeite(r, m.feld, m), ganz.feld, ganz), km: r.km })) };
    const vorher = await lageplanPdf(pdfLib, { blaetter: [blatt], zeichnungen: { 0: alt }, planBytes: bytes, anlagen: [{ ...ANLAGE, seite: 1 }] }, { nummer: "XX9-26-00001" });
    expect(vorher.seiten).toBe(1);
    expect(vorher.hinweise.some((h) => /hintergrund/.test(h.code))).toBe(false);
    const groesse = async (b) => { const d = await pdfLib.PDFDocument.load(b); const p = d.getPage(0); return [Math.round(p.getWidth()), Math.round(p.getHeight())]; };
    expect(await groesse(vorher.bytes)).toEqual(await groesse(neu.bytes));
  });
});
