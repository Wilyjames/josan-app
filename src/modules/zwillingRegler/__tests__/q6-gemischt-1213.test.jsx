// ============================================================
//  Z1 · Q6 ligne 148 (13.12.2026) — UN SCÉNARIO MÊLÉ SUR UNE SEULE COPIE (concept l.309).
//   ① AUS : « aus » ; le Vergleich ne propose pas « Gemischt ».
//   ② Plan : les pas se cumulent sur la même semaine copiée ; un pas seul = la sorte d'hier ; l'original ne bouge pas.
//   ③ Logement : le besoin d'Unterkunft est recalculé sur la semaine changée ; « Unterkunft fällt weg » ouvre un besoin.
//   ④ Trajets : les personnes qui font la route chaque jour, comptées sur la même copie.
//   ⑤ Fristen : la réponse du serveur (Einstellung) entre dans le même résultat ; un refus devient une remarque, pas un zéro.
//   ⑥ L'écran : « Gemischt » sous la clé, chaque manque dit en clair.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { simulierenGemischt, simulieren } from "../leitstand/simulator.js";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an" });
const AUS = () => _readFromFuerBank({});
afterEach(() => AUS());
const z = (r, k) => (r.zeilen.find((x) => x.key === k) || {});
const basis = () => { const w = welt(); return { w, ctx: { week: w.weeks[0], unterkuenfte: [], mitarbeiter: w.sd.mitarbeiter } }; };
const KETTE = ["glied:1", "glied:2", "glied:3", "schichten"];

describe("Q6 l.148 ① AUS", () => {
  it("« aus », et rien d'autre", () => {
    AUS();
    const { ctx } = basis();
    expect(simulierenGemischt([{ art: "plan_baustelle", baustelle: "Beispielhausen" }], ctx)).toEqual({ art: "gemischt", fehler: "aus", zeilen: [] });
  });
});

describe("Q6 l.148 ② le plan, cumulé sur une copie", () => {
  it("un seul pas = la sorte d'hier (mêmes lignes de la chaîne)", () => {
    AN();
    const { ctx } = basis();
    for (const s of [{ art: "plan_baustelle", baustelle: "Beispielhausen" }, { art: "ausfall_personal", funktion: "100 SI", anzahl: 1 }]) {
      const g = simulierenGemischt([s], ctx);
      const alt = simulieren(s.art, s, { week: ctx.week });
      for (const k of [...KETTE, "offen"]) expect([k, z(g, k).heute, z(g, k).simuliert]).toEqual([k, z(alt, k).heute, z(alt, k).simuliert]);
    }
  });
  it("deux chantiers qui tombent : les deux retirés de la MÊME semaine ; l'original intact", () => {
    AN();
    const { ctx } = basis();
    const avant = JSON.stringify(ctx.week);
    const g = simulierenGemischt([{ art: "plan_baustelle", baustelle: "Beispielhausen" }, { art: "plan_baustelle", baustelle: "Beispieldorf" }], ctx);
    expect([z(g, "schichten").heute, z(g, "schichten").simuliert]).toEqual([3, 0]);
    expect(g.betroffen).toEqual(["Beispieldorf", "Beispielhausen"]);
    expect(g.teile).toEqual(["plan_baustelle", "plan_baustelle"]);
    expect(JSON.stringify(ctx.week)).toBe(avant);
  });
  it("absence + chantier : la commande ne part qu'avec le chantier ; les cases sans personne comptées", () => {
    AN();
    const { ctx } = basis();
    const ausfall = { art: "ausfall_personal", funktion: "100 SI", anzahl: 1 }, bau = { art: "plan_baustelle", baustelle: "Beispielhausen" };
    const g = simulierenGemischt([ausfall, bau], ctx);
    const nurBau = simulieren("plan_baustelle", bau, { week: ctx.week });
    expect(z(g, "glied:1").simuliert).toBe(z(nurBau, "glied:1").simuliert);
    expect(z(g, "offen").simuliert).toBe(z(simulieren("ausfall_personal", ausfall, { week: ctx.week }), "offen").simuliert);
  });
  it("sans plan : refusé avec sa raison", () => {
    AN();
    expect(simulierenGemischt([{ art: "plan_baustelle", baustelle: "x" }], {}).fehler).toBe("plan_fehlt");
  });
});

describe("Q6 l.148 ③ ④ logement et trajets sur la même copie", () => {
  it("le chantier qui tombe emporte ses nuits ; sans source, la ligne manque et le dit", () => {
    AN();
    const { ctx } = basis();
    const g = simulierenGemischt([{ art: "plan_baustelle", baustelle: "Beispielhausen" }], ctx);
    expect(z(g, "uk:naechte").heute).toBeGreaterThan(z(g, "uk:naechte").simuliert);
    expect(g.fehlt).toEqual([]);
    const ohne = simulierenGemischt([{ art: "plan_baustelle", baustelle: "Beispielhausen" }], { week: ctx.week });
    expect(ohne.fehlt).toEqual(["unterkunft"]);
    expect(ohne.zeilen.some((x) => x.key.startsWith("uk:") || x.key.startsWith("fahrt:"))).toBe(false);
  });
  it("une Unterkunft qui tombe : la personne logée redevient sans logement", () => {
    AN();
    const { w, ctx } = basis();
    const ma = w.sd.mitarbeiter.find((m) => m.id === "ma-frieda");
    const haus = { id: "uk-1", name: "Haus 1", baustelle: "Beispielhausen", belegungen: [{ maId: ma.id, name: ma.name, von: "2026-10-01", bis: "2026-10-31" }] };
    const c = { ...ctx, unterkuenfte: [haus] };
    const g = simulierenGemischt([{ art: "unterkunft_weg", unterkunft: "uk-1" }], c);
    expect(z(g, "uk:offen").simuliert).toBe(z(g, "uk:offen").heute + 1);
    const unbekannt = simulierenGemischt([{ art: "unterkunft_weg", unterkunft: "uk-x" }], c);
    expect(z(unbekannt, "uk:offen").simuliert).toBe(z(unbekannt, "uk:offen").heute);
    expect(typeof z(g, "fahrt:pendler").heute).toBe("number");
    expect(JSON.stringify(g.zeilen)).not.toContain(ma.name);   // aucun nom dans le résultat
  });
});

describe("Q6 l.148 ⑤ Fristen dans le même résultat", () => {
  it("plan + logement + Frist : un seul résultat ; un refus du serveur reste une remarque", () => {
    AN();
    const { ctx } = basis();
    const s = [{ art: "ausfall_personal", funktion: "100 SI", anzahl: 1 }, { art: "plan_baustelle", baustelle: "Beispielhausen" }, { art: "einstellung" }];
    const g = simulierenGemischt(s, { ...ctx, einstellung: { gemessen: true, heute: { quote: 50, spaet: 2 }, simuliert: { quote: 75, spaet: 1 } } });
    expect([z(g, "frist:rechtzeitig").heute, z(g, "frist:rechtzeitig").simuliert]).toEqual([50, 75]);
    expect(z(g, "schichten").simuliert).toBe(0);
    const r = simulierenGemischt(s, { ...ctx, einstellung: { gemessen: false, grund: "messung_aus" } });
    expect(r.fehlt).toEqual(["einstellung:messung_aus"]);
    expect(r.zeilen.some((x) => x.key.startsWith("frist:"))).toBe(false);
    const nurFrist = simulierenGemischt([{ art: "einstellung" }], { einstellung: { gemessen: true, heute: { quote: 1 }, simuliert: { quote: 2 } } });
    expect(nurFrist.zeilen.map((x) => x.key)).toEqual(["frist:rechtzeitig", "frist:spaet"]);
  });
  it("Übung : modus training, jamais annehmbar", () => {
    AN();
    const { ctx } = basis();
    const g = simulierenGemischt([{ art: "plan_baustelle", baustelle: "Beispielhausen" }], { ...ctx, modus: "training" });
    expect([g.modus, g.annehmbar]).toEqual(["training", false]);
  });
});

describe("Q6 l.148 ⑥ l'écran", () => {
  it("« Gemischt » sous la clé seulement ; chaque manque a sa phrase", async () => {
    const { default: V } = await import("../reglerPremium/VergleichPremium.jsx");
    AUS();
    expect(renderToStaticMarkup(h(V, { daten: { szenarien: [] }, P: { vorschau: async () => null }, lesen: async () => ({ weeks: [] }) }))).not.toContain("Gemischt");
    const v = readFileSync(new URL("../reglerPremium/VergleichPremium.jsx", import.meta.url), "utf8");
    expect(v).toContain('q6An() ? [...SIM_ARTEN_Q6.filter((a) => a.key === "einstellung"), GEMISCHT, EREIGNIS]');
    expect(v).toContain('f === "unterkunft" ? "Unterkünfte oder Personen nicht gelesen');
    expect(v).toMatch(/if \(!q6An\(\)\) return undefined;/);   // AUS : aucune lecture des Unterkünfte
  });
});
