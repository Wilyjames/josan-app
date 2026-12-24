// ============================================================
//  V2 · AUDITRESTE (C2-AUDIT-RESTE, lot I8, 19.12.2026) — banc ciblé sur les écarts restés ouverts dans les audits du
//  compte 2 (rapport docs/plan-1217/audit/AUDIT-RESTE-C2.md) : concept 6.5, 6.6, 2.3, 7.6, 7.3, 5.3, 2.4, 5.5.
//  Chaque cas montre l'écart (sortie du moteur existant) puis la correction ; clé AUS = même sortie, à l'octet.
//  Données INVENTÉES, aucun nom réel. TZ=UTC et TZ=Europe/Berlin : même résultat (dates écrites en Europe/Berlin).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { fristStandDatiert, umfangAbgleich, UMFANG_FELDER, machbarkeitMitPaar, nachPrioritaet, praeferenzenStand, PRAEFERENZEN,
  bindungEinheitlich, BINDUNG_EINHEITLICH, variantenBericht } from "../reste.js";
import { V2_AUDIT_RESTE, v2AuditResteAn } from "../schalter.js";
import { fristStand, angleichen } from "../../zeit/zahlen.js";
import { deckungUndMachbarkeit } from "../../zeit/lage.js";
import { BINDUNGEN } from "../../dossier/beziehung.js";
import { RELATION_ARTEN } from "../../zeit/vertraege.js";
import { schichtSegment } from "../../kern/index.js";
import { kriseWelt, PLAENE } from "../../ansicht/kriseWelt.js";
import { mitBerichtZeile } from "../../ansicht/berichtZeile.jsx";
import { V2Vergleich } from "../../ansicht/V2Vergleich.jsx";
import { V2_ECRAN_VERGLEICH } from "../../ansicht/schalter.js";
import { V2_AUDIT_04_05 } from "../../ansicht/arbeitsstand.js";
import { TerrainLeitungKarten } from "../../ansicht/terrain/V2TerrainLeitung.jsx";
import { TerrainMaKarte } from "../../ansicht/terrain/V2TerrainMa.jsx";
import { maSicht } from "../../ansicht/terrain/maModell.js";
import { maFiktiv } from "../../ansicht/terrain/fiktiv.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const SEG = schichtSegment("2026-12-14", "22:00", "06:00");

describe("clé concept:v2_audit_reste_1219", () => {
  it("absente, « aus », « ja », true → AUS ; seulement « an » → AN ; fiche avec Profil, Empfehlung: an, Rückweg", () => {
    for (const v of [undefined, "aus", "ja", true]) { karte(v === undefined ? {} : { [V2_AUDIT_RESTE]: v }); expect(v2AuditResteAn()).toBe(false); }
    karte({ [V2_AUDIT_RESTE]: "an" }); expect(v2AuditResteAn()).toBe(true);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-audit-reste-1219.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\* :/); expect(f).toContain("Empfehlung: an"); expect(f).toMatch(/\*\*Rückweg\*\*/);
  });
});

describe("concept 6.5 · R-1 · rouge seulement avec une date et un responsable : la date est écrite", () => {
  const jetzt = SEG.von + 24 * 60;
  it("écart : fristStand (aktiviert) écrit le responsable mais pas la date", () => {
    expect(fristStand({ faelligAm: SEG.von, verantwortlich: "Disposition" }, jetzt).text).toBe("überfällig · zuständig: Disposition");
  });
  it("correction : « überfällig seit 14.12. 22:00 · zuständig: Disposition », rouge ; sans responsable jamais rouge", () => {
    const a = fristStandDatiert({ faelligAm: SEG.von, verantwortlich: "Disposition" }, jetzt);
    expect(a).toMatchObject({ stand: "ueberfaellig", ton: "gefahr", faellig: "14.12. 22:00", text: "überfällig seit 14.12. 22:00 · zuständig: Disposition" });
    const b = fristStandDatiert({ faelligAm: SEG.von }, jetzt);
    expect(b.ton).toBe("warnung"); expect(b.text).toBe("überfällig seit 14.12. 22:00 · zuständig unbekannt");
  });
  it("hors « überfällig » : exactement la sortie de fristStand (même sortie)", () => {
    for (const o of [{ faelligAm: jetzt + 60 }, { eingegangen: true }, { abgelehnt: true }, { beobachtbar: false }, {}])
      expect(fristStandDatiert(o, jetzt)).toEqual(fristStand(o, jetzt));
  });
});

describe("concept 6.6 · R-2 · même périmètre : sites, annulations, version du plan, dernier maillon", () => {
  const F = { von: 0, bis: 10080 };
  const ind = (name, extra = {}) => ({ name, fenster: F, orte: ["A", "B"], planVersion: "v7", letztesGlied: "Nachgewiesen",
    schichten: [{ id: "s1", stunden: 8, zaehlt: true, storniert: false }, { id: "s2", stunden: 8, zaehlt: false, storniert: false }], ...extra });
  it("écart : angleichen ne voit pas une version de plan différente (même Schichten)", () => {
    const x = angleichen(ind("Lage"), ind("Ziele", { planVersion: "v8" }));
    expect(x.gleicheBasis).toBe(true); expect(JSON.stringify(x)).not.toContain("v8");
  });
  it("correction : la différence est dite ; une source absente → « nicht gelesen » ; tout égal → gleicher Umfang", () => {
    const d = umfangAbgleich(ind("Lage"), ind("Ziele", { planVersion: "v8", orte: ["A"] }));
    expect(d.umfang).toMatchObject({ gleich: false, unterschiede: ["Baustellen", "Planversion"], nichtGelesen: [] });
    const s = ind("Ziele"); s.schichten = s.schichten.map((x) => (x.id === "s2" ? { ...x, storniert: true } : x));
    expect(umfangAbgleich(ind("Lage"), s).umfang.unterschiede).toEqual(["Stornostände"]);
    const n = umfangAbgleich(ind("Lage"), ind("Ziele", { letztesGlied: undefined }));
    expect(n.umfang.nichtGelesen).toEqual(["letztes messbares Glied"]); expect(n.umfang.text).toBe("nicht gelesen: letztes messbares Glied");
    expect(umfangAbgleich(ind("Lage"), ind("Ziele")).umfang.gleich).toBe(true);
    expect(UMFANG_FELDER.map((f) => f.key)).toEqual(["orte", "storno", "planVersion", "letztesGlied"]);
  });
  it("les trois gestes d'angleichen restent identiques (ajout seulement)", () => {
    const a = ind("Lage"), b = ind("Ziele", { planVersion: "v8" });
    const { umfang, ...rest } = umfangAbgleich(a, b);
    expect(rest).toEqual(angleichen(a, b));
  });
});

describe("concept 2.3 · R-3 · « gemeinsame Besetzung noch offen » seulement sans contrôle commun", () => {
  const e = { deckung: { personentageFehlen: 53, kw: 51 }, machbarkeit: { offen: 6, machbar: 6 } };
  it("écart : zeit/lage.js dit « noch offen » même quand le contrôle commun a tourné", () => {
    expect(deckungUndMachbarkeit(e).zeilen[1].satz).toBe("6 offene Stellen einzeln geprüft · gemeinsame Besetzung noch offen");
  });
  it("correction : contrôle commun lancé sans résultat lu → « nicht gelesen », jamais « noch offen »", () => {
    expect(machbarkeitMitPaar({ ...e, paar: true }).zeilen[1].satz).toBe("6 offene Stellen einzeln und gemeinsam geprüft · Ergebnis der gemeinsamen Prüfung nicht gelesen");
    expect(machbarkeitMitPaar({ ...e, paar: false })).toEqual(deckungUndMachbarkeit(e));
    const g = { gedeckt: 5, posten: 6, fehlen: 1, vollstaendig: true };
    expect(machbarkeitMitPaar({ ...e, gemeinsam: g, paar: true })).toEqual(deckungUndMachbarkeit({ ...e, gemeinsam: g }));
  });
});

describe("concept 7.6 · R-4 · priorité contractuelle par engagement", () => {
  it("priorité lue d'abord, puis protégés, puis ordre d'entrée ; absente → « nicht gelesen », jamais inventée", () => {
    const r1 = nachPrioritaet([{ engagementId: "C" }, { engagementId: "A", prioritaet: 2 }, { engagementId: "B", prioritaet: 1 }, { engagementId: "D", geschuetzt: true }]);
    expect(r1.reihenfolge).toEqual(["B", "A", "D", "C"]); expect(r1.quelle).toBe("gemischt"); expect(r1.nichtGelesen).toEqual(["C", "D"]);
    expect(r1.text).toContain("Vertragliche Priorität nicht gelesen für: C, D");
    const r2 = nachPrioritaet([{ engagementId: "X" }, { engagementId: "Y" }]);
    expect(r2.reihenfolge).toEqual(["X", "Y"]); expect(r2.quelle).toBe("Eingabereihenfolge");
    expect(nachPrioritaet([{ engagementId: "X", prioritaet: 1 }]).text).toBe("Reihenfolge nach vertraglicher Priorität");
    expect(nachPrioritaet([{ engagementId: "X", prioritaet: 0 }]).nichtGelesen).toEqual(["X"]);
  });
  it("kern/vertrag.js n'est pas modifié (aucune mention de prioritaet)", () => {
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/kern/vertrag.js"), "utf8")).not.toMatch(/prioritaet/i);
  });
});

describe("concept 7.3 · R-5 · préférences véhicule, matériel, projet, bureau", () => {
  it("aucune source dans l'app → les sept « nicht gelesen », rang conservé, aucune valeur inventée", () => {
    const l = praeferenzenStand();
    expect(l).toHaveLength(PRAEFERENZEN.length);
    expect(l.every((p) => p.stand === "nicht gelesen" && p.wert === null)).toBe(true);
    expect(l[0].satz).toBe("Fahrzeug: praktischer Rückweg · nicht gelesen, zählt zuletzt");
  });
  it("une préférence lue (avec sa source) passe devant ; sans source elle reste « nicht gelesen »", () => {
    const l = praeferenzenStand({ buero_verteilen: { wert: true, quelle: "Testquelle" }, material_reserve: { wert: 2 } });
    expect(l[0]).toMatchObject({ key: "buero_verteilen", stand: "gelesen", rang: 1 });
    expect(l.find((p) => p.key === "material_reserve").stand).toBe("nicht gelesen");
  });
});

describe("concept 5.3 · R-6 · un seul vocabulaire de la relation", () => {
  it("écart : deux listes différentes (dossier ≠ zeit)", () => { expect(BINDUNGEN).not.toEqual(RELATION_ARTEN); });
  it("correction : chaque mot des deux listes → un mot unique ; inconnu → null", () => {
    expect([...BINDUNGEN, ...RELATION_ARTEN].map(bindungEinheitlich).every((x) => BINDUNG_EINHEITLICH.includes(x))).toBe(true);
    expect(bindungEinheitlich("alternative")).toBe(bindungEinheitlich("alternativ"));
    expect(bindungEinheitlich("optional")).toBe("fakultativ"); expect(bindungEinheitlich("vorlaeufig")).toBe("provisorisch");
    expect(bindungEinheitlich("quatsch")).toBeNull(); expect(bindungEinheitlich("")).toBeNull();
  });
});

describe("concept 2.4 · R-7 · chaque résultat du Vergleich dit ce qu'il a recalculé", () => {
  it("P0 recalcule A et B, laisse C inchangé ; la source Material n'est pas lue", () => {
    const b = variantenBericht({ engagementIds: PLAENE.P0.engagements }, kriseWelt());
    expect(b).toMatchObject({ neuBerechnet: ["A", "B"], unveraendert: ["C"], nichtGelesen: ["Material"] });
    expect(b.text).toBe("2 neu berechnet · 1 unverändert · nicht gelesen: Material");
  });
  it("clé AUS : les mêmes lignes (même référence) et le Vergleich sans ligne « Neu berechnet »", () => {
    const Z = [["x", () => null]];
    expect(mitBerichtZeile(Z, () => false)).toBe(Z);
    karte({ [V2_ECRAN_VERGLEICH]: "an" });
    const aus = r(h(V2Vergleich));
    expect(aus).not.toContain("data-v2-bericht"); expect(aus).not.toContain("Neu berechnet");
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_AUDIT_RESTE]: "aus" });
    expect(r(h(V2Vergleich))).toBe(aus);
  });
  it("clé AN : une ligne par variante, tableau et cartes", () => {
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_AUDIT_RESTE]: "an" });
    const html = r(h(V2Vergleich));
    expect((html.match(/data-v2-bericht="P0"/g) || []).length).toBe(2);
    expect(html).toContain("3 neu berechnet · 0 unverändert · nicht gelesen: Material");
  });
});

describe("concept 5.5 · Arbeitsstand aussi sur les écrans terrain (clé concept:v2_audit_04_05_1219)", () => {
  const karten = { leer: true, karten: [], zaehlung: {} };
  const sicht = () => maSicht({ schichten: maFiktiv("2026-12-18"), online: true, standMs: Date.UTC(2026, 11, 18, 13, 5) });
  it("clé AUS : aucune marque (écrans terrain identiques)", () => {
    karte({});
    const ohneStil = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "");   // la marque est un attribut de l'écran ; la feuille de style (22c, 24.12.) peut la nommer
    for (const kopie of [true, false]) {
      expect(ohneStil(r(h(TerrainLeitungKarten, { karten, kopie })))).not.toContain("data-v2-arbeitsstand");
      expect(ohneStil(r(h(TerrainMaKarte, { sicht: sicht(), kopie })))).not.toContain("data-v2-arbeitsstand");
    }
  });
  it("clé AN : copie → « kopie », données réelles → « real »", () => {
    karte({ [V2_AUDIT_04_05]: "an" });
    expect(r(h(TerrainLeitungKarten, { karten, kopie: true }))).toContain('data-v2-arbeitsstand="kopie"');
    expect(r(h(TerrainLeitungKarten, { karten, kopie: false }))).toContain('data-v2-arbeitsstand="real"');
    expect(r(h(TerrainMaKarte, { sicht: sicht(), kopie: false }))).toContain('data-v2-arbeitsstand="real"');
  });
});

describe("pureté et périmètre", () => {
  it("reste.js n'importe que zeit, dossier/beziehung et kern ; aucun mot de paie, aucun « h » d'heure", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/v2/auditreste/reste.js"), "utf8");
    const imp = [...s.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]).sort();
    expect(imp).toEqual(["../dossier/beziehung.js", "../kern/index.js", "../zeit/lage.js", "../zeit/vertraege.js", "../zeit/zahlen.js"]);
    expect(s).not.toMatch(/lohn|Date\.now|new Date\(|fetch\(|supabase/i);
    expect(s).not.toMatch(/\d\s?h\b/);
  });
});
