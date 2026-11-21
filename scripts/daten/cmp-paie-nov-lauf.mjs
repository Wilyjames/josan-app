// ============================================================
//  n° cmp-paie (M8 · NUIT 21.11.2026, demande M6 v71p, OUI M3 ol5c) — LE CALCUL D'UN SHA, DANS SON ARBRE.
//  Appelé par scripts/daten/cmp-paie-nov.mjs, jamais seul : `node cmp-paie-nov-lauf.mjs <racine-du-sha> <entrée.json>`.
//  Il importe LA fonction de la racine donnée (src/modules/lohn/lnAbgleichVergleich.js : les mêmes portes que le
//  Lohn-Schirm — berechneLohnMonat, azkAuszahlungJeMa, bueroLohnMonat — dont la clôture photographie les chiffres),
//  pose la carte de clés, calcule le mois, et n'écrit sur stdout QUE l'agrégat (une ligne JSON après la marque) :
//  nombre de lignes, sommes au centime, md5 de la liste triée des résultats par ligne. Aucun nom, aucun maId.
//  La console de l'app est muette (elle pourrait nommer quelqu'un) ; stderr n'est pas relayé par l'appelant.
// ============================================================
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const [racine, entree] = process.argv.slice(2);
const { keys, karte, monat } = JSON.parse(readFileSync(entree, "utf8"));
for (const m of ["log", "info", "warn", "error", "debug"]) console[m] = () => {};
const imp = (p) => import(pathToFileURL(join(racine, p)).href);
const md5 = (s) => createHash("md5").update(s).digest("hex");
const C = (x) => Math.round((+x || 0) * 100);   // au centime, en entier

try {
  const B = await imp("src/data/backendFlag.js").catch(() => null);
  if (B && typeof B._readFromFuerBank === "function") B._readFromFuerBank({ ...karte });
  const K = await imp("src/lib/schalterKarte.js").catch(() => null);
  if (K && typeof K.schalterLeserSetzen === "function") K.schalterLeserSetzen(() => ({ ...karte }));
  const { lnAbgleichVergleich } = await imp("src/modules/lohn/lnAbgleichVergleich.js");
  const erg = lnAbgleichVergleich({ keys, monate: [monat] });
  const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
  const zeilen = erg.zeilen.filter((z) => z.monat === monat).map((z) => {
    const r = { k: md5(`${z.monat}|${z.bereich}|${z.name}`), bereich: z.bereich };   // la clé de ligne : une empreinte, jamais le nom
    for (const f of FELDER) r[f] = C(z[f + "Neu"]);
    r.auszahlung = r.brutto + r.vma;
    return r;
  }).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  const summe = Object.fromEntries([...FELDER, "auszahlung"].map((f) => [f, zeilen.reduce((s, z) => s + z[f], 0)]));
  const agg = { monat, lignes: zeilen.length, lignesBaustelle: zeilen.filter((z) => z.bereich === "baustelle").length,
    lignesBuero: zeilen.filter((z) => z.bereich === "buero").length, centimes: summe, md5Lignes: md5(JSON.stringify(zeilen)) };
  process.stdout.write("\n@@CMP-PAIE@@" + JSON.stringify(agg) + "\n");
  process.exit(0);
} catch (e) {
  process.stdout.write("\n@@CMP-PAIE@@" + JSON.stringify({ fehler: String((e && e.message) || e).replace(/[^\x20-\x7e]/g, "?").slice(0, 160) }) + "\n");
  process.exit(3);
}
