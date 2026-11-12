// =============================================================================
//  M3.chef-css · 12.11.2026 — AUDIT CSS COMPLET : JSONL de la sonde → docs/audit-css-1111/<profil>.json
//  node scripts/m3-css/audit-json.mjs [--racine <worktree d'audit>] <profil> <sortie.json> <a.jsonl> [b.jsonl …]
//  Une case = (écran, largeur, thème). CHAQUE case figure, même vide (statut "ok"), même en erreur
//  (statut "erreur") : c'est la preuve de couverture. Le résumé donne cases passées / avec défaut / par critère.
//  Critères : hscroll · texte-deborde · chevauchement · cible<44 · contraste · var-non-definie ·
//             sticky-transparent · cls>0,1 · sombre-casse. Tactile simulé ≤ 1180, souris au-delà.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

// --racine <worktree d'audit> : la tête (base) et les sources (porteur, var définies) sont lues LÀ, pas dans le dossier
// courant (constat M3.audit-gf : lancé depuis la branche de rapport, l'outil datait l'audit d'une tête non mesurée).
const argv = process.argv.slice(2);
const iR = argv.indexOf("--racine");
const RACINE = iR >= 0 ? argv.splice(iR, 2)[1] : process.cwd();
const [profil, sortie, ...dateien] = argv;
if (!profil || !sortie || !dateien.length) { console.error("usage : audit-json.mjs <profil> <sortie.json> <a.jsonl>…"); process.exit(2); }
const zeilen = dateien.flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))).filter((z) => z.profil === profil);

// 12.11 (M3.audit-gf) : ':!src/**/__tests__/**' n'exclut PAS src/__tests__/ (wildmatch) — exclusions explicites ajoutées.
// le porteur probable : fichier source qui porte l'ancre ou la classe la plus précise du sélecteur
const cache = new Map();
const porteur = (s) => {
  const anker = [...String(s).matchAll(/data-anker="([^"…]+)/g)].map((m) => m[1]).pop();
  const klassen = [...String(s).matchAll(/\.([\w-]{3,})/g)].map((m) => m[1]).reverse();
  for (const k of [anker, ...klassen].filter(Boolean)) {
    if (!cache.has(k)) {
      let r = "";
      try { r = execFileSync("git", ["grep", "-l", "-F", k, "--", "src", ":!src/**/__tests__/**", ":!src/__tests__/**", ":!src/diagnose/**", ":!**/*.md", ":!**/*.test.js", ":!**/*.test.jsx"], { encoding: "utf8", cwd: RACINE }).split("\n").filter(Boolean).slice(0, 2).join(", "); } catch { r = ""; }
      cache.set(k, r);
    }
    if (cache.get(k)) return cache.get(k);
  }
  return "";
};

// var(--x) : défaut seulement si AUCUNE définition n'existe dans les sources (--x: … ou "--x" posé par JS)
const vcache = new Map();
const definiert = (v) => {
  if (!vcache.has(v)) {
    const e = v.replace(/[-]/g, "\\-");
    let ok = true;
    try { execFileSync("git", ["grep", "-q", "-E", `${e}\\s*:|["'\`]${e}["'\`]`, "--", "src", "index.html", ":!src/**/__tests__/**", ":!src/__tests__/**", ":!src/diagnose/**", ":!**/*.md", ":!**/*.test.js", ":!**/*.test.jsx"], { stdio: "ignore", cwd: RACINE }); } catch { ok = false; }
    vcache.set(v, ok);
  }
  return vcache.get(v);
};

const defauts = (z) => {
  const d = [];
  if (z.hscroll) d.push({ critere: "hscroll", selecteur: z.hscroll.fautifs?.[0]?.s || "page", mesure: `scrollWidth ${z.hscroll.scrollWidth} > ${z.breite}` });
  for (const t of z.texteDeborde || []) d.push({ critere: "texte-deborde", selecteur: t.s, mesure: `« ${t.t} » +${t.de}px (${t.cas})` });
  for (const o of z.chevauchement || []) d.push({ critere: "chevauchement", selecteur: `${o.a} ✕ ${o.b}`, mesure: `« ${o.ta} » ✕ « ${o.tb} » ${o.px}` });
  // 12.11 (M3.audit-admin) : 44 px est le plancher du POUCE ; à la souris le plancher WCAG 2.5.8 est 24 px. Le défaut reste
  // « cible<44 » (ordre du propriétaire), mais chaque cas porte `sous24` pour que le résumé sépare les deux lectures.
  for (const c of z.ciblePetite || []) { const [w, h] = String(c.wh).split("x").map(Number); d.push({ critere: "cible<44", selecteur: c.s, mesure: `« ${c.t} » ${c.wh}${z.touch ? " (tactile)" : " (souris)"}`, tactile: !!z.touch, sous24: Math.min(w, h) < 24 }); }
  for (const c of z.contraste || []) d.push({ critere: "contraste", selecteur: c.s, mesure: `« ${c.t} » ${c.ratio}:1 (seuil ${c.seuil}) ${c.fg} sur ${c.bg}` });
  for (const v of (z.varNonDefinie || []).filter((x) => !definiert(x.v))) d.push({ critere: "var-non-definie", selecteur: v.v, mesure: `sans repli : ${v.wo}` });
  for (const s of z.sticky || []) d.push({ critere: "sticky-transparent", selecteur: s.s, mesure: `${s.pos} fond ${s.bg}` });
  if (z.cls > 0.1) d.push({ critere: "cls", selecteur: z.view, mesure: `CLS ${z.cls}` });
  for (const s of z.sombreCasse || []) d.push({ critere: "sombre-casse", selecteur: s.s, mesure: `fond ${s.bg} ${s.wh}` });
  for (const x of d) x.porteur = x.critere === "var-non-definie" || x.critere === "cls" ? "" : porteur(x.selecteur);
  return d;
};

// la dernière mesure d'une case gagne (une reprise remplace une erreur)
const cases = new Map();
for (const z of zeilen) {
  if (z.breite == null) continue;
  const k = `${z.view}|${z.breite}|${z.theme}`;
  const alt = cases.get(k);
  if (alt && !alt.fehler && z.fehler) continue;
  cases.set(k, z);
}
const ecrans = [...new Set(zeilen.map((z) => z.view))].sort();
const largeurs = [...new Set(zeilen.map((z) => z.breite).filter((b) => b != null))].sort((a, b) => a - b);
const themes = [...new Set(zeilen.map((z) => z.theme))].sort();
const liste = [];
const parCritere = {};
let passees = 0, avecDefaut = 0, erreurs = 0, manquantes = 0;
for (const e of ecrans) for (const b of largeurs) for (const t of themes) {
  const z = cases.get(`${e}|${b}|${t}`);
  if (!z) { manquantes++; liste.push({ ecran: e, largeur: b, theme: t, tactile: b <= 1180, statut: "manquante", defauts: [] }); continue; }
  if (z.fehler) { erreurs++; liste.push({ ecran: e, largeur: b, theme: t, tactile: !!z.touch, statut: "erreur", erreur: z.fehler, defauts: [] }); continue; }
  passees++;
  const d = defauts(z);
  if (d.length) avecDefaut++;
  for (const x of d) { parCritere[x.critere] = (parCritere[x.critere] || 0) + 1; if (x.critere === "cible<44") { const k = `cible<44 ${x.tactile ? "tactile" : "souris"}${x.sous24 ? " <24" : " 24-43"}`; parCritere[k] = (parCritere[k] || 0) + 1; } }
  liste.push({ ecran: e, largeur: b, theme: t, tactile: !!z.touch, pfad: z.pfad, statut: d.length ? "defauts" : "ok", defauts: d });
}
const total = ecrans.length * largeurs.length * themes.length;
let base = "";
try { base = execFileSync("git", ["rev-parse", "--short=10", "HEAD"], { encoding: "utf8", cwd: RACINE }).trim(); } catch { /* hors dépôt */ }
const patchApp = (() => { try { return execFileSync("git", ["diff", "--stat", "--", "src/legacy/App.jsx"], { encoding: "utf8", cwd: RACINE }).trim() ? " + PATCH-App.jsx (arbre)" : ""; } catch { return ""; } })();
base += patchApp;
const resume = { cases: total, passees, avecDefaut, sansDefaut: passees - avecDefaut, erreurs, manquantes, couverture: total ? `${passees}/${total}` : "0/0", parCritere };
fs.mkdirSync(path.dirname(sortie), { recursive: true });
fs.writeFileSync(sortie, JSON.stringify({ profil, base, genere: new Date().toISOString(), matrice: { ecrans, largeurs, themes, tactileJusqua: 1180 }, resume, cases: liste }, null, 1) + "\n");
console.log(JSON.stringify({ profil, ecrans: ecrans.length, ...resume }));
