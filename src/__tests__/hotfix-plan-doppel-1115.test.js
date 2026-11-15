// ============================================================
//  HOTFIX 15.11 · « Plan-Woche nicht übernommen — Dieser Kasten wurde gerade
//  von jemand anderem geändert », alors que personne d'autre n'écrivait.
//  Mesuré en prod (15.11, 05:46:22Z) : UN seul téléphone envoie DEUX écritures
//  de la même semaine à 42 ms d'écart, avec les mêmes empreintes lues. La 1re
//  passe, la 2e est refusée (`kasten_geaendert`) : le client se refuse à
//  lui-même.
//  Doublure en mémoire du serveur (CAS par empreinte), aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ aufrufe: [], woche: null, gelesen: null, n: 0, alteLesung: null }));
vi.mock("../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      srv.aufrufe.push({ nom, args: JSON.parse(JSON.stringify(args)) });
      await new Promise((r) => setTimeout(r, 5));   // le réseau : les deux écritures sont EN VOL en même temps
      if (nom === "plan_woche_lesen") {
        if (srv.alteLesung) { const a = srv.alteLesung; srv.alteLesung = null; return { data: a, error: null }; }   // une lecture partie AVANT mon écriture, revenue APRÈS
        return { data: srv.woche ? { woche: srv.woche, gelesen: srv.gelesen } : { woche: null }, error: null };
      }
      if (nom === "plan_woche_schreiben") {
        if (srv.woche && args.p_gelesen == null) return { data: { ok: false, code: "erst_lesen", kaesten: [], woche: srv.woche, gelesen: srv.gelesen }, error: null };
        if (srv.woche && JSON.stringify(args.p_gelesen) !== JSON.stringify(srv.gelesen)) return { data: { ok: false, code: "kasten_geaendert", kaesten: [0], woche: srv.woche, gelesen: srv.gelesen }, error: null };
        srv.n += 1; srv.woche = args.p_woche; srv.gelesen = { struktur: "s", bloecke: ["h" + srv.n] };
        return { data: { ok: true, woche: srv.woche, gelesen: srv.gelesen }, error: null };
      }
      return { data: null, error: null };
    },
  },
}));

import * as P from "../data/repositories/planung.js";
import { packWeek, emptyBlock } from "../lib/woche.js";

const TAG = "09.11-15.11.26";
function woche(titel) {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
let store;
const geschrieben = () => srv.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  srv.aufrufe = []; srv.n = 0; srv.alteLesung = null;
  srv.woche = packWeek(woche("Stand beim Öffnen")); srv.gelesen = { struktur: "s", bloecke: ["h0"] };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

describe("HOTFIX 15.11 · deux écritures du même client ne se refusent plus entre elles", () => {
  it("① deux écritures de la même semaine EN MÊME TEMPS → les deux passent, la dernière saisie reste", async () => {
    await P.planungRepository.readWeek(TAG);
    const r = await Promise.allSettled([
      P.planungRepository.writeWeek(TAG, woche("Erste Eingabe")),
      P.planungRepository.writeWeek(TAG, woche("Zweite Eingabe")),
    ]);
    expect(r.map((x) => x.status), r.map((x) => x.reason && x.reason.message).join(" | ")).toEqual(["fulfilled", "fulfilled"]);
    expect(geschrieben().filter((x) => x.args.p_gelesen && x.args.p_gelesen.bloecke[0] === "h0").length, "une seule écriture part sur les empreintes d'avant").toBe(1);
    expect(JSON.stringify(srv.woche)).toContain("Zweite Eingabe");
  });

  it("② une lecture partie avant MON écriture revient après (empreintes périmées) → un seul renvoi, la saisie passe", async () => {
    await P.planungRepository.readWeek(TAG);
    await P.planungRepository.writeWeek(TAG, woche("Erste Eingabe"));
    srv.alteLesung = { woche: packWeek(woche("Stand beim Öffnen")), gelesen: { struktur: "s", bloecke: ["h0"] } };
    await P.planungRepository.readWeek(TAG);                        // _gelesen redevient h0, le serveur tient h1 (MA saisie)
    await expect(P.planungRepository.writeWeek(TAG, woche("Zweite Eingabe"))).resolves.not.toThrow?.();
    expect(JSON.stringify(srv.woche)).toContain("Zweite Eingabe");
  });

  it("③ un COLLÈGUE a écrit entre-temps → le refus reste, rien n'est écrasé (comme avant)", async () => {
    await P.planungRepository.readWeek(TAG);
    await P.planungRepository.writeWeek(TAG, woche("Meine Eingabe"));
    srv.woche = packWeek(woche("Kollege hat geändert")); srv.gelesen = { struktur: "s", bloecke: ["h-kollege"] };
    await expect(P.planungRepository.writeWeek(TAG, woche("Noch eine Eingabe"))).rejects.toMatchObject({ code: "kasten_geaendert" });
    expect(JSON.stringify(srv.woche)).toContain("Kollege hat geändert");
  });
});
