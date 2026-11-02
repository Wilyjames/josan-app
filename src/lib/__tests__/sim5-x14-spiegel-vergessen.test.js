// ============================================================
//  SIM5 · X14 — L'EFFACEUR DU MIROIR APPARTIENT À CELUI QUI L'ÉCRIT.
//
//  ROUTAGE REÇU D'O1 (`ABW-X14-ACCOUNT-01`) : au changement de compte, le
//  miroir du compte précédent restait sur l'appareil. Les préfixes
//  `spiegel:` et `spiegelstand:` ne sont écrits QUE dans `storage.js`, et
//  `storage.js` n'exportait aucune fonction d'oubli. Les balayer depuis la
//  coque ferait d'`AuthGate.jsx` une TROISIÈME autorité sur un nom qui n'en
//  veut qu'une — le défaut exact dont `geraete-schluessel.js` est né.
//
//  CE BANC NE MESURE QUE MA PART : la fonction `spiegelVergessen()`. L'APPEL
//  dans `AuthGate.jsx` est le travail d'O1, et son propre rouge le tient.
//  Les deux parts atterrissent ensemble par la coordination.
//
//  TROIS CHOSES À PROUVER, ET LA TROISIÈME EST CELLE QUI COÛTE :
//   ① après l'oubli, plus aucune clef `spiegel:` ni `spiegelstand:` ;
//   ② `ausstand:*` reste INTACT — doctrine B, une écriture échouée ne
//      s'oublie pas : elle attend le réseau, et l'oublier perdrait la saisie
//      d'un homme sur un chantier ;
//   ③ le balayage se fait sur une COPIE des clefs. `localStorage.key(i)` se
//      décale quand on retire pendant la boucle, et une clef sur deux
//      survivrait — la leçon est déjà écrite dans `storage.js` l.151-157.
//      Le faux magasin ci-dessous se décale POUR DE VRAI, comme le vrai :
//      une implémentation qui retire pendant sa boucle échoue ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { spiegelVergessen } from "../storage.js";

/** Un localStorage qui se comporte comme le vrai : `key(i)` lit un index
 *  VIVANT, donc retirer pendant la boucle décale ce qui suit. */
function platteMit(paare) {
  const platte = new Map(Object.entries(paare));
  vi.stubGlobal("localStorage", {
    get length() { return platte.size; },
    key: (i) => [...platte.keys()][i] ?? null,
    getItem: (k) => (platte.has(k) ? platte.get(k) : null),
    setItem: (k, v) => { platte.set(k, String(v)); },
    removeItem: (k) => { platte.delete(k); },
  });
  return platte;
}

afterEach(() => { vi.unstubAllGlobals(); });

describe("X14 · spiegelVergessen() oublie le miroir, et rien d'autre", () => {
  let platte;
  beforeEach(() => {
    platte = platteMit({
      "spiegel:state:lohn": "{}",
      "spiegel:state:wochen": "{}",
      "spiegel:state:kunden": "{}",
      "spiegelstand:state:lohn": '{"da":true,"v":7}',
      "spiegelstand:state:wochen": '{"da":true,"v":3}',
      "ausstand:schreiben": '[{"key":"state:lohn"}]',
      "ausstand:fremd": "{}",
      "ausstand:papierkorb": "[]",
      "v2:write_to": "zeilen",
      "jg:nur-dieses-geraet": "1",
    });
  });

  it("① plus aucune clef du miroir ne reste", () => {
    spiegelVergessen();
    const reste = [...platte.keys()].filter((k) => k.startsWith("spiegel:") || k.startsWith("spiegelstand:"));
    expect(reste, "le miroir du compte précédent est parti en entier").toEqual([]);
  });

  it("② `ausstand:*` reste intact — doctrine B, une écriture échouée ne s'oublie pas", () => {
    spiegelVergessen();
    expect(platte.get("ausstand:schreiben")).toBe('[{"key":"state:lohn"}]');
    expect(platte.get("ausstand:fremd")).toBe("{}");
    expect(platte.get("ausstand:papierkorb")).toBe("[]");
  });

  it("② bis les décisions propres à l'appareil ne sont pas du miroir", () => {
    spiegelVergessen();
    expect(platte.get("v2:write_to"), "le drapeau d'écriture appartient à l'appareil").toBe("zeilen");
    expect(platte.get("jg:nur-dieses-geraet")).toBe("1");
  });

  it("③ le balayage tient sur un magasin qui se décale pendant qu'on retire", () => {
    // Cinq clefs de miroir d'affilée : une boucle qui retire sur l'index vivant
    // n'en verrait qu'une sur deux. On compte ce qui reste, pas ce qu'on croit.
    platte = platteMit(Object.fromEntries([
      ...Array.from({ length: 5 }, (_, i) => [`spiegel:state:a${i}`, "{}"]),
      ...Array.from({ length: 5 }, (_, i) => [`spiegelstand:state:a${i}`, "{}"]),
      ["ausstand:schreiben", "[]"],
    ]));
    spiegelVergessen();
    expect([...platte.keys()], "il ne doit rester QUE la file").toEqual(["ausstand:schreiben"]);
  });

  it("④ sans disque, elle ne lève pas — un appareil sans localStorage se déconnecte quand même", () => {
    vi.unstubAllGlobals();
    vi.stubGlobal("localStorage", undefined);
    expect(() => spiegelVergessen()).not.toThrow();
  });

  it("⑤ un magasin vide ne fabrique rien", () => {
    platte = platteMit({});
    expect(() => spiegelVergessen()).not.toThrow();
    expect([...platte.keys()]).toEqual([]);
  });
});
