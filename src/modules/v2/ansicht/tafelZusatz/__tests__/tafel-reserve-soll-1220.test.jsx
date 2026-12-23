// ============================================================
//  K-CONCEPT-TAFEL T3 (compte 3, 20.12.2026) — concept 8.2 ④ (l.594), 8.2 ⑥ (l.596), 8.3 (l.611) ; clé
//  concept:v2_reserve_soll_1220 (AUS).
//  ① AUS = octet : le composant COMPLET V2Tafel (4 cartes de clés × 4 profils) garde les empreintes relevées sur la tête
//    d'avant le lot (ce13bffb5b, V2Tafel.jsx sans T3 ; = la base 437ee538df), UTC et Europe/Berlin ; clé AN sans droit « plan » : rien non plus ;
//    la clé ne se lit « an » que pour « an ».
//  ② AN : sur le monde FICTIF des bancs (ziel/__tests__/_welt4wochen.js, « Testperson NNN », générateur pur) : la réserve
//    contre la Vorgabe (dite « nicht festgelegt »), la charge induite (« Kilometer nicht gemessen »), l'effet d'une acquisition
//    (« Preis nicht festgelegt ») ; aucun nom, aucun id, aucune Baustelle, aucun montant ; sans plan : « nicht gelesen ».
//  ③ règles d'écran sur les fichiers du lot.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2Tafel, TafelAnsicht } from "../../tafel/V2Tafel.jsx";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { V2_RESERVE_SOLL, reserveSollAn, rahmenTafel, VORGABE_TEXT, PREIS_NICHT_FESTGELEGT, NICHT_GELADEN_RAHMEN } from "../rahmenTafel.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const sha = (x) => createHash("sha256").update(x).digest("hex").slice(0, 16);
// C2-ROUGES-SUITE (21.12.2026) : V2Tafel avec echte_daten AN écrit la date du jour ; les empreintes de BASIS ont été relevées le
// 20.12.2026 (80cd546ff22) et la carte « tafelEcht » rougissait dès le 21.12 sans changement de code (essai : horloge au 20.12 → vert,
// au 21.12 → b539d2f49769f605). L'horloge du banc est donc figée au jour du relevé ; rien d'autre ne change.
const RELEVE = new Date("2026-12-20T12:00:00Z");
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(RELEVE); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); akteurLeserSetzen(null); });

const KARTEN = {
  leer: {},
  tafel: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an" },
  tafelEcht: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_echte_daten_1217": "an" },
  alle: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_wahrheit06_1219": "an", "concept:v2_audit54_1219": "an", "fix:v2_tafel_quellen_frische_1219": "an", "fix:datum_anzeige_1219": "an" },
};
// empreintes de V2Tafel relevées sur ce13bffb5b (V2Tafel.jsx d'avant T3), identiques pour les 4 profils, UTC = Europe/Berlin
const BASIS = { leer: "70f5c506b33932fd", tafel: "70f5c506b33932fd", tafelEcht: "b3dfaf9c5245da75", alle: "0c31b07a902352f2" };
const PROFILE = ["chefin", "disposition", "mitarbeiter", null];
const zeige = (karte, d) => { schalterLeserSetzen(() => karte); akteurLeserSetzen(() => (d ? { drole: d } : null)); return r(h(V2Tafel)); };

describe("① clé AUS = à l'octet", () => {
  for (const [k, karte] of Object.entries(KARTEN)) {
    it(`V2Tafel complet, carte « ${k} » : empreinte de la base pour chaque profil ; T3 absente, « aus », « AN », true`, () => {
      for (const d of PROFILE) for (const w of [undefined, "aus", "AN", true]) {
        const html = zeige(w === undefined ? karte : { ...karte, [V2_RESERVE_SOLL]: w }, d);
        expect(sha(html)).toBe(BASIS[k]);
        expect(html).not.toMatch(/data-v2t-rahmen/);
      }
    });
  }
  it("clé AN sans droit « plan » (table des droits non lue) : rien n'est calculé ni rendu", () => {
    for (const [k, karte] of Object.entries(KARTEN)) for (const d of PROFILE) expect(sha(zeige({ ...karte, [V2_RESERVE_SOLL]: "an" }, d))).toBe(BASIS[k]);
  });
  it("la clé ne se lit « an » que pour la chaîne exacte « an »", () => {
    expect(V2_RESERVE_SOLL).toBe("concept:v2_reserve_soll_1220");
    expect(reserveSollAn()).toBe(false);
    for (const w of [undefined, "aus", "AN", "true", true, 1, ""]) { schalterLeserSetzen(() => ({ [V2_RESERVE_SOLL]: w })); expect(reserveSollAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_RESERVE_SOLL]: "an" }));
    expect(reserveSollAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(reserveSollAn()).toBe(false);
  });
  it("TafelZusatz.jsx : calcul seulement si clé AN ET droit « plan » ET données réelles ; V2Tafel.jsx n'est pas touché par T3", () => {
    const z = lies("src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx");
    expect(z).toMatch(/const darfPlan = !!\(leser && leser\.darf && leser\.darf\.plan === true\);/);
    expect(z).toMatch(/const rahmen = useMemo\(\(\) => \(rahmenAn && darfPlan && an \? rahmenTafel\(standR, \{ heute: heuteIso\(\) \}\) : null\), \[rahmenAn, darfPlan, an, standR\]\);/);   // C2-VITESSE (perf:app_tempo_1223) : standR = useSpaeter(stand, 0), AUS : stand
    expect(z).toMatch(/standR = useSpaeter\(stand, 0\)/);
    expect(z).toMatch(/\{b\.rahmen \? <RahmenTeil r=\{b\.rahmen\} \/> : null\}/);
    expect(lies("src/modules/v2/ansicht/tafel/V2Tafel.jsx")).not.toMatch(/rahmen/i);
  });
});

const welt = () => welt4Wochen({ wochen: 1 });
const stand = () => { const w = welt(); return { weeks: w.wochen, sd: w.stammdaten, verf: null }; };
const HEUTE = "2026-11-23";

describe("② clé AN = l'exigence 8.2 ④ ⑥ et 8.3", () => {
  const x = rahmenTafel(stand(), { heute: HEUTE });
  it("réserve : la Vorgabe de la direction est dite « nicht festgelegt », chaque variante comparée au standard dit", () => {
    expect(x.gelesen).toBe(true);
    expect(x.vorgabe).toBe(VORGABE_TEXT);
    expect(VORGABE_TEXT).toBe("Reserve-Vorgabe der Geschäftsführung: nicht festgelegt · geprüft gegen den Standard 1 (eine Rückfalllösung, Konzept 8.1)");
    expect(x.reserve.length).toBeGreaterThan(0);
    for (const z of x.reserve) expect(z.text).toMatch(/^„(Bestehende Zusagen halten|Sparsam|Robust)“: \d+ (von 1 Reserve frei — unter der Vorgabe|Reserve frei, Vorgabe 1 gehalten)\.$/);
    expect(x.reserveHinweis).toMatch(/^(Die Reihenfolge 8\.2 bleibt; eine Variante unter der Reserve-Vorgabe braucht die ausdrückliche Entscheidung\.|Alle Varianten halten die Reserve-Vorgabe\.)$/);
    expect(x.stand).toEqual({ kaesten: 200, offen: 45 });
  });
  it("charge induite : changements, personnes à prévenir (un nombre), kilomètres « nicht gemessen »", () => {
    expect(x.last.map((z) => z.titel)).toEqual(x.reserve.map((z) => z.titel));
    for (const z of x.last) expect(z.text).toMatch(/^„[^“]+“: \d+ Änderungen? · \d+ Personen? zu benachrichtigen · Kilometer nicht gemessen$/);
  });
  it("acquisition : une personne de plus par fonction ouverte, heures rendues possibles, « Preis nicht festgelegt »", () => {
    expect(x.erwerb.map((z) => z.text.split(":")[0])).toEqual(["1 Person mehr (100 SI)", "1 Person mehr (150 SA)", "1 Person mehr (300 SAS)"]);
    for (const z of x.erwerb) expect(z.text).toMatch(new RegExp(`^1 Person mehr \\(\\d+ [A-Z]+\\): [+]?\\d+(,\\d)? Std\\. Dienst möglich · ${PREIS_NICHT_FESTGELEGT}$`));
    expect(PREIS_NICHT_FESTGELEGT).toBe("Preis nicht festgelegt");
  });
  it("acquisition mesurée SANS les renforts externes fictifs : un vrai gain apparaît quand une fonction manque", () => {
    const w = welt4Wochen({ wochen: 1, reserve: 0, offen: 0.3, standorte: 4 });
    const k = rahmenTafel({ weeks: w.wochen, sd: w.stammdaten, verf: null }, { heute: HEUTE });
    expect(k.erwerb.map((z) => z.text)).toEqual([
      "1 Person mehr (100 SI): 0 Std. Dienst möglich · Preis nicht festgelegt",
      "1 Person mehr (150 SA): 0 Std. Dienst möglich · Preis nicht festgelegt",
      "1 Person mehr (300 SAS): +24 Std. Dienst möglich · Preis nicht festgelegt",
    ]);
    expect(lies("src/modules/v2/ansicht/tafelZusatz/rahmenTafel.js")).toMatch(/erwerbWirkung\(\{ mandat: \{ \.\.\.rz\.mandat, robustheit: \[\], hebel: \["intern", "erwerb"\] \}/);
  });
  it("aucun nom, aucun id, aucune Baustelle, aucun montant", () => {
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} }), rahmen: x } }));
    const teil = html.slice(html.indexOf("data-v2t-rahmen"), html.indexOf("Wie belastbar"));
    expect(teil).toContain('data-v2t-rahmen="gelesen"');
    expect(teil).not.toMatch(/Testperson|TP\d|ma-\d|Baustelle|Kunde|erwerb:|extern:|€|\bEUR\b/);
    expect(teil).not.toMatch(/\d h\b/);
    expect(JSON.stringify(x)).not.toMatch(/Testperson|ma-\d{3}|Baustelle \d/);
  });
  it("sans plan chargé, sans jour, ou copie : « nicht gelesen », rien d'inventé", () => {
    for (const s of [null, undefined, {}, { weeks: [] }]) expect(rahmenTafel(s, { heute: HEUTE })).toEqual({ gelesen: false, grund: NICHT_GELADEN_RAHMEN });
    expect(rahmenTafel(stand(), { heute: "" })).toEqual({ gelesen: false, grund: NICHT_GELADEN_RAHMEN });
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }), rahmen: rahmenTafel(null, { heute: HEUTE }) } }));
    expect(html).toContain('data-v2t-rahmen="nicht"');
    expect(html).toContain("nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen");
  });
});

describe("③ règles d'écran sur les fichiers du lot", () => {
  it("pas de px (sauf 1px), pas de <select>, pas de lookbehind, pas de « h », aucune écriture", () => {
    for (const p of ["src/modules/v2/ansicht/tafelZusatz/rahmenTafel.js", "src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx"]) {
      const s = lies(p);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/<select/i);
      expect(s).not.toMatch(/\(\?<[=!]/);
      expect(s).not.toMatch(/\d\s?h\b["'` <]/);
      expect(s).not.toMatch(/supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\()/);
    }
  });
});
