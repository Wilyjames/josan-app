// backendFuer() — levier de bascule LECTURE (24.07). Priorité :
//   1. localStorage v2:read_from (recette LOCALE, ce navigateur seul)
//   2. app_config read_from (décision d'ÉQUIPE, System-Health / migration)
//   3. 'kv' par défaut.
// La règle décisive : un domaine JAMAIS basculé doit rester sur 'kv' — une
// erreur ici renverrait des listes vides à toute l'équipe.
import { describe, it, expect, afterEach, vi } from "vitest";
import { setDemo } from "../../lib/storage.js";

// Le module met en cache la config d'équipe → réimport frais à chaque test.
async function frisch() {
  vi.resetModules();
  return (await import("../backendFlag.js")).backendFuer;
}

afterEach(() => {
  setDemo(false);
  delete globalThis.localStorage;
  delete globalThis.window;
});

describe("backendFuer — priorité des sources", () => {
  it("sans rien → 'kv' (défaut sûr)", async () => {
    const backendFuer = await frisch();
    expect(backendFuer("planung")).toBe("kv");
    expect(backendFuer("notifications")).toBe("kv");
  });

  // ROLLBACK 24.07 : la recette est finie. Un navigateur ayant gardé le drapeau
  // continuait de LIRE les tables — qui ne reçoivent plus rien : cloche vide,
  // workflow figé, AUCUNE erreur en console. Le drapeau est donc effacé au
  // démarrage : c'est le correctif de « rien ne fonctionne plus ».
  it("drapeau de recette 'tables' → purgé au démarrage, retour au kv", async () => {
    let wert = "tables";
    const entfernt = [];
    globalThis.localStorage = {
      getItem: () => wert,
      setItem: () => {},
      removeItem: (k) => { entfernt.push(k); wert = null; },
    };
    const backendFuer = await frisch();
    expect(backendFuer("planung")).toBe("kv");
    expect(backendFuer("chat")).toBe("kv");
    expect(entfernt).toContain("v2:read_from");
  });

  it("localStorage 'kv' força le repli même si l'équipe est en tables", async () => {
    globalThis.localStorage = { getItem: () => "kv", setItem: () => {} };
    const backendFuer = await frisch();
    expect(backendFuer("chat")).toBe("kv");
  });

  it("valeur localStorage inconnue → ignorée, repli 'kv'", async () => {
    globalThis.localStorage = { getItem: () => "bidon", setItem: () => {} };
    const backendFuer = await frisch();
    expect(backendFuer("planung")).toBe("kv");
  });

  it("localStorage indisponible (accès qui lève) → 'kv', jamais d'exception", async () => {
    globalThis.localStorage = { getItem: () => { throw new Error("SecurityError"); } };
    const backendFuer = await frisch();
    expect(() => backendFuer("planung")).not.toThrow();
    expect(backendFuer("planung")).toBe("kv");
  });

  it("mode démo → 'kv' : le banc de recette ne tape jamais les tables", async () => {
    setDemo(true);
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    const backendFuer = await frisch();
    expect(backendFuer("planung")).toBe("kv");
  });

  it("hors mode équipe (pas de window.storage) → 'kv' sans charger app_config", async () => {
    const backendFuer = await frisch();
    expect(backendFuer("chat")).toBe("kv");
  });
});
