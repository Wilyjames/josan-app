// ============================================================
//  EXT-38 · 28.10.2026 — Audit 26.10 P11 côté `tables` : LE BADGE DE N FILS EN
//  UNE REQUÊTE. Le calcul SQL est éprouvé contre les deux requêtes de
//  `tables.bilanz` (16 rôles) dans src/__tests__/ext38/chat-ungelesen-tabellen-pglite.test.js ;
//  ici, le CÂBLAGE de useSchichtUnread (interrupteur `chat:bilanz`, éteint par défaut) :
//   ① allumé : 1 appel rpc pour 5 fils, 0 lecture par fil ; badges == lecture d'avant (tables.bilanz) ;
//   ② éteint : comme avant (une lecture par fil, aucun rpc) ;
//   ③ rpc qui tombe : comme avant, mêmes badges ;
//   ④ sans session : 0 partout, aucun rpc ; fil sans uuid : non rendu ; 450 fils → 3 appels.
//  ROUGE SANS LE FIX : chatUngelesenTables n'existe pas ; ① compte des requêtes par fil.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const schalter = vi.hoisted(() => ({ an: false }));
const welt = vi.hoisted(() => ({ uid: "u-ich", teilnehmer: [], nachrichten: [], rpcFehler: false, z: { from: [], rpc: [] } }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), chatBilanzServer: () => schalter.an, backendFuer: () => "tables" }));
vi.mock("../../../supabase.js", () => {
  function from(tabelle) {
    welt.z.from.push(tabelle);
    const f = [];
    const zeilen = () => (tabelle === "konversation_teilnehmer" ? welt.teilnehmer : tabelle === "nachrichten" ? welt.nachrichten : [])
      .filter((r) => f.every(([op, c, v]) => (op === "eq" ? r[c] === v : op === "neq" ? r[c] != null && r[c] !== v : op === "nullOderNeq" ? r[c] == null || r[c] !== v : r[c] > v)));
    const b = {
      select() { return b; }, eq(c, v) { f.push(["eq", c, v]); return b; }, neq(c, v) { f.push(["neq", c, v]); return b; }, gt(c, v) { f.push(["gt", c, v]); return b; }, or(x) { const m = String(x).match(/^(\w+)\.is\.null,\1\.neq\.(.+)$/); f.push(["nullOderNeq", m[1], m[2]]); return b; },   // S-KOMM-22 : « autor_id.is.null,autor_id.neq.X », comme PostgREST
      async maybeSingle() { return { data: zeilen()[0] || null, error: null }; },
      then(ok, nein) { return Promise.resolve({ count: zeilen().length, error: null }).then(ok, nein); },
    };
    return b;
  }
  async function rpc(name, args) {
    welt.z.rpc.push([name, args.p_konv.length]);
    if (welt.rpcFehler) return { data: null, error: { message: "PGRST202" } };
    // Le serveur simulé : la règle de tables.bilanz (prouvée en SQL par le banc PGlite).
    return { data: [...new Set(args.p_konv)].map((k) => {
      const t = welt.teilnehmer.find((r) => r.konversation_id === k && r.profil_id === welt.uid);
      const seit = t && t.letzte_lesung_am;
      // S-KOMM-22 (11.11) : le serveur corrigé (migration 20261111423210 de M2.s-komm) compte aussi l'auteur NULL, comme le client
      return { konversation_id: k, ungelesen: welt.nachrichten.filter((n) => n.konversation_id === k && (n.autor_id == null || n.autor_id !== welt.uid) && (!seit || n.created_at > seit)).length };
    }), error: null };
  }
  return { supabase: { from, rpc, auth: { async getSession() { return { data: { session: welt.uid ? { user: { id: welt.uid } } : null } }; } } } };
});

const K = (i) => `00000000-0000-4000-8000-00000038a${String(i).padStart(3, "0")}`;
function decor(n = 5) {
  welt.z = { from: [], rpc: [] }; welt.rpcFehler = false; welt.uid = "u-ich";
  welt.teilnehmer = Array.from({ length: n }, (_, i) => ({ konversation_id: K(i), profil_id: "u-ich", letzte_lesung_am: i % 2 ? "2026-10-28T09:00Z" : null }));
  welt.nachrichten = [];
  for (let i = 0; i < n; i++) for (const [j, ts] of ["2026-10-28T08:00Z", "2026-10-28T09:00Z", "2026-10-28T10:00Z"].entries())
    welt.nachrichten.push({ konversation_id: K(i), autor_id: ["u-ich", null, "u-du"][(i + j) % 3], created_at: ts });   // S-KOMM-22 : NULL compte désormais ; le décor garde un fil à zéro (le mien en dernier)
}
const alterWindow = globalThis.window;
afterEach(() => { schalter.an = false; if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; });

async function badge(an, ids) {
  schalter.an = an;
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  const { queryClient } = await import("../../../data/queryClient.js"); queryClient.clear();
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { useSchichtUnread } = await import("../hooks.js");
  const { chatRepository } = await import("../repository.js");
  // La lecture d'avant, fil par fil (`tables.bilanz`), jouée UNE À UNE : c'est la référence.
  const heute = {};
  for (const id of ids) heute[id] = (await chatRepository.bilanz(id, "b")).ungelesen;
  // Le câblage : qui le badge appelle. Les requêtes par fil sont comptées par `bilanz` (sa doublure rend la
  // référence) — des `import()` concurrents de la doublure de supabase.js rendaient le vrai client (constaté 28.10).
  const bilanz = vi.spyOn(chatRepository, "bilanz").mockImplementation(async (id) => ({ gesamt: 0, ungelesen: heute[id] }));
  function Sonde() { useSchichtUnread(ids, "b"); return null; }
  welt.z = { from: [], rpc: [] };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  const q = queryClient.getQueryCache().find({ queryKey: ["chat-unread", "b", ids.join(",")] });
  const wert = await q.fetch();
  const proFaden = bilanz.mock.calls.length; bilanz.mockRestore(); queryClient.clear();
  return { wert, heute, proFaden, z: welt.z };
}
const IDS = [0, 1, 2, 3, 4].map(K);

describe("EXT-38 P11 tables — useSchichtUnread", () => {
  it("① allumé : un rpc pour 5 fils, aucune lecture par fil ; badges == lecture d'avant", async () => {
    decor(); const r = await badge(true, IDS);
    expect(r.wert).toEqual(r.heute);
    expect(Object.values(r.heute).some((x) => x > 0), "décor sans non-lu").toBe(true);
    expect(Object.values(r.heute).some((x) => x === 0), "décor sans zéro").toBe(true);
    expect(r.z.rpc).toEqual([["chat_ungelesen_tabellen", 5]]);
    expect(r.proFaden).toBe(0);
  });
  it("② éteint : comme avant (une lecture par fil, aucun rpc)", async () => {
    decor(); const r = await badge(false, IDS);
    expect(r.wert).toEqual(r.heute);
    expect(r.z.rpc).toEqual([]);
    expect(r.proFaden).toBe(5);
  });
  it("③ rpc qui tombe : comme avant, mêmes badges", async () => {
    decor(); welt.rpcFehler = true; const r = await badge(true, IDS);
    expect(r.wert).toEqual(r.heute);
    expect(r.z.rpc.length).toBe(1);
    expect(r.proFaden).toBe(5);
  });
  it("④ sans session : 0 sans rpc ; fil sans uuid non rendu ; 450 fils → 3 appels", async () => {
    const { chatUngelesenTables } = await import("../repository.js");
    decor(); welt.uid = null;
    expect(await chatUngelesenTables(IDS)).toEqual(Object.fromEntries(IDS.map((id) => [id, 0])));
    expect(welt.z.rpc).toEqual([]);
    decor();
    const r = await chatUngelesenTables(["d_kein_faden", K(0)]);
    expect(Object.keys(r)).toEqual([K(0)]);
    decor(450); welt.z = { from: [], rpc: [] };
    const viele = Array.from({ length: 450 }, (_, i) => K(i));
    const v = await chatUngelesenTables(viele);
    expect(welt.z.rpc.map(([, n]) => n)).toEqual([200, 200, 50]);
    expect(Object.keys(v)).toHaveLength(450);
  });
});
