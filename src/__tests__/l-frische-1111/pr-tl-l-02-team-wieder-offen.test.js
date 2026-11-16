// PR-tl-l-02 (M2.p-tl-l) — Kommunikation › Team rouvert quelques secondes après : 18 portes rpc relues (build local @145305cc5).
// Banc de la couche src/lib/frische.js branchée au fetch du client Supabase : les 18 requêtes réelles de l'ouverture,
// rejouées telles que supabase-js les envoie. ALLUMÉ : ≤ 3 rpc à la réouverture. ÉTEINT : 18, comme avant.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let an = false;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an && d === "lesen:frische_15s" }));
const TEAM = ["alle_kanal_profil_lesen_schlank", "team_anforderungen_lesen", "team_eingaenge_lesen", "dispo_team_konten", "team_namen_lesen",
  "dispo_gruppe_seit_lesen", "dispo_chat_angeheftet_lesen", "dispo_chat_termine_lesen", "team_alle_zitate", "team_alle_geburtstage_heute",
  "team_reaktionen_lesen", "team_chat_merker_lesen", "team_chat_archiv_lesen", "dispo_dm_stumm_lesen", "dispo_chat_umfragen_lesen",
  "team_gruppen_meine_schlank", "team_bearbeitet_lesen", "team_alle_lesen"];
let netz, fetch, F;
const API = "http://api.bank.localhost:54391/rest/v1/rpc/";
const anfrage = (name, body = "{}", jeton = "Bearer a") => fetch(API + name, { method: "POST", body, headers: { Authorization: jeton, "Content-Type": "application/json", Accept: "application/json" } });
const oeffnen = async () => { const r = await Promise.all(TEAM.map((n) => anfrage(n))); return Promise.all(r.map((x) => x.json())); };
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
  netz = [];
  F = await import("../../lib/frische.js"); F.frischSitzungWechsel();
  fetch = F.frischeFetch(async (u, o) => { netz.push({ u: String(u), m: (o && o.method) || "GET" }); return new Response(JSON.stringify({ von: String(u).split("/").pop(), n: netz.length }), { status: 200, headers: { "content-type": "application/json" } }); });
});
afterEach(() => { an = false; vi.useRealTimers(); });
const rpc = () => netz.filter((x) => x.u.includes("/rest/v1/rpc/")).length;
describe("PR-tl-l-02 — Team rouvert : ce qui n'a pas changé n'est pas relu", () => {
  it("ALLUMÉ : 1re ouverture 18 rpc ; réouverture 2 s après ≤ 3 rpc, mêmes réponses (copies)", async () => {
    an = true;
    const a = await oeffnen();
    expect(rpc()).toBe(18);
    vi.setSystemTime(new Date("2026-11-11T10:00:02Z"));
    const b = await oeffnen();
    expect(rpc() - 18).toBeLessThanOrEqual(3);
    expect(b).toEqual(a);
  });
  it("ÉTEINT : la réouverture relit les 18 portes, comme avant", async () => {
    await oeffnen();
    vi.setSystemTime(new Date("2026-11-11T10:00:02Z"));
    await oeffnen();
    expect(rpc()).toBe(36);
    expect(F._frischeZustand().n).toBe(0);
  });
  it("ALLUMÉ : une porte hors de la liste Team, un autre jeton ou d'autres arguments repartent au serveur", async () => {
    an = true;
    await anfrage("team_alle_lesen"); await anfrage("plan_woche_lesen"); await anfrage("plan_woche_lesen");
    await anfrage("team_alle_lesen", "{}", "Bearer b"); await anfrage("team_alle_lesen", "{\"p_seit\":\"x\"}");
    expect(rpc()).toBe(5);
  });
  it("ALLUMÉ : une réponse en erreur n'est pas gardée", async () => {
    an = true;
    let n = 0;
    const f = F.frischeFetch(async () => { n++; return new Response("{}", { status: 503 }); });
    await f(API + "team_alle_lesen", { method: "POST", body: "{}", headers: {} });
    await f(API + "team_alle_lesen", { method: "POST", body: "{}", headers: {} });
    expect(n).toBe(2);
  });
});
