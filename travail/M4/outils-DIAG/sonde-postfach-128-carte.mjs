// ============================================================
//  SONDE 128 · MODE CARTE — la même mesure, mais par la VRAIE porte
//
//  Variante de `sonde-postfach-128.mjs` pour un interrupteur. Elle pose la
//  carte `read_from` comme l'app la lit (`_readFromFuerBank`), au lieu de
//  passer une option à `aktionenFuer` : un vert obtenu par l'option ne
//  prouverait que l'option.
//
//  USAGE (depuis la racine d'un worktree du dépôt) :
//    node sonde-postfach-128-carte.mjs aus       > /tmp/aus.txt   # carte vide
//    node sonde-postfach-128-carte.mjs an-carte  > /tmp/an.txt    # clé = « an »
//    node sonde-postfach-128-carte.mjs an-opts   > /tmp/opt.txt   # porte d'essai
//    diff -b /tmp/aus.txt /tmp/an.txt
//
//  CE QU'ELLE A SERVI À MONTRER (14.11.2026, clé ⑥, 83792bbf4a) :
//   · AUS contre le comportement d'avant la décision : 0 différence sur 128 ;
//   · AN par la carte contre le comportement de la décision : 0 différence ;
//   · AN par la carte == AN par l'option ;
//   · AUS → AN : exactement 4 lignes.
//
//  LES PIÈGES. (1) `diff -b` : les colonnes sont alignées à l'espace et deux
//  versions de la sonde peuvent ne pas padder pareil — sans `-b` on lit 64
//  fausses différences. (2) La liste TYPES est écrite à la main, ce n'est PAS
//  le registre : vérifier que les types touchés par le diff du code y sont.
//  (3) Changer la clé ci-dessous pour un autre interrupteur ne suffit pas :
//  il faut aussi que le lecteur du code passe par `schalterAn`, sinon la carte
//  ne décide de rien et la sonde dira « 0 différence » pour une mauvaise raison.
// ============================================================
import { aktionenFuer } from "./src/modules/notifications/logic.js";
import { _readFromFuerBank } from "./src/data/backendFlag.js";

const CLE = "notifications:postfach_ohne_ziel_kein_plan";
const MODE = process.argv[2] || "aus";
if (MODE === "an-carte") _readFromFuerBank({ [CLE]: "an" }); else _readFromFuerBank(null);
const opts = MODE === "an-opts" ? { an: true } : (MODE === "aus-opts" ? { an: false } : {});

const TYPES = ["schicht_zuweisung", "schicht_aenderung", "bestaetigung", "kritisch", "info",
  "antwort", "frist", "dokument", "urlaub", "lohn", "material", "unterkunft", "chat", "todo",
  "wartung", "tausch"];
const ZIELE = [["sans-ziel", undefined], ["ziel-complet", { view: "plan", tab: "plan" }],
  ["ziel-partiel", { tab: "plan" }], ["ziel-vide", {}]];
const arten = (l) => (l || []).map((a) => a.kind + ":" + a.key).join(",");

const out = [];
for (const typ of TYPES) {
  for (const [etq, ziel] of ZIELE) {
    const n = { id: "x1", an: "dispo:teamleiter", typ, prioritaet: "wichtig", titel: "T",
      deadline: "2099-01-01T00:00:00.000Z", ...(ziel !== undefined ? { ziel } : {}) };
    out.push([typ, etq, "normal    ", arten(aktionenFuer(n, opts))].join(" | "));
    out.push([typ, etq, "nurAnsicht", arten(aktionenFuer({ ...n, nurAnsicht: true }, opts))].join(" | "));
  }
}
console.log(out.join("\n"));
