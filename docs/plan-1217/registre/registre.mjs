#!/usr/bin/env node
// ============================================================
//  REGISTRE « rien n'est oublié » (ordre du Chef, 23.12.2026) — LA liste, calculée, jamais écrite à la main.
//  « Tout ce qui est programmé entre véritablement en production. » Deux comptes, un seul fichier.
//
//  Il compare TOUT ce qui existe dans le dépôt avec ce qui est VRAIMENT posé (stand-prod.json, stand-staging.json) :
//    A. lots       : chaque branche des deux comptes dont du code manque en production ;
//    B. fonctions  : chaque fiche d'interrupteur (docs/schalter) qui n'est jamais arrivée en production ;
//    C. migrations : dans la tête mais pas posées ; dans une branche mais nulle part ailleurs ;
//    D. clés       : lues par le code en production et pas allumées ;
//    E. annonces   : chaque « PRÊT » des fiches (prets/*.md) dont le sha n'est ni en production ni dans la tête ;
//    F. fonctions Edge : changées après leur dernière pose.
//  Ce qui n'est pas en production a TOUJOURS un état : TÊTE (part à la prochaine pose), EN COURS (a bougé il y a moins de 24 h),
//  ou un verdict écrit dans VERDICTS.tsv (REMPLACÉ, ABANDONNÉ, CHEF, MESURE, À REPRENDRE …). Sinon : SANS DÉCISION, et la pose s'arrête (--tor).
//
//  Usage (à la racine d'un clone à jour) : git fetch origin '+refs/heads/*:refs/remotes/origin/*' ; node docs/plan-1217/registre/registre.mjs [--tor]
//  Écrit REGISTRE.md (à lire), REGISTRE.tsv (pour les programmes), VERLAUF.tsv (une ligne par passage : le total doit descendre).
// ============================================================
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), PLAN = path.dirname(HIER), REPO = process.env.REPO || process.cwd();
const git = (...a) => execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8", maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] });
const zeilen = (t) => t.split("\n").filter(Boolean);
const lies = (f) => { try { return fs.readFileSync(path.join(HIER, f), "utf8"); } catch { return ""; } };
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PROD = arg("--prod", zeilen(fs.readFileSync(path.join(PLAN, "PROD-SHA"), "utf8"))[0].trim());
const TETE_ZWEIG = arg("--tete", (lies("TETE").trim() || "reprise/c2-h96-tete-1223")), TETE = git("rev-parse", `origin/${TETE_ZWEIG}`).trim();
const SEIT = arg("--seit", "2026-12-12"), JETZT = Date.now();
const kurz = (s) => s.slice(0, 11);
const vorfahr = (a, b) => { try { execFileSync("git", ["-C", REPO, "merge-base", "--is-ancestor", a, b], { stdio: "ignore" }); return true; } catch { return false; } };
// ---- verdicts : art \t name \t verdict \t grund \t wer \t datum   (name peut finir par * )
const VERD = zeilen(lies("VERDICTS.tsv")).filter((l) => !l.startsWith("#")).map((l) => { const [art, name, verdict, grund, wer, datum] = l.split("\t"); return { art, name, verdict, grund: grund || "", wer: wer || "", datum: datum || "" }; });
const vExakt = new Map(VERD.filter((v) => !v.name.endsWith("*")).map((v) => [`${v.art}|${v.name}`, v])), vMuster = VERD.filter((v) => v.name.endsWith("*"));
const verdict = (art, name) => vExakt.get(`${art}|${name}`) || vMuster.find((v) => v.art === art && name.startsWith(v.name.slice(0, -1))) || null;
const baum = (ref, p) => { try { return zeilen(git("ls-tree", "-r", "--name-only", ref, p)); } catch { return []; } };
const datei = (f) => f.split("/").pop();
const REG = [];   // { art, name, stand, zweig, am, fehlt, text, v }
const setz = (art, name, grundstand, x = {}) => { const v = verdict(art, name); REG.push({ art, name, stand: grundstand === "TÊTE" ? "TÊTE" : v ? v.verdict : grundstand, v, ...x }); };
// ---- branches
const aeste = zeilen(git("for-each-ref", `--no-merged=${PROD}`, "--sort=-committerdate", "--format=%(committerdate:unix)|%(refname:lstrip=3)|%(objectname)", "refs/remotes/origin")).map((l) => { const [t, b, s] = l.split("|"); return { t: Number(t) * 1000, b, s }; }).filter((x) => !/^(HEAD|main|master|reprise\/plan-1217|coord\/bus.*)$/.test(x.b));
const inTete = new Set(zeilen(git("for-each-ref", `--merged=${TETE}`, "--format=%(refname:lstrip=3)", "refs/remotes/origin")));
// A. lots, par contenu (inhalt.mjs)
const INHALT = path.join(process.env.TMPDIR || "/tmp", `registre-inhalt-${kurz(PROD)}-${process.pid}.json`);
execFileSync("node", [path.join(HIER, "inhalt.mjs"), PROD, SEIT, INHALT, TETE], { env: { ...process.env, REPO }, stdio: ["ignore", "ignore", "inherit"] });
const C = new Map(JSON.parse(fs.readFileSync(INHALT, "utf8")).map((c) => [c.h, c])); fs.rmSync(INHALT, { force: true });
const urs = new Map(); const seitMs = Date.parse(SEIT);
for (const x of aeste) {
  if (x.t < seitMs) continue;
  const l = zeilen(git("rev-list", "--no-merges", `--since=${SEIT}`, x.s, "--not", PROD));
  for (const h of l) { const c = C.get(h); if (!c || !c.n || c.da / c.n >= 0.6 || c.n - c.da < 3) continue; const v = urs.get(h); if (!v || l.length < v.n) urs.set(h, { x, n: l.length }); }
}
const lots = new Map(); for (const [h, { x }] of urs) { const e = lots.get(x.b) || { x, cs: [] }; e.cs.push(C.get(h)); lots.set(x.b, e); }
for (const { x, cs } of lots.values()) {
  cs.sort((a, b) => b.t - a.t); const n = cs.reduce((a, c) => a + c.n, 0), nT = cs.reduce((a, c) => a + c.daT, 0);
  const st = inTete.has(x.b) || nT / n >= 0.9 ? "TÊTE" : JETZT - x.t < 864e5 ? "EN COURS" : "SANS DÉCISION";
  setz("lot", x.b, st, { am: cs[0].t * 1000, fehlt: n - cs.reduce((a, c) => a + c.da, 0), zweig: `${x.b} @ ${kurz(x.s)}`, text: cs[0].s });
}
// B. fiches d'interrupteurs jamais arrivées ; C. migrations
const pF = new Set(baum(PROD, "docs/schalter").map(datei)), tF = new Set(baum(TETE, "docs/schalter").map(datei)), pM = new Set(baum(PROD, "supabase/migrations").map(datei)), tMl = baum(TETE, "supabase/migrations").map(datei), tM = new Set(tMl);
const karten = new Map(), migr = new Map(), seen = new Set();
for (const x of aeste) {
  if (seen.has(x.s)) continue; seen.add(x.s);
  for (const [p, da, m] of [["docs/schalter", pF, karten], ["supabase/migrations", pM, migr]]) for (const f of baum(x.s, p)) { const k = datei(f); if (da.has(k)) continue; const e = m.get(k); if (!e) m.set(k, { neu: x, alt: x }); else e.alt = x; }
}
for (const [k, e] of karten) if (/\.md$/.test(k)) setz("fiche", k.replace(/\.md$/, ""), tF.has(k) ? "TÊTE" : JETZT - e.neu.t < 864e5 ? "EN COURS" : "SANS DÉCISION", { am: e.alt.t, zweig: `${e.neu.b} @ ${kurz(e.neu.s)}` });
const STAND = JSON.parse(lies("stand-prod.json") || "{}"), STAG = JSON.parse(lies("stand-staging.json") || "{}");
const posé = new Set(STAND.migrationen || []), poséS = new Set(STAG.migrationen || []); const nr = (f) => f.split("_")[0];
for (const f of tMl) if (!posé.has(nr(f)) && nr(f) >= "20261112") setz("migration", f, pM.has(f) ? "SANS DÉCISION" : "TÊTE", { text: `dans le code${pM.has(f) ? " en production" : " de la tête"}, pas posée en production ; staging : ${poséS.has(nr(f)) ? "posée" : "non"}` });
for (const [f, e] of migr) if (/\.sql$/.test(f) && !tM.has(f)) setz("migration", f, posé.has(nr(f)) ? "POSÉE" : JETZT - e.neu.t < 864e5 ? "EN COURS" : "SANS DÉCISION", { am: e.alt.t, zweig: `${e.neu.b} @ ${kurz(e.neu.s)}` });
// D. clés lues par le code en production, pas allumées
const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/, SCH = new Map();
const leseKeys = (t, serveur) => { for (const m of t.matchAll(serveur ? /(?:read_from'?\s*->>?\s*|value\s*->>\s*)'([^']+)'/g : /(?:schalterAn|schalterWert|anKarte)\(\s*["'`]([^"'`]+)["'`]|SCHALTER[A-Z0-9_]*\s*=\s*["'`]([^"'`]+)["'`]|(?:^|[^A-Za-z])an\(\s*["'`]([^"'`]+)["'`]\s*\)/g)) { const k = m[1] || m[2] || m[3]; if (k && KEY.test(k)) SCH.set(k, (SCH.get(k) || 0) + 1); } };
for (const f of baum(PROD, "src").filter((f) => /\.(js|jsx)$/.test(f) && !/__tests__|\.test\./.test(f))) leseKeys(git("show", `${PROD}:${f}`), false);
const AN = new Set(["an", "ein", "tables", "kv", "server", "dual", "nachzug", "fiche", "eigene", "refus"]);
for (const k of SCH.keys()) { const w = (STAND.schalter || {})[k]; if (w !== undefined && AN.has(w)) continue; if (/:seit$/.test(k)) continue; setz("clé", k, "SANS DÉCISION", { text: w === undefined ? "absente de la carte" : `valeur « ${w} »` }); }
// E. annonces PRÊT
const ann = new Map();
for (const ordner of ["planspiel-direkt-1223/prets", "compte3", "."]) { const d = path.join(PLAN, ordner); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((x) => /\.md$/.test(x) && (ordner !== "." || x === "PRETS.md"))) for (const l of zeilen(fs.readFileSync(path.join(d, f), "utf8"))) if (/PR[ÊE]T|POSABLE|ALLUMABLE/.test(l)) for (const m of l.matchAll(/((?:c[1-4]|reprise|claude)\/[A-Za-z0-9._-]+)`?\s*@\s*`?([0-9a-f]{9,40})/g)) ann.set(m[1], { sha: m[2], f: `${ordner}/${f}` }); }
for (const [b, a] of ann) { let voll; try { voll = git("rev-parse", "--verify", "-q", `${a.sha}^{commit}`).trim(); } catch { setz("annonce", b, "SANS DÉCISION", { text: `sha ${a.sha} inconnu (${a.f})` }); continue; }
  if (vorfahr(voll, PROD)) continue; const t = vorfahr(voll, TETE); if (!t) { const l = lots.get(b); const cs = zeilen(git("rev-list", "--no-merges", voll, "--not", TETE)).map((h) => C.get(h)).filter((c) => c && c.n); const n = cs.reduce((x, c) => x + c.n, 0), da = cs.reduce((x, c) => x + Math.max(c.da, c.daT), 0); if (!l && (n === 0 || da / n >= 0.9)) continue; }
  setz("annonce", b, t ? "TÊTE" : "SANS DÉCISION", { zweig: `${b} @ ${kurz(voll)}`, text: `annoncé prêt dans ${a.f}` }); }
// F. fonctions Edge
for (const fn of STAND.funktionen || []) { const l = zeilen(git("log", "-1", "--format=%ct|%h|%s", PROD, "--", `supabase/functions/${fn.name}`))[0]; if (!l) continue; const [t, h, ...s] = l.split("|"); if (Number(t) * 1000 > Date.parse(fn.am) + 6e4) setz("fonction", fn.name, "SANS DÉCISION", { am: Number(t) * 1000, text: `changée par ${h} (${s.join("|").slice(0, 80)}) après la pose v${fn.version}` }); }
// ---- sortie
const D = (t) => (t ? new Date(t + 36e5).toISOString().replace(/^\d{4}-(\d\d)-(\d\d)T(\d\d:\d\d).*/, "$2.$1. $3") : ""), sauber = (t) => String(t || "").replace(/\|/g, "/").replace(/\s+/g, " ").trim();
const wie = new Map(); for (const r of REG) wie.set(r.stand, (wie.get(r.stand) || 0) + 1);
const offen = REG.filter((r) => r.stand === "SANS DÉCISION" || r.stand === "À REPRENDRE" || r.stand === "À POSER");
const ORDRE = [["À POSER", "À poser maintenant"], ["À REPRENDRE", "Oublié : à reprendre, puis à poser"], ["SANS DÉCISION", "Sans décision : quelqu'un doit regarder aujourd'hui"], ["TÊTE", "Dans la prochaine version : part à la prochaine pose"], ["EN COURS", "En cours : a bougé il y a moins de 24 heures"], ["ÉTEINTE EXPRÈS", "Clés gardées éteintes, avec la raison"], ["CHEF", "Attend le oui du Chef, ou refusé par lui"]];
const tab = (l) => ["| Quoi | Nom | Depuis | Où | Détail |", "|---|---|---|---|---|", ...l.map((r) => `| ${r.art} | ${sauber(r.name)} | ${D(r.am)} | ${sauber(r.zweig)} | ${sauber(r.v ? `${r.v.grund}${r.v.wer ? ` (${r.v.wer}, ${r.v.datum})` : ""}` : `${r.fehlt ? `${r.fehlt} lignes absentes ; ` : ""}${r.text || ""}`).slice(0, 260)} |`)].join("\n");
const rest = [...wie.keys()].filter((k) => !ORDRE.some(([o]) => o === k));
const md = `# REGISTRE : rien n'est oublié\n\n**Calculé le ${D(JETZT)} (Berlin) par \`registre.mjs\`. Ne pas écrire dedans : il est refait à chaque passage.**\nProduction \`${kurz(PROD)}\` (${STAND.paket || "?"}), état lu ${D(Date.parse(STAND.am || 0))} · prochaine version \`${TETE_ZWEIG}\` @ \`${kurz(TETE)}\`.\n\n| État | Combien |\n|---|---|\n${[...ORDRE.map(([k, t]) => [t, wie.get(k) || 0]), ...rest.map((k) => [`${k[0]}${k.slice(1).toLowerCase()} (classé)`, wie.get(k)])].map(([t, n]) => `| ${t} | **${n}** |`).join("\n")}\n\n${ORDRE.filter(([k]) => wie.get(k)).map(([k, t]) => `## ${t} (${wie.get(k)})\n\n${tab(REG.filter((r) => r.stand === k).sort((a, b) => (a.art + (b.am || 0)).localeCompare(b.art + (a.am || 0)) || a.name.localeCompare(b.name)))}\n`).join("\n")}\n## Classé : remplacé, abandonné, mesure\n\n${tab(REG.filter((r) => rest.includes(r.stand)).sort((a, b) => a.stand.localeCompare(b.stand) || a.name.localeCompare(b.name)))}\n`;
fs.writeFileSync(path.join(HIER, "REGISTRE.md"), md);
fs.writeFileSync(path.join(HIER, "REGISTRE.tsv"), ["art\tname\tstand\tdepuis\tou\tlignes\ttexte", ...REG.map((r) => [r.art, r.name, r.stand, D(r.am), r.zweig || "", r.fehlt || "", sauber(r.v ? r.v.grund : r.text)].join("\t"))].join("\n") + "\n");
const VL = path.join(HIER, "VERLAUF.tsv"); if (!fs.existsSync(VL)) fs.writeFileSync(VL, "am\tprod\ttete\toffen\tsans_decision\ta_reprendre\ta_poser\ttete_n\ten_cours\n");
fs.appendFileSync(VL, [new Date(JETZT).toISOString().slice(0, 16), kurz(PROD), kurz(TETE), offen.length, wie.get("SANS DÉCISION") || 0, wie.get("À REPRENDRE") || 0, wie.get("À POSER") || 0, wie.get("TÊTE") || 0, wie.get("EN COURS") || 0].join("\t") + "\n");
console.log([...wie].map(([k, n]) => `${k}: ${n}`).join(" · ")); const jeArt = {}; for (const r of offen) jeArt[r.art] = (jeArt[r.art] || 0) + 1; console.log("offen", offen.length, JSON.stringify(jeArt));
if (process.argv.includes("--tor") && offen.length) { console.error(`POSE ARRÊTÉE : ${offen.length} choses programmées sans place (voir REGISTRE.md).`); process.exit(1); }
