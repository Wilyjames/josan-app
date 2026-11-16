// ============================================================
//  09.11.2026 · AUDIT-BUSINESS (K4 G32, Bereich 31 #3) — LE MIROIR PART AUSSI
//  QUAND LE DÉPART EST SUBI.
//
//  Avant : seul le départ VOULU (abmelden, AuthGate « SIM5 X14 ») effaçait
//  `spiegel:*` et les valeurs du compte. Après une expiration, un retrait ou un
//  401 (`SIGNED_OUT` de la bibliothèque, `beiSitzungTot` du n°339), le miroir
//  restait sur l'appareil ; après un rechargement, `werteKontoAngleichen`
//  (storage.js) ne connaît plus l'ancien compte (`vorher === null`) et ne
//  l'efface pas : le compte suivant lisait hors ligne la fiche du précédent.
//
//  Ce banc tient les deux branches du départ subi, et vérifie que l'effaceur
//  reste celui de storage.js (une seule autorité, X14) et qu'il épargne
//  `ausstand:*` (une saisie en attente ne s'oublie pas).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { spiegelVergessen } from "../../lib/storage.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");

/** Le corps d'un bloc, de son ouverture jusqu'à l'accolade qui le ferme. */
function block(src, start) {
  const i = src.indexOf(start);
  expect(i, start).toBeGreaterThan(-1);
  const open = src.indexOf("{", i + start.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (tiefe === 0) return src.slice(open, j + 1); }
  }
  throw new Error("bloc non fermé : " + start);
}

describe("G32 · départ subi : le miroir et les valeurs du compte partent", () => {
  it("branche SIGNED_OUT de onAuthStateChange", () => {
    const b = block(SRC, 'if (event === "SIGNED_OUT") {');
    expect(b).toMatch(/spiegelVergessen\(\);/);
    expect(b).toMatch(/kontoWerteVergessen\(\);/);
    expect(b).toMatch(/profilVergessen\(\);/);
  });
  it("beiSitzungTot (premier 401, n°339)", () => {
    const b = block(SRC, "const beiSitzungTot = () => {");
    expect(b).toMatch(/spiegelVergessen\(\);/);
    expect(b).toMatch(/kontoWerteVergessen\(\);/);
  });
  it("le départ voulu garde son effaceur (X14)", () => {
    expect(SRC).toMatch(/absichtFallenLassen\(abmeldungGewollt\); spiegelVergessen\(\); kontoWerteVergessen\(\);/);
  });
  it("une seule autorité : AuthGate importe l'effaceur de storage.js, ne balaie pas lui-même", () => {
    expect(SRC).not.toMatch(/startsWith\(["']spiegel:/);
    expect(SRC).toMatch(/spiegelVergessen[^;\n]*from "\.\/lib\/storage\.js"|from "\.\/lib\/storage\.js"[^\n]*spiegelVergessen|import \{[^}]*spiegelVergessen[^}]*\} from "\.\/lib\/storage\.js"/);
  });
});

describe("G32 · l'effaceur épargne la file des saisies en attente", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it("spiegel:* et spiegelstand:* partent, ausstand:* reste", () => {
    const platte = new Map(Object.entries({
      "spiegel:state:verwaltung": "{}", "spiegelstand:state:verwaltung": "{}",
      "ausstand:schreiben": "[1]", "jg:ui": "x",
    }));
    vi.stubGlobal("localStorage", {
      get length() { return platte.size; },
      key: (i) => [...platte.keys()][i] ?? null,
      getItem: (k) => (platte.has(k) ? platte.get(k) : null),
      setItem: (k, v) => { platte.set(k, String(v)); },
      removeItem: (k) => { platte.delete(k); },
    });
    expect(spiegelVergessen()).toBe(2);
    expect([...platte.keys()].sort()).toEqual(["ausstand:schreiben", "jg:ui"]);
  });
});
