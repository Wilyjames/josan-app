// C2-PROFILE13 (23.12.2026) — un profil sans aucun des droits de planbar_medizinisch_berechtigt() ne pose plus la question
// (403 en ouvrant la Planung comme LN-Manager ou Projektmanager) ; l'écran garde la même réponse (« fehler », jamais planbar).
// DONNÉES INVENTÉES.
import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn(async () => ({ data: [{ planbar: true, gruende: [] }], error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
import { _refusVorabSetzen, PLANBAR_MEDIZIN_RECHTE } from "../refusVorab1218.js";
import { medizinAbwarten, medizinZuruecksetzen, urteilLesen } from "../../modules/verwaltung/medizinUrteil.js";

const RECHTE = { "plan.anlegen": ["einsatzleiter"], "schreiben.plan": ["einsatzleiter"], "lohn.write": ["lohn"], "schreiben.lohn": ["lohn"],
  "sonder.lohnsperren_baustelle": ["teamleiter"], "dokumente.medizinisch.select": ["verwaltung"] };
const welt = (drole, o = {}) => _refusVorabSetzen({ an: () => true, geladen: () => true, rollen: (r) => RECHTE[r] || null, karte: () => ({}),
  akteur: () => ({ drole, email: `${drole}@example.invalid` }), ...o });
const heute = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
const fragen = async () => { medizinZuruecksetzen(); const q = { maId: "ma-1", datum: heute() }; urteilLesen(q); await medizinAbwarten(); return urteilLesen(q).stand; };
afterEach(() => { _refusVorabSetzen(null); medizinZuruecksetzen(); rpc.mockClear(); });

describe("planbar_medizinisch, avant l'appel", () => {
  it("la liste des droits est celle du serveur", () => {
    const f = fs.readFileSync("supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql", "utf8").split("create or replace function public.planbar_medizinisch_berechtigt()")[1].split("$$;")[0];
    expect([...f.matchAll(/authorize\('([^']+)'\)/g)].map((m) => m[1])).toEqual([...PLANBAR_MEDIZIN_RECHTE]);
  });
  it.each(["lnb", "projektmanager", "fuhrpark"])("%s : aucun appel, la réponse reste un refus", async (d) => { welt(d); expect(await fragen()).toBe("fehler"); expect(rpc).not.toHaveBeenCalled(); });
  it.each(["einsatzleiter", "lohn", "teamleiter", "verwaltung"])("%s : un seul des droits suffit, l'appel part", async (d) => { welt(d); expect(await fragen()).toBe("da"); expect(rpc).toHaveBeenCalledTimes(1); });
  it("un droit illisible ou la clé AUS : le serveur juge", async () => {
    welt("lnb", { rollen: (r) => (r === "lohn.write" ? null : RECHTE[r]) }); await fragen(); expect(rpc).toHaveBeenCalledTimes(1);
    welt("lnb", { an: () => false }); await fragen(); expect(rpc).toHaveBeenCalledTimes(2);
  });
});
