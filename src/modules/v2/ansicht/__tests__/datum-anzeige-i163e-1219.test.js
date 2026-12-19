// ============================================================
//  I163e (compte 2, 19.12.2026) — fix:datum_anzeige_1219 (I146c) étendue aux sept dates sans année des lignes du compte 2 :
//  zwilling/reel.js + ReelModi.jsx tagKurz, auditreste/reste.js datumText, versprechen/versprechen.js berlinZeitText,
//  gedaechtnis/rahmenZeilen.js berlinMinute, ausfuehrung/nachweis.js berlinText, pilot/plan.js tagesplan (via V2Pilot).
//  ① AUS (absente, « aus », « AUS », « AN », « », false) : chaque sortie = celle du code d'AVANT, à l'octet
//     (datum-i163e/aus-gold.json, relevé sur la tête c3faf871e2 avant le correctif, identique en UTC et en Berlin) ;
//  ② AN : chaque date porte l'année (TT.MM.JJJJ), heure de Berlin ; une entrée illisible reste ce qu'elle était ;
//  ③ contre-épreuve : la sortie AUS d'une date n'a pas d'année (l'assertion ② y serait rouge) ;
//  ④ sources : pas de lookbehind ; pilot/plan.js sans import ; ausfuehrung/ sans zeit/ ni ansicht/ (règle 16.1).
//  TZ=UTC et TZ=Europe/Berlin. Données INVENTÉES (datum-i163e/eingaben.js). Aucun fichier de paie lu.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { DATUM_ANZEIGE_SCHALTER as K } from "../datumAnzeige.js";
import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";
import { tagKurz as reelTag } from "../zwilling/reel.js";
import { tagKurz as modiTag } from "../zwilling/ReelModi.jsx";
import { datumText, fristStandDatiert } from "../../auditreste/reste.js";
import { berlinZeitText } from "../../versprechen/versprechen.js";
import { berlinMinute } from "../../gedaechtnis/rahmenZeilen.js";
import { berlinText } from "../../ausfuehrung/nachweis.js";
import { tagesplan } from "../../pilot/plan.js";
import { EINGABEN } from "./datum-i163e/eingaben.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const GOLD = JSON.parse(lies("src/modules/v2/ansicht/__tests__/datum-i163e/aus-gold.json"));
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const AUS = [{}, { [K]: "aus" }, { [K]: "AUS" }, { [K]: "AN" }, { [K]: "" }, { [K]: false }];

// V2Pilot passe `datumAnzeigeAn() === true ? anzeigeDatum : null` à tagesplan (④ le vérifie dans la source) ; un appelant de
// reste.js fera de même (aucun écran ne l'appelle aujourd'hui)
let zuletzt = {};
const pilotFmt = () => (zuletzt[K] === "an" ? anzeigeDatum : null);
const alles = () => ({
  reel: EINGABEN.tage.map((x) => reelTag(x)),
  modi: EINGABEN.tage.map((x) => modiTag(x)),
  reste: EINGABEN.minuten.map((x) => datumText(x, pilotFmt())),   // l'appelant passe le format sous la clé (comme V2Pilot)
  fristen: EINGABEN.fristen.map((o) => fristStandDatiert(o, EINGABEN.jetzt, pilotFmt())),
  versprechen: EINGABEN.minuten.map((x) => berlinZeitText(x)),
  rahmen: EINGABEN.minutenAlle.map((x) => berlinMinute(x)),
  nachweis: EINGABEN.isos.map((x) => berlinText(x)),
  pilot: EINGABEN.heute.map((h) => tagesplan(h, pilotFmt()).map((t) => t.text)),
});
const setze = (k) => { zuletzt = k; karte(k); };

describe("① clé AUS : chaque sortie identique à l'octet au code d'avant", () => {
  for (const k of AUS) {
    it(JSON.stringify(k), () => {
      setze(k);
      expect(JSON.stringify(alles(), null, 1)).toBe(JSON.stringify(GOLD, null, 1));
    });
  }
});

describe("② clé AN : TT.MM.JJJJ partout", () => {
  it("chaque date porte l'année ; heure de Berlin ; l'illisible reste tel quel", () => {
    setze({ [K]: "an" });
    const a = alles();
    expect(a.reel.slice(0, 3)).toEqual(["Fr 18.12.2026", "Mo 04.01.2027", "Mo 13.07.2026"]);
    expect(a.reel.slice(3)).toEqual(GOLD.reel.slice(3));   // instant complet ou illisible : la sortie d'avant
    expect(a.modi).toEqual(["Fr 18.12.2026", "Mo 04.01.2027", "Mo 13.07.2026", "Do 31.12.2026", "x", "", ""]);
    expect(a.reste).toEqual(["18.12.2026 21:05", "01.01.2027 00:30", "13.07.2026 18:00"]);
    expect(a.versprechen).toEqual(["18.12.2026 21:05", "01.01.2027 00:30", "13.07.2026 18:00"]);
    expect(a.fristen[0].text).toBe("überfällig seit 18.12.2026 21:05 · zuständig: Disposition");
    expect(a.fristen[0].faellig).toBe("18.12.2026 21:05");
    expect(a.fristen.slice(2)).toEqual(GOLD.fristen.slice(2));   // pas en retard / vide : rien ne change
    expect(a.rahmen).toEqual(["Fr 18.12.2026 21:05", "Fr 01.01.2027 00:30", "Mo 13.07.2026 18:00", "nicht gelesen", "nicht gelesen"]);
    expect(a.nachweis).toEqual(["Mo 14.12.2026, 18:00", "Mo 13.07.2026, 18:00", "Fr 01.01.2027, 00:30", null, null]);
    expect(a.pilot[0]).toEqual(["Mo 21.12.2026", "Di 22.12.2026", "Mi 23.12.2026", "Do 24.12.2026", "Fr 25.12.2026", "Sa 26.12.2026", "So 27.12.2026"]);
    expect(a.pilot[1][0]).toBe("Mo 04.01.2027");
    expect(a.pilot[2]).toEqual(GOLD.pilot[2]);   // sans date : « Tag 1 … »
  });
});

describe("③ contre-épreuve : la sortie AUS d'une date n'a pas d'année", () => {
  it("le texte d'avant ne porte jamais « .2026 » ni « .2027 » — l'assertion ② y serait rouge", () => {
    const jahr = /\.20\d\d\b/;
    for (const k of ["reel", "modi", "reste", "versprechen", "rahmen", "nachweis", "pilot"]) expect(JSON.stringify(GOLD[k]), k).not.toMatch(jahr);
    expect(GOLD.fristen[0].text).not.toMatch(jahr);
  });
});

describe("④ sources", () => {
  const V = "src/modules/v2/";
  const DATEIEN = ["ansicht/zwilling/reel.js", "ansicht/zwilling/ReelModi.jsx", "auditreste/reste.js", "versprechen/versprechen.js",
    "gedaechtnis/rahmenZeilen.js", "ausfuehrung/nachweis.js", "pilot/plan.js", "ansicht/pilot/V2Pilot.jsx", "ansicht/__tests__/datum-i163e/eingaben.js"];
  it("pas de lookbehind ; la clé lue « an » strict partout", () => {
    for (const f of DATEIEN) expect(lies(V + f), f).not.toMatch(/\(\?<[=!]/);
    for (const f of DATEIEN.slice(3, 6)) expect(lies(V + f), f).toContain('schalterAn("fix:datum_anzeige_1219") === true');
    expect(lies(V + "auditreste/reste.js")).toMatch(/typeof datumFmt === "function"/);   // reste.js : le format passé par l'appelant, aucun import de plus (banc audit-reste)
    for (const f of ["ansicht/zwilling/reel.js", "ansicht/zwilling/ReelModi.jsx", "ansicht/pilot/V2Pilot.jsx"]) expect(lies(V + f), f).toContain("datumAnzeigeAn() === true");
  });
  it("pilot/plan.js reste sans import ; V2Pilot lui passe le format sous la clé seulement", () => {
    expect(lies(V + "pilot/plan.js")).not.toMatch(/^import /m);
    expect(lies(V + "ansicht/pilot/V2Pilot.jsx")).toContain("tage: tagesplan(heute, datumAnzeigeAn() === true ? anzeigeDatum : null),");
  });
  it("ausfuehrung/nachweis.js : ni zeit/ ni ansicht/ (règle 16.1 n° 5) ; gedaechtnis/ : zeit/ seulement (arête permise)", () => {
    const n = lies(V + "ausfuehrung/nachweis.js");
    expect(n).not.toMatch(/from "\.\.\/(zeit|ansicht)\//);
    expect(lies(V + "gedaechtnis/rahmenZeilen.js")).not.toMatch(/from "\.\.\/ansicht\//);
  });
});
