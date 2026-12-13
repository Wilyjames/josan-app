// ============================================================
//  Q10 (13.12.2026) — l'Übungswelt du tutoriel raccordée au simulateur commun (clé zwilling:leitstand_voll_1213).
//   ① AUS (clé absente ou éteinte, ou hors du tutoriel) : uebungsPorten rend P lui-même, simModus rend null, le résultat
//      du simulateur est celui d'hier (pas de champ « modus » ni « annehmbar »)
//   ② AN dans l'Übungswelt : modus « training » = Übung ; un scénario s'enregistre comme Übung ; rien n'est annehmbar
//      (Übernehmen, Frist, Soll, Autonomie refusés sans appel au serveur) ; la lecture ne donne aucun droit de régler
//   ③ témoins : les deux portes réelles (ReglerPanel, assistant) passent par uebungsPorten
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const LS = "zwilling:leitstand_voll_1213";
const AUFTRAG = JSON.stringify({ profil: "chefin", kapitel: "gf-stand-des-hauses", von: "echt" });
const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i < 2 ? "06:00-14:00" : "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();

async function lade(karte, tutorial) {
  vi.resetModules();
  const ss = new Map(tutorial ? [["josan_tutorial", AUFTRAG]] : []);
  vi.stubGlobal("window", { sessionStorage: { getItem: (k) => (ss.has(k) ? ss.get(k) : null), setItem: (k, v) => ss.set(k, String(v)), removeItem: (k) => ss.delete(k) } });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return {
    U: await import("../uebung.js"),
    Sim: await import("../simulator.js"),
    St: await import("../../etape7/stand.js"),
  };
}
function aufnahme() {
  const rufe = [];
  const rpc = async (name, args) => { rufe.push(name); if (name === "zwilling_regler_lesen") return { darf_regeln: true, szenarien: [] }; if (name === "zwilling_autonomie_lesen") return { darf_autonomie: true, zeilen: [] }; return { id: "sz-1", ok: true, args }; };
  return { rufe, rpc };
}
vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("① AUS : l'app d'hier", () => {
  for (const [name, karte, tut] of [["clé absente, tutoriel", {}, true], ["clé éteinte, tutoriel", { [LS]: "aus" }, true], ["clé allumée, hors tutoriel", { [LS]: "an" }, false]]) {
    it(name, async () => {
      const { U, Sim, St } = await lade(karte, tut);
      const P = St.reglerPorten(aufnahme().rpc);
      expect(U.uebungsPorten(P)).toBe(P);
      expect(U.uebungswelt()).toBe(false);
      expect(U.simModus()).toBe(null);
      const r = Sim.simulieren("plan_baustelle", { baustelle: "Baustelle A" }, { week: WOCHE });
      expect(r).not.toHaveProperty("modus");
      expect(r).not.toHaveProperty("annehmbar");
      expect(Sim.vorschauZeilen("frist", { modelle: [] })).toEqual({ art: "frist", zeilen: [], betroffen: [] });
    });
  }
});

describe("② AN dans l'Übungswelt : Übung, jamais annehmbar", () => {
  it("le simulateur commun rend une Übung (mêmes lignes, modus training, annehmbar false)", async () => {
    const { U, Sim } = await lade({ [LS]: "an" }, true);
    expect(U.uebungswelt()).toBe(true);
    expect(U.simModus()).toBe("training");
    const heute = Sim.simulieren("plan_baustelle", { baustelle: "Baustelle A" }, { week: WOCHE });
    const uebung = Sim.simulieren("plan_baustelle", { baustelle: "Baustelle A" }, { week: WOCHE, modus: U.simModus() });
    expect(uebung.modus).toBe("training");
    expect(uebung.annehmbar).toBe(false);
    expect(uebung.zeilen).toEqual(heute.zeilen);
    expect(Sim.vorschauZeilen("frist", { modelle: [] }, U.simModus())).toMatchObject({ modus: "training", annehmbar: false });
  });
  it("enregistrer = Übung ; Übernehmen, Frist, Soll, Autonomie refusés sans appel au serveur ; lecture sans droit", async () => {
    const { U, St } = await lade({ [LS]: "an" }, true);
    const { rufe, rpc } = aufnahme();
    const P = U.uebungsPorten(St.reglerPorten(rpc));
    expect(P.uebung).toBe(true);
    const s = await P.speichern({ titel: "Übung", art: "vertretung", modus: "entwurf", eingaben: {} });
    expect(s.args.p_modus).toBe("training");
    for (const r of [await P.annehmen("sz-1"), await P.fristSetzen({ art: "a", element: "e", wert: 1 }), await P.sollSetzen({ objektiv: "o", wert: 1 }), await P.autonomieSetzen({ id: "x", stufe: 3 })]) {
      expect(r).toEqual({ fehler: true, code: "0A000" });
      expect(St.refusText(r)).toMatch(/Übung ändert nichts/);
    }
    expect(rufe.filter((n) => /annehmen|setzen/.test(n))).toEqual([]);
    expect((await P.lesen()).darf_regeln).toBe(false);
    expect((await P.autonomieLesen()).darf_autonomie).toBe(false);
  });
});

describe("③ témoins : les portes réelles passent par l'Übungswelt", () => {
  it("ReglerPanel et l'assistant enveloppent reglerPorten", () => {
    const seite = readFileSync("src/modules/zwillingRegler/etape7/ReglerSeite.jsx", "utf8");
    expect(seite).toContain("uebungsPorten(porten || reglerPorten())");
    const tueren = readFileSync("src/modules/assistent/vollHandelnTueren.js", "utf8");
    expect(tueren).toContain("uebungsPorten(reglerPorten(rpc || undefined))");
    for (const f of ["src/modules/zwillingRegler/leitstand/ReglerVoll.jsx", "src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx"])
      expect(readFileSync(f, "utf8")).toMatch(/modus: m \} : \{ week: naechste \}/);
  });
});
