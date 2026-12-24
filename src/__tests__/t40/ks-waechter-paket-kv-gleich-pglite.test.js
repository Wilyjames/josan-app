// Le banc « kv-gleich » rejoué avec le PAQUET déployé à la place des sources, branché comme index.ts.
import { vi } from "vitest";

vi.mock("../../../supabase/functions/ks-schaetz-waechter/serverQuellen.js", async (original) => ({ ...(await original()), serverQuellen: (await import("../../../supabase/functions/ks-schaetz-waechter/rechner.gen.js")).serverQuellen }));
vi.mock("../../../supabase/functions/ks-schaetz-waechter/kern.js", async (original) => {
  const paket = await import("../../../supabase/functions/ks-schaetz-waechter/rechner.gen.js");
  return { ...(await original()), waechterLauf: (a) => paket.waechterLauf({ ...a, lauf: paket.schaetzLauf, leserSetzen: paket.schalterLeserSetzen }) };
});

await import("./ks-schaetz-waechter-kv-gleich-pglite.test.js");
