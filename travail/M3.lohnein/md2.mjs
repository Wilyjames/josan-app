// TRI au format travail/M4/audit/CONSIGNE.md : EN PROD / AU 39 / À REPRENDRE (+ pas de fonction).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const [json, phrasesF, sortie] = process.argv.slice(2);
const o = JSON.parse(readFileSync(json, "utf8")); const PH = JSON.parse(readFileSync(phrasesF, "utf8"));
const REPO = "/home/user/josan-app", PROD = "86cba9abef";
const codeArtig = (t) => !/^\{\/\*/.test(t) && /[=;{}()<>]|:\s*[^\s]/.test(t) && !/^[A-ZÀ-Üa-zà-ü«»'’,.\s-]{25,}$/.test(t) && (t.match(/[A-Za-zÀ-ü]+ [a-zà-ü]+ [a-zà-ü]+ [a-zà-ü]+ [a-zà-ü]+/) == null || /[=;{}()]/.test(t.slice(0, 30)));
const git = (a) => { try { return execFileSync("git", a, { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
const migProd = (git(["ls-tree", "--name-only", PROD, "supabase/migrations/"]) || "").split("\n").filter(Boolean).map((f) => f.split("/").pop());
const pidC = new Map(); const pid = (c) => { if (!pidC.has(c)) { let r = c; try { r = execFileSync("sh", ["-c", `git show ${c} | git patch-id --stable`], { cwd: REPO, encoding: "utf8" }).split(" ")[0] || c; } catch {} pidC.set(c, r); } return pidC.get(c); };
const san = (s) => s.replace(/\|/g, "/").replace(/\b(Wilfrid|Didem)\b/g, "[nom]").replace(/\bMa (Eins|Zwei)\b/g, "MA $1");
const kurz = (f) => f.replace(/^src\//, "");
const taille = (n) => (n < 20 ? "P" : n <= 80 ? "M" : "G");
const tests = (git(["ls-tree", "-r", "--name-only", PROD]) || "").split("\n").filter((f) => /\.test\.(js|jsx)$/.test(f));
const bc = new Map(); const banc = (f) => { const base = f.split("/").pop().replace(/\.(jsx?|mjs|sql|css)$/, ""); if (!bc.has(base)) { const h = (git(["grep", "-l", "-F", base, PROD, "--", "*.test.js", "*.test.jsx"]) || "").split("\n").filter(Boolean)[0]; bc.set(base, h ? h.replace(PROD + ":", "") : null); } return bc.get(base); };
const isAnc = (b) => git(["merge-base", "--is-ancestor", "origin/" + b, PROD]) !== null;
const migInfo = (m) => { if (migProd.includes(m)) return `${m} : posée en prod (même nom)`; const suf = m.replace(/^\d+_/, ""); const alt = migProd.find((x) => x.endsWith("_" + suf)); return alt ? `${m} : posée en prod sous ${alt}` : `${m} : PAS en prod (numéro à redemander à A.mig)`; };
const belegAnc = (b) => {
  const cs = (git(["log", "--no-merges", "--format=%H", "-n", "40", "origin/" + b, "--", "src", "supabase"]) || "").split("\n").filter(Boolean);
  for (const c of cs) {
    const d = git(["show", "--format=", "--unified=0", c, "--", "src", "supabase"]) || ""; let cur = null;
    for (const l of d.split("\n")) {
      if (l.startsWith("+++ ")) { cur = l === "+++ /dev/null" ? null : l.slice(6); continue; }
      if (!cur || /__tests__|\.test\./.test(cur) || !l.startsWith("+")) continue;
      const t = l.slice(1).trim(); if (t.length < 25 || /^(\/\/|\/\*|\*|--)/.test(t) || !codeArtig(t)) continue;
      const pf = (git(["show", `${PROD}:${cur}`]) || "").split("\n").map((x) => x.trim()); const i = pf.indexOf(t);
      if (i >= 0) return `${cur}:${i + 1} (ligne du commit ${c.slice(0, 10)})`;
    }
  }
  return null;
};
const rows = []; const cnt = { "EN PROD": 0, "AU 39": 0, "À REPRENDRE": 0, "pas de fonction": 0 }; const seen = new Map();
for (const b of o) {
  const z = b.zeilen || [];
  if (!z.length) { const anc = isAnc(b.b); const v = anc ? "EN PROD" : "pas de fonction"; cnt[v]++;
    rows.push([b.b, anc ? "tout le contenu de la branche" : "aucun commit propre (merges de trains seulement)", v, anc ? `${belegAnc(b.b) || "aucune ligne de code d'app (bancs/notes seulement)"} @86cba9abef · tête @${b.tip} ancêtre de PROD (git merge-base --is-ancestor)` : `tête @${b.tip}`, "—", "—", "—"]); continue; }
  for (const x of z) {
    const fn = `${san(x.msg).slice(0, 160)} (${x.c.slice(0, 10)})`;
    const outil = (x.files || []).length && x.files.every((f) => f.startsWith("scripts/"));
    if (x.art === "rien" || x.art === "ersetzt" || outil) { cnt["pas de fonction"]++;
      rows.push([b.b, fn, "pas de fonction", x.art === "ersetzt" ? "remplacé plus loin dans la même branche" : `bancs/notes/outils : ${(x.files || []).slice(0, 6).map(kurz).join(", ")}${(x.files || []).length > 6 ? " …" : ""}`, "—", "—", "—"]); continue; }
    const migs = (x.mig || []).map(migInfo);
    const k = pid(x.c); const dup = seen.get(k); if (!dup) seen.set(k, b.b.replace("m3/", ""));
    const dupTxt = dup ? ` · même changement que ${dup}` : "";
    if (x.art === "DEJA" || x.art === "DEJA_R") { cnt["EN PROD"]++; const f0 = (x.beleg || "").split(/[: ]/)[0]; const bn = f0 ? banc(f0) : null;
      rows.push([b.b, fn, "EN PROD", `${x.beleg} @86cba9abef · ${x.inP}/${x.tot} lignes identiques${x.inR ? `, ${x.inR} réécrites (à confirmer)` : ""}${bn ? ` · banc ${bn}` : ""}${migs.length ? " · " + migs.join(" ; ") : ""}${dupTxt}`, "—", "—", "—"]); continue; }
    if (x.in39 / x.tot >= 0.9) { cnt["AU 39"]++;
      rows.push([b.b, fn, "AU 39", `${x.beleg39 || "?"} @a/train39b-1113 · ${x.in39}/${x.tot} lignes au 39, ${x.inP} en prod${migs.length ? " · " + migs.join(" ; ") : ""}${dupTxt}`, taille(x.tot), "—", "—"]); continue; }
    cnt["À REPRENDRE"]++;
    const ph = PH[x.c.slice(0, 10)] || (dup ? "(voir la même fonction plus haut)" : "(phrase à écrire)");
    const manque = Object.entries(x.fehlt).map(([f, n]) => `${kurz(f)} (−${n})`).join(", ");
    const absent = Object.keys(x.fehlt).filter((f) => git(["cat-file", "-e", `${PROD}:${f}`]) === null).map(kurz);
    const jeton = [...new Set(x.files.filter((f) => /^src\/lib\/|legacy\/App\.jsx$|styles\.js$|roles\.js$/.test(f)).map((f) => f.split("/").pop()))];
    const cles = [...new Set((x.msg.match(/\b(lohn|zeitbefund|gf|ln|ui|kraftstoff|stamm):[a-z_]+/g) || []))];
    const ecran = [...new Set(x.files.filter((f) => /\.(jsx|css)$/.test(f) || f.endsWith("styles.js")).map((f) => f.split("/").pop()))];
    const dep = [jeton.length ? `jeton ${jeton.join(", ")}` : "", migs.join(" ; "), cles.length ? `interrupteur ${cles.join(", ")} (AUS)` : (ecran.length || migs.length || /lohn|recht/.test(x.files.join(" ")) ? "interrupteur AUS à poser" : "")].filter(Boolean).join(" · ") || "aucune";
    rows.push([b.b, fn, "À REPRENDRE", `${ph} — fichiers : ${x.files.slice(0, 5).map(kurz).join(", ")}${x.files.length > 5 ? " …" : ""} — doit évoluer : réécrire sur la tête du jour, manquent ${x.tot - x.inP - (x.inR || 0)}/${x.tot} lignes : ${manque}${absent.length ? ` (absents de la prod : ${absent.join(", ")})` : ""} ; au 39 : ${Math.round(100 * x.in39 / x.tot)} %${dupTxt}`, taille(x.tot), dep, ecran.length ? ecran.slice(0, 4).join(", ") : "aucun (pas d'écran)"]);
  }
}
const nF = rows.length;
const L = ["# TRI lohnein — format CONSIGNE M4 (EN PROD / AU 39 / À REPRENDRE) · LECTURE SEULE", "",
`Auteur : M3.lohnein, 14.11.2026. PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113. Liste : travail/M3/tri/LISTE-lohnein.txt.`,
`**Branches lues : ${o.length} / ${o.length}. Lignes : ${nF}. EN PROD : ${cnt["EN PROD"]} · AU 39 : ${cnt["AU 39"]} · À REPRENDRE : ${cnt["À REPRENDRE"]} · pas de fonction : ${cnt["pas de fonction"]}.**`,
`À REPRENDRE distinctes (même changement compté une fois) : ${Object.keys(PH).length}. Les piles se recouvrent : d1-lohn-mineurs ⊂ d13-sim5 ; gf-profil-38 ⊂ l5 ⊂ l6-wip ; josan-g3-37 ⊂ josan-g3-38 ; ln-ordre-w* empilées. La colonne « même changement que … » le dit.`, "",
"Méthode (git seul, outil travail/M3.lohnein/tri.mjs + md2.mjs) : un commit propre de la branche = une fonction (remontée premier-parent jusqu'à la chaîne d'un train ; côtés fusionnés suivis jusqu'à leur fourche — les commits des trains embarqués ne sont pas attribués). Lignes de code ajoutées (> 20 car., hors commentaires), encore présentes à la tête de la branche, dans src/ supabase/ scripts/ hors tests, json, md.",
"- EN PROD : ≥ 90 % de ces lignes dans le même fichier @86cba9abef ; preuve = fichier:ligne (première ligne trouvée) ; « réécrites » = ressemblance ≥ 0,8, sans compter l'ancienne ligne retirée par le commit ni un ajout pur (à confirmer d'un coup d'œil). Migration : même nom, ou même nom sous un autre numéro.",
"- AU 39 : pas en prod, mais ≥ 90 % des lignes dans a/train39b-1113 ; preuve = fichier:ligne au 39.",
"- À REPRENDRE : le reste ; une phrase pour le propriétaire, les fichiers, les lignes qui manquent, taille P (< 20 lignes) / M (20–80) / G (> 80), dépendances (jeton, migration, interrupteur), écran à contrôler.",
"- Branche dont la tête est un ancêtre de la prod : une ligne EN PROD (preuve git).",
"- ⚠ Exception refusée par le propriétaire trouvée : d1-lohn-mineurs bd3a6261a7 contient « Urlaub au prorata » (lohn:urlaub_anteilig, AD-4) : cette partie n'est PAS à reprendre ; la partie « Wartezeit Krank » oui.",
"- Aucun nom de personne, aucun montant (montants des messages remplacés par […€]).", "",
"| branche | fonction | verdict | preuve ou description | taille | dépendances | écran |", "|---|---|---|---|---|---|---|",
...rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, "/").replace(/\n/g, " ")).join(" | ")} |`)];
writeFileSync(sortie, L.join("\n") + "\n");
console.log(o.length, nF, cnt);
