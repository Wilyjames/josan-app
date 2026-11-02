// ============================================================
//  DÉFAUT n°361 — LA PAGE SURVIT À LA BASCULE D'UN DÉPLOIEMENT.
//
//  File v6, l.254, mesurée le 22.08 : 45 erreurs console au premier
//  rechargement suivant un deploy — le shell ouvert demandait les
//  chunks de l'ANCIEN build, le serveur répondait index.html
//  (text/html), le navigateur refusait le module. UN rechargement de
//  plus effaçait tout ; l'utilisateur n'avait aucun moyen de le savoir.
//
//  INSTRUIT AVANT D'ÉCRIRE (règle l.254 : « mesurer d'abord ce que la
//  maison prévoit déjà ») : le SW refuse de cacher la réponse
//  fourvoyée mais la sert ; aucune bannière, aucun repli nulle part.
//  Vite émet `vite:preloadError` : c'est le fait exact.
//
//  LA RÈGLE : recharger UNE fois — jamais deux dans la même minute,
//  sinon une vraie panne serveur ferait tourner la page en boucle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sollNeuLaden, installiereChunkNeuladung, NEULADUNG_SPERRE_MS } from "../neuladung.js";

const MAIN = readFileSync(new URL("../../main.jsx", import.meta.url), "utf8");

describe("n°361 · UNIT — la décision pure du rechargement", () => {
  it("① jamais tenté → on recharge", () => {
    expect(sollNeuLaden(0, Date.now())).toBe(true);
    expect(sollNeuLaden(null, Date.now())).toBe(true);
  });

  it("② tenté à l'instant → on ne boucle PAS (la vraie panne reste visible)", () => {
    const jetzt = Date.now();
    expect(sollNeuLaden(jetzt - 5000, jetzt)).toBe(false);
    expect(sollNeuLaden(jetzt - NEULADUNG_SPERRE_MS + 1, jetzt)).toBe(false);
  });

  it("③ la fenêtre passée → un nouvel essai a le droit d'exister", () => {
    const jetzt = Date.now();
    expect(sollNeuLaden(jetzt - NEULADUNG_SPERRE_MS, jetzt)).toBe(true);
  });

  it("④ le brancheur recharge au premier échec, se tait au second", () => {
    const geladen = [];
    const lager = new Map();
    const handlers = {};
    const fenster = {
      addEventListener: (typ, fn) => { handlers[typ] = fn; },
      location: { reload: () => geladen.push(1) },
    };
    installiereChunkNeuladung({ fenster,
      speicher: { getItem: (k) => lager.get(k), setItem: (k, v) => lager.set(k, v) } });
    expect(typeof handlers["vite:preloadError"]).toBe("function");
    const verhindert = [];
    handlers["vite:preloadError"]({ preventDefault: () => verhindert.push(1) });
    expect(geladen, "premier échec : rechargement").toHaveLength(1);
    expect(verhindert, "l'erreur est neutralisée — le rechargement EST la réponse").toHaveLength(1);
    handlers["vite:preloadError"]({ preventDefault: () => verhindert.push(1) });
    expect(geladen, "second échec dans la minute : on ne boucle pas").toHaveLength(1);
  });

  it("⑤ stockage bloqué (navigation privée) → on recharge quand même, sans casser", () => {
    const geladen = [];
    const handlers = {};
    const fenster = {
      addEventListener: (typ, fn) => { handlers[typ] = fn; },
      location: { reload: () => geladen.push(1) },
    };
    installiereChunkNeuladung({ fenster,
      speicher: { getItem: () => { throw new Error("bloqué"); }, setItem: () => { throw new Error("bloqué"); } } });
    expect(() => handlers["vite:preloadError"]({ preventDefault: () => {} })).not.toThrow();
    expect(geladen).toHaveLength(1);
  });
});

describe("n°361 · KETTE — le point d'entrée branche la règle", () => {
  it("⑥ main.jsx installe le repli en production", () => {
    expect(MAIN).toContain('import { installiereChunkNeuladung } from "./lib/neuladung.js"');
    expect(MAIN).toMatch(/if \(import\.meta\.env\.PROD\) installiereChunkNeuladung\(\);/);
  });

  it("⑦ le Service Worker garde son refus de cacher la réponse fourvoyée — l'autre moitié de la défense", () => {
    const SW = readFileSync(new URL("../../../public/sw.js", import.meta.url), "utf8");
    expect(SW).toContain("const fehlgeleitet = istSkript && /text\\/html/i.test(typ);");
    expect(SW).toContain("if (!fehlgeleitet) {");
  });
});
