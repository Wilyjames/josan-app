// LA PRISE SE CHERCHE PAR SON NOM, JAMAIS PAR LE NUMÉRO DE LIGNE CITÉ —
//   node _outils/prise-par-nom.mjs <portes.json> [--max N]
//
// POURQUOI CET OUTIL EXISTE, ET CE QU'IL REMPLACE. `manque-comble.mjs` (14.10) cherchait, pour chaque
// ligne du registre qui DÉCLARE un manque d'ancre, si la ligne citée en porte une aujourd'hui — en
// relisant `src.slice(L-2, L+1)`, soit trois lignes autour du numéro cité. Il a rendu « 116 lignes
// déclarent un manque · 6 portent une prise · 0 porte gagnée », et ce 0 a motivé 135 portes du
// groupe IV. IL ÉTAIT AVEUGLE : un numéro de ligne appartient à l'arbre où il a été écrit. Mon
// registre cite la ligne 508 de MaChatSchichten.jsx pour la bulle de chat « sans aucun attribut
// DOM » ; au socle l'ancre est à la ligne 510 et le bouton de retrait a la sienne à la 528. Deux
// lignes de dérive, cinq portes manquées.
//
// CE QUE CELUI-CI FAIT. Il résout le FICHIER cité (jamais la ligne) et y cherche les prises PAR
// ÉLÉMENT, c'est-à-dire les attributs dont la valeur est une EXPRESSION et non une constante :
// `data-anker={"x." + id}`, `data-id={d.id}`, `testId={"dok-zurueck-" + d.id}`. Une ancre constante
// ne désigne pas un élément parmi n : elle est la même sur chaque rangée, et c'est précisément le
// piège que mon registre nomme vingt fois.
//
// ET IL CROISE AVEC LE SEUL DÉNOMINATEUR HONNÊTE. Une prise ne sert à rien si le geste ne sait pas la
// viser. L'outil relève donc les clefs présentes dans l'eingabe de CHAQUE geste EN FAUTE (leur
// INTERSECTION, pas leur union : une clef présente dans un geste sur 46 ne porte pas un gabarit), en
// écartant les valeurs de remplacement « <…> » et « {…} », que l'écran ne rend jamais.
//
// CE N'EST PAS UN VERDICT, et c'est la leçon la plus chère de cette fenêtre : « l'ancre existe » n'a
// jamais voulu dire « la porte est libre ». L'outil rend une LISTE COURTE À RELIRE À LA MAIN, fichier
// ouvert. Sur les quatre portes dont l'ancre est apparue le 14.10, UNE SEULE était écrivable.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const MAX = +arg("--max", 40);

// ---- 1. les lignes du registre qui DÉCLARENT un manque, et les fichiers qu'elles citent
const NEG = /sans ancre|ni ancre|sans id\b|sans data-id|sans attribut|aucune ancre|sans cl[eé]|n'a pas de cl|sans filtre/i;
const REG = "scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md";
const lignes = readFileSync(REG, "utf8").split("\n");
let dans = false; const note = new Map();
for (const l of lignes) {
  if (/^## Les portes sans gabarit\s*$/.test(l)) { dans = true; continue; }
  if (dans && /^## /.test(l)) break;
  if (!dans) continue;
  const m = /^\|\s*`([A-Za-z][\w.]*\.[\w]+)`\s*\|\s*\d+\s*\|[^|]*\|(.*)$/.exec(l);
  if (m) note.set(m[1], m[2]);
}

// index des fichiers de src/ par nom de base : une citation sans dossier n'est acceptée que si
// elle ne désigne QU'UN fichier. Sinon elle est ambiguë, et on le dit au lieu d'apparier du bruit
// (hooks.js, repository.js et logic.js existent dans dix modules).
const parBase = new Map();
(function marche(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules" || e === "__tests__") continue;
  if (statSync(p).isDirectory()) marche(p);
  else if (/\.(jsx|js)$/.test(e)) { const l = parBase.get(e) || []; l.push(p.slice(R.length + 1)); parBase.set(e, l); } } })(join(R, "src"));

const resous = (cite, modDeLaPorte) => {
  const direct = [cite, `src/${cite}`].find((p) => existsSync(join(R, p)));
  if (direct) return { chemin: direct };
  const c = parBase.get(cite.split("/").pop());
  if (!c) return { absent: true };
  if (c.length === 1) return { chemin: c[0] };
  // DÉFAUT DE MA PROPRE MAIN, CORRIGÉ LE 15.10. La version du 15.10 au matin jetait le dossier de la
  // citation (`cite.split("/").pop()`) PUIS déclarait la citation ambiguë. Or `ln/hooks.js` n'est
  // pas ambigu : un seul fichier de src/ finit par `ln/hooks.js`. J'ai écarté 9 portes pour une
  // ambiguïté que j'avais fabriquée moi-même en perdant l'information que le registre me donnait.
  // On apparie donc d'abord par SUFFIXE DE CHEMIN, et c'est exact, pas une heuristique.
  if (cite.includes("/")) {
    const suf = cite.replace(/^(\.\/|src\/)/, "");
    const exact = c.filter((p) => p.endsWith("/" + suf) || p === "src/" + suf);
    if (exact.length === 1) return { chemin: exact[0], parSuffixe: true };
  }
  // S'il ne reste qu'un basename nu, le module de la porte le désigne presque toujours :
  // `logic.js` cité pour `koordinationRepository.berichtLoeschen` est celui de koordination. Ce
  // n'est PAS exact, donc on le rend comme une PRÉSOMPTION nommée et jamais comme une résolution.
  const mod = (modDeLaPorte || "").toLowerCase();
  if (mod) {
    const pres = c.filter((p) => p.toLowerCase().includes(`/${mod}/`));
    if (pres.length === 1) return { chemin: pres[0], presume: mod };
  }
  return { ambigu: c.length };
};

// ---- 2. les prises PAR ÉLÉMENT d'un fichier : attribut dont la valeur est une EXPRESSION
const PRISE = /(data-[a-z-]+|testId)=\{([^}\n]{0,120})\}/g;
const EXPRESSION = /[.+]|\$\{/;                      // "x." + id, d.id, `${…}` — pas une constante
const cache = new Map();
const prises = (chemin) => {
  if (cache.has(chemin)) return cache.get(chemin);
  const src = readFileSync(join(R, chemin), "utf8").split("\n");
  const vus = new Map();
  src.forEach((l, i) => { PRISE.lastIndex = 0; let m;
    while ((m = PRISE.exec(l))) { if (!EXPRESSION.test(m[2])) continue;
      if (!vus.has(m[1])) vus.set(m[1], { n: 0, ligne: i + 1, ex: m[2].trim().slice(0, 38) });
      vus.get(m[1]).n++; } });
  cache.set(chemin, vus); return vus;
};

// ---- 3. les clefs communes à TOUS les gestes EN FAUTE d'une porte (leur intersection)
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`).rezepte });
const REMPL = /^\s*[<{].*[>}]\s*$/;
const TECHNIQUE = new Set(["basis", "_zweitesOnglet"]);
const enFaute = new Map();
for (const t of juge.tage) for (const e of t.fehler) { const g = parId.get(e.id); if (!g || !g.tor) continue;
  const l = enFaute.get(g.tor) || []; l.push(g); enFaute.set(g.tor, l); }
const clefsCommunes = (tor) => {
  const l = enFaute.get(tor); if (!l || !l.length) return null;
  let inter = null;
  for (const g of l) {
    const k = new Set(Object.entries(g.eingabe || {})
      .filter(([c, v]) => !TECHNIQUE.has(c) && !(typeof v === "string" && REMPL.test(v)))
      .map(([c]) => c));
    inter = inter === null ? k : new Set([...inter].filter((x) => k.has(x)));
  }
  return { n: l.length, clefs: [...inter] };
};

// les mots d'une porte : « chatRepository.nachrichtZuruecknehmen » -> chat, nachricht, zuruecknehmen.
// Quatre lettres au moins : « id », « setzen » ou « neu » appariraient n'importe quoi.
const PASSE = new Set(["repository", "setzen", "speichern", "loeschen", "anlegen", "zuruecknehmen", "entfernen"]);
const mots = (tor) => {
  const [dep, meth] = tor.split(".");
  return [...new Set([dep.replace(/Repository$/, ""), ...(meth || "").split(/(?=[A-Z])/)]
    .map((w) => w.toLowerCase()).filter((w) => w.length >= 4 && !PASSE.has(w)))];
};

// ---- 4. le rendu
const portes = JSON.parse(readFileSync(arg("--portes", args[0]), "utf8"));
let declarent = 0, avecPrise = 0, avecClef = 0, ambigues = 0, viseParUneClef = 0;
const sorties = [];
for (const p of portes) {
  const n = note.get(p.tor); if (!n || !NEG.test(n)) continue;
  declarent++;
  const cites = [...new Set([...n.matchAll(/([A-Za-z0-9_\/.-]+\.(?:jsx|js)):\d+/g)].map((m) => m[1]))];
  const trouve = [];
  let amb = false;
  for (const c of cites) { const r = resous(c, p.tor.split(".")[0].replace(/Repository$/, ""));
    if (r.ambigu) { amb = true; continue; }
    if (!r.chemin) continue;
    const pr = prises(r.chemin);
    // RESSERRAGE PAR LE NOM, ET IL EST INDISPENSABLE. « Le fichier porte une prise » ne dit RIEN de
    // l'objet de CETTE porte : src/legacy/App.jsx fait 22 000 lignes et porte toujours une ancre
    // quelque part. C'est le bruit de voisinage qui avait déjà rendu nul le premier ancre-existe.mjs
    // (« 26 prises » pour distanzRepository.setzen, qui étaient les ancres de sections voisines). On
    // ne garde donc que les prises dont le NOM ou l'EXPRESSION partage un mot avec la porte.
    const proches = [...pr].filter(([a, v]) => mots(p.tor).some((w) => (a + " " + v.ex).toLowerCase().includes(w)));
    if (proches.length) trouve.push(`${r.chemin.replace("src/", "")} → ${proches.map(([a, v]) => `${a}×${v.n} (l.${v.ligne} « ${v.ex} »)`).join(" · ")}`);
  }
  if (amb && !trouve.length) ambigues++;
  const cc = clefsCommunes(p.tor);
  if (!trouve.length) continue;
  avecPrise++;
  if (cc && cc.clefs.length) avecClef++;
  // LE CROISEMENT QUI TRANCHE, ET C'EST LE SEUL QUI VAUT. Une prise n'ouvre la porte que si le geste
  // sait la VISER : l'expression de la prise doit interpoler une valeur que l'eingabe de CHAQUE geste
  // en faute porte vraiment. `data-buero-key={e.id}` est une prise posée, mais si aucun geste en faute
  // ne porte `id` (son `id` est une chaîne de remplacement, donc écartée), la rangée reste indésignable
  // et la porte n'est PAS libre : son obstacle a seulement CHANGÉ DE PROPRIÉTAIRE, de l'app vers K4.
  const vise = cc && cc.clefs.length
    ? cc.clefs.filter((k) => trouve.some((t) => new RegExp(`[.\\s{]${k}\\b`, "i").test(t)))
    : [];
  if (vise.length) viseParUneClef++;
  sorties.push({ p, trouve, cc, vise });
}
sorties.sort((a, b) => b.p.fautes - a.p.fautes);
for (const { p, trouve, cc, vise } of sorties.slice(0, MAX)) {
  console.log(`${String(p.fautes).padStart(2)} f · ${p.groupe.padEnd(3)} · ${p.cause.padEnd(12)} · ${p.tor}`);
  for (const t of [...new Set(trouve)]) console.log(`     PRISE  ${t}`);
  console.log(`     CLEFS communes aux ${cc ? cc.n : 0} gestes EN FAUTE : ${cc && cc.clefs.length ? cc.clefs.join(", ") : "AUCUNE (ou valeurs de remplacement) — la prise ne servirait à rien"}`);
  console.log(`     ${vise.length ? `✱ LA PRISE SE VISE par ${vise.join(", ")} — À RELIRE EN PRIORITÉ` : "la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas"}`);
}
console.log(`\n${declarent} porte(s) à combler dont le registre DÉCLARE un manque de prise · ${avecPrise} dont un fichier cité porte une prise PAR ÉLÉMENT aujourd'hui · ${avecClef} de celles-là dont tous les gestes en faute partagent au moins une clef réelle · ${ambigues} écartée(s) pour citation ambiguë. À RELIRE À LA MAIN, fichier ouvert — ce n'est pas un verdict.`);
