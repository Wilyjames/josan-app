// u-app3 · 019-F1b, part App.jsx : le renommage d'un Mitarbeiter (mitarbeiterUmbenennen, ≈ l.3050, appelé ≈ l.18535)
// faisait la cascade des semaines (updateWeek) et annonçait « Name geändert … » AVANT la réponse du serveur :
// 25 × « Keine Berechtigung … Einsatztabelle », et un faux succès quand le serveur refusait.
// Le banc joue la fonction telle qu'App.jsx la porte. Il exige la lib umbenennenAblauf (a/l-refus-4-1111) : les deux partent ensemble.
// Rouge sur la prod 1627764b56, vert sur a/u-app3-b-1111 + a/l-refus-4-1111.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as lib from "../../lib/bugs947/umbenennenServer.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const a = APP.indexOf("const mitarbeiterUmbenennen=");
const ende = APP.lastIndexOf("return p;};", APP.indexOf("const shared=", a));
const quelle = APP.slice(a, ende + "return p;};".length);

function spielen(serverAntwort) {
  const spur = [];
  const S = {
    umbenennenPlan: () => ({ nichts: false, geteilt: false, wochen: [{ tag: "09.11-15.11.26" }], zahlen: { plan: 1, antraege: 0, conf: 0, wa: 0, durchfuehrung: 0 } }),
    data: { stammdaten: { mitarbeiter: [] }, weeks: [] }, conf: {}, waState: {}, durchfuehrung: {}, antraege: [],
    updateWeek: () => spur.push("woche"), wocheUmbenennen: () => {}, setConf: () => {}, setWaState: () => {}, setDurchfuehrung: () => {},
    setDurchfuehrungState: () => {}, sSet: async () => {}, setAntraege: () => {},
    bestaetigungNamenRepository: { umhaengen: async () => {} }, zeitbefundNamenRepository: { umhaengen: async () => {} }, sonderfallNamenRepository: { umhaengen: async () => {} },
    umbenennenAmServer: async () => { spur.push("server"); if (serverAntwort instanceof Error) throw serverAntwort; return serverAntwort; },
    umbenennenAblauf: lib.umbenennenAblauf, frischLesen: { current: null },
    toast: (t, art) => spur.push(art === "err" ? "fehler" : "toast"), console: { ...console, warn: () => {} },
  };
  const f = new Function("S", `with(S){ ${quelle} return mitarbeiterUmbenennen; }`)(S);
  return { f, spur };
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("019-F1b · App.jsx : le renommage attend le serveur", () => {
  it("la fonction est trouvée et accepte un rappel de succès", () => {
    expect(a).toBeGreaterThan(0);
    expect(quelle).toMatch(/umbenennenAblauf\(/);
  });
  it("le serveur refuse : ni cascade des semaines, ni succès — l'erreur seule", async () => {
    const { f, spur } = spielen(new Error("Keine Berechtigung"));
    const erfolg = vi.fn();
    f("m1", "Alt Name", "Neu Name", { erfolg }); await ruhe(); await ruhe();
    expect(spur).toEqual(["server", "fehler"]);
    expect(erfolg).not.toHaveBeenCalled();
  });
  it("le serveur accepte : pas de cascade client, un succès", async () => {
    const { f, spur } = spielen({ zahlen: {} });
    const erfolg = vi.fn();
    f("m1", "Alt Name", "Neu Name", { erfolg }); await ruhe(); await ruhe();
    expect(spur).toEqual(["server"]);
    expect(erfolg).toHaveBeenCalledTimes(1);
  });
  it("pas de serveur (null) : la cascade des semaines, puis le succès", async () => {
    const { f, spur } = spielen(null);
    const erfolg = vi.fn();
    f("m1", "Alt Name", "Neu Name", { erfolg }); await ruhe(); await ruhe();
    expect(spur).toEqual(["server", "woche"]);
    expect(erfolg).toHaveBeenCalledTimes(1);
  });
});
