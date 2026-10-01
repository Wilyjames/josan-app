// ============================================================
//  01.10.2026 · clause 301 ① — `seriellesRepository` APPREND À RENDRE UN REFUS.
//
//  BANC DE COMPORTEMENT SUR LE WRAPPER SEUL (aucun écran, aucun navigateur).
//
//  Ce qu'il tient : l'option `verweigert(grund)` est FACULTATIVE. Fournie, le
//  refus de la garde rend SA valeur et le geste ne s'exécute pas. Absente, le
//  wrapper se conduit comme avant la clause, au caractère près : le refus
//  rejette une `Error` nue dont le message est EXACTEMENT celui de la garde.
//  C'est ce second point que la clause exige qu'un banc mesure : tous les
//  autres magasins passent leur garde sans `verweigert`, et aucun ne doit
//  changer.
//
//  Mutant montré au rapport de B1 : faire rendre `{ refus }` même sans
//  `verweigert` (repli par défaut) fait tomber ② et ⑤ ; supprimer le
//  `return verweigert(fehler)` fait tomber ③.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, seriellesRepository } from "../storage.js";

const NEIN = "Keine Berechtigung: Rolle „Statistiker“ darf im Bereich „Dateien“ nicht schreiben";

function welt({ verbot = new Set(), mitVerweigert = false } = {}) {
  const gerufen = [];
  const roh = {
    async liste() { gerufen.push("liste"); return ["a"]; },
    async schreiben(x) { gerufen.push("schreiben"); return { ok: x }; },
    synchron(x) { gerufen.push("synchron"); return x * 2; },
    konstante: 42,
  };
  const wache = (porte) => (verbot.has(porte) ? NEIN : null);
  const empfangen = [];
  const opt = { nurLesen: ["liste"], wache };
  if (mitVerweigert) opt.verweigert = (grund) => { empfangen.push(grund); return { refus: { code: "keine_berechtigung", grund } }; };
  return { repo: seriellesRepository("state:banc-verweigert", roh, opt), gerufen, empfangen };
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

describe("seriellesRepository · verweigert(grund), l'option de la clause 301", () => {
  it("① garde muette : le geste passe et rend sa valeur, avec ou sans l'option", async () => {
    for (const mitVerweigert of [false, true]) {
      const { repo, gerufen } = welt({ mitVerweigert });
      expect(await repo.schreiben(7)).toEqual({ ok: 7 });
      expect(await repo.synchron(4)).toBe(8);
      expect(gerufen).toEqual(["schreiben", "synchron"]);
    }
  });

  it("② SANS l'option, le refus REJETTE une Error nue au message exact de la garde, et rien ne s'exécute", async () => {
    const { repo, gerufen } = welt({ verbot: new Set(["schreiben", "synchron"]) });
    let fehler = null;
    try { await repo.schreiben(7); } catch (e) { fehler = e; }
    expect(fehler, "sans verweigert, un refus doit lever comme avant la clause").not.toBeNull();
    expect(fehler.constructor).toBe(Error);
    expect(fehler.message).toBe(NEIN);
    // Une porte SYNCHRONE passe aussi par la file : elle rejette, elle ne lève
    // pas sur place — c'était déjà le cas, la clause n'y touche pas.
    await expect(repo.synchron(4)).rejects.toThrow(NEIN);
    expect(gerufen, "le geste refusé ne doit jamais s'exécuter").toEqual([]);
  });

  it("③ AVEC l'option, le refus REND la valeur de verweigert, qui reçoit le message exact ; rien ne s'exécute", async () => {
    const { repo, gerufen, empfangen } = welt({ verbot: new Set(["schreiben"]), mitVerweigert: true });
    const r = await repo.schreiben(7);
    expect(r).toEqual({ refus: { code: "keine_berechtigung", grund: NEIN } });
    expect(empfangen).toEqual([NEIN]);
    expect(gerufen).toEqual([]);
    // Une porte que la garde laisse passer, sur le même magasin, s'exécute.
    expect(await repo.synchron(3)).toBe(6);
  });

  it("④ les lectures et les valeurs ne sont jamais gardées, option ou non", async () => {
    for (const mitVerweigert of [false, true]) {
      const { repo, empfangen } = welt({ verbot: new Set(["liste"]), mitVerweigert });
      expect(await repo.liste()).toEqual(["a"]);
      expect(repo.konstante).toBe(42);
      expect(empfangen).toEqual([]);
    }
  });

  it("⑤ verweigert absent, null ou undefined : même conduite, le refus lève", async () => {
    for (const verweigert of [undefined, null]) {
      const repo = seriellesRepository("state:banc-verweigert", { async x() { return 1; } },
        { wache: () => NEIN, verweigert });
      await expect(repo.x()).rejects.toThrow(NEIN);
    }
  });

  it("⑥ une option qui n'est pas une fonction est refusée À LA CONSTRUCTION, et nomme la clé", () => {
    expect(() => seriellesRepository("state:banc-verweigert", { async x() {} },
      { wache: () => NEIN, verweigert: { refus: true } })).toThrow(/verweigert.*state:banc-verweigert/);
  });
});
