// Le plan de voies dessiné en DEUX RANGÉES (17.11.2026) : la voie finit à droite de la rangée du haut et reprend,
// au même km, à gauche de la rangée du bas. Devant le plan du propriétaire, tout ce qui venait après le km du
// changement de rangée s'entassait au bord droit. Données inventées.
import { describe, expect, it } from "vitest";
import { LAGEPLAN_CODE as C, eichung, linieKappen, referenzSetzen, leereZeichnung, zeichnen } from "../lageplan.js";
import { planen } from "../logic.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";

const BILD = { breite: 1600, hoehe: 960 };
// rangée du haut : km 10 → 12, y = 240 ; rangée du bas : km 12 → 14, y = 750 ; 2 m par pixel... (1000 m = 700 px)
const OBEN = [{ x: 100, y: 240, km: 10 }, { x: 1500, y: 240, km: 12 }];
const UNTEN = [{ x: 100, y: 750, km: 12 }, { x: 1500, y: 750, km: 14 }];
const ZWEI = [...OBEN, ...UNTEN];

describe("① le calage d'un plan en deux rangées", () => {
  it("le même km à deux endroits écartés = changement de rangée ; l'ordre des clics n'y change rien", () => {
    for (const liste of [ZWEI, [UNTEN[1], OBEN[1], UNTEN[0], OBEN[0]], [UNTEN[0], OBEN[1], OBEN[0], UNTEN[1]]]) {
      const e = eichung(liste, BILD);
      expect(e.fehler).toBeUndefined();
      expect(e.zeilen.map((z) => z.map((p) => [p.x, p.y, p.km]))).toEqual([[[100, 240, 10], [1500, 240, 12]], [[100, 750, 12], [1500, 750, 14]]]);
      expect(e.abschnitte.map((a) => Boolean(a.sprung))).toEqual([false, true, false]);
      expect([e.kmVon, e.kmBis, e.meter]).toEqual([10, 14, 4000]);
      // l'échelle se mesure sur les rangées seules : le retour à la ligne ne compte pas
      expect(e.laengePx).toBe(2800);
      expect(e.hinweise.some((h) => /massstab_abweichung|massstab_uneinheitlich/.test(h.code))).toBe(false);
    }
  });
  it("km → point : chaque km tombe sur SA rangée ; le km du changement finit la rangée du haut", () => {
    const e = eichung(ZWEI, BILD);
    expect(e.kmZuPunkt(11)).toMatchObject({ x: 800, y: 240 });
    expect(e.kmZuPunkt(13)).toMatchObject({ x: 800, y: 750 });
    expect(e.kmZuPunkt(12)).toMatchObject({ x: 1500, y: 240 });
    expect(e.kmZuPunkt(12.001).y).toBe(750);
    expect(e.kmZuPunkt(12.001).x).toBeCloseTo(100.7, 6);
    // la normale reste celle de la rangée : pas de bissectrice vers l'autre rangée
    expect(e.normaleBei(12)).toMatchObject({ nx: 0, ny: -1 });
  });
  it("point → km : un clic sur la rangée du bas donne un km de la rangée du bas", () => {
    const e = eichung(ZWEI, BILD);
    expect(e.punktZuKm({ x: 800, y: 760 }).km).toBeCloseTo(13, 9);
    expect(e.punktZuKm({ x: 800, y: 250 }).km).toBeCloseTo(11, 9);
  });
  it("un chemin qui passe d'une rangée à l'autre se coupe : rien ne se trace entre les deux rangées", () => {
    const e = eichung(ZWEI, BILD);
    const weg = e.pfad(11, 13);
    expect(weg.map((p) => [p.x, p.y, p.km, Boolean(p.sprung)])).toEqual([[800, 240, 11, false], [1500, 240, 12, false], [100, 750, 12, true], [800, 750, 13, false]]);
    const stuecke = linieKappen(weg, BILD);
    expect(stuecke.map((s) => s.punkte.map((p) => [p.x, p.y]))).toEqual([[[800, 240], [1500, 240]], [[100, 750], [800, 750]]]);
    // dans l'autre sens : la coupure reste entre les deux rangées
    expect(linieKappen(e.pfad(13, 11), BILD).map((s) => s.punkte.map((p) => [p.x, p.y]))).toEqual([[[800, 750], [100, 750]], [[1500, 240], [800, 240]]]);
    // un chemin qui part du km du changement part de la rangée du bas ; un chemin qui y finit, finit en haut
    expect(e.pfad(12, 13).map((p) => [p.x, p.y])).toEqual([[100, 750], [800, 750]]);
    expect(e.pfad(11, 12).map((p) => [p.x, p.y])).toEqual([[800, 240], [1500, 240]]);
  });
  it("le dessin entier : la zone et les Annäherungsstrecken d'une feuille se tracent en morceaux, aucun en travers", () => {
    const blatt = planen(siplaModell(schulfall())).blaetter[0];
    const kms = [blatt.links, blatt.rechts].flatMap((s) => (s ? [s.beginnKm, s.kmVon, s.kmBis] : [])).filter((k) => typeof k === "number");
    const von = Math.min(...kms, blatt.kmKlein ?? Infinity); const bis = Math.max(...kms, blatt.kmGross ?? -Infinity);
    const mitte = (von + bis) / 2;
    const refs = [{ x: 100, y: 240, km: von - 0.2 }, { x: 1500, y: 240, km: mitte }, { x: 100, y: 750, km: mitte }, { x: 1500, y: 750, km: bis + 0.2 }];
    const r = zeichnen(blatt, { referenzen: refs, versatz: {}, seite: 1 }, BILD);
    expect(r.fehler).toBeNull();
    const linien = r.objekte.filter((o) => Array.isArray(o.stuecke));
    expect(linien.length).toBeGreaterThan(0);
    for (const o of linien) for (const s of o.stuecke) for (let i = 0; i + 1 < s.punkte.length; i += 1) {
      // aucun trait ne descend d'une rangée à l'autre
      expect(Math.abs(s.punkte[i + 1].y - s.punkte[i].y)).toBeLessThan(200);
    }
    expect(linien.some((o) => o.stuecke.length >= 2)).toBe(true);
  });
});

describe("② jamais une faute de saisie prise pour un plan en rangées", () => {
  it("deux points au même km sur la même ligne : refusé", () => {
    expect(eichung([{ x: 100, y: 300, km: 10 }, { x: 600, y: 300, km: 11 }, { x: 900, y: 300, km: 11 }, { x: 1500, y: 300, km: 13 }], BILD)).toMatchObject({ fehler: C.KM_DOPPELT, km: 11 });
  });
  it("le même km sans point avant ou sans point après : refusé (une rangée a besoin de deux points)", () => {
    expect(eichung([OBEN[1], UNTEN[0], UNTEN[1]], BILD)).toMatchObject({ fehler: C.KM_DOPPELT, km: 12 });
    expect(eichung([OBEN[0], OBEN[1], UNTEN[0]], BILD)).toMatchObject({ fehler: C.KM_DOPPELT, km: 12 });
  });
  it("deux rangées qui iraient en sens contraires : refusé", () => {
    expect(eichung([OBEN[0], OBEN[1], { x: 1500, y: 750, km: 12 }, { x: 100, y: 750, km: 14 }], BILD).fehler).toBe(C.KM_DOPPELT);
  });
  it("le même km trois fois : refusé à la saisie", () => {
    let z = leereZeichnung(1);
    for (const p of ZWEI) z = referenzSetzen(z, p);
    expect(z.referenzen).toHaveLength(4);
    expect(referenzSetzen(z, { x: 700, y: 500, km: 12 })).toEqual({ fehler: C.KM_DOPPELT, km: 12 });
  });
  it("un plan d'un seul tenant : le calage est celui d'avant, une seule rangée", () => {
    const e = eichung([{ x: 100, y: 300, km: 10 }, { x: 800, y: 300, km: 11 }, { x: 1500, y: 300, km: 12 }], BILD);
    expect(e.zeilen).toEqual([e.punkte]);
    expect(e.punkte.every((p) => !("zeile" in p))).toBe(true);
    expect(e.abschnitte.some((a) => a.sprung)).toBe(false);
    expect(e.pfad(10.5, 11.5).map((p) => [p.x, p.y, p.km])).toEqual([[450, 300, 10.5], [800, 300, 11], [1150, 300, 11.5]]);
  });
});
