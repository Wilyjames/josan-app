// 30.10.2026 · Audit Bereich 14, Befund 14-M2 (Teil ohne Inhaber-Entscheid) :
// « Ein OK-Kästchen schreibt den ganzen Akten-Speicher » — und invalidiert
// danach `["akten"]`, was ZWEI weitere volle Lesungen auslöst (`["akten","raw"]`
// = state:akten, `["akten","zaehler"]` = state:dokumentationen).
// Gemessen wird hier nur die Lesung NACH dem Haken. Das volle Schreiben bleibt
// (Schlüssel je Akte = E13, Entscheid des Inhabers).
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { AKTEN_KEY } = await import("../../../lib/akte.js");
const { DOKUMENTATIONEN_KEY } = await import("../../dokumentation/archiv.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { queryClient } = await import("../../../data/queryClient.js");
const { aktenRepository } = await import("../repository.js");

const NR = "AKTE-2026-0099";
const DROIT = { drole: "projektmanager" };
let lesungen;
let abos = [];

/** Die zwei Abfragen, wie AkteAnsicht/PhaseCSchirme sie halten — aktiv beobachtet. */
function schirmOeffnen() {
  const raw = new QueryObserver(queryClient, { queryKey: ["akten", "raw"], queryFn: () => { lesungen.raw++; return sGet(AKTEN_KEY, null); } });
  const zaehler = new QueryObserver(queryClient, { queryKey: ["akten", "zaehler"], queryFn: () => { lesungen.zaehler++; return sGet(DOKUMENTATIONEN_KEY, null); } });
  abos = [raw.subscribe(() => {}), zaehler.subscribe(() => {})];
}
const ruhig = () => new Promise((r) => setTimeout(r, 30));

beforeEach(async () => {
  for (const a of abos) a();
  abos = [];
  queryClient.clear();
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Nom Prénom", rolle: "Bauleiter", drole: "projektmanager" });
  await sSet(AKTEN_KEY, { eintraege: [{ nummer: NR, schluessel: ["a:a-4103"], baustelle: "Muster Süd" }] });
  lesungen = { raw: 0, zaehler: 0 };
  schirmOeffnen();
  await ruhig();
  lesungen = { raw: 0, zaehler: 0 };   // die erste Lesung beim Öffnen zählt nicht
});

describe("14-M2 · ein Haken liest den Akten-Speicher nicht noch zweimal ganz", () => {
  it("nach dem Haken: KEINE volle Lesung von state:akten und state:dokumentationen", async () => {
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await ruhig();
    expect(lesungen, "volle Lesungen je Haken").toEqual({ raw: 0, zaehler: 0 });
  });

  it("und der Schirm sieht den Haken trotzdem sofort — aus dem Cache, gleich dem Gespeicherten", async () => {
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await ruhig();
    const cache = queryClient.getQueryData(["akten", "raw"]);
    const p = cache.eintraege.find((e) => e.nummer === NR).pruefungen["A.2.1"];
    expect(p.geprueft).toBe(true);
    expect(cache).toEqual(await sGet(AKTEN_KEY, null));
  });

  it("die Rücknahme ebenso, und ein Haken ohne Änderung (idempotent) rührt den Cache nicht an", async () => {
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    const vorher = queryClient.getQueryData(["akten", "raw"]);
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    expect(queryClient.getQueryData(["akten", "raw"])).toBe(vorher);
    await aktenRepository.punktGeprueft(NR, "A.2.1", false, DROIT);
    await ruhig();
    const p = queryClient.getQueryData(["akten", "raw"]).eintraege.find((e) => e.nummer === NR).pruefungen["A.2.1"];
    expect(p.geprueft).toBe(false);
    expect(lesungen).toEqual({ raw: 0, zaehler: 0 });
  });

  it("eine Lesung, die VOR dem Haken lief, überschreibt den Haken nicht mit dem alten Stand (K3-PRÜFER-H)", async () => {
    for (const a of abos) a();
    // Eine langsame Lesung : sie liest JETZT (ohne Haken) und antwortet erst nach dem Schreiben.
    const langsam = new QueryObserver(queryClient, { queryKey: ["akten", "raw"], queryFn: async () => {
      const alt = await sGet(AKTEN_KEY, null); await new Promise((r) => setTimeout(r, 60)); return alt; } });
    abos = [langsam.subscribe(() => {})];
    const lauf = langsam.refetch();
    await new Promise((r) => setTimeout(r, 5));
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await lauf.catch(() => {});
    await new Promise((r) => setTimeout(r, 80));
    const p = (queryClient.getQueryData(["akten", "raw"]).eintraege.find((e) => e.nummer === NR).pruefungen || {})["A.2.1"];
    expect(p && p.geprueft, "der Haken bleibt im Cache").toBe(true);
  });

  it("ein Haken WÄHREND der Erstlesung: die Daten kommen trotzdem an, mit dem Haken (K3-PRÜFER-G 6524998652)", async () => {
    for (const a of abos) a();
    abos = [];
    queryClient.clear();
    const erst = new QueryObserver(queryClient, { queryKey: ["akten", "raw"], queryFn: async () => {
      const alt = await sGet(AKTEN_KEY, null); await new Promise((r) => setTimeout(r, 50)); return alt; } });
    abos = [erst.subscribe(() => {})];
    await new Promise((r) => setTimeout(r, 5));
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    await new Promise((r) => setTimeout(r, 120));
    const q = queryClient.getQueryState(["akten", "raw"]);
    expect(q.status, "nicht im Laden hängen geblieben").toBe("success");
    const p = (queryClient.getQueryData(["akten", "raw"]).eintraege.find((e) => e.nummer === NR).pruefungen || {})["A.2.1"];
    expect(p && p.geprueft).toBe(true);
  });

  it("ohne geöffneten Schirm wird kein Cache-Eintrag erfunden", async () => {
    for (const a of abos) a();
    abos = [];
    queryClient.clear();
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    expect(queryClient.getQueryData(["akten", "raw"])).toBeUndefined();
  });
});
