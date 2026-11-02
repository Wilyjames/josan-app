// 30.09.2026 — défaut C8 relevé par la fenêtre « Datencenter-Konzept
// Anpassung » : `quellen()` du repository lisait `state:dokumentationen` et
// `state:dokumente`, mais QUELL_KEYS (hooks.js) ne les nommait pas. Une
// écriture sur l'une d'elles ne rafraîchissait donc pas le centre : un PDF
// tiré, un retour signé ou un livre de bord n'apparaissait qu'au rechargement,
// contre la clause (20) du Wortlaut du 24.07 (« dynamique et synchrone avec
// toute l'application »).
//
// Ce banc lit les DEUX sources et exige que chaque clé KV lue par `quellen()`
// figure dans QUELL_KEYS. Il ne joue pas l'écran (un banc n'est pas un
// navigateur) ; il empêche la dérive de revenir.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (rel) => readFileSync(path.resolve(HIER, rel), "utf8");

const hooks = lies("../hooks.js");
const repo = lies("../repository.js");

/** QUELL_KEYS tel qu'écrit dans hooks.js : on le lit dans le texte pour ne
 *  pas monter les hooks React (useQuery, storage) dans un banc de source. */
function quellKeys() {
  const m = hooks.match(/const QUELL_KEYS = \[([\s\S]*?)\];/);
  if (!m) throw new Error("QUELL_KEYS introuvable dans hooks.js");
  return Array.from(m[1].matchAll(/"([a-z]+:[a-z_]+)"/g), (x) => x[1]);
}

/** Les clés que `quellen()` lit : littéraux `sGet("state:…"` plus les
 *  constantes importées (LN_KEY, FUELREQ_KEY, FUHRPARK_KEY, STAMMDATEN_KEY),
 *  dont la valeur est connue et fixée ici. */
const KONSTANTEN = {
  LN_KEY: "state:ln",
  FUELREQ_KEY: "state:fuelreq",
  FUHRPARK_KEY: "state:fuhrpark",
  STAMMDATEN_KEY: "app:stammdaten",
};
function gelesen() {
  const start = repo.indexOf("async quellen(");
  if (start < 0) throw new Error("quellen() introuvable dans repository.js");
  // La fonction s'arrête à la première méthode suivante du même objet.
  const rest = repo.slice(start + 1);
  // 01.10.2026 : deux espaces littéraux dans un motif se lisent mal et l'outil
  // de lint les refuse (no-regex-spaces). La quantité s'écrit, et le motif ne
  // change pas d'un caractère.
  const ende = rest.search(/\n {2}(?:async )?[a-zA-Z_]+\s*\([^)]*\)\s*\{/);
  const corps = ende > 0 ? rest.slice(0, ende) : rest;
  const lit = Array.from(corps.matchAll(/sGet\(\s*"([a-z]+:[a-z_]+)"/g), (x) => x[1]);
  const konst = Array.from(corps.matchAll(/sGet\(\s*([A-Z_]+_KEY)\b/g), (x) => x[1]);
  return { lit, konst };
}

describe("QUELL_KEYS couvre chaque source lue par quellen() (défaut C8)", () => {
  const keys = quellKeys();
  const { lit, konst } = gelesen();

  it("le banc voit bien une liste et des lectures (témoin positif)", () => {
    expect(keys.length).toBeGreaterThan(10);
    expect(lit.length).toBeGreaterThan(5);
    expect(konst.length).toBeGreaterThan(0);
  });

  it("les deux clés du défaut C8 sont nommées", () => {
    expect(keys).toContain("state:dokumentationen");
    expect(keys).toContain("state:dokumente");
  });

  it("chaque littéral state:… lu par quellen() figure dans QUELL_KEYS", () => {
    const fehlen = Array.from(new Set(lit)).filter((k) => !keys.includes(k));
    expect(fehlen).toEqual([]);
  });

  it("chaque constante *_KEY lue par quellen() figure dans QUELL_KEYS", () => {
    const unbekannt = konst.filter((k) => !(k in KONSTANTEN));
    expect(unbekannt).toEqual([]);
    const fehlen = konst.map((k) => KONSTANTEN[k]).filter((v) => !keys.includes(v));
    expect(fehlen).toEqual([]);
  });
});
