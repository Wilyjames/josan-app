// ============================================================
//  A44 · 19.12.2026 (scan 403 du compte 2) — le « Rückgängig » d'un Stopp (zwilling_selbststaendigkeit_zuruecknehmen,
//  migration 20261218580000, chemin de fix:selbst_rueckgaengig_1218) refuse comme _setzen pour tout compte hors
//  Geschäftsführung. Côté client, la même garde que _setzen : pas de bouton sans le droit lu (darf), aucun appel sans lui,
//  un refus dit en allemand (jamais un code). ① la règle pure ; ② l'écran sans le droit ; ③ la source ; ④ le serveur
//  (monde PGlite, droits de production) refuse bien hors Geschäftsführung. Données inventées ; aucune paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { SelbstFaelle } from "../SelbstFaelle.jsx";
import { RUECK_NUR_GF, rueckFehlerText } from "../faelle.js";
import { INZWISCHEN_GEAENDERT } from "../../../../../lib/zweiTabs1218/schalter.js";
import { serverBauen } from "../../../../../__tests__/zwei-tabs-c1/_zwei-tabs.js";

const SEITE = (darf) => ({ global: 3, darf, bereiche: [{ bereich: "planung", stufe: 3, wirksam: 3 }, { bereich: "kommunikation", stufe: 2, wirksam: 2 }] });
const FAELLE = { tage: 1, von: "2026-12-18", bis: "2026-12-18", bereiche: { planung: { losgeschickt: 2, versuche: 3, beantwortet: 1, geschlossen: null } } };
const porten = (darf) => ({ lesen: () => SEITE(darf), setzen: () => ({ vorher: 3, version: 5 }), zuruecknehmen: () => ({ fehler: true, code: "42501" }), faelle: () => FAELLE });
afterEach(() => schalterLeserSetzen(null));

describe("① rueckFehlerText : le refus en allemand, jamais un code", () => {
  it("42501 → « Nur die Geschäftsführung kann einen Stopp zurücknehmen. »", () => {
    expect(RUECK_NUR_GF).toBe("Nur die Geschäftsführung kann einen Stopp zurücknehmen.");
    expect(rueckFehlerText({ fehler: true, code: "42501" }, INZWISCHEN_GEAENDERT)).toBe(RUECK_NUR_GF);
  });
  it("40001 → « Inzwischen geändert » ; autre / sans réponse → « Nicht gespeichert »", () => {
    expect(rueckFehlerText({ fehler: true, code: "40001" }, INZWISCHEN_GEAENDERT)).toBe(INZWISCHEN_GEAENDERT);
    for (const a of [{ fehler: true, code: "" }, { fehler: true, code: "PGRST202" }, null, undefined]) expect(rueckFehlerText(a, INZWISCHEN_GEAENDERT)).toBe("Nicht gespeichert — bitte erneut versuchen.");
  });
  it("aucun texte ne montre un code ni un nom de fonction", () => {
    for (const t of [RUECK_NUR_GF, rueckFehlerText({ code: "x" }, INZWISCHEN_GEAENDERT)]) expect(t).not.toMatch(/\d{3,}|zwilling_|rpc|42501|40001/i);
  });
});

describe("② l'écran sans le droit (darf = false) : ni Stopp, ni Rückgängig — la phrase de la Geschäftsführung", () => {
  for (const an of [false, true]) {
    it(`fix:selbst_rueckgaengig_1218 ${an ? "AN" : "AUS"}`, () => {
      schalterLeserSetzen(() => (an ? { "fix:selbst_rueckgaengig_1218": "an" } : {}));
      const html = r(h(SelbstFaelle, { porten: porten(false) }));
      expect(html).not.toContain('data-geste="v2-stopp"');
      expect(html).not.toContain('data-geste="v2s-rueckgaengig"');
      const nurLesen = r(h(SelbstFaelle, { porten: porten(true), nurLesen: true }));
      expect(nurLesen).not.toContain('data-geste="v2s-rueckgaengig"');
    });
  }
});

describe("③ la source : même garde que _setzen, aucun appel sans le droit", () => {
  const src = fs.readFileSync("src/modules/v2/ansicht/selbst/SelbstFaelle.jsx", "utf8");
  it("zuruecknehmen vérifie m.darf AVANT P.zuruecknehmen, et dit le refus par rueckFehlerText", () => {
    const i = src.indexOf("const zuruecknehmen = async (r) => {");
    const garde = src.indexOf("if (!m.darf) { setMeldung({ fehler: true, text: RUECK_NUR_GF }); return; }", i);
    const appel = src.indexOf("await P.zuruecknehmen(", i);
    expect(i).toBeGreaterThan(0); expect(garde).toBeGreaterThan(i); expect(appel).toBeGreaterThan(garde);
    expect(src).toContain("text: rueckFehlerText(a, INZWISCHEN_GEAENDERT)");
  });
  it("le bouton « Rückgängig » n'est montré qu'avec le droit lu", () => {
    expect(src).toContain('{meldung.rueck && m.darf ? <button type="button" className="v2e-knopf" data-klein="" data-geste="v2s-rueckgaengig"');
  });
});

describe("④ le serveur (PGlite, toutes les migrations) : zuruecknehmen refuse hors Geschäftsführung, comme _setzen", () => {
  let S;
  beforeAll(async () => { S = await serverBauen(); await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" }); }, 600_000);
  afterAll(async () => { if (S) await S.db.close(); });
  it("Geschäftsführung : le Stopp puis son retour passent", async () => {
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "planung", p_grund: null });
    expect(st && st.__fehler).toBeUndefined();
    const v = st.version;
    const z = await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: 3, p_domaene: "planung", p_version_erwartet: v });
    expect(z && z.__fehler).toBeUndefined();
  }, 120_000);
  it("hors Geschäftsführung (Disposition, Teamleitung, MA) : 42501, comme _setzen", async () => {
    for (const wer of ["einsatzleiter", "teamleiter", "ma"]) {
      expect(await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "planung", p_grund: null }, wer)).toEqual({ __fehler: "42501" });
      expect(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: 3, p_domaene: "planung", p_version_erwartet: 1 }, wer)).toEqual({ __fehler: "42501" });
    }
  }, 120_000);
});
