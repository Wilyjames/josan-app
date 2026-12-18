#!/usr/bin/env node
// ============================================================
//  C2-ALLUMAGE-ORDRE (lot F47, compte 2, 19.12.2026) — contrôle d'un document d'allumage, en LECTURE SEULE.
//  Lit la table « Ordre conseillé » (colonnes « Clé » et « Prérequis ») d'un fichier docs/plan-1217/allumage-*.md et vérifie,
//  pour chaque clé, dans l'ordre :
//   (a) qu'elle existe : fiche docs/schalter/<clé>.md (ou fiche qui la cite), entrée du manifeste
//       (scripts/messung-schalter-manifest.mjs : lue par le code ET pas dans `ohneFiche`), au moins un lecteur hors bancs ;
//   (b) que ses dépendances sont allumées AVANT elle (table, fiche, code) — sinon déjà « an » en prod ;
//       une dépendance « AUS » (copie, exclusion) ne doit être ni « an » en prod ni allumée avant ;
//   (c) qu'aucune clé ne touche la paie ou les projets (nom de clé) et que la fiche le dit (« Lohn/Projekte : manuell ») ;
//   (d) que `vernetzung:wirkung_projekte_1217` n'est JAMAIS « an » avec `vernetzung:pont_1218` ;
//   (e) aucun doublon ;
//   (f) la fiche porte « Empfehlung: an » et une ligne **Rückweg** ;
//   (g) la clé n'est pas déjà « an » en prod (sauf ligne marquée FAIT).
//  N'écrit rien, n'appelle aucun réseau, n'ouvre aucun fichier de paie (les lecteurs sont cherchés hors lohn*, woche.js…).
//
//  node scripts/c2-allumage/pruefen.mjs --check <fichier.md> [--check <suite.md>] [--prod <ist-prod.json>] [--coord <allumages.json>]
//                                       [--root <dépôt>] [--json]
//  Défauts : --prod = prod-an-extrait.json (relevé 20:30Z), --coord = allumages-coord.json (allumages de COORD après le relevé).
//  Sortie 0 : aucun écart ; 1 : au moins un écart ; 2 : usage.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

export const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/;
export const PONT = "vernetzung:pont_1218";
export const PROJEKTE = "vernetzung:wirkung_projekte_1217";
const PAIE_NOM = /lohn|gehalt|projekt|auftrag|auftraege|nachtrag|angebot|rechnung|factur/i;
// fichiers jamais ouverts (règle du Chef) : on ne les lit même pas pour chercher un lecteur
const PAIE_FICHIER = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|\/modules\/lohn\//;

const slug = (k) => `${k.replace(/[:._]/g, "-")}.md`;
const id10 = (k) => crypto.createHash("sha1").update(k).digest("hex").slice(0, 10);

// ---------- lecture du document d'allumage ----------
function zellen(ligne) {
  return ligne.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());
}
function backticks(s) {
  return [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()).filter((k) => KEY.test(k));
}

/** Rend les lignes de la (des) table(s) d'ordre : { nr, keys[], prereqText, fait, attente }. */
export function tableLesen(text) {
  const lignes = text.split(/\r?\n/);
  const rows = [];
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].trim().startsWith("|")) continue;
    const kopf = zellen(lignes[i]);
    const iCle = kopf.findIndex((c) => /^Cl[ée]s?$/i.test(c));
    const iPre = kopf.findIndex((c) => /Pr[ée]requis/i.test(c));
    if (iCle < 0 || iPre < 0 || !/^-+/.test(zellen(lignes[i + 1] || "|")[0] || "")) continue;
    let j = i + 2;
    for (; j < lignes.length && lignes[j].trim().startsWith("|"); j++) {
      const z = zellen(lignes[j]);
      const keys = backticks(z[iCle] || "");
      if (!keys.length) continue;
      const pre = z[iPre] || "";
      rows.push({ nr: z[0].replace(/\*/g, ""), keys, prereqText: pre, fait: /\bFAIT\b/.test(pre), attente: /EN ATTENTE/.test(pre) });
    }
    i = j;
  }
  return rows;
}

/** Prérequis d'une ligne : { alle: [[k,…] (ET de groupes OU)], aus: [k] }. Références « B.2 », « 7 », « B.8 a ». */
export function prereqLesen(row, rows, k = null) {
  const parNr = new Map(rows.map((r) => [r.nr.trim(), r]));
  const nrSeul = new Map(rows.map((r) => [r.nr.trim().split(/\s/)[0], r]));
  const aus = [];
  let t = row.prereqText.replace(/\*\*/g, "");
  // clés « AUS » : `k` AUS
  for (const m of t.matchAll(/`([^`]+)`\s*(?:\(\w+\)\s*)?AUS/g)) if (KEY.test(m[1])) aus.push(m[1]);
  // références « B.1 AUS »
  for (const m of t.matchAll(/\b([A-D]\.\d+)\s+AUS\b/g)) { const r = nrSeul.get(m[1]); if (r) aus.push(r.keys[0]); }
  t = t.replace(/`[^`]+`\s*(?:\(\w+\)\s*)?AUS/g, "").replace(/\b[A-D]\.\d+\s+AUS\b/g, "");
  t = t.replace(/migration\s+\d+/gi, "").replace(/\b\d{8,}\b/g, "").replace(/22:\d\d(:\d\d)?Z?/g, "");
  const groupes = [], mit = [];
  for (const seg of t.split(/;|\bet\b|\+/)) {
    const g = [];
    for (const k of backticks(seg)) g.push(k);
    for (const m of seg.matchAll(/\b([A-D]\.\d+)(?:\s+([ab])\b)?/g)) {
      const r = parNr.get(`${m[1]}${m[2] ? ` ${m[2]}` : ""}`) || nrSeul.get(m[1]);
      if (r) g.push(m[2] === "b" ? r.keys[r.keys.length - 1] : r.keys[0]);
    }
    if (/^\d+$/.test(row.nr.trim())) {
      const ohne = seg.replace(/`[^`]*`/g, "").replace(/\(.*?\)/g, (s) => (/^\(\d/.test(s) ? s : ""));
      for (const m of ohne.matchAll(/(?:^|[\s,(])(\d{1,2})(?=[\s,);]|$)/g)) { const r = nrSeul.get(m[1]); if (r && r !== row) g.push(r.keys[0]); }
    }
    const uniq = [...new Set(g)].filter((x) => (k ? x !== k : !row.keys.includes(x)));
    if (!uniq.length) continue;
    if (/\bavec\b/i.test(seg) && !/apr[èe]s/i.test(seg)) { mit.push(...uniq); continue; }
    if (/\bou\b|\//.test(seg) && uniq.length > 1) groupes.push(uniq);
    else for (const k of uniq) groupes.push([k]);
  }
  return { alle: groupes, aus: [...new Set(aus)], mit: [...new Set(mit)] };
}

// ---------- le dépôt ----------
function dateien(dir, ok) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") out.push(...dateien(p, ok)); }
    else if (ok(e.name, p)) out.push(p);
  }
  return out;
}

export function depotLesen(root) {
  const dir = path.join(root, "docs/schalter");
  const fiches = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.endsWith(".md")).map((n) => ({ n, s: fs.readFileSync(path.join(dir, n), "utf8") })) : [];
  const code = dateien(path.join(root, "src"), (n, p) => /\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n) && !PAIE_FICHIER.test(p.split(path.sep).join("/")))
    .map((p) => ({ p: path.relative(root, p).split(path.sep).join("/"), s: fs.readFileSync(p, "utf8") }));
  const sql = dateien(path.join(root, "supabase/migrations"), (n) => n.endsWith(".sql"))
    .map((p) => ({ p: path.relative(root, p).split(path.sep).join("/"), s: fs.readFileSync(p, "utf8") }));
  const manPfad = path.join(root, "src/modules/zwillingRegler/messung/schalterManifest.json");
  const manifest = fs.existsSync(manPfad) ? JSON.parse(fs.readFileSync(manPfad, "utf8")) : null;
  // les clés que le manifeste compte (même méthode que scripts/messung-schalter-manifest.mjs)
  return depotZaehlen({ fiches, code, sql, manifest });
}

/** Même dépôt que depotLesen, mais lu dans un commit git (`git cat-file`, aucun checkout). Les fichiers de paie (PAIE_FICHIER)
 *  sont écartés sur leur NOM, avant toute lecture : ils ne sont jamais ouverts. */
export function depotAusRef(ref, git = process.cwd()) {
  const run = (args, input) => execFileSync("git", ["-C", git, ...args], { input, maxBuffer: 1 << 30 });
  const namen = run(["ls-tree", "-r", "-z", "--name-only", ref, "--", "docs/schalter", "src", "supabase/migrations"]).toString("utf8").split("\0").filter(Boolean)
    .filter((p) => !PAIE_FICHIER.test(p) && !/\/(__tests__|node_modules)\//.test(p))
    .filter((p) => (/^docs\/schalter\/[^/]+\.md$/.test(p)) || (/^src\/.*\.(js|jsx|mjs)$/.test(p) && !/\.test\./.test(p)) || /^supabase\/migrations\/.*\.sql$/.test(p) || p === "src/modules/zwillingRegler/messung/schalterManifest.json");
  const buf = run(["cat-file", "--batch"], namen.map((p) => `${ref}:${p}`).join("\n") + "\n");
  const inhalt = new Map();
  let o = 0;
  for (const p of namen) {
    const nl = buf.indexOf(10, o);
    const kopf = buf.slice(o, nl).toString();
    const size = Number(kopf.split(" ")[2]);
    inhalt.set(p, buf.slice(nl + 1, nl + 1 + size).toString("utf8"));
    o = nl + 1 + size + 1;
  }
  const alle = [...inhalt];
  const fiches = alle.filter(([p]) => p.startsWith("docs/schalter/")).map(([p, s]) => ({ n: p.slice("docs/schalter/".length), s }));
  const code = alle.filter(([p]) => p.startsWith("src/") && !p.endsWith(".json")).map(([p, s]) => ({ p, s }));
  const sql = alle.filter(([p]) => p.startsWith("supabase/")).map(([p, s]) => ({ p, s }));
  const man = inhalt.get("src/modules/zwillingRegler/messung/schalterManifest.json");
  return depotZaehlen({ fiches, code, sql, manifest: man ? JSON.parse(man) : null, ref });
}

function depotZaehlen(d) {
  const gezaehlt = new Set();
  for (const f of d.sql) for (const m of f.s.matchAll(/value\s*->>\s*'([^']+)'/g)) if (KEY.test(m[1])) gezaehlt.add(m[1]);
  for (const f of d.code) {
    for (const m of f.s.matchAll(/schalterAn\w*\(\s*["']([^"']+)["']\s*\)/g)) if (KEY.test(m[1])) gezaehlt.add(m[1]);
    for (const m of f.s.matchAll(/[A-Z0-9_]*SCHALTER[A-Z0-9_]*\s*=\s*["']([^"']+)["']/g)) if (KEY.test(m[1])) gezaehlt.add(m[1]);
  }
  return { ...d, gezaehlt };
}

export function ficheVon(depot, k) {
  return depot.fiches.find((f) => f.n === slug(k)) || depot.fiches.find((f) => f.s.includes(k)) || null;
}

const MOT_DEP = /seulement avec|Effective seulement|Effet seulement|il faut AUSSI|erst wenn|nur mit|Voraussetzung|setzt .* voraus|pr[ée]requis|\bavec\b|\bmit\b|\bnach\b|apr[èe]s/i;
/** Dépendances dites par la fiche : en-tête (avant le premier « ## ») ou phrases à mot fort. */
export function ficheDeps(fiche, k) {
  if (!fiche) return { an: [], aus: [], mit: [] };
  const kopf = fiche.s.split(/\n## /)[0];
  const an = new Set(), aus = new Set(), mit = new Set();
  // phrases (coupées au point final), pour garder le mot de liaison avec la clé
  const saetze = kopf.replace(/\n(?!\n)/g, " ").split(/(?<=[.;])\s+(?=[A-ZÀ-Ü*«(`])|\n\n/);
  for (const satz of saetze) {
    // la ligne de retour décrit l'arrêt (« ou `x` AUS »), pas un prérequis
    if (/^\s*(\*\*)?(R(ü|ue)ckweg|Retour)/i.test(satz)) continue;
    // une clé read_from a toujours « : » (`kosten.quelle` est un champ, pas une clé)
    const keys = backticks(satz).filter((x) => x !== k && !/^read_from/.test(x) && x.includes(":"));
    if (!keys.length) continue;
    for (const x of keys) {
      const i = satz.indexOf(`\`${x}\``);
      const apres = satz.slice(i + x.length + 2, i + x.length + 40);
      if (/^\s*(\*\*)?AUS\b|^\)?\s*(\*\*)?AUS\)|^\s*\(?\s*AUS\b/.test(apres) || new RegExp(`\\(\`${x.replace(/[.:]/g, "\\$&")}\`\\s*AUS\\)`).test(satz)) aus.add(x);
      else if (/(données réelles|echte Daten)\s*AUS/i.test(satz) && /echte_daten/.test(x)) aus.add(x);
      else if (MOT_DEP.test(satz.slice(0, i + 1)) && !/remplac|ersetzt|wie die|comme|même forme|lit (aussi )?la clé/i.test(satz)) {
        // « avec » / « mit » seul (sans « après », « nach », « erst wenn »…) : allumage ENSEMBLE, l'ordre entre les deux est libre
        const vor = satz.slice(0, i + 1).replace(/\b(avec|mit)\b/gi, "");
        (MOT_DEP.test(vor) ? an : mit).add(x);
      }
    }
  }
  for (const x of an) mit.delete(x);
  return { an: [...an], aus: [...aus], mit: [...mit] };
}

/** Table du code : nom de constante → clé (`const NOM = "clé"`, exportée ou non). */
function konstanten(depot) {
  if (depot._konst) return depot._konst;
  const m = new Map();
  for (const f of depot.code) for (const x of f.s.matchAll(/const\s+([A-Za-z0-9_]+)\s*=\s*["']([^"']+)["']/g)) if (KEY.test(x[2]) && !m.has(x[1])) m.set(x[1], x[2]);
  depot._konst = m;
  return m;
}

/** Dépendances dites par le code : dans un fichier qui lit k, une expression `… && …` qui combine k avec une autre clé
 *  (littéral ou constante, même importée) ; précédée de « ! » : la clé doit être AUS. Les lignes de commentaire sont ignorées. */
export function codeDeps(depot, k) {
  const an = new Set(), aus = new Set(), lecteurs = [];
  const konst = konstanten(depot);
  const namenVon = (key) => [...konst].filter(([, v]) => v === key).map(([n]) => n);
  const meine = namenVon(k);
  const lit = (s) => s.includes(`"${k}"`) || s.includes(`'${k}'`);
  for (const f of depot.code) {
    const nutzt = lit(f.s) || meine.some((n) => new RegExp(`\\b${n}\\b`).test(f.s) && new RegExp(`import[^;]*\\b${n}\\b`).test(f.s));
    if (!nutzt) continue;
    if (lit(f.s)) lecteurs.push(f.p);
    // seulement la garde de k : le fichier qui POSE sa clé (littéral ou `const NOM = "k"`), pas un fichier qui l'importe
    if (!lit(f.s)) continue;
    for (const zeile of f.s.split("\n")) {
      const code = zeile.replace(/\/\/.*$/, "");
      if (!/&&/.test(code)) continue;
      // la garde de k : dans « A && B », k doit être la PREMIÈRE clé de l'expression (sinon c'est la garde d'une autre clé)
      const refs = [];
      for (const x of code.matchAll(/["']([^"']+)["']/g)) if (KEY.test(x[1])) refs.push([x.index, x[1]]);
      for (const [n, v] of konst) for (const x of code.matchAll(new RegExp(`\\b${n}\\b`, "g"))) refs.push([x.index, v]);
      refs.sort((u, w) => u[0] - w[0]);
      if (!refs.length || refs[0][1] !== k) continue;
      for (const x of code.matchAll(/(!?)\s*\w*\(?\s*\w*\s*,?\s*["']([^"']+)["']/g)) if (KEY.test(x[2]) && x[2] !== k) (x[1] ? aus : an).add(x[2]);
      for (const [n, v] of konst) {
        if (v === k || !new RegExp(`\\b${n}\\b`).test(code)) continue;
        (new RegExp(`!\\s*\\w*\\(?[^()]*\\b${n}\\b`).test(code) ? aus : an).add(v);
      }
    }
  }
  for (const f of depot.sql) if (f.s.includes(`'${k}'`) && /read_from|value\s*->>/.test(f.s)) lecteurs.push(f.p);
  return { an: [...an], aus: [...aus], lecteurs: [...new Set(lecteurs)] };
}

// ---------- état de prod ----------
export function prodLesen(prodPfad, coordPfad) {
  const an = new Set();
  const quelle = [];
  if (prodPfad && fs.existsSync(prodPfad)) {
    const j = JSON.parse(fs.readFileSync(prodPfad, "utf8"));
    for (const [k, v] of Object.entries(j.read_from || {})) if (v === "an") an.add(k);
    quelle.push(`${path.basename(prodPfad)} (${j.gelesen_am || "?"})`);
  }
  if (coordPfad && fs.existsSync(coordPfad)) {
    const j = JSON.parse(fs.readFileSync(coordPfad, "utf8"));
    for (const e of j.an || []) an.add(e.cle);
    for (const e of j.aus || []) an.delete(e.cle);
    quelle.push(path.basename(coordPfad));
  }
  return { an, quelle, bekannt: quelle.length > 0 };
}

// ---------- le contrôle ----------
export function pruefen(text, depot, prod, opts = {}) {
  // depot : un dépôt, ou { fuer(k) } qui rend le dépôt où lire la clé k (mode --pose=n, plusieurs branches)
  const D = (k) => (typeof depot.fuer === "function" ? depot.fuer(k) : depot);
  // clés allumées AVANT cette liste (documents d'allumage précédents, --apres) : comptent comme « an » pour (b), pas pour (g)
  const avant = opts.avant || new Set();
  const istAn = (x) => prod.an.has(x) || avant.has(x);
  const rows = tableLesen(text);
  const ecarts = [], avis = [];
  const e = (code, cle, msg) => ecarts.push({ code, cle, msg });
  const ordre = [];
  for (const r of rows) for (const k of r.keys) ordre.push({ k, row: r });
  const pos = new Map();
  const vus = new Set();
  ordre.forEach(({ k }, i) => {
    if (vus.has(k)) e("e", k, `doublon : la clé est citée deux fois (n° ${i + 1})`);
    else pos.set(k, i);
    vus.add(k);
  });
  const resultats = [];
  ordre.forEach(({ k, row }, i) => {
    if (pos.get(k) !== i) return;
    const dk = D(k);
    const fiche = ficheVon(dk, k);
    const cd = codeDeps(dk, k);
    const fd = ficheDeps(fiche, k);
    // ligne à deux clés (« `a` → `b` ») dont le prérequis vise l'une (« b_kurz : … ») : il ne vaut que pour elle
    const ziel = row.keys.length > 1 && /^\s*([a-z0-9_]+)\s*:/.exec(row.prereqText);
    const vise = ziel && row.keys.find((x) => x.split(/[:.]/).pop().includes(ziel[1]));
    const pr = vise && vise !== k ? { alle: [], aus: [], mit: [] } : prereqLesen(row, rows, k);
    // (a)
    if (!fiche) e("a", k, "aucune fiche docs/schalter/" + slug(k));
    const imManifest = dk.gezaehlt.has(k) && dk.manifest && !dk.manifest.ohneFiche.includes(id10(k));
    if (!imManifest) (opts.manifestAvis ? (code, cle, msg) => avis.push({ code, cle, msg }) : e)("a", k, dk.gezaehlt.has(k) ? "dans le code mais compté « ohneFiche » au manifeste" : "absente du manifeste (aucun schalterAn / …_SCHALTER / read_from ->> qui la lise)");
    if (!cd.lecteurs.length) e("a", k, "aucun lecteur dans le code (hors bancs)");
    // (b)
    const deps = new Map(); // clé → sources
    const add = (x, s) => { if (x === k) return; deps.set(x, [...(deps.get(x) || []), s]); };
    for (const g of pr.alle) if (g.length === 1) add(g[0], "table");
    for (const x of fd.an) add(x, "fiche");
    for (const x of cd.an) add(x, "code");
    const ouGroupes = pr.alle.filter((g) => g.length > 1);
    const allumeeAvant = (x) => pos.has(x) && pos.get(x) < i;
    for (const [x, src] of deps) {
      if (row.keys.includes(x) && row.keys.indexOf(x) < row.keys.indexOf(k)) continue;
      if (allumeeAvant(x) || istAn(x)) continue;
      if (pos.has(x)) e("b", k, `dépend de ${x} (${src.join("+")}), allumée APRÈS (n° ${pos.get(x) + 1} > n° ${i + 1})`);
      else e("b", k, `dépend de ${x} (${src.join("+")}), ni dans la liste ni « an » en prod${prod.bekannt ? "" : " (prod inconnue)"}`);
    }
    for (const x of new Set([...fd.mit, ...pr.mit])) {
      if (deps.has(x) || pos.has(x) || istAn(x)) continue;
      e("b", k, `à allumer avec ${x} (fiche), qui n'est ni dans la liste ni « an » en prod`);
    }
    for (const g of ouGroupes) if (!g.some((x) => allumeeAvant(x) || istAn(x))) e("b", k, `aucune des clés ${g.join(" / ")} n'est allumée avant ni « an » en prod`);
    const doitAus = new Set([...pr.aus, ...fd.aus, ...cd.aus]);
    for (const x of doitAus) {
      if (prod.an.has(x)) e("b", k, `exige ${x} AUS, mais elle est « an » en prod`);
      else if (avant.has(x)) e("b", k, `exige ${x} AUS, mais un document d'allumage précédent l'allume`);
      else if (pos.has(x)) e("b", k, `exige ${x} AUS, mais la liste l'allume (n° ${pos.get(x) + 1}) : les deux ne peuvent pas être effectives ensemble`);
    }
    // (c)
    if (PAIE_NOM.test(k)) e("c", k, "clé de paie ou de projets : « Lohn/Projekte : manuell, auf Wunsch des Chefs » — à retirer");
    // (d)
    if (k === PONT && (prod.an.has(PROJEKTE) || pos.has(PROJEKTE))) e("d", k, `${PROJEKTE} est « an »${prod.an.has(PROJEKTE) ? " en prod" : " dans la liste"} : le pont ne s'allume JAMAIS avec elle`);
    if (fiche && /Ne PAS allumer|nicht (ein)?schalten|nicht anschalten/i.test(fiche.s)) e("f", k, "la fiche dit « Ne PAS allumer » : à retirer de la liste");
    if (fiche && /projekt|projets?\b|\bLV\b/i.test(fiche.s) && !/Lohn\/Projekte\s*:\s*manuell/i.test(fiche.s)) avis.push({ code: "c", cle: k, msg: "la fiche parle de Projekte sans « Lohn/Projekte : manuell » : à relire à la main" });
    // (f)
    if (fiche && !/Empfehlung\s*(\*\*)?\s*:\s*(\*\*)?\s*an\b/i.test(fiche.s)) e("f", k, "la fiche ne porte pas « Empfehlung: an »");
    if (fiche && !/\*\*R(ü|ue)ckweg\*\*/.test(fiche.s)) e("f", k, /Retour|R(ü|ue)ckweg/i.test(fiche.s) ? "la fiche n'a pas de ligne **Rückweg** (le retour y est écrit autrement : « Retour… »)" : "la fiche n'a pas de ligne **Rückweg** ni de retour écrit");
    // (g)
    if (prod.an.has(k) && !row.fait) e("g", k, "déjà « an » en prod : ne pas la rallumer");
    resultats.push({ nr: row.nr, cle: k, depot: dk.ref || null, fait: row.fait, attente: row.attente, fiche: fiche?.n || null, lecteurs: cd.lecteurs.length, deps: [...deps.keys()], mit: [...new Set([...fd.mit, ...pr.mit])], ou: ouGroupes, aus: [...doitAus] });
  });
  // (d) aussi quand la liste allume wirkung_projekte sans le pont
  if (pos.has(PROJEKTE)) e("c", PROJEKTE, "clé de projets : jamais dans une liste d'allumage");
  return { cles: resultats, ecarts, avis };
}

// ---------- mode --pose=n (lot I39 C2-ALLUMAGE-POSE-N) ----------
export const C2_KEY = /\b((?:concept:v2_[a-z0-9_]+|zwilling:[a-z0-9_]+)_1219)\b/g;

/** Table « à ne pas poser » : colonnes « Clé » et « Raison » (sans « Prérequis ») → [{ cle, raison, etat }]. */
export function ausschlussLesen(text) {
  const lignes = text.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].trim().startsWith("|")) continue;
    const kopf = zellen(lignes[i]);
    const iCle = kopf.findIndex((c) => /^Cl[ée]s?$/i.test(c));
    const iGrund = kopf.findIndex((c) => /^Raison/i.test(c));
    const iEtat = kopf.findIndex((c) => /^(État|Etat|Décision)$/i.test(c));
    if (iCle < 0 || iGrund < 0 || kopf.some((c) => /Pr[ée]requis/i.test(c))) continue;
    let j = i + 2;
    for (; j < lignes.length && lignes[j].trim().startsWith("|"); j++) {
      const z = zellen(lignes[j]);
      for (const k of backticks(z[iCle] || "")) out.push({ cle: k, raison: z[iGrund] || "", etat: iEtat >= 0 ? z[iEtat] : "" });
    }
    i = j;
  }
  return out;
}

/** Colonne « Dans n » de la table d'ordre : clé → « oui » / « non ». */
export function dansNLesen(text) {
  const m = new Map();
  const lignes = text.split(/\r?\n/);
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].trim().startsWith("|")) continue;
    const kopf = zellen(lignes[i]);
    const iCle = kopf.findIndex((c) => /^Cl[ée]s?$/i.test(c));
    const iN = kopf.findIndex((c) => /^Dans n/i.test(c));
    if (iCle < 0 || iN < 0) continue;
    let j = i + 2;
    for (; j < lignes.length && lignes[j].trim().startsWith("|"); j++) {
      const z = zellen(lignes[j]);
      for (const k of backticks(z[iCle] || "")) m.set(k, /^\**oui/i.test(z[iN] || "") ? "oui" : "non");
    }
    i = j;
  }
  return m;
}

/** Les clés lues par une liste d'allumage précédente (sans les lignes FAIT ni EN ATTENTE). */
export function avantLesen(texts) {
  const s = new Set();
  for (const t of texts) for (const r of tableLesen(t)) if (!r.attente) for (const k of r.keys) s.add(k);
  return s;
}

/** Dépôts de la pose n : le premier est la pose n (à blanc), les suivants les branches qui portent les clés absentes. */
export function poseNDepots(refs, git) {
  const depots = refs.map((r) => depotAusRef(r, git));
  const voll = (d, k) => Boolean(ficheVon(d, k)) && codeDeps(d, k).lecteurs.length > 0;
  return {
    depots,
    n: depots[0],
    dansN: (k) => voll(depots[0], k),
    fuer: (k) => depots.find((d) => voll(d, k)) || depots.find((d) => ficheVon(d, k)) || depots[0],
    c2Cles: () => {
      const s = new Set();
      for (const d of depots) for (const f of d.code) for (const m of f.s.matchAll(C2_KEY)) s.add(m[1]);
      return s;
    },
  };
}

/** Contrôle de la liste c2 de la pose n : pruefen (a)–(g) dans le dépôt de chaque clé, puis
 *  (n) colonne « Dans n » juste ; (p) ligne **Profil** ; (h) aucune dépendance (même indirecte) au pont ni à une clé écartée ;
 *  (i) complétude : chaque clé c2 *_1219 du code est soit dans l'ordre, soit dans la table « à ne pas poser », jamais les deux. */
export function poseNPruefen(text, pn, prod, avant) {
  const ausschluss = ausschlussLesen(text);
  const aus = new Map(ausschluss.map((x) => [x.cle, x]));
  // une clé de la liste c2 n'est pas « allumée avant » même si un document précédent la cite : son rang est ici
  const rows = tableLesen(text);
  const hier = new Set(rows.flatMap((r) => r.keys));
  const vorher = new Set([...avant].filter((k) => !hier.has(k)));
  const r = pruefen(text, pn, prod, { avant: vorher, manifestAvis: true });
  const e = (code, cle, msg) => r.ecarts.push({ code, cle, msg });
  const spalte = dansNLesen(text);
  const depsVon = new Map(r.cles.map((c) => [c.cle, [...c.deps, ...c.mit, ...c.ou.flat()]]));
  for (const c of r.cles) {
    const k = c.cle;
    const ist = pn.dansN(k) ? "oui" : "non";
    if (spalte.has(k) && spalte.get(k) !== ist) e("n", k, `colonne « Dans n » = ${spalte.get(k)}, mais la pose n à blanc dit ${ist}`);
    c.dansN = ist;
    const fiche = ficheVon(pn.fuer(k), k);
    if (fiche && !/\*\*Profil\*\*\s*:/.test(fiche.s)) e("p", k, "la fiche n'a pas de ligne **Profil** :");
    // (h) fermeture des dépendances
    const gesehen = new Set();
    const stapel = [...(depsVon.get(k) || [])];
    while (stapel.length) {
      const x = stapel.pop();
      if (gesehen.has(x)) continue;
      gesehen.add(x);
      if (x === PONT) e("h", k, `dépend (directement ou non) de ${PONT} : jamais dans cette liste`);
      if (aus.has(x)) e("h", k, `dépend de ${x}, écartée ou en attente (« ${aus.get(x).raison.slice(0, 60)} »)`);
      for (const y of depsVon.get(x) || []) stapel.push(y);
    }
    if (fiche && /pont_1218/.test(fiche.s.split(/\n## /)[0])) e("h", k, `la fiche cite ${PONT} dans son en-tête`);
  }
  // (i) complétude et table d'exclusion
  const alle = pn.c2Cles();
  for (const k of alle) if (!hier.has(k) && !aus.has(k)) e("i", k, "clé c2 du code, ni dans l'ordre ni dans « à ne pas poser »");
  for (const [k, x] of aus) {
    if (hier.has(k)) e("i", k, "à la fois dans l'ordre et dans « à ne pas poser »");
    if (!x.raison.trim()) e("i", k, "écartée sans raison");
    if (!ficheVon(pn.fuer(k), k) && alle.has(k)) e("i", k, "écartée, mais sans fiche nulle part");
  }
  return { ...r, ausschluss, c2: [...alle].sort() };
}

function main(argv) {
  const arg = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const dateienArg = argv.flatMap((a, i) => (argv[i - 1] === "--check" ? a.split(",") : []));
  const datei = dateienArg[0];
  if (!datei) { console.error("usage : pruefen.mjs --check <allumage.md> [--pose=n [--refs r1,r2] [--apres d1,d2]] [--prod ist-prod.json] [--coord allumages.json] [--root dépôt] [--json]"); return 2; }
  const root = path.resolve(arg("--root") || process.cwd());
  const coordDefaut = path.join(path.dirname(fileURLToPath(import.meta.url)), "allumages-coord.json");
  const prodDefaut = path.join(path.dirname(fileURLToPath(import.meta.url)), "prod-an-extrait.json");
  const pose = (argv.find((a) => a.startsWith("--pose=")) || "").slice("--pose=".length) || arg("--pose");
  const hierDir = path.dirname(fileURLToPath(import.meta.url));
  // --pose=n : sources, documents précédents et état de prod de pose-n.json (chemins relatifs à ce dossier ; « ref:chemin » = lu dans git)
  const cfg = pose ? JSON.parse(fs.readFileSync(path.join(hierDir, `pose-${pose}.json`), "utf8")) : null;
  const ici = (p) => (p && !path.isAbsolute(p) ? path.join(hierDir, p) : p);
  const prod = prodLesen(arg("--prod") || ici(cfg?.prod) || prodDefaut, arg("--coord") || ici(cfg?.coord) || coordDefaut);
  const lire = (d) => (/^[\w./-]+:[^/]/.test(d) && !fs.existsSync(d) ? execFileSync("git", ["-C", root, "show", d]).toString("utf8") : fs.readFileSync(d, "utf8"));
  // plusieurs --check : les documents s'enchaînent (le second voit les clés du premier comme allumées avant)
  const text = dateienArg.map(lire).join("\n\n");
  let r;
  if (cfg) {
    const refs = arg("--refs") ? arg("--refs").split(",") : cfg.refs;
    const pn = poseNDepots(refs, root);
    const apres = (arg("--apres") ? arg("--apres").split(",") : cfg.apres).map((d) => lire(path.isAbsolute(d) || d.includes(":") ? d : path.join(root, d)));
    r = poseNPruefen(text, pn, prod, avantLesen(apres));
    r.refs = refs;
  } else r = pruefen(text, depotLesen(root), prod);
  if (argv.includes("--json")) console.log(JSON.stringify(r, null, 1));
  else {
    console.log(`${dateienArg.map((d) => path.basename(d)).join(" puis ")} · ${r.cles.length} clés · prod : ${prod.quelle.join(" + ") || "inconnue"}${cfg ? ` · pose ${pose} : ${r.refs.join(", ")}` : ""}`);
    r.cles.forEach((c, i) => console.log(`${String(i + 1).padStart(2)}. ${c.cle}${c.fait ? " (FAIT)" : ""}${c.attente ? " (EN ATTENTE)" : ""}${cfg ? ` · dans n ${c.dansN} · lu sur ${c.depot}` : ""} · fiche ${c.fiche || "—"} · lecteurs ${c.lecteurs} · dépend de ${c.deps.join(", ") || "—"}${c.mit.length ? ` · avec ${c.mit.join(", ")}` : ""}${c.aus.length ? ` · exige AUS ${c.aus.join(", ")}` : ""}`));
    if (cfg) console.log(`clés c2 *_1219 dans le code : ${r.c2.length} · dans l'ordre ${r.cles.length} · à ne pas poser ${r.ausschluss.length}`);
    console.log(r.ecarts.length ? `ÉCARTS (${r.ecarts.length}) :` : "aucun écart");
    for (const x of r.ecarts) console.log(`  (${x.code}) ${x.cle} — ${x.msg}`);
    if (r.avis.length) console.log(`À RELIRE (${r.avis.length}, sans effet sur la sortie) :`);
    for (const x of r.avis) console.log(`  (${x.code}?) ${x.cle} — ${x.msg}`);
  }
  return r.ecarts.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exitCode = main(process.argv.slice(2));
