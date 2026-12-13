// ============================================================
//  Z1 · HOTFIX HF1 (13.12.2026) — BANC « KETTE DER STUNDE » SUR LES CHIFFRES EXACTS DE LA CAPTURE DE LA PROD.
//   ① AUS (les deux clés éteintes) : le rendu est À L'OCTET celui du composant d'avant le hotfix (référence figée
//      hotfix-kette-1213.aus-gold.json, rendue depuis StundenKette.jsx du commit f42baf4965) — et il montre bien le défaut :
//      Durchgeführt 0 h, Engpass Durchgeführt, Nachgewiesen 0 h « ohne Verlust » (System : « nicht gemessen » depuis le correctif fix1 du 13.12, seul écart re-rendu).
//   ② fix:stundenkette_wahrheit_1213 : 1.052 / 1.032 / 964,8 inchangés ; plus aucun 0 trompeur ; le goulot est Bestätigt ;
//      la Lücke = beauftragt − dernier maillon mesuré (87,2 h, jamais plus que beauftragt) ; System « nicht gemessen » ;
//      file non lue ⇒ aucune condition « in Ordnung » ; les heures bloquées viennent des 4 semaines À VENIR.
//   ③ source non lue / rien encore constaté : « nicht gemessen » / « noch nicht erfasst », jamais Engpass, jamais Lücke.
//   ④ PREUVE de l'arrondi : 1500 mondes tirés — les pertes affichées se télescopent exactement, la Lücke ≤ beauftragt ;
//      l'ancien calcul, lui, dépasse beauftragt (la cause du « 1.052,1 h Lücke » pour « 1.052 h beauftragt »).
//   ⑤ zwilling:kette_premium_1213 : la vue de direction (7 maillons, flux, Engpass, période, heure, conditions groupées) ;
//      ni <select> ni date native ; AUS : pas de vue premium.
//   ⑥ la lecture : une lecture tombée vaut null (« nicht gemessen »), jamais {}.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const BASIS = { "zwilling:stundenkette_1213": "an" };
const WAHR = { ...BASIS, "fix:stundenkette_wahrheit_1213": "an" };
const PREM = { ...WAHR, "zwilling:kette_premium_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});   // comme en prod : un état de Durchführung VIDE posé au démarrage
  return { ...(await import("../components/StundenKette.jsx")), ...(await import("../kettePremium/wahrheit.js")) };
}
const datenVon = (mag = { durch: {}, ist: {}, anwesen: {} }, extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt" }] }, stand: W.JETZT, ...mag, zukunft: W.zukunft(), ...extra });
const ansicht = (M, daten, faelle = W.faelle()) => r(h(M.StundenKetteAnsicht, { daten, faelle, heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true }));
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const glied = (html, key) => text((html.split(`data-glied="${key}"`)[1] || "").split("</button>")[0]);

describe("① AUS : à l'octet comme avant le hotfix — et le défaut de la capture y est", () => {
  const GOLD = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.aus-gold.json"), "utf8"));
  it("les quatre rendus de référence, identiques", async () => {
    const M = await lade(BASIS);
    expect(ansicht(M, datenVon())).toBe(GOLD.prod);
    expect(ansicht(M, datenVon({}), null)).toBe(GOLD.ohneFaelle);
    expect(ansicht(M, datenVon(W.erfasst()))).toBe(GOLD.erfasst);
    expect(r(h(M.StundenKetteAnsicht, { daten: { weeks: null }, heute: W.HEUTE }))).toBe(GOLD.leer);
  });
  it("le défaut reproduit, chiffre par chiffre : 1.052 / 1.032 −20 / 964,8 −67,2 / 0 h Engpass / 0 h « ohne Verlust » (System : nicht gemessen depuis fix1)", async () => {
    const M = await lade(BASIS);
    const html = ansicht(M, datenVon());
    expect(glied(html, "beauftragt")).toContain("1.052 Std.");
    expect(glied(html, "geplant")).toMatch(/1\.032 Std. − 20 Std./);
    expect(glied(html, "bestaetigt")).toMatch(/964,8 Std. − 67,2 Std./);
    expect(glied(html, "durchgefuehrt")).toMatch(/ 0 Std. − 964,8 Std. Engpass/);
    expect(glied(html, "nachgewiesen")).toMatch(/ 0 Std. ohne Verlust/);
    expect(text(html)).toContain("Engpass: Durchgeführt");
    expect(text(html)).toContain("gerade eben");
    // fusion fix1 (13.12, audit A) : une condition sans règle n'est plus « in Ordnung » même AUS — « nicht gemessen » (référence re-rendue, seul écart)
    expect(text((html.split('data-bedingung="system"')[1] || "").split("</li>")[0])).toContain("nicht gemessen");
  });
});

describe("② fix:stundenkette_wahrheit_1213 : plus aucun faux chiffre", () => {
  it("la chaîne de la capture, vraie", async () => {
    const M = await lade(WAHR);
    const { kette, bed, zeitraum } = M.ketteBerechnen(datenVon(), W.faelle(), W.HEUTE);
    const g = Object.fromEntries(kette.glieder.map((x) => [x.key, x]));
    expect([g.beauftragt.wirksam, g.geplant.wirksam, g.bestaetigt.wirksam]).toEqual([1052, 1032, 964.8]);
    expect([g.geplant.verlust, g.bestaetigt.verlust]).toEqual([20, 67.2]);
    // Durchgeführt : seules les heures prouvées (ici par les LN arrivés), le reste « noch nicht erfasst » — jamais 0, jamais une perte
    expect(g.durchgefuehrt.wirksam).toBe(472);
    expect(g.durchgefuehrt.offen).toBe(492.8);
    expect(g.durchgefuehrt.verlust).toBe(0);
    expect(g.nachgewiesen.wirksam).toBe(472);
    expect(kette.engpass).toBe(3);
    expect(kette.luecke).toBe(87.2);
    expect(kette.luecke).toBeLessThanOrEqual(g.beauftragt.wirksam);
    expect(kette.luecke).toBe(Math.round((1052 - 472 - 492.8) * 10) / 10);
    expect(zeitraum.text).toBe("KW 49–50 · 30.11.–13.12.2026");
    const b = Object.fromEntries(bed.map((x) => [x.key, x]));
    expect(b.system.status).toBe("nicht_gemessen");
    expect(b.einweisung).toMatchObject({ status: "blockiert", stunden: 64, faelle: 2 });   // 2 Schichten futures × 4 personnes × 8 h
    expect(b.fahrzeug).toMatchObject({ status: "blockiert", stunden: 24 });
    expect(b.kraftstoff).toMatchObject({ status: "faelle", faelle: 3 });
    expect(b.person_regel.status).toBe("ok");
    expect(b.person_regel.geprueft).toBe(128);   // 4 semaines à venir : 4 × (20 + 12) Schichten
  });
  it("une semaine réellement relevée : la perte du maillon 4 est le constat « nicht durchgeführt » (16 h), le reste offen", async () => {
    const M = await lade(WAHR);
    const { kette } = M.ketteBerechnen(datenVon(W.erfasst()), W.faelle(), W.HEUTE);
    const g4 = kette.glieder[3];
    expect([g4.wirksam, g4.offen, g4.verlust]).toEqual([772.8, 176, 16]);
    expect(kette.engpass).toBe(3);
    expect(kette.luecke).toBe(103.2);
    const weiche = g4.teile.find((t) => t.projekt === W.BAUSTELLEN.B);
    expect(weiche.verlust).toBe(16);
  });
  it("l'écran d'hier sous la clé : plus de 0 h, plus de faux Engpass, plus de faux « in Ordnung », la période et l'heure réelle", async () => {
    const M = await lade(WAHR);
    const html = ansicht(M, datenVon());
    expect(glied(html, "durchgefuehrt")).not.toMatch(/ 0 Std./);
    expect(glied(html, "durchgefuehrt")).not.toContain("Engpass");
    expect(glied(html, "nachgewiesen")).not.toMatch(/ 0 Std./);
    expect(glied(html, "nachgewiesen")).not.toContain("ohne Verlust");
    expect(text(html)).toContain("Engpass: Bestätigt");
    expect(text(html)).toContain("87,2 Std. Lücke");
    expect(text(html)).toContain("KW 49–50 · 30.11.–13.12.2026");
    expect(text(html)).toContain("Stand 08:14 Uhr");
    expect(text(html)).not.toContain("gerade eben");
    expect(text((html.split('data-bedingung="system"')[1] || "").split("</li>")[0])).toContain("nicht gemessen");
  });
  it("file du Kompass non lue (null) : aucune condition ne se dit « in Ordnung »", async () => {
    const M = await lade(WAHR);
    const { bed } = M.ketteBerechnen(datenVon(), null, W.HEUTE);
    expect(bed.every((b) => b.status === "nicht_gemessen")).toBe(true);
    expect(text(ansicht(M, datenVon(), null))).not.toContain("in Ordnung");
  });
});

describe("③ source non lue / rien encore constaté : jamais un zéro, jamais un goulot, jamais une Lücke", () => {
  it("aucun magasin du constat lu, LN non lu : maillons 4 et 5 « nicht gemessen »", async () => {
    const M = await lade(WAHR);
    const { kette } = M.ketteBerechnen(datenVon({ durch: null, ist: null, anwesen: null }, { lnState: null }), W.faelle(), W.HEUTE);
    expect(kette.glieder[3]).toMatchObject({ gemessen: false, status: "nicht_gelesen", verlust: 0 });
    expect(kette.glieder[4]).toMatchObject({ gemessen: false, status: "nicht_gelesen", verlust: 0 });
    expect(kette.engpass).toBe(3);
    expect(kette.luecke).toBe(87.2);
  });
  it("magasins lus mais vides (rien constaté, aucun LN) : « noch nicht erfasst »", async () => {
    const M = await lade(WAHR);
    const d = datenVon({ durch: {}, ist: {}, anwesen: {} }, { lnState: {} });
    const { kette } = M.ketteBerechnen(d, W.faelle(), W.HEUTE);
    expect(kette.glieder[3]).toMatchObject({ gemessen: false, status: "nicht_erfasst", offen: 964.8 });
    expect(kette.engpass).toBe(3);
    expect(kette.luecke).toBe(87.2);
    expect(glied(ansicht(M, d), "durchgefuehrt")).toContain("noch nicht erfasst");
  });
});

describe("④ PREUVE de l'arrondi (cause du « 1.052,1 h Lücke »)", () => {
  it("1500 mondes : Σ pertes affichées = Lücke, Lücke ≤ beauftragt ; l'ancien calcul dépasse beauftragt", async () => {
    const { ketteWahrRechnen } = await import("../kettePremium/wahrheit.js");
    const { ketteSumme } = await import("../stundenKette.js");
    let seed = 11, altZuViel = 0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let n = 0; n < 1500; n++) {
      const summe = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((nr) => [nr, { ja: 0, offen: 0, nein: 0 }]));
      const jeBaustelle = {}, alt = {};
      for (let p = 0; p < 1 + Math.floor(rnd() * 6); p++) {
        const s = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((nr) => [nr, { ja: 0, offen: 0, nein: 0 }]));
        let rest = Math.round(rnd() * 3000) / 60;   // minutes → heures
        s[1].ja = rest;
        const altM = { glieder: { 1: { stunden: rest } } };
        for (const nr of [2, 3, 4]) { const weg = Math.round(rnd() * rest * 60 * 0.3) / 60; rest -= weg; s[nr].nein = weg; s[nr].ja = rest; altM.glieder[nr] = { stunden: rest }; }
        altM.glieder[4] = { stunden: 0 };   // le maillon 4 « lu » à 0 h, comme en prod
        jeBaustelle[`P${p}`] = s; alt[`P${p}`] = altM;
        for (const nr of [1, 2, 3, 4]) for (const k of ["ja", "nein"]) summe[nr][k] += s[nr][k];
      }
      const k = ketteWahrRechnen({ summe, jeBaustelle, schichten: 0, quellen: {}, gelesen: { 1: true, 2: true, 3: true, 4: true, 5: false, 6: false, 7: false } });
      const sumVerlust = Math.round(k.glieder.reduce((s, g) => s + g.verlust, 0) * 10) / 10;
      expect(sumVerlust).toBe(k.luecke);
      expect(k.luecke).toBeLessThanOrEqual(k.basis + 1e-9);
      expect(Math.abs(k.luecke - (k.basis - k.ende - k.offen))).toBeLessThanOrEqual(0.2);
      const a = ketteSumme(alt);
      if (a.luecke > a.glieder[0].wirksam + 1e-9) altZuViel += 1;
    }
    expect(altZuViel).toBeGreaterThan(0);   // le défaut d'hier existe bien : Lücke > beauftragt
  });
});

describe("⑤ zwilling:kette_premium_1213 : la vue de direction", () => {
  it("AN : flux des 7 maillons, Engpass mis en forme, période, heure, conditions groupées, aucun <select> ni date", async () => {
    const M = await lade(PREM);
    const html = ansicht(M, datenVon());
    const t = text(html);
    expect(html).toContain("data-premium");
    expect(html.match(/class="zkp-glied"/g)).toHaveLength(7);
    expect(html).toMatch(/data-glied="bestaetigt" data-engpass=""/);
    expect(html.match(/data-engpass=""/g)).toHaveLength(1);
    expect(t).toContain("Lücke (festgestellt) 87,2 Std.");
    expect(t).toContain("Engpass Bestätigt − 67,2 Std. · Einsatzleitung");
    expect(t).toContain("Zeitraum: KW 49–50 · 30.11.–13.12.2026");
    expect(t).toContain("Stand 08:14 Uhr");
    expect(t).toContain("492,8 Std. noch nicht erfasst");
    expect(t).toContain("4 Bedingungen in Ordnung");
    expect(t).toContain("64 Std. blockiert");
    expect(t).toContain("Keine Regel misst diese Bedingung bisher.");
    expect(t).not.toMatch(/ 0 Std. /);
    expect(html).not.toMatch(/<select|type="date"/);
    // les profils responsables, avec leur intitulé
    for (const p of ["Projektmanager", "Einsatzleitung", "LN-Management", "Lohnbuchhaltung"]) expect(t).toContain(p);
  });
  it("AN sans la clé de vérité : la vue premium sur les chiffres d'hier (aucune lecture neuve)", async () => {
    const M = await lade({ ...BASIS, "zwilling:kette_premium_1213": "an" });
    const html = ansicht(M, datenVon());
    expect(html).toContain("data-premium");
    expect(html).not.toContain("Zeitraum:");
  });
  it("AUS : pas de vue premium", async () => {
    const M = await lade(WAHR);
    expect(ansicht(M, datenVon())).not.toContain("data-premium");
  });
  it("plan non lu et chargement : la phrase, jamais un zéro", async () => {
    const M = await lade(PREM);
    expect(text(r(h(M.StundenKetteAnsicht, { daten: { weeks: null }, heute: W.HEUTE })))).toContain("Der Wochenplan konnte nicht gelesen werden.");
    expect(text(r(h(M.StundenKetteAnsicht, { daten: null, heute: W.HEUTE })))).toContain("wird gemessen");
  });
});

describe("⑥ la lecture", () => {
  it("une lecture tombée vaut null (« nicht gemessen »), une lecture réussie rend la valeur", async () => {
    await lade(WAHR);
    const { wahrLesen } = await import("../stundenKetteLaden.js");
    const stand = async (k) => (k === "state:ist" ? { wert: {}, gefallen: "netz" } : k === "state:durchfuehrung" ? { wert: { a: 1 }, gefallen: null } : { wert: null, gefallen: null });
    const r1 = await wahrLesen("2026-12-07", W.HEUTE, { stand });
    expect(r1.ist).toBe(null);
    expect(r1.durch).toEqual({ a: 1 });
    expect(r1.anwesen).toBe(null);
  });
  it("la Lage passe null quand la file du Kompass n'est pas lue (jamais [])", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/smart/components/Lage.jsx"), "utf8");
    expect(src).toContain("<StundenKette faelle={k && k.gelesen ? k.aufgaben : null}");
  });
});
