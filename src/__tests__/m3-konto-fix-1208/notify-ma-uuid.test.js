// ============================================================
//  M3 konto-fix 1208 (B3) — notify : « ma:<id> » atteint aussi le compte relié
//  par uuid (même règle que glocke_empfaenger, 20261208005200). Le bloc qui suit
//  la lecture des destinataires est extrait de index.ts et JOUÉ contre un faux client.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const TS = readFileSync(new URL("../../../supabase/functions/notify/index.ts", import.meta.url), "utf8");
const bloc = TS.match(/ {4}const \{ data: empfaengerKv, error: eErr \} = await q;[\s\S]*?\n {4}\}\n(?=\n {4}\/\/ 06\.11\.2026)/);
const uuidSrc = TS.match(/const UUID_RE = .*;/);
const AKTE = "f0000000-0000-4000-8000-000000000001";
const DISPO = "66666666-6666-4666-8666-666666666666";
const MA = "33333333-3333-4333-8333-333333333333";

async function spielen(an, { kv = [], perUuid = [], uuid = AKTE } = {}) {
  const fn = new Function("admin", "an", "json", "q", `return (async () => { ${uuidSrc[0]}\n${bloc[0]}\n return { empfaenger }; })();`);
  const rufe = [];
  const admin = {
    rpc: async (n, a) => { rufe.push(["rpc", n, a]); return { data: n === "ma_von_source" ? uuid : null, error: null }; },
    from: () => { const f = []; const o = { select: () => o, eq: (k, v) => { f.push([k, v]); return o; },
      then: (a, b) => { rufe.push(["from", f]); return Promise.resolve({ data: perUuid, error: null }).then(a, b); } }; return o; },
  };
  const q = Promise.resolve({ data: kv, error: null });
  const r = await fn(admin, an, (o, s) => ({ o, s }), q);
  return { ids: r.empfaenger.map((p) => p.id), rufe };
}

describe("notify · ma:<id> et le compte relié par uuid", () => {
  it("le bloc est trouvé", () => { expect(bloc).toBeTruthy(); expect(uuidSrc).toBeTruthy(); });
  it("le compte Dispo relié par uuid s'ajoute, sans doublon", async () => {
    const r = await spielen("ma:akte-1", { kv: [{ id: MA }], perUuid: [{ id: DISPO }, { id: MA }] });
    expect(r.ids).toEqual([MA, DISPO]);
    expect(r.rufe.find((c) => c[0] === "from")[1]).toEqual([["aktiv", true], ["mitarbeiter_uuid", AKTE]]);
  });
  it("ma:* et dispo: ne lisent rien de plus", async () => {
    for (const an of ["ma:*", "dispo:plan", "dispo"]) {
      const r = await spielen(an, { kv: [{ id: MA }], perUuid: [{ id: DISPO }] });
      expect(r.ids, an).toEqual([MA]);
      expect(r.rufe, an).toEqual([]);
    }
  });
  it("fiche inconnue (uuid null) : la liste par id KV, comme avant", async () => {
    const r = await spielen("ma:x", { kv: [{ id: MA }], perUuid: [{ id: DISPO }], uuid: null });
    expect(r.ids).toEqual([MA]);
  });
});
