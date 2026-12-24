// fix:v2_wochenplan_selbst_1221 — la Lage lit le Wochenplan sans que l'utilisateur ouvre la Wochenplanung.
// ① AUS : wocheSelbstMelden ne dépose rien → QuellenBand et V2LageVoll rendent l'octet de « rien appelé ».
// ② AN : le plan inventé, déposé par l'hôte de l'app (comme legacy/App.jsx Dispo), est lu par la Lage et le bandeau
//    (Wochenplan gelesen) sans ouvrir la Wochenplanung ; plus de « bitte die Woche öffnen ».
// ③ échec de lecture (weeks absent) → rien déposé, « nicht gelesen », jamais de faux 0.
// ④ le déclenchement : wocheSelbstAnstossen lit par la porte appTor « v2Zufuhr » (src/lib/v2Zufuhr.js v2WocheLaden), droit plan
//    exigé, au plus une lecture par intervalle, le Wochenplan ouvert (relais du plan) garde la main ; v2WocheLaden : base simulée.
// Aucune base réelle : tout est inventé en mémoire (_echtWelt.js), aucune écriture.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStand, appStandMelden, _appStandLeeren } from "../appStand.js";
import { wocheSelbstMelden, wocheSelbstAn, wocheSelbstAnstossen, appStandLesend, VERSUCHE_MS, _wocheSelbstLeeren, V2_WOCHE_SELBST } from "../wocheSelbst1221.js";
import { V2_SELBST_LESEN, _selbstLeeren } from "../selbstLesen.js";
import { _zusatzLeeren } from "../zusatz.js";
import { appTorSetzen, appTorTeil, _appTorLeeren } from "../../kern/appTor.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { V2LageVoll } from "../../ansicht/lage/V2LageVoll.jsx";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const ECHT = "concept:v2_echte_daten_1217";
const WURZEL = process.cwd();
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _wocheSelbstLeeren(); _selbstLeeren(); _zusatzLeeren(); _appTorLeeren(); rechteLeeren(); });
const karte = (k) => schalterLeserSetzen(() => k);
const appP = () => { const s = echtStand(); return { weeks: s.weeks, sd: s.sd, verf: s.verf, antraege: s.antraege, qualis: s.qualis, week: s.week }; };
const lage = () => r(h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-15" }));
const chip = (html, k) => (html.match(new RegExp(`data-quelle="${k}" data-gelesen="(ja|nein)"`)) || [])[1];

describe("① AUS : à l'octet", () => {
  for (const k of [{}, { [ECHT]: "an" }, { [V2_WOCHE_SELBST]: "an" }, { [ECHT]: "an", [V2_SELBST_LESEN]: "an" }]) {
    it(`clé(s) ${JSON.stringify(k)} : rien déposé, même rendu que sans appel`, () => {
      karte(k); alsProfil("einsatzleiter");
      const vorQ = r(h(QuellenBand)), vorL = lage();
      expect(wocheSelbstAn()).toBe(false);
      expect(wocheSelbstMelden(appP())).toBe(false);
      expect(appStand()).toBe(null);
      expect(r(h(QuellenBand))).toBe(vorQ);
      expect(lage()).toBe(vorL);
    });
  }
});

describe("② AN : la Lage lit le plan inventé sans ouvrir la Wochenplanung", () => {
  const an = () => karte({ [ECHT]: "an", [V2_WOCHE_SELBST]: "an", [V2_SELBST_LESEN]: "an" });
  it("dépôt : appStand() porte weeks, sd, week ; mêmes références → rien de nouveau", () => {
    an(); alsProfil("einsatzleiter");
    const p = appP();
    expect(wocheSelbstMelden(p)).toBe(true);
    const s = appStand();
    expect(s.weeks).toBe(p.weeks); expect(s.sd).toBe(p.sd); expect(s.week).toBe(p.week);
    expect(wocheSelbstMelden(p)).toBe(false);   // même rendu de l'app : personne n'est réveillé
  });
  it("bandeau des sources : Wochenplan gelesen, plus de « bitte die Woche öffnen »", () => {
    an(); alsProfil("einsatzleiter");
    const vorher = r(h(QuellenBand));
    wocheSelbstMelden(appP());
    const html = r(h(QuellenBand));
    expect(html).not.toBe(vorher);
    expect(chip(html, "Wochenplan")).toBe("ja");
    expect(html).not.toContain("bitte die Woche öffnen");
    expect(html).not.toContain("Noch kein Wochenplan geöffnet");
    expect(html).not.toMatch(/<select/i);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
  });
  it("Lage : rendu avec le plan différent du rendu sans plan ; Wochenplan plus « nicht gelesen »", () => {
    an(); alsProfil("einsatzleiter");
    const ohne = lage();
    wocheSelbstMelden(appP());
    const mit = lage();
    expect(mit).not.toBe(ohne);
    expect(mit).not.toMatch(/Wochenplan:?\s*nicht gelesen/);
    expect(mit).not.toContain("bitte die Woche öffnen");
    expect(mit).not.toMatch(/<select/i);
  });
});

describe("③ échec de lecture → nicht gelesen, jamais de faux 0", () => {
  const an = () => karte({ [ECHT]: "an", [V2_WOCHE_SELBST]: "an" });
  for (const [titel, p] of [["weeks absent", { ...appP(), weeks: undefined }], ["weeks null", { ...appP(), weeks: null }], ["rien", null]]) {
    it(titel, () => {
      an(); alsProfil("einsatzleiter");
      const vorQ = r(h(QuellenBand)), vorL = lage();
      expect(wocheSelbstMelden(p)).toBe(false);
      expect(appStand()).toBe(null);
      expect(r(h(QuellenBand))).toBe(vorQ);
      expect(lage()).toBe(vorL);
    });
  }
  it("une lecture de clé qui lève → AUS, rien déposé", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(wocheSelbstMelden(appP())).toBe(false);
    expect(appStand()).toBe(null);
  });
});

describe("④ le déclenchement par la porte v2Zufuhr", () => {
  const an = () => karte({ [ECHT]: "an", [V2_WOCHE_SELBST]: "an" });
  const porte = (laden) => appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: laden }) });
  it("AN + droit plan : la porte est lue, le plan déposé ; une 2e fois dans l'intervalle : rien", async () => {
    an(); alsProfil("einsatzleiter");
    const laden = vi.fn(async () => appP());
    porte(laden);
    expect(await wocheSelbstAnstossen({ jetzt: () => 1000 })).toBe(true);
    expect(appStand().weeks.length).toBe(1);
    expect(wocheSelbstAnstossen({ jetzt: () => 2000 })).toBe(false);
    expect(laden).toHaveBeenCalledTimes(1);
  });
  it("AUS : la porte n'est jamais appelée", () => {
    karte({ [ECHT]: "an" }); alsProfil("einsatzleiter");
    const laden = vi.fn(async () => appP()); porte(laden);
    expect(wocheSelbstAnstossen({ sofort: true })).toBe(false);
    expect(laden).not.toHaveBeenCalled();
    expect(appStand()).toBe(null);
  });
  it("sans droit plan : rien lu (mêmes droits que les écrans)", () => {
    an();
    const laden = vi.fn(async () => appP()); porte(laden);
    expect(wocheSelbstAnstossen({ sofort: true, darf: () => false })).toBe(false);
    expect(laden).not.toHaveBeenCalled();
  });
  it("porte vide (app pas chargée) : rien, nicht gelesen", () => {
    an(); alsProfil("einsatzleiter");
    expect(wocheSelbstAnstossen({ sofort: true })).toBe(false);
    expect(appStand()).toBe(null);
  });
  for (const [titel, laden] of [["lecture null", async () => null], ["lecture qui lève", async () => { throw new Error("réseau"); }], ["weeks absent", async () => ({ ...appP(), weeks: null })]]) {
    it(`échec (${titel}) : rien déposé, nicht gelesen`, async () => {
      an(); alsProfil("einsatzleiter"); porte(laden);
      const vorL = lage();
      expect(await wocheSelbstAnstossen({ sofort: true })).toBe(false);
      expect(appStand()).toBe(null);
      expect(lage()).toBe(vorL);
    });
  }
  it("le Wochenplan ouvert (relais du plan) garde la main ; la lecture suivante ne l'écrase pas", async () => {
    an(); alsProfil("einsatzleiter");
    porte(async () => appP());
    await wocheSelbstAnstossen({ sofort: true });
    const relais = appP();
    appStandMelden(relais);
    expect(appStand().weeks).toBe(relais.weeks);
    await wocheSelbstAnstossen({ sofort: true });
    expect(appStand().weeks).toBe(relais.weeks);
  });
  it("relecture : de nouvelles semaines remplacent les nôtres", async () => {
    an(); alsProfil("einsatzleiter");
    let p = appP(); porte(async () => p);
    await wocheSelbstAnstossen({ sofort: true });
    p = appP();
    expect(await wocheSelbstAnstossen({ sofort: true })).toBe(true);
    expect(appStand().weeks).toBe(p.weeks);
  });
  it("étape 2 · Vertretungsplan lu par la porte : déposé comme part, à côté de nos semaines", async () => {
    an(); alsProfil("einsatzleiter");
    const plan = { von: "2026-12-21", bis: "2027-01-01", tage: [], funktionen: [] };
    appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => appP(), v2VertretungLaden: async () => plan }) });
    expect(await wocheSelbstAnstossen({ sofort: true })).toBe(true);
    expect(appStand().vertretungsplan).toBe(plan);
  });
  for (const [titel, v] of [["refus (null)", async () => null], ["échec", async () => { throw new Error("42501"); }]]) {
    it(`étape 2 · Vertretungsplan ${titel} : pas de part, nicht gelesen ; le Wochenplan reste déposé`, async () => {
      an(); alsProfil("einsatzleiter");
      appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => appP(), v2VertretungLaden: v }) });
      expect(await wocheSelbstAnstossen({ sofort: true })).toBe(true);
      expect(appStand().weeks.length).toBe(1);
      expect(appStand().vertretungsplan ?? null).toBe(null);
    });
  }
  it("étape 2 · Wochenplan ouvert (relais) : le Vertretungsplan n'est pas demandé par la lecture autonome", async () => {
    an(); alsProfil("einsatzleiter");
    appStandMelden(appP());
    const v = vi.fn(async () => ({}));
    appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => appP(), v2VertretungLaden: v }) });
    await wocheSelbstAnstossen({ sofort: true });
    expect(v).not.toHaveBeenCalled();
  });
  it("étape 3 · la porte de confirmation est chargée AVANT le dépôt (l'écran réveillé mesure Bestätigung), avec la semaine du jour", async () => {
    an(); alsProfil("einsatzleiter");
    const ordre = [];
    const p0 = appP();
    appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => p0, v2BestaetigungLaden: async (tag) => { ordre.push(["tor", tag, appStand()]); return true; } }) });
    await wocheSelbstAnstossen({ sofort: true });
    expect(ordre).toEqual([["tor", p0.week.tag, null]]);
    expect(appStand().weeks).toBe(p0.weeks);
    expect(appTorTeil("bestaetigungsTorGeladen")).toBe(true);   // la V2 pose le résultat dans sa porte
  });
  it("étape 3 · porte de confirmation en échec : le Wochenplan est quand même déposé", async () => {
    an(); alsProfil("einsatzleiter");
    appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => appP(), v2BestaetigungLaden: async () => { throw new Error("x"); } }) });
    expect(await wocheSelbstAnstossen({ sofort: true })).toBe(true);
    expect(appTorTeil("bestaetigungsTorGeladen")).toBe(null);
  });
  it("s'abonner fait lire la semaine, puis ses ressources (Leitwerk vide, 24.12.) ; droits lus plus tard : un nouvel essai ; se désabonner arrête tout ; AUS : l'abonnement seul", async () => {
    vi.useFakeTimers(); try {
      an(); const stoss = vi.fn(), dazu = vi.fn(), f = vi.fn(); let ab = appStandLesend(f, { stoss, dazu }); expect(stoss).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(VERSUCHE_MS[0]); expect(stoss).toHaveBeenCalledTimes(2); expect(dazu).not.toHaveBeenCalled();   // pas de plan : rien à compléter
      appStandMelden(appP()); await vi.advanceTimersByTimeAsync(20000); expect(f).toHaveBeenCalled(); expect(stoss).toHaveBeenCalledTimes(2);   // le plan est là : plus d'essai
      const zwei = appStandLesend(f, { stoss, dazu }); await vi.advanceTimersByTimeAsync(0); expect(dazu).toHaveBeenCalledTimes(1);
      const n = stoss.mock.calls.length; zwei(); ab(); await vi.advanceTimersByTimeAsync(3600000); expect(stoss).toHaveBeenCalledTimes(n);
      karte({ [ECHT]: "an" }); ab = appStandLesend(f, { stoss, dazu }); await vi.advanceTimersByTimeAsync(3600000); expect(stoss).toHaveBeenCalledTimes(n); ab();
    } finally { vi.useRealTimers(); }
  });
  it("aucun écran de v2/ansicht ne s'abonne au plan sans le faire lire", () => {
    const dir = path.join(WURZEL, "src/modules/v2/ansicht"), OHNE = ["kennungNamen.js", "V2MeinZwilling.jsx"];   // des noms seulement, à côté d'un écran qui lit déjà ; fichier épinglé (dossier-warum-1219)
    const rot = fs.readdirSync(dir, { recursive: true }).filter((f) => /\.jsx?$/.test(f) && !/__tests__/.test(f) && !OHNE.includes(path.basename(f))).filter((f) => /appStandAbonnieren/.test(fs.readFileSync(path.join(dir, f), "utf8")));
    expect(rot).toEqual([]);
  });
  it("le module V2 n'importe ni woche.js ni la paie ; QuellenBand déclenche dans useAppStand", () => {
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/wocheSelbst1221.js"), "utf8");
    const imp = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    expect(imp).toEqual(["../../../lib/schalterKarte.js", "./appStand.js", "./schalter.js", "../kern/appTor.js", "./sicht.js", "../../../lib/leseWiederDa.js"]);   // MA-3 24.12. : la copie tombée se relit quand la source répond (leseWiederDa n'importe que data/leseBremse.js, sans base)
    const qb = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/QuellenBand.jsx"), "utf8");
    expect(qb).toContain("export const useAppStand = () => { useWocheSelbst(); return useSyncExternalStore(appStandAbonnieren, appStand, appStand); };");
    expect(qb).toContain("if (!wocheSelbstAn()) return undefined;");
  });
});
