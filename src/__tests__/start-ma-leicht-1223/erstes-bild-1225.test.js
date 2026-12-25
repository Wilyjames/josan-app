// MA-TELEFON · 25.12.2026 — perf:ma_erstes_bild_1225 : l'écran du Mitarbeiter d'abord, le reste après. AUS : comme hier.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { renderToString } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import NachErstemBild, { _erstesBildZuruecksetzen } from "../../lib/nachErstemBild1225.jsx";
import { ERSTES_BILD_SCHALTER } from "../../lib/erstesBildSchalter1225.js";

const q = vi.hoisted(() => ({ wert: {}, gezaehlt: 0 }));
vi.mock("@tanstack/react-query", async (echt) => ({ ...(await echt()), useQuery: () => q.wert }));
vi.mock("../../modules/ln/logic.js", async (echt) => ({ ...(await echt()), lnOffenFuerMa: () => { q.gezaehlt++; return ["x"]; } }));
const { useMaLnOffen } = await import("../../modules/ln/hooks.js");

const an = (v) => schalterLeserSetzen(() => (v ? { [ERSTES_BILD_SCHALTER]: "an" } : {})), lies = (p) => fs.readFileSync(path.resolve(p), "utf8");
beforeEach(() => { _erstesBildZuruecksetzen(); q.gezaehlt = 0; });
afterEach(() => { schalterLeserSetzen(null); });

describe("la bande du bas", () => {
  const male = () => renderToString(React.createElement(NachErstemBild, null, () => "BAND"));
  it("AUS : tout de suite, comme hier ; AN : pas dans la première image", () => { an(false); expect(male()).toBe("BAND"); an(true); expect(male()).toBe(""); });
  it("l'app du Mitarbeiter l'enveloppe", () => { expect(lies("src/legacy/App.jsx")).toContain("<NachErstemBild>{()=>maBand(true)}</NachErstemBild>"); });
});

describe("les Leistungsnachweise à remettre", () => {
  const zaehle = (wert) => { q.wert = wert; let aus; const C = () => { aus = useMaLnOffen({ data: { weeks: [] }, name: "Enno Sandmark" }); return null; }; renderToString(React.createElement(C)); return aus; };
  it("AN : rien avant la réponse, le compte après ; sans réseau (lecture en pause) ou après une panne : comme hier", () => {
    an(true); expect(zaehle({ fetchStatus: "fetching" })).toBeNull(); expect(q.gezaehlt).toBe(0);
    expect(zaehle({ data: {}, fetchStatus: "idle" })).toEqual(["x"]); expect(zaehle({ data: {}, fetchStatus: "fetching" })).toEqual(["x"]);
    expect(zaehle({ fetchStatus: "paused" })).toEqual(["x"]); expect(zaehle({ fetchStatus: "idle", error: new Error("weg") })).toEqual(["x"]);
  });
  it("AUS : comme hier", () => { an(false); expect(zaehle({ fetchStatus: "fetching" })).toEqual(["x"]); });
});
