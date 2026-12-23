// ============================================================
//  T40 voie (B) · étape 3 (M2 GO 16:20Z) — LE GRAPHE DE LA RÈGLE EST PUR.
//  L'edge ks-schaetz-waechter (Deno) n'importera QUE la règle et les normaliseurs purs. Il faut donc que
//  leur graphe d'imports STATIQUE (import … from / export … from) n'atteigne AUCUN module du navigateur :
//  le magasin (storage.js), la carte des interrupteurs et son client (backendFlag.js), le cache react-query
//  (queryClient.js), le client Supabase (supabase.js), ni les écrivains de journal (sentinelle.js, verlauf.js,
//  verlaufTabelle.js, schreibZeile.js), ni geo.js (géocodage réseau) — et aucune dépendance npm.
//  Racines : la règle (verbrauchSchaetzung.js), sa colle (schaetzLauf.js), wegToleranz.js, et les normaliseurs
//  que l'edge appliquera (normSd : lib/lohn.js ; unpackWeek : lib/woche.js).
//  Banc STATIQUE : aucun module n'est chargé (lecture des fichiers seulement).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const WURZELN = [
  "src/modules/kraftstoff/verbrauchSchaetzung.js",
  "src/modules/kraftstoff/schaetzLauf.js",
  "src/modules/kraftstoff/wegToleranz.js",
  "src/lib/lohn.js",
  "src/lib/woche.js",
  // T40 e5 (M3.t40e5) : l'edge elle-même — son noyau et sa lecture KV (qui importe kvTabellenLesen.js → kvLeseQuellen.js).
  "supabase/functions/ks-schaetz-waechter/kern.js",
  "supabase/functions/ks-schaetz-waechter/kvQuelle.js",
  "supabase/functions/ks-schaetz-waechter/serverQuellen.js",
];
const VERBOTEN = [
  "src/lib/storage.js", "src/data/backendFlag.js", "src/data/queryClient.js", "src/supabase.js",
  "src/lib/sentinelle.js", "src/lib/verlauf.js", "src/lib/verlaufTabelle.js", "src/lib/schreibZeile.js", "src/lib/geo.js",
];
// TOUS les imports, pas seulement en début de ligne : la maison ajoute ses imports SUR une ligne existante
// (« …; import { x } from "…"; ») pour ne pas décaler les lignes citées (verdict chef-lib-a 0wqo). Aussi les
// imports DYNAMIQUES à chemin littéral (import("…")) : l'edge les chargerait à l'exécution.
const RE = /(?:^|[;{}()\s])(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']|(?:^|[;{}()\s])import\s*["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm;
// KS-05 (gel du 39, M2.chef-serveur-2) : UNE coupe DÉCLARÉE d'un import DYNAMIQUE. azkAuszahlungSetzen (écriture d'un réglage de
// paie par la Lohnbuchhaltung) charge stammdatenRueckleser.js À L'APPEL pour relire app:stammdaten (L21, « paie 3 » 9a0852cf4b) :
// chemin d'ÉCRITURE, jamais pris par la règle carburant ; l'edge ne l'appelle pas. La forme exacte est vérifiée plus bas.
const GESCHNITTEN = ["src/modules/lohn/azkAuszahlungRegel.js → ./stammdatenRueckleser.js"];

/** Le graphe statique : { module → [modules importés] } et les imports non relatifs (npm). */
function graph(wurzeln) {
  const kanten = new Map(), npm = [];
  const geh = (f) => {
    if (kanten.has(f)) return;
    kanten.set(f, []);
    const text = fs.readFileSync(f, "utf8");
    for (const m of text.matchAll(RE)) {
      const sp = m[1] || m[2] || m[3];
      if (!sp.startsWith(".")) { npm.push(`${f} → ${sp}`); continue; }   if (m[3] && GESCHNITTEN.includes(`${f} → ${sp}`)) continue;   // coupe DÉCLARÉE (KS-05 au gel du 39), voir le banc ci-dessous
      let ziel = path.relative(".", path.resolve(path.dirname(f), sp));
      if (!/\.(m?js|jsx|json)$/.test(ziel)) ziel += ".js";
      kanten.get(f).push(ziel);
      if (!VERBOTEN.includes(ziel) && fs.existsSync(ziel)) geh(ziel);   // un module interdit est un point de coupe : on n'y entre pas
    }
  };
  for (const w of wurzeln) geh(w);
  return { kanten, npm };
}

describe("T40 voie (B) · le graphe de la règle est pur", () => {
  it("aucun chemin statique vers un module du navigateur, aucune dépendance npm", () => {
    const { kanten, npm } = graph(WURZELN);
    expect(kanten.size).toBeGreaterThan(20);                                    // la règle est bien lue
    for (const w of WURZELN) expect(kanten.has(w), w).toBe(true);
    const verboten = new Set(VERBOTEN);
    const eintritte = [];
    for (const [von, nach] of kanten) for (const z of nach) if (verboten.has(z) && !verboten.has(von)) eintritte.push(`${von} → ${z}`);
    // UNE exception DÉCLARÉE : medizinUrteil.rufen charge supabase.js par import DYNAMIQUE, seulement si aucun RPC
    // n'est posé (medizinRpcSetzen). L'edge en posera un qui LÈVE : un appel se verrait (banc d'égalité, étape 5).
    // DEUX autres DÉCLARÉES (M3.t40e5, tête du 38) : arbzgSchreiben.js (HOTFIX GF) charge supabase.js et verlauf.js par
    // import DYNAMIQUE, et SEULEMENT si l'appelant n'a pas posé son lecteur / son écrivain (`lesen ?`, `protokoll ||`,
    // `schreiben`). Ce sont des chemins d'ÉCRITURE de l'ArbZG, jamais pris par la règle carburant ; l'edge ne les appelle
    // pas (banc d'égalité, étape 5). La forme exacte de chaque ligne est vérifiée.
    const AUSNAHMEN = ["src/modules/verwaltung/medizinUrteil.js → src/supabase.js", "src/lib/arbzgSchreiben.js → src/supabase.js", "src/lib/arbzgSchreiben.js → src/lib/verlauf.js", "src/lib/refusVorab1218.js → src/supabase.js"];
    // la quatrième (C2-PROFILE13, 23.12.) : medizinUrteil.rufen passe par vorabRpc, APRÈS le RPC posé ; ce module ne charge supabase.js que
    // par import DYNAMIQUE, dans `vertretung` (la suppléance du jour), jamais à l'import ni quand un RPC est posé.
    const vorab = fs.readFileSync("src/lib/refusVorab1218.js", "utf8");
    expect(vorab.match(/supabase\.js"/g)).toHaveLength(1);
    expect(vorab).toMatch(/vertretung: async \(\) => \{\n\s*const \{ supabase \} = await import\("\.\.\/supabase\.js"\);/);
    expect(eintritte.filter((e) => !AUSNAHMEN.includes(e)).sort()).toEqual([]);
    expect(fs.readFileSync(AUSNAHMEN[0].split(" → ")[0], "utf8")).toMatch(/if \(RPC\) return RPC\(fragen\);\n\s*const \{ supabase \} = await import\("\.\.\/\.\.\/supabase\.js"\);/);
    const arbzg = fs.readFileSync("src/lib/arbzgSchreiben.js", "utf8");
    expect(arbzg.match(/import\("\.\.\/supabase\.js"\)/g)).toHaveLength(2);
    expect(arbzg).toMatch(/const zeilen = lesen \? await lesen\(von, bis\) : await \(async \(\) => \{ const \{ supabase \} = await import\("\.\.\/supabase\.js"\);/);
    expect(arbzg).toMatch(/\}\); else \{ const \{ supabase \} = await import\("\.\.\/supabase\.js"\); const \{ error \} = await supabase\.rpc\("arbzg_ausnahme_setze/);
    expect(arbzg.match(/import\("\.\/verlauf\.js"\)/g)).toHaveLength(1);
    expect(arbzg).toMatch(/const log = protokoll \|\| \(await import\("\.\/verlauf\.js"\)\)\.logEreignis;/);
    expect(npm.sort()).toEqual([]);
    const azk = fs.readFileSync("src/modules/lohn/azkAuszahlungRegel.js", "utf8");   // la coupe déclarée : SEULEMENT dynamique, SEULEMENT dans azkAuszahlungSetzen
    expect(azk.match(/stammdatenRueckleser\.js/g)).toHaveLength(1);
    expect(azk.match(/import\("\.\/stammdatenRueckleser\.js"\)/g)).toHaveLength(1);
    expect(azk).not.toMatch(/from\s*["']\.\/stammdatenRueckleser\.js["']/);
    expect(azk).toMatch(/return import\("\.\/stammdatenRueckleser\.js"\)\.then\(\(\{ geprueftSchreiben \}\) => geprueftSchreiben\(schreiben, \(f\) => azkAuszahlungEinstellungen\(f\)\[feld\] === wert/);
  });

  it("les lecteurs injectés (schalterKarte.js, akteurKarte.js, planbarkeitMelder.js) sont PURS : ils n'importent rien", () => {
    for (const f of ["src/lib/schalterKarte.js", "src/lib/akteurKarte.js", "src/lib/planbarkeitMelder.js"]) {
      const text = fs.readFileSync(f, "utf8");
      expect(text.match(RE), f).toBeNull();
      expect(text, f).not.toMatch(/\bwindow\b|localStorage|import\.meta/);
    }
  });
});
