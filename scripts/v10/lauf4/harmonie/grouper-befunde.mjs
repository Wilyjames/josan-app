// ============================================================
//  REGROUPER LES DÉFAUTS D'HARMONIE AVANT DE LES DONNER À CORRIGER.
//
//  Le paquet 3 a produit 120 « défauts » sur les 15 vues de master. Regardés
//  de près, c'était UN SEUL élément : quatre noms de salariés tronqués dans le
//  menu latéral (#side-nav > div.side-grp.mvs-grp > … > span), que chaque vue
//  réaffiche. Donner cette liste telle quelle enverrait M6 trente fois sur le
//  même <span>.
//
//  On regroupe donc par ce qui identifie l'élément fautif — l'art du défaut,
//  son sélecteur, son chemin, et le texte vu — en gardant la liste des vues et
//  des largeurs où il paraît. Un défaut qui revient sur TOUTES les vues d'un
//  profil vit dans la coque, pas dans l'écran : la ligne le dit.
//
//   node scripts/v10/lauf4/harmonie/grouper-befunde.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const DOSSIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4");
const SOURCE = join(DOSSIER, "BEFUNDE-M3-HARMONIE.jsonl");
const CIBLE = join(DOSSIER, "BEFUNDE-M3-HARMONIE-GROUPES.jsonl");

if (!existsSync(SOURCE)) { console.log("BEFUNDE-M3-HARMONIE.jsonl : absent"); process.exit(0); }

const brut = readFileSync(SOURCE, "utf8").split("\n").filter((s) => s.trim()).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);

// Combien de vues chaque profil compte : « sur toutes les vues » se prouve
// contre les vues AUDITÉES (SCHIRM-HARMONIE.jsonl), jamais contre celles qui
// portent un défaut. Compté sur les défauts, un défaut isolé paraissait tenir
// « toutes les vues » de son profil — une vue sur une — et partait en coque.
const vuesParProfil = {};
const MESURES = join(DOSSIER, "SCHIRM-HARMONIE.jsonl");
if (existsSync(MESURES)) {
  for (const s of readFileSync(MESURES, "utf8").split("\n")) {
    if (!s.trim()) continue;
    try {
      const m = JSON.parse(s);
      if (m.profil && m.vue) (vuesParProfil[m.profil] = vuesParProfil[m.profil] || new Set()).add(m.vue);
    } catch { /* une ligne illisible ne fausse pas le compte */ }
  }
}

const DANS_LA_COQUE = /^(#side-nav|#topbar|header|nav|footer|aside|\[role="?(banner|navigation)"?\])/i;

const groupes = new Map();
const horsHarmonie = [];
for (const d of brut) {
  // Les constats d'un autre ordre (les écrans sans adresse, classe I) ne se
  // regroupent pas par élément : ils passent tels quels.
  if (!d.art || !d.detail) { horsHarmonie.push(d); continue; }
  const det = d.detail || {};
  // La clé NE PORTE PAS le texte vu : quatre noms de salariés coupés par le même
  // <span> du menu sont UN élément à corriger, pas quatre. Les textes sont
  // gardés à côté, en échantillon — ils montrent ce que la coupure mange.
  // Pour un mot suspect (undefined, NaN…) le motif compte, lui : deux motifs
  // différents sur le même élément sont deux trous différents.
  const cle = [d.art, det.sel || "", det.chemin || "", d.art === "mot_suspect" ? det.motif || "" : ""].join("§");
  if (!groupes.has(cle)) {
    groupes.set(cle, {
      klasse: d.klasse || "B", lot: d.lot || "M3-HARMONIE", art: d.art,
      sel: det.sel || null, classes: det.classes || null, chemin: det.chemin || null,
      textes_vus: new Set(),
      detail_exemple: det, occurrences: 0,
      komponente: d.komponente || null, regel_css: d.regel_css || null,
      portee_profils: d.portee_profils || null, korrektur_proposee: d.korrektur_proposee || null,
      profils: new Set(), vues: new Set(), largeurs: new Set(), themes: new Set(), captures: [],
      pires: [],
    });
  }
  const g = groupes.get(cle);
  g.occurrences += 1;
  const t = det.vu || det.texte || det.motif;
  if (t && g.textes_vus.size < 6) g.textes_vus.add(String(t).slice(0, 60));
  if (d.profil) g.profils.add(d.profil);
  if (d.vue) g.vues.add(d.vue);
  if (d.largeur) g.largeurs.add(d.largeur);
  if (d.theme) g.themes.add(d.theme);
  if (typeof det.ratio === "number") g.pires.push(det.ratio);
  if (d.capture && g.captures.length < 3) g.captures.push(d.capture);
}

const sortie = [...groupes.values()].map((g) => {
  const profils = [...g.profils];
  // Dans la coque si le chemin y part, ou s'il paraît sur TOUTES les vues d'un
  // profil : alors ce n'est pas l'écran qu'il faut corriger.
  const parLeChemin = DANS_LA_COQUE.test(String(g.chemin || ""));
  const partout = profils.length > 0 && profils.every((p) => vuesParProfil[p] && g.vues.size >= vuesParProfil[p].size);
  const portee = parLeChemin || partout ? "coque" : "vue";
  return {
    klasse: g.klasse, lot: g.lot, art: g.art, portee,
    sel: g.sel, classes: g.classes, chemin: g.chemin, textes_vus: [...g.textes_vus],
    komponente: g.komponente, regel_css: g.regel_css, portee_profils: g.portee_profils, korrektur_proposee: g.korrektur_proposee,
    occurrences: g.occurrences,
    profils, vues: [...g.vues].sort(), largeurs: [...g.largeurs].sort((a, b) => a - b),
    themes: [...g.themes].sort(),
    // L ordre du 12.10 met le poids sur le SOMBRE : un defaut qui n existe QUE
    // la est celui qu on cherche, et il se distingue de celui que les deux
    // themes portent (qui vient de la mise en page, pas des couleurs du theme).
    seulement_en_sombre: g.themes.size === 1 && g.themes.has("dark"),
    seulement_en_clair: g.themes.size === 1 && g.themes.has("light"),
    // Un contraste a 4,45 pour un seuil de 4,5 n est pas du meme ordre qu un
    // contraste a 2,6 : la gravite se dit, pour que la correction commence par
    // ce qui se voit. Rien n est cache pour autant.
    ratio_pire: g.pires.length ? Math.min(...g.pires) : null,
    gravite: g.pires.length ? (Math.min(...g.pires) < 3 ? "franc" : Math.min(...g.pires) < 4.2 ? "net" : "limite") : null,
    captures: g.captures,
    detail_exemple: g.detail_exemple,
    note: portee === "coque"
      ? `un seul element, reaffiche par chaque ecran (${g.vues.size} vues) : a corriger UNE fois dans la coque, pas par vue`
      : "propre a cet ecran",
  };
}).sort((a, b) => (a.klasse === b.klasse ? b.occurrences - a.occurrences : a.klasse === "B" ? -1 : 1));

console.log("→ enchainer regles-du-groupe.mjs --ecrire : il ajoute a chaque groupe les lignes de styles.js qui posent sa couleur (ce groupeur les ecraserait sinon)");
writeFileSync(CIBLE, [...sortie, ...horsHarmonie].map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
const aCorriger = sortie.filter((g) => g.klasse === "B");
const aSavoir = sortie.filter((g) => g.klasse !== "B");
console.log(`${brut.length} lignes brutes → ${aCorriger.length} DEFAUT(S) a corriger + ${aSavoir.length} constat(s) INFO + ${horsHarmonie.length} d un autre ordre`);
console.log(`   dont propres au SOMBRE : ${aCorriger.filter((g) => g.seulement_en_sombre).length} defaut(s)`);
for (const g of aCorriger.slice(0, 10)) {
  console.log(`  ${String(g.occurrences).padStart(4)}x ${(g.seulement_en_sombre ? "SOMBRE" : g.themes.join("+") || "-").padEnd(11)} ${g.art.padEnd(24)} ${(g.sel || "?").padEnd(22)} ${g.gravite ? "ratio " + g.ratio_pire + " (" + g.gravite + ")" : ""} ${g.vues.length}v`);
}
