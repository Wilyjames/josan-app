// ============================================================
//  NETZ ÉTAPE 3 — génère src/lib/zwilling/katalogModelle.gen.json : l'INSTANTANÉ des 48 Abläufe modèles de la
//  prod (export lecture seule du 28.11, `travail/M8/ablaeufe/ablaeufe-prod-20261128.json` sur le bus) réduit à
//  ce que le catalogue unifié lit : ids, version, marque « Ergänzung zur Kette », et par étape { nr, funktion_id,
//  frist_werktage } ; les 17 fonctions { id, abteilung }. AUCUN titre, aucun nom, aucune donnée de paie.
//  Le fichier d'export est PASSÉ en argument (il ne vit pas dans le dépôt) ; rien n'est lu au réseau.
//    node scripts/netz-katalog-generieren.mjs <export.json>            → écrit l'instantané
//    node scripts/netz-katalog-generieren.mjs <export.json> --pruefen  → code 1 si l'instantané est périmé
//
//  M10 (04.12, T13) — L'INSTANTANÉ À JOUR src/lib/zwilling/katalogModelle-1204.gen.json (clé client zwilling:katalog_1204),
//  SANS LIRE LA PROD : l'export du 28.11 rejoué dans pglite avec les migrations datées du 28.11 et après et le geste Q-E
//  (scripts/lib/netz-katalog-rejeu.mjs), relu dans la forme de l'export, réduit par la MÊME fonction (mêmes champs).
//    node scripts/netz-katalog-generieren.mjs --rejeu-1204 [<export-28.11.json>]            → écrit l'instantané 1204
//    node scripts/netz-katalog-generieren.mjs --rejeu-1204 [<export-28.11.json>] --pruefen  → code 1 s'il est périmé
//      (sans export : la base est reconstruite depuis le dépôt — même résultat, banc zwilling-katalog-1204-pglite)
//    node scripts/netz-katalog-generieren.mjs --1204 <export-prod-neu.json> --pruefen       → code 1 si la prod réelle
//      (un NOUVEL export lecture seule) diffère de l'instantané 1204 ; les ids qui diffèrent sont listés. N'écrit rien.
//  Sortie de l'appel sans --rejeu-1204 / --1204 : INCHANGÉE (même texte de `_quelle`, mêmes octets).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ORDNER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "zwilling");
const ZIEL = path.join(ORDNER, "katalogModelle.gen.json");
export const ZIEL_1204 = path.join(ORDNER, "katalogModelle-1204.gen.json");
const ERGAENZUNG = "Ergänzung zur Kette";

export const QUELLE_2811 = "GÉNÉRÉ par scripts/netz-katalog-generieren.mjs depuis l'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json) — ids, fonctions et délais seulement ; ne pas éditer à la main";
export const QUELLE_1204 = "GÉNÉRÉ par scripts/netz-katalog-generieren.mjs --rejeu-1204 (T13, 04.12), SANS LECTURE DE LA PROD : l'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json, sha256 10d3afec5d5745ab6e933901321b41aff755e494877c51656a37b7f2198b804c) rejoué dans pglite avec les migrations datées du 28.11 et après (inventaire : scripts/lib/netz-katalog-rejeu.mjs) et le geste Q-E fait une fois en prod (netz_qe_saisie_1202 : 5 Abläufe neufs, 3 étapes ajoutées) ; sha256 = celui de l'export pglite. Les « Übernehmen » de l'app après le 28.11 : nicht gelesen (contrôle : --1204 <export prod neuf> --pruefen). Ids, fonctions et délais seulement ; ne pas éditer à la main";

/** L'export (octets) → l'instantané (texte). `quelle` : le texte de provenance (défaut : celui du 28.11, à l'octet). */
export function katalogModelleInhalt(roh, { quelle = QUELLE_2811 } = {}) {
  const sha = crypto.createHash("sha256").update(roh).digest("hex");
  const d = JSON.parse(roh);
  const modelle = [...d.ablaeufe].sort((a, b) => a.id.localeCompare(b.id)).map((a) => ({
    id: a.id, version: a.version, archiviert: !!a.archiviert, ergaenzung: String(a.name || "").includes(ERGAENZUNG),
    schritte: [...a.schritte].sort((x, y) => x.nr - y.nr)
      .map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })),
  }));
  const funktionen = [...d.funktionen].sort((a, b) => a.position - b.position)
    .map((f) => ({ id: f.id, abteilung: f.abteilung || null }));
  return JSON.stringify({
    _quelle: quelle,
    sha256: sha, modelle, funktionen,
  }, null, 2) + "\n";
}

/** Deux instantanés (objets) comparés sur ce que le catalogue lit (modelle, funktionen), provenance ignorée.
 *  → { gleich, neu, weg, geaendert, funktionen: { neu, weg, geaendert, ordnung } } (ids triés). */
export function katalogVergleich(soll, ist) {
  const idx = (xs) => new Map((Array.isArray(xs) ? xs : []).map((x) => [x.id, JSON.stringify(x)]));
  const teil = (a, b) => {
    const A = idx(a); const B = idx(b);
    return { neu: [...B.keys()].filter((k) => !A.has(k)).sort(), weg: [...A.keys()].filter((k) => !B.has(k)).sort(),
      geaendert: [...A.keys()].filter((k) => B.has(k) && A.get(k) !== B.get(k)).sort() };
  };
  const m = teil(soll && soll.modelle, ist && ist.modelle);
  const f = teil(soll && soll.funktionen, ist && ist.funktionen);
  const ids = (x) => JSON.stringify(((x && x.funktionen) || []).map((y) => y.id));
  const ordnung = ids(soll) === ids(ist);
  const gleich = !m.neu.length && !m.weg.length && !m.geaendert.length && !f.neu.length && !f.weg.length && !f.geaendert.length && ordnung;
  return { gleich, ...m, funktionen: { ...f, ordnung } };
}

/** L'instantané 1204 depuis le rejeu pglite. `basis` : l'export du 28.11 (objet) ou, absent, la reconstruction du dépôt. */
export async function katalog1204Erzeugen(basis = null) {
  const R = await import("./lib/netz-katalog-rejeu.mjs");
  const { db } = await R.rejeuWelt(basis || R.basisAusRepo());
  try {
    return katalogModelleInhalt(R.exportRoh(await R.exportAusWelt(db)), { quelle: QUELLE_1204 });
  } finally { await db.close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const quelle = args.find((a) => !a.startsWith("--"));
  const pruefen = args.includes("--pruefen");
  if (args.includes("--1204")) {
    // la prod réelle (nouvel export lecture seule) contre l'instantané 1204 : n'écrit jamais
    if (!quelle || !pruefen) { console.error("usage : node scripts/netz-katalog-generieren.mjs --1204 <export-prod.json> --pruefen"); process.exit(2); }
    const ist = JSON.parse(katalogModelleInhalt(fs.readFileSync(quelle)));
    const soll = JSON.parse(fs.readFileSync(ZIEL_1204, "utf8"));
    const v = katalogVergleich(soll, ist);
    if (!v.gleich) {
      console.error("katalogModelle-1204.gen.json diffère de l'export :", JSON.stringify({ nur_im_export: v.neu, nur_im_instantane: v.weg,
        geaendert: v.geaendert, funktionen: { nur_im_export: v.funktionen.neu, nur_im_instantane: v.funktionen.weg, geaendert: v.funktionen.geaendert, ordnung_gleich: v.funktionen.ordnung } }));
      process.exit(1);
    }
    console.log("katalogModelle-1204.gen.json = l'export (modèles et fonctions)");
  } else if (args.includes("--rejeu-1204")) {
    const soll = await katalog1204Erzeugen(quelle ? JSON.parse(fs.readFileSync(quelle, "utf8")) : null);
    if (pruefen) {
      const ist = fs.existsSync(ZIEL_1204) ? fs.readFileSync(ZIEL_1204, "utf8") : "";
      if (ist !== soll) { console.error("katalogModelle-1204.gen.json périmé (une migration ou un geste change les Abläufe : régénérer, puis revoir katalog.js)"); process.exit(1); }
      console.log("katalogModelle-1204.gen.json à jour");
    } else { fs.writeFileSync(ZIEL_1204, soll); console.log("écrit", path.relative(process.cwd(), ZIEL_1204)); }
  } else {
    if (!quelle) { console.error("usage : node scripts/netz-katalog-generieren.mjs <export.json> [--pruefen]"); process.exit(2); }
    const soll = katalogModelleInhalt(fs.readFileSync(quelle));
    if (pruefen) {
      const ist = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
      if (ist !== soll) { console.error("katalogModelle.gen.json périmé"); process.exit(1); }
      console.log("katalogModelle.gen.json à jour");
    } else { fs.writeFileSync(ZIEL, soll); console.log("écrit", path.relative(process.cwd(), ZIEL)); }
  }
}
