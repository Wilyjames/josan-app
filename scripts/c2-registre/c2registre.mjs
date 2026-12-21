#!/usr/bin/env node
// ============================================================
//  C2 · REGISTRE DES BRANCHES DU COMPTE 2 (lot 30, C2-REGISTRE) — GÉNÉRÉ, JAMAIS ÉCRIT À LA MAIN.
//  Le registre du compte 1 (scripts/v2-registre/registre.mjs, concept 4.4) ne lit que la pose : il ne voit ni les
//  branches reprise/c2-*-1219 ni les clés _1219. Ce script, voisin et en LECTURE SEULE, produit
//  docs/plan-1217/compte2/REGISTRE-C2.md : pour chaque section du concept touchée par une branche C2 →
//  branche @ sha, fichiers, bancs qui citent « concept N.M », clé, fiche (Profil, Empfehlung, Rückweg), BESOIN COMPTE 1.
//  Sources (aucun réseau, aucun secret, aucune écriture hors --aus) :
//   · le bus docs/plan-1217/compte2/PRETS.md (branche reprise/plan-1217) : une branche = le DERNIER sha annoncé ;
//   · les objets git de chaque sha (git diff base...sha, git show sha:fichier) — les branches doivent avoir été
//     fetchées par leur nom ; un sha absent est dit « nicht gelesen » ;
//   · le concept (titres ### N.M) et docs/v2-1216/REGISTRE-LIVRAISON.md (stand actuel, lu seulement).
//  La paie n'est jamais lue : un chemin lohn*, AbwesenheitenView, woche.js, vertretungQuelle, lohnPruefung est
//  compté mais son contenu n'est pas ouvert.
//  Usage : node scripts/c2-registre/c2registre.mjs [--bus origin/reprise/plan-1217] [--prets <fichier>]
//          [--base origin/reprise/pose-1217-l] [--aus docs/plan-1217/compte2/REGISTRE-C2.md] [--check]
//  --check : n'écrit rien ; code 1 si le fichier n'est pas à jour.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { execFileSync } from "node:child_process";

const R = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const BUS = arg("--bus", "origin/reprise/plan-1217");
const BASE = arg("--base", "origin/reprise/pose-1217-l");
const AUS = arg("--aus", join(R, "docs/plan-1217/compte2/REGISTRE-C2.md"));
const PRETS_DATEI = arg("--prets", null);
const git = (...a) => { try { return execFileSync("git", a, { cwd: R, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).trimEnd(); } catch { return null; } };
const lies = (p) => { try { return readFileSync(p, "utf8"); } catch { return ""; } };
const zelle = (s) => String(s == null || s === "" ? "—" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const sek = (s) => s.split(".").map(Number);
const sekSort = (a, b) => { const [x, y] = [sek(a), sek(b)]; return x[0] - y[0] || x[1] - y[1]; };

// ---------- garde de paie : jamais ouvert ----------
export const PAIE_RE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|(^|\/)src\/modules\/lohn\/|(^|\/)src\/lib\/lohn|(^|\/)lohn/i;   // I173 : /i (LohnAusgleichHinweis.jsx…), maLohnSicht.js, src/lib/lohn*
// I173 : git grep ne lit JAMAIS un fichier de paie (pathspecs d'exclusion insensibles à la casse, liste complète)
export const OHNE_PAIE = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase)*lohn*", ":(exclude,icase,glob)**/AbwesenheitenView.jsx",
  ":(exclude,icase,glob)**/woche.js", ":(exclude,icase,glob)**/vertretungQuelle.js", ":(exclude,icase,glob)**/lohnPruefung.js", ":(exclude,icase,glob)**/maLohnSicht.js"];
const zeigen = (sha, p) => (PAIE_RE.test(p) ? "" : git("show", `${sha}:${p}`) || "");

// ---------- citations de section : même règle que registre.mjs (sektionenIn) ----------
const SECT_RE = /(?<![\d.])(1?\d|20)\.(\d)(?!\d)/g;
export function sektionenIn(text) {
  const s = new Set();
  for (const l of String(text).split("\n")) {
    if (!/concept|Konzept|§|\bch\.|Kap\.|\bR\d\d\b/.test(l)) continue;
    for (const m of l.matchAll(SECT_RE)) if (Number(m[1]) >= 1 && Number(m[1]) <= 20) s.add(`${Number(m[1])}.${m[2]}`);
  }
  return s;
}
// « 9.1–9.6 », « 7.8, 7.9 », « 16.6 (ajout) ; 16.7, 16.8 déjà là » → liste de sections
export function sektionenSpalte(text) {
  const s = new Set();
  const t = String(text).replace(/\b(1?\d|20)\.(\d)\s*[–-]\s*(1?\d|20)\.(\d)\b/g, (_, a, b, c, d) => {
    if (a !== c) return `${a}.${b} ${c}.${d}`;
    return Array.from({ length: Math.max(0, Number(d) - Number(b) + 1) }, (_x, i) => `${a}.${Number(b) + i}`).join(" ");
  });
  for (const m of t.matchAll(SECT_RE)) s.add(`${Number(m[1])}.${m[2]}`);
  return s;
}

// ---------- le bus : une ligne par PRÊT, le dernier sha d'une branche l'emporte ----------
export function pretsLesen(text) {
  const map = new Map();
  for (const z of String(text).split("\n")) {
    const c = z.split("|").map((x) => x.trim());
    if (c.length < 10) continue;
    const m = c[3].match(/(reprise\/c2-[a-z0-9-]+)\s*@\s*([0-9a-f]{7,40})/);
    if (!m) continue;
    const alt = map.get(m[1]);
    const sektionen = new Set([...(alt ? alt.sektionen : []), ...sektionenSpalte(c[4])]);
    const besoin = [...(alt ? alt.besoin : []), c[9]].filter((x) => x && x !== "—");
    map.set(m[1], { branche: m[1], sha: m[2], am: c[1], fenster: c[2].replace(/\s*\(.*\)$/, ""), sektionen, besoin, schluesselSpalte: c[6] });
  }
  return map;
}

// ---------- fiche docs/schalter/<clé>.md ----------
const ficheName = (k) => `docs/schalter/${k.replace(/[:_]/g, "-")}.md`;
export function ficheLesen(text) {
  const t = String(text);
  if (!t) return null;
  const zeile = (re) => { const m = t.match(re); return m ? m[1].replace(/\*\*/g, "").trim() : null; };
  return {
    profil: zeile(/^\*\*Profil\*\*\s*:\s*(.+)$/m),
    empfehlung: zeile(/Empfehlung\s*:\s*\**\s*([A-Za-zÄÖÜäöü]+)/),
    rueckweg: zeile(/^\*\*Rückweg\*\*\s*:\s*(.+)$/m) || (/Rückweg/.test(t) ? "genannt (ohne Zeile **Rückweg**)" : null),
    manuell: /Lohn\/Projekte\s*:\s*manuell/i.test(t),
  };
}
const kurz = (s, n = 140) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s);

// ---------- concept et registre du compte 1 (lus seulement) ----------
const KONZEPT = lies(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"));
const TITEL = new Map([...KONZEPT.matchAll(/^### (\d{1,2})\.(\d) (.+)$/gm)].map((m) => [`${Number(m[1])}.${m[2]}`, m[3].replace(/\*/g, "").trim()]));
const REG = lies(join(R, "docs/v2-1216/REGISTRE-LIVRAISON.md"));
const REG_STAND = new Map();
for (const z of REG.split("\n")) {
  const c = z.split("|").map((x) => x.trim());
  if (c.length >= 7 && /^\d{1,2}\.\d$/.test(c[1])) REG_STAND.set(c[1], { stand: c[5], baenke: c[6] });
}
const KEY_RE = /["'`](concept:v2_[a-z0-9_]+_121\d)["'`]/g;
const istTest = (p) => /\.test\.(m?js|jsx)$/.test(p);
const istCode = (p) => /\.(m?js|jsx)$/.test(p);

// ---------- une branche ----------
function brancheLesen(e) {
  const full = git("rev-parse", "--verify", "--quiet", `${e.sha}^{commit}`);
  if (!full) return { ...e, gelesen: false };
  const sha10 = full.slice(0, 10);
  const dateien = (git("diff", "--name-only", `${BASE}...${full}`) || "").split("\n").filter(Boolean).sort();
  const hinzu = git("diff", "-U0", `${BASE}...${full}`, "--", ...dateien.filter((p) => !PAIE_RE.test(p))) || "";
  const zugefuegt = hinzu.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)).join("\n");
  const baenke = dateien.filter(istTest).map((p) => ({ p, sek: sektionenIn(zeigen(full, p)) }));
  const schluessel = new Set();
  for (const p of dateien.filter((x) => istCode(x) && !istTest(x))) for (const m of zeigen(full, p).matchAll(KEY_RE)) schluessel.add(m[1]);
  for (const p of dateien.filter((x) => /^docs\/schalter\/concept-v2-.*-121\d\.md$/.test(x))) schluessel.add(`concept:${basename(p, ".md").replace(/^concept-/, "").replace(/-/g, "_")}`);
  // une clé n'est à la branche que si sa fiche est dans le diff ou si une ligne ajoutée la DÉCLARE (const X = "clé")
  const deklariert = (k) => new RegExp(`=\\s*["'\`]${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`).test(zugefuegt);
  // … et, pour une déclaration, si la clé est neuve (ni fiche ni code qui la nomme dans la base) : redéclarer une clé ancienne ne la donne pas à la branche
  const neu = (k) => git("cat-file", "-e", `${BASE}:${ficheName(k)}`) === null && git("grep", "-q", "-F", k, BASE, "--", "src", ...OHNE_PAIE) === null;
  const eigene = [...schluessel].filter((k) => dateien.includes(ficheName(k)) || (deklariert(k) && neu(k))).sort();
  const fiches = Object.fromEntries(eigene.map((k) => [k, ficheLesen(zeigen(full, ficheName(k)))]));
  // sections = celles du PRÊT (vérifiées par la COORDINATION 2) ; les autres citées par les lignes ajoutées sont listées à part
  const sektionen = new Set([...e.sektionen].filter((s) => TITEL.has(s)));
  const auch = [...sektionenIn(zugefuegt)].filter((s) => TITEL.has(s) && !sektionen.has(s)).sort(sekSort);
  return { ...e, gelesen: true, sha10, dateien, baenke, schluessel: eigene, fiches, sektionen, auch };
}

// ---------- registre.mjs : ce qu'il ne voit pas (lecture du fichier de la base, jamais modifié) ----------
const REG_SKRIPT = git("show", `${BASE}:scripts/v2-registre/registre.mjs`) || lies(join(R, "scripts/v2-registre/registre.mjs"));
const EIGEN_ZEILE = REG_SKRIPT.split("\n").findIndex((l) => /const eigen = .*_121\[67\]/.test(l));

function erzeugen() {
  const prets = PRETS_DATEI ? lies(PRETS_DATEI) : git("show", `${BUS}:docs/plan-1217/compte2/PRETS.md`) || "";
  const zweige = [...pretsLesen(prets).values()].sort((a, b) => a.branche.localeCompare(b.branche)).map(brancheLesen);
  const L = [];
  L.push("# C2 · Registre des branches du compte 2 — GÉNÉRÉ");
  L.push("");
  L.push("> Généré par `node scripts/c2-registre/c2registre.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.");
  L.push(`> Bus : \`${PRETS_DATEI ? "--prets (fichier)" : `${BUS}:docs/plan-1217/compte2/PRETS.md`}\`${PRETS_DATEI ? "" : ` @ ${(git("rev-parse", "--short=10", BUS) || "nicht gelesen")}`} · Base : \`${BASE}\` @ ${git("rev-parse", "--short=10", BASE) || "nicht gelesen"}.`);
  L.push("> Une branche = le dernier sha annoncé sur le bus. Fichiers = `git diff base...sha`. Bancs qui citent = fichiers de test du diff dont une ligne « concept N.M » (même règle que registre.mjs) nomme la section.");
  L.push("> Stand (registre compte 1) = la colonne Stand de `docs/v2-1216/REGISTRE-LIVRAISON.md` sur cette base, lue seulement. La paie n'est jamais lue.");
  L.push("");
  L.push("## 1. Une ligne par branche");
  L.push("");
  L.push("| Branche @ sha | Fenêtre | Fichiers | Bancs | Clés | Sections | BESOIN COMPTE 1 (bus) |");
  L.push("|---|---|---|---|---|---|---|");
  for (const z of zweige) {
    if (!z.gelesen) { L.push(`| ${zelle(`${z.branche} @ ${z.sha}`)} | ${zelle(z.fenster)} | nicht gelesen (git fetch origin ${z.branche}) | — | — | ${zelle([...z.sektionen].sort(sekSort).join(", "))} | ${zelle(z.besoin.join(" ; "))} |`); continue; }
    L.push(`| ${zelle(`${z.branche} @ ${z.sha10}`)} | ${zelle(z.fenster)} | ${z.dateien.length} | ${zelle(z.baenke.map((b) => `\`${b.p.replace("src/modules/", "")}\``).join(", "))} | ${zelle(z.schluessel.map((k) => `\`${k}\``).join(", "))} | ${zelle([...z.sektionen].sort(sekSort).join(", ") + (z.auch.length ? ` (citées aussi par les lignes ajoutées : ${z.auch.join(", ")})` : ""))} | ${zelle(z.besoin.join(" ; "))} |`);
  }
  L.push("");
  L.push("## 2. Une ligne par section du concept touchée par une branche C2");
  L.push("");
  L.push("| § | Titre | Stand (registre compte 1) | Branche @ sha | Fichiers | Bancs qui citent « concept N.M » | Clé | Profil | Empfehlung | Rückweg | BESOIN COMPTE 1 |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|");
  const alleSek = [...new Set(zweige.flatMap((z) => [...z.sektionen]))].filter((s) => TITEL.has(s)).sort(sekSort);
  const ohneBanc = [];
  for (const s of alleSek) {
    const reg = REG_STAND.get(s);
    let irgendeinBanc = false;
    for (const z of zweige.filter((x) => x.sektionen.has(s))) {
      if (!z.gelesen) { L.push(`| ${s} | ${zelle(TITEL.get(s))} | ${zelle(reg?.stand || "nicht gelesen")} | ${zelle(`${z.branche} @ ${z.sha}`)} | nicht gelesen | — | — | — | — | — | ${zelle(z.besoin.join(" ; "))} |`); continue; }
      const baenke = z.baenke.filter((b) => b.sek.has(s)).map((b) => `\`${b.p.replace("src/modules/", "")}\``);
      if (baenke.length) irgendeinBanc = true;
      const code = z.dateien.filter((p) => istCode(p) && !istTest(p)).length;
      const docs = z.dateien.filter((p) => p.endsWith(".md")).length;
      const fs = z.schluessel.map((k) => z.fiches[k]);
      const sp = (f) => zelle(z.schluessel.length ? z.schluessel.map((k, i) => (fs[i] ? kurz(f(fs[i])) || "nicht genannt" : "keine Fiche")).join(" · ") : "kein Schlüssel");
      L.push(`| ${s} | ${zelle(TITEL.get(s))} | ${zelle(reg?.stand || "nicht gelesen")} | ${zelle(`${z.branche} @ ${z.sha10}`)} | ${zelle(`${z.dateien.length} (Code ${code}, Bancs ${z.baenke.length}, Docs ${docs})`)} | ${zelle(baenke.join(", ") || "kein Banc nennt die Section")} | ${zelle(z.schluessel.map((k) => `\`${k}\``).join(", ") || "kein Schlüssel")} | ${sp((f) => f.profil)} | ${sp((f) => f.empfehlung)} | ${sp((f) => f.rueckweg)} | ${zelle(z.besoin.join(" ; "))} |`);
    }
    if (!irgendeinBanc) ohneBanc.push(s);
  }
  L.push("");
  L.push("## 3. BESOIN COMPTE 1 — registre.mjs (zone V2-RECETTE, non modifié ici)");
  L.push("");
  const k1219 = [...new Set(zweige.flatMap((z) => z.schluessel || []))].filter((k) => !/_121[67]$/.test(k)).sort();
  L.push(`registre.mjs ne retient comme clé principale d'un dossier v2 que \`concept:v2_*_121[67]\`${EIGEN_ZEILE >= 0 ? ` (l. ${EIGEN_ZEILE + 1})` : ""} ; clés des branches C2 hors de ce motif : ${k1219.map((k) => `\`${k}\``).join(", ") || "aucune"}.`);
  L.push("Elles restent visibles comme « clés dépendantes » (motif `_1[12]\\d\\d`), mais un dossier NEUF du compte 2 (arbeit, messen, pilot) et modell (`concept:v2_modell_1218`) n'ont « kein Schlüssel », donc ni fiche ni profil ni Rückweg dans le registre.");
  L.push("Simplement élargir le motif à `_121\\d` ferait de `concept:v2_zeit_genau_1219` (AUS) une clé principale de zeit : « aktiviert » exige toutes les clés principales « an », zeit redescendrait. Correctif exact proposé (la plus ancienne génération de clé du dossier reste seule principale) :");
  L.push("");
  L.push("```diff");
  L.push("-  const eigen = [...new Set([...text.matchAll(/[\"'`](concept:v2_[a-z0-9_]+_121[67])[\"'`]/g)].map((m) => m[1]))]");
  L.push("-    .filter((k) => k.includes(`v2_${d}_`) || k.includes(`v2_${{ anschluss: \"echte_daten\" }[d] || d}_`));");
  L.push("+  const kandidaten = [...new Set([...text.matchAll(/[\"'`](concept:v2_[a-z0-9_]+_121\\d)[\"'`]/g)].map((m) => m[1]))]");
  L.push("+    .filter((k) => k.includes(`v2_${d}_`) || k.includes(`v2_${{ anschluss: \"echte_daten\" }[d] || d}_`));");
  L.push("+  const erste = Math.min(...kandidaten.map((k) => Number(k.slice(-4))));   // 1216/1217 inchangées ; 1218/1219 seulement pour un dossier sans clé plus ancienne");
  L.push("+  const eigen = kandidaten.filter((k) => Number(k.slice(-4)) === erste);");
  L.push("```");
  L.push("");
  L.push("Essayé hors dépôt (copie de registre.mjs, worktrees c2-equipes, c2-zeit, c2-modell, c2-nutzen, c2-pilot) : seules changent les lignes arbeit, messen, pilot et modell (clé principale + profil de la fiche) ; zeit, personal, szenario et toutes les lignes de section restent identiques. Le banc `anschluss/__tests__/registre-1217.test.js` reste valable tel quel. Puis régénérer REGISTRE-LIVRAISON.md à la fusion.");
  L.push("");
  const gelesen = zweige.filter((z) => z.gelesen).length;
  L.push(`Résumé : ${zweige.length} branches C2 sur le bus (${gelesen} lues) · ${alleSek.length} sections couvertes par C2 · sans banc qui cite : ${ohneBanc.join(", ") || "aucune"}.`);
  L.push("");
  return L.join("\n");
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const inhalt = erzeugen();
  if (process.argv.includes("--check")) {
    if (lies(AUS) !== inhalt) { console.error("REGISTRE-C2.md n'est pas à jour : node scripts/c2-registre/c2registre.mjs"); process.exit(1); }
    console.log("REGISTRE-C2.md à jour");
  } else {
    mkdirSync(dirname(AUS), { recursive: true });
    writeFileSync(AUS, inhalt);
    console.log(`REGISTRE-C2.md : ${inhalt.split("\n").filter((l) => /^\| \d{1,2}\.\d \|/.test(l)).length} lignes de section`);
  }
}
