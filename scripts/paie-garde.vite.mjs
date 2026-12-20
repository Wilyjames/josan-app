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

// K-SERVEUR-BOUCHON (n°52, accord COORD3 21:43Z) — plus strict, rien de retiré :
//   (a) décision par le NOM AVANT this.resolve (qui fait un stat et passe par d'autres plugins) : le spécifieur, et le chemin joint à
//       l'importeur, testés par istPaie (« lohn » n'importe où + PAIE_REGEL, sauf les 2 chemins exacts de la règle 13:18Z ; un /lohn/i
//       nu bouchonnerait ces 2 faux positifs). Identifiant = le chemin joint (comme aujourd'hui pour un import avec extension). Un
//       spécifieur SANS extension (1 seul dans src au 19.12) garde l'ancienne voie (résolution) pour garder le même identifiant.
//   (b) requête DIRECTE, sans importeur, dans l'environnement « client » du serveur de vite (URL « /x.js », « /@fs/… » ou chemin
//       absolu) : bouchon par le nom, quelle que soit l'extension (K-REVUE-4 R8 : .css, .txt ; load rend "" pour eux). Hors « client » (fichiers de banc chargés par vitest), rien ne change.
//   (c) apply inchangé : sous vitest seulement, jamais au build.
const JS_ENDUNG = /\.(m?js|jsx|cjs|tsx?)$/;
export function paieBouchonVite({ wurzel = process.cwd() } = {}) {
  let idx = null; let wurzelServer = null;
  return {
    name: "paie-bouchon",
    enforce: "pre",
    apply: () => !!process.env.VITEST && process.env.PAIE_ECHT !== "1",
    configResolved(c) { wurzelServer = c && c.root ? c.root : null; },
    // BLOC-R8 début (K-REVUE-4 R8) : une requête DIRECTE d'un fichier de paie que vite ne transforme pas (.txt, .md, .json…) est servie
    // par le serveur de fichiers statiques, HORS des plugins : ce middleware, posé avant ceux de vite, répond "" par le NOM, sans lecture.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let url; try { url = decodeURIComponent(String(req.url || "").split("?")[0].split("#")[0]); } catch { return next(); }
        const basis = wurzelServer || wurzel;
        const abs = url.startsWith("/@fs/") ? url.slice(4) : (url.startsWith("/") ? path.join(basis, url) : null);
        if (!abs || !istPaie(abs) || JS_ENDUNG.test(abs) || /\.css$/.test(abs)) return next();   // JS et CSS : bouchon par resolveId/load
        res.statusCode = 200; res.setHeader("content-type", "text/plain; charset=utf-8"); res.end("");
      });
    },
    // BLOC-R8 fin
    async resolveId(source, importer, options) {
      if (istPgliteSpez(source.split("?")[0])) throw new PgliteRefus(source, "pglite-resolution");   // n°46 : avant tout, même sans importeur, même dans la paie
      // BLOC-B début (b) : requête directe sans importeur, environnement client du serveur
      if (!importer && !source.startsWith(PREFIX) && !source.startsWith("\0") && this && this.environment && this.environment.name === "client") {
        const url = source.split("?")[0].split("#")[0];
        const basis = wurzelServer || wurzel;
        const abs = url.startsWith("/@fs/") ? url.slice(4) : (url.startsWith(basis + "/") ? url : (url.startsWith("/") ? path.join(basis, url) : null));
        if (abs && JS_ENDUNG.test(abs) && istPaie(abs)) return PREFIX + abs;
        // BLOC-B8 début (K-REVUE-4 R8) : toute autre extension aussi (un .css ou un .txt de paie servi en direct)
        if (abs && istPaie(abs)) return PREFIX + abs;
        // BLOC-B8 fin
      }
      // BLOC-B fin
      if (!importer) return null;
      const von = importer.split("?")[0];
      if (von.startsWith(PREFIX) || istPaieEng(von)) return null;  // la paie entre elle : intacte — C2 1219e : ÉTROITE (un banc « …lohn… » garde ses bouchons ; la règle large l'exempterait = affaiblissement)
      // BLOC-A début (a) : par le NOM, avant toute résolution
      {
        const spez = source.split("?")[0];
        // BLOC-D3 début (K-REVUE-3 n°60, COORD3 00:07Z) : un spez ABSOLU (import(variable) : vite donne « /src/… », relatif à la RACINE,
        // importeur <racine>/index.html) est de la paie si istPaie(spez) OU istPaie(racine + spez) ; identifiant = le chemin SOUS la racine
        // (spez s'il y est déjà — jamais joint une 2e fois —, sinon racine + spez) : les clés de l'index (<racine>/src/…) le retrouvent.
        const racine = wurzelServer || wurzel;
        const unter = path.isAbsolute(spez) ? (spez.startsWith(racine + "/") ? spez : path.join(racine, spez)) : null;
        const gefuegt = spez.startsWith(".") ? path.resolve(path.dirname(von), spez) : unter;
        if (unter && JS_ENDUNG.test(unter) && (istPaie(spez) || istPaie(unter))) return PREFIX + unter;   // aucun stat, aucune lecture
        // BLOC-D3 fin
        if (gefuegt && JS_ENDUNG.test(gefuegt) && istPaie(gefuegt)) return PREFIX + gefuegt;   // existant ou non : aucun stat, aucune lecture
        if (gefuegt && istPaie(gefuegt) && !/\.[a-z]+$/i.test(path.basename(gefuegt))) {
          const r0 = await this.resolve(source, importer, { ...options, skipSelf: true });   // sans extension : même identifiant qu'avant
          return PREFIX + (r0 && !r0.external ? r0.id.split("?")[0] : gefuegt + ".js");
        }
      }
      // BLOC-A fin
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
      const css = /\/src\/styles\//.test(ziel.split(path.sep).join("/")) || /\.css$/.test(ziel) || /\.txt$/.test(ziel);   // K-REVUE-4 R8 : un .txt de paie rend "" aussi (aucune lecture)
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
