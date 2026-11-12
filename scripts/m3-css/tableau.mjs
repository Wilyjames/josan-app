// =============================================================================
//  M3.chef-css · 11.11.2026 — LE TABLEAU DES DÉFAUTS, classé par gravité visible.
//  node scripts/m3-css/tableau.mjs m3-css-balayage/roh/*.jsonl > m3-css-balayage/DEFAUTS.md
//  (et m3-css-balayage/defauts.json pour les fenêtres des wagons)
//  Un défaut = une famille + un sélecteur ; on compte où il se voit (écrans, largeurs,
//  thèmes, profils). Le porteur probable vient d'un `git grep` de son ancre la plus précise.
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const dateien = process.argv.slice(2);
const zeilen = dateien.flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
const TOUCH = 1180;
const def = new Map();
const fehler = [];
let mesures = 0;
const ecrans = new Set();

const add = (fam, grav, sig, z, ex, wert) => {
  const k = fam + "‖" + sig;
  let d = def.get(k);
  if (!d) def.set(k, (d = { fam, grav, sig, ex, views: new Set(), breiten: new Set(), themes: new Set(), profils: new Set(), n: 0, pire: wert }));
  d.grav = Math.min(d.grav, grav);
  d.views.add(z.view); d.breiten.add(z.breite); d.themes.add(z.theme); d.profils.add(z.profil); d.n++;
  if (typeof wert === "number" && (d.pire == null || (fam === "contraste" ? wert < d.pire : wert > d.pire))) { d.pire = wert; d.ex = ex; }
};
// le chemin court du sélecteur : sans les data-anker variables numériques
const norm = (s) => String(s || "").replace(/\[data-anker="([^"]*?)[-.]\d+[^"]*"\]/g, '[data-anker="$1-…"]')
  .replace(/\[data-anker="(menue-eintrag|ma-tab|zentrale\.[a-z]+)[-.][^"]*"\]/g, '[data-anker="$1-*"]').replace(/\.on\b|\.an\b|\.aktiv\b/g, "");

const varsGesehen = new Map();
for (const z of zeilen) {
  if (z.fehler) { fehler.push(z); continue; }
  mesures++; ecrans.add(z.profil + "/" + z.view);
  if (z.hscroll) {
    const f0 = z.hscroll.fautifs[0];
    add("hscroll", 1, norm(f0 ? f0.s : "page"), z, `scrollWidth ${z.hscroll.scrollWidth} > ${z.breite} ; ${(z.hscroll.fautifs || []).slice(0, 3).map((f) => f.s + " (→" + f.droite + ")").join(" ; ")}`, z.hscroll.scrollWidth - z.breite);
  }
  for (const t of z.texteDeborde || []) add("texte-deborde", t.cas === "ecran" ? 1 : 2, norm(t.s) + (t.cas.startsWith("coupe") ? " ⟂coupé" : t.cas === "ecran" ? " ⟂écran" : " ⟂boîte"), z, `« ${t.t} » +${t.de}px (${t.cas})`, t.de);
  for (const o of z.chevauchement || []) add("chevauchement", 1, norm(o.a) + " ✕ " + norm(o.b), z, `« ${o.ta} » ✕ « ${o.tb} » ${o.px}`, null);
  for (const s of z.sticky || []) add("sticky-transparent", 2, norm(s.s), z, `${s.pos} fond ${s.bg} « ${s.t} »`, null);
  for (const c of z.contraste || []) add("contraste", c.ratio < 3 ? 2 : 3, norm(c.s), z, `« ${c.t} » ${c.ratio}:1 (seuil ${c.seuil}) ${c.fg} sur ${c.bg}`, c.ratio);
  for (const c of z.ciblePetite || []) add("cible<44", z.breite <= TOUCH ? 3 : 4, norm(c.s), z, `« ${c.t} » ${c.wh}`, null);
  if (z.cls > 0.1) add("cls", 2, z.view, z, `CLS ${z.cls}`, z.cls);
  for (const s of z.sombreCasse || []) add("sombre-casse", 2, norm(s.s), z, `fond ${s.bg} ${s.wh} « ${s.t} »`, null);
  for (const v of z.varNonDefinie || []) if (!varsGesehen.has(v.v)) varsGesehen.set(v.v, { wo: v.wo, z });
}

// var(--x) : candidat seulement si AUCUNE définition n'existe dans les sources (--x: … ou setProperty("--x"))
const definiert = (v) => {
  try {
    execFileSync("git", ["grep", "-q", "-E", `${v.replace(/[-]/g, "\\-")}\\s*:|["'\`]${v.replace(/[-]/g, "\\-")}["'\`]`, "--", "src", "index.html", ":!src/**/__tests__/**", ":!**/*.test.js", ":!**/*.test.jsx"], { stdio: "ignore" });
    return true;
  } catch { return false; }
};
for (const [v, { wo, z }] of varsGesehen) if (!definiert(v)) add("var-non-definie", 2, v, z, `référencée sans repli : ${wo}`, null);

// porteur probable : le fichier source qui porte l'ancre la plus précise
const cache = new Map();
const porteur = (sig) => {
  const s = sig.split(" ✕ ")[0];
  const anker = [...s.matchAll(/data-anker="([^"…]+)/g)].map((m) => m[1]).pop();
  const klassen = [...s.matchAll(/\.([\w-]{3,})/g)].map((m) => m[1]);
  const kandidaten = [anker, ...klassen.reverse()].filter(Boolean);
  for (const k of kandidaten) {
    if (cache.has(k)) { if (cache.get(k)) return cache.get(k); continue; }
    let r = "";
    try { r = execFileSync("git", ["grep", "-l", "-F", k, "--", "src", ":!src/**/__tests__/**", ":!**/*.test.js"], { encoding: "utf8" }).split("\n").filter(Boolean).slice(0, 3).join(", "); } catch { r = ""; }
    cache.set(k, r);
    if (r) return k + " → " + r;
  }
  return "";
};
// Exclus de la correction (mesure seule, constat au porteur)
const AUSSCHLUSS = [
  [/kf-lt-|FahrzeugBedarf/, "hotfix A a/hotfix-fuhrpark-kw-1111"],
  [/rubrik|wtopic|team-rubr/i, "hotfix A a/hotfix-team-rubriken-1111 (à vérifier)"],
  [/responsive-planung|\bresp-plan/, "M1.zero-responsive"],
  [/material\/|\.mat-|\bmat[A-Z]/, "M1.zero-responsive (material)"],
  [/\.ks-|kraftstoff/i, "M1.zero-responsive (kraftstoff)"],
];
const ausschluss = (d, p) => { for (const [re, wer] of AUSSCHLUSS) if (re.test(d.sig) || (/FahrzeugBedarf|responsive-planung/.test(p) && re.test(p))) return wer; if ([...d.views].every((v) => /^(material|matverfolgung|fuel)$/.test(v))) return "M1.zero-responsive (écran)"; return ""; };

const liste = [...def.values()].map((d) => { const p = porteur(d.sig); return { ...d, porteur: p, exclu: ausschluss(d, p), poids: (5 - d.grav) * 1000 + d.views.size * 20 + d.breiten.size * 5 + d.profils.size * 3 + d.themes.size }; })
  .sort((a, b) => a.grav - b.grav || b.poids - a.poids);

const GN = { 1: "G1 cassé (texte illisible / page qui glisse)", 2: "G2 net (coupé, transparent, contraste < 3, var morte, CLS)", 3: "G3 gêne (contraste < 4,5, cible < 44 tactile)", 4: "G4 bureau (cible < 44 à ≥ 1280)" };
const rng = (s) => { const a = [...s].sort((x, y) => x - y); return a.length > 3 ? `${a[0]}–${a[a.length - 1]} (${a.length})` : a.join(","); };
const out = [];
out.push(`# Balayage CSS — tableau des défauts (M3.chef-css, 11.11.2026)`, "",
  `Sonde : \`scripts/m3-css/sonde.mjs\` (mesure : \`scripts/m3-css/messen.js\`), vite local + Chromium, réseau bloqué hors 127.0.0.1.`,
  `Base : ${execFileSync("git", ["rev-parse", "--short=10", "HEAD"], { encoding: "utf8" }).trim()}. ${mesures} mesures, ${ecrans.size} écrans×profil, ${fehler.length} écrans en erreur. Défauts distincts : ${liste.length}.`, "",
  "Familles : hscroll (page plus large que l'écran) · texte-deborde (⟂écran / ⟂boîte / ⟂coupé sans ellipse) · chevauchement (texte sur texte, jugé au point peint) · sticky-transparent · contraste (WCAG, 4,5 / 3 gros texte) · var-non-definie (aucune définition dans src) · cible<44 · cls (> 0,1).", "");
const sum = {};
for (const d of liste) { const k = d.fam + " G" + d.grav; sum[k] = (sum[k] || 0) + 1; }
out.push("| famille × gravité | défauts |", "|---|---|", ...Object.entries(sum).sort().map(([k, v]) => `| ${k} | ${v} |`), "");
for (const g of [1, 2, 3, 4]) {
  const teil = liste.filter((d) => d.grav === g);
  if (!teil.length) continue;
  out.push(`## ${GN[g]} — ${teil.length}`, "", "| # | famille | sélecteur | exemple (pire) | écrans | largeurs | thèmes | profils | porteur probable | exclu → |", "|---|---|---|---|---|---|---|---|---|---|");
  const max = g >= 3 ? 150 : 400;
  teil.slice(0, max).forEach((d, i) => out.push(`| ${g}.${i + 1} | ${d.fam} | \`${d.sig.replace(/\|/g, "\\|").slice(0, 140)}\` | ${String(d.ex).replace(/\|/g, "\\|").slice(0, 160)} | ${[...d.views].slice(0, 6).join(" ")}${d.views.size > 6 ? " +" + (d.views.size - 6) : ""} | ${rng(d.breiten)} | ${[...d.themes].join("/")} | ${[...d.profils].join(" ")} | ${d.porteur.slice(0, 110)} | ${d.exclu} |`));
  if (teil.length > max) out.push(`| … | ${teil.length - max} de plus dans defauts.json | | | | | | | | |`);
  out.push("");
}
if (fehler.length) { out.push("## Écrans en erreur (non mesurés)", "", ...fehler.map((f) => `- ${f.profil}/${f.theme} ${f.view} : ${f.fehler}`), ""); }
fs.writeFileSync("m3-css-balayage/defauts.json", JSON.stringify(liste.map((d) => ({ ...d, views: [...d.views], breiten: [...d.breiten], themes: [...d.themes], profils: [...d.profils] })), null, 1));
process.stdout.write(out.join("\n") + "\n");
