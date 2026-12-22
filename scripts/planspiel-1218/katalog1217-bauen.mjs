// ============================================================
//  PLANSPIEL-2 · D1 (décision COORD 18.12. 21:55) — le catalogue 1217 (700 Abläufe, celui du Steuerpult) pour la ville,
//  au FORMAT que lit lesen/ablaeufe.js#ablaufModelle (celui de ablaeufeV2_1216.gen.json), et la table de passage 1216 → 1217.
//  Sources (lues, jamais modifiées) :
//   · docs/ablaeufe-1217/KATALOG.json       — les 700 Abläufe : id, titel_de, schritte [{ geste, profil, ecran, beleg }], paie, weiter ;
//   · src/modules/planspiel1215/lesen/pupitre.gen.json — le titre allemand de chaque pas (même relevé que le Steuerpult) ;
//   · src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json — les 533 Abläufe d'hier (ids d1_app_…) pour la table.
//  Règle de passage (aucun choix à la main) : les gestes d'un Ablauf 1216 (schritte[].gesteId) contre ceux de chaque Ablauf 1217
//  (schritte[].geste) ; le 1217 qui en partage le PLUS (à égalité : le plus petit id, et la table dit « mehrdeutig ») ;
//  aucun geste en commun → « ohne Gegenstück » (jamais inventé). Les ids d'Abläufe déplacés (KATALOG.umleitung) sont suivis.
//  Sortie : src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json
//  Usage : node scripts/planspiel-1218/katalog1217-bauen.mjs [--check]   (--check : code 1 si le fichier committé n'est plus à jour)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCHIRM_DE } from "../../src/modules/planspiel1215/lesen/schirmDe1221.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (p) => JSON.parse(fs.readFileSync(path.join(WURZEL, p), "utf8"));
const KAT = lies("docs/ablaeufe-1217/KATALOG.json");
const PULT = lies("src/modules/planspiel1215/lesen/pupitre.gen.json");
const ALT = lies("src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json");
const ZIEL = "src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json";

// le titre d'un pas : pupitre.gen (même relevé que le Steuerpult), sinon le titre 1216 du même geste, sinon le geste en mots
const altTitel = new Map();
for (const a of ALT.ablaeufe) for (const s of a.schritte || []) if (s.gesteId && s.titel && !altTitel.has(s.gesteId)) altTitel.set(s.gesteId, s.titel);
const wort = (g) => {
  const w = String(g || "").split(".").pop().replace(/([a-zäöü])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
  return w ? w[0].toUpperCase() + w.slice(1) : "Schritt";
};

const ablaeufe = [];
const PAIE_SCHRITTE = new Map();   // pour la table seulement (jamais écrits dans la sortie)
for (const a of [...KAT.ablaeufe].sort((x, y) => x.id.localeCompare(y.id))) {
  const pult = PULT.ablaeufe[a.id] || null;
  const pultText = new Map(((pult && pult.s) || []).map((s) => [s[0], s[1]]));
  const schritte = (a.schritte || []).map((s, i) => {
    const titel = pultText.get(s.geste) || altTitel.get(s.geste) || wort(s.geste);
    return { nr: i + 1, titel, kennung: [{ funktion_id: null, titel }], profil: s.profil || null, gesteId: s.geste, geste: s.beleg || null, schirm: s.ecran ? (SCHIRM_DE[s.ecran] || s.ecran) : null, quelle: a.quelle };   // C2-ROUGES-SUITE (22.12) : l'écran en allemand (schirmDe1221.js)
  });
  // paie : le titre seul, aucun pas (comme le catalogue 1216 : « Lohn: nur der Titel, nie gespielt ») — la table de passage garde ses gestes
  ablaeufe.push({ id: a.id, name: a.titel_de || a.id, profil: a.paie ? "lohn" : (schritte[0] && schritte[0].profil) || null, bereich: pult ? pult.d : null,
    ...(a.paie ? { paie: true } : {}), schritte: a.paie ? [] : schritte, weiter: Array.isArray(a.weiter) ? a.weiter : [] });
  if (a.paie) PAIE_SCHRITTE.set(a.id, schritte);
}

// la table de passage 1216 → 1217
const umleitung = KAT.umleitung || {};
const folge = (id) => { let x = id, n = 0; while (umleitung[x] && n++ < 10) x = umleitung[x]; return x; };
const jeGeste = new Map();
for (const a of ablaeufe) for (const s of [...a.schritte, ...(PAIE_SCHRITTE.get(a.id) || [])]) { if (!jeGeste.has(s.gesteId)) jeGeste.set(s.gesteId, new Set()); jeGeste.get(s.gesteId).add(a.id); }
const passage = {};
const ohne = [];
for (const a of [...ALT.ablaeufe].sort((x, y) => x.id.localeCompare(y.id))) {
  const g = [...new Set((a.schritte || []).map((s) => s.gesteId).filter(Boolean))];
  const z = new Map();
  for (const x of g) for (const id of jeGeste.get(x) || []) { const f = folge(id); z.set(f, (z.get(f) || 0) + 1); }
  if (!z.size) { passage[a.id] = { nach: null, grund: g.length ? "kein gemeinsamer Schritt" : "ohne Schritt im Katalog 1216" }; ohne.push(a.id); continue; }
  const r = [...z.entries()].sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
  const gleich = r.filter((x) => x[1] === r[0][1]).map((x) => x[0]);
  passage[a.id] = { nach: r[0][0], gemeinsam: r[0][1], von: g.length, ...(gleich.length > 1 ? { mehrdeutig: gleich } : {}) };
}

const out = {
  _quelle: "GÉNÉRÉ par scripts/planspiel-1218/katalog1217-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json + lesen/pupitre.gen.json (titres) + lesen/ablaeufeV2_1216.gen.json (table) — ne pas modifier à la main. Clé planspiel:katalog_1217_1218.",
  version: "katalog-1217",
  format: "comme ablaeufeV2_1216.gen.json (lu par lesen/ablaeufe.js#ablaufModelle)",
  zahl: ablaeufe.length,
  ablaeufe,
  nicht_anwendbar: [],
  passage,
  ohneGegenstueck: ohne,
  zaehlung: { alt: ALT.ablaeufe.length, zugeordnet: ALT.ablaeufe.length - ohne.length, ohneGegenstueck: ohne.length,
    mehrdeutig: Object.values(passage).filter((p) => p.mehrdeutig).length },
};
const text = JSON.stringify(out) + "\n";
const ziel = path.join(WURZEL, ZIEL);
if (process.argv.includes("--check")) {
  const ist = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "";
  if (ist !== text) { console.error(`${ZIEL} n'est plus à jour : node scripts/planspiel-1218/katalog1217-bauen.mjs`); process.exit(1); }
  console.log(`${ZIEL} à jour (${out.zahl} Abläufe ; passage ${out.zaehlung.zugeordnet}/${out.zaehlung.alt}, ohne Gegenstück ${out.zaehlung.ohneGegenstueck})`);
} else {
  fs.writeFileSync(ziel, text);
  console.log(`${ZIEL} écrit (${out.zahl} Abläufe ; passage ${out.zaehlung.zugeordnet}/${out.zaehlung.alt}, ohne Gegenstück ${out.zaehlung.ohneGegenstueck}, mehrdeutig ${out.zaehlung.mehrdeutig})`);
}
