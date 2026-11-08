// 29.10.2026 · K4-EGRESS-KARTE (EGRESS-Bericht #43 6498369792, 4b) — une écriture
// de `state:fuelreq` (et des clés qui ne changent pas le catalogue) ne relit
// plus `state:dokumente` : la carte ne vise plus ["dokumente"] pour elles.
import { describe, it, expect } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { invalidierungFuer } from "../../lib/echtzeitAbgleich.js";
import { ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX } from "../../lib/echtzeitKarte.js";

const FREMD = ["state:fuelreq", "state:tankbelegzuordnung", "state:zeitbefunde", "state:ist",
  "state:anwesen", "state:durchfuehrung", "state:akten", "state:nichtkonformitaeten", "file:abc123"];

describe("Echtzeit-Karte: fremde Schlüssel lesen state:dokumente nicht neu", () => {
  it("die Karte zielt für keinen fremden Schlüssel auf [\"dokumente\"]", () => {
    for (const k of FREMD.filter((x) => !x.startsWith("file:"))) {
      expect(ECHTZEIT_KARTE[k] || [], k).not.toContainEqual(["dokumente"]);
    }
    expect(ECHTZEIT_KARTE_PRAEFIX["file:"] || []).not.toContainEqual(["dokumente"]);
    expect(ECHTZEIT_KARTE["state:dokumente"]).toContainEqual(["dokumente"]);
  });

  it("state:fuelreq geändert → keine Lesung von state:dokumente; state:dokumente geändert → eine", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
    const gelesen = [];
    const dok = new QueryObserver(qc, { queryKey: ["dokumente"], queryFn: async () => { gelesen.push("state:dokumente"); return []; } });
    const kopf = new QueryObserver(qc, { queryKey: ["dokumente", "koepfe"], queryFn: async () => { gelesen.push("state:dokumente"); return []; } });
    const aus = [dok.subscribe(() => {}), kopf.subscribe(() => {})];
    await new Promise((r) => setTimeout(r, 0));
    const start = gelesen.length;
    const relesen = async (keys) => {
      const { queryKeys } = invalidierungFuer({ keys });
      for (const queryKey of queryKeys) await qc.invalidateQueries({ queryKey });
    };
    for (const k of FREMD) await relesen([k]);
    expect(gelesen.length - start).toBe(0);
    await relesen(["state:dokumente"]);
    expect(gelesen.length - start).toBeGreaterThan(0);
    aus.forEach((f) => f());
  });
});
