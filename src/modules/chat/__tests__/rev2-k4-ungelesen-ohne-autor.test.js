// rev-chat-1111 · S-KOMM-22 (relevée par M2.s-komm, 11.11.2026) — mode tables, pastille de non-lus :
// `.neq("autor_id", uid)` se traduit par `autor_id <> uid` ; en SQL, NULL <> uid n'est pas vrai, donc la ligne
// est écartée. Un message dont l'auteur a été supprimé (FK on delete set null) ne comptait donc jamais comme non lu.
// Le banc imite PostgREST : neq écarte NULL, `or(autor_id.is.null,autor_id.neq.X)` le garde.
import { describe, it, expect, vi, afterEach } from "vitest";

const UID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const zeilen = [
  { konversation_id: "k", autor_id: UID, created_at: "2026-11-11T08:00:00Z" },          // le mien : jamais compté
  { konversation_id: "k", autor_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", created_at: "2026-11-11T08:01:00Z" },
  { konversation_id: "k", autor_id: null, created_at: "2026-11-11T08:02:00Z" },         // compte supprimé
];
vi.mock("../../../supabase.js", () => {
  const kette = (tab) => {
    const f = [];
    const q = {
      select: () => q, eq: (c, v) => { f.push((r) => r[c] === v); return q; },
      neq: (c, v) => { f.push((r) => r[c] !== null && r[c] !== v); return q; },
      gt: (c, v) => { f.push((r) => r[c] > v); return q; },
      or: (s) => { const m = String(s).match(/^autor_id\.is\.null,autor_id\.neq\.(.+)$/); if (!m) throw new Error("or inattendu: " + s); f.push((r) => r.autor_id === null || r.autor_id !== m[1]); return q; },
      maybeSingle: async () => ({ data: tab === "konversation_teilnehmer" ? { letzte_lesung_am: "2026-11-11T07:00:00Z" } : null, error: null }),
      then: (ok, nein) => Promise.resolve({ count: zeilen.filter((r) => f.every((x) => x({ ...r, konversation_id: r.konversation_id }))).length, error: null }).then(ok, nein),
    };
    return q;
  };
  return { supabase: { from: (t) => kette(t), rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: { user: { id: UID } } } }) } } };
});
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "tables" }));

afterEach(() => { vi.restoreAllMocks(); });

describe("S-KOMM-22 · un message sans auteur compte comme non lu", () => {
  it("2 non-lus : celui d'un collègue ET celui d'un compte supprimé ; jamais le mien", async () => {
    const { chatRepository } = await import("../repository.js");
    zeilen.forEach((z) => { z.konversation_id = "11111111-1111-4111-8111-111111111111"; });
    const b = await chatRepository.bilanz("11111111-1111-4111-8111-111111111111", "ma-1");
    expect(b.ungelesen).toBe(2);
  });
});
