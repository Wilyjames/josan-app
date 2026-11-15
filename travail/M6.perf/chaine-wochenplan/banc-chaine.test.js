// BANC LOCAL (non commité) : la lecture d'un fil de Baustelle à 17 fragments, étagère vide.
import { describe, it, expect, vi } from "vitest";
const LAT = 40;
const st = vi.hoisted(() => ({ get: [], viele: [], inFlug: 0, max: 0 }));
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  const warte = (ms) => new Promise((r) => setTimeout(r, ms));
  return { ...o, DEMO: false,
    sGet: async (k, fb) => { st.get.push(k); st.inFlug++; st.max = Math.max(st.max, st.inFlug); await warte(40); st.inFlug--; if (k === "plan:index") return ["09.11-15.11.26"]; return fb; },
    sGetViele: async (keys, fb) => { st.viele.push(keys.length); await warte(40); return Object.fromEntries(keys.map((k) => [k, fb])); },
    aufSchreiben: () => () => {} };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "kv", chatBilanzServer: () => false }));
vi.mock("../../modules/chat/logic.js", async (orig) => { const o = await orig(); return { ...o, istBaustellenFaden: (k) => /^b_/.test(String(k)), baustelleFragmentIds: (w, k) => Array.from({ length: 17 }, (_, i) => k.replace(/_b\d+$/, "_b" + (i + 2))) }; });
vi.mock("../../data/repositories/planung.js", async (orig) => ({ ...(await orig()), planBasis: () => ({ blocks: [] }) }));

describe("chaîne Wochenplan · kv.nachrichten d'un fil à 17 fragments", () => {
  it("compte les lectures et leur parallélisme", async () => {
    const { chatRepository } = await import("../../modules/chat/repository.js");
    const { slug } = await import("../../lib/format.js");
    const konv = "b_" + slug("09.11-15.11.26") + "_b1";
    st.get.length = 0; st.viele.length = 0; st.max = 0;
    const t0 = Date.now();
    await chatRepository.nachrichten(konv);
    const ms = Date.now() - t0;
    const konvGets = st.get.filter((k) => k.startsWith("chat:konv:"));
    console.log(`RÉSULTAT : sGet chat:konv = ${konvGets.length}, parallélisme max = ${st.max}, sGetViele = ${JSON.stringify(st.viele)}, durée = ${ms} ms à ${LAT} ms par lecture`);
    // attendu après correctif : une lecture groupée, pas 18 sGet en série
    expect(konvGets.length).toBeLessThanOrEqual(1);
  }, 30000);
});
