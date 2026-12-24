// ============================================================
//  C2 I148l (compte 2, 19.12.2026) · CONSTAT VSK (2) — fix:v2_tafel_quellen_frische_1219 (AUS), fiche
//  docs/schalter/fix-v2-tafel-quellen-frische-1219.md. Mesuré sur la tête 7f29601cca, echte_daten + sans_kopie AN, toutes
//  les clés concept:v2_* AN, monde réel inventé (_echtWelt.js echtStand) relayé par appStandMelden il y a 120 Min. :
//  « Wie belastbar ist jeder Wert? » dit « veraltet (nur Geschichte) » pour chaque valeur, mais les puces « Quellen » disent
//  « Wochenplan: aktuell », « Qualifikationen: aktuell »… — l'état d'une puce venait du verdict (« gelesen »), jamais de l'heure
//  de lecture. Concept 6.2 : le second axe (fraîche, vieillissante, périmée…) ; « une mesure ancienne reste un fait historique ».
//   ① constat (clé AUS) : la contradiction, mesurée ;
//   ② AUS (absente, « aus », « AN », true) = octet contre les empreintes de la TÊTE (ref/tafel-tete-7f29601cca.json, prises
//      AVANT le correctif) : 5 profils × 3 âges × echte_daten AN / AUS ;
//   ③ AN + echte_daten AN : chaque puce « gelesen » prend l'âge de SES champs du relais (anschluss/quellenZeit.js
//      FELD_JE_QUELLE), aux seuils des valeurs (5 / 60 Min.) ; rien d'autre ne change ; lu il y a 2 Min. → octet ;
//   ④ AN + echte_daten AUS (la copie, instant fixe) → octet ;
//   ⑤ PAIE : la scène parcourt src/ en testant le nom AVANT la lecture ; 0 fichier de paie lu.
//  24.12 : référence régénérée par son générateur. Différence lue rendu par rendu (contre 7cb879ece4b) : une seule, la date de « Gleicher Umfang »
//  (« Stand 16.12.2026 » au lieu de « 2026-12-16 », lib/dates.js isoTageLesbar, voulu). 9 empreintes echt changées, les 21 autres identiques.
// ============================================================
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { karte, alsProfil, melden, rendern, text, aufraeumen, GELESEN, istPaie, c2Schluessel } from "./_scene.jsx";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { appStandMelden } from "../../modules/v2/anschluss/appStand.js";
import { V2Tafel } from "../../modules/v2/ansicht/tafel/V2Tafel.jsx";

const KEY = "fix:v2_tafel_quellen_frische_1219";
const REF_DATEI = path.join(__dirname, "ref/tafel-tete-7f29601cca.json");
const T0 = Date.parse("2026-12-16T10:00:00Z");
const M0 = Math.floor(T0 / 60000);
const PROFILE = ["chefin", "master", "einsatzleiter", "mitarbeiter", ""];
const ALTER = [2, 30, 120];
const AUS_WERTE = { absent: undefined, aus: "aus", gross: "AN", wahr: true };
const sha = (s) => createHash("sha256").update(nameVorher(s)).digest("hex");
const bild = ({ profil = "chefin", alter = 120, echt = true, wert } = {}) => {
  alsProfil(profil); karte({ echt, extra: { [KEY]: wert } }); melden(echtStand(), M0 - alter);
  return rendern(h(V2Tafel));
};
const chips = (html) => { const m = html.match(/data-v2t-quellen="">([^]*?)<\/div>/); return m ? text(m[1]) : null; };
const ohneChips = (html) => html.replace(/data-v2t-quellen="">[^]*?<\/div>/, "data-v2t-quellen=\"\"></div>");

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(T0)); });
afterAll(() => { vi.useRealTimers(); });
afterEach(() => { aufraeumen(); });

if (process.env.I148L_REFERENZ === "1") {
  it("référence (tête SANS le correctif)", () => {
    const ref = {};
    for (const p of PROFILE) for (const a of ALTER) for (const e of [true, false]) ref[`${p || "-"}|${a}|${e ? "echt" : "kopie"}`] = sha(bild({ profil: p, alter: a, echt: e }));
    fs.mkdirSync(path.dirname(REF_DATEI), { recursive: true });
    fs.writeFileSync(REF_DATEI, JSON.stringify({ basis: process.env.I148L_BASIS || "?", ref }, null, 1) + "\n");
  });
} else {
  const REF = JSON.parse(fs.readFileSync(REF_DATEI, "utf8")).ref;

  describe("① constat (clé AUS) : valeurs « veraltet », puces « aktuell »", () => {
    it("lu il y a 120 Min. : les valeurs ne portent plus de décision, les puces disent encore « aktuell »", () => {
      const t = text(bild());
      expect(t).toMatch(/Bedarfsdeckung · 100 % · veraltet \(nur Geschichte\)/);
      expect(chips(bild())).toMatch(/Wochenplan: aktuell/);
      expect(chips(bild())).toMatch(/Qualifikationen: aktuell/);
    });
  });

  describe("② AUS = octet (empreintes de la tête, avant le correctif)", () => {
    const FAELLE = Object.keys(AUS_WERTE).flatMap((w) => PROFILE.flatMap((p) => ALTER.flatMap((a) => [true, false].map((e) => [w, p || "-", a, e ? "echt" : "kopie"]))));
    it.each(FAELLE)("%s · %s · %s Min. · %s", (w, p, a, e) => {
      expect(sha(bild({ profil: p === "-" ? "" : p, alter: a, echt: e === "echt", wert: AUS_WERTE[w] }))).toBe(REF[`${p}|${a}|${e}`]);
    });
  });

  describe("③ AN + echte_daten AN : la puce dit l'âge de sa source", () => {
    it("lu il y a 120 Min. : « veraltet », plus aucun « aktuell » ; tout le reste à l'octet", () => {
      const aus = bild(), an = bild({ wert: "an" });
      expect(chips(an)).toMatch(/Wochenplan: veraltet/); expect(chips(an)).toMatch(/Qualifikationen: veraltet/); expect(chips(an)).toMatch(/Stammdaten: veraltet/);
      expect(chips(an)).not.toMatch(/aktuell/);
      expect(chips(an)).toMatch(/Fahrzeuge: nicht gelesen/);   // une source non lue reste « nicht gelesen »
      expect(an).not.toMatch(/data-gelesen="ja"/);
      expect(ohneChips(an)).toBe(ohneChips(aus));
      expect(chips(an).replace(/veraltet/g, "aktuell")).toBe(chips(aus));
    });
    it("lu il y a 30 Min. : « wird alt » (les valeurs aussi)", () => {
      const an = bild({ alter: 30, wert: "an" });
      expect(chips(an)).toMatch(/Wochenplan: wird alt/); expect(chips(an)).not.toMatch(/aktuell/);
      expect(text(an)).toMatch(/Bedarfsdeckung · 100 % · wird alt/);
    });
    it("lu il y a 2 Min. : à l'octet de AUS", () => { expect(bild({ alter: 2, wert: "an" })).toBe(bild({ alter: 2 })); });
    it("chaque source à son heure : Qualifikationen relue il y a 1 Min. → « aktuell », le Wochenplan reste « veraltet »", () => {
      alsProfil("chefin"); karte({ extra: { [KEY]: "an" } });
      const st = echtStand(); melden(st, M0 - 120);
      appStandMelden({ ...st, qualis: st.qualis.map((q) => ({ ...q })) }, { an: () => true, jetzt: () => M0 - 1 });
      const c = chips(rendern(h(V2Tafel)));
      expect(c).toMatch(/Qualifikationen: aktuell/); expect(c).toMatch(/Wochenplan: veraltet/);
    });
    it("les profils qui ne voient pas la Tafel réelle : même HTML qu'AUS", () => {
      for (const p of ["mitarbeiter", ""]) expect(bild({ profil: p, wert: "an" })).toBe(bild({ profil: p }));
    });
  });

  describe("④ AN + echte_daten AUS : la copie (instant fixe) à l'octet", () => {
    it.each(ALTER)("%s Min.", (a) => { expect(bild({ alter: a, echt: false, wert: "an" })).toBe(bild({ alter: a, echt: false })); });
  });
}

describe("⑤ PAIE : aucun fichier de paie lu par la scène", () => {
  it("noms testés AVANT la lecture ; aucun nom retenu n'est lu", () => {
    c2Schluessel();
    expect(GELESEN.length).toBeGreaterThan(100);
    expect(GELESEN.filter(istPaie)).toEqual([]);
  });
});
