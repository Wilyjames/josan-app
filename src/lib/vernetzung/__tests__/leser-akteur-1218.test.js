// ============================================================
//  ROUGE PROD 18.12.2026 (journaux edge 18:50–19:30Z, après la pose k) — 403 restants sur zwilling_schutz_regler_lesen /
//  zwilling_ablauf_stufen_lesen, seulement des comptes Mitarbeiter NEUFS : la première carte des clés arrive avant
//  l'acteur (App.jsx le pose dans un effet de session) → bueroKonto(null) = null → l'appel partait.
//  Clé fix:leser_akteur_1218 (AUS), src/lib/vernetzung/leserRpc.js, vrai chemin (vraies clés, vrai leserAufruf) :
//   ① AN : acteur null, puis MA → 0 appel, les deux lectures valent null ;
//   ② AN : acteur null, puis bureau → l'appel part une fois par lecture, quand l'acteur est connu ;
//   ③ AN : acteur jamais connu (15 s) → 0 appel, rien n'est affirmé (null) ;
//   ④ AUS : acteur null → l'appel d'aujourd'hui, au même tour (aucune attente) ;
//   ⑤ la fiche de la clé existe.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { schutzReglerLaden, ablaufStufenLaden, vernetzungLeserKarteSetzen } from "../leser.js";
import { _leserRpcSetzen, AKTEUR_WARTEN_SCHALTER } from "../leserRpc.js";

const FREIGABE = "zwilling:freigabe_vorab_1216";
const MA = { name: "MA neu (erfunden)", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [], maId: "ma-neu" };
const BUERO = { name: "Büro (erfunden)", drole: "kraftstoff", droles: [] };
const gut = (n) => ({ data: n === "zwilling_schutz_regler_lesen" ? { zeilen: [{ id: "V3.x", art: "stufe", wert: 2 }], darf: false } : { stufen: { a: { stufe: 2, quelle: "eigen" } }, darf: false }, error: null });
const karte = (warten) => { const k = { [FREIGABE]: "an", ...(warten ? { [AKTEUR_WARTEN_SCHALTER]: "an" } : {}) }; schalterLeserSetzen(() => k); };
let akteur = null;

beforeEach(() => { vi.useFakeTimers(); akteur = null; akteurLeserSetzen(() => akteur); });
afterEach(() => { vi.useRealTimers(); _leserRpcSetzen(); schalterLeserSetzen(null); akteurLeserSetzen(null); vernetzungLeserKarteSetzen(null); });

describe("fix:leser_akteur_1218 — l'acteur avant l'appel", () => {
  it("① AN : compte MA neuf, acteur null puis MA → 0 appel, null", async () => {
    karte(true);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    const s = schutzReglerLaden(), k = ablaufStufenLaden();
    await vi.advanceTimersByTimeAsync(1000);
    expect(rpc).not.toHaveBeenCalled();
    akteur = MA;
    await vi.advanceTimersByTimeAsync(500);
    expect(await s).toBeNull(); expect(await k).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("② AN : acteur null puis bureau → un appel par lecture, une fois l'acteur connu", async () => {
    karte(true);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    const s = schutzReglerLaden(), k = ablaufStufenLaden();
    await vi.advanceTimersByTimeAsync(2000);
    expect(rpc).not.toHaveBeenCalled();
    akteur = BUERO;
    await vi.advanceTimersByTimeAsync(500);
    await s; await k;
    expect(rpc.mock.calls.map((c) => c[0]).sort()).toEqual(["zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen"]);
  });
  it("③ AN : acteur jamais connu → 0 appel après 15 s, null", async () => {
    karte(true);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    const s = schutzReglerLaden(), k = ablaufStufenLaden();
    await vi.advanceTimersByTimeAsync(16000);
    expect(await s).toBeNull(); expect(await k).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("④ AUS : acteur null → l'appel d'aujourd'hui, au même tour", async () => {
    karte(false);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    await schutzReglerLaden(); await ablaufStufenLaden();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("⑤ la fiche de la clé existe", () => {
    expect(fs.readFileSync("docs/schalter/fix-leser-akteur-1218.md", "utf8")).toContain(AKTEUR_WARTEN_SCHALTER);
  });
});
