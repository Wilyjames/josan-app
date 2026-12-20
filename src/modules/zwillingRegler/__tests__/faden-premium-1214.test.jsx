// ============================================================
//  AUTO-TERRAIN (14.12.2026) — concept #88 « Fil de l'objet » visible dans le rendu PREMIUM (clé concept:faden_premium_1214).
//   ① AUS (absente / « aus » / « AN ») : la bande premium et le Leitstand premium au caractère près ;
//   ② AN, bande premium : sous un fait, « Faden: Schicht / Person / Projekt » (kit zcr- de BandReste) ; écran de paie : rien ;
//   ③ AN, Leitstand premium : « Verlust je Projekt » → « Faden: Projekt » par projet ; aucune lecture avant le clic ;
//   ④ le kit : le bouton ouvert rend le panneau du fil (ObjektFadenPanel) ; aucun <select>, aucun champ date ;
//   ⑤ les fichiers partagés : aucune ligne ajoutée (complétées), aucune ligne dans App.jsx.
//  Données INVENTÉES (welt des bancs), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const FADEN = "concept:faden_premium_1214";
const PREMIUM = "zwilling:premium_ueberall_1213";
const BAND = "zwilling:modul_band_1213";
const RESTE = "zwilling:concept_reste_1213";
const LS = "zwilling:leitstand_voll_1213";
const LPREM = "zwilling:leitstand_premium_1213";
const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
  ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false, ...x });
const FAELLE = [fall("a", { sid: "s-bank-1", person: "Person Bank", baustelle: "Baustelle Bank", tag: HEUTE })];

async function karte(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(k);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => k);
}
afterEach(() => { vi.doUnmock("../conceptReste/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });

const sauber = (x) => {
  expect(x).not.toMatch(/<select/i);
  expect(x).not.toMatch(/type="date"|type="time"/);
  expect(x).not.toMatch(/undefined|NaN|\[object|Error:/);
};

async function band(k, view = "plan", faelle = FAELLE) {
  await karte(k);
  const { default: ZwillingModulBand } = await import("../etape5/ZwillingModulBand.jsx");
  return r(h(ZwillingModulBand, { view, drole: "chefin", faelle, listeOffen: true, go: () => {} }));
}

const LESEN = { n: 0 };
/** Les deux Leitstand premium : « prod » (leitstand_premium_1213, la vue de la prod) et « ueberall » (premium_ueberall seule). */
const WEGE = {
  prod: { karte: { [LS]: "an", [LPREM]: "an", [PREMIUM]: "an", [RESTE]: "an" }, modul: "../leitstandPremium/LeitstandPremium.jsx", ansicht: "LeitstandPremiumAnsicht" },
  ueberall: { karte: { [LS]: "an", [PREMIUM]: "an", [RESTE]: "an" }, modul: "../leitstand/Leitstand.jsx", ansicht: "LeitstandAnsicht" },
};
async function leitstand(weg, extra, offenStart) {
  await karte({ ...WEGE[weg].karte, ...extra });
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE);
  vi.doMock("../conceptReste/laden.js", async (orig) => {
    const o = await orig();
    return { ...o, useConceptPlan: (...a) => { LESEN.n += 1; return o.useConceptPlan(...a); }, useServerFakten: (...a) => { LESEN.n += 1; return o.useServerFakten(...a); } };
  });
  const M = await import(WEGE[weg].modul);
  return r(h(M[WEGE[weg].ansicht], { daten, faelle: FAELLE, heute: HEUTE, darf: true, onGehZu: () => {}, offenStart }));
}
/** Le premier maillon ouvert dont « Verlust je Projekt » porte au moins un projet (clé AN : le fil y apparaît). */
async function gliedMitProjekt(weg) {
  for (let n = 1; n <= 7; n += 1) if ((await leitstand(weg, { [FADEN]: "an" }, n)).includes('data-faden="projekt"')) return n;
  return null;
}

const BASIS_BAND = { [BAND]: "an", [PREMIUM]: "an", [RESTE]: "an" };

describe("① AUS = aujourd'hui, au caractère près", () => {
  it("bande premium : clé absente, « aus » ou « AN » → le même rendu qu'aujourd'hui (aucun fil)", async () => {
    const heute = await band(BASIS_BAND);
    expect(heute).toContain('data-anker="zwilling.modul-band"');
    expect(heute).not.toContain("zwilling.faden-premium");
    for (const w of ["aus", "AN", "true"]) expect(await band({ ...BASIS_BAND, [FADEN]: w }), w).toBe(heute);
  });
  for (const weg of Object.keys(WEGE)) it(`Leitstand premium (${weg}) : clé absente / « aus » / « AN » → le même rendu (même maillon ouvert)`, async () => {
    const n = await gliedMitProjekt(weg);
    expect(n, "le banc doit avoir un maillon avec des pertes par projet").not.toBeNull();
    const heute = await leitstand(weg, {}, n);
    expect(heute).toContain("Verlust je Projekt");
    expect(heute).not.toContain("zwilling.faden-premium");
    for (const w of ["aus", "AN"]) expect(await leitstand(weg, { [FADEN]: w }, n), w).toBe(heute);
  });
});

describe("② AN, bande premium", () => {
  it("sous le fait : Faden Schicht / Person / Projekt, avec le kit zcr- ; propre", async () => {
    const x = await band({ ...BASIS_BAND, [FADEN]: "an" });
    expect(x).toContain('data-anker="zwilling.faden-premium"');
    for (const a of ["schicht", "person", "projekt"]) expect(x).toContain(`data-faden="${a}"`);
    expect(x).toContain(".zcr-k{");
    sauber(x);
  });
  it("écran de paie : aucun fil (ni objet, ni personne)", async () => {
    const x = await band({ ...BASIS_BAND, [FADEN]: "an" }, "lohnauto");
    expect(x).not.toContain("zwilling.faden-premium");
    expect(x).not.toContain("Person Bank");
  });
  it("sans les lectures du fil (concept_reste éteinte) : rien n'est monté", async () => {
    const x = await band({ [BAND]: "an", [PREMIUM]: "an", [FADEN]: "an" });
    expect(x).not.toContain("zwilling.faden-premium");
  });
});

describe("③ AN, Leitstand premium", () => {
  for (const weg of Object.keys(WEGE)) it(`(${weg}) chaque projet de « Verlust je Projekt » porte « Faden: Projekt » ; aucune lecture avant le clic`, async () => {
    const n = await gliedMitProjekt(weg);
    LESEN.n = 0;
    const x = await leitstand(weg, { [FADEN]: "an" }, n);
    expect(x).toContain('data-ort="leitstand"');
    expect(x).toContain('data-faden="projekt"');
    expect(x).toContain('aria-expanded="false"');
    expect(LESEN.n).toBe(0);
    sauber(x);
  });
  it("(prod) sans maillon ouvert : aucun fil", async () => {
    expect(await leitstand("prod", { [FADEN]: "an" }, null)).not.toContain("zwilling.faden-premium");
  });
});

describe("④ le kit", () => {
  it("ouvert (offenStart projet) : le panneau du fil de l'objet, avec ses chiffres", async () => {
    await karte({ ...WEGE.prod.karte, [FADEN]: "an" });
    const { FadenKnoepfe } = await import("../conceptReste/BandReste.jsx");
    const x = r(h(FadenKnoepfe, { e: { baustelle: "Baustelle Bank" }, schichten: [], faelle: FAELLE, fakten: [], heute: HEUTE, offenStart: "projekt" }));
    expect(x).toContain('data-anker="zwilling.faden"');
    expect(x).toContain('data-objekt="projekt"');
    sauber(x);
  });
  it("BandFaden et ProjektFaden : clé éteinte → rien, même avec des données", async () => {
    await karte({ ...WEGE.prod.karte });
    const { BandFaden, ProjektFaden } = await import("../conceptReste/FadenPremium.jsx");
    expect(r(h(BandFaden, { e: FAELLE[0], reste: { an: true, plan: { schichten: [] }, fakten: { fakten: [] } }, faelle: FAELLE }))).toBe("");
    expect(r(h(ProjektFaden, { projekt: "Baustelle Bank" }))).toBe("");
  });
});

describe("⑤ les fichiers partagés", () => {
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
  it("App.jsx ne cite pas le fil premium ; les montages complètent des lignes existantes", () => {
    expect(lies("src/legacy/App.jsx")).not.toMatch(/FadenPremium|faden_premium/);
    const zmb = lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx").split("\n");
    expect(zmb.filter((l) => l.includes("fadenPremiumAn")).length).toBe(2);   // l'import (sur une ligne d'import) + la prop
    for (const l of [...zmb, ...lies("src/modules/zwillingRegler/premium/BandPremium.jsx").split("\n"), ...lies("src/modules/zwillingRegler/premium/LeitstandPremium.jsx").split("\n"), ...lies("src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx").split("\n")]) {
      const i = l.indexOf("//");
      if (i >= 0) expect(l.slice(i), "jamais derrière un « // »").not.toMatch(/FadenPremium|fadenPremiumAn|BandFaden|ProjektFaden/);
    }
  });
});
