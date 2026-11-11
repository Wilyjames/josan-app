// ============================================================
//  t-mateam · PR-ma-c-02 (M2.p-ma-c, MAJEUR, collisions) — Team › Chat Disposition, « Senden ».
//  Vu : sur refus de state:msgs (409 : la Dispo a écrit/lu dans la seconde, ou un second appareil),
//  le champ était DÉJÀ vidé et « Gesendet » dit, puis « NICHT gespeichert » : texte perdu, deux phrases contraires.
//  La règle (W1-f « Plan senden », TeamFil brouillonNachSenden) : champ vidé et « Gesendet » SEULEMENT après
//  un verdict favorable ; refus → le texte reste. Un double toucher n'envoie qu'une fois.
//  ① refus (false) : ok=false, aucun « nachher » (champ gardé, pas de toast) ;
//  ② accepté (true) ou hôte sans verdict (undefined, palette/banc) : nachher une fois ;
//  ③ un second appel pendant l'attente est refusé (verrou), puis le verrou lâche ;
//  ④ une écriture qui lève : traitée comme un refus, le verrou lâche ;
//  ⑤ DispoFaden passe par dispoSenden et ne vide plus le champ avant le verdict.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dispoSenden } from "../dispoFaden.js";

const n = { id: "x1", text: "Hallo" };

describe("PR-ma-c-02 · le verdict de l'écriture décide du champ et du toast", () => {
  it("① refus : le texte reste, pas de « Gesendet »", async () => {
    let nach = 0; const sperre = { current: false };
    const ok = await dispoSenden({ n, setMsgs: () => Promise.resolve(false), sperre, nachher: () => { nach++; } });
    expect(ok).toBe(false); expect(nach).toBe(0); expect(sperre.current).toBe(false);
  });
  it("② accepté, ou hôte sans verdict : vidé et dit une fois", async () => {
    for (const v of [true, undefined]) {
      let nach = 0; const sperre = { current: false };
      const ok = await dispoSenden({ n, setMsgs: () => v, sperre, nachher: () => { nach++; } });
      expect(ok, String(v)).toBe(true); expect(nach).toBe(1);
    }
  });
  it("③ double toucher pendant l'attente : un seul envoi", async () => {
    let aufrufe = 0, loesen; const sperre = { current: false };
    const setMsgs = () => { aufrufe++; return new Promise((r) => { loesen = r; }); };
    const a = dispoSenden({ n, setMsgs, sperre, nachher: () => {} });
    const b = await dispoSenden({ n, setMsgs, sperre, nachher: () => {} });
    expect(b).toBe(false); expect(aufrufe).toBe(1);
    loesen(true); expect(await a).toBe(true); expect(sperre.current).toBe(false);
  });
  it("④ une écriture qui lève : refus, verrou lâché", async () => {
    let nach = 0; const sperre = { current: false };
    const ok = await dispoSenden({ n, setMsgs: () => Promise.reject(new Error("net")), sperre, nachher: () => { nach++; } });
    expect(ok).toBe(false); expect(nach).toBe(0); expect(sperre.current).toBe(false);
  });
  it("⑤ DispoFaden attend le verdict avant de vider le champ", () => {
    const q = readFileSync(fileURLToPath(new URL("../DispoFaden.jsx", import.meta.url)), "utf8");
    const s = q.slice(q.search(/const senden = (async )?\(/), q.indexOf("const antworten"));
    expect(s).toContain("await dispoSenden(");
    expect(s).not.toMatch(/setMsgs\(\(p\) => \[\.\.\.\(p \|\| \[\]\), n\]\);\s*\n\s*setTxt\(""\)/);
  });
});
