// ============================================================
//  C2-ECHT-R-SERIE (I161) — R25 §18.2 « Facture multi-vacations puis avoir », sur les VRAIES tables (lecteur neuf
//  gedaechtnis/lesen/rechnungenEcht.js, clé concept:v2_rechnungen_echt_1219 AUS, fiche docs/schalter/…-rechnungen-echt-1219.md).
//  Le client supabase est simulé (from().select()) avec des lignes au format des tables `rechnungen` / `rechnung_zuordnungen`
//  (20260717300000_p4_ln_re_tables.sql:143, :167). INVENTÉES. Scènes : ECHT (la vraie valeur à l'écran), FEHLT (table vide,
//  illisible → « nicht gelesen », 0 [data-v2-kopie]), KOPIE forcée (echte_daten absente → rien lu, contrôle rouge),
//  AUS (clé absente → client jamais appelé, rien rendu, aucun fichier de l'app n'importe le lecteur), Mitarbeiter (rien lu,
//  aucun montant), graphe d'import (aucun fichier de paie atteint ; un fichier de paie n'est jamais ouvert).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { A61, faulImTor, text, kopieMarken } from "./_buehne.jsx";
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { rechnungenEchtLesen, V2_RECHNUNGEN_ECHT, KEIN_RECHT } from "../../modules/v2/gedaechtnis/lesen/rechnungenEcht.js";
import { RechnungenEcht } from "../../modules/v2/ansicht/rechnungen/RechnungenEcht.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); });
const B1 = "b-0001", B2 = "b-0002", B3 = "b-0003";
const TABELLEN = {
  rechnungen: [
    { id: "r1", nummer: "RE-1001", betrag: 1000, storno: false },            // 2 Baustellen confirmées + 1 Vorschlag non confirmé
    { id: "r2", nummer: "RE-1002", betrag: 600, storno: true },              // stornée → avoir entier
    { id: "r3", nummer: "GS-1003", betrag: -200, storno: false },            // avoir manuel sans facture d'origine
  ],
  rechnung_zuordnungen: [
    { rechnung_id: "r1", baustelle_id: B1, betrag_anteil: 600, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r1", baustelle_id: B2, betrag_anteil: 400, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r1", baustelle_id: B3, betrag_anteil: 100, bestaetigt_am: null },
    { rechnung_id: "r2", baustelle_id: B1, betrag_anteil: 600, bestaetigt_am: "2026-12-11T09:00:00Z" },
    { rechnung_id: "r3", baustelle_id: B2, betrag_anteil: 200, bestaetigt_am: "2026-12-12T09:00:00Z" },
  ],
};
/** Le client de l'hôte, simulé : `daten[tabelle]` = lignes | "fehler" ; compte les appels. */
function client(daten) {
  const c = { aufrufe: [] };
  c.from = (t) => ({ select: async (sp) => { c.aufrufe.push(`${t}(${sp})`); const d = daten[t]; return d === "fehler" ? { data: null, error: { message: "nein" } } : { data: d ?? null, error: null }; } });
  return c;
}
const AN = { [V2_RECHNUNGEN_ECHT]: "an", [ECHT]: "an" };
async function szene(daten, { k = AN, profil = "chefin" } = {}) {
  alsProfil(profil); karte(k);
  const c = client(daten);
  const r = await rechnungenEchtLesen(c, { profil });
  const html = renderToStaticMarkup(h(RechnungenEcht, { r }));
  return { r, c, html, text: text(html) };
}
const MUSS = [/Rechnung RE-1001: berechnet 1\.000,00 € · Gutschrift 0,00 € · netto 1\.000,00 €/, /Rechnung RE-1002: berechnet 600,00 € · Gutschrift 600,00 € · netto 0,00 €/,
  /Baustelle b-0001 · Rechnung RE-1001: netto 600,00 €/, /Baustelle b-0002 · Rechnung RE-1001: netto 400,00 €/, /Gutschrift GS-1003 ohne bekannte Rechnung: nicht verrechnet\./,
  /Zahlungen: nicht gelesen \(keine Zahlungstabelle\) · Erlös eingegangen: nicht gemessen/];
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);

describe("R25 · factures réelles (banc vert d'origine : src/modules/v2/messen/__tests__/nutzen-18-6.test.js)", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", async () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect((await szene(TABELLEN)).text.length).toBeGreaterThan(100);
  });
  it("ECHT : net après avoir, imputations CONFIRMÉES par Baustelle (le Vorschlag n'impute rien), avoir sans facture signalé, paiements « nicht gelesen »", async () => {
    const s = await szene(TABELLEN);
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.text).not.toMatch(/b-0003/);
    expect(s.text).not.toMatch(/Erlös eingegangen: \d/);
    expect(kopieMarken(s.html)).toEqual([]);
    expect(s.c.aufrufe).toEqual(["rechnungen(id,nummer,betrag,storno)", "rechnung_zuordnungen(rechnung_id,baustelle_id,betrag_anteil,bestaetigt_am)"]);
  });
  it("FEHLT : table vide (RLS) ou illisible → « Rechnungen: nicht gelesen », 0 [data-v2-kopie], aucun montant", async () => {
    for (const d of [{ ...TABELLEN, rechnungen: [] }, { ...TABELLEN, rechnungen: "fehler" }, {}]) {
      const s = await szene(d);
      expect(s.text).toMatch(/Rechnungen: nicht gelesen/);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(s.text).not.toMatch(/€/);
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
    const z = await szene({ ...TABELLEN, rechnung_zuordnungen: "fehler" });   // factures lues, imputations non
    expect(z.text).toMatch(/rechnung_zuordnungen: nicht gelesen/);
    expect(z.text).not.toMatch(/Baustelle b-000/);
  });
  it("KOPIE forcée (echte_daten absente) → rien lu, rien rendu : le contrôle R25 est ROUGE", async () => {
    const s = await szene(TABELLEN, { k: { [V2_RECHNUNGEN_ECHT]: "an" } });
    expect(s.r).toEqual({ aus: true });
    expect(s.c.aufrufe).toEqual([]);
    expect(fehlt(s.text).length).toBe(MUSS.length);
  });
  it("AUS (clé absente, « aus », « AN ») → client jamais appelé, rien rendu ; aucun fichier de l'app n'importe le lecteur ni l'écran", async () => {
    for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [V2_RECHNUNGEN_ECHT]: "aus" }, { [ECHT]: "an", [V2_RECHNUNGEN_ECHT]: "AN" }]) {
      const s = await szene(TABELLEN, { k });
      expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
    }
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", "rechnungenEcht|RechnungenEcht", "--", "src", ":!*__tests__*", ":!*lohn*"], { encoding: "utf8" }).trim().split("\n").sort();
    expect(importeure).toEqual(["src/modules/v2/ansicht/rechnungen/RechnungenEcht.jsx", "src/modules/v2/gedaechtnis/lesen/rechnungenEcht.js"]);
  });
  it("Mitarbeiter (et tout profil hors Geld) : rien lu, aucun montant, la phrase « Keine Berechtigung »", async () => {
    for (const profil of ["mitarbeiter", "einsatzleiter", "lohnbuchhaltung", ""]) {
      const s = await szene(TABELLEN, { profil });
      expect(s.c.aufrufe, profil).toEqual([]);
      expect(s.text, profil).not.toMatch(/€|RE-10|b-000/);
      expect(s.text, profil).toContain(KEIN_RECHT);
    }
  });
  it("graphe d'import du lecteur et de l'écran : aucun fichier de paie atteint (un fichier de paie n'est jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }   // jamais ouvert
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2];
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/gedaechtnis/lesen/rechnungenEcht.js"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/rechnungen/RechnungenEcht.jsx"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
  });
});
