// ============================================================
//  M2.s-index (11.11.2026) — BANC .ROUGE des fautes « requêtes lentes » qui
//  vivent dans le JS (N+1, colonne lourde, lecture non bornée). M2 ne corrige
//  pas ces fichiers : chaque faute part à son propriétaire par le bus.
//  Ce banc est ROUGE tant que le texte fautif est dans le fichier ; il passe
//  au vert, faute par faute, quand le propriétaire l'a remplacé.
//     node src/__tests__/m2-s-index/fautes-js.rouge.mjs          (tout)
//     node src/__tests__/m2-s-index/fautes-js.rouge.mjs 05 07    (quelques-unes)
//  Sortie : une ligne par faute (ROUGE / vert), code 1 s'il reste du rouge.
//  Hors de la suite vitest (extension .mjs) : il ne rougit pas le train.
// ============================================================
import fs from "node:fs";
import process from "node:process";

const lire = (f) => fs.readFileSync(new URL("../../../" + f, import.meta.url), "utf8");
// n° S-INDEX, propriétaire, fichier, texte fautif (regex sur le source), coût
export const FAUTES = [
  ["05", "M1.t-notif", "src/modules/notifications/repository.js", /\.eq\("empfaenger_id", uid\)\s*\.is\("zurueckgezogen_am", null\)\.neq\("typ", "push_probe"\)[\s\S]{0,200}\.range\(von, bis\)/, "non bornée : toutes les notifications non retirées du compte, par pages de 1000, avec text + daten (lecture complète au 1er affichage et toutes les 10 min)"],
  ["06", "A (src/lib/backup.js)", "src/lib/backup.js", /for \(const tag of \(index \|\| \[\]\)\) \{[^}]*await sGet\("plan:week:" \+ tag/, "N+1 : sammleBackup lit 1 clé par semaine, par fil de chat, par fichier, par Mitarbeiter, en série"],
  ["07", "A.u-app2", "src/legacy/App.jsx", /welle\.map\(t=>planungRepository\.readWeek\(t,\{basis:false\}\)/, "N+1 au démarrage : 1 RPC plan_woche_lesen par semaine d'archive (mode tables) au lieu de wochenLesen(welle)"],
  ["08", "A.u-app2", "src/legacy/App.jsx", /welle\.map\(tag=>planungRepository\.readWeek\(tag,\{basis:false\}\)\)/, "N+1 au filet de 120 s : 1 RPC par semaine de plan:index au lieu de wochenLesen(idx)"],
  ["09", "M1.c-projekte", "src/modules/dokumentation/repository.js", /week = await planungRepository\.readWeek\(tag, \{ basis: false \}\)/, "N+1 : 1 à 2 requêtes par semaine de la période, en série (5 lecteurs de rapport + la statistique sur TOUT le plan)"],
  ["10", "M1.c-projekte", "src/modules/dokumentation/repository.js", /store = await sGet\(CHAT_KONV_KEY\(id\), null\)/, "N+1 + colonne lourde : 1 fil de chat ENTIER lu par Schicht, en série, pour compter messages.length"],
  ["11", "A.u-app2", "src/legacy/App.jsx", /veralteteSchichtNotifs\(l,zielFein\)\.map\(nid=>notificationsRepository\.zurueckziehen\(nid\)\)/, "N+1 d'écriture : 1 RPC glocke_zurueckziehen par avis (2 endroits) au lieu de zurueckziehenAlle(ids)"],
  ["12", "M1.c-kraft", "src/modules/kraftstoff/repository.js", /for \(const id of \[\.\.\.new Set\(ids\)\]\) \{\s*const lage = await schichtLage\(id\);/, "N+1 : 1 readWeek par Schicht d'une période, sans le cache { wochen } que schichtTor prévoit"],
  ["13", "A.l-supakv", "src/supabase.js", /const z = await SUPABASE_SPEICHER\.get\(key, true\);\s*if \(!z \|\| z\.version == null\)/, "colonne lourde : setMitEntfernen relit la VALEUR entière (clés-listes de plusieurs Mo) pour n'en lire que la version — kopf(key) existe"],
  ["14", "A (src/lib/fileindex.js)", "src/lib/fileindex.js", /const f = await sGet\(DATEI_PRAEFIX \+ id, null\);\s*return \[id, !!\(f && f\.data\)\]/, "colonne lourde : tous les binaires base64 rapatriés pour un booléen « la pièce a des octets »"],
  ["15", "M1.c-stat", "src/modules/statistik/components/Wirtschaft.jsx", /for \(const m of befundMonate\) \{ try \{ zu\[m\] = !!\(await abschlussRepository\.istGeschlossen\(m\)\)/, "N+1 : la même clé state:abschluss relue en entier, 1 fois par mois affiché, en série"],
  ["16", "A (src/lib/backup.js)", "src/lib/backup.js", /const r = await sGetPraefix\(H3_FILET_PRAEFIX\)/, "non bornée : toutes les VALEURS des morceaux de photo lues, seule la clé sert"],
  ["17", "M1.c-divers1", "src/modules/rechte/RechteMatrix.jsx", /from\("rechte_katalog"\)\s*\.select\("recht, art, gruppe, label, erklaerung, standard, unentziehbar"\)(?![\s\S]{0,120}\.range\()/, "non bornée + doublon : rechte_katalog relu sans .range par 2 écrans (coupé à 1000 sans erreur) alors que le démarrage l'a déjà"],
  ["18", "M1.c-divers2", "src/modules/diagnose/components/DiagnoseView.jsx", /from\("divergenz_marken"\)\s*\.select\("gesetzt_am, geste, wer, grund, aufgehoben_am"\)(?![\s\S]{0,80}\.(limit|range)\()/, "non bornée : toute la table, sans ordre ni limite"],
  ["19", "A (src/lib/verlauf.js)", "src/lib/verlauf.js", /await sGetPraefix\(EVENTLOG_ARCHIV_TAG_PRAEFIX\)/, "non bornée : toutes les tranches du journal archivé lues (≤ 50 pages de 1000) pour une somme de longueurs"],
];

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const nur = process.argv.slice(2);
  let rot = 0;
  for (const [nr, wem, datei, muster, was] of FAUTES) {
    if (nur.length && !nur.includes(nr)) continue;
    const m = lire(datei).match(muster);
    const zeile = m ? lire(datei).slice(0, m.index).split("\n").length : null;
    if (m) rot += 1;
    console.log(`${m ? "ROUGE" : "vert "} S-INDEX-${nr} · ${datei}${zeile ? ":" + zeile : ""} · → ${wem} · ${was}`);
  }
  console.log(`${rot} rouge(s)`);
  process.exit(rot ? 1 : 0);
}
