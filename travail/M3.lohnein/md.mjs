import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const o = JSON.parse(readFileSync(process.argv[2], "utf8"));
const REPO = "/home/user/josan-app", PROD = "86cba9abef";
const git = (a) => { try { return execFileSync("git", a, { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const tests = git(["ls-tree", "-r", "--name-only", PROD]).split("\n").filter((f) => /\.test\.(js|jsx|mjs)$/.test(f));
const bancCache = new Map();
const banc = (f) => { const base = f.split("/").pop().replace(/\.(jsx?|mjs|sql|css)$/, ""); if (bancCache.has(base)) return bancCache.get(base);
  const hit = git(["grep", "-l", "-F", base, PROD, "--", ...tests.slice(0, 0), "*.test.js", "*.test.jsx"]).split("\n").filter(Boolean)[0];
  const r = hit ? hit.replace(PROD + ":", "") : null; bancCache.set(base, r); return r; };
const kurz = (f) => f.replace(/^src\//, "");
const jeton = (fs) => fs.filter((f) => /^src\/lib\/|legacy\/App\.jsx$|styles\.js$|roles\.js$/.test(f)).map((f) => f.split("/").pop());
const san = (s) => s.replace(/\|/g, "/").replace(/\b(Wilfrid|Didem|Anna|Bert)\b/g, "[nom]").slice(0, 170);
const pidC = new Map(); const pid = (c) => { if (!pidC.has(c)) { let r = ""; try { r = execFileSync("sh", ["-c", `git show ${c} | git patch-id --stable`], { cwd: REPO, encoding: "utf8" }).split(" ")[0]; } catch {} pidC.set(c, r); } return pidC.get(c); };
const jePatch = new Map(); for (const b of o) for (const x of b.zeilen || []) { if (x.art === "rien" || x.art === "ersetzt") continue; const k = pid(x.c) || x.c; (jePatch.get(k) || jePatch.set(k, []).get(k)).push(b.b.replace("m3/", "")); }
const auch = (b, x) => { const l = [...new Set(jePatch.get(pid(x.c) || x.c) || [])].filter((n) => n !== b.replace("m3/", "")); return l.length ? ` · même patch aussi dans : ${l.join(", ")}` : ""; };
const L = [];
L.push("# TRI lohnein — 74 branches m3/ (a→l) · LECTURE SEULE", "",
"Références : PROD = coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113. Auteur : M3.lohnein, 14.11.2026. Aucune fusion, aucun commit de code.", "",
"Méthode (git seul) : les commits PROPRES de la branche = remontée par premier parent depuis la tête jusqu'à la chaîne premier-parent d'un train (a/train*, coord/train*, v2-socle) ou un ancêtre de PROD ; aux merges, le côté fusionné est suivi jusqu'à sa fourche avec les trains. Les commits des trains embarqués ne sont donc PAS attribués à la branche. Un commit = une fonction.",
"Pour chaque commit : lignes de CODE ajoutées (> 20 car., sans commentaires) dans src/, supabase/, scripts/ hors tests/json/md, ET encore présentes à la tête de la branche.",
"- **DÉJÀ** : ≥ 90 % de ces lignes sont à l'identique dans le même fichier en PROD (une migration renumérotée compte par son nom) ; preuve = `fichier:ligne` en PROD + banc de PROD qui nomme le fichier.",
"- **DÉJÀ (réécrit)** : ≥ 90 % en comptant les lignes réécrites (ressemblance ≥ 0,8 dans le même fichier en PROD). À confirmer d'un coup d'œil.",
"- **REPRIS** : le reste. Colonne : lignes manquantes par fichier, taille (lignes de code), part déjà au 39, jeton (src/lib, App.jsx, styles.js, roles.js), migrations, clé AUS (écran .jsx/.css, droit, paie), écran à vérifier au visuel. À réécrire sur la tête du jour, pas à recopier.",
"- **pas de fonction** : commit sans fichier d'app (bancs, scripts, notes, preuves), ou dont toutes les lignes ont été remplacées plus loin dans la même branche (« remplacé »).",
"- Branche dont la tête est déjà dans PROD (ancêtre) : une ligne « EN PROD (tête ancêtre de PROD) ».",
"- Exceptions refusées par le propriétaire (vidéo, AD-4 lohn:urlaub_anteilig, 030100, T45, R1 unterkunft / kvs:lohnsaetze / Q1 / Q4) : signalées en tête de branche si leur nom apparaît.",
"- Aucun nom de personne ni montant (messages de commit nettoyés).", "");
const synth = [], details = [];
for (const b of o) {
  const z = b.zeilen || []; const c = { DEJA: 0, DEJA_R: 0, REPRIS: 0, rien: 0, ersetzt: 0 }; for (const x of z) { if ((x.art === "REPRIS" || x.art.startsWith("DEJA")) && (x.files || []).every((f) => f.startsWith("scripts/"))) x.art = "outil"; } for (const x of z) c[x.art === "outil" ? "rien" : x.art]++;
  const anc = git(["merge-base", "--is-ancestor", "origin/" + b.b, PROD]) !== "" || (() => { try { execFileSync("git", ["merge-base", "--is-ancestor", "origin/" + b.b, PROD], { cwd: REPO }); return true; } catch { return false; } })();
  const bilan = !z.length ? (anc ? "EN PROD (tête ancêtre)" : "aucun commit propre hors prod") : c.REPRIS ? (c.DEJA + c.DEJA_R ? "partiel" : "à reprendre") : c.DEJA + c.DEJA_R ? "tout en prod" : "rien d'app";
  synth.push(`| ${b.datum} | ${b.b} | ${b.tip} | ${z.length} | ${c.DEJA} | ${c.DEJA_R} | ${c.REPRIS} | ${c.rien + c.ersetzt} | ${bilan} |`);
  details.push(`### ${b.b} @${b.tip} (${b.datum}) — ${bilan}`, "");
  const tout = z.map((x) => x.msg).join(" ");
  if (/vid[eé]o|urlaub_anteilig|AD-4|030100|\bT45\b|kvs:lohnsaetze|\bQ1\b|\bQ4\b/i.test(tout)) details.push("⚠ un message cite une exception refusée par le propriétaire (vidéo / AD-4 / 030100 / T45 / R1 / Q1 / Q4) : ne pas reprendre ce qui la porte.", "");
  if (!z.length) { details.push(`| ${b.b} | ${anc ? "tout le contenu" : "—"} | — | ${anc ? "DÉJÀ" : "pas de fonction"} | ${anc ? "tête ancêtre de PROD 86cba9abef" : "aucun commit propre (merges seuls)"} |`, ""); continue; }
  details.push("| branche | fonction (message du commit) | fichiers | VERDICT | preuve ou reprise |", "|---|---|---|---|---|");
  for (const x of z) {
    const fs = (x.files || []).map(kurz); const fl = fs.slice(0, 4).join(", ") + (fs.length > 4 ? ` (+${fs.length - 4})` : "");
    let v, p;
    if (x.art === "rien") { v = "pas de fonction"; p = `fichiers : ${(x.files || []).slice(0, 5).join(", ")}${(x.files || []).length > 5 ? " …" : ""}`; }
    else if (x.art === "outil") { v = "pas de fonction"; p = `outil de sonde/banc (scripts/ seulement) : ${(x.files || []).slice(0, 5).join(", ")}`; }
    else if (x.art === "ersetzt") { v = "pas de fonction"; p = "remplacé plus loin dans la branche"; }
    else if (x.art === "DEJA" || x.art === "DEJA_R") { v = x.art === "DEJA" ? "DÉJÀ" : "DÉJÀ (réécrit)"; const f0 = (x.beleg || "").split(/[: ]/)[0]; const bc = f0 ? banc(f0) : null; p = `${x.beleg} · ${x.inP}/${x.tot} identiques${x.inR ? `, ${x.inR} réécrites` : ""}${bc ? ` · banc ${bc}` : " · banc : aucun en PROD ne nomme le fichier"}`; }
    else {
      v = "REPRIS"; const mf = Object.entries(x.fehlt).map(([f, n]) => `${kurz(f)} −${n}`).join(", ");
      const j = jeton(x.files), ecr = x.files.filter((f) => /\.(jsx|css)$/.test(f)).map((f) => f.split("/").pop());
      const aus = ecr.length || x.mig.length || /lohn|recht|paie/i.test(x.files.join(" ")) ? "clé AUS" : "sans clé (code non visible)";
      p = `manque ${x.tot - x.inP - (x.inR || 0)}/${x.tot} lignes : ${mf} · taille ~${x.tot} l. · au 39 : ${Math.round(100 * x.in39 / x.tot)} %${j.length ? ` · jeton ${[...new Set(j)].join(", ")}` : ""}${x.mig.length ? ` · migrations ${x.mig.join(", ")} (n° à redemander à A.mig)` : ""} · ${aus}${ecr.length ? ` · visuel : ${[...new Set(ecr)].slice(0, 4).join(", ")}` : ""}`;
    }
    details.push(`| ${b.b} | ${san(x.msg)} (${x.c.slice(0, 10)}) | ${fl || "—"} | ${v} | ${(p + (v.startsWith("pas") ? "" : auch(b.b, x))).replace(/\|/g, "/")} |`);
  }
  details.push("");
}
const distinct = new Set(); for (const b of o) for (const x of b.zeilen || []) if (x.art === "REPRIS" && !(x.files || []).every((f) => f.startsWith("scripts/"))) distinct.add(pid(x.c) || x.c);
L.push(`Fonctions REPRIS distinctes (même patch compté une fois) : ${distinct.size}. Doublons nets : d1-lohn-mineurs ⊂ d13-sim5 (39 fonctions, D1 replié dans D13) ; gf-profil-38 ⊂ l5 ⊂ l6-wip ; josan-g3-37 ⊂ josan-g3-38 ; ln-ordre-w* empilées (w7 contient les précédentes). Reprendre la branche la plus haute de chaque pile.`, "");
L.push("## Synthèse par branche", "", "| date | branche | tête | fonctions | DÉJÀ | DÉJÀ (réécrit) | REPRIS | pas de fonction | bilan |", "|---|---|---|---|---|---|---|---|---|", ...synth.sort().reverse(), "", "## Détail (une ligne par fonction)", "", ...details);
writeFileSync(process.argv[3], L.join("\n") + "\n");
