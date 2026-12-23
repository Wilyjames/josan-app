// C2-PLAN-BILD · 23.12.2026 — LES LECTURES QUE LE WORKER DU PLANSPIEL PEUT DEMANDER AU SERVEUR → src/modules/planspielFassung/direkt/arbeiter/leseRufe.gen.js
// Toutes les fonctions que l'app appelle ET que le schéma (toutes les migrations, PGlite) dit STABLE ou IMMUTABLE : PostgreSQL leur interdit toute écriture.
// Garde : src/__tests__/r34-lese-aufrufe-pglite.test.js ④.     node scripts/planspiel-direkt-1223/lese-rufe.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const SRC = fileURLToPath(new URL("../../src/", import.meta.url)); export const ZIEL = path.join(SRC, "modules/planspielFassung/direkt/arbeiter/leseRufe.gen.js");
/** Les noms de fonctions écrits en clair dans l'app (sans tests, sans ce fichier généré). `art` : nom → provolatile. */
export function leseRufe(art) {
  const aus = new Set();
  const lauf = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "__tests__") lauf(p); continue; } if (!/\.jsx?$/.test(f.name) || p === ZIEL) continue; for (const m of fs.readFileSync(p, "utf8").matchAll(/["'`]([a-z][a-z0-9_]{4,62})["'`]/g)) if (/^[si]$/.test(art.get(m[1]) || "")) aus.add(m[1]); } };
  lauf(SRC); return [...aus].sort();
}
export const datei = (l) => `// Erzeugt von scripts/planspiel-direkt-1223/lese-rufe.mjs, nicht von Hand ändern : was die App am Server ruft und was dort nichts schreiben kann (STABLE oder IMMUTABLE).\nexport const LESE_RUFE = Object.freeze(${JSON.stringify(l)})\n`;
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [{ PGlite }, { pgcrypto }, { DECOR, SEED, migrationsListe, spielen }] = await Promise.all([import("@electric-sql/pglite"), import("@electric-sql/pglite/contrib/pgcrypto"), import("../../src/__tests__/bugs947/l15/_pglite-dekor.js")]);
  const db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f); await db.exec(fs.readFileSync(SEED, "utf8"));
  const l = leseRufe(new Map((await db.query("select p.proname, max(p.provolatile::text) v from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' group by 1")).rows.map((r) => [r.proname, r.v])));
  fs.writeFileSync(ZIEL, datei(l)); console.log(l.length, "Lese-Rufe"); await db.close();
}
