// ============================================================
//  R3.3 · PERF P4 (27.10.2026) — LA PORTE kv_tabellen_lesen, UN APPEL PAR
//  TOUR. `get()` lit une clé par appel ; les lectures parties dans le même
//  tour partagent maintenant un appel (60 clés au plus). La porte juge
//  chaque clé comme avant (app_state_lesbar : banc w4-lese-tabellen-pglite) ;
//  ici, le contrat du client :
//   ① trois lectures du même tour → UN appel, chacun reçoit SES clés ;
//   ② une clé refusée sans part (absente de la réponse) reste absente pour
//     son seul appelant, qui relit par app_state comme avant ;
//   ③ la porte tombe ou manque → null pour tous (chemin app_state) ;
//   ④ un appelant qui abandonne dans un lot partagé : lui seul échoue, la
//     requête continue ; tous abandonnent → la requête tombe ;
//   ⑤ plus de 60 clés → deux appels ; des lectures ATTENDUES l'une après
//     l'autre restent deux appels (rien n'est retenu).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { ueberTabellenLesen, _fuerBankZuruecksetzen } from "../../data/kvTabellenLesen.js";

const zeile = (key, value) => ({ key, value: JSON.stringify(value), version: 3, da: true, quelle: "tables", abweichung: "keine" });
function sb(antwort) {
  const aufrufe = [];
  return {
    aufrufe,
    rpc: (name, args) => {
      const eintrag = { name, keys: args.p_keys, signal: null };
      aufrufe.push(eintrag);
      const p = typeof antwort === "function" ? antwort(args.p_keys) : Promise.resolve(antwort);
      return { abortSignal: (s) => { eintrag.signal = s; return p; }, then: (a, b) => p.then(a, b) };
    },
  };
}
const alle = (keys) => Promise.resolve({ data: keys.filter((k) => k !== "state:verboten").map((k) => zeile(k, { k })), error: null });

beforeEach(() => _fuerBankZuruecksetzen());

describe("R3.3 P4 · kv_tabellen_lesen groupée par tour", () => {
  it("① trois lectures du même tour → un appel, chacun ses clés", async () => {
    const s = sb(alle);
    const [a, b, c] = await Promise.all([ueberTabellenLesen(s, ["geo:a"]), ueberTabellenLesen(s, ["state:qualis"]), ueberTabellenLesen(s, ["geo:b", "geo:a"])]);
    expect(s.aufrufe.map((x) => x.keys)).toEqual([["geo:a", "state:qualis", "geo:b"]]);
    expect(Object.keys(a)).toEqual(["geo:a"]);
    expect(Object.keys(b)).toEqual(["state:qualis"]);
    expect(Object.keys(c).sort()).toEqual(["geo:a", "geo:b"]);
    expect(a["geo:a"]).toEqual({ value: JSON.stringify({ k: "geo:a" }), version: 3, da: true, eigen: false });
  });

  it("② une clé refusée sans part reste absente pour son seul appelant", async () => {
    const s = sb(alle);
    const [a, v] = await Promise.all([ueberTabellenLesen(s, ["geo:a"]), ueberTabellenLesen(s, ["state:verboten"])]);
    expect(s.aufrufe).toHaveLength(1);
    expect(a["geo:a"].da).toBe(true);
    expect(v).toEqual({});
  });

  it("③ la porte tombe → null pour tous ; elle manque → plus jamais demandée", async () => {
    const s = sb(Promise.resolve({ data: null, error: { code: "XX000", message: "kaputt" }, status: 500 }));
    const warn = console.warn; console.warn = () => {};
    expect(await Promise.all([ueberTabellenLesen(s, ["geo:a"]), ueberTabellenLesen(s, ["geo:b"])])).toEqual([null, null]);
    const fehlt = sb(Promise.resolve({ data: null, error: { code: "PGRST202", message: "nope" }, status: 404 }));
    expect(await Promise.all([ueberTabellenLesen(fehlt, ["geo:a"]), ueberTabellenLesen(fehlt, ["geo:b"])])).toEqual([null, null]);
    expect(await ueberTabellenLesen(fehlt, ["geo:c"])).toBe(null);
    expect(fehlt.aufrufe).toHaveLength(1);
    console.warn = warn;
  });

  it("④ abandonner dans un lot partagé : lui seul échoue ; tous → la requête tombe", async () => {
    let frei; const halt = new Promise((r) => { frei = r; });
    const s = sb((keys) => halt.then(() => alle(keys)));
    const c1 = new AbortController(), c2 = new AbortController();
    const p1 = ueberTabellenLesen(s, ["geo:a"], c1.signal);
    const p2 = ueberTabellenLesen(s, ["geo:b"], c2.signal);
    const p3 = ueberTabellenLesen(s, ["geo:c"]);
    await new Promise((r) => setTimeout(r, 5));
    c1.abort();
    frei();
    await expect(p1).rejects.toThrow();
    expect(Object.keys(await p2)).toEqual(["geo:b"]);
    expect(Object.keys(await p3)).toEqual(["geo:c"]);
    expect(s.aufrufe).toHaveLength(1);

    const s2 = sb(() => new Promise(() => {}));
    const d1 = new AbortController(), d2 = new AbortController();
    const q1 = ueberTabellenLesen(s2, ["geo:a"], d1.signal); const q2 = ueberTabellenLesen(s2, ["geo:b"], d2.signal);
    await new Promise((r) => setTimeout(r, 5));
    d1.abort(); expect(s2.aufrufe[0].signal.aborted).toBe(false);
    d2.abort(); expect(s2.aufrufe[0].signal.aborted).toBe(true);
    await expect(q1).rejects.toThrow(); await expect(q2).rejects.toThrow();
  });

  it("⑤ plus de 60 clés → deux appels ; des lectures attendues l'une après l'autre → deux appels", async () => {
    const s = sb(alle);
    const viele = Array.from({ length: 50 }, (_, i) => "geo:v" + i);
    const mehr = Array.from({ length: 20 }, (_, i) => "geo:w" + i);
    const [x, y] = await Promise.all([ueberTabellenLesen(s, viele), ueberTabellenLesen(s, mehr)]);
    expect(s.aufrufe.map((a) => a.keys.length)).toEqual([50, 20]);
    expect(Object.keys(x)).toHaveLength(50); expect(Object.keys(y)).toHaveLength(20);
    const t = sb(alle);
    await ueberTabellenLesen(t, ["geo:a"]); await ueberTabellenLesen(t, ["geo:b"]);
    expect(t.aufrufe).toHaveLength(2);
  });
});
