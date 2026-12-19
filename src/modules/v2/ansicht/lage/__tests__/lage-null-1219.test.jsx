// ============================================================
//  V2 · LAGE — « 0 » sans source (ROUGES 19.12.2026) — clé fix:v2_lage_null_1219, livrée AUS.
//  ① AUS (clé absente, « aus », « AN », « true », « », « ein ») : les valeurs d'avant (Einsatzbereitschaft « 0 % » sur
//    16 Std. de source inconnue ; frise à 0 quand l'étendue lue est inconnue) ; source : chaque ligne changée de modell.js
//    garde l'expression d'avant à l'octet derrière lageNullAn().
//  ② AN · D1 : « nicht gemessen » quand la source inconnue couvre tout, ou quand rien n'est prêt faute de source ;
//    une mesure entière (aucune source inconnue) reste « 0 % » si elle vaut 0.
//  ③ AN · D2 : étendue lue inconnue → « nicht gelesen » sauf Einsätze effectivement lus ; Historie lue seulement avec
//    une source d'historique ; étendue connue → comme avant.
//  ④ AN : rendu complet de la Lage (Kopie) — plus de « 0 % » de préparation, plus de « 0 Einsätze » dans la frise.
//  ⑤ gardes : aucun import de paie/supabase, aucune écriture.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_LAGE_NULL, lageNullAn, bereitschaftUnbestimmt, horizontGelesen } from "../lageNull1219.js";
import { kennzahlen, zeitleiste } from "../modell.js";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { V2_LAGE_VOLL } from "../schalter.js";
import { V2_ECRAN_LAGE } from "../../schalter.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const PROD = "3da90656fb";
const prod = (p) => execFileSync("git", ["show", `${PROD}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const AN = { [V2_LAGE_NULL]: "an" };

// 2 Einsätze de 8 Std., toutes les sources sauf une « nicht gelesen » : rien n'est « bereit ».
const seg = (von) => ({ von, bis: von + 480 });
const UNBEKANNT = [
  { id: "x1", segment: seg(KOPIE_JETZT + 240), zustand: "fragil", fehlend: ["SA"], quellen: { wochenplan: "gelesen", fahrzeuge: "nicht gelesen" } },
  { id: "x2", segment: seg(KOPIE_JETZT + 300), zustand: "blockiert", fehlend: [], quellen: { wochenplan: "gelesen", betten: "nicht gelesen" } },
];
const BEKANNT = UNBEKANNT.map((v) => ({ ...v, quellen: { wochenplan: "gelesen" } }));
const kz = (v, k) => kennzahlen(v).find((x) => x.key === k);
const QUELLE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} });

describe("① clé AUS : le calcul d'avant", () => {
  it("lageNullAn faux pour toute valeur ≠ « an »", () => {
    for (const w of AUS_WERTE) { karte(w === undefined ? {} : { [V2_LAGE_NULL]: w }); expect(lageNullAn(), String(w)).toBe(false); }
    karte(AN); expect(lageNullAn()).toBe(true);
  });
  it("AUS : Einsatzbereitschaft 0 % sur 16 Std. de source inconnue, frise à 0 quand l'étendue est inconnue (valeurs d'avant)", () => {
    for (const w of AUS_WERTE) {
      karte(w === undefined ? {} : { [V2_LAGE_NULL]: w });
      expect(kz(UNBEKANNT, "bereitschaft").wert).toBe("0 %");
      expect(kz(UNBEKANNT, "bereitschaft").basis).toBe("8 Std. Teilteams · 16 Std. Quelle unbekannt");
      const z = zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT, bis: null });
      expect(z.map((x) => [x.key, x.anzahl])).toEqual([["vergangen", 0], ["jetzt", 0], ["24h", 2], ["7t", 0], ["30t", 0], ["90t", 0]]);
    }
  });
  it("source : chaque ligne changée de modell.js garde l'expression de la prod à l'octet derrière lageNullAn()", () => {
    const alt = prod("src/modules/v2/ansicht/lage/modell.js").split("\n"), neu = lies("src/modules/v2/ansicht/lage/modell.js").split("\n");
    const weg = alt.filter((l) => !neu.includes(l)), dazu = neu.filter((l) => !alt.includes(l));
    expect(weg.length).toBe(9); expect(dazu.length).toBe(10);   // + R2 croisement QUELLEN (97862c5632) : Dokumentdeckung et Experte « objekte » complétées derrière planPostenAn()   // + R2 R-8 (19.12) : signature et « version » d'experte() complétées (echte AN : « Stand … », l'id en donnée)   // + R2 R-6 (19.12) : 2 lignes de prod complétées derrière planPostenAn() (kette7 maillon 2, Bedarfsdeckung)
    expect(dazu.filter((l) => /planPostenAn\(\)/.test(l))).toHaveLength(6);   // R-6 ×2 + R-8 « version » + Einsatzbereitschaft basis + Dokumentdeckung + Experte « objekte »
    expect(dazu.filter((l) => !/planPostenAn\(\)|lageNullAn\(\)|^export function |^import /.test(l))).toEqual([]);   // toute autre ligne changée = signature ou import
    expect(dazu.filter((l) => /lageNull1219\.js/.test(l))).toHaveLength(1);
    expect(neu.join("\n")).toContain('wert: lageNullAn() && bereitschaftUnbestimmt(eb) ? "nicht gemessen" : quoteText(eb), basis:');
    expect(neu.join("\n")).toContain(': (h.key === "vergangen" || h.key === "jetzt" || gelesenBis == null || gelesenBis > vorher);');
    expect(alt.join("\n")).toContain('const gelesen = h.key === "vergangen" || h.key === "jetzt" || gelesenBis == null || gelesenBis > vorher;');
    // HOTFIX7 (19.12) : V2LageVoll.jsx n'est plus celui de la prod à l'octet — chaque ligne changée est NOMMÉE : la ligne
    // NULL-STATT-0 (a131179421, 7 lignes : « nicht gelesen » au lieu d'un plantage ou d'un 0) et les 3 lignes HOTFIX7 (pas de Simulation sur la copie, clé echte_daten AN).
    const vAlt = prod("src/modules/v2/ansicht/lage/V2LageVoll.jsx").split("\n"), vNeu = lies("src/modules/v2/ansicht/lage/V2LageVoll.jsx").split("\n");
    expect(vAlt.length).toBe(vNeu.length);
    const anders = vNeu.filter((l, i) => l !== vAlt[i]);
    expect(anders).toHaveLength(17); expect(anders.filter((l) => /datumDe|datum1219/.test(l))).toHaveLength(3);   // + 2 lignes fix:v2_r2_datum_1219 (import, « Stand ») ; la 3e (Experte) est la ligne R-8 déjà comptée
    expect(anders.filter((l) => /UngeleseneBestaetigung/.test(l))).toHaveLength(3); expect(anders.filter((l) => /rechnungAm|data-v2-rechnung/.test(l))).toHaveLength(2);   // + 2 lignes R2 R-8   // + 3 lignes I161b (19.12, fix:v2_bestaetigt_ungelesen_1219)
    expect(anders.filter((l) => !/kopieGesperrt|UngeleseneBestaetigung|rechnungAm|data-v2-rechnung/.test(l) && /NULL-STATT-0|lageGelesen|quelle && quelle\.verdikte|h\.anzahl == null \|\|/.test(l))).toHaveLength(7);
    expect(anders.filter((l) => /kopieGesperrt/.test(l))).toHaveLength(3);
  });
});

describe("② AN · D1 Einsatzbereitschaft", () => {
  it("source inconnue sur tout le dénominateur → nicht gemessen", () => {
    karte(AN);
    expect(kz(UNBEKANNT, "bereitschaft").wert).toBe("nicht gemessen");
    expect(kz(UNBEKANNT, "bereitschaft").basis).toBe("8 Std. Teilteams · 16 Std. Quelle unbekannt");
  });
  it("zähler 0 et une partie inconnue → nicht gemessen ; aucune source inconnue → la mesure reste (0 % est vrai)", () => {
    karte(AN);
    const teil = [UNBEKANNT[0], BEKANNT[1]];
    expect(kz(teil, "bereitschaft").wert).toBe("nicht gemessen");
    expect(kz(BEKANNT, "bereitschaft").wert).toBe("0 %");
    const bereit = [{ ...BEKANNT[0], zustand: "bereit", fehlend: [] }, UNBEKANNT[1]];
    expect(kz(bereit, "bereitschaft").wert).toBe("50 %");
  });
  it("bereitschaftUnbestimmt : règles de COORD 04:25Z", () => {
    const m = (wert) => ({ wert });
    expect(bereitschaftUnbestimmt({ zaehler: m(0), nenner: m(16), quelleUnbekannt: 16 })).toBe(true);
    expect(bereitschaftUnbestimmt({ zaehler: m(0), nenner: m(16), quelleUnbekannt: 8 })).toBe(true);
    expect(bereitschaftUnbestimmt({ zaehler: m(8), nenner: m(16), quelleUnbekannt: 8 })).toBe(false);
    expect(bereitschaftUnbestimmt({ zaehler: m(8), nenner: m(16), quelleUnbekannt: 16 })).toBe(true);
    expect(bereitschaftUnbestimmt({ zaehler: m(0), nenner: m(16), quelleUnbekannt: 0 })).toBe(false);
    expect(bereitschaftUnbestimmt(null)).toBe(true);
  });
  it("Bedarfsdeckung et Dokumentdeckung inchangées (arbitrage COORD : « 0 von 2 » reste)", () => {
    karte({}); const aus = kennzahlen(UNBEKANNT);
    karte(AN); const an = kennzahlen(UNBEKANNT);
    expect(an.find((x) => x.key === "bedarf")).toEqual(aus.find((x) => x.key === "bedarf"));
    expect(an.find((x) => x.key === "dokument")).toEqual(aus.find((x) => x.key === "dokument"));
    expect(an.find((x) => x.key === "dokument").basis).toBe("0 von 2 Einsätzen bestimmbar");
  });
});

describe("③ AN · D2 Zeitleiste", () => {
  it("étendue lue inconnue : nicht gelesen sauf les Einsätze lus ; Historie nicht gelesen sans source d'historique", () => {
    karte(AN);
    const z = zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT, bis: null });
    expect(z.map((x) => [x.key, x.anzahl, x.gelesen])).toEqual([
      ["vergangen", null, false], ["jetzt", 0, true], ["24h", 2, true], ["7t", null, false], ["30t", null, false], ["90t", null, false]]);
  });
  it("Historie lue avec une source d'historique (0 vrai) ou quand des Einsätze lus y tombent", () => {
    karte(AN);
    expect(zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT, bis: null, historie: true })[0]).toMatchObject({ key: "vergangen", anzahl: 0, gelesen: true });
    expect(zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT + 2000, bis: null })[0]).toMatchObject({ key: "vergangen", anzahl: 2, gelesen: true });
  });
  it("étendue connue : comme avant (lu jusqu'à bis, au-delà nicht gelesen)", () => {
    const bis = KOPIE_JETZT + 6 * 1440;
    karte({}); const aus = zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT, bis });
    karte(AN); const an = zeitleiste(UNBEKANNT, { jetzt: KOPIE_JETZT, bis, historie: true });
    expect(an).toEqual(aus);
    expect(an.map((x) => x.anzahl)).toEqual([0, 0, 2, 0, null, null]);
  });
  it("horizontGelesen : jetzt toujours lu", () => {
    expect(horizontGelesen({ key: "jetzt" })).toBe(true);
    expect(horizontGelesen({ key: "7t", vorher: 1440, gelesenBis: null, anzahl: 0 })).toBe(false);
    expect(horizontGelesen({ key: "7t", vorher: 1440, gelesenBis: 2000, anzahl: 0 })).toBe(true);
  });
});

describe("④ AN : rendu complet de la Lage (Kopie)", () => {
  const BASIS = { [V2_ECRAN_LAGE]: "an", [V2_LAGE_VOLL]: "an" };
  it("AUS : « 0 % » et « 0 Einsätze » comme en prod ; AN : nicht gemessen / nicht gelesen", () => {
    karte(BASIS);
    const aus = r(h(LageVollAnsicht, { quelle: QUELLE(), kette: null }));
    expect(aus).toMatch(/data-v2l-kz="bereitschaft"><span[^>]*>Einsatzbereitschaft<\/span><b>0 %<\/b>/);
    expect(aus).toMatch(/data-key="7t"[^>]*><span>7 Tage<\/span><b>0 Einsätze<\/b>/);
    karte({ ...BASIS, ...AN });
    const an = r(h(LageVollAnsicht, { quelle: QUELLE(), kette: null }));
    expect(an).toMatch(/data-v2l-kz="bereitschaft"><span[^>]*>Einsatzbereitschaft<\/span><b>nicht gemessen<\/b>/);
    for (const k of ["vergangen", "7t", "30t", "90t"]) expect(an, k).toMatch(new RegExp(`data-key="${k}"[^>]*><span>[^<]*</span><b>nicht gelesen</b>`));
    expect(an.match(/<b>0 Einsätze<\/b>/g) || []).toHaveLength(1);   // seul « Jetzt » : l'instant présent dans la semaine lue (vrai)
    expect(an).toMatch(/data-key="jetzt"[^>]*><span>Jetzt<\/span><b>0 Einsätze<\/b>/);
    expect(an).toMatch(/data-key="24h"[^>]*><span>24 Std.<\/span><b>2 Einsätze<\/b>/);
    expect(an).toContain("0 von 2 Einsätzen bestimmbar");
  });
});

describe("⑤ gardes", () => {
  it("lageNull1219.js : ni paie, ni supabase, ni écriture ; texte d'écran en allemand", () => {
    const s = lies("src/modules/v2/ansicht/lage/lageNull1219.js");
    expect(s).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|fetch\(|localStorage/i);
    expect(s).not.toMatch(/\.insert\(|\.update\(|\.upsert\(|\.rpc\(/);
  });
  it("la fiche existe (Empfehlung: an, Rückweg)", () => {
    const f = lies("docs/schalter/fix-v2-lage-null-1219.md");
    expect(f).toContain("fix:v2_lage_null_1219"); expect(f).toMatch(/Empfehlung: an/); expect(f).toMatch(/Rückweg/);
  });
});
