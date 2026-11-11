// rev-chat-1111 · D2 (audit mod-chat) — backend KV : le 301ᵉ message d'un fil EFFAÇAIT le plus ancien
// (slice(-300)), sans trace. TRANCHÉ : l'écran garde ses 300 derniers (borne inchangée), les plus
// anciens passent dans `archiv`, dans la MÊME clé (mêmes droits serveur) — rien n'est perdu.
// Trouvé en route (backend tables) : la lecture triait croissant puis limit(300) — les 300 PREMIERS ;
// tout message après le 300ᵉ n'apparaissait plus. Désormais les 300 DERNIERS, dans l'ordre du fil.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const zeilen = [];
vi.mock("../../supabase.js", () => {
  const kette = () => {
    const q = { _asc: true, _lim: Infinity };
    q.select = () => q; q.eq = () => q; q.in = () => q;
    q.order = (_c, o) => { q._asc = !!(o && o.ascending); return q; };
    q.limit = (n) => { q._lim = n; const l = zeilen.slice().sort((a, b) => (q._asc ? 1 : -1) * a.created_at.localeCompare(b.created_at)).slice(0, n); return Promise.resolve({ data: l, error: null }); };
    return q;
  };
  return { supabase: { from: () => kette(), rpc: async () => ({ data: null, error: null }) } };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => globalThis.__d2Backend || "kv" }));

import { chatRepository, CHAT_KONV_KEY } from "../../modules/chat/repository.js";
import { sGet, setDemo } from "../../lib/storage.js";

beforeEach(() => { setDemo(true); });
afterEach(() => { setDemo(false); globalThis.__d2Backend = undefined; });

describe("D2 · KV : au-delà de 300, rien n'est effacé", () => {
  it("302 envois → 300 à l'écran, les 2 premiers dans archiv, dans l'ordre", async () => {
    const k = "konv-d2-" + Date.now();
    for (let i = 1; i <= 302; i++) await chatRepository.senden(k, { text: "Nachricht " + i, vonId: "ma-1", vonName: "Eva Probe" });
    const st = await sGet(CHAT_KONV_KEY(k), null);
    expect(st.messages.length).toBe(300);
    expect(st.messages[0].text).toBe("Nachricht 3");
    expect(st.messages[299].text).toBe("Nachricht 302");
    expect(st.archiv.map((m) => m.text)).toEqual(["Nachricht 1", "Nachricht 2"]);
    const liste = await chatRepository.nachrichten(k);
    expect(liste.length).toBe(300);
  }, 30000);
  it("sous la borne : aucune clé archiv n'apparaît", async () => {
    const k = "konv-d2b-" + Date.now();
    await chatRepository.senden(k, { text: "Hallo", vonId: "ma-1", vonName: "Eva Probe" });
    expect("archiv" in (await sGet(CHAT_KONV_KEY(k), null))).toBe(false);
  });
});

describe("tables : les 300 DERNIERS messages, dans l'ordre", () => {
  it("320 lignes → l'écran montre 21…320, croissant", async () => {
    zeilen.length = 0;
    for (let i = 1; i <= 320; i++) zeilen.push({ id: "n" + i, konversation_id: "11111111-1111-4111-8111-111111111111", autor_id: null, text: "T" + i,
      created_at: new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString(), zurueckgezogen: false });
    setDemo(false); globalThis.__d2Backend = "tables";
    const l = await chatRepository.nachrichten("11111111-1111-4111-8111-111111111111");
    expect(l.length).toBe(300);
    expect(l[0].text).toBe("T21");
    expect(l[299].text).toBe("T320");
  });
});
