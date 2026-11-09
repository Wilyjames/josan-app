// ============================================================
//  ④ (A, ak5u, 09.11.2026) : « removeChild — not a child » en 412.
//  Cause mesurée ($SC/repro4/qm.mjs) : sans toucher aux fichiers, 0 erreur ;
//  un fichier importé par main.jsx modifié pendant la visite → le HMR rejoue
//  main.jsx → createRoot() deux fois sur #root → removeChild.
//  ① un second appel rend la MÊME racine (createRoot une seule fois) ;
//  ② deux conteneurs, deux racines ; pas de conteneur : une erreur dite ;
//  ③ main.jsx passe par eineWurzel et n'appelle plus createRoot lui-même ;
//  ④ le second appel (HMR) recharge la page en dev : `nochmal` une fois, jamais au premier.
//  Mutant : eineWurzel sans la garde (erzeugen à chaque appel) → ① ROUGE.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { eineWurzel } from "../../lib/eineWurzel.js";

describe("④ une seule racine React par conteneur", () => {
  it("① deux appels sur #root : une racine, createRoot une fois", () => {
    const el = {};
    const erzeugen = vi.fn(() => ({ render: () => {} }));
    const a = eineWurzel(el, erzeugen);
    const b = eineWurzel(el, erzeugen);
    expect(b).toBe(a);
    expect(erzeugen).toHaveBeenCalledTimes(1);
  });
  it("② deux conteneurs, deux racines ; sans conteneur, une erreur dite", () => {
    const erzeugen = vi.fn(() => ({}));
    expect(eineWurzel({}, erzeugen)).not.toBe(eineWurzel({}, erzeugen));
    expect(erzeugen).toHaveBeenCalledTimes(2);
    expect(() => eineWurzel(null, erzeugen)).toThrow(/conteneur absent/);
  });
  it("③ main.jsx passe par eineWurzel, sans createRoot direct", () => {
    const src = readFileSync(new URL("../../main.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/eineWurzel\(document\.getElementById\("root"\), undefined, import\.meta\.hot \? \(\) => location\.reload\(\) : null\)\.render\(/);
    expect(src).not.toMatch(/createRoot\s*\(/);
  });
  it("④ second appel : nochmal() une fois ; premier appel : jamais", () => {
    const el = {};
    const nochmal = vi.fn();
    eineWurzel(el, () => ({}), nochmal);
    expect(nochmal).not.toHaveBeenCalled();
    eineWurzel(el, () => ({}), nochmal);
    expect(nochmal).toHaveBeenCalledTimes(1);
  });
});
