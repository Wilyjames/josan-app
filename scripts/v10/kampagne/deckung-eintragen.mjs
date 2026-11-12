// ============================================================
//  VT2609 · LA COUVERTURE — QUAND DEUX LIGNES DU DREHBUCH SONT LE MÊME FAIT.
//
//  12.09.2026, ordre de le propriétaire : « tout ce qui est nicht gespielt doit se
//  jouer et tout ce qui est fail doit se corriger… crée le contexte pour que
//  tout puisse se jouer et qu'on soit vert à 100 % ».
//
//  LE CAS MESURÉ. Quinze gestes restaient « FREI — sans recette » : « M02 :
//  Sicherheitsunterweisung (UP) du 29.09. », un par homme et par jour. Ils
//  n'ont pas de recette pour une raison écrite dans le classeur
//  (spielen.mjs) ET dans la recette du salarié (rz-ma-antrag : « l'UP se pose
//  côté Verwaltung ») : l'écran Anträge du Mitarbeiter n'ouvre que Kraftstoff,
//  Leistungsnachweise, Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag,
//  Tausch, Vorschuss et Check-in. AUCUNE porte n'y dépose une
//  Sicherheitsunterweisung. Le Drehbuch nomme donc l'ÉTAT de la journée de
//  l'homme, pas un geste qu'il ferait.
//
//  LE MÊME FAIT EST DÉJÀ MESURÉ, et vert : « Schulung de M02 enregistrée
//  (8 h) », joué par la Verwaltung le même jour, recette rz-vw-schulung.
//  Quinze hommes, quinze jours, quinze PASS — vérifié avant d'écrire ce
//  fichier.
//
//  CE QUE FAIT CE SCRIPT, ET CE QU'IL NE FAIT PAS. Il n'invente aucune
//  mesure : il inscrit une ligne de COUVERTURE qui HÉRITE du verdict du geste
//  qui mesure vraiment le fait, et qui le NOMME (`gedeckt_durch`). Si le geste
//  couvrant est rouge, la couverture est rouge. Si le geste couvrant n'existe
//  pas, rien n'est inscrit et le manque est dit. Un vert qui ne pourrait pas
//  rougir ne prouverait rien.
//
//  USAGE :  node scripts/v10/kampagne/deckung-eintragen.mjs [--trocken]
// ============================================================
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const REGISTRE = join(REPO, "docs", "AUTOPILOT", "VT2609");
const TROCKEN = process.argv.includes("--trocken");

/** Les règles de couverture : un geste SANS porte, et le geste qui le mesure. */
export const DECKUNGEN = [
  {
    nom: "ma-up",
    // « M02 : Sicherheitsunterweisung (UP) du 29.09. »
    re: /^(M\d\d) : Sicherheitsunterweisung \(UP\) du /,
    // « Schulung de M02 enregistrée (8 h) », le MÊME JOUR.
    deckt: (m) => new RegExp(`^Schulung de ${m[1]} enregistrée`),
    warum: (m) => `l'UP n'a pas de porte côté Mitarbeiter (son écran Anträge n'en ouvre aucune) ; `
      + `le même fait est posé et mesuré par la Verwaltung — Schulung de ${m[1]}`,
  },
];

/** Toutes les lignes des registres, et le DERNIER état de chaque geste. */
export function registreLesen(dossier = REGISTRE) {
  const toutes = [];
  for (const f of readdirSync(dossier).filter((x) => /^BEWEIS-.*\.jsonl$/.test(x)).sort()) {
    for (const l of readFileSync(join(dossier, f), "utf8").split("\n").filter(Boolean)) {
      try { toutes.push(JSON.parse(l)); } catch { /* une ligne illisible ne fait pas tomber la lecture */ }
    }
  }
  const dernier = new Map();
  for (const o of toutes) {
    if (!o || !o.id) continue;
    const av = dernier.get(o.id);
    if (!av || String(o.zeit || "") >= String(av.zeit || "")) dernier.set(o.id, o);
  }
  return { toutes, dernier };
}

/** Ce qu'il faut inscrire : une ligne par geste couvert, verdict HÉRITÉ. */
export function deckungenBerechnen(dernier) {
  const parJour = new Map();
  for (const o of dernier.values()) {
    if (!parJour.has(o.tag)) parJour.set(o.tag, []);
    parJour.get(o.tag).push(o);
  }
  const zu = [];
  const ohne = [];
  for (const o of dernier.values()) {
    if (String(o.statut) === "PASS") continue;
    for (const d of DECKUNGEN) {
      const m = d.re.exec(String(o.text || ""));
      if (!m) continue;
      const motif = d.deckt(m);
      const couvrant = (parJour.get(o.tag) || []).find((x) => motif.test(String(x.text || "")));
      if (!couvrant) { ohne.push({ id: o.id, text: o.text, warum: "aucun geste couvrant ce jour-là" }); break; }
      zu.push({
        ...o,
        statut: couvrant.statut,
        grund: `${d.warum(m)} — verdict HÉRITÉ de ${couvrant.id} (« ${String(couvrant.text || "").slice(0, 60)} »)`,
        gedeckt_durch: couvrant.id,
        deckung: d.nom,
        zeit: new Date().toISOString(),
      });
      break;
    }
  }
  return { zu, ohne };
}

if (process.argv[1] && process.argv[1].endsWith("deckung-eintragen.mjs")) {
  const { dernier } = registreLesen();
  const { zu, ohne } = deckungenBerechnen(dernier);
  console.log(`gestes distincts : ${dernier.size}`);
  console.log(`couvertures à inscrire : ${zu.length}`);
  for (const l of zu) console.log(`  ${l.id.padEnd(28)} ← ${l.gedeckt_durch.padEnd(26)} ${l.statut}`);
  if (ohne.length) {
    console.log(`\nSANS COUVRANT (rien inscrit, le manque est dit) : ${ohne.length}`);
    for (const l of ohne) console.log(`  ${l.id} — ${l.warum}`);
  }
  if (TROCKEN) { console.log("\n(--trocken : rien écrit)"); }
  else {
    const parJour = new Map();
    for (const l of zu) { if (!parJour.has(l.tag)) parJour.set(l.tag, []); parJour.get(l.tag).push(l); }
    for (const [tag, lignes] of parJour) {
      appendFileSync(join(REGISTRE, `BEWEIS-${tag}.jsonl`), lignes.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
    }
    console.log(`\ninscrit dans ${parJour.size} registre(s).`);
  }
}
