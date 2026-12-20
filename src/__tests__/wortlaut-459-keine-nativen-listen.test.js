// ============================================================
//  WORTLAUT 459 : PLUS DE LISTE DÉROULANTE NATIVE.
//
//  Proprietaire a vu deux fois, en photo, le grand panneau gris d'Android posé
//  par-dessus l'app (« Partt dans l app ou c est comme ca doit etre
//  rapidement corriger »). Un `<select>` natif ouvre la liste du SYSTÈME et
//  aucune feuille de style n'y change rien. Toute la source passe donc par
//  JosanWahl (src/modules/gemeinsam/JosanWahl.jsx).
//
//  CE QUE CE BANC GARANTIT : le nombre de balises `<select` réelles qui
//  restent dans src, hors legacy/App.jsx (converti à part, quand les autres
//  fenêtres l'auront rendu) et hors bancs, ne peut que BAISSER. Chaque
//  exception est nommée avec sa raison : un `<select multiple>` et un
//  `<optgroup>` restent natifs, JosanWahl ne les sait pas rendre et le dit.
//  Une balise neuve qui n'est pas dans la liste fait rougir le banc.
// ============================================================
import { describe, expect, it } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Les seules balises natives permises, avec LEUR RAISON.
// N2 13.12 : les trois dernières (RechnungAbgleich, MaterialVerfolgung ×2 ; MaterialAktionSheet l était depuis le lot 524)
// sont converties en JosanWahl, les groupes devenus des en-têtes gesperrt. Le plafond tombe à 0 — il ne se relève jamais.
const EXCEPTIONS = {};
// App.jsx est tenu par d'autres fenetres ; sa conversion est l'etape suivante.
const HORS_PERIMETRE = ["legacy/App.jsx"];
const PLAFOND = 0; // la somme des exceptions : ne se releve JAMAIS (4 → 0, N2 13.12)

function lister(dossier) {
  const sortie = [];
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") sortie.push(...lister(p)); }
    else if (/\.(jsx|js)$/.test(e.name)) sortie.push(p);
  }
  return sortie;
}

// Les balises ouvrantes reelles : `<select` suivi d'un blanc, hors ligne de commentaire.
function balisesNatives(source) {
  const res = [];
  const re = /<select(?=\s)/g;
  let m;
  while ((m = re.exec(source))) {
    const debutLigne = source.lastIndexOf("\n", m.index) + 1;
    const avant = source.slice(debutLigne, m.index);
    if (/\/\/|\/\*|^\s*\*/.test(avant)) continue;
    res.push(m.index);
  }
  return res;
}

describe("Wortlaut 459 : plus de liste deroulante native dans l'app", () => {
  const trouvees = {};
  for (const f of lister(RACINE)) {
    const rel = path.relative(RACINE, f).split(path.sep).join("/");
    if (HORS_PERIMETRE.includes(rel) || rel.includes("JosanWahl")) continue;
    const n = balisesNatives(fs.readFileSync(f, "utf8")).length;
    if (n) trouvees[rel] = n;
  }

  it("le nombre de <select natifs restants ne depasse pas le plafond, et ne peut que baisser", () => {
    const total = Object.values(trouvees).reduce((a, b) => a + b, 0);
    expect(total, JSON.stringify(trouvees)).toBeLessThanOrEqual(PLAFOND);
  });

  it("chaque <select natif restant est une exception nommee, avec sa raison", () => {
    for (const [rel, n] of Object.entries(trouvees)) {
      const ex = EXCEPTIONS[rel];
      expect(ex, rel + " : <select natif sans exception nommee").toBeTruthy();
      expect(n, rel).toBeLessThanOrEqual(ex.nombre);
      expect(ex.raison.length).toBeGreaterThan(10);
    }
  });

  it("chaque exception nommee a encore son optgroup (sinon elle doit etre convertie)", () => {
    for (const rel of Object.keys(EXCEPTIONS)) {
      const src = fs.readFileSync(path.join(RACINE, rel), "utf8");
      if (balisesNatives(src).length === 0) continue; // deja convertie : bien
      expect(src).toMatch(/<optgroup/);
    }
  });

  it("la somme des exceptions egale le plafond", () => {
    const somme = Object.values(EXCEPTIONS).reduce((a, b) => a + b.nombre, 0);
    expect(somme).toBe(PLAFOND);
  });
});
