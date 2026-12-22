// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — mission 4 de COORD2 : « les Modelle v1 sans remplaçant : pour chacun, l'Ablauf remplaçant,
//  avec des sources lues ou « nicht gelesen », sans rien inventer, pour que ses faits aillent au bout ».
//  Qui : les Modelle v1 que docs/ablaeufe-1217/KATALOG.json juge « veraltet » SANS remplaçant présent dans le catalogue 1217
//  (alt[].durch vide ou absent de lesen/ablaeufeKatalog1217.gen.json), moins ceux confiés à une autre fenêtre (AUSGENOMMEN).
//  Quoi (lu, jamais écrit à la main) : les pas du Modell v1 tels que la ville les a lus en prod (docs/planspiel-1215/daten.json,
//  listen.ablaeufe : f, p, ps, titel, frist en Werktage, teile) ; le nom et la phrase de la fiche (src/modules/planspiel1215/lesen/
//  fiche.gen.json, abl.<id>) ; la raison du catalogue (« aucun geste dans l'app »). Aucun geste de l'app n'est inventé : chaque pas
//  porte geste « nicht gelesen ».
//  Usage : node scripts/planspiel-t5-trous-1222/nachtrag-bauen.mjs [--pruefen] → src/modules/planspiel1215/host/spielNachtrag1222.gen.json
// ============================================================
import fs from "node:fs";
import path from "node:path";
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const lies = (p) => JSON.parse(fs.readFileSync(path.join(DEPOT, p), "utf8"));
const K = lies("docs/ablaeufe-1217/KATALOG.json");
const G = lies("src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json");
const V1 = lies("docs/planspiel-1215/daten.json").listen.ablaeufe;
const FICHE = lies("src/modules/planspiel1215/lesen/fiche.gen.json");
// la fin financière du chapitre 09 : confiée par COORD2 (22.12, 07:06Z) à C2-KONZEPT, clé planspiel:krise_finanzende_1222
const AUSGENOMMEN = { rechnung_verfolgung: "C2-KONZEPT (planspiel:krise_finanzende_1222)", storno_ausgangsrechnung: "C2-KONZEPT (planspiel:krise_finanzende_1222)" };
const da = new Set(G.ablaeufe.map((a) => a.id));
const fiche = (id) => (FICHE.elemente || FICHE)[`abl.${id}`] || null;
const ohne = (K.alt || []).filter((x) => x.id && !(x.durch || []).some((n) => da.has(n))).map((x) => x.id).sort();
const ablaeufe = [], fehlt = {};
for (const id of ohne) {
  if (AUSGENOMMEN[id]) continue;
  const v = V1.find((a) => a.id === id);
  if (!v || !(v.schritte || []).length) { fehlt[id] = v ? "Modell v1 ohne Schritte" : "kein Modell v1 in daten.json"; continue; }
  const f = fiche(id), alt = (K.alt || []).find((x) => x.id === id);
  ablaeufe.push({
    id: `T5N.${id}`, ersetzt: id, name: (f && f.name) || null, satz: (f && f.satz) || null,
    grund: ((alt && alt.quellen) || []).map((q) => q.grund).filter(Boolean)[0] || null,
    quelle: "docs/planspiel-1215/daten.json listen.ablaeufe (Modell v1, gelesen)",
    schritte: v.schritte.map((s) => ({ nr: s.nr, f: s.f ?? null, p: s.p ?? null, ps: Array.isArray(s.ps) ? s.ps : (s.p ? [s.p] : []), titel: s.titel ?? null, frist: Number.isFinite(s.frist) ? s.frist : null, teile: s.teile ?? null, geste: "nicht gelesen" })),
  });
}
const aus = { _quelle: "GÉNÉRÉ par scripts/planspiel-t5-trous-1222/nachtrag-bauen.mjs (KATALOG.json alt[], daten.json listen.ablaeufe, fiche.gen.json) — ne pas modifier à la main.", zahl: ablaeufe.length, ausgenommen: AUSGENOMMEN, fehlt, ablaeufe };
const ziel = path.join(DEPOT, "src/modules/planspiel1215/host/spielNachtrag1222.gen.json"), text = `${JSON.stringify(aus, null, 1)}\n`;
if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : ""; if (alt !== text) { console.error("spielNachtrag1222.gen.json veraltet"); process.exit(1); } console.log("spielNachtrag1222.gen.json aktuell"); }
else { fs.writeFileSync(ziel, text); console.log(`${ziel} : ${aus.zahl} Abläufe, ausgenommen ${Object.keys(AUSGENOMMEN).length}, fehlt ${JSON.stringify(fehlt)}`); }
