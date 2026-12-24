// ============================================================
//  REPRISE · K8/9/12 (15.12.2026) — hotfix:lesbar_1215, compléments du lot 3 (même clé, pas encore en prod).
//  Les VRAIS composants rendus côté serveur sur le monde factice fixe ./zahlen-1215.welt.js, dont chaque valeur attendue est
//  calculée à la main dans son en-tête :
//   8 (R52) chaque pourcentage de la chaîne dit sa fenêtre (dates), sa base et le dernier maillon pris en compte — Lage
//      (héros du Leitstand), Leitstand (Kette der Stunde im Detail), Kette (KettePremium) ; le héros des Ziele et
//      Mein Zwilling › Regler (ZielePremium, monté) : banc Chromium zahlen-1215-chromium.test.js ;
//   9 (R54) Kraftstoff : « unbekannt » au lieu de 0,00 € ; sous-total connu, vrais zéros et montants manquants séparés ;
//  12 (R56) Selbstständigkeit : « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) », les deux nombres calculés.
//  Clé AUS (absente, « aus », autre valeur) : même HTML sous les trois formes, aucun mot ajouté.
//  Les cas du lot 3 restent vrais à côté (rien n'est retiré). TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

vi.setConfig({ testTimeout: 60000 });
const ZR = "../../modules/zwillingRegler";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
  "concept:leitstand_kette_reste_1214": "an", "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
  "zwilling:q3_konzept_1213": "an", "zwilling:regler_premium_1213": "an", "zwilling:autopilot_1214": "an",
  "hotfix:texte_1214": "an", "hotfix:anzeige_1214": "an",
};
const LB = "hotfix:lesbar_1215";
const AUS_FORMEN = [["absente", {}], ["« aus »", { [LB]: "aus" }], ["autre valeur", { [LB]: "AN" }]];
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<br\/>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const rahmen = (html) => [...html.matchAll(/<(?:span|small) data-lesbar="rahmen"[^>]*>([\s\S]*?)<\/(?:span|small)>/g)].map((m) => text(m[1]).trim().replace(/^· /, ""));

// Les valeurs d'or (calculées à la main : voir l'en-tête de zahlen-1215.welt.js). Entre un nombre et « km » / « l » : l'espace
// insécable (\u00a0) de la tuile d'hier (vorausO2.js).
const GOLD = Object.freeze({
  lage: "Zeitraum 14.12.2026 · Basis 32 Std. aus beendeten Schichten · gemessen bis „Nachgewiesen“ (Schritt 5 von 7)",
  kette: "Zeitraum 07.12.–15.12.2026 · Basis 224 Std. aus beendeten Schichten · gemessen bis „Bestätigt“ (Schritt 3 von 7)",
  kraftA: { wert: "unbekannt", fuss: "teilweise erfasst · 0 von 7 Fahrten mit Betrag · 7 Fahrten ohne Beträge · 70\u00a0km · 7\u00a0l" },
  kraftB: { wert: "unbekannt", fuss: "teilweise erfasst · 2 von 9 Fahrten mit Betrag · Teilsumme 21,50 € (1 Fahrt mit 0,00 €) · 7 Fahrten ohne Beträge · 170\u00a0km · 15\u00a0l" },
  katalog: "765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll)",
});

async function karteSetzen(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
}

/** Tous les rendus du monde fixe, sous une carte de clés. */
async function welt(extra, { heuteStart } = {}) {
  await karteSetzen({ ...BASIS, ...extra });
  const W = await import("./zahlen-1215.welt.js");
  (await import("../../lib/woche.js")).setBestaetigungsTor(W.bestaetigungsTor());
  const jetzt = new Date(W.JETZT);
  const { LeitstandPremiumAnsicht } = await import(`${ZR}/leitstandPremium/LeitstandPremium.jsx`);
  const { leitstandRechnen } = await import(`${ZR}/leitstandPremium/modell.js`);
  const { ketteBerechnen } = await import(`${ZR}/kettePremium/wahrheit.js`);
  const { ketteZiele } = await import(`${ZR}/reglerPremium/modell.js`);
  const { default: KettenZielBand } = await import(`${ZR}/reglerPremium/KettenZielBand.jsx`);
  const { default: KettePremium } = await import(`${ZR}/kettePremium/KettePremium.jsx`);
  const { default: KetteResteKarte } = await import(`${ZR}/ketteReste1214/KetteResteKarte.jsx`);
  const { kraftstoffJeKw, kraftstoffKachel } = await import(`${ZR}/q3/vorausO2.js`);
  const { default: SelbstWahl } = await import(`${ZR}/selbst/SelbstWahl.jsx`);
  const ls = W.leitstand();
  const lr = leitstandRechnen(ls, [], W.HEUTE, "woche");
  const sk = W.kette();
  const rechnung = ketteBerechnen(sk, [], W.HEUTE);
  const modell = ketteZiele(rechnung, {});
  const kw = (p) => kraftstoffJeKw({ wochen: [W.KRAFTSTOFF_WOCHE], sd: W.KRAFTSTOFF_SD, basis: W.KRAFTSTOFF_BASIS, prognose: p }).wochen[0];
  const voll = { summe: { anzahl: 2, offen: 0, geschaetzt: 0, vollstaendig: true, km: 100, liter: 8, eur: 21.5 }, fahrten: [{ eur: 0 }, { eur: 21.5 }] };
  const o = {
    W, lr, rechnung, modell,
    lage: r(h(LeitstandPremiumAnsicht, { daten: ls, faelle: [], heute: W.HEUTE, jetzt, darf: true, porten: { autonomieMelden: () => {} } })),
    reste: r(h(KetteResteKarte, { daten: ls, faelle: [], heute: W.HEUTE, jetzt, kette: lr.kette, soll: lr.soll, sk })),
    kette: r(h(KettePremium, { daten: sk, heute: W.HEUTE, jetzt })),
    ziele: r(h(KettenZielBand, { modell, darf: false, setzen: async () => ({}) })),
    kraftA: kraftstoffKachel(kw(W.kraftstoffA)), kraftB: kraftstoffKachel(kw(W.kraftstoffB)), kraftVoll: kraftstoffKachel(kw(() => voll)),
    selbst: r(h(SelbstWahl, { start: W.selbst(), porten: { lesen: vi.fn(), setzen: vi.fn() }, ...(heuteStart !== undefined ? { heuteStart } : {}) })),
  };
  vi.unstubAllGlobals();
  return o;
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const uhr = async () => { const W = await import("./zahlen-1215.welt.js"); vi.setSystemTime(new Date(W.JETZT)); };

describe("K8/9/12 · les outils purs (src/lib/lesbarZahlen1215.js)", () => {
  it("fensterText, letztesGlied, rahmenText : dates, base, dernier maillon ; rien d'inventé", async () => {
    const Z = await import("../../lib/lesbarZahlen1215.js");
    expect(Z.fensterText("2026-12-07", "2026-12-15")).toBe("07.12.–15.12.2026");
    expect(Z.fensterText("2026-12-14", "2026-12-14")).toBe("14.12.2026");
    expect(Z.fensterText("2026-12-28", "2027-01-03")).toBe("28.12.2026–03.01.2027");
    expect(Z.fensterText("2026-12-14", "2026-12-13")).toBe("");   // un lundi sans jour clos : aucune fenêtre, jamais une fausse
    expect(Z.fensterText("kaputt", "2026-12-13")).toBe("");
    expect(Z.letztesGlied([{ nr: 1, label: "Beauftragt", gemessen: true }, { nr: 4, label: "Durchgeführt", gemessen: false }, { nr: 5, label: "Nachgewiesen", gemessen: true }])).toEqual({ nr: 5, label: "Nachgewiesen" });
    expect(Z.letztesGlied([])).toBe(null);
    expect(Z.rahmenText({ von: "2026-12-07", bis: "2026-12-15", basis: 224, letzte: { nr: 3, label: "Bestätigt" } })).toBe(GOLD.kette);
    expect(Z.rahmenText({ von: "2026-12-21", bis: null, basis: 1052.04, letzte: null })).toBe("Zeitraum 21.12.–27.12.2026 · Basis 1.052 Std. beauftragt");
    expect(Z.rahmenText({ basis: 948.75 })).toBe("Basis 948,8 Std. beauftragt");
    expect(Z.rahmenText({})).toBe("");
  });
  it("kraftstoffUnbekannt, nullFahrten : jamais un total quand un montant manque", async () => {
    const Z = await import("../../lib/lesbarZahlen1215.js");
    expect(Z.kraftstoffUnbekannt({ fahrten: 7, offen: 7, eur: 0, nullen: 0, km: 70, liter: 7 })).toEqual({ ...GOLD.kraftA, ton: "warn" });
    expect(Z.kraftstoffUnbekannt({ fahrten: 9, offen: 7, eur: 21.5, nullen: 1, km: 170, liter: 15 })).toEqual({ ...GOLD.kraftB, ton: "warn" });
    expect(Z.kraftstoffUnbekannt({ fahrten: 2, offen: 1, eur: 0, nullen: 1, km: 0, liter: 0 }).fuss).toBe("teilweise erfasst · 1 von 2 Fahrten mit Betrag · Teilsumme 0,00 € (1 Fahrt mit 0,00 €) · 1 Fahrt ohne Betrag · 0\u00a0km · 0\u00a0l");
    expect(Z.kraftstoffUnbekannt({ fahrten: 2, offen: 0, eur: 21.5 })).toBe(null);
    expect(Z.kraftstoffUnbekannt({ fahrten: 2, offen: 2, eur: 0, preisFehlt: true })).toBe(null);
    expect(Z.nullFahrten([{ eur: 0 }, { eur: null }, { eur: 21.5 }, {}])).toBe(1);
    expect(Z.nullFahrten(null)).toBe(null);
  });
  it("katalogSatz, heuteAusgefuehrt : les lignes du catalogue et la trace du jour ; sans trace : « nicht gelesen », jamais 0", async () => {
    const Z = await import("../../lib/lesbarZahlen1215.js");
    const W = await import("./zahlen-1215.welt.js");
    const v4 = W.selbst().vorschau[3];
    expect(Z.katalogSatz(v4, W.automatikHeute(0))).toBe(GOLD.katalog);
    expect(Z.katalogSatz(v4, W.automatikHeute(2))).toBe("765 Katalogeinträge, heute 2 ausgeführt (laut Protokoll)");
    expect(Z.katalogSatz({ allein: 661, bleiben: 104 }, W.automatikHeute(0))).toBe(GOLD.katalog);   // sans « aktionen » : 661 + 104
    expect(Z.katalogSatz(v4, undefined)).toBe("765 Katalogeinträge");
    for (const kaputt of [null, { fehler: "x" }, { automatisch_heute: 3 }, { autopilot: true }, { autopilot: true, automatisch_heute: -1 }]) {
      expect(Z.katalogSatz(v4, kaputt), JSON.stringify(kaputt)).toBe("765 Katalogeinträge, heute: nicht gelesen");
    }
    expect(Z.katalogSatz({}, W.automatikHeute(0))).toBe("");
  });
});

describe("K8 (R52) · fenêtre, base et dernier maillon près de chaque pourcentage", () => {
  it("le monde fixe donne bien les nombres calculés à la main (modèles d'aujourd'hui, inchangés)", async () => {
    await uhr();
    const { lr, rechnung, modell } = await welt({ [LB]: "an" });
    expect(lr.fenster).toMatchObject({ montag: "2026-12-14", bis: "2026-12-14" });
    expect(lr.kette.glieder.map((g) => (g.gemessen ? g.wirksam : null))).toEqual([32, 32, 24, null, 0, null, null]);
    expect(rechnung.zeitraum).toMatchObject({ von: "2026-12-07", bis: "2026-12-15", kw: "KW 50–51" });
    expect(rechnung.kette.glieder.map((g) => (g.gemessen ? g.wirksam : null))).toEqual([224, 224, 208, null, null, null, null]);
    expect([modell.basis, modell.ohneVerlustH, modell.luecke, modell.letzte]).toEqual([224, 208, 16, 3]);
  });
  it("AN · Lage (héros du Leitstand) : « 0 % » expliqué — 14.12.2026, 32 Std. beauftragt, bis „Nachgewiesen“", async () => {
    await uhr();
    const { lage } = await welt({ [LB]: "an" });
    const t = text(lage);
    expect(t).toContain("bis zum Ende der Kette 0 von 32 Std · KW 51 · Stand");   // le lot 3, intact
    expect(rahmen(lage)).toEqual([GOLD.lage]);
  });
  it("AN · Leitstand (Kette der Stunde im Detail) : la période de la mesure, sa base et son dernier maillon", async () => {
    await uhr();
    const { reste } = await welt({ [LB]: "an" });
    expect(text(reste)).toContain("Zeitraum: KW 50–51 · 07.12.–15.12.2026 · Stand ");
    expect(rahmen(reste)).toEqual(["Basis 224 Std. aus beendeten Schichten · gemessen bis „Bestätigt“ (Schritt 3 von 7)"]);
  });
  it("AN · Kette (KettePremium) : « Angekommen » avec sa fenêtre, sa base et son dernier maillon", async () => {
    await uhr();
    const { kette } = await welt({ [LB]: "an" });
    expect(text(kette)).toMatch(/Angekommen 208 Std\. bis „Bestätigt“ · 92,9 % · 208 von 224 Std · KW 50–51 /);   // le lot 3, intact
    expect(rahmen(kette)).toEqual([GOLD.kette]);
  });
  it("AN · Ziele (KettenZielBand) : le maillon 1 garde la ligne du lot 3 — le cadre est au-dessus, dans le héros (banc Chromium)", async () => {
    await uhr();
    const { ziele } = await welt({ [LB]: "an" });
    expect(text(ziele)).toContain("224 Std. aus Wochenplan · KW 50–51 Basis");   // à 390, une date de plus chevauchait le numéro du maillon
    expect(rahmen(ziele)).toEqual([]);
  });
  it.each(AUS_FORMEN)("AUS (%s) : Lage, Leitstand, Kette, Ziele identiques à la clé absente, sans cadre", async (_n, k) => {
    await uhr();
    const ref = await welt({});
    const x = await welt(k);
    for (const f of ["lage", "reste", "kette", "ziele"]) {
      expect(x[f], f).toBe(ref[f]);
      expect(x[f], f).not.toContain("data-lesbar");
      expect(text(x[f]), f).not.toMatch(/Zeitraum 14\.12\.2026|Basis [\d.,]+ Std\. beauftragt|gemessen bis „/);
    }
  });
});

describe("K9 (R54) · Kraftstoff : « unbekannt », jamais 0,00 € quand des montants manquent", () => {
  it("AN · sept Fahrten sans montant : « unbekannt » ; puis un vrai zéro et un prix connu : séparés", async () => {
    await uhr();
    const o = await welt({ [LB]: "an" });
    expect({ wert: o.kraftA.wert, fuss: o.kraftA.fuss }).toEqual(GOLD.kraftA);
    expect({ wert: o.kraftB.wert, fuss: o.kraftB.fuss }).toEqual(GOLD.kraftB);
    expect([o.kraftA.ton, o.kraftB.ton]).toEqual(["warn", "warn"]);
    expect(o.kraftVoll).toEqual({ wert: "21,50 €", fuss: "100\u00a0km · 8\u00a0l · 2 Fahrten", ton: "ok" });   // rien ne manque : la tuile d'hier
  });
  it.each(AUS_FORMEN)("AUS (%s) : la tuile d'hier (0,00 € · … · 7 ohne Betrag)", async (_n, k) => {
    await uhr();
    const o = await welt(k);
    expect(o.kraftA).toEqual({ wert: "0,00 €", fuss: "70\u00a0km · 7\u00a0l · 7 ohne Betrag", ton: "warn" });
    expect(o.kraftB).toEqual({ wert: "21,50 €", fuss: "170\u00a0km · 15\u00a0l · 7 ohne Betrag", ton: "warn" });
  });
});

describe("K12 (R56) · Selbstständigkeit : « 765 Katalogeinträge, heute 0 ausgeführt »", () => {
  it("AN · la ligne sous l'aperçu ; trace illisible : « nicht gelesen » ; pas encore lue : le catalogue seul", async () => {
    await uhr();
    const W = await import("./zahlen-1215.welt.js");
    const t0 = text((await welt({ [LB]: "an" }, { heuteStart: W.automatikHeute(0) })).selbst);
    expect(t0).toContain("661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir");   // le lot 3, intact
    expect(t0).toContain(GOLD.katalog);
    expect(t0).toContain("Eingestellt heißt: erlaubt. Ausgeführt ist nur, was eine Spur im Protokoll hat.");
    expect(text((await welt({ [LB]: "an" }, { heuteStart: { fehler: "Keine Berechtigung" } })).selbst)).toContain("765 Katalogeinträge, heute: nicht gelesen");
    const t2 = text((await welt({ [LB]: "an" })).selbst);
    expect(t2).toContain("765 Katalogeinträge");
    expect(t2).not.toMatch(/heute \d+ ausgeführt/);
  });
  it("AN · la porte de la trace : netz_automatik_heute(), le même compteur que la carte Autopilot ; AUS : aucune porte", async () => {
    await karteSetzen({ ...BASIS, [LB]: "an" });
    const rpc = vi.fn(async () => ({ autopilot: true, automatisch_heute: 0 }));
    const P = (await import(`${ZR}/selbst/selbst.js`)).selbstPorten(rpc);
    expect(typeof P.heute).toBe("function");
    expect(await P.heute()).toEqual({ autopilot: true, automatisch_heute: 0 });
    expect(rpc).toHaveBeenCalledWith("netz_automatik_heute", {});
    for (const [, k] of AUS_FORMEN) {
      await karteSetzen({ ...BASIS, ...k });
      expect(Object.keys((await import(`${ZR}/selbst/selbst.js`)).selbstPorten(rpc)).sort()).toEqual(["lesen", "setzen"]);
    }
  });
  it("vorschauSatz(v, heute) : la phrase du registre Z (Z-REG-02) quand la trace est donnée ; sans trace, la phrase du lot 3", async () => {
    const W = await import("./zahlen-1215.welt.js");
    await karteSetzen({ ...BASIS, [LB]: "an" });
    let S = await import(`${ZR}/selbst/selbst.js`);
    const v = { allein: 661, bleiben: 104, warum: { lohn: 14, projekte: 40, eigene: 50 } };
    expect(S.vorschauSatz(v, W.automatikHeute(0))).toBe(`661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn · ${GOLD.katalog}`);
    expect(S.vorschauSatz(v, null)).toMatch(/ · 765 Katalogeinträge, heute: nicht gelesen$/);
    expect(S.vorschauSatz(v)).toBe("661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn");
    for (const [, k] of AUS_FORMEN) {
      await karteSetzen({ ...BASIS, ...k });
      S = await import(`${ZR}/selbst/selbst.js`);
      expect(S.vorschauSatz(v, W.automatikHeute(0))).toBe("661 Aktionen laufen von allein · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn");
    }
    vi.unstubAllGlobals();
  });
  it.each(AUS_FORMEN)("AUS (%s) : la Selbstständigkeit d'hier, même avec une trace donnée", async (_n, k) => {
    await uhr();
    const W = await import("./zahlen-1215.welt.js");
    const ref = (await welt({})).selbst;
    const x = (await welt(k, { heuteStart: W.automatikHeute(0) })).selbst;
    expect(x).toBe(ref);
    expect(x).not.toContain("Katalogeinträge");
    expect(text(x)).toContain("661 Aktionen laufen von allein");
  });
});

describe("K8/9/12 · garde-fous", () => {
  it("ni <select>, ni champ date/heure, ni #000, ni px (sauf 1px) dans les rendus AN ; jamais la paie", async () => {
    await uhr();
    const W = await import("./zahlen-1215.welt.js");
    const o = await welt({ [LB]: "an" }, { heuteStart: W.automatikHeute(0) });
    for (const html of [o.lage, o.reste, o.kette, o.ziele, o.selbst]) {
      expect(html).not.toMatch(/<select/);
      expect(html).not.toMatch(/type="(date|time|datetime-local)"/);
      expect(html).not.toMatch(/#000\b/);
      expect(html).not.toMatch(/view:\s*"lohn/);
    }
    const fs = await import("node:fs");
    const lib = fs.readFileSync(new URL("../../lib/lesbarZahlen1215.js", import.meta.url), "utf8");
    expect(lib.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b|#000\b|<select/);
    expect(lib).not.toMatch(/lohn/i);
  });
});
