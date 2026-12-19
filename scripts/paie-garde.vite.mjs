// =============================================================================
// GARDE DE PAIE DE LA SUITE, CÔTÉ VITE (C, 19.12.2026, décision COORD 07:40Z) — sous vitest seulement, jamais au build.
// Un module de PAIE (PAIE_REGEL, scripts/paie-garde.mjs) importé par du code NON-paie est remplacé par un BOUCHON, et le
// fichier de paie n'est jamais lu :
//   · les noms exportés par le bouchon sont ceux que les fichiers non-paie de src/ (et leurs bancs) importent de ce module,
//     relevés dans LEUR texte (jamais dans celui de la paie) ;
//   · valeur : "" pour une feuille de style (src/styles/**, *.css) ; ailleurs une fonction NEUTRE (rend undefined) ;
//     PAIE_BOUCHON=streng : une fonction qui lève « paie non chargée ».
// L'identifiant du bouchon ne dépend que du chemin du module : vi.mock() d'un module de paie reste juste.
// Un module de paie importé par de la paie (chaîne interne, ou banc de paie) n'est pas touché ici.
// PAIE_ECHT=1 éteint ce bouchon (aucune session n'y est autorisée aujourd'hui).
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { istPaie, istPaieEng, istOhneAusnahme, istPgliteSpez, PgliteRefus } from "./paie-garde.mjs";
// C2 1219e : faux positifs « …lOhne… » (liste fermée de chemins exacts, scripts/paie-garde.mjs#OHNE_AUSNAHMEN) ; le reste du chemin sans « lohn »
const istPaieAusnahme = (p) => istOhneAusnahme(p);   // K-GARDE-ABS 1219 : chemin EXACT relatif à la racine (WURZEL) ; avant : tout chemin qui FINISSAIT par l'exception (même hors racine)

const PREFIX = "\0paie-bouchon:";
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".ts", ".tsx", "/index.js", "/index.jsx"];

function aufloesen(von, spec) {
  if (!spec.startsWith(".")) return null;
  const basis = path.resolve(path.dirname(von), spec.split("?")[0]);
  for (const e of ENDUNGEN) { const p = basis + e; if (istPaie(p)) return p; try { if (fs.statSync(p).isFile()) return p; } catch { /* suivant */ } }
  return null;
}

/** Index : module de paie → { noms, defaut } importés par les fichiers non-paie (texte des importeurs seulement). */
function indexBauen(wurzel) {
  const idx = new Map();
  const merke = (ziel, noms, defaut) => { if (!idx.has(ziel)) idx.set(ziel, { noms: new Set(), defaut: false }); const e = idx.get(ziel); for (const n of noms) e.noms.add(n); if (defaut) e.defaut = true; };
  const lauf = (d) => {
    let ein = []; try { ein = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const x of ein) {
      const p = path.join(d, x.name);
      if (istPaie(p) || (/lohn/i.test(p) && !istPaieAusnahme(p))) continue;   // jamais lu — C2 1219e : « lohn » n'importe où dans le chemin, AVANT toute lecture (double sûreté : istPaie est déjà large)
      if (x.isDirectory()) { if (x.name !== "node_modules" && !x.name.startsWith(".")) lauf(p); continue; }
      if (!/\.(jsx?|mjs|tsx?)$/.test(x.name)) continue;
      let src; try { src = fs.readFileSync(p, "utf8"); } catch { continue; }
      if (!/lohn|Abwesenheiten|woche|vertretungQuelle/i.test(src)) continue;   // filtre rapide sur le TEXTE de l'importeur
      // forme EXACTE d'une clause (défaut, { … }, * as x, ou défaut + l'une d'elles) : un commentaire n'y entre pas
      for (const m of src.matchAll(/(?:^|[\s;])(import|export)\s+((?:[A-Za-z_$][\w$]*\s*,\s*)?(?:\{[^{}]*\}|\*\s+as\s+[A-Za-z_$][\w$]*|\*|[A-Za-z_$][\w$]*))\s+from\s+["']([^"']+)["']/g)) {
        const ziel = aufloesen(p, m[3]); if (!ziel || !istPaie(ziel)) continue;
        const kl = m[2]; const noms = [];
        const acc = kl.match(/\{([^}]*)\}/); if (acc) for (const n of acc[1].split(",")) { const nom = n.trim().split(/\s+as\s+/)[0].trim(); if (nom && nom !== "default") noms.push(nom); else if (nom === "default") merke(ziel, [], true); }
        const defaut = m[1] === "import" && /^\s*[A-Za-z_$][\w$]*\s*(,|$)/.test(kl);
        merke(ziel, noms.filter((n) => /^[A-Za-z_$][\w$]*$/.test(n)), defaut);
      }
      for (const m of src.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) { const ziel = aufloesen(p, m[1]); if (ziel && istPaie(ziel)) merke(ziel, [], true); }
    }
  };
  lauf(path.join(wurzel, "src"));
  return idx;
}

export function paieBouchonVite({ wurzel = process.cwd() } = {}) {
  let idx = null;
  return {
    name: "paie-bouchon",
    enforce: "pre",
    apply: () => !!process.env.VITEST && process.env.PAIE_ECHT !== "1",
    async resolveId(source, importer, options) {
      if (istPgliteSpez(source.split("?")[0])) throw new PgliteRefus(source, "pglite-resolution");   // n°46 : avant tout, même sans importeur, même dans la paie
      if (!importer) return null;
      const von = importer.split("?")[0];
      if (von.startsWith(PREFIX) || istPaieEng(von)) return null;  // la paie entre elle : intacte — C2 1219e : ÉTROITE (un banc « …lohn… » garde ses bouchons ; la règle large l'exempterait = affaiblissement)
      const r = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!r || r.external) return null;
      const id = r.id.split("?")[0];
      if (istPgliteSpez(id)) throw new PgliteRefus(id, "pglite-resolution");   // n°46 : une résolution qui aboutit sous node_modules/@electric-sql/pglite
      return istPaie(id) ? PREFIX + id : null;
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const ziel = id.slice(PREFIX.length);
      if (!idx) idx = indexBauen(wurzel);
      const e = idx.get(ziel) || { noms: new Set(), defaut: false };
      const css = /\/src\/styles\//.test(ziel.split(path.sep).join("/")) || /\.css$/.test(ziel);
      // Code : une fonction NEUTRE (rend undefined), pas une qui lève : l'app appelle des setters de paie AU CHARGEMENT
      // (src/data/backendFlag.js:413, lohnEntscheideQuelle(schalterAn)…) ; un bouchon qui lève casserait tout banc qui charge l'app.
      // PAIE_BOUCHON=streng rend la version qui lève (pour prouver qu'un banc n'appelle pas la paie).
      const fn = process.env.PAIE_BOUCHON === "streng"
        ? `(() => { const f = () => { throw new Error("paie non chargée (garde de paie) : ${path.basename(ziel)}"); }; return f; })()`
        : "(() => { const f = () => undefined; return f; })()";
      // C 1219d (COORD2 11:38Z, alignée sur l'attrape commune de PLANSPIEL-2) : la valeur suit la FORME du nom, jamais un chiffre.
      //   *_CSS → "" ; CONSTANTE (MAJUSCULES) → [] gelé (un importeur l'itère : sentinelle.js:253 new Set(ABZUG_LOHNARTEN)) ;
      //   kontoProfile → [] ; ist*/hat* → () => false ; Composant (Majuscule initiale) → () => null ; autre fonction → neutre.
      const wertFuer = (n) => css || /_CSS$/.test(n) ? '""'
        : /^[A-Z][A-Z0-9_]*$/.test(n) ? "Object.freeze([])"
        : process.env.PAIE_BOUCHON === "streng" ? fn   // mode strict inchangé : toute fonction de paie appelée lève
        : n === "kontoProfile" ? "(() => { const f = () => []; return f; })()"
        : /^(ist|hat)[A-Z]/.test(n) ? "(() => { const f = () => false; return f; })()"
        : /^[A-Z]/.test(n) ? "(() => { const f = () => null; return f; })()"
        : fn;
      const zeilen = [...e.noms].sort().map((n) => `export const ${n} = ${wertFuer(n)};`);
      zeilen.push(`export default ${css ? '""' : process.env.PAIE_BOUCHON === "streng" ? fn : "(() => { const f = () => null; return f; })()"};`);
      return zeilen.join("\n") + "\n";
    },
  };
}
