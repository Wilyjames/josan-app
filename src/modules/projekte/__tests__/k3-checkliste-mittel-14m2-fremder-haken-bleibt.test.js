// 30.10.2026 · FEHLER 5 (Register docs/MONTAGE/FEHLER.md), Befund K4-PRÜFER-CM
// (#43 6528369886) zu 14-M2 : `punktGeprueft` ersetzte den ganzen Cache
// `["akten","raw"]` durch den Stand, der VOR dem awaited `logEreignis`
// gespeichert wurde. Ein fremder Haken (anderes Gerät), dessen Echo in diesem
// Fenster `["akten"]` neu lesen lässt, verschwand so vom Schirm — und aus dem
// PDF (AkteAnsicht druckt die Checkliste aus diesem Cache).
// Sonde S1 : die Echo-Lesung ist fertig, bevor der Cache gesetzt wird.
// Sonde S2 : die Echo-Lesung läuft noch, wenn der Cache gesetzt wird.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// `logEreignis` wird gesteuert : der Test entscheidet, wann es zurückkehrt.
const steuer = vi.hoisted(() => ({ warte: null }));
vi.mock("../../../lib/verlauf.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, logEreignis: async () => { if (steuer.warte) await steuer.warte(); } };
});

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { AKTEN_KEY } = await import("../../../lib/akte.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { queryClient } = await import("../../../data/queryClient.js");
const { aktenRepository } = await import("../repository.js");

const NR = "AKTE-2026-0099";
const DROIT = { drole: "projektmanager" };
let abos = [];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Das andere Gerät hakt A.2.2 ab : es schreibt in den Speicher (nach unserem Haken). */
async function fremderHaken() {
  const reg = await sGet(AKTEN_KEY, null);
  const eintraege = reg.eintraege.map((e) => (e.nummer === NR
    ? { ...e, pruefungen: { ...(e.pruefungen || {}), "A.2.2": { geprueft: true, geprueftVon: "Anderes Gerät", geprueftAm: "2026-10-30T17:00:00.000Z", rolle: null } } }
    : e));
  await sSet(AKTEN_KEY, { eintraege });
}
const haken = () => {
  const reg = queryClient.getQueryData(["akten", "raw"]);
  const e = reg && reg.eintraege.find((x) => x.nummer === NR);
  return Object.keys((e && e.pruefungen) || {}).filter((k) => e.pruefungen[k].geprueft).sort();
};

beforeEach(async () => {
  for (const a of abos) a();
  abos = [];
  queryClient.clear();
  steuer.warte = null;
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Nom Prénom", rolle: "Bauleiter", drole: "projektmanager" });
  await sSet(AKTEN_KEY, { eintraege: [{ nummer: NR, schluessel: ["a:a-4103"], baustelle: "Muster Süd" }] });
});

describe("FEHLER 5 · 14-M2 · ein fremder Haken bleibt im Cache (K4-PRÜFER-CM)", () => {
  it("S1 · die Echo-Lesung des anderen Geräts ist fertig, bevor der Cache gesetzt wird", async () => {
    const raw = new QueryObserver(queryClient, { queryKey: ["akten", "raw"], queryFn: () => sGet(AKTEN_KEY, null) });
    abos = [raw.subscribe(() => {})];
    await pause(20);
    steuer.warte = async () => {
      await fremderHaken();
      await queryClient.invalidateQueries({ queryKey: ["akten"] });   // das Echo liest neu, bis zum Ende
    };
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await pause(40);
    expect(haken()).toEqual(["A.2.1", "A.2.2"]);
    expect(queryClient.getQueryData(["akten", "raw"])).toEqual(await sGet(AKTEN_KEY, null));
  });

  it("S2 · die Echo-Lesung läuft noch, wenn der Cache gesetzt wird — sie wird nicht verworfen", async () => {
    const raw = new QueryObserver(queryClient, { queryKey: ["akten", "raw"], queryFn: async () => {
      const d = await sGet(AKTEN_KEY, null); await pause(40); return d; } });
    abos = [raw.subscribe(() => {})];
    await pause(60);
    steuer.warte = async () => {
      await fremderHaken();
      queryClient.invalidateQueries({ queryKey: ["akten"] });   // das Echo liest neu, ist aber noch unterwegs
      await pause(5);
    };
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await pause(150);
    expect(queryClient.getQueryState(["akten", "raw"]).status).toBe("success");
    expect(haken()).toEqual(["A.2.1", "A.2.2"]);
    expect(queryClient.getQueryData(["akten", "raw"])).toEqual(await sGet(AKTEN_KEY, null));
  });
});
