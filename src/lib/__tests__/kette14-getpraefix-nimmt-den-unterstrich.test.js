// ============================================================
//  08.10.2026 · chaîne 14 : LA PORTE PAR PRÉFIXE REFUSAIT SA PROPRE FAMILLE.
//
//  `window.storage.getPraefix` (src/supabase.js, clause 480) refusait tout
//  préfixe portant `_`, joker de `like`. La seule famille qu'elle sert
//  s'appelle `state:eventlog_archiv_tag_` : en production, chaque appel
//  levait, la sauvegarde et la sortie d'usine étaient refusées, et le Verlauf
//  perdait toute entrée archivée depuis le déploiement. Les bancs de la
//  clause 480 ne le voyaient pas : leurs doublures de `window.storage` ne
//  portent pas la garde du vrai backend.
//
//  Ce banc joue le VRAI corps de la méthode, lu dans supabase.js, contre un
//  client PostgREST de papier qui applique `like` comme PostgreSQL (le
//  souligné accepte n'importe quel caractère). Il prouve trois choses : la
//  famille réelle passe, un voisin que le joker attraperait est écarté, et le
//  plafond se juge sur ce que le serveur a rendu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SUPA = readFileSync(fileURLToPath(new URL("../../supabase.js", import.meta.url)), "utf8");

/** Le corps de `getPraefix`, tel qu'il part dans le paquet. */
function porteBauen({ zeilenDesServers, max = 20000 }) {
  const m = SUPA.match(/async getPraefix\(praefix\) \{([\s\S]*?)\n {2}\},/);
  if (!m) throw new Error("getPraefix introuvable dans supabase.js");
  const gesehen = { muster: null };
  const likeAlsRegex = (muster) => new RegExp("^" + muster
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$");
  const supabase = {
    from: () => {
      const q = { muster: null, grenze: Infinity };
      const kette = {
        select: () => kette,
        like: (_spalte, muster) => { q.muster = muster; gesehen.muster = muster; return kette; },
        order: () => kette,
        limit: (n) => {
          q.grenze = n;
          const re = likeAlsRegex(q.muster);
          const data = zeilenDesServers.filter((z) => re.test(z.key))
            .sort((a, b) => (a.key < b.key ? -1 : 1)).slice(0, q.grenze);
          return Promise.resolve({ data, error: null, status: 200 });
        },
      };
      return kette;
    },
  };
  const mitStatus = (e) => e;
  const window = { storage: { PRAEFIX_MAX: max } };
  // 13.10.2026 (relevé n°99) : l'adaptateur de `supabase.js` porte désormais un
  // NOM, et lit son propre plafond par ce nom au lieu de passer par
  // `window.storage` — qui peut appartenir à quelqu'un d'autre depuis que la
  // garde existe. Cette porte lit la vraie source : elle suit le nom.
  const SUPABASE_SPEICHER = window.storage;
  const fn = new Function("supabase", "mitStatus", "window", "SUPABASE_SPEICHER",
    "return async function getPraefix(praefix) {" + m[1] + "\n};");
  return { getPraefix: fn(supabase, mitStatus, window, SUPABASE_SPEICHER), gesehen };
}

const P = "state:eventlog_archiv_tag_";

describe("chaîne 14 · getPraefix accepte le souligné de sa propre famille", () => {
  it("la famille réelle passe, triée, et rien qu elle", async () => {
    const { getPraefix } = porteBauen({ zeilenDesServers: [
      { key: P + "2026-10-09", value: [{ id: "b" }] },
      { key: P + "2026-10-08", value: [{ id: "a" }] },
      // attrapé par le joker `_` de like, hors de la famille : à écarter
      { key: "state:eventlogXarchivYtagZ2026-10-08", value: [{ id: "intrus" }] },
      { key: "state:eventlog_archiv_stand", value: { anzahl: 2 } },
      { key: "state:eventlog_archiv", value: [] },
    ] });
    const r = await getPraefix(P);
    expect(r.zeilen.map((z) => z.key)).toEqual([P + "2026-10-08", P + "2026-10-09"]);
    expect(r.abgeschnitten).toBe(false);
  });

  it("le plafond se juge sur ce que le serveur a rendu, avant le filtre", async () => {
    const { getPraefix } = porteBauen({ max: 2, zeilenDesServers: [
      { key: P + "2026-10-08", value: [] },
      { key: "state:eventlogXarchivYtagZ1", value: [] },
      { key: P + "2026-10-09", value: [] },
    ] });
    const r = await getPraefix(P);
    expect(r.abgeschnitten, "deux lignes rendues sur un plafond de deux : coupé").toBe(true);
  });

  it("% et * restent refusés, un préfixe vide aussi", async () => {
    const { getPraefix } = porteBauen({ zeilenDesServers: [] });
    await expect(getPraefix("state:%")).rejects.toThrow(/joker/);
    await expect(getPraefix("state:*")).rejects.toThrow(/joker/);
    await expect(getPraefix("")).rejects.toThrow(/vide/);
  });
});
