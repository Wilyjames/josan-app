// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA POSE AUTOMATIQUE (données inventées)
//  ① sans calage : pose schématique ; ② calage puis pose au km ; ③ point
//  hors de l'image : au bord, flèche et km ; ④ régénération qui garde le
//  manuel et l'écart d'un objet auto déplacé ; ⑤ les écrans se peignent.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";
import { handschalterPlan } from "../handschalter.js";
import { HANDSCHALTER_TEXT } from "../hinweisTextHandschalter.js";
import { einheit, etikettBreite, freieObjekte, freiesObjektSetzen, freiesObjektVerschieben, hausSymbol, leereZeichnung, zeichnen, zeichnungAnpassen } from "../lageplan.js";
import { dessinPlan, ersetztDurchFrei, etikettenSetzen } from "../lageplanEtiketten.js";
import { autoObjekte, automatischEinzeichnen } from "../lageplanAuto.js";

const BILD = { breite: 1000, hoehe: 600 };
const E = einheit(BILD);
const modell = siplaModell(schulfall());
const plan = planen(modell, {});
const hs = handschalterPlan(modell, plan, {});
const mitRef = (...r) => ({ ...leereZeichnung(5), referenzen: r });
const WEIT = mitRef({ x: 100, y: 300, km: 11.5 }, { x: 900, y: 300, km: 13.9 });   // tout le parcours dans l'image
const ENG = mitRef({ x: 100, y: 300, km: 12.4 }, { x: 900, y: 300, km: 13.0 });    // seulement la zone de chantier
const von = (liste, id) => liste.find((o) => o.id === id);
const codes = (r) => r.hinweise.map((h) => h.code);

describe("① sans calage", () => {
  it("sans calage RIEN n'est posé (17.11.2026 : plus de pose schématique), et le Hinweis dit de caler d'abord", () => {
    for (const z of [leereZeichnung(5), mitRef({ x: 400, y: 420, km: null }), mitRef({ x: 400, y: 420, km: 12.3 })]) {
      const r = autoObjekte(hs, z, BILD);
      expect(r).toMatchObject({ objekte: [], schematisch: false });
      expect(codes(r)).toEqual(["auto_eichung_fehlt"]);
      const knopf = automatischEinzeichnen(z, hs, BILD);
      expect(knopf.gesetzt).toBe(0);
      expect(knopf.zeichnung).toBe(z);
    }
    expect(HANDSCHALTER_TEXT.auto_eichung_fehlt).toMatch(/nichts eingezeichnet.*zwei Punkte mit bekanntem Kilometer/);
  });
  it("les symboles d'une ancienne pose schématique partent au clic, les symboles posés à la main restent", () => {
    const alt = { ...leereZeichnung(5), objekte: [
      { id: "wg_0_3", art: "warngeber", x: 300, y: 250, auto: true, schematisch: true, anker: { x: 300, y: 300 } },
      { id: "posten_0_A", art: "posten_hfe", x: 40, y: 350, auto: true, schematisch: true, anker: { x: 40, y: 300 } },
      { id: "m_1", art: "zentrale", x: 10, y: 20, auto: false },
    ] };
    const r = automatischEinzeichnen(alt, hs, BILD);
    expect(freieObjekte(r.zeichnung).map((o) => o.id)).toEqual(["m_1"]);
    expect(codes(r)).toEqual(["auto_eichung_fehlt", "auto_schematisch_entfernt"]);
    expect(HANDSCHALTER_TEXT.auto_schematisch_entfernt(r.hinweise[1])).toContain("2 früher schematisch gesetzten Symbole wurden entfernt");
  });
  it("sans image ou sans Handschalter : rien, et un Hinweis", () => {
    expect(autoObjekte(hs, WEIT, null)).toMatchObject({ objekte: [], hinweise: [{ code: "auto_bild_fehlt" }] });
    const ohne = automatischEinzeichnen(WEIT, handschalterPlan(null, { blaetter: [] }, {}), BILD);
    expect(ohne.gesetzt).toBe(0);
    expect(ohne.zeichnung).toBe(WEIT);
    expect(codes(ohne)).toEqual(["auto_nichts_zu_zeichnen"]);
  });
});

describe("② calage puis pose", () => {
  it("chaque objet à son km, sous la voie, marqué auto", () => {
    const r = automatischEinzeichnen(WEIT, hs, BILD, { blatt: 0 });
    expect(r.schematisch).toBe(false);
    const o = freieObjekte(r.zeichnung);
    expect(o.every((x) => x.auto === true)).toBe(true);
    expect(o.map((x) => x.id)).toEqual(["wb_0_links", "ep_0_A", "posten_0_A", "hs_0_A", "wb_0_rechts", "ep_0_B", "posten_0_B", "hs_0_B"]);
    // 2,4 km sur 800 px : 3 m par pixel ; km 11,56 → x = 100 + 60/3 = 120
    expect(von(o, "ep_0_A")).toMatchObject({ km: 11.56, ausserhalb: false });
    expect(von(o, "ep_0_A").x).toBeCloseTo(120, 6);
    expect(von(o, "hs_0_A").anker.x).toBeCloseTo(120, 6);
    expect(von(o, "hs_0_A").y).toBeGreaterThan(300);
    expect(von(o, "wb_0_links").x).toBeCloseTo(400, 6);
    expect(von(o, "posten_0_B").anker.x).toBeCloseTo(880, 6);
    expect(r.zeichnung.referenzen).toEqual(WEIT.referenzen);
  });
  it("Zentrale saisie et km de Warngeber donnés : posés ; un calage propre à la voie l'emporte", () => {
    const eigen = handschalterPlan(modell, { ...plan, blaetter: [{ ...plan.blaetter[0], warngeberKm: [12.5, 12.9] }] }, { zentraleKm: { 0: 12.7 } });
    const r = autoObjekte(eigen, WEIT, BILD);
    expect(von(r.objekte, "zentrale_0").anker.x).toBeCloseTo(500, 6);
    expect(von(r.objekte, "wg_0_2")).toMatchObject({ art: "warngeber", km: 12.9 });
    const versetzt = autoObjekte(hs, WEIT, BILD, { referenzen: [{ x: 100, y: 500, km: 11.5 }, { x: 900, y: 500, km: 13.9 }] });
    expect(von(versetzt.objekte, "ep_0_A").y).toBeCloseTo(500, 6);
  });
});

describe("③ le point tombe hors de l'image", () => {
  it("posé au bord, là où la voie sort, avec flèche et km", () => {
    const r = autoObjekte(hs, ENG, BILD);
    const l = von(r.objekte, "posten_0_A");
    expect(l).toMatchObject({ ausserhalb: true, km: 11.56, extrapoliert: true });
    expect(l.anker.x).toBeCloseTo(0, 6);
    expect(Math.abs(Math.cos(l.pfeil.winkel) + 1)).toBeLessThan(1e-9);     // la flèche pointe vers la gauche
    expect(l.ausserhalbM).toBeGreaterThan(700);
    const d = von(r.objekte, "hs_0_B");
    expect(d.anker.x).toBeCloseTo(1000, 6);
    expect(d.x).toBeLessThanOrEqual(1000 - 2.4 * E);
    expect(codes(r)).toEqual(expect.arrayContaining(["auto_objekt_am_bildrand", "auto_extrapoliert"]));
    expect(von(r.objekte, "wb_0_links").ausserhalb).toBe(false);
  });
});

describe("④ la régénération", () => {
  it("garde les objets manuels et l'écart d'un objet auto déplacé", () => {
    const manuell = freiesObjektSetzen(WEIT, { id: "m_1", art: "handschalter", x: 222, y: 111 });
    const eins = automatischEinzeichnen(manuell, hs, BILD).zeichnung;
    const alt = von(freieObjekte(eins), "posten_0_A");
    const verschoben = freiesObjektVerschieben(eins, "posten_0_A", { x: alt.x + 30, y: alt.y + 40 });
    // le calage change : tout se déplace de 50 px vers la droite
    const neuGeeicht = { ...verschoben, referenzen: [{ x: 150, y: 300, km: 11.5 }, { x: 950, y: 300, km: 13.9 }] };
    const zwei = automatischEinzeichnen(neuGeeicht, hs, BILD);
    const o = freieObjekte(zwei.zeichnung);
    expect(von(o, "m_1")).toMatchObject({ auto: false, x: 222, y: 111 });
    expect(o.filter((x) => x.auto)).toHaveLength(8);
    expect(zwei.gesetzt).toBe(8);
    const neu = von(o, "posten_0_A");
    expect(neu).toMatchObject({ auto: true, verschoben: true, km: 11.56 });
    expect(neu.anker.x).toBeCloseTo(170, 6);
    expect(neu.x).toBeCloseTo(alt.x + 30 + 50, 6);
    expect(neu.y).toBeCloseTo(alt.y + 40, 6);
    expect(von(o, "hs_0_A").verschoben).toBeUndefined();
    // deux régénérations de suite : même résultat
    expect(freieObjekte(automatischEinzeichnen(zwei.zeichnung, hs, BILD).zeichnung)).toEqual(o);
  });
  it("le schématique cède la place au calé, le manuel reste ; l'image redimensionnée entraîne les objets", () => {
    const schema = automatischEinzeichnen(freiesObjektSetzen(leereZeichnung(5), { id: "m_1", art: "zentrale", x: 10, y: 20 }), hs, BILD);
    expect(schema.schematisch).toBe(false);
    const geeicht = automatischEinzeichnen({ ...schema.zeichnung, referenzen: WEIT.referenzen }, hs, BILD);
    const o = freieObjekte(geeicht.zeichnung);
    expect(o.some((x) => x.schematisch)).toBe(false);
    expect(von(o, "m_1")).toMatchObject({ x: 10, y: 20, auto: false });
    const halb = zeichnungAnpassen({ ...geeicht.zeichnung, bild: BILD }, { breite: 500, hoehe: 300 });
    expect(von(freieObjekte(halb), "ep_0_A").x).toBeCloseTo(60, 6);
    expect(von(freieObjekte(halb), "m_1")).toMatchObject({ x: 5, y: 10 });
  });
});

describe("⑤ phrases et écrans", () => {
  it("chaque code de la pose a sa phrase", () => {
    for (const r of [autoObjekte(hs, leereZeichnung(5), BILD), autoObjekte(hs, ENG, BILD), autoObjekte(hs, WEIT, null), autoObjekte(null, WEIT, BILD)]) {
      for (const h of r.hinweise) expect(HANDSCHALTER_TEXT[h.code], h.code).toBeTruthy();
    }
  });
  it("la section du dossier et le dessin se peignent", async () => {
    const { HandschalterAbschnitt } = await import("../components/HandschalterAbschnitt.jsx");
    const html = renderToStaticMarkup(createElement(HandschalterAbschnitt, { plan, modell, optionen: {}, setzen: () => true }));
    expect(html).toContain("projektierung-handschalter-zeile-0_A");
    expect(html).toContain("11,560");
    expect(html).toContain("2.2 Nr. 5");
    expect(renderToStaticMarkup(createElement(HandschalterAbschnitt, {}))).toContain("projektierung-handschalter");
    const { default: Zeichnung } = await import("../components/LageplanZeichnung.jsx");
    const z = automatischEinzeichnen(WEIT, hs, BILD).zeichnung;
    const bild = renderToStaticMarkup(createElement(Zeichnung, { bild: "data:image/png;base64,AA==", ...BILD, blatt: plan.blaetter[0], zeichnung: z, onZeichnung: () => {}, handschalter: hs, blattNr: 0 }));
    expect(bild).toContain("projektierung-lageplan-auto");
    expect(bild).toContain("projektierung-lageplan-frei-posten_0_A");
    expect(bild).toContain("projektierung-lageplan-legende");
    expect(bild).toContain("HS Ngl. 1 Ri. A km 11,560");
  });
});

// 17.11.2026 — le propriétaire, devant la capture : étiquettes l'une sur l'autre, textes coupés au
// bord, Handschalter posé sur l'étiquette du poste, l'homme dessiné deux fois.
describe("⑥ un symbole par chose, aucune étiquette sur une autre, rien de coupé", () => {
  const schneiden = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
  /** Tout ce que dessinPlan pose : symboles et étiquettes, en boîtes. */
  const boxen = (stand, bild, wahl) => {
    const d = dessinPlan(stand, bild, wahl);
    const e = stand.einheit;
    const alle = [...d.fest.map((o) => [`o:${o.id}`, o]), ...d.frei.map((o) => [`f:${o.id}`, o])].map(([key, o]) => {
      const h = d.haus.get(key);
      const halbB = h ? (h.breite * e) / 2 : e * 0.72;
      const halbH = h ? (h.hoehe * e) / 2 : e * 0.72;
      const wort = d.text.get(key);
      const p = d.ort.get(key);
      const b = etikettBreite(wort) * e;
      return { key, symbol: { x1: o.x - halbB, x2: o.x + halbB, y1: o.y - halbH, y2: o.y + halbH }, etikett: wort ? { x1: p.x - b / 2, x2: p.x + b / 2, y1: p.y - e * 0.62, y2: p.y + e * 0.2 } : null };
    });
    const treffer = [];
    for (const a of alle) {
      if (a.etikett && (a.etikett.x1 < 0 || a.etikett.x2 > bild.breite || a.etikett.y1 < 0 || a.etikett.y2 > bild.hoehe)) treffer.push(`${a.key} : étiquette hors de l'image`);
      for (const b of alle) {
        if (a.etikett && schneiden(a.etikett, b.symbol)) treffer.push(`étiquette de ${a.key} sur le symbole de ${b.key}`);
        if (a.key < b.key && a.etikett && b.etikett && schneiden(a.etikett, b.etikett)) treffer.push(`étiquettes de ${a.key} et ${b.key}`);
      }
    }
    return { d, treffer };
  };
  const blatt = plan.blaetter[0];
  // la voie de gauche à droite, puis la voie qui MONTE dans l'image (le plan du propriétaire), puis en biais
  const LAGEN = [
    [BILD, [{ x: 100, y: 300, km: 11.5 }, { x: 900, y: 300, km: 13.9 }]],
    [{ breite: 1600, hoehe: 2263 }, [{ x: 660, y: 1900, km: 11.5 }, { x: 660, y: 300, km: 13.9 }]],
    [{ breite: 1600, hoehe: 1131 }, [{ x: 150, y: 950, km: 11.5 }, { x: 1450, y: 200, km: 13.9 }]],
    [BILD, [{ x: 100, y: 300, km: 12.4 }, { x: 900, y: 300, km: 13.0 }]],          // les Beginn hors de l'image, au bord
  ];

  it("pose au km, voie couchée, debout ou en biais : aucune étiquette ne touche un symbole ni une autre étiquette", () => {
    for (const [bild, referenzen] of LAGEN) {
      const r = automatischEinzeichnen({ ...leereZeichnung(5), referenzen }, hs, bild, { blatt: 0 });
      expect(r.gesetzt).toBeGreaterThan(0);
      for (const mitBildern of [true, false]) {
        const { d, treffer } = boxen(zeichnen(blatt, r.zeichnung, bild), bild, { mitBildern });
        expect(treffer, JSON.stringify([bild, referenzen[0], mitBildern])).toEqual([]);
        expect(d.frei.length).toBe(r.gesetzt);
      }
      // sans symbole posé non plus (les seuls symboles de la feuille)
      expect(boxen(zeichnen(blatt, { ...leereZeichnung(5), referenzen }, bild), bild, {}).treffer).toEqual([]);
    }
  });

  it("le poste posé au même km remplace le Beginn ; Warngeber et Zentrale posés remplacent les fixes ; sinon tout reste", () => {
    const z = { ...leereZeichnung(5), referenzen: LAGEN[0][1] };
    const ohne = dessinPlan(zeichnen(blatt, z, BILD), BILD, {});
    const beginn = ohne.fest.filter((o) => o.art === "beginn");
    expect(beginn).toHaveLength(2);
    expect(ohne.haus.get(`o:${beginn[0].id}`).bild).toBe("zfs");
    const mit = dessinPlan(zeichnen(blatt, automatischEinzeichnen(z, hs, BILD, { blatt: 0 }).zeichnung, BILD), BILD, {});
    expect(mit.fest.filter((o) => o.art === "beginn")).toEqual([]);
    expect(mit.frei.filter((o) => o.art === "posten_hfe")).toHaveLength(2);
    expect(ersetztDurchFrei({ art: "beginn", km: 11.56 }, [{ art: "posten_hfe", km: 11.5605 }])).toBe(true);
    expect(ersetztDurchFrei({ art: "beginn", km: 11.56 }, [{ art: "posten_hfe", km: 11.7 }, { art: "handschalter", km: 11.56 }])).toBe(false);
    expect(ersetztDurchFrei({ art: "beginn", km: 11.56 }, [{ art: "posten_hfe", km: null }])).toBe(false);
    expect(ersetztDurchFrei({ art: "warngeber" }, [{ art: "warngeber" }])).toBe(true);
    expect(ersetztDurchFrei({ art: "zentrale" }, [{ art: "warngeber" }])).toBe(false);
    expect(ersetztDurchFrei({ art: "zentrale" }, [])).toBe(false);
    // un poste posé AILLEURS : le Beginn reste, mais en cercle — l'homme n'est pas dessiné deux fois
    const anders = dessinPlan(zeichnen(blatt, { ...z, objekte: [{ id: "m_1", art: "posten_hfe", x: 500, y: 100 }] }, BILD), BILD, {});
    expect(anders.fest.filter((o) => o.art === "beginn")).toHaveLength(2);
    expect(anders.haus.get(`o:${beginn[0].id}`)).toBeNull();
    expect(hausSymbol({ art: "posten_hfe" }, { postenGesetzt: true }).bild).toBe("zfs");
  });

  it("une étiquette longue près d'un bord se décale ; un tas de symboles au même endroit garde des étiquettes lisibles", () => {
    const wort = "HS Ngl. 1 Ri. A km 53,160";
    const halb = (etikettBreite(wort) * E) / 2;
    for (const x of [5, 500, 995]) {
      const p = etikettenSetzen([{ key: "a", x, y: 300, halbB: E, halbH: E, text: wort }], E, BILD).get("a");
      expect(p.x - halb).toBeGreaterThanOrEqual(0);
      expect(p.x + halb).toBeLessThanOrEqual(BILD.breite);
    }
    expect(etikettenSetzen([{ key: "a", x: 500, y: 300, halbB: E, halbH: E, text: wort }], E, BILD).get("a")).toEqual({ x: 500, y: 300 + E + E });
    expect(etikettenSetzen([{ key: "a", x: 500, y: 300, halbB: E, halbH: E, text: wort, oben: true }], E, BILD).get("a").y).toBeLessThan(300 - E);
    // quatre symboles serrés : quatre étiquettes, quatre places distinctes
    const eng = [0, 1, 2, 3].map((i) => ({ key: `s${i}`, x: 480 + i * 2.2 * E, y: 300, halbB: E * 0.72, halbH: E * 0.72, text: "ZFS Musterstadt km 12,350" }));
    const orte = [...etikettenSetzen(eng, E, BILD).values()].map((p) => `${Math.round(p.x)}/${Math.round(p.y)}`);
    expect(new Set(orte).size).toBe(4);
    // sans texte : pas d'étiquette
    expect(etikettenSetzen([{ key: "a", x: 1, y: 1, halbB: 1, halbH: 1, text: "" }], E, BILD).size).toBe(0);
  });
});
