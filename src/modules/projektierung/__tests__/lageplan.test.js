// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU DESSIN SUR LE LAGEPLAN
//
//  Tout est fabriqué ici : une image de 1000 × 600 pixels qui n'existe que
//  par ses dimensions, des km inventés, un PDF de deux pages vides de sens.
//
//  ① le calage à deux points : une droite, aller et retour km ↔ point ;
//  ② le calage à trois points : la ligne brisée, tronçon par tronçon ;
//  ③ ce que le calage refuse, et ce qu'il ignore en le comptant ;
//  ④ le contrôle d'échelle : un tronçon qui s'écarte de plus de 15 % ;
//  ⑤ ce qui sort de l'image ;
//  ⑥ les objets d'une feuille « warnsystem », le Beginn hors du plan au bord ;
//  ⑦ les objets d'un « postenplan » : ni centrale ni Warngeber ;
//  ⑧ les décalages : graphiques, le km ne bouge pas ;
//  ⑨ le dessin du planificateur : poser, changer, retirer, changer d'image ;
//  ⑩ les petits calculs : lire un km, arrondir un km, la taille de l'image ;
//  ⑪ la page du PDF rendue en image, rotation respectée (sous Node) ;
//  ⑫ l'écran se peint ;
//  ⑬ chaque code a sa phrase à l'écran ; la logique ne porte que des codes.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import {
  KUERZEL, LAGEPLAN_CODE as C, MASSSTAB_TOLERANZ, OBJEKT_ID, ZIELBREITE_MAX, eichung, einheit, imBild, kmGerundet, kmLesen, lageplanObjekte,
  leereZeichnung, linieKappen, objektVerschieben, objektZuruecksetzen, referenzAendern, referenzEntfernen, referenzSetzen, seiteWaehlen,
  seitenMass, zeichnen, zeichnungAnpassen,
} from "../lageplan.js";
import { lageplanSeite } from "../lageplanBild.js";

const SCHIRM = await import("../components/LageplanZeichnung.jsx");
const ORDNER = path.resolve(process.cwd(), "src", "modules", "projektierung");
const BILD = { breite: 1000, hoehe: 600 };
const E = 20; // l'unité du dessin pour cette image

/** Une feuille comme planen() les rend, réduite à ce que le dessin lit. */
const blatt = (mehr) => ({
  blattArt: "warnsystem", einschaltArt: "handschalter", kmKlein: 12.4, kmGross: 12.6, schutzgleise: ["Gleis A"],
  links: { km: 12.4, beginnKm: 11.84, annaeherungsstreckeM: 560 },
  rechts: { km: 12.6, beginnKm: 13.16, annaeherungsstreckeM: 560 },
  ...mehr,
});
/** Voie horizontale à y = 300, un pixel par mètre, km 12,0 au bord gauche. */
const GERADE = [{ x: 200, y: 300, km: 12.2 }, { x: 800, y: 300, km: 12.8 }];
/** La même voie, vue de plus loin : les deux Beginn tiennent dans l'image. */
const WEIT = [{ x: 100, y: 300, km: 11.8 }, { x: 900, y: 300, km: 13.2 }];
/** Voie coudée : 400 m à l'horizontale, puis 500 m en montant (triangle 3-4-5). */
const KNICK = [{ x: 100, y: 500, km: 10.0 }, { x: 500, y: 500, km: 10.4 }, { x: 800, y: 100, km: 10.9 }];
const objekt = (r, id) => r.objekte.find((o) => o.id === id);
const codes = (r) => r.hinweise.map((h) => h.code);
/** Une position, au millionième de pixel près : les km ne sont pas des fractions binaires. */
const ort = (p, x, y) => { expect(p.x).toBeCloseTo(x, 6); expect(p.y).toBeCloseTo(y, 6); };

describe("① le calage à deux points", () => {
  const e = eichung(GERADE, BILD);

  it("interpole le long de la droite, dans les deux sens", () => {
    expect(e.fehler).toBeUndefined();
    expect(e.kmZuPunkt(12.5)).toMatchObject({ extrapoliert: false, imBild: true });
    ort(e.kmZuPunkt(12.5), 500, 300);
    expect(e.mProPx).toBeCloseTo(1, 9);
    expect(e.meter).toBeCloseTo(600, 6);
    const zurueck = e.punktZuKm({ x: 350, y: 300 });
    expect(zurueck.km).toBeCloseTo(12.35, 9);
    expect(zurueck.abstandPx).toBeCloseTo(0, 9);
  });

  it("aller et retour : km → point → km, y compris au-delà des points", () => {
    for (const km of [11.7, 12.0, 12.2, 12.345, 12.8, 13.4]) {
      const p = e.kmZuPunkt(km);
      expect(e.punktZuKm(p).km).toBeCloseTo(km, 9);
    }
  });

  it("un point à côté de la voie se projette, et dit de combien il en était loin", () => {
    const r = e.punktZuKm({ x: 500, y: 260 });
    expect(r.km).toBeCloseTo(12.5, 9);
    expect(r.abstandPx).toBeCloseTo(40, 9);
  });

  it("au-delà des points : prolongé tout droit, et c'est dit", () => {
    const p = e.kmZuPunkt(12.9);
    expect(p).toMatchObject({ extrapoliert: true, imBild: true });
    ort(p, 900, 300);
    expect(p.extrapoliertM).toBeCloseTo(100, 6);
    expect(e.kmZuPunkt(13.16)).toMatchObject({ extrapoliert: true, imBild: false });
    expect(e.punktZuKm({ x: 50, y: 300 }).extrapoliert).toBe(true);
  });

  it("l'ordre des clics ne compte pas ; avec deux points l'échelle n'est PAS contrôlée", () => {
    const umgekehrt = eichung([GERADE[1], GERADE[0]], BILD);
    ort(umgekehrt.kmZuPunkt(12.5), 500, 300);
    expect(umgekehrt.punkte.map((p) => p.km)).toEqual([12.2, 12.8]);
    expect(e.massstabGeprueft).toBe(false);
    expect(codes(e)).toEqual([C.MASSSTAB_UNGEPRUEFT]);
  });

  it("une voie dont les km décroissent vers la droite se cale de la même façon", () => {
    const f = eichung([{ x: 200, y: 300, km: 12.8 }, { x: 800, y: 300, km: 12.2 }], BILD);
    expect(f.kmZuPunkt(12.7).x).toBeCloseTo(300, 9);
    expect(f.punktZuKm({ x: 300, y: 300 }).km).toBeCloseTo(12.7, 9);
  });
});

describe("② le calage à trois points : la ligne brisée", () => {
  const e = eichung(KNICK, BILD);

  it("chaque tronçon interpole pour lui-même", () => {
    expect(e.abschnitte).toHaveLength(2);
    expect(e.kmZuPunkt(10.2).abschnitt).toBe(0);
    ort(e.kmZuPunkt(10.2), 300, 500);
    const p = e.kmZuPunkt(10.65);
    expect(p.x).toBeCloseTo(650, 9);
    expect(p.y).toBeCloseTo(300, 9);
    expect(p.abschnitt).toBe(1);
    ort(e.kmZuPunkt(10.4), 500, 500);
    expect(e.massstabGeprueft).toBe(true);
    expect(codes(e)).toEqual([]);
  });

  it("aux bouts : le dernier tronçon est prolongé dans SA direction", () => {
    expect(e.kmZuPunkt(9.9).extrapoliert).toBe(true);
    ort(e.kmZuPunkt(9.9), 0, 500);
    const p = e.kmZuPunkt(11.0);
    expect(p.x).toBeCloseTo(860, 9);
    expect(p.y).toBeCloseTo(20, 9);
    expect(p.extrapoliertM).toBeCloseTo(100, 6);
  });

  it("aller et retour sur toute la ligne", () => {
    for (const km of [9.8, 10.0, 10.1, 10.4, 10.7, 10.9, 11.0]) expect(e.punktZuKm(e.kmZuPunkt(km)).km).toBeCloseTo(km, 9);
  });

  it("le chemin entre deux km passe par le point de référence traversé", () => {
    expect(e.pfad(10.2, 10.65).map((p) => [Math.round(p.x), Math.round(p.y)])).toEqual([[300, 500], [500, 500], [650, 300]]);
    expect(e.pfad(10.65, 10.2).map((p) => p.km)).toEqual([10.65, 10.4, 10.2]);
  });

  it("les trois points donnés dans le désordre rendent le même calage", () => {
    const f = eichung([KNICK[2], KNICK[0], KNICK[1]], BILD);
    expect(f.kmZuPunkt(10.65).x).toBeCloseTo(650, 9);
    expect(f.punkte.map((p) => p.index)).toEqual([1, 2, 0]);
  });
});

describe("③ ce que le calage refuse", () => {
  it("moins de deux points avec km", () => {
    expect(eichung([], BILD)).toMatchObject({ fehler: C.ZU_WENIG_PUNKTE, anzahl: 0 });
    expect(eichung(undefined, BILD).fehler).toBe(C.ZU_WENIG_PUNKTE);
    expect(eichung([GERADE[0]], BILD)).toMatchObject({ fehler: C.ZU_WENIG_PUNKTE, anzahl: 1 });
    expect(eichung([GERADE[0], { x: 5, y: 5, km: null }], BILD)).toMatchObject({ fehler: C.ZU_WENIG_PUNKTE, anzahl: 1, offen: 1 });
  });

  it("deux points au même km ; deux points au même endroit", () => {
    expect(eichung([GERADE[0], { x: 600, y: 300, km: 12.2 }], BILD)).toMatchObject({ fehler: C.KM_DOPPELT, km: 12.2, indizes: [0, 1] });
    expect(eichung([GERADE[0], { x: 200.4, y: 300, km: 12.9 }], BILD).fehler).toBe(C.PUNKT_DOPPELT);
  });

  it("des km qui ne vont pas dans un seul sens le long de la ligne", () => {
    // Rangés par km : x = 100, puis 500, puis 300 — la ligne rebrousse chemin au km 10,4.
    const r = eichung([{ x: 100, y: 300, km: 10.0 }, { x: 500, y: 300, km: 10.4 }, { x: 300, y: 300, km: 10.6 }], BILD);
    expect(r).toMatchObject({ fehler: C.KM_NICHT_MONOTON, km: 10.4, index: 1 });
    // Un angle droit exact entre deux tronçons est refusé aussi : un point de plus le lève.
    expect(eichung([{ x: 100, y: 500, km: 1.0 }, { x: 500, y: 500, km: 1.4 }, { x: 500, y: 100, km: 1.8 }], BILD).fehler).toBe(C.KM_NICHT_MONOTON);
    expect(eichung([{ x: 100, y: 500, km: 1.0 }, { x: 400, y: 500, km: 1.3 }, { x: 500, y: 400, km: 1.44 }, { x: 500, y: 100, km: 1.74 }], BILD).fehler).toBeUndefined();
  });

  it("un point sans place, un km qui n'est pas un nombre", () => {
    expect(eichung([GERADE[0], { x: NaN, y: 3, km: 1 }], BILD)).toMatchObject({ fehler: C.PUNKT_UNGUELTIG, index: 1 });
    expect(eichung([GERADE[0], null], BILD).fehler).toBe(C.PUNKT_UNGUELTIG);
    expect(eichung([GERADE[0], { x: 3, y: 3, km: "12,3" }], BILD)).toMatchObject({ fehler: C.KM_UNGUELTIG, index: 1 });
  });

  it("un point posé sans km est ignoré, et compté ; un point hors de l'image est signalé", () => {
    const e = eichung([...GERADE, { x: 400, y: 100, km: null }], BILD);
    expect(e.fehler).toBeUndefined();
    expect(e.offen).toBe(1);
    expect(e.hinweise).toContainEqual({ code: C.PUNKT_OHNE_KM, anzahl: 1, indizes: [2] });
    const f = eichung([GERADE[0], { x: 1200, y: 300, km: 13.2 }], BILD);
    expect(f.hinweise).toContainEqual({ code: C.PUNKT_AUSSERHALB_BILD, indizes: [1] });
  });

  it("un km qui n'est pas un nombre n'a pas de point", () => {
    const e = eichung(GERADE, BILD);
    expect(e.kmZuPunkt(undefined).fehler).toBe(C.KM_UNGUELTIG);
    expect(e.punktZuKm({ x: 1 }).fehler).toBe(C.PUNKT_UNGUELTIG);
  });
});

describe("④ le contrôle d'échelle", () => {
  const linie = (kms) => kms.map((km, i) => ({ x: 100 + 200 * i, y: 300, km }));

  it("le seuil est de 15 %", () => expect(MASSSTAB_TOLERANZ).toBe(0.15));

  it("trois points : les deux tronçons se comparent l'un à l'autre", () => {
    expect(codes(eichung(linie([10.0, 10.2, 10.4]), BILD))).toEqual([]);
    expect(codes(eichung(linie([10.0, 10.2, 10.425]), BILD))).toEqual([]);          // 12,5 %
    const r = eichung(linie([10.0, 10.2, 10.44]), BILD);                            // 20 %
    expect(codes(r)).toEqual([C.MASSSTAB_ABWEICHUNG, C.MASSSTAB_ABWEICHUNG]);
    expect(r.hinweise[0]).toMatchObject({ abschnitt: 0, kmVon: 10.0, kmBis: 10.2 });
    expect(r.hinweise[0].abweichung).toBeCloseTo(0.2, 6);
    // Douteux, pas refusé : le calage se rend quand même, par tronçon.
    expect(r.kmZuPunkt(10.32).x).toBeCloseTo(400, 6);
  });

  it("quatre points et plus : seul le tronçon qui sort du lot est nommé", () => {
    const r = eichung(linie([10.0, 10.2, 10.4, 10.9]), BILD);
    expect(r.hinweise).toHaveLength(1);
    expect(r.hinweise[0]).toMatchObject({ code: C.MASSSTAB_ABWEICHUNG, abschnitt: 2, kmVon: 10.4, kmBis: 10.9 });
    expect(r.hinweise[0].abweichung).toBeCloseTo(1.5, 6);
  });

  it("une dérive lente, où aucun tronçon ne sort seul, est dite à part", () => {
    const r = eichung(linie([10.0, 10.2, 10.416, 10.65]), BILD); // 1 · 1,08 · 1,17 m par pixel
    expect(codes(r)).toEqual([C.MASSSTAB_UNEINHEITLICH]);
    expect(r.hinweise[0].abweichung).toBeCloseTo(0.17, 2);
  });
});

describe("⑤ ce qui sort de l'image", () => {
  it("un point est dans l'image, bords compris ; sans dimensions on ne sait pas", () => {
    expect(imBild({ x: 0, y: 600 }, BILD)).toBe(true);
    expect(imBild({ x: -0.1, y: 300 }, BILD)).toBe(false);
    expect(imBild({ x: 5, y: 5 }, null)).toBeNull();
    expect(eichung(GERADE).kmZuPunkt(12.5).imBild).toBeNull();
  });

  it("une ligne est coupée au bord, et dit de quel côté elle sort", () => {
    const s = linieKappen([{ x: -100, y: 300 }, { x: 1100, y: 300 }], BILD);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ anfangGekappt: true, endeGekappt: true });
    ort(s[0].punkte[0], 0, 300);
    ort(s[0].punkte[1], 1000, 300);
  });

  it("une ligne qui sort et rentre rend deux morceaux ; une ligne dehors n'en rend aucun", () => {
    const s = linieKappen([{ x: 100, y: 100 }, { x: 100, y: 700 }, { x: 300, y: 700 }, { x: 300, y: 100 }], BILD);
    expect(s.map((t) => [t.anfangGekappt, t.endeGekappt])).toEqual([[false, true], [true, false]]);
    ort(s[0].punkte[1], 100, 600);
    ort(s[1].punkte[0], 300, 600);
    expect(linieKappen([{ x: -50, y: -10 }, { x: 1200, y: -10 }], BILD)).toEqual([]);
    expect(linieKappen([{ x: 10, y: 10 }, { x: 20, y: 20 }], null)).toEqual([]);
  });

  it("le km d'un point de coupe est interpolé", () => {
    const s = linieKappen([{ x: 500, y: 300, km: 12.5 }, { x: 1500, y: 300, km: 13.5 }], BILD);
    expect(s[0].punkte[1].km).toBeCloseTo(13.0, 9);
  });
});

describe("⑥ les objets d'une feuille « warnsystem »", () => {
  const r = lageplanObjekte(blatt(), eichung(WEIT, BILD), { bild: BILD });
  const xVon = (km) => 100 + ((km - 11.8) / 1.4) * 800;

  it("huit objets, chacun avec son identifiant", () => {
    expect(r.fehler).toBeUndefined();
    expect(r.einheit).toBe(E);
    expect(einheit(BILD)).toBe(E);
    expect(r.objekte.map((o) => o.id)).toEqual([
      OBJEKT_ID.ARBEITSSTELLE, OBJEKT_ID.AS_LINKS, OBJEKT_ID.BEGINN_LINKS, OBJEKT_ID.AS_RECHTS, OBJEKT_ID.BEGINN_RECHTS,
      OBJEKT_ID.WARNGEBER_LINKS, OBJEKT_ID.ZENTRALE, OBJEKT_ID.WARNGEBER_RECHTS,
    ]);
  });

  it("la zone de chantier va de links.km à rechts.km, sur la voie", () => {
    const z = objekt(r, OBJEKT_ID.ARBEITSSTELLE);
    expect(z).toMatchObject({ kmVon: 12.4, kmBis: 12.6, meter: 200, sichtbar: true, gekappt: false, extrapoliert: false });
    expect(z.stuecke).toHaveLength(1);
    expect(z.stuecke[0].punkte[0].x).toBeCloseTo(xVon(12.4), 6);
    expect(z.stuecke[0].punkte[1].x).toBeCloseTo(xVon(12.6), 6);
    expect(z.stuecke[0].punkte[0].y).toBeCloseTo(300, 6);
  });

  it("chaque Annäherungsstrecke va du Beginn au bord de la zone, avec sa longueur, à côté de la voie", () => {
    const l = objekt(r, OBJEKT_ID.AS_LINKS);
    expect(l).toMatchObject({ seite: "links", meter: 560, kmVon: 11.84, kmBis: 12.4, sichtbar: true });
    expect(l.stuecke[0].punkte[0].x).toBeCloseTo(xVon(11.84), 6);
    expect(l.stuecke[0].punkte[1].x).toBeCloseTo(xVon(12.4), 6);
    expect(l.stuecke[0].punkte[0].y).toBeCloseTo(300 + 1.2 * E, 6);
    const d = objekt(r, OBJEKT_ID.AS_RECHTS);
    expect(d).toMatchObject({ seite: "rechts", meter: 560, kmVon: 13.16, kmBis: 12.6 });
  });

  it("le Beginn porte le sigle du déclenchement et se pose au-dessus de la voie, son ancre SUR la voie", () => {
    const b = objekt(r, OBJEKT_ID.BEGINN_LINKS);
    expect(b).toMatchObject({ art: "beginn", km: 11.84, kuerzel: "HFE", seite: "links", ausserhalb: false, sichtbar: true, verschoben: false });
    expect(b.anker.x).toBeCloseTo(xVon(11.84), 6);
    expect(b.anker.y).toBeCloseTo(300, 6);
    expect(b.x).toBeCloseTo(xVon(11.84), 6);
    expect(b.y).toBeCloseTo(300 - 2.2 * E, 6);
    const td = lageplanObjekte(blatt({ einschaltArt: "technisch" }), eichung(WEIT, BILD), { bild: BILD });
    expect(objekt(td, OBJEKT_ID.BEGINN_RECHTS).kuerzel).toBe("TD");
    expect(KUERZEL).toEqual({ handschalter: "HFE", technisch: "TD", posten: "Sipo" });
  });

  it("la table des sigles est restée celle de schema.js", () => {
    const quelle = fs.readFileSync(path.join(ORDNER, "schema.js"), "utf8");
    expect(quelle).toContain('const KUERZEL = Object.freeze({ handschalter: "HFE", technisch: "TD", posten: "Sipo" });');
  });

  it("un Warngeber à chaque bout de la zone, la centrale au milieu", () => {
    expect(objekt(r, OBJEKT_ID.WARNGEBER_LINKS)).toMatchObject({ art: "warngeber", km: 12.4, seite: "links" });
    expect(objekt(r, OBJEKT_ID.WARNGEBER_LINKS).anker.x).toBeCloseTo(xVon(12.4), 6);
    expect(objekt(r, OBJEKT_ID.WARNGEBER_RECHTS).anker.x).toBeCloseTo(xVon(12.6), 6);
    const zentrale = objekt(r, OBJEKT_ID.ZENTRALE);
    expect(zentrale.km).toBeCloseTo(12.5, 9);
    expect(zentrale.anker.x).toBeCloseTo(500, 6);
    expect(zentrale.y).toBeLessThan(300);
  });

  it("tout tient entre les points de référence : aucune alerte", () => expect(codes(r)).toEqual([]));

  it("un Beginn HORS du plan n'est pas inventé dans l'image : il est au bord, avec flèche et km", () => {
    const eng = lageplanObjekte(blatt(), eichung(GERADE, BILD), { bild: BILD });
    const l = objekt(eng, OBJEKT_ID.BEGINN_LINKS);
    expect(l).toMatchObject({ km: 11.84, ausserhalb: true, sichtbar: true, ausserhalbM: 160, kuerzel: "HFE" });
    ort(l.anker, 0, 300);                                           // là où la voie sort
    expect(l.randKm).toBeCloseTo(12.0, 9);
    expect(Math.abs(l.pfeil.winkel)).toBeCloseTo(Math.PI, 9);       // la flèche pointe vers la gauche
    ort(l, 2.4 * E, 300 - 2.2 * E);                                 // au bord, la place de la flèche et du km gardée
    const d = objekt(eng, OBJEKT_ID.BEGINN_RECHTS);
    expect(d).toMatchObject({ km: 13.16, ausserhalb: true, ausserhalbM: 160 });
    ort(d.anker, 1000, 300);
    expect(d.pfeil.winkel).toBeCloseTo(0, 9);
    expect(d.x).toBeCloseTo(1000 - 2.4 * E, 6);
    // L'Annäherungsstrecke s'arrête au bord, coupée ; sa longueur reste celle de la feuille.
    const as = objekt(eng, OBJEKT_ID.AS_LINKS);
    expect(as).toMatchObject({ meter: 560, gekappt: true, sichtbar: true });
    expect(as.stuecke[0].punkte[0].x).toBeCloseTo(0, 6);
    expect(eng.hinweise).toContainEqual({ code: C.BEGINN_AUSSERHALB, seite: "links", km: 11.84, sichtbar: true, ausserhalbM: 160 });
    expect(eng.hinweise).toContainEqual({ code: C.BEGINN_AUSSERHALB, seite: "rechts", km: 13.16, sichtbar: true, ausserhalbM: 160 });
  });

  it("ce qui dépasse les points de référence est dit, et dit « loin » quand c'est plus que la longueur calée", () => {
    const kurz = [{ x: 450, y: 300, km: 12.45 }, { x: 550, y: 300, km: 12.55 }]; // 100 m calés au milieu de la zone
    const o = lageplanObjekte(blatt(), eichung(kurz, BILD), { bild: BILD });
    const h = o.hinweise.find((x) => x.code === C.EXTRAPOLIERT);
    expect(h.weit).toBe(true);
    expect(h.maxM).toBe(450);                                         // du km 12,45 au bord gauche de l'image
    expect(objekt(o, OBJEKT_ID.WARNGEBER_LINKS)).toMatchObject({ extrapoliert: true });
    expect(objekt(o, OBJEKT_ID.ZENTRALE)).toMatchObject({ extrapoliert: false });
    // La zone se rend en trois morceaux : seul celui du milieu est calé.
    expect(objekt(o, OBJEKT_ID.ARBEITSSTELLE).stuecke.map((s) => s.extrapoliert)).toEqual([true, false, true]);
  });

  it("une zone entièrement hors de l'image : dite, et rien n'est posé dedans", () => {
    const fern = lageplanObjekte(blatt({ links: { km: 14.4, beginnKm: 13.84, annaeherungsstreckeM: 560 }, rechts: { km: 14.6, beginnKm: 15.16, annaeherungsstreckeM: 560 } }),
      eichung(GERADE, BILD), { bild: BILD });
    expect(objekt(fern, OBJEKT_ID.ARBEITSSTELLE)).toMatchObject({ sichtbar: false, ausserhalb: true, stuecke: [], x: null });
    expect(objekt(fern, OBJEKT_ID.ZENTRALE)).toMatchObject({ sichtbar: false, anker: null });
    expect(codes(fern)).toContain(C.ARBEITSSTELLE_AUSSERHALB);
    expect(codes(fern)).toContain(C.OBJEKT_NICHT_IM_BILD);
  });

  it("sur une voie coudée, les objets suivent la ligne brisée", () => {
    const o = lageplanObjekte(blatt({ links: { km: 10.2, beginnKm: 10.05, annaeherungsstreckeM: 150 }, rechts: { km: 10.65, beginnKm: 10.8, annaeherungsstreckeM: 150 } }),
      eichung(KNICK, BILD), { bild: BILD });
    const z = objekt(o, OBJEKT_ID.ARBEITSSTELLE);
    expect(z.stuecke[0].punkte.map((p) => [Math.round(p.x), Math.round(p.y)])).toEqual([[300, 500], [500, 500], [650, 300]]);
    expect(z.meter).toBe(450);
    const rechts = objekt(o, OBJEKT_ID.WARNGEBER_RECHTS);
    expect(rechts.anker.x).toBeCloseTo(650, 6);
    // au-dessus de la voie, perpendiculairement au tronçon montant (normale −0,8 ; −0,6)
    expect(rechts.x).toBeCloseTo(650 - 0.8 * 2.2 * E, 6);
    expect(rechts.y).toBeCloseTo(300 - 0.6 * 2.2 * E, 6);
  });

  it("sur une voie verticale, « au-dessus » veut dire à gauche", () => {
    const senkrecht = eichung([{ x: 500, y: 100, km: 12.3 }, { x: 500, y: 500, km: 12.7 }], BILD);
    const o = lageplanObjekte(blatt(), senkrecht, { bild: BILD });
    expect(objekt(o, OBJEKT_ID.ZENTRALE).x).toBeCloseTo(500 - 2.2 * E, 6);
    expect(objekt(o, OBJEKT_ID.ZENTRALE).y).toBeCloseTo(300, 6);
  });

  it("une donnée absente est un refus, jamais un dessin deviné", () => {
    const e = eichung(WEIT, BILD);
    expect(lageplanObjekte(blatt(), e, {}).fehler).toBe(C.BILD_FEHLT);
    expect(lageplanObjekte(blatt(), eichung([], BILD), { bild: BILD }).fehler).toBe(C.ZU_WENIG_PUNKTE);
    expect(lageplanObjekte(blatt(), null, { bild: BILD }).fehler).toBe(C.ZU_WENIG_PUNKTE);
    expect(lageplanObjekte(null, e, { bild: BILD }).fehler).toBe(C.BLATT_KM_FEHLT);
    expect(lageplanObjekte(blatt({ rechts: { km: 12.6, beginnKm: null, annaeherungsstreckeM: 560 } }), e, { bild: BILD }).fehler).toBe(C.BLATT_KM_FEHLT);
  });

  it("une feuille qui se contredit (longueur et km) est signalée, côté par côté", () => {
    const o = lageplanObjekte(blatt({ rechts: { km: 12.6, beginnKm: 13.16, annaeherungsstreckeM: 700 } }), eichung(WEIT, BILD), { bild: BILD });
    expect(o.hinweise).toContainEqual({ code: C.ANNAEHERUNG_PASST_NICHT, seite: "rechts" });
    expect(objekt(o, OBJEKT_ID.AS_RECHTS).meter).toBe(700);
  });

  it("un chantier ponctuel (les deux km égaux) est une marque, pas une ligne", () => {
    const o = lageplanObjekte(blatt({ links: { km: 12.5, beginnKm: 11.94, annaeherungsstreckeM: 560 }, rechts: { km: 12.5, beginnKm: 13.06, annaeherungsstreckeM: 560 } }),
      eichung(WEIT, BILD), { bild: BILD });
    expect(objekt(o, OBJEKT_ID.ARBEITSSTELLE)).toMatchObject({ punktfoermig: true, sichtbar: true, stuecke: [], meter: 0 });
    ort(objekt(o, OBJEKT_ID.ARBEITSSTELLE), 500, 300);
  });
});

describe("⑦ les objets d'un « postenplan »", () => {
  it("la zone, les deux Annäherungsstrecken, deux postes « Sipo » ; ni centrale ni Warngeber", () => {
    const r = lageplanObjekte(blatt({ blattArt: "postenplan", einschaltArt: "posten" }), eichung(WEIT, BILD), { bild: BILD });
    expect(r.objekte.map((o) => o.id)).toEqual([OBJEKT_ID.ARBEITSSTELLE, OBJEKT_ID.AS_LINKS, OBJEKT_ID.BEGINN_LINKS, OBJEKT_ID.AS_RECHTS, OBJEKT_ID.BEGINN_RECHTS]);
    expect(objekt(r, OBJEKT_ID.BEGINN_LINKS).kuerzel).toBe("Sipo");
    expect(objekt(r, OBJEKT_ID.BEGINN_RECHTS).kuerzel).toBe("Sipo");
    expect(r.objekte.some((o) => o.art === "warngeber" || o.art === "zentrale")).toBe(false);
  });

  it("un déclenchement non choisi : le symbole n'a pas de sigle, et c'est dit", () => {
    const r = lageplanObjekte(blatt({ einschaltArt: null }), eichung(WEIT, BILD), { bild: BILD });
    expect(objekt(r, OBJEKT_ID.BEGINN_LINKS).kuerzel).toBeNull();
    expect(codes(r)).toEqual([C.EINSCHALTUNG_FEHLT]);
  });

  it("une feuille sans blattArt connu ne reçoit ni centrale ni Warngeber", () => {
    const r = lageplanObjekte(blatt({ blattArt: undefined }), eichung(WEIT, BILD), { bild: BILD });
    expect(r.objekte).toHaveLength(5);
  });
});

describe("⑧ les décalages", () => {
  const e = eichung(WEIT, BILD);
  const frei = lageplanObjekte(blatt(), e, { bild: BILD });

  it("un objet déplacé bouge sur le dessin et GARDE son km et son ancre", () => {
    const r = lageplanObjekte(blatt(), e, { bild: BILD, versatz: { [OBJEKT_ID.ZENTRALE]: { dx: 30, dy: -50 } } });
    const vor = objekt(frei, OBJEKT_ID.ZENTRALE);
    const nach = objekt(r, OBJEKT_ID.ZENTRALE);
    expect(nach).toMatchObject({ verschoben: true, km: vor.km });
    expect(nach.x).toBeCloseTo(vor.x + 30, 9);
    expect(nach.y).toBeCloseTo(vor.y - 50, 9);
    expect(nach.anker).toEqual(vor.anker);
    expect(objekt(r, OBJEKT_ID.WARNGEBER_LINKS)).toEqual(objekt(frei, OBJEKT_ID.WARNGEBER_LINKS));
  });

  it("une ligne déplacée glisse tout entière ; ses km ne changent pas", () => {
    const r = lageplanObjekte(blatt(), e, { bild: BILD, versatz: { [OBJEKT_ID.AS_LINKS]: { dx: 0, dy: 40 } } });
    const vor = objekt(frei, OBJEKT_ID.AS_LINKS);
    const nach = objekt(r, OBJEKT_ID.AS_LINKS);
    expect(nach).toMatchObject({ verschoben: true, kmVon: 11.84, kmBis: 12.4, meter: 560 });
    expect(nach.stuecke[0].punkte.map((p) => p.y - 40)).toEqual(vor.stuecke[0].punkte.map((p) => p.y));
    expect(nach.stuecke[0].punkte.map((p) => p.km)).toEqual(vor.stuecke[0].punkte.map((p) => p.km));
    expect(nach.y).toBeCloseTo(vor.y + 40, 9);
  });

  it("la zone de chantier reste sur la voie : seule son étiquette se déplace", () => {
    const r = lageplanObjekte(blatt(), e, { bild: BILD, versatz: { [OBJEKT_ID.ARBEITSSTELLE]: { dx: 25, dy: -60 } } });
    const vor = objekt(frei, OBJEKT_ID.ARBEITSSTELLE);
    const nach = objekt(r, OBJEKT_ID.ARBEITSSTELLE);
    expect(nach.stuecke).toEqual(vor.stuecke);
    expect(nach).toMatchObject({ verschoben: true, kmVon: 12.4, kmBis: 12.6, meter: 200 });
    ort(nach, vor.x + 25, vor.y - 60);
  });

  it("l'écart latéral se règle par objet ou par sorte ; l'objet l'emporte", () => {
    const r = lageplanObjekte(blatt(), e, { bild: BILD, seitlich: { warngeber: -60, [OBJEKT_ID.WARNGEBER_RECHTS]: 90, annaeherung: 0 } });
    expect(objekt(r, OBJEKT_ID.WARNGEBER_LINKS).y).toBeCloseTo(360, 6);   // sous la voie
    expect(objekt(r, OBJEKT_ID.WARNGEBER_RECHTS).y).toBeCloseTo(210, 6);  // au-dessus
    expect(objekt(r, OBJEKT_ID.AS_LINKS).stuecke[0].punkte[0].y).toBeCloseTo(300, 6);
    expect(objekt(r, OBJEKT_ID.WARNGEBER_LINKS).anker.y).toBeCloseTo(300, 6);
    expect(objekt(r, OBJEKT_ID.ZENTRALE).y).toBeCloseTo(300 - 2.2 * E, 6);
  });

  it("un décalage nul ou illisible ne compte pas comme un déplacement", () => {
    const r = lageplanObjekte(blatt(), e, { bild: BILD, versatz: { [OBJEKT_ID.ZENTRALE]: { dx: 0, dy: 0 }, [OBJEKT_ID.BEGINN_LINKS]: { dx: "3" } } });
    expect(r.objekte.some((o) => o.verschoben)).toBe(false);
  });
});

describe("⑨ le dessin du planificateur", () => {
  it("un dessin vide ; poser un point, avec ou sans km, sans rien muter", () => {
    const leer = leereZeichnung(7);
    expect(leer).toEqual({ referenzen: [], versatz: {}, seite: 7 });
    const eins = referenzSetzen(leer, { x: 200, y: 300, km: 12.2 });
    const zwei = referenzSetzen(eins, { x: 800, y: 300 });
    expect(leer.referenzen).toEqual([]);
    expect(eins.referenzen).toEqual([{ x: 200, y: 300, km: 12.2 }]);
    expect(zwei.referenzen[1]).toEqual({ x: 800, y: 300, km: null });
    expect(zwei.seite).toBe(7);
    expect(referenzSetzen(undefined, { x: 1, y: 2, km: 3 }).referenzen).toHaveLength(1);
  });

  it("poser est refusé : sans place, km illisible, km déjà pris deux fois", () => {
    const z = referenzSetzen(leereZeichnung(), GERADE[0]);
    expect(referenzSetzen(z, { x: 1 }).fehler).toBe(C.PUNKT_UNGUELTIG);
    expect(referenzSetzen(z, { x: 1, y: 2, km: "12" }).fehler).toBe(C.KM_UNGUELTIG);
    // 17.11.2026 : le même km se pose DEUX fois (un changement de rangée, que le calage vérifie), jamais trois.
    const zwei = referenzSetzen(z, { x: 1, y: 2, km: 12.2 });
    expect(zwei.referenzen.map((r) => r.km)).toEqual([12.2, 12.2]);
    expect(referenzSetzen(zwei, { x: 5, y: 9, km: 12.2 })).toEqual({ fehler: C.KM_DOPPELT, km: 12.2 });
    // deux points au même km sans rangée de part et d'autre : le calage le refuse, comme avant
    expect(eichung(zwei.referenzen, BILD)).toMatchObject({ fehler: C.KM_DOPPELT, km: 12.2 });
  });

  it("changer le km ou la place d'un point ; retirer un point", () => {
    let z = referenzSetzen(referenzSetzen(leereZeichnung(), GERADE[0]), { x: 800, y: 300 });
    z = referenzAendern(z, 1, { km: 12.8 });
    expect(z.referenzen).toEqual(GERADE);
    expect(referenzAendern(z, 0, { x: 210, y: 305 }).referenzen[0]).toEqual({ x: 210, y: 305, km: 12.2 });
    expect(referenzAendern(z, 1, { km: 12.2 }).referenzen.map((r) => r.km)).toEqual([12.2, 12.2]);
    const drei = referenzSetzen(referenzAendern(z, 1, { km: 12.2 }), { x: 400, y: 600, km: 13 });
    expect(referenzAendern(drei, 2, { km: 12.2 })).toEqual({ fehler: C.KM_DOPPELT, km: 12.2 });
    expect(referenzAendern(z, 1, { km: null }).referenzen[1].km).toBeNull();
    expect(referenzAendern(z, 5, { km: 1 }).fehler).toBe(C.PUNKT_UNBEKANNT);
    expect(referenzAendern(z, 0, { x: Infinity }).fehler).toBe(C.PUNKT_UNGUELTIG);
    expect(referenzEntfernen(z, 0).referenzen).toEqual([GERADE[1]]);
    expect(referenzEntfernen(z, 2).fehler).toBe(C.PUNKT_UNBEKANNT);
    expect(z.referenzen).toEqual(GERADE);
  });

  it("déplacer un objet : l'écart est total, un écart nul le remet en place", () => {
    const z = objektVerschieben(leereZeichnung(), OBJEKT_ID.ZENTRALE, { dx: 10, dy: -5 });
    expect(z.versatz).toEqual({ zentrale: { dx: 10, dy: -5 } });
    expect(objektVerschieben(z, OBJEKT_ID.ZENTRALE, { dx: 12, dy: 0 }).versatz).toEqual({ zentrale: { dx: 12, dy: 0 } });
    expect(objektZuruecksetzen(z, OBJEKT_ID.ZENTRALE).versatz).toEqual({});
    expect(objektVerschieben(z, "gibt_es_nicht", { dx: 1, dy: 1 }).fehler).toBe(C.OBJEKT_UNBEKANNT);
    expect(objektVerschieben(z, OBJEKT_ID.ZENTRALE, { dx: 1 }).fehler).toBe(C.VERSATZ_UNGUELTIG);
    expect(z.versatz).toEqual({ zentrale: { dx: 10, dy: -5 } });
  });

  it("changer de page repart d'un dessin vide ; la même page ne perd rien", () => {
    const z = { ...referenzSetzen(leereZeichnung(7), GERADE[0]), versatz: { zentrale: { dx: 1, dy: 1 } } };
    expect(seiteWaehlen(z, 7).referenzen).toHaveLength(1);
    expect(seiteWaehlen(z, 8)).toEqual({ referenzen: [], versatz: {}, seite: 8 });
  });

  it("l'image rendue à une autre largeur : les points et les décalages suivent", () => {
    const z = { referenzen: GERADE, versatz: { zentrale: { dx: 10, dy: -20 } }, seite: 7, bild: BILD };
    const gross = zeichnungAnpassen(z, { breite: 2000, hoehe: 1200 });
    expect(gross.referenzen).toEqual([{ x: 400, y: 600, km: 12.2 }, { x: 1600, y: 600, km: 12.8 }]);
    expect(gross.versatz).toEqual({ zentrale: { dx: 20, dy: -40 } });
    expect(gross.bild).toEqual({ breite: 2000, hoehe: 1200 });
    // Sans dimensions gardées, les points sont pris pour ceux de cette image-ci.
    expect(zeichnungAnpassen({ referenzen: GERADE }, BILD)).toMatchObject({ referenzen: GERADE, versatz: {}, bild: BILD });
    expect(zeichnungAnpassen(z, BILD).referenzen).toEqual(GERADE);
  });

  it("une image d'une autre forme (autre page, page tournée) est refusée : rien n'est étiré", () => {
    const z = { referenzen: GERADE, versatz: {}, seite: 7, bild: BILD };
    expect(zeichnungAnpassen(z, { breite: 600, hoehe: 1000 }).fehler).toBe(C.BILD_ANDERES_FORMAT);
    expect(zeichnungAnpassen(z, {}).fehler).toBe(C.BILD_FEHLT);
    expect(zeichnen(blatt(), z, { breite: 600, hoehe: 1000 })).toMatchObject({ fehler: C.BILD_ANDERES_FORMAT, zeichnung: null, objekte: [] });
  });

  it("zeichnen() rend tout d'un coup : dessin, calage, objets, alertes", () => {
    const z = { referenzen: GERADE, versatz: { [OBJEKT_ID.BEGINN_LINKS]: { dx: 15, dy: 0 } }, seite: 7 };
    const r = zeichnen(blatt(), z, BILD);
    expect(r.fehler).toBeNull();
    expect(r.objekte).toHaveLength(8);
    expect(r.zeichnung.bild).toEqual(BILD);
    expect(codes(r)).toEqual([C.MASSSTAB_UNGEPRUEFT, C.BEGINN_AUSSERHALB, C.BEGINN_AUSSERHALB, C.EXTRAPOLIERT]);
    expect(objekt(r, OBJEKT_ID.BEGINN_LINKS)).toMatchObject({ verschoben: true, km: 11.84 });
    expect(objekt(r, OBJEKT_ID.BEGINN_LINKS).x).toBeCloseTo(2.4 * E + 15, 6);
    // Le même dessin sur l'image deux fois plus grande : tout est au double.
    const doppelt = zeichnen(blatt(), r.zeichnung, { breite: 2000, hoehe: 1200 });
    ort(objekt(doppelt, OBJEKT_ID.ZENTRALE).anker, 1000, 600);
  });

  it("zeichnen() sans calage rend le dessin et dit ce qui manque ; sans feuille, le calage reste", () => {
    const vor = zeichnen(blatt(), leereZeichnung(7), BILD);
    expect(vor).toMatchObject({ fehler: C.ZU_WENIG_PUNKTE, eichung: null, objekte: [] });
    expect(vor.zeichnung.referenzen).toEqual([]);
    const ohneBlatt = zeichnen(null, { referenzen: GERADE }, BILD);
    expect(ohneBlatt.fehler).toBe(C.BLATT_KM_FEHLT);
    ort(ohneBlatt.eichung.kmZuPunkt(12.5), 500, 300);
    expect(zeichnen(blatt(), null, null).fehler).toBe(C.BILD_FEHLT);
  });
});

describe("⑩ les petits calculs", () => {
  it("lire un km saisi", () => {
    expect(kmLesen("12,345")).toBe(12.345);
    expect(kmLesen(" km 12.3 ")).toBe(12.3);
    expect(kmLesen("7")).toBe(7);
    expect(kmLesen(4.5)).toBe(4.5);
    for (const t of ["", "12,3,4", "zwölf", "12,3 + 45", null, undefined, NaN]) expect(kmLesen(t)).toBeNull();
  });

  it("un km lu sur l'image n'est jamais plus fin que ce que vaut un pixel", () => {
    expect(kmGerundet(12.3456, 0.84)).toEqual({ km: 12.346, schrittM: 1, stellen: 3 });
    expect(kmGerundet(12.3456, 3.2)).toEqual({ km: 12.35, schrittM: 10, stellen: 2 });
    expect(kmGerundet(12.3456, 40)).toEqual({ km: 12.3, schrittM: 100, stellen: 1 });
    expect(kmGerundet(12.3456, 0.02).schrittM).toBe(1);
    expect(kmGerundet(12.3, 0)).toBeNull();
    expect(kmGerundet(NaN, 1)).toBeNull();
  });

  it("la taille de l'image rendue suit la rotation de la page", () => {
    expect(seitenMass(595, 842, 0, 1190)).toEqual({ breite: 1190, hoehe: 1684, massstab: 2, drehung: 0 });
    expect(seitenMass(595, 842, 90, 842)).toEqual({ breite: 842, hoehe: 595, massstab: 1, drehung: 90 });
    expect(seitenMass(595, 842, 270, 1684)).toMatchObject({ breite: 1684, hoehe: 1190, drehung: 270 });
    expect(seitenMass(595, 842, 180, 595)).toMatchObject({ breite: 595, hoehe: 842, drehung: 180 });
    expect(seitenMass(595, 842, -90, 842)).toMatchObject({ hoehe: 595, drehung: 270 });
    expect(seitenMass(595, 842, undefined, 595)).toMatchObject({ hoehe: 842, drehung: 0 });
  });

  it("une largeur absurde ou une page sans dimensions sont refusées", () => {
    expect(seitenMass(595, 842, 0, 0).fehler).toBe(C.ZIELBREITE_UNGUELTIG);
    expect(seitenMass(595, 842, 0, ZIELBREITE_MAX + 1).fehler).toBe(C.ZIELBREITE_UNGUELTIG);
    expect(seitenMass(595, 842, 0, "800").fehler).toBe(C.ZIELBREITE_UNGUELTIG);
    expect(seitenMass(0, 842, 0, 800).fehler).toBe(C.BILD_FEHLT);
  });
});

// Le canvas de Node vient avec pdf.js (dépendance facultative) : sans lui,
// le rendu ne se joue pas ici et les bancs qui en dépendent sont sautés.
const LEINWAND_PAKET = "@napi-rs/canvas";
const leinwandLib = await import(/* @vite-ignore */ LEINWAND_PAKET).catch(() => null);
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

describe("⑪ la page du PDF rendue en image", () => {
  /** Deux pages A4 ; la seconde est mise en paysage par une ROTATION de 90°
   *  et porte un pavé noir au coin (0, 0) de son espace non tourné. */
  async function pdf() {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const plan = doc.addPage([595, 842]);
    plan.setRotation(degrees(90));
    plan.drawRectangle({ x: 0, y: 0, width: 100, height: 60, color: rgb(0, 0, 0) });
    plan.drawLine({ start: { x: 300, y: 50 }, end: { x: 300, y: 800 }, thickness: 4, color: rgb(0, 0, 0) });
    return doc.save();
  }
  const leinwand = leinwandLib ? (b, h) => leinwandLib.createCanvas(b, h) : null;

  it.skipIf(!leinwand)("la rotation de la page est respectée : l'image est en paysage, le pavé en haut à gauche", async () => {
    const bytes = await pdf();
    const r = await lageplanSeite(pdfjs, bytes, 2, 842, { leinwand });
    expect(r).toMatchObject({ breite: 842, hoehe: 595, drehung: 90, massstab: 1, seite: 2 });
    expect(r.bild.startsWith("data:image/png;base64,")).toBe(true);
    const img = await leinwandLib.loadImage(Buffer.from(r.bild.split(",")[1], "base64"));
    expect([img.width, img.height]).toEqual([842, 595]);
    const g = leinwandLib.createCanvas(img.width, img.height).getContext("2d");
    g.drawImage(img, 0, 0);
    const pixel = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data).slice(0, 3);
    expect(pixel(10, 10)).toEqual([0, 0, 0]);               // le pavé
    expect(pixel(832, 585)).toEqual([255, 255, 255]);       // le coin opposé
    expect(pixel(400, 300)).toEqual([0, 0, 0]);             // le trait, vertical dans la page, horizontal à l'image
    expect(pixel(400, 280)).toEqual([255, 255, 255]);
    // Les octets donnés ne sont pas consommés : un second rendu marche.
    expect(bytes.length).toBeGreaterThan(500);
    expect(await lageplanSeite(pdfjs, bytes, 1, 300, { leinwand })).toMatchObject({ breite: 300, hoehe: 425, drehung: 0, seite: 1 });
  });

  it.skipIf(!leinwand)("un ArrayBuffer se lit aussi, et reste lisible ensuite", async () => {
    const bytes = await pdf();
    const puffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    expect(await lageplanSeite(pdfjs, puffer, 2, 421, { leinwand })).toMatchObject({ breite: 421, hoehe: 298 });
    expect(puffer.byteLength).toBe(bytes.length);
  });

  it.skipIf(!leinwand)("page inconnue, largeur absurde, fichier vide, fichier illisible : un refus, jamais une image", async () => {
    const bytes = await pdf();
    expect(await lageplanSeite(pdfjs, bytes, 3, 800, { leinwand })).toEqual({ fehler: C.SEITE_UNBEKANNT, seiten: 2 });
    expect(await lageplanSeite(pdfjs, bytes, 1.5, 800, { leinwand })).toMatchObject({ fehler: C.SEITE_UNBEKANNT });
    expect(await lageplanSeite(pdfjs, bytes, 1, 99999, { leinwand })).toEqual({ fehler: C.ZIELBREITE_UNGUELTIG });
    expect(await lageplanSeite(pdfjs, new Uint8Array(0), 1, 800, { leinwand })).toEqual({ fehler: C.DATEI_LEER });
    expect(await lageplanSeite(pdfjs, null, 1, 800, { leinwand })).toEqual({ fehler: C.DATEI_LEER });
    expect(await lageplanSeite(pdfjs, new Uint8Array([1, 2, 3, 4]), 1, 800, { leinwand })).toMatchObject({ fehler: C.PDF_UNLESBAR });
  });

  it("sans canvas (Node, sans fabrique donnée) : refus dit, pas d'exception", async () => {
    expect(typeof document).toBe("undefined");
    expect(await lageplanSeite(pdfjs, new Uint8Array([1]), 1, 800)).toEqual({ fehler: C.LEINWAND_FEHLT });
  });
});

describe("⑫ l'écran se peint", () => {
  const malen = (props) => renderToStaticMarkup(createElement(SCHIRM.default, { bild: "data:image/png;base64,AAAA", breite: 1000, hoehe: 600, blatt: blatt(), onZeichnung: () => {}, ...props }));

  it("sans image : il le dit et ne tombe pas", () => {
    for (const props of [{ bild: null }, { bild: "", zeichnung: undefined }, { breite: 0 }, { blatt: null, bild: null, zeichnung: null }]) {
      const html = malen(props);
      expect(html).toContain('data-anker="projektierung-lageplan"');
      expect(html).toContain("Kein Lageplan vorhanden.");
      expect(html).not.toContain("<svg");
    }
  });

  it("avec l'image et sans point : l'image, le SVG à ses dimensions, la consigne, le clic qui pose un point", () => {
    const html = malen({ zeichnung: leereZeichnung(7) });
    expect(html).toContain('<img src="data:image/png;base64,AAAA"');
    expect(html).toContain('viewBox="0 0 1000 600"');
    expect(html).toContain("Für die Eichung fehlen Referenzpunkte");
    expect(html).toMatch(/data-anker="projektierung-lageplan-klick"[^>]*checked/);
    expect(html).not.toContain('data-anker="projektierung-lageplan-objekte"');
  });

  it("calé : les huit objets, leur km, le Beginn hors du plan au bord, la liste des points", () => {
    const html = malen({ zeichnung: { referenzen: [...GERADE, { x: 400, y: 100, km: null }], versatz: { zentrale: { dx: 0, dy: -30 } }, seite: 7 } });
    for (const id of Object.values(OBJEKT_ID)) expect(html).toContain(`data-anker="projektierung-lageplan-objekt-${id}"`);
    expect(html).toContain("km 11,840");
    expect(html).toContain("km 13,160");
    expect(html).toContain(">HFE<");
    expect(html).toContain("560 m");
    expect(html).toContain("am Bildrand, außerhalb des Bildes etwa 160 m");
    expect(html).toContain("Der Beginn der Annäherungsstrecke liegt außerhalb des Bildes.");
    expect(html).toContain("Mit zwei Punkten ist der Maßstab nicht geprüft.");
    expect(html).toContain("Verschobene Objekte behalten ihren Kilometer");
    expect(html).toContain('data-anker="projektierung-lageplan-zurueck-zentrale"');
    expect(html).toContain('data-anker="projektierung-lageplan-referenz-2"');
    expect(html).toContain('data-anker="projektierung-lageplan-km-0"');
    expect(html).toContain('value="12,200"');
    expect(html).toContain("Kilometer fehlt");
    expect(html).toContain("3 · km ?");
    // Le km du point sans km est proposé d'après le calage, arrondi au mètre (1 m par pixel).
    expect(html).toContain('placeholder="≈ 12,400"');
    // Une fois calé, un clic ne pose plus de point sans qu'on le demande.
    expect(html).not.toMatch(/data-anker="projektierung-lageplan-klick"[^>]*checked/);
  });

  it("un postenplan : le sigle Sipo, ni centrale ni Warngeber", () => {
    const html = malen({ blatt: blatt({ blattArt: "postenplan", einschaltArt: "posten" }), zeichnung: { referenzen: WEIT, versatz: {}, seite: 7 } });
    expect(html).toContain(">Sipo<");
    expect(html).not.toContain("projektierung-lageplan-objekt-zentrale");
    expect(html).not.toContain("projektierung-lageplan-objekt-warngeber_links");
  });

  it("un calage refusé ou douteux : la phrase, et les points restent visibles", () => {
    const doppelt = malen({ zeichnung: { referenzen: [GERADE[0], { x: 600, y: 300, km: 12.2 }], versatz: {}, seite: 7 } });
    expect(doppelt).toContain("Zwei Referenzpunkte tragen denselben Kilometer.");
    expect(doppelt).toContain('data-anker="projektierung-lageplan-referenz-1"');
    expect(doppelt).not.toContain("projektierung-lageplan-objekt-arbeitsstelle");
    const zweifel = malen({ zeichnung: { referenzen: [{ x: 100, y: 300, km: 12.0 }, { x: 300, y: 300, km: 12.2 }, { x: 500, y: 300, km: 12.44 }], versatz: {}, seite: 7 } });
    expect(zweifel).toContain("Die Eichung ist zweifelhaft.");
    expect(zweifel).toContain("km 12,000 – 12,200 · 20 %");
    expect(zweifel).toContain("projektierung-lageplan-objekt-arbeitsstelle");
  });

  it("nurLesen : le dessin, sans saisie ni bouton (sauf les deux gestes de taille, qui ne changent rien au dessin)", () => {
    const html = malen({ nurLesen: true, zeichnung: { referenzen: GERADE, versatz: { zentrale: { dx: 5, dy: 5 } }, seite: 7 } });
    expect(html).toContain("projektierung-lageplan-objekt-zentrale");
    expect(html).toContain("12,200");
    expect(html).not.toContain("<input");
    expect([...html.matchAll(/<button[^>]*data-anker="([^"]+)"/g)].map((m) => m[1])).toEqual(["projektierung-lageplan-kleiner", "projektierung-lageplan-groesser"]);
    expect((html.match(/<button/g) || []).length).toBe(2);
    expect(html).not.toContain("cursor:grab");
    expect(malen({ zeichnung: { referenzen: GERADE, versatz: {}, seite: 7 } })).toContain("cursor:grab");
  });

  it("le refus de lageplanSeite(), passé par `fehler`, a sa phrase à l'écran", () => {
    expect(malen({ bild: null, fehler: C.SEITE_UNBEKANNT })).toContain("Diese Seite gibt es im Sicherungsplan nicht.");
    expect(malen({ bild: null, fehler: "gibt_es_nicht" })).toContain("Hinweis ohne Beschreibung");
  });

  it("une image d'une autre forme que celle du dessin : dit, avec le bouton pour repartir de zéro", () => {
    const html = malen({ breite: 600, hoehe: 1000, zeichnung: { referenzen: GERADE, versatz: {}, seite: 7, bild: BILD } });
    expect(html).toContain("Die Zeichnung gehört zu einem Bild mit anderem Seitenverhältnis");
    expect(html).toContain('data-anker="projektierung-lageplan-neu"');
  });
});

describe("⑬ chaque code a sa phrase à l'écran", () => {
  const jsx = fs.readFileSync(path.join(ORDNER, "components", "LageplanZeichnung.jsx"), "utf8");
  const logik = ["lageplan.js", "lageplanBild.js"].map((f) => fs.readFileSync(path.join(ORDNER, f), "utf8")).join("\n");

  it("tout code de LAGEPLAN_CODE a sa phrase dans l'écran du dessin", () => {
    const ohne = Object.keys(C).filter((k) => !new RegExp(`\\[C\\.${k}\\]: "[^"]{10,}"`).test(jsx));
    expect(ohne).toEqual([]);
    expect(Object.keys(C).length).toBeGreaterThan(20);
    expect(new Set(Object.values(C)).size).toBe(Object.keys(C).length);
  });

  it("la logique n'écrit aucun code en clair : tous sortent de la table (banc de l'écran, ②)", () => {
    // schirm.test.js exige une phrase dans HINWEIS_TEXT pour tout code écrit en
    // clair dans le dossier ; ceux du dessin ont la leur ici, juste au-dessus.
    expect([...logik.matchAll(/(?:melden\(|code: |fehler: |hinweise\.push\()"([a-z0-9_]+)"/g)].map((m) => m[1])).toEqual([]);
  });

  it("la logique ne porte aucun texte d'écran", () => {
    const champs = [...logik.matchAll(/(?:label|titel|text|hinweis|grund|wort|kurz|desc)\s*:\s*"([^"]{3,})"/g)].map((m) => m[1]);
    const dictionnaire = [...logik.matchAll(/^\s*[a-z_]+:\s*"([^"]{3,})",?\s*$/gm)].map((m) => m[1]);
    expect([...champs, ...dictionnaire].filter((t) => /^[A-ZÄÖÜ]/.test(t))).toEqual([]);
  });
});

// ⑭ les objets libres (palette et pose automatique) : poser, déplacer, retirer, régénérer.
import { FREI_ARTEN, autoObjekteErsetzen, freieObjekte, freiesObjektEntfernen, freiesObjektSetzen, freiesObjektVerschieben } from "../lageplan.js";

describe("⑭ les objets libres du dessin", () => {
  const leer = { referenzen: [], versatz: {}, seite: 1 };
  it("poser, déplacer (le km reste), retirer ; rien n'est muté", () => {
    const a = freiesObjektSetzen(leer, { id: "m1", art: "handschalter", x: 10, y: 20, km: 12.3 });
    expect(leer.objekte).toBeUndefined();
    expect(freieObjekte(a)).toEqual([{ id: "m1", art: "handschalter", x: 10, y: 20, km: 12.3, auto: false, anker: null }]);
    const b = freiesObjektVerschieben(a, "m1", { x: 50, y: 60 });
    expect(freieObjekte(b)[0]).toMatchObject({ x: 50, y: 60, km: 12.3, verschoben: true });
    expect(freieObjekte(freiesObjektEntfernen(b, "m1"))).toEqual([]);
    expect(freiesObjektSetzen(leer, { id: "x", art: "inconnu", x: 1, y: 1 })).toEqual({ fehler: C.FREI_UNGUELTIG });
    expect(freiesObjektVerschieben(a, "nix", { x: 1, y: 1 })).toEqual({ fehler: C.FREI_UNBEKANNT });
    expect(freiesObjektEntfernen(a, "nix")).toEqual({ fehler: C.FREI_UNBEKANNT });
    expect(FREI_ARTEN).toContain("posten_hfe");
  });
  it("la régénération remplace l'automatique et garde le manuel", () => {
    const a = freiesObjektSetzen(leer, { id: "m1", art: "zentrale", x: 1, y: 2 });
    const b = autoObjekteErsetzen(a, [{ id: "hs_0_A", art: "handschalter", x: 5, y: 5 }, { id: "alt", art: "warngeber", x: 9, y: 9 }]);
    const c = autoObjekteErsetzen(b, [{ id: "hs_0_A", art: "handschalter", x: 7, y: 7 }]);
    expect(freieObjekte(c).map((o) => [o.id, o.auto, o.x])).toEqual([["m1", false, 1], ["hs_0_A", true, 7]]);
    expect(autoObjekteErsetzen(a, [{ id: "", art: "handschalter", x: 1, y: 1 }])).toEqual({ fehler: C.FREI_UNGUELTIG });
  });
});
