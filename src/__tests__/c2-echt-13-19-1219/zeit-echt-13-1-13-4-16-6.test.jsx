// ============================================================
//  C2-ECHT-13-19 (I158c) · §13.1 · §13.4 · §16.6 — l'écran Zeit (ansicht/zeit/V2ZeitBand.jsx, v2ZeitDazu) sur VRAIES données.
//  Lecteur réel de l'écran : l'HORLOGE (Date.now → Bezugszeit Berlin) ; faits, prévisions, liste et erreurs n'ont AUCUN
//  lecteur réel aujourd'hui → l'écran doit dire « nicht gelesen » / « nicht gemessen », jamais la Kopie.
//   ① echte_daten « an » (chaîne), horloge réelle simulée (19.12.2026 09:30Z) : la Bezugszeit du jour, à chaque vue ;
//   ② source manquante (aucun fait, aucune prévision lus) : « nicht gelesen » / « nicht gemessen », 0 [data-v2-kopie] ;
//   ③ contre-épreuve : Kopie forcée (echte_daten AUS, valeurs « AN »/« true »/vide) → le juge ROUGIT ;
//   ④ §16.6 : clés Zeit AUS → l'élément de l'hôte rendu tel quel, même sous echte_daten « an ».
//  Données : aucune personne, aucun montant. Rejoué en UTC et Europe/Berlin.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT, v2ZeitDazu, ZeitAnsicht } from "../../modules/v2/ansicht/zeit/V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT, kopieFakten } from "../../modules/v2/ansicht/zeit/kopie.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

const GENAU = "concept:v2_zeit_genau_1219";
const AUDIT13 = "concept:v2_zeit_audit13_1219";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [GENAU]: "an", [V2_ZEIT_SCHNITT]: "an", [AUDIT13]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const HOST = h("div", { "data-host": "wochenplan" }, "Wochenplan");
const ECHT_UHR = new Date("2026-12-19T09:30:00Z");   // Berlin : Sa 19.12.2026 10:30
const ECHT_BEZUG = "Bezugszeit Sa 19.12.2026 10:30 (Berliner Zeit)";
const KOPIE_WERTE = ["14.12.2026", ...kopieFakten().map((x) => x.titel)];
const bild = () => { const html = r(h("div", null, v2ZeitDazu(HOST))); return { html, text: htmlText(html), kopie: kopieImHtml(html) }; };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(ECHT_UHR); });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

describe("§13.1 — echte_daten « an » : la Bezugszeit vient de l'horloge réelle, pas de la Kopie", () => {
  it("la clé est une CHAÎNE « an » ; l'écran montre la Bezugszeit du jour, aucune valeur de la Kopie, 0 [data-v2-kopie]", () => {
    karte({ ...ZEIT, [ECHTE_DATEN]: "an" });
    const b = bild();
    expect(typeof ({ ...ZEIT, [ECHTE_DATEN]: "an" })[ECHTE_DATEN]).toBe("string");
    expect(b.text).toContain(`Aktueller Stand · ${ECHT_BEZUG}`);
    expect(echtPruefen(b, { zeigt: [ECHT_BEZUG], nie: KOPIE_WERTE })).toEqual([]);
    expect(b.html).toContain('data-host="wochenplan"');   // l'hôte reste en dessous
  });
  it("chaque horizon est calculé depuis l'horloge réelle (Rückblick 12.12, Vorausschau 20.12 / 26.12 / 18.01 / 19.03)", () => {
    karte({ ...ZEIT, [ECHTE_DATEN]: "an" });
    const jetzt = Math.floor(ECHT_UHR.getTime() / 60000);
    const t = (s) => htmlText(r(h(ZeitAnsicht, { jetzt, kopie: false, startSicht: s })));
    expect(t("rueck7")).toContain("Rückblick · Bezugszeit Sa 12.12.2026 10:30 (Berliner Zeit)");
    expect(t("24h")).toContain("Vorausschau · Bezugszeit So 20.12.2026 10:30 (Berliner Zeit)");
    expect(t("7t")).toContain("Vorausschau · Bezugszeit Sa 26.12.2026 10:30 (Berliner Zeit)");
    expect(t("30t")).toContain("Vorausschau · Bezugszeit Mo 18.01.2027 10:30 (Berliner Zeit)");
    expect(t("90t")).toContain("Vorausschau · Bezugszeit Fr 19.03.2027 10:30 (Berliner Zeit)");
  });
});

describe("§13.1 · §13.4 — source manquante : « nicht gelesen » / « nicht gemessen », 0 [data-v2-kopie]", () => {
  it("faits et liste : « nicht gelesen » ; prévision et erreur par horizon : « nicht gemessen » ; rien d'inventé", () => {
    karte({ ...ZEIT, [ECHTE_DATEN]: "an" });
    const b = bild();
    expect(echtPruefen(b, { leer: "Fakten: nicht gelesen", nie: KOPIE_WERTE })).toEqual([]);
    expect(b.text).toContain("Liste: nicht gelesen");
    expect(b.text).toContain("Prognose: nicht gemessen");
    expect(b.html).not.toContain("data-fakt=");
    expect(b.html).not.toContain("data-zeile=");
    expect((b.html.match(/data-auswertbar="0"/g) || []).length).toBe((b.html.match(/data-auswertbar=/g) || []).length);
  });
});

describe("contre-épreuve — Kopie forcée → le juge rougit", () => {
  for (const [name, wert] of [["absente", undefined], ["« AN »", "AN"], ["« true »", "true"], ["vide", ""]]) {
    it(`echte_daten ${name} : la Kopie revient (14.12.2026, [data-v2-kopie]) et le juge le dit`, () => {
      karte({ ...ZEIT, ...(wert === undefined ? {} : { [ECHTE_DATEN]: wert }) });
      const b = bild();
      const f = echtPruefen(b, { zeigt: [ECHT_BEZUG], nie: KOPIE_WERTE, leer: "Fakten: nicht gelesen" });
      expect(b.kopie).toBeGreaterThan(0);
      expect(f.some((x) => /data-v2-kopie/.test(x))).toBe(true);
      expect(f.some((x) => /valeur de la Kopie/.test(x))).toBe(true);
      expect(f.some((x) => /valeur réelle absente/.test(x))).toBe(true);
    });
  }
  it("la vue forcée sur la Kopie (kopie: true, instant de la copie) ne passe pas le juge des vraies données", () => {
    karte({ ...ZEIT, [ECHTE_DATEN]: "an" });
    const html = r(h(ZeitAnsicht, { jetzt: ZEIT_KOPIE_JETZT, kopie: true, schnitt: true }));
    expect(echtPruefen({ text: htmlText(html), kopie: kopieImHtml(html) }, { zeigt: [ECHT_BEZUG], nie: KOPIE_WERTE }).length).toBeGreaterThan(0);
  });
});

describe("§16.6 — réversibilité : clés Zeit AUS → l'hôte identique, même avec echte_daten « an »", () => {
  for (const k of [{}, { [ECHTE_DATEN]: "an" }, { [ECHTE_DATEN]: "an", [V2_ECRAN_ZEIT]: "an" }, { [ECHTE_DATEN]: "an", [GENAU]: "an" }]) {
    it(`carte ${JSON.stringify(Object.keys(k))} : v2ZeitDazu rend l'élément de l'hôte lui-même`, () => {
      karte(k);
      expect(v2ZeitDazu(HOST)).toBe(HOST);
    });
  }
  it("AN puis AUS : retour à l'octet sur l'élément de l'hôte", () => {
    karte({ ...ZEIT, [ECHTE_DATEN]: "an" });
    const an = r(h("div", null, v2ZeitDazu(HOST)));
    karte({ [ECHTE_DATEN]: "an" });
    const aus = r(h("div", null, v2ZeitDazu(HOST)));
    expect(an).not.toBe(aus);
    expect(aus).toBe(r(h("div", null, HOST)));
  });
});
