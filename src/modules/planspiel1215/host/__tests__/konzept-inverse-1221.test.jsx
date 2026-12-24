// ============================================================
//  C2-PS-KONZEPT-KRISE P3 · 21.12.2026 — banc de planspiel:konzept_inverse_1221 (concept V2 ch. 8 dans le Planspiel).
//   ① la clé : littérale, exactement « an » ; plan.js ; fiche Empfehlung: an avec Rückweg ; pied au registre (zw.tuerme seul) ;
//   ② le modèle sur le monde INVENTÉ welt4Wochen : 8.1 mandat, 8.2 variantes classées, 8.3 Einzelpunkte (noms, Baustellen),
//      8.4 Fristen, 8.5 Strategie ; « nicht gelesen » sans plan ; aucun « 0 € » trompeur ; copie (rien modifié) ;
//   ③ la section : cinq parties, un geste chacune, aucun <select>, aucun px sauf 1px ; résultats rendus ;
//   ④ la ville : « Der Zwilling » et les Baustellen marqués.
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { KONZEPT_INVERSE_SCHALTER, konzeptInverseAn, INVERSE_ORT } from "../konzeptInverse1221.js";
import { zielSuchen, fragilitaet, fristen, strategie, ohneNullEuro, REIHENFOLGE, MAX_PERSONEN } from "../konzeptInverseModell1221.js";
import { KonzeptInverse } from "../KonzeptInverse1221.jsx";
import { stadtHalten, stadtLeeren } from "../krisenStadt1221.js";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/konzeptInverse.js";
import { welt4Wochen } from "../../../v2/ziel/__tests__/_welt4wochen.js";

const RACINE = resolve(__dirname, "../../../../..");
afterEach(() => { SK.schalterLeserSetzen(null); stadtLeeren({ wurzel: null }); });
const welt = () => welt4Wochen({ wochen: 1 });
const standVon = (w) => ({ weeks: w.wochen, sd: w.stammdaten, verf: null });

describe("① la clé", () => {
  it("littérale ; exactement « an » ; illisible = AUS", () => {
    expect(KONZEPT_INVERSE_SCHALTER).toBe("planspiel:konzept_inverse_1221");
    expect(konzeptInverseAn((k) => k === KONZEPT_INVERSE_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(konzeptInverseAn(an)).toBe(false);
  });
  it("plan.js ; fiche avec Rückweg et Empfehlung: an", () => {
    expect(SCHLUESSEL.filter((s) => s.key === KONZEPT_INVERSE_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-konzept-inverse-1221.md"), "utf8");
    expect(f.split("\n")[0].startsWith(`# ${KONZEPT_INVERSE_SCHALTER} — `)).toBe(true);
    expect(f).toContain(`read_from["${KONZEPT_INVERSE_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
    expect(f).toMatch(/\*\*Empfehlung: an\*\*/);
  });
  it("le pied au registre ; seulement zw.tuerme ; AUS → aucun pied", () => {
    expect(PIEDS).toContain(PIED);
    expect(PIED.passt(INVERSE_ORT)).toEqual({ ort: "zw.tuerme" });
    for (const id of ["rk.stoerung", "org.sim", null]) expect(PIED.passt(id)).toBeNull();
    expect(piedFuer(INVERSE_ORT, { an: () => false })).toBeNull();
    expect(piedFuer(INVERSE_ORT, { an: (k) => k === KONZEPT_INVERSE_SCHALTER })).toEqual({ pied: PIED, props: { ort: "zw.tuerme" } });
  });
});

describe("② le modèle sur le monde inventé", () => {
  it("8.1 / 8.2 : mandat, variantes classées 1…n, aucun « 0 € » ; sans Störung : le mandat le dit", () => {
    const w = welt(); const s = standVon(w); const avant = JSON.stringify(s);
    const z = zielSuchen(s, { heute: w.von, rolle: "chefin" });
    expect(z.gelesen).toBe(true);
    expect(z.mandat).toHaveLength(4);
    // N8, 24.12. : la ligne du levier suit la lecture du registre des Qualifikationen
    expect(z.mandat[2]).toBe(z.nichtGelesen.includes("Qualifikationen") ? "Hebel: nur Personen, die die Funktion im Plan schon tragen (Qualifikationen nicht gelesen)." : "Hebel: Personen, die frei und nicht abwesend sind und die Funktion laut Qualifikationsregister oder Plan tragen.");
    expect(z.mandat[1]).toMatch(/^Robustheit: die engste Nacht \(\d{2}\.\d{2}\.\d{4}\)/);
    expect(z.varianten.map((v) => v.platz)).toEqual(z.varianten.map((_, i) => i + 1));
    expect(JSON.stringify(z)).not.toMatch(/(^|[^\d,])0 € bekannt/);
    const o = zielSuchen(s, { heute: w.von, rolle: "chefin", mitStoerung: false });
    expect(o.mandat[1]).toContain("von dir herausgenommen");
    expect(o.varianten.every((v) => v.haelt === null)).toBe(true);
    expect(JSON.stringify(s)).toBe(avant);
    expect(REIHENFOLGE).toHaveLength(6);
  });
  it("8.3 : Einzelpunkte avec noms (bureau), Baustellen, dates TT.MM.JJJJ ; profil hors bureau : « eine Person »", () => {
    const w = welt(); const s = standVon(w);
    const f = fragilitaet(s, { heute: w.von, profil: "chefin" });
    expect(f.gelesen).toBe(true);
    expect(f.geprueft).toBeGreaterThan(0);
    expect(f.geprueft).toBeLessThanOrEqual(MAX_PERSONEN);
    expect(f.zeilen.length).toBeGreaterThan(0);
    for (const z of f.zeilen) { expect(z.wo.length).toBeGreaterThan(0); for (const t of z.wann) expect(t).toMatch(/\d{2}\.\d{2}\.\d{4}/); }
    expect(f.baustellen.length).toBeGreaterThan(0);
    expect(f.text).toMatch(/Einzelpunkt/);
  });
  it("8.3 : moteur qui lève (double affectation) → dit, rien calculé à sa place ; sans plan → « nicht gelesen »", () => {
    const w = welt();
    const f = fragilitaet(standVon(w), { heute: w.von, rechnen: () => { throw new Error("Doppelbelegung"); } });
    expect(f.zeilen).toEqual([]);
    expect(f.text).toMatch(/Nichts wird angenommen/);
    for (const s of [null, {}, { weeks: [] }]) expect(fragilitaet(s, { heute: "2026-12-21" })).toMatchObject({ gelesen: false });
    expect(fragilitaet(null, { heute: "2026-12-21" }).grund).toMatch(/nicht gelesen/);
  });
  it("8.4 : Fristen lues (8 au plus) ; lecture absente ou en erreur → « nicht gelesen »", () => {
    const z = Array.from({ length: 10 }, (_, i) => ({ art: "Entscheidung", quelle: "Zwilling", fristText: `0${i % 9 + 1}.01.2027`, rest: "in 3 Tagen", schwereText: "hoch" }));
    const f = fristen(() => ({ gelesen: true, zeilen: z, verborgen: 2, ohneFrist: 1 }));
    expect(f.zeilen).toHaveLength(8);
    expect(f.mehr).toBe(2);
    expect(fristen(() => ({ gelesen: false, grund: "Zwilling-Fakten nicht geladen" })).grund).toBe("Zwilling-Fakten nicht geladen");
    expect(fristen(() => { throw new Error("x"); })).toMatchObject({ gelesen: false, grund: "nicht gelesen" });
  });
  it("8.5 : stratégie 30 et 90 jours ; coût sans prix → « nicht gemessen » ; sans plan → « nicht gelesen »", () => {
    const w = welt();
    for (const h of [30, 90]) {
      const st = strategie(standVon(w), { heute: w.von, horizontTage: h, rolle: "chefin" });
      expect(st.gelesen).toBe(true);
      expect(st.optionen.length).toBeGreaterThan(0);
      for (const o of st.optionen) { expect(o.ab).toMatch(/^\d{2}\.\d{2}\.\d{4}$/); expect(o.kosten).not.toMatch(/^0 €/); }
    }
    expect(strategie(null, { heute: "2026-12-21" }).gelesen).toBe(false);
  });
  it("ohneNullEuro : le texte trompeur du moteur", () => {
    expect(ohneNullEuro("Sparsam, 0 € bekannt · 3 Betrag nicht gemessen modellierte Mehrkosten")).toBe("Sparsam, nicht gemessen (3 Beträge ohne Preis) modellierte Mehrkosten");
    expect(ohneNullEuro("120 € bekannt")).toBe("120 € bekannt");
  });
});

describe("③ la section", () => {
  it("cinq parties, un geste chacune", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    const h = renderToStaticMarkup(<KonzeptInverse stand={null} heute="2026-12-21" rolle="chefin" profil="chefin" fristenLesen={() => null} />);
    for (const t of ["8-1", "8-2", "8-3", "8-4", "8-5"]) expect(h).toContain(`data-teil="${t}"`);
    for (const g of ["inverse-ziel", "inverse-fragil", "inverse-fristen", "inverse-strategie-30", "inverse-strategie-90"]) expect(h).toContain(`data-geste="${g}"`);
    expect(h).toContain("nichts wird geändert, gebucht oder gesendet");
  });
  it("résultats rendus (état de départ passé) : mandat, plans classés, Einzelpunkte, Fristen, Strategie", () => {
    const w = welt(); const s = standVon(w);
    const start = { ziel: zielSuchen(s, { heute: w.von, rolle: "chefin" }), frag: fragilitaet(s, { heute: w.von, profil: "chefin" }),
      fristen: fristen(() => ({ gelesen: true, zeilen: [{ art: "Entscheidung", quelle: "Zwilling", fristText: "05.01.2027", rest: "in 15 Tagen", schwereText: "hoch" }] })),
      strat: strategie(s, { heute: w.von, horizontTage: 30, rolle: "chefin" }) };
    const h = renderToStaticMarkup(<KonzeptInverse stand={null} heute={w.von} rolle="chefin" profil="chefin" start={start} />);
    for (const t of ["data-mandat", "data-varianten", "data-fragil", "data-fristen", "data-strategie", "05.01.2027", "inverse-stoerung-an"]) expect(h).toContain(t);
    expect(h).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b/);
  });
});

describe("④ la ville", () => {
  it("« Der Zwilling » et les Baustellen des Einzelpunkte marqués", () => {
    const g = (o, label, bau = false) => { const a = { "data-o": o, "aria-label": label };
      return { a, tagName: "g", classList: { contains: (c) => c === "o-bau" && bau }, getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = String(v); },
        removeAttribute: (k) => { delete a[k]; }, hasAttribute: (k) => k in a, querySelector: () => null, appendChild: () => {} }; };
    const gs = [g("zw.tuerme", "Der Zwilling"), g("rk.stoerung", "Störungen"), g("bau.1", "Baustelle 01 · KW 48", true), g("bau.2", "Baustelle 09", true)];
    const wurzel = { querySelectorAll: (sel) => (sel.startsWith(".ps1215") ? gs : gs.filter((x) => x.hasAttribute("data-krise-1221"))), querySelector: () => ({}) };
    expect(stadtHalten(["Baustelle 01"], { wurzel, dok: null, uhr: null, ort: INVERSE_ORT, etikett: "Einzelpunkte · Probe" })).toBe(2);
    expect(gs[0].a["data-krise-1221"]).toBe("stoerung");
    expect(gs[1].hasAttribute("data-krise-1221")).toBe(false);
    expect(gs[2].a["data-krise-1221"]).toBe("baustelle");
    expect(gs[3].hasAttribute("data-krise-1221")).toBe(false);
  });
});
