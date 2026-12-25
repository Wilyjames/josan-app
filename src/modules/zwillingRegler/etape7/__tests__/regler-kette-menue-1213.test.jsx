// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — les manques comblés (rendu serveur, données INVENTÉES).
//   ① le Regler montre les objectifs de la chaîne de l'heure (étape 3) en plus de « Schritte fristgerecht » ;
//      clé de l'étape 3 éteinte : rien de neuf (le Regler d'hier)
//   ② l'Ist est mesuré (jamais saisi), le maillon non mesuré le dit, le Soll dit son origine ; le geste passe par la
//      porte de l'étape 3 (zwilling_soll_setzen) — jamais par un nom de l'étape 7
//   ③ l'entrée de menu « Regler » : Geschäftsführung et Administrator seulement, clé AUS → le même menu
//   ④ la page du menu : clé AUS → rien ; AN → le Regler posé dans la vue (pas de voile)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const REGLER = "zwilling:regler_1213";
const KETTE = "zwilling:stundenkette_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i === 0 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();
const DATEN = (darf) => ({ weeks: [WOCHE], lnState: {}, soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt" }], darf_regeln: darf }, stand: JETZT });
const LESEN = { ziele: [{ modell: "m1", name: "Ablauf Eins", ist: { anzahl: 20, spaet: 2, quote: 90 }, soll: null }], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true };

describe("① ② les objectifs de la chaîne dans le Regler", () => {
  it("clé de l'étape 3 AUS : l'onglet Ziele d'hier (aucune chaîne)", async () => {
    await lade({ [REGLER]: "an" });
    const { ReglerPanel } = await import("../ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, start: LESEN, kette: { lesen: async () => DATEN(true), heute: "2026-12-10" } }));
    expect(html).toContain('data-ziel="m1"');
    expect(html).not.toContain("zwilling.regler.kette");
  });
  it("AN : les six objectifs 2–7, Ist mesuré, « nicht gemessen », Soll avec origine ; aucun <select> ni date", async () => {
    await lade({ [REGLER]: "an", [KETTE]: "an" });
    const { KettenZieleAnsicht, kettenZieleRechnen } = await import("../KettenZiele.jsx");
    const html = r(h(KettenZieleAnsicht, { daten: DATEN(true), heute: "2026-12-10", jetzt: new Date(JETZT) }));
    expect(html.match(/data-kettenziel="/g)).toHaveLength(6);
    expect(html).toContain("nicht gemessen");
    expect(html).toContain("Soll 90 %");
    expect(html).toContain("(abgeleitet)");
    expect(html).not.toMatch(/<select|type="date"/);
    const x = kettenZieleRechnen(DATEN(true), "2026-12-10");
    expect(x.basis).toBeGreaterThan(0);
    for (const z of x.ziele) if (!z.gemessen) expect(z.ist).toBeNull();
    expect(x.ziele.find((z) => z.nr === 5).soll.quelle).toBe("leitung");
    expect(x.ziele.find((z) => z.nr === 3).soll.quelle).toBe("start");
    expect(kettenZieleRechnen({ weeks: null }, "2026-12-10")).toBeNull();
  });
  it("sans plan : « nicht gemessen », jamais un zéro", async () => {
    await lade({ [REGLER]: "an", [KETTE]: "an" });
    const { KettenZieleAnsicht } = await import("../KettenZiele.jsx");
    expect(r(h(KettenZieleAnsicht, { daten: { weeks: null, soll: null }, heute: "2026-12-10" }))).toContain("Nicht gemessen — der Wochenplan ist nicht geladen.");
  });
  it("le geste passe par la porte de l'étape 3, jamais un nom de l'étape 7", () => {
    const src = fs.readFileSync(path.join(__dirname, "../KettenZiele.jsx"), "utf8");
    expect(src).toContain('from "../stundenKetteLaden.js"');
    expect(src).not.toMatch(/zwilling_regler_soll/);
    const laden = fs.readFileSync(path.join(__dirname, "../../stundenKetteLaden.js"), "utf8");
    expect(laden).toContain('"zwilling_soll_setzen"');
  });
});

describe("③ l'entrée de menu « Regler »", () => {
  const BASIS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" };
  it("AUS : le même tableau ; AN : chefin et master seulement", async () => {
    await lade(BASIS);
    let S = await import("../../../tagesbericht/schalter.js");
    const m = ["lage"];
    expect(S.tagesberichtMenue(m, "chefin")).not.toContain(S.REGLER_ANSICHT);
    await lade({ ...BASIS, [REGLER]: "an" });
    S = await import("../../../tagesbericht/schalter.js");
    expect(S.tagesberichtMenue(["lage"], "chefin")).toContain("zwilling_regler");
    expect(S.tagesberichtMenue(["lage"], "master")).toContain("zwilling_regler");
    expect(S.tagesberichtMenue(["lage"], "lohn")).not.toContain("zwilling_regler");
    const nav = S.tagesberichtNav([["Start", [["lage", "Lage", null]]]], ["lage", "zwilling_regler"], null);
    expect(JSON.stringify(nav)).toContain('["zwilling_regler","Regler",null');
  });
});

describe("④ la page du menu", () => {
  it("AUS : rien ; AN : le Regler dans la vue, sans voile ni bouton Schließen", async () => {
    await lade({});
    let { ReglerAnsicht } = await import("../ReglerSeite.jsx");
    expect(r(h(ReglerAnsicht, { porten: {}, start: LESEN }))).toBe("");
    await lade({ [REGLER]: "an" });
    ({ ReglerAnsicht } = await import("../ReglerSeite.jsx"));
    expect(r(h(ReglerAnsicht, { porten: {}, start: LESEN }))).toMatch(/aria-selected="true" data-tab="einstellungen"/);   // REGLER-100 n° 4 (Chef, 25.12.2026) : la page ouvre sur « Einstellungen »
    const html = r(h(ReglerAnsicht, { porten: {}, start: LESEN, tabStart: "ziele" }));
    expect(html).toContain("data-seite");
    expect(html).not.toContain('aria-modal="true"');
    expect(html).not.toContain("regler-schliessen");
    expect(html).toContain('data-ziel="m1"');
  });
});
