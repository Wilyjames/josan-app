// ============================================================
//  LAUF 4 · D1 · LA PORTE « sende » EST-ELLE UNE PORTE DE GÉNÉRATEUR ?
//
//  La question vient de M4 (15.10.2026) : dans le Drehbuch, existe-t-il un
//  geste `notificationsRepository.sende` / `sendeAlle` ÉCRIT À LA MAIN dans
//  une journée, ou seulement des cellules `passage` fabriquées par le
//  générateur du Gate Sweep ? Une réponse déduite d'un nom ne vaut rien :
//  la famille d'une porte se MESURE (leçon du 15.10 sur
//  `durchfuehrungRepository.setzen`). Ce module la mesure.
//
//  CE QU'IL LIT, ET RIEN D'AUTRE : les fichiers de jour de
//  docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<AAAA-MM-JJ>.<quelle>.json.
//  Ce sont les fichiers d'autres lots : il les ouvre en LECTURE et n'en
//  modifie aucun. Il n'écrit rien, ne joue rien, ne touche ni réseau ni base.
//
//  LA GARDE. Sortie 1 si le dossier du Drehbuch est introuvable, s'il ne
//  contient aucun fichier de jour, ou si un fichier de jour est illisible ou
//  n'a pas la forme attendue { tag, gesten: [] } : un instrument qui n'a pas
//  pu lire son objet doit le DIRE, pas rendre « 0 geste trouvé ». C'est la
//  règle de M4 : « la file dit vrai sur ce qu'elle a mesuré et faux sur ce
//  qu'elle en conclut, à chaque fois que la porte n'a pas été réellement
//  interrogée. »
//
//  Usage : node scripts/v10/lauf4/d1-sende-de-main.mjs
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DREHBUCH = fileURLToPath(new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/", import.meta.url));

/** Les sources écrites à la main, par opposition à `kontrolle`, engendrée depuis gate-sweep.json. */
const VON_HAND = new Set(["v3", "woche3", "deckung", "stoerung", "regression"]);
const TOR = /^notificationsRepository\.(sende|sendeAlle)$/;

const fehler = [];
if (!existsSync(DREHBUCH)) fehler.push(`dossier introuvable : ${DREHBUCH}`);

const dateien = fehler.length ? [] : readdirSync(DREHBUCH).filter((f) => /^\d{4}-\d{2}-\d{2}\.[a-z0-9]+\.json$/.test(f)).sort();
if (!fehler.length && dateien.length === 0) fehler.push("aucun fichier de jour dans le Drehbuch : rien n'a été mesuré");

const parQuelle = new Map();
const vonHand = [];
const engendrt = { passage: 0, andere: 0 };
let gesamt = 0;

for (const datei of dateien) {
  const m = /^(\d{4}-\d{2}-\d{2})\.([a-z0-9]+)\.json$/.exec(datei);
  let inhalt;
  try { inhalt = JSON.parse(readFileSync(DREHBUCH + datei, "utf8")); }
  catch (e) { fehler.push(`${datei} : JSON illisible (${e.message})`); continue; }
  if (!inhalt || inhalt.tag !== m[1] || !Array.isArray(inhalt.gesten)) {
    fehler.push(`${datei} : forme inattendue (tag « ${inhalt && inhalt.tag} », gesten ${Array.isArray(inhalt && inhalt.gesten)})`);
    continue;
  }
  for (const g of inhalt.gesten) {
    gesamt++;
    parQuelle.set(m[2], (parQuelle.get(m[2]) || 0) + 1);
    if (!TOR.test(g.tor || "")) continue;
    if (VON_HAND.has(m[2])) vonHand.push(`${m[1]} ${m[2].padEnd(7)} ${g.tor} ${g.id || ""}`);
    else if (/\|passage\|/.test(g.id || "")) engendrt.passage++;
    else engendrt.andere++;
  }
}

console.log(`gestes lus : ${gesamt} dans ${dateien.length} fichiers de jour`);
console.log("par source : " + [...parQuelle].sort().map(([k, v]) => `${k} ${v}`).join(" · "));
console.log(`\nnotificationsRepository.sende / sendeAlle`);
console.log(`  ÉCRITS À LA MAIN (${[...VON_HAND].join("/")}) : ${vonHand.length}`);
for (const l of vonHand) console.log("    " + l);
console.log(`  ENGENDRÉS (kontrolle) : ${engendrt.passage + engendrt.andere}`
  + ` — dont passage ${engendrt.passage}, cas de refus ${engendrt.andere}`);

if (fehler.length) {
  console.log("\nL'INSTRUMENT N'A PAS PU LIRE SON OBJET :");
  for (const f of fehler) console.log("  · " + f);
}
process.exit(fehler.length ? 1 : 0);
