// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — LA SORTIE D'USINE PARLE ALLEMAND.
//
//  ① Les deux refus « plafond de lecture du journal » partaient en FRANÇAIS
//     vers le toast du Master (`toast(e.message)`, DiagnoseView) :
//     « sortie d'usine refusée : les tranches du journal archivé … ».
//  ② Le motif de la marque de divergence posée quand le second étage n'est
//     pas atteint s'écrivait en français (« Le werksreset n'a pas atteint
//     les tables : … ») — et c'est ce motif que la Diagnose ⑫ affiche.
//  ③ Les marques DÉJÀ posées gardent leur texte : le collecteur les lit en
//     allemand (même cure que la cascade, AUD-D19-G1-003).
//  Aucun serveur : faux `window.storage` (mode équipe), supabase simulé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const RPC = [];
let TABELLEN_FEHLER = null;
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => {
    RPC.push({ name, args });
    if (name === "werksreset_tabellen" && TABELLEN_FEHLER) return { data: null, error: { message: TABELLEN_FEHLER } };
    return { data: { vorher: {}, nachher: {} }, error: null };
  } },
  IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, setGlobalDemo, sSet } = await import("../../lib/storage.js");
const { werksReset } = await import("../../modules/demo/global.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
const { divergenzFuerDiagnose } = await import("../../modules/diagnose/sammler.js");
const { diagnose } = await import("../../lib/diagnose.js");

let LAGER; let ABGESCHNITTEN; let echterWindow;
const lies = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };

beforeEach(async () => {
  setDemo(false); setGlobalDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); ABGESCHNITTEN = null; RPC.length = 0; TABELLEN_FEHLER = null;
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      async getPraefix(p) {
        return { zeilen: [...LAGER].filter(([k, v]) => k.startsWith(p) && v != null).map(([key, value]) => ({ key, value })),
          abgeschnitten: !!(ABGESCHNITTEN && ABGESCHNITTEN(p)) };
      },
      async set(key, json) { if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json); return { version: 2 }; },
      subscribe() { return () => {}; },
    } };
  await sSet("state:msgs", [{ id: "m1", text: "Testnachricht" }]);
  await sSet("state:eventlog_archiv_tag_2026-10-01", [{ id: "v1" }]);
  await sSet("state:eventlog_tag_2026-11-09", [{ id: "v2" }]);
  for (const k of Object.keys(MEM)) delete MEM[k];
});
afterEach(() => {
  globalThis.window = echterWindow; setDemo(true); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
});
const lauf = () => werksReset("Sarah Kim", "master", "Bank: Saisonstart").then((r) => ({ ok: true, r }), (e) => ({ ok: false, e }));
const FRANZ = /sortie d'usine|refusée|tranches|plafond|maison/;

// La photo (sammleBackup, lib/backup.js) lit les mêmes tranches AVANT et refuse la première
// (son propre texte, hors de ce périmètre). Le refus de la sortie d'usine elle-même est celui
// d'une troncature apparue ENTRE la photo et le contrôle : la 2e lecture du préfixe.
const abDerZweiten = (teil) => { let n = 0; return (p) => p.includes(teil) && ++n >= 2; };

describe("① le refus « journal trop long » se lit en allemand, et rien n'est vidé", () => {
  it("journal ARCHIVÉ tronqué par le serveur", async () => {
    ABGESCHNITTEN = abDerZweiten("eventlog_archiv_tag_");
    const x = await lauf();
    expect(x.ok).toBe(false);
    expect(x.e.message).toMatch(/^Werksreset abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze des Servers \(1 Tagesabschnitte gelesen\) — es wurde nichts gelöscht\./);
    expect(x.e.message).not.toMatch(FRANZ);
    expect(lies("state:msgs")).toEqual([{ id: "m1", text: "Testnachricht" }]);
  });
  it("fenêtre VIVE tronquée par le serveur", async () => {
    ABGESCHNITTEN = abDerZweiten("eventlog_tag_");
    const x = await lauf();
    expect(x.ok).toBe(false);
    expect(x.e.message).toMatch(/^Werksreset abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze des Servers \(1 Tagesabschnitte gelesen\) — es wurde nichts gelöscht\./);
    expect(x.e.message).not.toMatch(FRANZ);
    expect(lies("state:msgs")).toEqual([{ id: "m1", text: "Testnachricht" }]);
  });
});

describe("② second étage non atteint : la marque de divergence porte un motif allemand", () => {
  it("le motif écrit par la sortie d'usine", async () => {
    TABELLEN_FEHLER = "statement timeout";
    const x = await lauf();
    expect(x.ok, x.ok ? "" : String(x.e && x.e.message)).toBe(true);
    expect(x.r.tabellen.fehler).toBe("statement timeout");
    const marke = RPC.find((r) => r.name === "divergenz_setzen");
    expect(marke, "la marque est posée").toBeTruthy();
    expect(marke.args.p_geste).toBe("werksreset");
    expect(marke.args.p_grund).toBe("Der Werksreset hat die Tabellen nicht erreicht: statement timeout");
  });
});

describe("③ les marques déjà posées en français se lisent en allemand à l'écran", () => {
  const marke = (grund) => [{ gesetzt_am: "2026-10-02T08:00:00Z", geste: "werksreset", wer: "S. Kim", grund, aufgehoben_am: null }];
  const text = (grund) => diagnose({ divergenz: divergenzFuerDiagnose(marke(grund)) }).befunde.find((b) => b.pruefung === "divergenz_offen").text;
  it("le motif de la sortie d'usine", () => {
    expect(divergenzFuerDiagnose(marke("Le werksreset n'a pas atteint les tables : timeout")).grund)
      .toBe("Der Werksreset hat die Tabellen nicht erreicht: timeout");
    expect(text("Le werksreset n'a pas atteint les tables : timeout")).toContain("— Der Werksreset hat die Tabellen nicht erreicht: timeout");
  });
  it("le motif de la restauration (lib/backup.js, sans apostrophe)", () => {
    expect(divergenzFuerDiagnose(marke("La restauration n a pas atteint les tables : RLS")).grund)
      .toBe("Die Wiederherstellung hat die Tabellen nicht erreicht: RLS");
  });
  it("tout autre motif passe tel quel (un motif signé par un humain ne se réécrit pas)", () => {
    const g = "Audit du 12.09 : la sortie d'usine et la restauration n'atteignent aucune table.";
    expect(divergenzFuerDiagnose(marke(g)).grund).toBe(g);
    expect(divergenzFuerDiagnose(marke("Der Werksreset hat die Tabellen nicht erreicht: x")).grund).toBe("Der Werksreset hat die Tabellen nicht erreicht: x");
  });
});
