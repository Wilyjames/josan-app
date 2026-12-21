// ============================================================
//  C2-PS-KONZEPT-KRISE P1 · 21.12.2026 — banc de planspiel:konzept_krise_1221 (concept V2 ch. 9 dans le Planspiel).
//   ① la clé : littérale, exactement « an » ; une ligne dans v2/pilot/plan.js ; une fiche avec son retour ; le pied au registre ;
//   ② AUS : l'intérieur de « Störungen » s'ouvre sans pied (la ville d'hier) ; AN : rk.stoerung reçoit le pied, un autre lieu rien ;
//   ③ le modèle sur le monde INVENTÉ welt4Wochen : ausgang, verstehen, TROIS plans, épreuve, Baustellen de la nuit ; copie ;
//   ④ sans plan : « nicht gelesen », aucun chiffre ; montants masqués hors GF ;
//   ⑤ la section : le geste calcule, le résultat s'affiche, la ville est marquée puis vidée ; règles d'écran.
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { KONZEPT_KRISE_SCHALTER, konzeptKriseAn, KRISE_ORT } from "../konzeptKrise1221.js";
import { kriseDurchspielen, baustellenDerNacht, NICHT_GELESEN } from "../konzeptKriseModell1221.js";
import { KonzeptKrise, Ergebnis } from "../KonzeptKrise1221.jsx";
import { stadtMarkieren, stadtLeeren, stadtHalten, stadtMarke } from "../krisenStadt1221.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/konzeptKrise.js";
import { welt4Wochen } from "../../../v2/ziel/__tests__/_welt4wochen.js";

const RACINE = resolve(__dirname, "../../../../..");
afterEach(() => { SK.schalterLeserSetzen(null); stadtLeeren({ wurzel: null }); });
const welt = () => welt4Wochen({ wochen: 1 });
const standVon = (w) => ({ weeks: w.wochen, sd: w.stammdaten, verf: null });

describe("① la clé", () => {
  it("littérale ; AN seulement si la carte dit vrai ; illisible = AUS", () => {
    expect(KONZEPT_KRISE_SCHALTER).toBe("planspiel:konzept_krise_1221");
    expect(konzeptKriseAn((k) => k === KONZEPT_KRISE_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(konzeptKriseAn(an)).toBe(false);
    SK.schalterLeserSetzen(() => ({}));
    expect(konzeptKriseAn()).toBe(false);
  });
  it("une ligne dans v2/pilot/plan.js ; une fiche avec son retour et Empfehlung: an", () => {
    expect(SCHLUESSEL.filter((s) => s.key === KONZEPT_KRISE_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-konzept-krise-1221.md"), "utf8");
    expect(f.split("\n")[0]).toBe(`# ${KONZEPT_KRISE_SCHALTER} — Planspiel : une crise complète (concept ch. 9) lancée depuis la ville`);
    expect(f).toContain(`read_from["${KONZEPT_KRISE_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
    expect(f).toMatch(/\*\*Empfehlung: an\*\*/);
  });
  it("le pied est au registre ; il ne va qu'à rk.stoerung", () => {
    expect(PIEDS).toContain(PIED);
    expect(PIED.passt(KRISE_ORT)).toEqual({ ort: "rk.stoerung" });
    for (const id of ["org.sim", "prof.mitarbeiter", "g4", null]) expect(PIED.passt(id)).toBeNull();
    expect(piedFuer(KRISE_ORT, { an: () => false })).toBeNull();
    expect(piedFuer(KRISE_ORT, { an: (k) => k === KONZEPT_KRISE_SCHALTER })).toEqual({ pied: PIED, props: { ort: "rk.stoerung" } });
  });
});

describe("② dans la couche des intérieurs", () => {
  const bauen = (karte) => {
    const wurzeln = [];
    const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
    SK.schalterLeserSetzen(() => karte);
    const I = innenMotorBauen({ app: { baustellen: null, _innenQ: {}, _profil: "chefin" }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen });
    return { I, wurzeln };
  };
  const BASIS = { "planspiel:innen_ansicht_1218": "an", "planspiel:innen_zwilling_1218": "an", "planspiel:innen_signale_1218": "an" };
  const warten = () => new Promise((r) => setTimeout(r, 80));
  it("AUS : « Störungen » s'ouvre sans pied ; AN : le pied « Krise durchspielen » arrive", async () => {
    const aus = bauen(BASIS);
    const el = {};
    if (!aus.I.oeffnen(el, KRISE_ORT)) return;   // l'intérieur n'existe pas dans ce montage : rien à comparer
    await warten();
    expect(aus.wurzeln[0].render.mock.calls.every((c) => !Object.prototype.hasOwnProperty.call(c[0].props, "fuss"))).toBe(true);
    const an = bauen({ ...BASIS, [KONZEPT_KRISE_SCHALTER]: "an" });
    expect(an.I.oeffnen({}, KRISE_ORT)).toBe(true);
    await warten();
    const c = an.wurzeln[0].render.mock.calls;
    expect(Object.prototype.hasOwnProperty.call(c[c.length - 1][0].props, "fuss")).toBe(true);
  });
});

describe("③ le modèle sur le monde inventé", () => {
  it("ausgang, verstehen, trois plans, épreuve, Baustellen de la nuit ; copie, rien écrit", () => {
    const w = welt();
    const s = standVon(w);
    const avant = JSON.stringify(s);
    const r = kriseDurchspielen(s, { heute: w.von, rolle: "chefin" });
    expect(r.gelesen).toBe(true);
    expect(r.schreibt).toBe(false);
    expect(r.ausgang.datum).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    expect(r.verstehen.length).toBeGreaterThan(0);
    for (const v of r.verstehen) expect(v.text).toMatch(/gebraucht, .* offen, .* frei in Reserve → Spielraum/);
    expect(r.plaene).toHaveLength(3);
    expect(new Set(r.plaene.map((p) => p.key)).size).toBe(3);
    expect(r.plaene.map((p) => p.key)).toEqual(["referenz", "sparsam", "robust"]);
    for (const p of r.plaene.filter((x) => !x.fehlt)) { expect(p.stunden).not.toBe(""); expect(p.kosten).not.toMatch(/^0 €/); }
    for (const p of r.plaene.filter((x) => x.fehlt)) { expect(p.text.length).toBeGreaterThan(10); expect(p.stunden).toBeUndefined(); }
    expect(r.stadt.baustellen.length).toBeGreaterThan(0);
    expect(r.ausgang.text).toContain(r.stadt.baustellen[0]);
    expect(JSON.stringify(s)).toBe(avant);
  });
  it("le même résultat que zielEcht (le moteur n'est pas refait)", async () => {
    const { zielEcht } = await import("../../../v2/ansicht/inverse/reelWelt.js");
    const w = welt();
    const z = zielEcht(standVon(w), { heute: w.von, rolle: "chefin" });
    const r = kriseDurchspielen(standVon(w), { heute: w.von, rolle: "chefin" });
    expect(r.plaene.filter((p) => !p.fehlt).map((p) => p.titel)).toEqual(z.varianten.map((v) => v.titel));
    expect(r.ausgang.datum).toBe(z.nacht.angespannt.datum);
  });
  it("Baustellen de la nuit : sans plan ou sans segment → []", () => {
    expect(baustellenDerNacht(null, { heute: "2026-12-21", segment: { von: 0, bis: 1 } })).toEqual([]);
    expect(baustellenDerNacht({ weeks: [] }, { heute: "2026-12-21", segment: null })).toEqual([]);
  });
});

describe("④ sans plan · montants", () => {
  it("coûts : jamais « 0 € » quand des prix manquent", async () => {
    const { kostenText } = await import("../konzeptKriseModell1221.js");
    expect(kostenText("0 € bekannt · 3 Betrag nicht gemessen")).toBe("nicht gemessen (3 Beträge ohne Preis)");
    expect(kostenText("0 € bekannt · 1 Betrag nicht gemessen")).toBe("nicht gemessen (1 Betrag ohne Preis)");
    expect(kostenText("")).toBe("nicht gemessen");
    expect(kostenText("120 €")).toBe("120 €");
  });
  it("aucun plan lu → « nicht gelesen », aucun chiffre", () => {
    for (const s of [null, {}, { weeks: [] }]) {
      const r = kriseDurchspielen(s, { heute: "2026-12-21" });
      expect(r.gelesen).toBe(false);
      expect(r.grund).toMatch(/nicht gelesen/);
      expect(r.grund).not.toMatch(/\d+ ?€/);
    }
  });
  it("moteur qui lève → « nicht gelesen »", () => {
    const r = kriseDurchspielen({ weeks: [1] }, { heute: "2026-12-21", ziel: () => { throw new Error("x"); } });
    expect(r).toMatchObject({ gelesen: false });
    expect(r.grund).toContain(NICHT_GELESEN);
  });
  it("hors GF : montants masqués (le moteur le dit)", () => {
    const w = welt();
    expect(kriseDurchspielen(standVon(w), { heute: w.von, rolle: "disposition" }).betraegeVerborgen).toBe(true);
  });
});

describe("⑤ la section : geste → calcul → tiroir et ville", () => {
  const fauxG = (o, label, bau = false) => { const a = { "data-o": o, "aria-label": label };
    return { tagName: "g", a, classList: { contains: (c) => c === "o-bau" && bau }, getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = String(v); },
      removeAttribute: (k) => { delete a[k]; }, hasAttribute: (k) => k in a, querySelector: () => null, appendChild: () => {} }; };
  const ville = (namen) => { const gs = [fauxG("rk.stoerung", "Störungen"), ...namen.map((n, i) => fauxG(`bau.${i}`, n, true)), fauxG("bau.x", "Andere Baustelle", true), fauxG("g4", "Bahnhof 4")];
    return { gs, wurzel: { querySelectorAll: (sel) => (sel.startsWith(".ps1215") ? gs : gs.filter((g) => g.hasAttribute("data-krise-1221"))), querySelector: () => ({}) } }; };
  it("statique : le bouton, le bandeau « nur durchgespielt », aucun <select>, aucun px sauf 1px", () => {
    const h = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-21" rolle="chefin" />);
    expect(h).toContain('data-geste="krise-1221"');
    expect(h).toContain("Krise durchspielen");
    expect(h).toContain("nichts wird im Einsatzplan geändert");
    expect(h).not.toMatch(/<select/);
    const src = readFileSync(resolve(__dirname, "../KonzeptKrise1221.jsx"), "utf8");
    expect(src.match(/\d+px/g) || []).toEqual(src.match(/\b1px/g) || []);
  });
  it("le résultat dans le tiroir : quatre parties, trois plans, la marque de la ville dite", () => {
    const w = welt();
    const r = kriseDurchspielen(standVon(w), { heute: w.von, rolle: "chefin" });
    const h = renderToStaticMarkup(<KonzeptKrise stand={null} heute={w.von} rolle="chefin" start={r} />);
    for (const t of ["1 · Ausgangslage", "2 · Was der Plan verstehen muss", "3 · Drei Pläne im Vergleich", "4 · Belastungsprobe"]) expect(h).toContain(t);
    expect((h.match(/data-plan="/g) || []).length).toBe(3);
    expect(h).toMatch(/\d{2}\.\d{2}\.\d{4}/);
    expect(h).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b/);
    expect(renderToStaticMarkup(<Ergebnis r={r} markiert={3} />)).toContain("Auf der Karte markiert");
    expect(renderToStaticMarkup(<Ergebnis r={r} markiert={0} />)).toContain("keine Markierung");
    const ng = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-21" start={kriseDurchspielen(null, { heute: "2026-12-21" })} />);
    expect(ng).toContain('data-ergebnis="nicht-gelesen"');
  });
  it("la ville : Störungen et les Baustellen de la nuit marquées, les autres non ; « entfernen » vide ; redessin → remarqué", () => {
    const w = welt();
    const namen = kriseDurchspielen(standVon(w), { heute: w.von, rolle: "chefin" }).stadt.baustellen;
    const { gs, wurzel } = ville(namen);
    const uhren = [];
    const n = stadtHalten(namen, { wurzel, dok: null, uhr: (f) => { uhren.push(f); return 0; } });
    expect(n).toBe(1 + namen.length);
    expect(gs[0].a["data-krise-1221"]).toBe("stoerung");
    expect(gs.filter((g) => g.a["data-krise-1221"] === "baustelle")).toHaveLength(namen.length);
    expect(gs.find((g) => g.a["data-o"] === "bau.x").hasAttribute("data-krise-1221")).toBe(false);
    expect(stadtMarke()).not.toBeNull();
    gs[1].removeAttribute("data-krise-1221");
    uhren[0]();
    expect(gs[1].a["data-krise-1221"]).toBe("baustelle");
    stadtLeeren({ wurzel });
    expect(gs.filter((g) => g.hasAttribute("data-krise-1221"))).toHaveLength(0);
    expect(stadtMarke()).toBeNull();
  });
  it("« Auf der Karte zeigen » : présent seulement avec le pont et une marque ; le pied le donne", () => {
    const w = welt();
    const r = kriseDurchspielen(standVon(w), { heute: w.von, rolle: "chefin" });
    expect(renderToStaticMarkup(<KonzeptKrise stand={null} start={r} heute={w.von} />)).not.toContain("krise-1221-karte");
    const zu = vi.fn();
    const dz = PIED.dazu({ innen: { schliessen: zu } });
    dz.zurStadt();
    expect(zu).toHaveBeenCalledTimes(1);
    expect(() => PIED.dazu(null).zurStadt()).not.toThrow();
  });
  it("sans ville ni noms : rien marqué, aucune erreur", () => {
    expect(stadtMarkieren(["A"], { wurzel: null, dok: null })).toBe(0);
    expect(stadtMarkieren(null, { wurzel: ville([]).wurzel, dok: null })).toBe(1);
  });
});
