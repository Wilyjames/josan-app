// dualSchreiben() — ROLLBACK 24.07 : le miroir vers les tables est COUPÉ par
// défaut (« tout revient centraliser comme avant le demenagement »). Le KV est
// de nouveau l'unique magasin ; réactivation volontaire par v2:write_to=tables.
import { describe, it, expect, afterEach } from "vitest";
import { dualSchreiben, setDemo } from "../storage.js";

afterEach(() => {
  setDemo(false);
  delete globalThis.localStorage;
  delete globalThis.window;
});

describe("dualSchreiben (miroir tables COUPÉ par défaut — rollback 24.07)", () => {
  it("hors mode équipe (pas de window.storage) → false", () => {
    expect(dualSchreiben()).toBe(false);
  });
  it("mode équipe SANS drapeau → false : plus de miroir, tout reste dans le KV", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    expect(dualSchreiben()).toBe(false);
  });
  it("réactivation volontaire v2:write_to=tables → true", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: (k) => (k === "v2:write_to" ? "tables" : null), setItem: () => {} };
    expect(dualSchreiben()).toBe(true);
  });
  it("ancienne valeur v2:write_to=kv → false (rien ne se réactive par accident)", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: (k) => (k === "v2:write_to" ? "kv" : null), setItem: () => {} };
    expect(dualSchreiben()).toBe(false);
  });
  it("mode démo → false, même avec le drapeau", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: () => "tables", setItem: () => {} };
    setDemo(true);
    expect(dualSchreiben()).toBe(false);
  });
});

// ============================================================
//  Écho de nos propres écritures (correctif SAISIE 24.07)
//  le propriétaire : « quand on ecrit par exemple le nom d un chantier ou son adresse
//  ca beugue..les ecriture beugent ».
//  Cause : le temps réel renvoie NOS PROPRES écritures ; l'app relisait alors
//  le serveur et remplaçait l'écran par la version d'AVANT les dernières
//  frappes (pas encore sauvegardées) → les caractères sautaient.
// ============================================================
describe("istEigeneSchreibung — ne pas se laisser écraser par son propre écho", () => {
  it("une clé jamais écrite n'est pas un écho", async () => {
    const { istEigeneSchreibung } = await import("../storage.js");
    expect(istEigeneSchreibung("plan:week:jamais")).toBe(false);
  });

  it("une clé qu'on vient d'écrire EST reconnue comme notre écho", async () => {
    const { sSet, istEigeneSchreibung, setDemo: sd } = await import("../storage.js");
    sd(true); // écriture en mémoire, sans réseau
    await sSet("plan:week:KW30", { tag: "KW30" });
    expect(istEigeneSchreibung("plan:week:KW30")).toBe(true);
    sd(false);
  });

  it("hors de la fenêtre, l'écho n'est plus ignoré (une modif d'un collègue passe)", async () => {
    const { sSet, istEigeneSchreibung, setDemo: sd } = await import("../storage.js");
    sd(true);
    await sSet("plan:week:KW31", { tag: "KW31" });
    // fenêtre de 0 ms = tout est déjà « ancien »
    expect(istEigeneSchreibung("plan:week:KW31", 0)).toBe(false);
    sd(false);
  });
});
