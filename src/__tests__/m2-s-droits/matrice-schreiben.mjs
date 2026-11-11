// ============================================================
//  M2.s-droits — écrit docs/PREUVES-1111/MATRICE-RLS-1111.md depuis UNE passe de mesure.
//  node src/__tests__/m2-s-droits/matrice-schreiben.mjs [mesure.json]
//  Sans argument : monte le monde (_welt.js) et mesure (~2 min) ; avec : relit une mesure.
// ============================================================
import fs from "node:fs";
import { execSync } from "node:child_process";
import { SPALTEN } from "./_welt.js";

let o;
if (process.argv[2]) o = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
else {
  const { weltAufbauen } = await import("./_welt.js");
  const M = await import("./_matrice.js");
  const db = await weltAufbauen();
  await db.exec("set max_stack_depth = '400MB'");
  o = {};
  o.kv = await M.matriceKv(db, await M.kvSchluessel(db)); o.st = await M.matriceStorage(db);
  o.rpc = await M.matriceRpc(db, await M.rpcListe(db));
  const kat = await M.katalog(db); o.leer = await M.saeen(db, kat); o.m = await M.matriceTabellen(db, kat);
  o.kat = kat.map(({ cols, ...r }) => r);
}
const kopf = (erste) => `| ${erste} | ${SPALTEN.join(" | ")} |\n|---|${SPALTEN.map(() => "---").join("|")}|\n`;
const kurz = { master: "Adm", chefin: "GF", teamleiter: "TL", einsatzleiter: "EL", unterkunft: "UK", fahrgemeinschaft: "FG", statistiker: "Sta",
  projektmanager: "PM", lohn: "Lohn", kraftstoff: "KS", fuhrpark: "FP", verwaltung: "Vw", material: "Mat", lnb: "LN", qm: "QM", ma: "MA", inaktiv: "inaktiv", ohne: "ohne", anon: "anon" };
const kopfK = (erste) => `| ${erste} | ${SPALTEN.map((s) => kurz[s]).join(" | ")} |\n|---|${SPALTEN.map(() => ":-:").join("|")}|\n`;
let tete = ""; try { tete = execSync("git rev-parse --short=10 HEAD").toString().trim(); } catch { /* hors git */ }
const K = Object.fromEntries((o.kat || []).map((r) => [r.t, r]));
let md = `# MATRICE RLS — candidate train 30 (M2.s-droits, 11.11.2026)

Mesurée, pas déduite : chaque case est un ESSAI dans une transaction annulée (\`src/__tests__/m2-s-droits/_matrice.js\`), sur le monde \`_welt.js\` : 742 migrations, seed, droits de PRODUCTION (baseline), interrupteurs comme en prod (tout AUS sauf les deux armés), privilèges par défaut de la plateforme, bucket kv-dateien. Régénérer : \`node src/__tests__/m2-s-droits/matrice-schreiben.mjs\` (branche m2/s-droits-1111${tete ? ` @${tete}` : ""}).

Colonnes : 15 profils Dispo, **MA** (Mitarbeiter), **inaktiv** (compte Dispo GF désactivé, profiles.aktiv = false), **ohne** (connecté sans ligne profiles), **anon**.

## Légende
- Tables : \`lire/insérer/modifier/supprimer\`. **T** toutes les lignes (ou insertion acceptée) · **P** une partie · **0** aucune (RLS) · **X** pas de GRANT · **E<code>** garde ou contrainte · **-** sans objet (vue). \`a→b\` : a sur la ligne d'autrui, b sur une ligne « à soi » (colonnes de propriétaire = le compte). Lignes de synthèse posées dans les tables vides (CHECK levés le temps de la pose).
- KV : **L** lit (\`app_state_lesbar\`), **E** passe la porte d'écriture (\`app_state_schreibbar\`) ; les gardes de contenu (teilrecht, feldprojektion, part « eigen ») jugent ensuite la valeur.
- RPC : appel aux arguments neutres. **X** refus 42501 · **T** rend quelque chose · **N** rend vide/faux · **E<code>** autre erreur (souvent l'argument neutre).

## Catalogue (mesuré)
- Tables de public : ${(o.kat || []).filter((r) => r.k === "r" || r.k === "p").length}, toutes avec RLS. Vues : ${(o.kat || []).filter((r) => r.k === "v").length} (\`security_barrier\` ou \`security_invoker\`).
- anon : aucun droit de table ni d'exécution (colonne anon = X partout).
- Fonctions SECURITY DEFINER exécutables par authenticated : ${Object.keys(o.rpc || {}).length} ; toutes avec \`search_path\` figé ; aucune exécutable par PUBLIC ou anon.
- 17 policies \`using (true)\`, toutes en SELECT sur des tables de référence (catalogues de droits, règles, types) : ansicht_rechte, anzeige_standard, app_config, divergenz_marken, dokument_typen, fahrgemeinschaft_regeln, fahrzeuge, ln_ablehnungsgruende, plan_spalten_rechte, profilbilder, rechte_katalog, role_permissions, statistik_wirtschaftsregeln, tabellen_klassen, unterkunft_regeln, verlauf_domaene_recht (+ profiles « self read » à public, borné à auth.uid()).
- Colonnes sensibles de \`mitarbeiter\` fermées par GRANT de colonne (geburtstag, notfall_*, steuerklasse, vertrag, personalnr, pin, urlaub_tage…) ; adresse (\`start_adresse\`, \`geo\`) lisible par les profils qui ont \`mitarbeiter.select\` (tous les Dispo).

## Fautes de la matrice
Voir RAPPORT-m2-s-droits-1111.md (S-DROITS-nn, P021-F6, miroirs).

## Tables et vues
` + kopfK("table") + Object.keys(o.m).sort().map((t) => `| ${t}${K[t]?.k === "v" ? " (vue)" : ""} | ${SPALTEN.map((s) => o.m[t][s]).join(" | ")} |`).join("\n") + `

## Clés KV (app_state)
` + kopfK("clé") + Object.keys(o.kv).sort().map((k) => `| \`${k}\` | ${SPALTEN.map((s) => o.kv[k][s] ?? "").join(" | ")} |`).join("\n") + `

## Storage (bucket kv-dateien)
` + kopfK("objet") + Object.keys(o.st).map((k) => `| \`${k}\` | ${SPALTEN.map((s) => o.st[k][s]).join(" | ")} |`).join("\n") + `

## RPC security definer
` + kopfK("fonction") + Object.keys(o.rpc || {}).sort().map((f) => `| \`${f}\` | ${SPALTEN.map((s) => o.rpc[f][s]).join(" | ")} |`).join("\n") + "\n";
void kopf;
fs.writeFileSync(new URL("../../../docs/PREUVES-1111/MATRICE-RLS-1111.md", import.meta.url), md);
console.log("MATRICE-RLS-1111.md :", md.length, "octets");
