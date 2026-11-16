// ============================================================
//  t-mateam · revue en profondeur (11.11, collisions) — canal SAKRA : deux Entrée rapides envoyaient DEUX messages.
//  Cause : SakraSchirm ne fermait l'envoi que par l'état « laeuft » (posé au rendu suivant) et kanalRepository.senden
//  n'a pas de clé d'idempotence (ln/hooks.js, hors poste : signalé).
//  ① deux appels pendant la même attente : un envoi ; ② le verrou lâche après la réponse et après une erreur (qui remonte) ;
//  ③ SakraSchirm passe par einmalSenden avec une ref.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { einmalSenden } from "../sendeSperre.js";

describe("SAKRA · un envoi à la fois", () => {
  it("① double toucher : un envoi", async () => {
    let n = 0, los; const sperre = { current: false };
    const fn = () => { n++; return new Promise((r) => { los = r; }); };
    const a = einmalSenden(sperre, fn); const b = await einmalSenden(sperre, fn);
    expect(b).toBe(false); expect(n).toBe(1); los(); expect(await a).toBe(true);
  });
  it("② le verrou lâche, l'erreur remonte", async () => {
    const sperre = { current: false };
    await expect(einmalSenden(sperre, async () => { throw new Error("net"); })).rejects.toThrow("net");
    expect(sperre.current).toBe(false);
    expect(await einmalSenden(sperre, async () => {})).toBe(true);
  });
  it("③ SakraSchirm l'emploie", () => {
    const q = readFileSync(fileURLToPath(new URL("../MaTeamUnterSchirm.jsx", import.meta.url)), "utf8");
    const s = q.slice(q.indexOf("function SakraSchirm"), q.indexOf("function BrettSchirm"));
    expect(s).toMatch(/const sendetRef = useRef\(false\);/);
    expect(s).toMatch(/await einmalSenden\(sendetRef, /);
  });
});
