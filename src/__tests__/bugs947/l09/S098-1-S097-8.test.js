// ============================================================
//  BUGS-947 · L09 — DEUX DÉFAUTS DU CHEMIN SERVEUR DES BESTÄTIGUNGEN.
//
//  S098-1 · `antwort()` appelait la RPC `schicht_ablehnen` AVANT que
//    `kv.antwort` ne pose la question du motif (`ablehnungGrundFehler`), et le
//    `.catch` avale l'erreur de la RPC : un refus sans motif s'écrivait donc
//    sur le serveur, puis échouait en KV. Le serveur gardait une décision que
//    le modèle de lecture n'a jamais eue.
//  S097-8 · le miroir `planungs_faelle` ne lisait pas le `.error` de son
//    insert : supabase ne LÈVE pas, il rend `{ error }`. Un refus RLS passait
//    en silence absolu.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const APPELS = { rpc: [], insert: [] };
let INSERT_FEHLER = null;

// La Zuweisung EXISTE en table : sans elle, `rpcAntwort` sort sur son propre
// garde-fou (« Zuweisung (noch) nicht in den Tables ») et le défaut ne se voit
// pas. C'est le monde où le défaut vit.
const SCHICHT_ID = "5c1c1000-0000-0000-0000-000000000001";
const ZUWEISUNG_ID = "20e10000-0000-0000-0000-000000000002";
vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: async (fn, args) => {
      APPELS.rpc.push({ fn, args });
      if (fn === "eigene_mitarbeiter_id") return { data: "ma-1", error: null };
      return { data: null, error: null };
    },
    from: (tabelle) => ({
      select: () => ({
        eq: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: { id: ZUWEISUNG_ID }, error: null }) }),
          maybeSingle: async () => ({
            data: tabelle === "schichten" ? { id: SCHICHT_ID } : null, error: null }),
        }),
      }),
      insert: async (zeilen) => { APPELS.insert.push(zeilen); return { data: null, error: INSERT_FEHLER }; },
    }),
  },
}));
vi.mock("../../../lib/storage.js", async (orig) => {
  const actual = await orig();
  return { ...actual, dualSchreiben: () => true };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { bestaetigungRepository, rueckRepository, CONF_KEY, FAELLE_KEY } =
  await import("../../../modules/bestaetigung/repository.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { emptyBlock } = await import("../../../lib/woche.js");

const TAG = "03.08-09.08.26";
const NOM = "Hans Müller";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  APPELS.rpc = []; APPELS.insert = [];
  INSERT_FEHLER = null;
});

describe("S098-1 · le motif est demandé AVANT le serveur", () => {
  it("DÉFAUT · un refus sans motif n'appelle aucune RPC", async () => {
    await expect(bestaetigungRepository.antwort({ tag: TAG, name: NOM,
      schichtKey: "b0:t1:p0", status: "abgelehnt" })).rejects.toThrow();
    // MESURE : avant, `schicht_ablehnen` partait quand même (son erreur
    // éventuelle avalée par le `.catch`), et seul le KV refusait ensuite.
    expect(APPELS.rpc.map((a) => a.fn)).not.toContain("schicht_ablehnen");
  });

  it("DÉFAUT · un motif fait de blancs ne vaut pas un motif non plus", async () => {
    await expect(bestaetigungRepository.antwort({ tag: TAG, name: NOM,
      schichtKey: "b0:t1:p0", status: "abgelehnt", grund: "   " })).rejects.toThrow();
    expect(APPELS.rpc.map((a) => a.fn)).not.toContain("schicht_ablehnen");
  });

  it("SAIN · avec son motif, le chemin serveur est bien tenté", async () => {
    await bestaetigungRepository.antwort({ tag: TAG, name: NOM,
      schichtKey: "b0:t1:p0", status: "abgelehnt", grund: "bin krank" });
    expect(APPELS.rpc.map((a) => a.fn)).toContain("schicht_ablehnen");
    expect(MEM["state:conf2"][`${TAG}_hans müller`].schichten["b0:t1:p0"].st).toBe("abgelehnt");
  });

  it("SAIN · une confirmation n'a jamais eu besoin de motif", async () => {
    await bestaetigungRepository.antwort({ tag: TAG, name: NOM,
      schichtKey: "b0:t1:p0", status: "bestaetigt", snap: { b: "X", u: "07:00-15:00" } });
    expect(MEM["state:conf2"][`${TAG}_hans müller`].schichten["b0:t1:p0"].st).toBe("bestaetigt");
  });
});

describe("S097-8 · l'échec du miroir planungs_faelle se dit", () => {
  function woche() {
    const b = emptyBlock();
    b.titles[1] = "Kaiserslautern";
    b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    b.pers.push({ perDay: Array(7).fill(null).map((_, d) => (d === 1
      ? { funktion: "100 SI", gemeldet: NOM, abgerechnet: "", auto: "" }
      : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
    return { tag: TAG, monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
  }

  it("DÉFAUT · un insert refusé est journalisé en erreur", async () => {
    INSERT_FEHLER = { message: "new row violates row-level security policy" };
    MEM[CONF_KEY] = { [`${TAG}_hans müller`]: "2026-08-01T10:00:00.000Z|app" };
    MEM[FAELLE_KEY] = [];
    const spion = vi.spyOn(console, "error").mockImplementation(() => {});
    await rueckRepository.abwesenheitAbgleichen({ week: woche(),
      istAbwesend: (n, m, iso) => (iso === "2026-08-04" ? "Urlaub genehmigt" : null),
      maId: () => null, jetzt: new Date(2026, 7, 3, 9, 0) });
    expect(APPELS.insert).toHaveLength(1);
    // MESURE : avant, `.error` n'était jamais lu — rien, nulle part.
    expect(spion.mock.calls.some((c) => String(c[0]).includes("planungs_faelle"))).toBe(true);
    spion.mockRestore();
  });

  it("SAIN · un insert accepté ne journalise rien", async () => {
    MEM[CONF_KEY] = { [`${TAG}_hans müller`]: "2026-08-01T10:00:00.000Z|app" };
    MEM[FAELLE_KEY] = [];
    const spion = vi.spyOn(console, "error").mockImplementation(() => {});
    await rueckRepository.abwesenheitAbgleichen({ week: woche(),
      istAbwesend: (n, m, iso) => (iso === "2026-08-04" ? "Urlaub genehmigt" : null),
      maId: () => null, jetzt: new Date(2026, 7, 3, 9, 0) });
    expect(spion.mock.calls.some((c) => String(c[0]).includes("planungs_faelle"))).toBe(false);
    spion.mockRestore();
  });
});
