// ============================================================
//  R3.4 · PERF P5a (27.10.2026) — LE NAVIGATEUR ANNONCE À LA PORTE CE
//  QU'IL TIENT DÉJÀ (kvTabellenLesen.js + 20261029160300).
//   ① 1re lecture : la porte d'avant ; 2e : la porte versionnée avec la
//     version tenue, « unveraendert » → la valeur gardée, même forme qu'avant
//     (ROUGE SANS LE CORRECTIF : aucun appel versionné) ;
//   ② la version a bougé : la ligne entière revient et remplace le tampon ;
//   ③ la part (eigen) ne se garde jamais : relue par la porte d'avant ;
//   ④ porte versionnée absente : la porte d'avant dans le MÊME appel, puis
//     plus jamais demandée ;
//   ⑤ changement de compte : le tampon est vidé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { ueberTabellenLesen, tuerKontoSetzen, _fuerBankZuruecksetzen } from "../../data/kvTabellenLesen.js";

let konto = "konto-a";
function sb(antwort) {
  const aufrufe = [];
  return {
    aufrufe,
    rpc: (name, args) => {
      aufrufe.push({ name, keys: args.p_keys, versionen: args.p_versionen || null });
      const p = Promise.resolve(antwort(name, args));
      return { abortSignal: () => p, then: (a, b) => p.then(a, b) };
    },
  };
}
const stand = { "state:fuelreq": 5, "state:conf2": 9 };
const tuer = (name, args) => {
  if (name === "kv_tabellen_lesen_versioniert") {
    return { data: args.p_keys.map((k, i) => (args.p_versionen[i] === stand[k]
      ? { key: k, value: null, version: stand[k], da: true, quelle: "unveraendert", abweichung: null }
      : { key: k, value: JSON.stringify({ k, v: stand[k] }), version: stand[k], da: true, quelle: "tabellen", abweichung: null })), error: null };
  }
  return { data: args.p_keys.map((k) => ({ key: k, value: JSON.stringify({ k, v: stand[k] }), version: stand[k], da: true, quelle: "tabellen", abweichung: null })), error: null };
};

beforeEach(() => { _fuerBankZuruecksetzen(); konto = "konto-a"; tuerKontoSetzen(() => konto); stand["state:fuelreq"] = 5; stand["state:conf2"] = 9; });

describe("R3.4 P5a · la porte versionnée côté client", () => {
  it("① 2e lecture : versions annoncées, valeur gardée, même forme", async () => {
    const s = sb(tuer);
    const a = await ueberTabellenLesen(s, ["state:fuelreq", "state:conf2"]);
    const b = await ueberTabellenLesen(s, ["state:fuelreq", "state:conf2"]);
    expect(s.aufrufe.map((x) => x.name)).toEqual(["kv_tabellen_lesen", "kv_tabellen_lesen_versioniert"]);
    expect(s.aufrufe[1].versionen).toEqual([5, 9]);
    expect(b).toEqual(a);
    expect(b["state:fuelreq"]).toEqual({ value: JSON.stringify({ k: "state:fuelreq", v: 5 }), version: 5, da: true, eigen: false });
  });

  it("② la version a bougé : la nouvelle valeur remplace le tampon", async () => {
    const s = sb(tuer);
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    stand["state:fuelreq"] = 6;
    const b = await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(JSON.parse(b["state:fuelreq"].value).v).toBe(6);
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(s.aufrufe[2].versionen).toEqual([6]);
  });

  it("③ la part (eigen) ne se garde pas", async () => {
    const s = sb((name, args) => ({ data: args.p_keys.map((k) => ({ key: k, value: "{\"eigen\":1}", version: 2, da: true, quelle: "eigen" })), error: null }));
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(s.aufrufe.map((x) => x.name)).toEqual(["kv_tabellen_lesen", "kv_tabellen_lesen"]);
  });

  it("④ porte versionnée absente : la porte d'avant dans le même appel, puis plus jamais demandée", async () => {
    const s = sb((name, args) => (name === "kv_tabellen_lesen_versioniert"
      ? { data: null, error: { code: "PGRST202", message: "nope" }, status: 404 } : tuer(name, args)));
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    const b = await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(JSON.parse(b["state:fuelreq"].value).v).toBe(5);
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(s.aufrufe.map((x) => x.name)).toEqual(["kv_tabellen_lesen", "kv_tabellen_lesen_versioniert", "kv_tabellen_lesen", "kv_tabellen_lesen"]);
  });

  it("⑤ changement de compte : tampon vidé", async () => {
    const s = sb(tuer);
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    konto = "konto-b";
    await ueberTabellenLesen(s, ["state:fuelreq"]);
    expect(s.aufrufe.map((x) => x.name)).toEqual(["kv_tabellen_lesen", "kv_tabellen_lesen"]);
  });
});
