// ============================================================
//  Z1 · Q6 (13.12.2026) — les PARTIEL/MANQUE du contre-audit réalisés côté client, clé zwilling:q6_konzept_1213 :
//   ① 16.4 / 16.6 « une seule carte, du fait à la prévision » : modèle (fait = exception la plus chère ; prévision =
//      même cause sur les Schichten planifiées de la semaine prochaine ; sans plan : « keine Prognose ») ;
//   ② la carte dans le Leitstand premium (AN) ; AUS : aucune trace ;
//   ③ 15.14 / 15.15 « Einstellen » : ≤ 3 éléments par profil, maillon principal = celui qui perd le plus ; titulaire nommé (④) ;
//   ④ l'onglet dans le Regler (AN) sans <select> ni date ; AUS : le Regler d'hier au caractère près.
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const BASIS = { "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_premium_1213": "an" };
const Q6 = "zwilling:q6_konzept_1213";
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" }, createdAt: `${HEUTE}T06:00:00Z` },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 3 },
];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  return { W, daten };
}
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });
const sauber = (x) => {
  expect(x).not.toMatch(/<select/i);
  expect(x).not.toMatch(/type="date"/);
  expect(x).not.toMatch(/undefined|NaN|\[object/);
};

describe("① du fait à la prévision : le modèle", () => {
  it("le fait est l'exception la plus chère de la semaine ; la prévision vient de la semaine prochaine ; sans plan : rien d'inventé", async () => {
    const { daten } = await lade(BASIS);
    const { faktenPrognose } = await import("../q6/prognose.js");
    const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
    const fp = faktenPrognose(daten, FAELLE, HEUTE);
    const jetzt = leitstandRechnen(daten, FAELLE, HEUTE, "woche");
    expect(fp.fakt.regel).toBe(jetzt.aus[0].regel);
    const n = leitstandRechnen(daten, FAELLE, HEUTE, "naechste");
    if (fp.prognose) {
      expect(fp.prognose.basis).toBeGreaterThan(0);
      const g = n.aus.find((a) => a.regel === fp.fakt.regel);
      expect(fp.prognose.gleich ? fp.prognose.gleich.stunden : 0).toBe(g && g.stunden > 0 ? g.stunden : 0);
    }
    const ohnePlan = { ...daten, weeks: daten.weeks.filter((w) => leitstandRechnen({ ...daten, weeks: [w] }, [], HEUTE, "naechste").kette.glieder[0].gemessen !== true) };
    const leer = faktenPrognose(ohnePlan, FAELLE, HEUTE);
    expect(leer && leer.prognose).toBeNull();
    expect(faktenPrognose(null, FAELLE, HEUTE)).toBeNull();
  });
});

describe("② la carte dans le Leitstand premium", () => {
  const html = async (q6) => {
    const { daten } = await lade({ ...BASIS, "zwilling:leitstand_premium_1213": "an", ...(q6 ? { [Q6]: q6 } : {}) });
    const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
    return r(h(LeitstandPremiumAnsicht, { daten, faelle: FAELLE, heute: HEUTE, darf: true, onGehZu: () => {}, porten: { sollSetzen: async () => ({}), autonomieMelden: async () => ({}) } }));
  };
  it("AN : une carte, fait → prévision → options, un seul bouton principal", async () => {
    const x = await html("an");
    sauber(x);
    const i = x.indexOf('data-anker="zwilling.leitstand.fakt-prognose"');
    expect(i).toBeGreaterThan(0);
    const karte = x.slice(i, x.indexOf("</section>", i));
    expect(karte).toContain("Fakt · diese Woche");
    expect(karte).toContain("Prognose · nächste Woche");
    expect((karte.match(/class="zp-aktion"/g) || []).length).toBe(1);
  });
  it("AUS (absente, « aus », « AN ») : aucune carte, HTML identique", async () => {
    const ohne = await html(null);
    expect(ohne).not.toContain("fakt-prognose");
    for (const v of ["aus", "AN"]) expect(await html(v)).toBe(ohne);
  });
});

describe("③ Einstellen : trois éléments au plus", () => {
  it("chaque profil ≤ 3 ; maillon principal = la plus grande perte ; profils à maillon d'abord", async () => {
    await lade(BASIS);
    const { einstellZeilen, hauptGlied, stufenVon, MAX_ELEMENTE } = await import("../q6/einstellen.js");
    const { MATRIX } = await import("./hotfix-regler-1213.welt.js");
    expect(MAX_ELEMENTE).toBe(3);
    const glieder = [{ nr: 2, verlust: 10 }, { nr: 3, verlust: 40 }, { nr: 4, verlust: 5 }];
    expect(hauptGlied("einsatzleiter", glieder).nr).toBe(3);
    expect(hauptGlied("einsatzleiter", []).nr).toBe(2);
    expect(hauptGlied("verwaltung", glieder)).toBeNull();
    expect(stufenVon("lohn", [{ v: ["lohn"], stufe: 1 }, { v: ["lohn", "qm"], stufe: 3 }, { v: ["qm"], stufe: 2 }])).toEqual({ anzahl: 2, min: 1, max: 3 });
    const z = einstellZeilen(MATRIX, { glieder, soll: { 3: { wert: 0.95, quelle: "leitung" } }, autonomie: [{ v: ["lohn"], stufe: 2 }] });
    expect(z.length).toBe(MATRIX.length);
    for (const x of z) expect(x.elemente.length).toBeLessThanOrEqual(3);
    expect(z[0].profil).toBe("einsatzleiter");
    expect(z[0].glied).toMatchObject({ nr: 3, verlust: 40, soll: { wert: 0.95 } });
    const mitGlied = z.findIndex((x) => !x.glied);
    expect(z.slice(mitGlied).every((x) => !x.glied)).toBe(true);
    expect(z.find((x) => x.profil === "lohn").elemente).toEqual(["ziel", "vertretung", "stufe"]);
    expect(z.find((x) => x.profil === "verwaltung").elemente).toEqual(["vertretung"]);
  });
});

describe("④ l'onglet « Einstellen » du Regler", () => {
  const panel = async (karte, tabStart = "ziele") => {
    const { W } = await lade(karte);
    const A = await import("../etape7/ReglerSeite.jsx");
    const start = W.lesen(true);
    return r(h(A.ReglerPanel, { start, seite: true, tabStart, porten: { lesen: async () => start, autonomieLesen: async () => ({ zeilen: [] }) } }));
  };
  it("AN : l'onglet existe ; chaque carte ≤ 3 éléments ; ni <select> ni date", async () => {
    const x = await panel({ ...BASIS, [Q6]: "an" }, "einstellen");
    sauber(x);
    expect(x).toContain('data-tab="einstellen"');
    expect(x).toContain('data-anker="zwilling.regler.premium.einstellen"');
    const n = [...x.matchAll(/data-elemente="(\d)"/g)].map((m) => Number(m[1]));
    expect(n.length).toBe(15);
    for (const k of n) expect(k).toBeLessThanOrEqual(3);
    expect((x.match(/data-element="/g) || []).length).toBe(n.reduce((a, b) => a + b, 0));
  });
  it("15.14 : le titulaire nommé (Leitung) — noms et « abwesend » sans motif ; sans réponse : le nombre de comptes", async () => {
    const { W } = await lade({ ...BASIS, [Q6]: "an" });
    const E = (await import("../q6/Einstellen.jsx")).default;
    const daten = W.lesen(true);
    const p0 = daten.matrix[0].profil, p1 = daten.matrix[1].profil;
    const titulare = [{ profil: p0, titulare: [{ name: "Konto A (erfunden)", abwesend: false }, { name: "Konto B (erfunden)", abwesend: true }] }, { profil: p1, titulare: [] }];
    const mit = r(h(E, { daten, P: { autonomieLesen: async () => ({ zeilen: [] }) }, titulareStart: titulare, porten: {} }));
    sauber(mit);
    expect(mit).toContain('data-anker="zwilling.regler.einstellen.titulare"');
    expect(mit).toContain("Getragen von");
    expect(mit).toContain("Konto A (erfunden)");
    expect(mit).toContain("Konto B (erfunden) · abwesend");
    expect(mit).toContain("niemand — das Profil ist unbesetzt");
    const ohne = r(h(E, { daten, P: { autonomieLesen: async () => ({ zeilen: [] }) }, porten: {} }));
    sauber(ohne);
    expect(ohne).not.toContain("zwilling.regler.einstellen.titulare");
    expect(ohne).toContain(`<b>Konten</b><span>${daten.matrix[0].konten}</span>`);
  });
  it("AUS (absente, « aus », « AN ») : pas d'onglet, le Regler d'hier au caractère près", async () => {
    const ohne = await panel(BASIS);
    expect(ohne).not.toContain('data-tab="einstellen"');
    for (const v of ["aus", "AN"]) expect(await panel({ ...BASIS, [Q6]: v })).toBe(ohne);
  });
});
