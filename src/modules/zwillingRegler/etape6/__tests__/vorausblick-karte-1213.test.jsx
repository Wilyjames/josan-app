// Z1 · étape 6 — la carte « Vorausblick » (clé zwilling:ablauf_kontrolle_1213). Données INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const CLE = "zwilling:ablauf_kontrolle_1213";
async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return (await import("../components/Vorausblick.jsx"));
}
afterEach(() => vi.resetModules());

const START = {
  abdeckung: { stand: "teilweise", fehlend: ["verf"], wochen: [
    { kw: 51, isoJahr: 2026, bedarf: 12, kapazitaet: 9, defizit: 3, funktionen: [{ funktion: "SAKRA", defizit: 2 }, { funktion: "Sipo", defizit: 1 }], ton: "gefahr" },
    { kw: 52, isoJahr: 2026, bedarf: 8, kapazitaet: 8, defizit: 0, funktionen: [], ton: "ok" }] },
  ablauf: { stand: "gemessen", schichten: 3, treffer: [{ id: "d1", stueck: "G1 (erfunden)", gueltigBis: "2026-12-20", schichten: 3, ersteTag: "2026-12-21", funktionen: [] }] },
};

describe("Vorausblick", () => {
  it("clé éteinte : rien, même avec des sources", async () => {
    const { default: V } = await lade({});
    expect(r(h(V, { quellen: () => ({}), start: START }))).toBe("");
  });
  it("clé allumée sans sources de l'hôte : rien", async () => {
    const { default: V } = await lade({ [CLE]: "an" });
    expect(r(h(V, {}))).toBe("");
  });
  it("clé allumée : KW en déficit, source manquante nommée, nachweis avant Einsatz ; aucun <select>", async () => {
    const { default: V } = await lade({ [CLE]: "an" });
    const html = r(h(V, { start: START }));
    expect(html).toContain("Vorausblick");
    expect(html).toMatch(/KW(<!-- -->)? (<!-- -->)?51/);
    expect(html).toContain("−3");
    expect(html).toContain("Verfügbarkeit");
    expect(html).toContain("G1 (erfunden)");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(html).not.toContain("Alle Wochen sind gedeckt.");
  });
  it("le calcul : sources absentes → « nicht gemessen », jamais zéro", async () => {
    const { vorausblickRechnen } = await lade({ [CLE]: "an" });
    const { bedarfsprognose } = await import("../../../../lib/bedarfsprognose.js");
    const { ablaufVorschau } = await import("../../../../lib/vorschauAblauf.js");
    const x = vorausblickRechnen({}, { prognose: bedarfsprognose, vorschau: ablaufVorschau, jetzt: new Date("2026-12-13T08:00:00Z") });
    expect(x.abdeckung.stand).toBe("nicht_gemessen");
    expect(x.ablauf.stand).toBe("nicht_gemessen");
    const kaputt = vorausblickRechnen({}, { prognose: () => { throw new Error("x"); }, vorschau: () => { throw new Error("x"); } });
    expect(kaputt.abdeckung.stand).toBe("nicht_gemessen");
  });
  it("App.jsx : une prop, seulement clé allumée, avec les sources que Dispo a déjà", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).toContain('vorausblick={zwillingVorausblickAn()?()=>({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwAssistent}):null}/>');
    expect(app).toContain('import { kontrolleAn as zwillingVorausblickAn } from "../modules/zwillingRegler/etape6/kontrolle.js";');
  });
});
