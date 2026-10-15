// ============================================================
//  LAUF 4 · D1 · LES CASES RÉELLES DU PLAN, RELEVÉES DES INSTANTANÉS.
//
//  15.10.2026 — Demandé par la coordinatrice pour K7 : un `schichtRef`
//  MESURÉ — `{ weekTag, block, tag }` d'une case RÉELLE du plan, au jour
//  qu'il choisira — plus le chemin pour lire l'état du plan.
//
//  CE N'EST PAS UN DÉFAUT : c'est une LECTURE. Aucun banc rouge ne la
//  précède ; la mesure EST la livraison. Le banc qui la fige
//  (`d1-26-une-case-reelle-du-plan.test.js`) est la garde qui empêche
//  qu'elle devienne fausse en silence.
//
//  CE QUE J'AI RELEVÉ DANS LE CODE, et qui fait que ce relevé est honnête :
//    · l'instantané porte le monde sous `zustand.mem` (sandkasten.mjs:60),
//      PAS sous une clef `mem` de premier niveau ;
//    · la semaine y est RANGÉE PLIÉE (`packWeek`, woche.js:437) : les blocs
//      n'y portent pas `days`, mais `a/rn/t/d/p/m`. La forme que
//      `schichtLage` lit (`week.blocks[block].days[tag]`, schichtTor.js:131)
//      est la forme DÉPLIÉE — on passe donc par `unpackWeek`, jamais par
//      la lecture directe du JSON ;
//    · le bac à sable pose `setDemo(true)` ET `setGlobalDemo(false)`
//      (sandkasten.mjs:70-71) : `echteKey` ne préfixe donc PAS `demo:`
//      (storage.js:245, `inDemoWelt` exige GLOBAL_DEMO). Les clefs
//      `demo:plan:week:*` que portent aussi les instantanés ne sont PAS
//      celles que le banc lit. Ce relevé ne compte que `plan:week:*`.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { unpackWeek, niemandVorOrt } from "../../../src/lib/woche.js";
import { schichtOrt } from "../../../src/data/schichtTor.js";
import { schichtBenannt } from "../../../src/modules/antraege/logic.js";

const RACINE = path.resolve(import.meta.dirname, "../../../docs/AUTOPILOT/VT2609/LAUF-4");
const PREFIX = "plan:week:";

/** Une case est OCCUPÉE si le plan y dit quelque chose. Un jour vide porte
 *  tous ses champs à "" sauf `sid` (engendré pour chaque case) : `sid` seul
 *  ne fait donc pas une case. */
export function istBelegt(d) {
  if (!d || typeof d !== "object") return false;
  const dit = (x) => typeof x === "string" && x.trim() !== "";
  return dit(d.status) || dit(d.kunde) || dit(d.uhrzeit) || dit(d.anr);
}

/** Les cases réelles d'un instantané, relevées. */
export function casesDesInstantanes(datei) {
  const j = JSON.parse(fs.readFileSync(datei, "utf8"));
  const mem = (j.zustand && j.zustand.mem) || {};
  const tags = Object.keys(mem).filter((k) => k.startsWith(PREFIX)).map((k) => k.slice(PREFIX.length));
  const out = [];
  for (const weekTag of tags.sort()) {
    const w = unpackWeek(mem[PREFIX + weekTag]);
    const blocks = (w && w.blocks) || [];
    blocks.forEach((b, block) => {
      const days = (b && b.days) || [];
      days.forEach((d, tag) => {
        if (!istBelegt(d)) return;
        const status = (d.status || "");
        out.push({
          weekTag, block, tag,
          status,
          findetStatt: !niemandVorOrt(status),
          kunde: d.kunde || "", uhrzeit: d.uhrzeit || "", anr: d.anr || "", sid: d.sid || "",
          // 15.10.2026 — MON PREMIER RELEVÉ DISAIT « pers=[] » SUR LES 3 638
          // CASES : un zéro sans témoin. Les personnes ne sont pas sur le
          // bloc à plat, elles sont une LIGNE par personne, chacune portant
          // un tableau de sept jours (`b.pers[i].perDay[tag]`, woche.js) ;
          // je lisais `p.name` sur la ligne, qui n'existe pas. Le relevé
          // d'une case lit donc la colonne du jour, pas la ligne.
          pers: ((b.pers || []).map((p) => (p && p.perDay && p.perDay[tag]) || null)
            .map((pd) => (pd && String(pd.gemeldet || pd.abgerechnet || "").trim()
              ? { gemeldet: pd.gemeldet || "", abgerechnet: pd.abgerechnet || "",
                  funktion: pd.funktion || "", maId: pd.maId || "", abMaId: pd.abMaId || "" }
              : null)).filter(Boolean)),
          schichtKey: weekTag + "|" + block + "|" + tag,   // schichtId.js:90
          addr: b.addr || "",
        });
      });
    });
  }
  return { tag: j.tag || path.basename(datei), weekTags: tags, cases: out };
}

function main() {
  const seulement = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const dateien = fs.readdirSync(RACINE)
    .filter((f) => /^SCHNAPPSCHUSS-BANC-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort()
    .filter((f) => !seulement.length || seulement.some((s) => f.includes(s)));
  let total = 0, mauvais = 0, sansSemaine = 0;
  const parJour = [];
  for (const f of dateien) {
    const r = casesDesInstantanes(path.join(RACINE, f));
    if (!r.weekTags.length) sansSemaine++;
    for (const c of r.cases) {
      total++;
      const ref = { weekTag: c.weekTag, block: c.block, tag: c.tag };
      const ort = schichtOrt(ref);
      if (!schichtBenannt(ref) || !ort || ort.weekTag !== c.weekTag || ort.block !== c.block || ort.tag !== c.tag) mauvais++;
    }
    parJour.push(r);
  }
  for (const r of parJour) {
    const faellt = r.cases.filter((c) => !c.findetStatt);
    console.log("\n=== " + r.tag + " · semaines " + (r.weekTags.join(", ") || "AUCUNE")
      + " · " + r.cases.length + " case(s) occupée(s) · " + faellt.length + " qui NE SE TIENT PAS");
    const vus = new Set();
    for (const c of r.cases) {
      const cle = c.status + "|" + c.findetStatt;
      const premier = !vus.has(cle); vus.add(cle);
      if (!premier && process.argv.includes("--toutes") === false) continue;
      console.log("   { weekTag: " + JSON.stringify(c.weekTag) + ", block: " + c.block + ", tag: " + c.tag + " }"
        + "  status=" + JSON.stringify(c.status) + "  findetStatt=" + c.findetStatt
        + "  kunde=" + JSON.stringify(c.kunde) + "  uhrzeit=" + JSON.stringify(c.uhrzeit)
        + "  pers=" + (c.pers.length ? c.pers.map((p) => p.gemeldet + " (" + p.funktion + "/" + p.maId + ")").join(", ") : "AUCUNE")
        + "  schichtKey=" + JSON.stringify(c.schichtKey));
    }
    if (!process.argv.includes("--toutes") && r.cases.length > vus.size)
      console.log("   (" + (r.cases.length - vus.size) + " autre(s) case(s) de mêmes status ; --toutes pour tout voir)");
  }
  console.log("\nTOTAL : " + dateien.length + " instantané(s) · " + total + " case(s) occupée(s) · "
    + mauvais + " case(s) dont le triple ne satisfait PAS `schichtBenannt`/`schichtOrt` · "
    + sansSemaine + " instantané(s) sans aucune clef `plan:week:`");
  if (mauvais || sansSemaine) {
    console.log("UN TRIPLE QUE LA MAISON NE RECONNAÎT PAS N'EST PAS UNE CASE : je ne publie rien.");
    process.exit(1);
  }
  console.log("CHAQUE TRIPLE RELEVÉ SATISFAIT `schichtBenannt` ET SE RELIT PAR `schichtOrt` SANS PERTE.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
