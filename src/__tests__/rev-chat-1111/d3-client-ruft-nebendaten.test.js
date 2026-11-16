// rev-chat-1111 · D3 côté client — après avoir déplacé les fils (bloeckeVerschieben), le client appelle
// chat_faeden_nebendaten_verschieben avec les mêmes paires, dans le même ordre (décroissant) ; une RPC
// absente (PGRST202) ne casse rien : le déplacement des fils se fait comme avant.
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const RUFE = [];
let ANTWORT = { data: { aus: true, verschoben: 0 }, error: null };
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (name, args) => { RUFE.push([name, args]); return Promise.resolve(ANTWORT); },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));
const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { chatRepository, CHAT_KONV_KEY } = await import("../../modules/chat/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { slug } = await import("../../lib/format.js");

const TAG = "2026-11-23", SL = slug(TAG);
const f0 = `b_${SL}_b0`, f2 = `b_${SL}_b2`, f3 = `b_${SL}_b3`;
const SERVER = new Map();
let echterWindow;
beforeEach(() => {
  setDemo(false); setGlobalDemo(false); RUFE.length = 0;
  Object.keys(MEM).forEach((k) => delete MEM[k]); SERVER.clear();
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => { const r = SERVER.get(key); return r ? { value: r.value, version: r.version } : null; },
      set: async (key, json) => { const v = ((SERVER.get(key) || {}).version || 0) + 1; if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v }); return { version: v }; },
    } };
  const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });
  setz("state:chatindex", [f0, f2, f3]);
  setz(CHAT_KONV_KEY(f2), { messages: [{ id: "g1", text: "Gamma" }] });
  setz(CHAT_KONV_KEY(f3), { messages: [{ id: "d1", text: "Delta" }] });
});
afterEach(() => { globalThis.window = echterWindow; setVerlaufAkteur(null); });

describe("D3 · client", () => {
  it("les paires partent au serveur, dans l'ordre décroissant", async () => {
    expect(await chatRepository.bloeckeVerschieben(TAG, 2)).toBe(2);
    await vi.waitFor(() => expect(RUFE.some(([n]) => n === "chat_faeden_nebendaten_verschieben")).toBe(true));
    const [, args] = RUFE.find(([n]) => n === "chat_faeden_nebendaten_verschieben");
    expect(args).toEqual({ p_paare: [{ von: f3, nach: `b_${SL}_b4` }, { von: f2, nach: f3 }] });
  });
  it("RPC absente (PGRST202) : les fils sont déplacés comme avant", async () => {
    ANTWORT = { data: null, error: { code: "PGRST202", message: "not found" } };
    expect(await chatRepository.bloeckeVerschieben(TAG, 2)).toBe(2);
    expect(JSON.parse(SERVER.get(CHAT_KONV_KEY(`b_${SL}_b4`)).value).messages[0].text).toBe("Delta");
  });
});
