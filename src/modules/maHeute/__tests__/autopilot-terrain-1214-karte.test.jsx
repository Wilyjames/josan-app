// AUTO-TERRAIN lot 2 (14.12.2026) — la carte « Mitarbeiter-App » (clés AUS : aucune lecture, rien ; AN : erledigt + wartet).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { terrainKarteSicht, terrainHeuteLesen, terrainSchalterBeschreibung } from "../autopilotTerrain.js";
import { AutopilotTerrainKarteAnsicht } from "../components/AutopilotTerrainKarte.jsx";

const JETZT = Date.parse("2026-12-14T10:00:00Z");

describe("terrainKarteSicht", () => {
  it("illisible : null, rien rendu", () => {
    expect(terrainKarteSicht(null)).toBeNull();
    expect(terrainKarteSicht({ heute_automatisch: 2 })).toBeNull();
    expect(renderToStaticMarkup(<AutopilotTerrainKarteAnsicht sicht={null} />)).toBe("");
  });
  it("clés AUS : aucune lecture au serveur", async () => {
    let gerufen = false;
    const client = { rpc: async () => { gerufen = true; return { data: { heute_automatisch: 1, wartet: [] }, error: null }; } };
    expect(await terrainHeuteLesen(client)).toBeNull();
    expect(gerufen).toBe(false);
  });
  it("AN : « Heute automatisch erledigt: n », l'Einspruch en Std., la raison", () => {
    const s = terrainKarteSicht({ heute_automatisch: 4, wartet: [{ id: 7, art: "anforderung_schliessen", grund: "Frist seit 7 Tagen vorbei",
      faellig_am: "2026-12-15T07:30:00Z" }] }, JETZT);
    expect(s.erledigt).toBe("Heute automatisch erledigt: 4");
    expect(s.wartet).toEqual([{ id: 7, titel: "Anforderung wird nicht mehr verfolgt", grund: "Frist seit 7 Tagen vorbei", frist: "Wird in 22 Std. automatisch ausgeführt" }]);
    const html = renderToStaticMarkup(<AutopilotTerrainKarteAnsicht sicht={s} onEinspruch={() => {}} />);
    expect(html).toContain("Heute automatisch erledigt: 4");
    expect(html).toContain("Nicht ausführen");
    const leer = renderToStaticMarkup(<AutopilotTerrainKarteAnsicht sicht={terrainKarteSicht({ heute_automatisch: 0, wartet: [] }, JETZT)} />);
    expect(leer).toContain("Nichts wartet auf dich.");
  });
  it("l'interrupteur GF n'est plus dans la carte (une seule page de réglage, celle d'AUTO)", () => {
    const s = terrainKarteSicht({ heute_automatisch: 0, wartet: [], meldung_gf: { an: true, darf: true, std: 2 } }, JETZT);
    expect(s.schalter).toBeUndefined();
    expect(renderToStaticMarkup(<AutopilotTerrainKarteAnsicht sicht={s} />)).not.toContain('role="switch"');
  });
  it("accroche Selbstständigkeit : autopilotTerrain/selbst.js inscrit terrain:eskalation_gf ; setzen refusé → { fehler }", async () => {
    const { selbstSchalterListe } = await import("../../zwillingRegler/selbst/selbst.js");
    await import("../autopilotTerrain/selbst.js");
    expect(selbstSchalterListe().filter((s) => s.id === "terrain:eskalation_gf").map((s) => [s.id, s.bereich, s.titel]))
      .toEqual([["terrain:eskalation_gf", "terrain", "Eskalation an die GF"]]);
    // la page d'AUTO la trouve par sa convention
    expect(Object.keys(import.meta.glob("../../*/autopilot*/selbst.js")).filter((k) => k.endsWith("autopilotTerrain/selbst.js"))).toHaveLength(1);
    const b = terrainSchalterBeschreibung({ lesen: async () => false, setzen: async () => { throw new Error("42501"); } });
    expect(await b.lesen()).toBe(false);
    expect(await b.setzen(true)).toEqual({ fehler: "Nur die Geschäftsführung kann das einstellen." });
    const ok = terrainSchalterBeschreibung({ lesen: async () => true, setzen: async () => true });
    expect(await ok.setzen(true)).toEqual({});
  });
  it("la maison : pas de <select>, pas d'input date/time, pas de px hors 1px, pas de #000", () => {
    const src = fs.readFileSync("src/modules/maHeute/components/AutopilotTerrainKarte.jsx", "utf8");
    expect(src).not.toMatch(/<select|type=["'](date|time)["']|#000\b/);
    expect(src.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
  });
});
