#!/usr/bin/env node
// ============================================================
//  V2 · REGISTRE DE LIVRAISON (concept 4.4 ; plan 1217, fenêtre V2-RACCORD) — GÉNÉRÉ, JAMAIS ÉCRIT À LA MAIN.
//  Pour chaque FONCTION de la V2 (un dossier src/modules/v2/<lot> avec sa clé ; chaque écran de v2/ansicht avec la sienne)
//  une ligne : révision source, module et écran, clé principale, clés dépendantes, profil autorisé, migration, cas de
//  recette, preuve en environnement de test (staging), preuve d'activation (prod), retour possible, et l'état atteint
//  sur l'échelle documenté → codé → intégré → testé → activé → observé en usage (on garde le dernier état DÉMONTRÉ ;
//  « observé en usage » n'est jamais déduit : « nicht gemessen »). Puis une ligne par SECTION du concept (### N.M).
//  Sources, toutes dans le dépôt (aucun réseau, aucun secret) :
//   · le code et les tests de src/modules/v2 (renvois « concept N.M » dans les commentaires), docs/schalter/*.md,
//     supabase/migrations, docs/v2-1216/COUVERTURE.md (propriétaires), le concept (liste des sections) ;
//   · les branches git : --prod (code en production) et --integration (prochaine pose) ;
//   · read_from : docs/v2-1216/registre/read_from.json — instantané FILTRÉ (clés de la V2 seulement), produit par
//       node scripts/v2-registre/registre.mjs --schnappschuss <prod.raw> <staging.raw> <horodatage>
//     depuis la sortie de `qfull.mjs <ref> "select value from public.app_config where key='read_from'"` (lecture seule) ;
//   · optionnel : --c26 <rapport C26 .md> (verdict de couverture par section, fenêtre C) et --tests <r-utc.txt,r-ber.txt>
//     (sorties de run-tests.sh « fichier :: Tests n passed (n) »).
//  Usage : node scripts/v2-registre/registre.mjs [--prod origin/reprise/pose-1217-k] [--integration origin/reprise/pose-1217-l]   (défauts : la k en prod depuis le 18.12, la l en intégration)
//          [--c26 f.md] [--tests a.txt,b.txt] [--check]
//  --check : n'écrit rien ; code 1 si docs/v2-1216/REGISTRE-LIVRAISON.md n'est pas à jour.
// ============================================================
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { ALLE as RECETTE_FAELLE, geprueft } from "../../src/modules/v2/recette/katalog.js";
import { istPaie, istPaieMigration } from "../paie-garde.mjs";

const R = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
const V2 = join(R, "src/modules/v2");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const AUS = arg("--aus", join(R, "docs/v2-1216/REGISTRE-LIVRAISON.md"));
const RF = arg("--read-from", join(R, "docs/v2-1216/registre/read_from.json"));
const git = (...a) => { try { return execFileSync("git", a, { cwd: R, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
// Z5 24.12 · TEMPO : une centaine de « git log » par lancement. REGISTRE_GIT_MEMO=<fichier> (le banc, qui lance le script quatre fois) garde leurs
// réponses sous le commit entier de HEAD : même commit, même réponse. Sans la variable : tout est demandé à git, comme avant.
const MEMO = process.env.REGISTRE_GIT_MEMO || null; let memo = null;
const gitLog = (...a) => {
  if (!MEMO) return git("log", ...a);
  if (!memo) { try { memo = JSON.parse(readFileSync(MEMO, "utf8")); } catch { memo = {}; } }
  const k = [memoKopf ||= git("rev-parse", "HEAD"), ...a].join("\0");
  if (!(k in memo)) { memo[k] = git("log", ...a); writeFileSync(MEMO, JSON.stringify(memo)); }
  return memo[k];
};
let memoKopf = "";
// C2 1219e (ordre COORD2 14:14Z) : un chemin de paie (« lohn » n'importe où, règle commune istPaie) ou une migration *lohn* n'est
// JAMAIS lu : il est sauté AVANT la lecture (rend "", comme un fichier absent) ; les parcours ne descendent pas dedans.
const paieWeg = (p) => istPaie(p) || istPaieMigration(p) || /lohn/i.test(relative(R, String(p)));
const lies = (p) => { if (paieWeg(p)) return ""; try { return readFileSync(p, "utf8"); } catch { return ""; } };
const sek = (s) => s.split(".").map(Number);
const sekSort = (a, b) => { const [x, y] = [sek(a), sek(b)]; return x[0] - y[0] || x[1] - y[1]; };
const zelle = (s) => String(s == null || s === "" ? "—" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");

// ---------- mode instantané : réduire read_from aux clés de la V2 ----------
const KEY_RE = /["'`]([a-z0-9]+:[a-z0-9_]+)["'`]/g;
function alleDateien(d, filter) {
  if (!existsSync(d)) return [];
  return readdirSync(d).flatMap((n) => { const p = join(d, n); if (paieWeg(p)) return []; return statSync(p).isDirectory() ? alleDateien(p, filter) : filter(p) ? [p] : []; });   // C2 1219e : la paie n'est ni parcourue ni lue
}
const istCode = (p) => /\.(m?js|jsx)$/.test(p);
const istTest = (p) => /\.test\.(m?js|jsx)$/.test(p) && !/\/_[^/]*$/.test(p);
function v2Schluessel() {
  const s = new Set();
  for (const f of alleDateien(V2, (p) => istCode(p) && !p.includes("/__tests__/"))) for (const m of lies(f).matchAll(KEY_RE)) s.add(m[1]);
  return s;
}
if (process.argv.includes("--schnappschuss")) {
  const i = process.argv.indexOf("--schnappschuss");
  const [prodRaw, stagingRaw, am] = process.argv.slice(i + 1, i + 4);
  const parse = (f) => { const t = lies(f); const j = JSON.parse(t.slice(t.indexOf("["))); return j[0] && j[0].value ? j[0].value : {}; };
  const p = parse(prodRaw), s = parse(stagingRaw);
  const keys = [...v2Schluessel()].filter((k) => k in p || k in s || /^concept:v2_/.test(k)).sort();
  const out = { quelle: "public.app_config read_from (lecture seule, qfull.mjs), filtré sur les clés citées par src/modules/v2", gelesen_am: am || null,
    prod: Object.fromEntries(keys.map((k) => [k, p[k] ?? null])), staging: Object.fromEntries(keys.map((k) => [k, s[k] ?? null])) };
  writeFileSync(join(R, "docs/v2-1216/registre/read_from.json"), `${JSON.stringify(out, null, 1)}\n`);
  console.log(`read_from.json : ${keys.length} clés`);
  process.exit(0);
}

// ---------- entrées ----------
const PROD = arg("--prod", "origin/reprise/pose-1217-l");   // pose l en prod (d454b85b13, 18.12 22:01)
const INTEG = arg("--integration", "origin/reprise/pose-1218-m");
const rf = existsSync(RF) ? JSON.parse(lies(RF)) : null;
const konzept = lies(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"));
const SEKTIONEN = [...konzept.matchAll(/^### (\d{1,2})\.(\d) (.+)$/gm)].map((m) => ({ nr: `${Number(m[1])}.${m[2]}`, titel: m[3].replace(/\*/g, "").trim() }));
const refSha = (ref) => git("rev-parse", "--short=10", ref) || null;
const refDateien = (ref) => new Set((git("ls-tree", "-r", "--name-only", ref, "--", "src/modules/v2", "scripts/v2-registre") || "").split("\n").filter(Boolean));
const prodDateien = refDateien(PROD), integDateien = refDateien(INTEG);

// propriétaires (COUVERTURE.md) : « 1.1–1.4 », « 14.3–14.4, 14.7 », « 20.x »
const EIGNER = new Map();
for (const z of lies(join(R, "docs/v2-1216/COUVERTURE.md")).split("\n")) {
  const c = z.split("|").map((x) => x.trim());
  if (c.length < 6 || !/^\d/.test(c[1])) continue;
  for (const teil of c[1].split(",").map((x) => x.trim())) {
    const m = teil.match(/^(\d+)\.(\d+|x)(?:[–-](\d+)\.(\d+))?$/);
    if (!m) continue;
    const kap = Number(m[1]);
    const von = m[2] === "x" ? 1 : Number(m[2]), bis = m[2] === "x" ? 9 : m[3] ? Number(m[4]) : von;
    for (let n = von; n <= bis; n += 1) EIGNER.set(`${kap}.${n}`, c[4]);
  }
}

// ---------- les fonctions : un lot = un dossier ; un écran = un fichier de v2/ansicht ----------
const rel = (p) => relative(R, p);
const dirs = readdirSync(V2).filter((d) => statSync(join(V2, d)).isDirectory() && d !== "__tests__").sort();
const SECT_RE = /(?<![\d.])(1?\d|20)\.(\d)(?!\d)/g;
function sektionenIn(text) {
  const s = new Set();
  for (const l of text.split("\n")) {
    if (!/concept|Konzept|§|\bch\.|Kap\.|\bR\d\d\b/.test(l)) continue;
    for (const m of l.matchAll(SECT_RE)) if (Number(m[1]) >= 1 && Number(m[1]) <= 20) s.add(`${Number(m[1])}.${m[2]}`);
  }
  return s;
}
const fiche = (k) => join(R, "docs/schalter", `${k.replace(/[:_]/g, "-")}.md`);
const migrationen = readdirSync(join(R, "supabase/migrations")).filter((n) => n.endsWith(".sql")).sort();
const migText = new Map();
function migrationenFuer(k) {
  return migrationen.filter((n) => { if (!migText.has(n)) migText.set(n, lies(join(R, "supabase/migrations", n))); return migText.get(n).includes(k); }).map((n) => n.slice(0, 14));
}
// les hôtes : fichiers hors v2 qui importent la V2 (l'écran où la fonction apparaît)
const HOSTS = alleDateien(join(R, "src"), (p) => istCode(p) && !p.startsWith(V2) && !istTest(p))
  .map((p) => ({ p, t: lies(p) })).filter((x) => /modules\/v2\/|\.\.\/v2\//.test(x.t));
const testErgebnis = new Map();
for (const f of (arg("--tests", "") || "").split(",").filter(Boolean)) {
  for (const z of lies(f).split("\n")) {
    const m = z.match(/^(\S+)\s+::\s+(?:Test Files\s+.*?\s+)?Tests\s+(.*)$/);   // LOT 3c : « Test Files … » peut précéder
    if (m) { const k = m[1].replace(/^.*?(src\/)/, "$1"); testErgebnis.set(k, [...(testErgebnis.get(k) || []), m[2].trim()]); }
  }
}
const c26 = new Map();
for (const z of lies(arg("--c26", "") || "/dev/null").split("\n")) {
  const c = z.split("|").map((x) => x.trim());
  if (c.length > 9 && /^\d/.test(c[1])) c26.set(c[1], c[8]);
}

function funktion({ id, dateien, tests, schluessel, dir = null }) {
  const code = dateien.map(rel), bank = tests.map(rel);
  const text = dateien.filter((d) => !(d.endsWith("/ansicht/schalter.js") && schluessel.length === 1 && schluessel[0].includes("v2_ecran_"))).map(lies).join("\n");
  const abh = [...new Set([...text.matchAll(KEY_RE)].map((m) => m[1]))].filter((k) => !schluessel.includes(k) && /_1[12]\d\d$/.test(k)).sort();
  const fiches = schluessel.filter((k) => existsSync(fiche(k)));
  const ficheText = fiches.map((k) => lies(fiche(k))).join("\n");
  // le profil autorisé : seulement une ligne de la fiche qui parle de droit ou de profil (jamais une simple mention)
  const ROLLE = /Geschäftsführung|\bGF\b|Disposition|Projektmanager|Teamleiter|Leitung|tous les profils|alle Profile/g;
  // d'abord la ligne explicite « **Profil** : … » de la fiche (posée seulement là où le code le prouve, V2-RECETTE 18.12)
  const profilZeilen = [...new Set(fiches.map((k) => (lies(fiche(k)).match(/^\*\*Profil\*\* : (.+)$/m) || [])[1]).filter(Boolean))];
  const profil = profilZeilen.length ? profilZeilen : [...new Set(ficheText.replace(/\s*\n\s*/g, " ").split(/[.;](?:\s|$)/).filter((l) => /profil|rolle|darf|seule?\b|\bnur |réservé|droit|recht/i.test(l)).flatMap((l) => l.match(ROLLE) || []))];
  const mig = [...new Set(schluessel.flatMap(migrationenFuer))];
  const hosts = HOSTS.filter((h) => dateien.some((d) => h.t.includes(`v2/${relative(V2, d).replace(/\.jsx?$/, "")}`) || h.t.includes(`v2/${relative(V2, d)}`))).map((h) => rel(h.p)).sort();
  const imProd = code.length > 0 && code.every((f) => prodDateien.has(f));
  const inInteg = code.length > 0 && code.every((f) => integDateien.has(f));
  const bankProd = bank.filter((f) => prodDateien.has(f));
  const ergebnisse = bank.flatMap((f) => (testErgebnis.get(f) || []).map((e) => `${basename(f)} ${e}`));
  const rot = ergebnisse.some((e) => /failed/.test(e));
  const wert = (welt) => (rf ? schluessel.map((k) => (rf[welt] && k in rf[welt] ? rf[welt][k] : null)) : null);
  const prodW = wert("prod"), stagW = wert("staging");
  const an = (w) => !!w && w.length > 0 && w.every((x) => x === "an");
  const stufen = [
    ["dokumentiert", fiches.length > 0 || code.length > 0],
    ["codiert", code.length > 0],
    ["integriert", imProd],
    ["getestet", bankProd.length > 0 && !rot],
    ["aktiviert", an(prodW)],
    ["beobachtet", false],
  ];
  let stand = "—";
  for (const [n, ok] of stufen) { if (!ok) break; stand = n; }
  const revision = (code.length ? gitLog("-1", "--format=%h %cs", "--", ...code) : fiches.length ? gitLog("-1", "--format=%h %cs", "--", ...fiches.map(fiche)) : "") || "—";   // 19.12 (C) : sans fichier de code, jamais « git log -1 » nu (= HEAD, --check jamais vert) ; la fiche, sinon « — »
  // les cas de recette (katalog.js) : le moteur du cas est dans le code de la fonction, ou son test est un banc de la fonction
  const faelle = RECETTE_FAELLE.filter((c) => (dir && c.motor.modul === rel(dir)) || (c.test && bank.includes(c.test))).map((c) => ({ id: c.id, g: geprueft(c.id) }));
  const sektionen = new Set();
  for (const d of [...dateien, ...tests]) for (const s of sektionenIn(lies(d))) sektionen.add(s);
  return {
    id, code, bank, schluessel, abh, fiches, profil, faelle, mig, hosts, imProd, inInteg, bankProd, ergebnisse, prodW, stagW, stand, revision,
    rueckweg: /Rückweg/.test(ficheText) ? "Schlüssel AUS (Fiche: Rückweg)" : schluessel.length ? "Schlüssel AUS (Fiche ohne Rückweg)" : "kein Schlüssel",
    sektionen: [...sektionen].sort(sekSort),
  };
}

const FUNKTIONEN = [];
for (const d of dirs) {
  const alle = alleDateien(join(V2, d), istCode);
  const tests = alle.filter(istTest);
  const code = alle.filter((p) => !p.includes("/__tests__/"));
  if (d === "ansicht") {
    // un écran par clé : chaque fichier qui nomme une clé concept:v2_ecran_* la porte ; le reste est commun
    const schalterText = lies(join(V2, d, "schalter.js"));
    const ecrans = [...new Set([...schalterText.matchAll(/"(concept:v2_ecran_[a-z_]+_1217)"/g)].map((m) => m[1]))];
    for (const k of ecrans) {
      const konst = (schalterText.match(new RegExp(`export const (\\w+) = "${k}"`)) || [])[1];
      const an = konst ? (schalterText.match(new RegExp(`export const (\\w+) = \\(\\) => an\\(${konst}\\)`)) || [])[1] : null;
      const dateien = code.filter((p) => !p.endsWith("/schalter.js")).filter((p) => { const t = lies(p); return (an && new RegExp(`\\b${an}\\b`).test(t) && !p.endsWith("schalter.js")) || t.includes(k); });
      const name = k.replace(/^concept:v2_ecran_|_1217$/g, "");
      const bank = tests.filter((p) => { const t = lies(p); return t.includes(k) || (an && t.includes(an)) || dateien.some((x) => t.includes(basename(x).replace(/\.jsx?$/, ""))); });
      FUNKTIONEN.push(funktion({ id: `ansicht · ${name}`, dateien: [...dateien, join(V2, d, "schalter.js")], tests: bank, schluessel: [k], dir: join(V2, d) }));
    }
    // un sous-dossier de v2/ansicht avec son propre schalter.js (ex. ansicht/selbst, clé concept:v2_selbst_faelle_1217) = une fonction
    for (const sub of readdirSync(join(V2, d), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "__tests__").map((e) => e.name).sort()) {
      const sp = join(V2, d, sub, "schalter.js");
      if (!existsSync(sp)) continue;
      const ks = [...new Set([...lies(sp).matchAll(/"(concept:v2_[a-z0-9_]+_121\d)"/g)].map((m) => m[1]))];
      const subAlle = alle.filter((p) => p.includes(`/ansicht/${sub}/`));
      FUNKTIONEN.push(funktion({ id: `ansicht/${sub}`, dateien: subAlle.filter((p) => !p.includes("/__tests__/")), tests: subAlle.filter(istTest), schluessel: ks, dir: join(V2, d, sub) }));
    }
    continue;
  }
  const text = code.map(lies).join("\n");
  // BESOIN C2-REGISTRE / C2-EQUIPE (19.12) : clés _121\d ; la plus ancienne génération de clé du dossier reste seule principale
  // (1216/1217 inchangées ; 1218/1219 seulement pour un dossier sans clé plus ancienne — sinon zeit perdrait « aktiviert »).
  const kandidaten = [...new Set([...text.matchAll(/["'`](concept:v2_[a-z0-9_]+_121\d)["'`]/g)].map((m) => m[1]))]
    .filter((k) => k.includes(`v2_${d}_`) || k.includes(`v2_${{ anschluss: "echte_daten" }[d] || d}_`));
  const erste = Math.min(...kandidaten.map((k) => Number(k.slice(-4))));
  const eigen = kandidaten.filter((k) => Number(k.slice(-4)) === erste);
  FUNKTIONEN.push(funktion({ id: d, dateien: code, tests, schluessel: eigen, dir: join(V2, d) }));
}
// le registre lui-même (4.4) : un script du dépôt, sans clé
FUNKTIONEN.push(funktion({ id: "registre (4.4)", dateien: [join(R, "scripts/v2-registre/registre.mjs")], tests: [join(V2, "anschluss/__tests__/registre-1217.test.js")].filter(existsSync), schluessel: [] }));

// ---------- rendu ----------
const L = [];
const kw = (w) => (w == null ? "nicht gelesen" : w.map((x) => x ?? "AUS").join(", ") || "—");
L.push("# V2 · Registre de livraison (concept 4.4) — GÉNÉRÉ");
L.push("");
L.push("> Généré par `node scripts/v2-registre/registre.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.");
L.push(`> Production (code) : \`${PROD}\` @ ${refSha(PROD) || "nicht gelesen"} · Intégration : \`${INTEG}\` @ ${refSha(INTEG) || "nicht gelesen"}.`);
L.push(`> read_from : ${rf ? `\`docs/v2-1216/registre/read_from.json\` (lu le ${rf.gelesen_am || "?"}, prod et staging, lecture seule)` : "nicht gelesen → « aktiviert » jamais démontré"}.`);
L.push(`> Tests : ${testErgebnis.size ? `${testErgebnis.size} résultats lus (--tests)` : "Lauf nicht gelesen (seule la présence des bancs dans la production est démontrée)"} · C26 : ${c26.size ? `${c26.size} sections lues` : "nicht gelesen"}.`);
L.push("");
L.push("Échelle (4.4) : **dokumentiert → codiert → integriert → getestet → aktiviert → beobachtet**. On garde le dernier état démontré :");
L.push("integriert = tout le code du lot est dans la branche de production ; getestet = au moins un banc du lot est dans la production et aucun résultat lu n'est rouge ;");
L.push("aktiviert = la clé principale vaut « an » dans read_from de prod ; beobachtet = jamais déduit (« nicht gemessen »).");
L.push("");
L.push("## 1. Une ligne par fonction");
L.push("");
L.push("| Fonction | Stand | Revision | Module · Écran (hôte) | Clé principale | Clés dépendantes | Profil (Fiche) | Migration | Bancs (dans prod / total) | Staging | Prod (Aktivierung) | Intégration | Rückweg | Cas de recette (sha testé, UTC · Berlin) |");
L.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
// cas regroupés par (verdict, révision) : « R03, R04 — vert @d7009ff599 (UTC 6/6 · Berlin 6/6, …) »
const recetteZelle = (faelle) => {
  if (!faelle.length) return "kein Fall im Katalog";
  const g = new Map();
  for (const { id, g: x } of faelle) {
    const k = x ? `${x.ergebnis} @${x.rev}` : "nicht geprüft";
    g.set(k, [...(g.get(k) || []), x ? `${id} ${x.utc}·${x.berlin}` : id]);
  }
  return [...g].map(([k, ids]) => `${k} : ${ids.join(", ")}`).join(" ; ");
};
for (const f of FUNKTIONEN) {
  const modul = `${f.code.length} Dateien${f.hosts.length ? ` · ${f.hosts.map((h) => `\`${h}\``).join(", ")}` : " · kein Bildschirm"}`;
  const baenke = `${f.bankProd.length}/${f.bank.length}${f.ergebnisse.length ? ` · ${f.ergebnisse.join(" ; ")}` : ""}`;
  L.push(`| ${zelle(f.id)} | **${f.stand}** | ${zelle(f.revision)} | ${zelle(modul)} | ${zelle(f.schluessel.map((k) => `\`${k}\``).join(", ") || "kein Schlüssel")} | ${zelle(f.abh.map((k) => `\`${k}\``).join(", "))} | ${zelle(f.profil.join(", ") || (f.fiches.length ? "in der Fiche nicht genannt" : "keine Fiche (kein eigener Schlüssel)"))} | ${zelle(f.mig.join(", ") || "keine")} | ${zelle(baenke)} | ${zelle(f.schluessel.length ? kw(f.stagW) : "—")} | ${zelle(f.schluessel.length ? kw(f.prodW) : "—")} | ${f.inInteg ? "ja" : "nein"} | ${zelle(f.rueckweg)} | ${zelle(recetteZelle(f.faelle))} |`);
}
L.push("");
L.push("## 2. Une ligne par section du concept");
L.push("");
L.push("Fonctions = les lots dont le code ou les bancs renvoient à la section (« concept N.M ») ; sinon le propriétaire de COUVERTURE.md, marqué « (COUVERTURE) ».");
L.push("Stand de la section = le plus bas de ses fonctions. « observé en usage » : nicht gemessen.");
L.push("");
L.push(`| § | Titre | Propriétaire | Fonctions | Stand | Bancs qui citent la section |${c26.size ? " C26 |" : ""}`);
L.push(`|---|---|---|---|---|---|${c26.size ? "---|" : ""}`);
const RANG = ["—", "dokumentiert", "codiert", "integriert", "getestet", "aktiviert", "beobachtet"];
for (const s of SEKTIONEN) {
  let fs = FUNKTIONEN.filter((f) => f.sektionen.includes(s.nr));
  let markiert = "";
  if (!fs.length) {
    const eig = EIGNER.get(s.nr) || "";
    const lot = { "R-A": ["kern", "l0", "zeit"], "R-B": ["personal", "szenario"], "R-C": ["ressourcen", "propagation", "recette"], "R-D": ["ansicht"], "T-A": ["dossier", "ausfuehrung"], "T-B": ["ziel"], "T-C": ["resilienz"], "T-D": ["gedaechtnis", "autonomie"] };
    const ids = Object.entries(lot).filter(([k]) => eig.includes(k)).flatMap(([, v]) => v);
    fs = FUNKTIONEN.filter((f) => ids.includes(f.id) || (ids.includes("ansicht") && f.id.startsWith("ansicht")));
    if (fs.length) markiert = " (COUVERTURE)";
  }
  const stand = fs.length ? RANG[Math.min(...fs.map((f) => RANG.indexOf(f.stand)))] : "dokumentiert";
  const banke = [...new Set(fs.flatMap((f) => f.bank.filter((b) => sektionenIn(lies(join(R, b))).has(s.nr))))].map((b) => `\`${b.replace("src/modules/v2/", "")}\``);
  const c = c26.size ? ` ${zelle([...c26].filter(([k]) => k.split(/[,–]/)[0].trim() === s.nr || k === s.nr).map(([, v]) => v).join(" ; ") || "—")} |` : "";
  L.push(`| ${s.nr} | ${zelle(s.titel)} | ${zelle(EIGNER.get(s.nr) || "")} | ${zelle(fs.map((f) => f.id).join(", ") + markiert)} | ${fs.length ? stand : "dokumentiert (kein Code nennt die Section)"} | ${zelle(banke.join(", ") || "kein Banc nennt die Section")} |${c}`);
}
L.push("");
const zahl = (n) => FUNKTIONEN.filter((f) => f.stand === n).length;
L.push(`Résumé : ${FUNKTIONEN.length} fonctions · ${RANG.slice(1).map((n) => `${n} ${zahl(n)}`).join(" · ")} · beobachtet : nicht gemessen.`);
L.push("");
const inhalt = `${L.join("\n")}`;
if (process.argv.includes("--check")) {
  const ist = lies(AUS);
  if (ist !== inhalt) { console.error("REGISTRE-LIVRAISON.md n'est pas à jour : node scripts/v2-registre/registre.mjs"); process.exit(1); }
  console.log("REGISTRE-LIVRAISON.md à jour");
} else {
  writeFileSync(AUS, inhalt);
  console.log(`REGISTRE-LIVRAISON.md : ${FUNKTIONEN.length} fonctions, ${SEKTIONEN.length} sections`);
}
