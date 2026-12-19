// A8 (audit DOSSIER 7 · 15-01/15-13/16-07, 19.12) — concept:v2_ergebnis_echt_1219 : l'écran « Ergebniskontrolle » lit les
// dossiers stockés, leurs mesures et la chaîne hebdomadaire. AUS : l'écran d'avant, à l'octet, rien n'est lu.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Ergebniskontrolle } from "../V2Ergebniskontrolle.jsx";
import { V2_ERGEBNIS_ECHT, v2ErgebnisEchtAn } from "../schalter.js";
import { speicherBeweis, ketteZeilen, ergebnisEchtInhalt, ergebnisLesen } from "../echt.js";

afterEach(() => schalterLeserSetzen(null));
const ECHT = { "concept:v2_echte_daten_1217": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ");
const DOSSIERS = [
  { id: "ent-0000000000000001", phase: "entschieden", auftrag: { status: "ausgefuehrt", rueckgaengig_am: null } },
  { id: "ent-0000000000000002", phase: "entschieden", auftrag: { status: "ausgefuehrt", rueckgaengig_am: "2026-12-18T10:00:00Z" } },
  { id: "ent-0000000000000003", phase: "offen", auftrag: null },
];
const JE = { "ent-0000000000000001": [{ entscheidung_id: "ent-0000000000000001", ergebnis: "bestätigt" }] };
const M = (k) => `2026-11-${String(2 + 7 * k).padStart(2, "0")}`;
const KETTE = [];
for (let k = 0; k < 4; k += 1) KETTE.push({ montag: M(k), glied: 1, stunden: 100 }, { montag: M(k), glied: 3, stunden: [75, 90, 75, 90][k] }, { montag: M(k), glied: 5, stunden: [35, 60, 35, 60][k] });

describe("clé AUS : l'écran d'avant, rien n'est lu", () => {
  it.each([[{}], [{ [V2_ERGEBNIS_ECHT]: "aus" }], [{ [V2_ERGEBNIS_ECHT]: "AN" }], [{ [V2_ERGEBNIS_ECHT]: "" }]])("%j", (k) => {
    karte({ ...ECHT }); const vorher = r(h(V2Ergebniskontrolle));
    karte({ ...ECHT, ...k });
    expect(v2ErgebnisEchtAn()).toBe(false);
    let gerufen = 0;
    expect(r(h(V2Ergebniskontrolle, { lesen: () => { gerufen += 1; return {}; }, anfang: { dossiers: DOSSIERS, je: JE, kette: KETTE } }))).toBe(vorher);
    expect(gerufen).toBe(0);
  });
  it("sans données réelles, la clé AN ne change rien (la copie reste la copie)", () => {
    karte({}); const vorher = r(h(V2Ergebniskontrolle));
    karte({ [V2_ERGEBNIS_ECHT]: "an" });
    expect(r(h(V2Ergebniskontrolle, { anfang: { dossiers: DOSSIERS, je: JE, kette: KETTE } }))).toBe(vorher);
  });
});

describe("clé AN, données réelles : ce qui est lu, sans attribution", () => {
  it("① les niveaux attestés : 3 dossiers, 1 exécuté (l'annulé ne compte pas), 1 mesure ; ni heure ni gain", () => {
    const b = speicherBeweis(DOSSIERS, JE);
    expect(b.stufen.vorschlag_offen).toMatchObject({ erreicht: true, anzeige: "3 Dossiers" });
    expect(b.stufen.ausfuehrung_belegt).toMatchObject({ erreicht: true, anzeige: "1 ausgeführt" });
    expect(b.stufen.antwort_beobachtet).toMatchObject({ erreicht: true, anzeige: "1 Messung erfasst" });
    expect(b.stufen.effekt_geschaetzt.erreicht).toBe(false);
    expect(b.bilanz).toBeNull();
    expect(speicherBeweis(null)).toBeNull();
    expect(speicherBeweis(DOSSIERS, null).stufen.antwort_beobachtet.anzeige).toBe("nicht gelesen");
  });
  it("② la chaîne lue entre dans wochenLauf ; non lue → « nicht gelesen », jamais 0", () => {
    expect(ketteZeilen({ fehler: true })).toBeNull();
    expect(ketteZeilen({ zeilen: [{ montag: "2026-11-02T00:00:00", glied: "3", stunden: "75" }] })).toEqual([{ montag: "2026-11-02", glied: 3, stunden: 75 }]);
    const d = ergebnisEchtInhalt({ dossiers: DOSSIERS, je: JE, kette: KETTE });
    expect(d.kette.gelesen).toBe(true); expect(d.kette.version.wochen).toBe(4);
    const leer = ergebnisEchtInhalt({});
    expect(leer.beweis).toBeNull(); expect(leer.kette.gelesen).toBe(false); expect(leer.versatz).toBeNull();
  });
  it("l'écran montre les dossiers et la chaîne ; la Lektion reste « nicht gelesen » ; aucune heure attribuée", () => {
    karte({ ...ECHT, [V2_ERGEBNIS_ECHT]: "an" });
    const t = sichtbar(r(h(V2Ergebniskontrolle, { anfang: { dossiers: DOSSIERS, je: JE, kette: KETTE } })));
    for (const x of ["3 Dossiers", "1 ausgeführt", "1 Messung erfasst", "keine Methode", "Frühere Aussagen prüfen", "4 Wochen"]) expect(t).toContain(x);
    expect(t).not.toMatch(/Std\. besser/);
    expect(t).not.toMatch(/(^|\s)0 Std\./);
    expect(t).not.toMatch(/ent-0{8}/);   // aucun identifiant interne
  });
  it("ergebnisLesen : trois lectures, chaque échec reste « non lu »", async () => {
    const appels = [];
    const rpc = async (n) => { appels.push(n); return n === "zwilling_kette_woche_lesen" ? { zeilen: KETTE } : { fehler: true }; };
    const g = await ergebnisLesen({ rpc, dossierLesen: async () => ({ lief: true, dossiers: DOSSIERS }), messungenLesen: async (ids) => ({ lief: true, je: ids.includes("ent-0000000000000001") ? JE : {} }) });
    expect(g.dossiers).toHaveLength(3); expect(g.je).toEqual(JE); expect(g.kette).toHaveLength(12);
    expect(appels).toEqual(["zwilling_kette_woche_lesen"]);
    const nichts = await ergebnisLesen({ rpc: async () => { throw new Error("x"); }, dossierLesen: async () => ({ lief: false }), messungenLesen: async () => { throw new Error("nie"); } });
    expect(nichts).toEqual({ dossiers: null, je: null, kette: null });
    const leer = await ergebnisLesen({ rpc: async () => ({ zeilen: [] }), dossierLesen: async () => ({ lief: true, dossiers: [] }), messungenLesen: async (ids) => ({ lief: true, je: {}, n: ids.length }) });
    expect(leer.je).toEqual({});
    expect(speicherBeweis(leer.dossiers, leer.je).stufen.antwort_beobachtet.anzeige).toBe("0 Messungen erfasst");
  });
});

describe("garde-fous", () => {
  it("echt.js : ni paie, ni stundenKette, ni bedarfsprognose, ni réseau", () => {
    const s = readFileSync(resolve(__dirname, "../echt.js"), "utf8");
    expect(s).not.toMatch(/import[^;]*(lohn|stundenKette|bedarfsprognose|supabase|woche\.js)/);
    expect(s).not.toMatch(/<select|fetch\(/);
  });
});
