// P2-PROJEKTIERUNG (23.12.2026) — les papiers qui sortent disent tous la même chose, et rien ne manque en silence.
import { describe, expect, it } from "vitest";
import * as pdfLib from "pdf-lib";
import { beispielModell, beispielVon } from "../beispiel.js";
import { dossierAnlegen, planVon } from "../dossier.js";
import { blattPdf, druckbar } from "../blatt.js";
import { blattPlan } from "../blattPlan.js";
import { lageplanAnlage, lageplanOrte } from "../blattLageplan.js";
import { druckText } from "../dossierPdfTeile.js";
import { einweisungBloecke, einweisungFuerSchicht } from "../einweisung.js";
import { umbrechen } from "../einweisungPdf.js";
import { protokollLayout } from "../protokollePdf.js";
import { protokolle } from "../protokolle.js";
import { streckenband } from "../streckenband.js";
import { aufstellplan } from "../aufstellplan.js";
import { handschalterPlan } from "../handschalter.js";
import { einschaltstellenVon } from "../weichen.js";
import { schema } from "../schema.js";
import { zeichnen, referenzAendern, freiesObjektVerschieben } from "../lageplan.js";
import { automatischEinzeichnen } from "../lageplanAuto.js";

const messen = (t, size) => String(t).length * size * 0.5;
const ANLAGE = { seite: 1, zu: "Abschnitt 1", bilder: 1, pfade: 900, drehung: 0, inhaltDrehung: 0, inhaltKasten: { x0: 20, y0: 150, x1: 820, y1: 450 }, bildKasten: { x0: 20, y0: 150, x1: 820, y1: 450 } };
function fall(id, { opt = {}, mod = (m) => m } = {}) {
  const modell = beispielModell(id);
  modell.anlagen = [structuredClone(ANLAGE)];
  mod(modell);
  const { dossier } = dossierAnlegen({ id: "d1", modell, datei: { name: "x.pdf" }, akteur: { id: "p1", name: "Test Planer" }, zeit: "2026-12-01T09:00:00.000Z" });
  dossier.optionen = { ...(dossier.optionen || {}), ...beispielVon(id).optionen, ...opt };
  return { dossier, modell: dossier.modell, plan: planVon(dossier, { haus: {} }) };
}
async function planBytes() {
  const doc = await pdfLib.PDFDocument.create();
  const p = doc.addPage([842, 595]);
  p.drawRectangle({ x: 20, y: 150, width: 800, height: 300, borderWidth: 1 });
  return doc.save();
}
const LP = { breite: 800, hoehe: 300, seite: 1, orte: null };
const texte = (blatt, o = {}) => blattPlan(blatt, messen, { nr: 1, von: 1, ...o }).elemente.filter((e) => e.t === "text").map((e) => e.text);
const FAHRWEGE = [{ id: "f1", blatt: 0, seite: "links", name: "Gleis 3", vonNach: "Prellbock Gleis 9", vKmh: 60, weicheKm: 12.2 }];

describe("la feuille avec le Lageplan", () => {
  it("sort aussi avec la technische Detektion, et la légende dit TD", async () => {
    const { dossier, plan, modell } = fall("zwei-gleise-atws-technisch");
    const r = await blattPdf(pdfLib, plan.blaetter, { status: "entwurf", werte: plan.regelwerk.werte, handschalter: dossier.optionen.handschalter, lageplan: { planBytes: await planBytes(), anlage: lageplanAnlage(modell, null) } });
    expect(r.bytes.length).toBeGreaterThan(1000);
    const t = texte(plan.blaetter[0], { lageplan: LP }).join(" ");
    expect(t).toContain("TD = technische Detektion");
    expect(t).not.toContain("ZFS");
  });
  it("écrit chaque point d'enclenchement des Fahrwege, avec ou sans Lageplan", () => {
    const { plan } = fall("atws-handschalter", { opt: { handschalter: { fahrwege: FAHRWEGE } } });
    expect(plan.blaetter[0].fahrwegPunkte).toHaveLength(1);
    for (const lageplan of [null, LP]) expect(texte(plan.blaetter[0], { lageplan }).join(" ")).toContain("Prellbock");
  });
  it("sans calage, la légende dit que les places ne sont pas exactes", () => {
    const { plan } = fall("atws-handschalter");
    expect(texte(plan.blaetter[0], { lageplan: LP }).join(" ")).toContain("nicht lagerichtig");
  });
});

describe("les Fahrwege dans les autres papiers", () => {
  const { dossier, plan, modell } = fall("atws-handschalter", { opt: { handschalter: { fahrwege: FAHRWEGE } } });
  const km = einschaltstellenVon(plan.blaetter[0], 0, dossier.optionen.handschalter, { werte: plan.regelwerk.werte }).punkte[0].beginnKm;
  it("Einweisung", () => {
    const e = einweisungFuerSchicht(dossier, plan, modell, { datum: "2026-12-05" }, { haus: {} });
    expect(e.posten.some((p) => p.km === km && p.gleis === "Prellbock Gleis 9")).toBe(true);
  });
  it("Streckenband", () => {
    expect(streckenband(modell, plan, {}).elemente.some((x) => x.rolle === "einschaltpunkt" && x.km === km)).toBe(true);
  });
  it("Stückliste et Aufstellplan portent le km", () => {
    expect(aufstellplan(modell, plan, {}, { optionen: dossier.optionen }).blaetter[0].geraete.some((g) => g.rolle === "einschaltstelle" && g.km === km)).toBe(true);
  });
});

describe("un seul km de la Zentrale", () => {
  const alle = (opt) => {
    const { dossier, plan, modell } = fall("atws-handschalter", { opt });
    const b = plan.blaetter[0];
    return {
      plan, blatt: texte(b, { handschalter: dossier.optionen.handschalter }).join("|"),
      band: streckenband(modell, plan, { zentraleKm: dossier.optionen.zentraleKm }).elemente.find((x) => x.rolle === "zentrale" && x.haupt).km,
      aufbau: aufstellplan(modell, plan, {}, { optionen: dossier.optionen }).blaetter[0].zentraleKm,
      hs: handschalterPlan(modell, plan, dossier.optionen.handschalter).blaetter[0].zentraleKm,
    };
  };
  it("saisi au Warnsystem : tous les papiers le portent", () => {
    const r = alle({ zentraleKm: 12.55 });
    expect([r.band, r.aufbau, r.hs]).toEqual([12.55, 12.55, 12.55]);
    expect(r.blatt).toContain("km 12,550");
  });
  it("saisi deux fois autrement : la feuille prime partout, et l'alerte sort", () => {
    const r = alle({ zentraleKm: 12.55, handschalter: { zentraleKm: { 0: 12.7 } } });
    expect([r.band, r.aufbau, r.hs]).toEqual([12.7, 12.7, 12.7]);
    expect(r.plan.hinweise).toContainEqual(expect.objectContaining({ code: "zentrale_km_widerspruch", km: 12.7, dossierKm: 12.55 }));
  });
  it("hors du chantier, elle reste dans le dessin du Streckenband", () => {
    const { plan, modell } = fall("atws-handschalter", { opt: { zentraleKm: 9 } });
    const band = streckenband(modell, plan, { zentraleKm: 9 });
    const z = band.elemente.find((x) => x.rolle === "zentrale" && x.haupt);
    const xs = z.punkte ? z.punkte.map((p) => p[0]) : [z.x];
    expect(Math.min(...xs)).toBeGreaterThan(band.bandX);
    expect(Math.max(...xs)).toBeLessThan(band.breite);
  });
  it("les Warngeber sont aux mêmes km au Streckenband et à l'Aufstellplan", () => {
    const { plan, modell, dossier } = fall("atws-handschalter");
    const band = streckenband(modell, plan, {}).elemente.filter((x) => x.rolle === "warngeber" && x.haupt).map((x) => x.km);
    expect(band).toEqual(aufstellplan(modell, plan, {}, { optionen: dossier.optionen }).blaetter[0].geraete.filter((g) => g.rolle === "warngeber").map((g) => g.km));
  });
});

describe("les phrases de sécurité", () => {
  const oberleitung = (ol) => {
    const { dossier, plan, modell } = fall("atws-handschalter");
    const p = { ...plan, weitere: { ...(plan.weitere || {}), oberleitung: ol } };
    return einweisungBloecke(einweisungFuerSchicht(dossier, p, modell, { datum: "2026-12-05" }, { haus: {} })).find((b) => b.id === "oberleitung").zeilen.map((z) => z.wert).join(" ");
  };
  it("« geerdet » seulement avec une terre", () => {
    const ohne = oberleitung({ ausgeschaltet: true, schutzabstandM: 1.5, erdungen: [], erdungsgarniturenAnzahl: null, signale: [] });
    expect(ohne).not.toContain("und geerdet");
    expect(ohne).toContain("BAHNERDUNG NICHT ANGEGEBEN");
    expect(oberleitung({ ausgeschaltet: true, erdungen: [], erdungsgarniturenAnzahl: 4, signale: [] })).toContain("Bahnerdungen: 4");
  });
  it("sous tension : le Schutzabstand est écrit", () => {
    expect(oberleitung({ ausgeschaltet: false, schutzabstandM: 1.5, erdungen: [], signale: [] })).toContain("Schutzabstand 1,5 m");
  });
  it("un enclenchement non décidé ne s'imprime jamais « HFE »", () => {
    const { plan, modell } = fall("atws-handschalter");
    const b = { ...plan.blaetter[0], einschaltArt: null, einschaltung: null };
    expect(schema(b, { x: 0, y: 0, w: 700, h: 150 }).symbole.map((s) => s.kuerzel)).not.toContain("HFE");
    expect(texte(b).join(" ")).not.toContain("HFE =");
    const band = streckenband(modell, { ...plan, blaetter: [b] }, {});
    expect(band.elemente.filter((x) => x.t === "text").map((x) => x.text).join(" ")).not.toContain("HFE");
  });
  it("les Protokolle portent ENTWURF tant que le dossier est ouvert", () => {
    const { dossier, plan, modell } = fall("atws-handschalter");
    const p = protokolle(modell, plan, {}, { haus: {}, optionen: dossier.optionen }).protokolle[0];
    const wort = (status) => protokollLayout(p, messen, { status }).seiten.every((s) => s.elemente.some((e) => String(e.text).startsWith("ENTWURF")));
    expect(wort("entwurf")).toBe(true);
    expect(wort("vollstaendig")).toBe(false);
  });
});

describe("le texte imprimé", () => {
  it("la feuille et le dossier écrivent les mêmes signes", () => {
    for (const t of ["Şahin ≥ 3", "Wałęsa", "a\u00adb"]) expect(druckbar(t)).toBe(druckText(t));
  });
  it("Einweisung : les retours à la ligne séparent, un mot trop long se coupe", () => {
    expect(umbrechen("eins\nzwei", 100, (t) => t.length)).toEqual(["eins", "zwei"]);
    const z = umbrechen("Donaudampfschifffahrtsgesellschaft", 10, (t) => t.length);
    expect(z.every((x) => x.length <= 10)).toBe(true);
    expect(z.join("")).toBe("Donaudampfschifffahrtsgesellschaft");
  });
});

describe("les symboles automatiques du Lageplan", () => {
  const bild = { breite: 1600, hoehe: 1131 };
  const f = 1600 / 842;
  const X = (k) => (40 + (k - 12.2) * 760) * f;
  const Y = 285 * f;
  const mod = (v) => (m) => {
    m.gleise[1].vArbeitKmh = v; m.gleise[1].vZulKmh = v;
    for (const g of m.gleise) { g.kmVon = 12.6; g.kmBis = 12.8; }
    m.abschnitte1[0].kmVon = 12.6; m.abschnitte1[0].kmBis = 12.8;
  };
  const gezeichnet = (kmErster = 12.2, opt = {}) => {
    const x = fall("atws-handschalter", { mod: mod(30), opt });
    const z = { seite: 1, bild, versatz: {}, ansicht: { drehung: 0, kasten: null }, referenzen: [{ x: X(12.2), y: Y, km: kmErster }, { x: X(13.2), y: Y, km: 13.2 }] };
    return { ...x, z: automatischEinzeichnen(z, handschalterPlan(x.modell, x.plan, x.dossier.optionen.handschalter), bild, { blatt: 0 }).zeichnung };
  };
  const codes = (r) => r.hinweise.map((h) => h.code);
  it("inchangés : montrés, sans alerte", () => {
    const { plan, z } = gezeichnet();
    const r = zeichnen(plan.blaetter[0], z, bild);
    expect(codes(r)).not.toContain("auto_objekte_veraltet");
    expect(r.zeichnung.objekte.length).toBe(z.objekte.length);
  });
  it("calage corrigé après la pose : plus montrés, l'alerte sort, rien n'est effacé", () => {
    const { plan, z } = gezeichnet(12.3);
    const r = zeichnen(plan.blaetter[0], referenzAendern(z, 0, { km: 12.2 }), bild);
    expect(codes(r)).toContain("auto_objekte_veraltet");
    expect(r.zeichnungVoll.objekte.length).toBe(z.objekte.length);
  });
  it("vitesse corrigée après la pose : l'ancien Beginn n'est plus montré", () => {
    const { z } = gezeichnet();
    const { plan } = fall("atws-handschalter", { mod: mod(50) });
    const r = zeichnen(plan.blaetter[0], z, bild);
    expect(codes(r)).toContain("auto_objekte_veraltet");
    expect(r.zeichnung.objekte.filter((o) => o.art === "posten_hfe" || o.art === "handschalter")).toEqual([]);
  });
  it("la feuille prend la place d'un symbole déplacé, et la Zentrale à son km", () => {
    const { plan, z } = gezeichnet(12.2, { zentraleKm: 12.75 });
    const lp = { nr: 1, drehung: 0, feld: { links: 20, unten: 150, rechts: 820, oben: 450, seiteX: 0, seiteY: 0, seiteBreite: 842, seiteHoehe: 595 } };
    const vor = lageplanOrte(plan.blaetter[0], z, lp);
    const id = z.objekte.find((o) => o.art === "posten_hfe" && o.seite === "links").id;
    const nach = lageplanOrte(plan.blaetter[0], freiesObjektVerschieben(z, id, { x: 700, y: 500 }), lp);
    expect(vor.zp).toBeTruthy();
    expect(nach.zfs_links).not.toEqual(vor.zfs_links);
    expect(nach.zfs_links.x).toBeCloseTo((700 / f - 20) / 800, 2);
  });
});
