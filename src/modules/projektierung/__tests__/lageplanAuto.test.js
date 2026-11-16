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
import { einheit, freieObjekte, freiesObjektSetzen, freiesObjektVerschieben, leereZeichnung, zeichnungAnpassen } from "../lageplan.js";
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
  it("pose schématique : poste de gauche au bord gauche, de droite au bord droit, à mi-hauteur", () => {
    const r = autoObjekte(hs, leereZeichnung(5), BILD);
    expect(r.schematisch).toBe(true);
    expect(codes(r).filter((c) => c !== "auto_warngeber_verteilt")).toEqual(["auto_eichung_fehlt"]);
    const l = von(r.objekte, "posten_0_A");
    const d = von(r.objekte, "posten_0_B");
    expect(l).toMatchObject({ art: "posten_hfe", auto: true, schematisch: true, km: 11.56, kuerzel: "ZFS", seite: "links" });
    // repère « Von und Nach » + km (propriétaire : le personnage porte son signal)
    expect(l.etikett).toBe(`ZFS ${hs.zeilen[0].vonNach ? `${hs.zeilen[0].vonNach} ` : ""}km 11,560`);
    expect(l.x).toBeCloseTo(2.4 * E, 6);
    expect(l.anker.y).toBe(300);
    expect(d.x).toBeCloseTo(1000 - 2.4 * E, 6);
    expect(d.etikett).toMatch(/^ZFS .*km 13,840$/);
    expect(von(r.objekte, "hs_0_A").etikett).toBe("HS Ngl. 1 Ri. A km 11,560");
    expect(von(r.objekte, "zentrale_0")).toMatchObject({ art: "zentrale", kuerzel: "ZP", angenommen: true });
    // le compte de la feuille (blatt.warngeber.gesamt), pas deux symboles fixes
    const n = hs.blaetter[0].warngeber && hs.blaetter[0].warngeber.gesamt > 2 ? hs.blaetter[0].warngeber.gesamt : 2;
    expect(r.objekte.filter((o) => o.art === "warngeber")).toHaveLength(n);
  });
  it("un point de référence posé donne la hauteur de la voie", () => {
    const r = autoObjekte(hs, mitRef({ x: 400, y: 420, km: null }), BILD);
    expect(von(r.objekte, "posten_0_A").anker.y).toBe(420);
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
    expect(schema.schematisch).toBe(true);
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
