#!/usr/bin/env node
// Z1 · étape 1 (13.12.2026) — engendre la migration du catalogue à partir des deux seules sources :
//   docs/ZWILLING-1213/KATALOG-1213.json (les choix de la propriétaire) et src/modules/zwillingRegler/anker.js.
// Usage : node scripts/zwilling/katalog-sql.mjs [sortie.sql]   (défaut : la migration 20261213030000)
// Contrôles : 1535 lignes, identifiants uniques, chaque rattachement pointe vers une ligne existante.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REGEL_ANKER, MODELL_ANKER, KETTEN_ANKER } from "../../src/modules/zwillingRegler/anker.js";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ziel = process.argv[2] || join(wurzel, "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql");
const katalog = JSON.parse(readFileSync(join(wurzel, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const vorlage = readFileSync(join(wurzel, "scripts/zwilling/katalog-vorlage.sql"), "utf8");

const stop = (m) => { console.error("STOP : " + m); process.exit(1); };
if (!Array.isArray(katalog) || katalog.length !== 1535) stop("le catalogue doit compter 1535 lignes");
const ids = new Set(katalog.map((z) => z.id));
if (ids.size !== katalog.length) stop("identifiants en double");
const ARTEN = new Set(["entscheidung", "aktion", "meldung"]);
for (const z of katalog) {
  if (!/^[0-9a-f]{10}$/.test(z.id) || !ARTEN.has(z.art) || !Array.isArray(z.v) || !z.v.length) stop("ligne mal formée " + z.id);
}

const anker = [
  ...Object.entries(REGEL_ANKER).map(([element, a]) => ({ art: "regel", element, id: a.id, sicher: a.sicher, notiz: a.notiz || "" })),
  ...Object.entries(MODELL_ANKER).map(([element, id]) => ({ art: "modell", element, id, sicher: true, notiz: "" })),
  ...Object.entries(KETTEN_ANKER).map(([element, id]) => ({ art: "kette", element, id, sicher: true, notiz: "" })),
];
for (const a of anker) if (!ids.has(a.id)) stop(`rattachement ${a.art}/${a.element} → ligne inconnue ${a.id}`);

const zeilen = katalog.map((z) => ({ id: z.id, d: z.d, m: z.m, b: z.b, e: z.e, fr: z.fr, a: z.a, h: z.h, art: z.art, v: z.v, eig: !!z.eig }));
const json = (x) => {
  const s = JSON.stringify(x);
  if (s.includes("$katalog$") || s.includes("$anker$")) stop("délimiteur présent dans les données");
  return s;
};
const sql = vorlage.replace("__KATALOG_JSON__", () => json(zeilen)).replace("__ANKER_JSON__", () => json(anker));
writeFileSync(ziel, sql);
console.log(`écrit : ${ziel} — ${zeilen.length} lignes (${zeilen.filter((z) => z.eig).length} eig), ${anker.length} rattachements`);
