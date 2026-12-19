#!/usr/bin/env node
// ============================================================
//  AUDIT-CLÉS (C, 19.12.2026, demande COORD) — lecture seule du dépôt, aucune écriture hors du rapport.
//  Pour chaque clé (fiches docs/schalter ∪ clés lues par le code, méthode du manifeste scripts/messung-schalter-manifest.mjs) :
//    fiche ? · ETAT-CIBLE (clés serveur seulement) ? · Rückweg décrit ? · banc qui NOMME la clé et prouve AUS ? · lue quelque part ?
//  Classe principale (première qui s'applique) : clé morte → fiche manquante → sans ETAT-CIBLE → sans Rückweg → sans banc AUS → OK.
//  PAIE : aucun fichier de paie n'est OUVERT (filtre par chemin AVANT lecture, même expression que le banc keine-paie + lohn* partout,
//  fiches comprises). Une clé lue seulement dans un fichier de paie peut donc apparaître « morte » : c'est dit dans le rapport.
//  Usage (racine du dépôt) : node docs/plan-1217/outils/audit-cles.mjs [--check]  → écrit docs/plan-1217/AUDIT-CLES-C.md
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const W = process.cwd();
const ZIEL = path.join(W, "docs/plan-1217/AUDIT-CLES-C.md");
const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/;
const TOKEN = /[a-z][a-z0-9_]*[:.][a-z0-9_.:]*[a-z0-9_]/g;
// I154m (compte 2) : `/i` (LohnAusgleichHinweis.jsx, LohnkostenAblage.jsx passaient) et maLohnSicht.js ajoutés ; rien n'est retiré.
const PAIE = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const paie = (rel) => PAIE.test("/" + rel.split(path.sep).join("/"));
const lies = (rel) => { if (paie(rel)) throw new Error(`paie : ${rel}`); return fs.readFileSync(path.join(W, rel), "utf8"); };

function dateien(dir, ok) {
  const out = [];
  if (!fs.existsSync(path.join(W, dir))) return out;
  for (const e of fs.readdirSync(path.join(W, dir), { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") out.push(...dateien(rel, ok)); }
    else if (ok(rel) && !paie(rel)) out.push(rel);
  }
  return out;
}
const istTest = (rel) => /\.test\.(m?jsx?|tsx?)$/.test(rel);
const tokens = (s) => new Set(s.match(TOKEN) || []);

// ① les clés que le CODE lit (méthode du manifeste), fichiers de paie exclus avant lecture
const codeKeys = new Set(), serverKeys = new Set();
for (const f of dateien("supabase/migrations", (r) => r.endsWith(".sql"))) {
  const s = lies(f);
  for (const m of s.matchAll(/(?:value|read_from)\s*->>\s*'([^']+)'/g)) if (KEY.test(m[1])) { codeKeys.add(m[1]); serverKeys.add(m[1]); }
}
const srcCode = dateien("src", (r) => /\.(js|jsx|mjs)$/.test(r) && !istTest(r) && !r.split(path.sep).includes("__tests__"));
const benutzt = new Map();   // token → nombre de fichiers de code (src hors tests + migrations) qui le contiennent
const zaehle = (set) => { for (const t of set) benutzt.set(t, (benutzt.get(t) || 0) + 1); };
for (const f of srcCode) {
  const s = lies(f);
  for (const m of s.matchAll(/schalterAn\w*\(\s*["']([^"']+)["']\s*\)/g)) if (KEY.test(m[1])) codeKeys.add(m[1]);
  for (const m of s.matchAll(/[A-Z0-9_]*SCHALTER[A-Z0-9_]*\s*=\s*["']([^"']+)["']/g)) if (KEY.test(m[1])) codeKeys.add(m[1]);
  zaehle(tokens(s));
}
for (const f of dateien("supabase/migrations", (r) => r.endsWith(".sql"))) zaehle(tokens(lies(f)));
// fonctions edge (Deno) : du code serveur qui lit read_from lui aussi (oubli corrigé 19.12 : admin.passwort_nur_rechte, notify:id_stabil…)
for (const f of dateien("supabase/functions", (r) => /\.(ts|js|mjs)$/.test(r) && !istTest(r))) zaehle(tokens(lies(f)));

// ② les fiches et leurs clés (titre H1 ; à défaut, nom de fichier d'une clé du code)
const ficheDateien = fs.readdirSync(path.join(W, "docs/schalter")).filter((n) => n.endsWith(".md") && !/^(ETAT-CIBLE|T22-PLAN)\.md$/.test(n)).filter((n) => !paie(`docs/schalter/${n}`));
const ficheAusgelassen = fs.readdirSync(path.join(W, "docs/schalter")).filter((n) => n.endsWith(".md") && paie(`docs/schalter/${n}`));
const slug = (k) => `${k.replace(/[:._]/g, "-")}.md`;
const fiches = ficheDateien.map((n) => ({ n, s: lies(`docs/schalter/${n}`) }));
const nachName = new Map(fiches.map((f) => [f.n, f]));
const ficheKeys = new Map();   // clé → fiche
const ohneSchluessel = [];
for (const f of fiches) {
  const h1 = (f.s.split("\n").find((z) => z.startsWith("# ")) || "");
  const ks = [...h1.matchAll(/`(?:read_from\[")?([^`"\]]+)(?:"\])?`|\[\s*"([^"]+)"\s*\]/g)].map((m) => m[1] || m[2]).filter((k) => k && KEY.test(k));
  const erste = (h1.match(/^#\s+([a-z][a-z0-9_]*[:.][a-z0-9_.:]+)/) || [])[1];
  const alle = [...new Set([...ks, ...(erste ? [erste] : [])])];
  if (!alle.length) { ohneSchluessel.push(f.n); continue; }
  for (const k of alle) if (!ficheKeys.has(k)) ficheKeys.set(k, f);
}
const ficheVon = (k) => ficheKeys.get(k) || nachName.get(slug(k)) || fiches.find((x) => x.s.includes(k)) || null;

// ②bis l'état PROD relevé par COORD (read_from, clé<TAB>valeur JSON) : an (« an », « ein », true) · aus (« aus », false, null) ·
// valeur (tout autre réglage : mode « tables », « kv »… = actif) · absente (pas dans read_from = AUS par défaut)
const PROD_DATEI = "docs/plan-1217/PROD-CLES-0519.tsv";
const prodWert = new Map();
for (const z of fs.readFileSync(path.join(W, PROD_DATEI), "utf8").split("\n")) {
  if (!z || z.startsWith("#")) continue;
  const [k, v] = z.split("\t"); let w; try { w = JSON.parse(v); } catch { w = v; }
  prodWert.set(k, w);
}
const prodVon = (k) => { if (!prodWert.has(k)) return "absente"; const w = prodWert.get(k); return w === "an" || w === "ein" || w === true ? "an" : w === "aus" || w === false || w === null ? "aus" : `valeur ${JSON.stringify(w)}`; };
const aktiv = (p) => p === "an" || p.startsWith("valeur");

// ③ ETAT-CIBLE et bancs
const etat = JSON.parse(fs.readFileSync(path.join(W, "docs/schalter/ETAT-CIBLE.json"), "utf8")).eintraege;
const etatVon = new Map(etat.map((e) => [e.cle, e]));
const bancs = dateien("src", istTest).concat(dateien("tests", istTest), dateien("scripts", istTest));
const bancAus = new Map();   // clé → bancs qui la nomment ET disent AUS / à l'octet
const bancNennt = new Map();
const bancDefaut = new Map(); // clé → bancs qui la nomment ET prouvent seulement le DÉFAUT (« éteinte par défaut ») — preuve distincte de AUS = identique
for (const b of bancs) {
  const s = lies(b);
  const aus = /\bAUS\b|à l'octet|octet|identique|unverändert/.test(s);
  const defaut = /[ée]teinte? par d[ée]faut|AUS par d[ée]faut|STANDARD AUS|Standard AUS|par d[ée]faut,? [ée]teinte?/.test(s);
  for (const t of tokens(s)) { bancNennt.set(t, (bancNennt.get(t) || 0) + 1); if (aus) { if (!bancAus.has(t)) bancAus.set(t, []); bancAus.get(t).push(b); } if (defaut) { if (!bancDefaut.has(t)) bancDefaut.set(t, []); bancDefaut.get(t).push(b); } }
}

// ④ classement
const RUECK = /\bAUS\b|R(ü|ue)ckweg|retour|inverse|rollback/i;
const alle = [...new Set([...codeKeys, ...ficheKeys.keys()])].sort();
const zeilen = [];
for (const k of alle) {
  const f = ficheVon(k), e = etatVon.get(k);
  const gelesen = codeKeys.has(k) || (benutzt.get(k) || 0) > 0;
  const fehler = [];
  // clé de paie (nom lohn… ou fiche au nom de paie) : seule l'EXISTENCE de la fiche est vue, par son nom ; rien n'est lu
  const ficheNomPaie = fs.existsSync(path.join(W, "docs/schalter", slug(k))) && paie(`docs/schalter/${slug(k)}`);
  if (/^(lohn|kvs:lohn)/.test(k) || ficheNomPaie) { zeilen.push({ k, prod: prodVon(k), f: ficheNomPaie ? slug(k) : (f ? f.n : null), server: serverKeys.has(k), fehler: [ficheNomPaie || f ? "paie (non audité)" : "paie (non audité, fiche introuvable par le nom)"], banc: null }); continue; }
  if (!gelesen) fehler.push("clé morte");
  if (!f) fehler.push("fiche manquante");
  if (serverKeys.has(k)) {
    if (!e) fehler.push("sans ETAT-CIBLE");
    else if (e.fiche && !fs.existsSync(path.join(W, e.fiche))) fehler.push("ETAT-CIBLE incohérent (fiche absente)");
    else if (e.valeur_ein != null && [e.prod, e.staging].some((v) => v != null && v !== e.valeur_ein && v !== false)) fehler.push("ETAT-CIBLE incohérent (valeur)");
  }
  if (f && !RUECK.test(f.s)) fehler.push("sans Rückweg");
  if (!(bancAus.get(k) || []).length) fehler.push("sans banc AUS");
  zeilen.push({ k, prod: prodVon(k), f: f ? f.n : null, server: serverKeys.has(k), fehler, banc: (bancAus.get(k) || [])[0] || null, defaut: (bancDefaut.get(k) || []).length > 0 });
}
const KLASSEN = ["paie (non audité)", "paie (non audité, fiche introuvable par le nom)", "clé morte", "fiche manquante", "sans ETAT-CIBLE", "ETAT-CIBLE incohérent (fiche absente)", "ETAT-CIBLE incohérent (valeur)", "sans Rückweg", "sans banc AUS"];
const klasse = (z) => KLASSEN.find((c) => z.fehler.includes(c)) || "OK";
const defZelle = (z) => (z.fehler.includes("sans banc AUS") ? (z.defaut ? "oui" : "non") : "—");
const zahl = Object.fromEntries(["OK", ...KLASSEN].map((c) => [c, zeilen.filter((z) => klasse(z) === c).length]));
const flagZahl = Object.fromEntries(KLASSEN.map((c) => [c, zeilen.filter((z) => z.fehler.includes(c)).length]));

const L = [];
L.push("# AUDIT-CLÉS — fiches, ETAT-CIBLE, Rückweg, banc AUS (C, 19.12.2026)");
L.push("");
L.push("> Généré par `node docs/plan-1217/outils/audit-cles.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main.");
L.push("");
L.push("## Méthode");
L.push("");
L.push("- **Clés** : celles des fiches `docs/schalter/*.md` (titre H1 : clé en `code`, `read_from[\"…\"]` ou en tête du titre) ∪ celles que le CODE lit, méthode du manifeste (`scripts/messung-schalter-manifest.mjs`) : `read_from/value ->> '<clé>'` dans les migrations, `schalterAn…(\"<clé>\")` et `…SCHALTER… = \"<clé>\"` dans `src` hors tests.");
L.push("- **Fiche** : la fiche dont le titre nomme la clé, sinon `docs/schalter/<clé : . _ → ->.md`, sinon une fiche qui cite la clé en entier.");
L.push("- **ETAT-CIBLE** : exigé pour les seules clés SERVEUR (lues par une migration) ; entrée de `docs/schalter/ETAT-CIBLE.json`, fiche citée existante, valeurs prod/staging ∈ {null, false, valeur_ein}. Le fichier se dit lui-même « NON TENU » pour prod/staging : ces valeurs ne sont pas l'état réel (COORD le lit en prod).");
L.push("- **Rückweg** : la fiche nomme le chemin d'arrêt (AUS, Rückweg, retour, inverse, rollback) — même règle que le manifeste.");
L.push("- **Banc AUS** : au moins un banc (`*.test.*` sous src, tests, scripts) qui NOMME la clé et parle de AUS / « à l'octet » / identique / unverändert. Heuristique : un banc trouvé n'est pas relu ici assertion par assertion.");
L.push("- **Défaut AUS prouvé** (sous-colonne, n'enlève aucun défaut) : pour une clé « sans banc AUS », un banc qui la nomme prouve-t-il au moins qu'elle DÉMARRE éteinte (« éteinte par défaut », « Standard AUS ») ? Ce n'est pas la preuve « AUS = identique à hier » exigée : la clé reste « sans banc AUS » (arbitrage COORD 19.12 05:38Z).");
L.push(`- **Prod** : relevé \`${PROD_DATEI}\` (COORD, read_from) — an (« an », « ein », true) · aus · valeur (autre réglage, actif) · absente (= AUS par défaut).`);
L.push("- **Clé morte** : nommée par une fiche, lue nulle part (ni `src` hors tests, ni migrations, ni `supabase/functions`).");
L.push(`- **Paie** : aucun fichier de paie ouvert (filtre par chemin avant lecture). ${ficheAusgelassen.length} fiche(s) au nom de paie non lue(s) ; une clé lue SEULEMENT dans un fichier de paie peut sortir « morte » — à confirmer par qui a le droit de lire.`);
L.push("- **Paie (non audité)** : clé au nom de paie (`lohn…`) ou dont la fiche porte un nom de paie : la fiche est cherchée par son NOM seulement (jamais ouverte) ; ni Rückweg, ni banc, ni lecture vérifiés — à auditer par qui a le droit de lire la paie. Ce ne sont pas des défauts.");
L.push(`- Classe principale = première qui s'applique dans l'ordre : ${KLASSEN.join(" → ")} → OK. Les autres défauts d'une clé sont listés à côté.`);
L.push("");
L.push("## Compte");
L.push("");
L.push(`${alle.length} clés (${codeKeys.size} lues par le code, dont ${serverKeys.size} serveur ; ${ficheKeys.size} nommées par une fiche). ${fiches.length} fiches lues, ${ohneSchluessel.length} sans clé identifiable dans le titre.`);
L.push("");
L.push("| Classe principale | Clés | Défaut présent (toutes classes) |");
L.push("|---|---:|---:|");
L.push(`| OK | ${zahl.OK} | — |`);
for (const c of KLASSEN) L.push(`| ${c} | ${zahl[c]} | ${flagZahl[c]} |`);
L.push("");
const ohneBanc = zeilen.filter((z) => z.fehler.includes("sans banc AUS"));
L.push(`Parmi les ${ohneBanc.length} clés « sans banc AUS » (toutes classes) : défaut AUS prouvé ${ohneBanc.filter((z) => z.defaut).length} · rien ${ohneBanc.filter((z) => !z.defaut).length}.`);
L.push("");
const URGENT = ["fiche manquante", "sans Rückweg", "sans banc AUS"];
const dringend = zeilen.filter((z) => aktiv(z.prod) && z.fehler.some((x) => URGENT.includes(x)));
L.push(`## URGENT — actives en prod (${PROD_DATEI}) avec fiche manquante, sans Rückweg ou sans banc AUS (${dringend.length})`);
L.push("");
L.push(`Prod : an ${zeilen.filter((z) => z.prod === "an").length} · valeur ${zeilen.filter((z) => z.prod.startsWith("valeur")).length} · aus ${zeilen.filter((z) => z.prod === "aus").length} · absente ${zeilen.filter((z) => z.prod === "absente").length} (sur les ${zeilen.length} clés de l'audit) ; ${[...prodWert.keys()].filter((k) => !alle.includes(k)).length} clés du relevé prod ne sont ni lues par le code ni nommées par une fiche.`);
L.push("");
L.push("| Clé | Prod | Fiche | Serveur | Défauts | Défaut AUS prouvé |");
L.push("|---|---|---|---|---|---|");
for (const z of dringend) L.push(`| \`${z.k}\` | ${z.prod} | ${z.f ? `\`${z.f}\`` : "—"} | ${z.server ? "oui" : "non"} | ${z.fehler.join(" · ")} | ${defZelle(z)} |`);
L.push("");
L.push("## Défauts et clés de paie, par classe principale");
for (const c of KLASSEN) {
  const zs = zeilen.filter((z) => klasse(z) === c);
  if (!zs.length) continue;
  L.push("");
  L.push(`### ${c} (${zs.length})`);
  L.push("");
  L.push("| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |");
  L.push("|---|---|---|---|---|---|");
  for (const z of zs) L.push(`| \`${z.k}\` | ${z.prod} | ${z.f ? `\`${z.f}\`` : "—"} | ${z.server ? "oui" : "non"} | ${z.fehler.filter((x) => x !== c).join(" · ") || "—"} | ${defZelle(z)} |`);
}
L.push("");
const reliques = [...prodWert.keys()].filter((k) => !alle.includes(k)).sort();
L.push(`## RELIQUES PROD — clés du relevé prod ni lues par le code ni nommées par une fiche (${reliques.length})`);
L.push("");
L.push("Relevé seulement : rien n'est retiré (décision COORD). « Lue » = méthode du manifeste (voir Méthode) ; une clé lue sous un autre nom, par un motif construit, ou seulement dans un fichier de paie (non ouvert) peut figurer ici.");
L.push("");
L.push("| Clé | Prod |");
L.push("|---|---|");
for (const k of reliques) L.push(`| \`${k}\` | ${prodVon(k)} |`);
L.push("");
L.push(`## Fiches sans clé identifiable dans le titre (${ohneSchluessel.length})`);
L.push("");
L.push(ohneSchluessel.length ? ohneSchluessel.map((n) => `\`${n}\``).join(" · ") : "aucune");
L.push("");
L.push(`## Fiches au nom de paie, non lues (${ficheAusgelassen.length})`);
L.push("");
L.push(ficheAusgelassen.length ? ficheAusgelassen.map((n) => `\`${n}\``).join(" · ") : "aucune");
L.push("");
const neu = L.join("\n");
if (process.argv.includes("--check")) {
  const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
  if (alt !== neu) { console.error("AUDIT-CLES-C.md n'est pas à jour : node docs/plan-1217/outils/audit-cles.mjs"); process.exit(1); }
  console.log("AUDIT-CLES-C.md à jour");
} else {
  fs.writeFileSync(ZIEL, neu);
  console.log(`${alle.length} clés · ` + ["OK", ...KLASSEN].map((c) => `${c} ${zahl[c]}`).join(" · "));
}
