// ============================================================
//  SONDE 128 · les actions offertes par un avis, dans TOUS les cas
//
//  CE QU'ELLE MESURE. `aktionenFuer` (src/modules/notifications/logic.js) pour
//  16 types d'avis × 4 états de cible (ziel ABSENT, COMPLET, PARTIEL, objet
//  VIDE) × 2 modes (normal, `nurAnsicht`) = 128 lignes, une par cas, sous la
//  forme « type | état du ziel | mode | kind:key,… ».
//
//  POURQUOI 128 ET PAS UN CAS. Une retouche de `aktionenFuer` se juge sur ce
//  qu'elle NE change pas. Lire le diff dit l'intention ; ce balayage dit le
//  périmètre. C'est ainsi qu'a été vérifié, le 14.11.2026, que le retrait du
//  repli SCHICHT_OHNE_ZIEL sous `nurAnsicht` (619a22dccf) ne touchait QUE
//  4 lignes sur 128 : `schicht_zuweisung` et `schicht_aenderung`, en
//  `nurAnsicht`, avec un ziel absent ou vide. Le ziel PARTIEL garde son nav —
//  distinction qu'un essai unique n'aurait pas montrée.
//
//  USAGE (depuis la racine d'un worktree du dépôt, node_modules accessible) :
//    node sonde-postfach-128.mjs > /tmp/avant.txt     # sur le sha d'avant
//    node sonde-postfach-128.mjs > /tmp/apres.txt     # sur le sha d'après
//    diff /tmp/avant.txt /tmp/apres.txt               # le périmètre exact
//
//  POUR UNE CLÉ (AUS/AN) : rejouer les deux passes avec la clé à AUS, puis les
//  deux avec la clé à AN. « AUS = octet pour octet l'ancien comportement » se
//  lit alors comme un `diff` VIDE entre l'ancien sha et le nouveau sous AUS ;
//  sous AN, le diff doit montrer exactement les lignes voulues, et rien d'autre.
//
//  LE PIÈGE. La liste TYPES ci-dessous est écrite à la main : elle n'est pas le
//  registre. Un type absent d'ici n'est pas mesuré. Avant de conclure « rien
//  d'autre ne change », vérifier que les types touchés par le diff du code y
//  sont — ou les y ajouter.
// ============================================================
import { aktionenFuer } from "./src/modules/notifications/logic.js";

const TYPES = ["schicht_zuweisung", "schicht_aenderung", "bestaetigung", "kritisch", "info",
  "antwort", "frist", "dokument", "urlaub", "lohn", "material", "unterkunft", "chat", "todo",
  "wartung", "tausch"];
const ZIELE = [["sans-ziel", undefined], ["ziel-complet", { view: "plan", tab: "plan" }],
  ["ziel-partiel", { tab: "plan" }], ["ziel-vide", {}]];
const arten = (l) => (l || []).map((a) => a.kind + ":" + a.key).join(",");

const lignes = [];
for (const typ of TYPES) {
  for (const [etq, ziel] of ZIELE) {
    const n = { id: "x1", an: "dispo:teamleiter", typ, prioritaet: "wichtig", titel: "T",
      deadline: "2099-01-01T00:00:00.000Z", ...(ziel !== undefined ? { ziel } : {}) };
    lignes.push([typ, etq, "normal    ", arten(aktionenFuer(n))].join(" | "));
    lignes.push([typ, etq, "nurAnsicht", arten(aktionenFuer({ ...n, nurAnsicht: true }))].join(" | "));
  }
}
console.log(lignes.join("\n"));
