// K-ZIEL-HAUS (compte 3, 19.12.2026) — le « avant » de la Lage voll, CALCULÉ : l'arbre testé MOINS les blocs des lots, par LISTE FERMÉE.
//  Pourquoi : « merge-base HEAD origin/reprise/pose-1218-n-essai » devient HEAD lui-même dès que le train est posé dans l'essai ;
//  la référence ne prouve alors plus rien. Ici l'« avant » ne dépend d'aucune branche, d'aucun sha, d'aucune empreinte.
//  Règle : pour chaque lot, un fichier-marqueur dit si le lot est dans l'arbre testé.
//    · lot présent  : CHAQUE bloc (`nachher`) est trouvé EXACTEMENT 1 fois, sinon Error « NON PROUVÉ » ; il est remplacé par `vorher` ;
//    · lot absent   : CHAQUE bloc est trouvé 0 fois (un lot à moitié là = NON PROUVÉ) ; rien n'est retiré.
//  Fichier absent, bloc 0 ou 2 fois → « NON PROUVÉ » : jamais un vert. La liste est fermée : un lot qui touche le chemin de la Lage voll
//  et qui n'y figure pas fait rougir la comparaison (c'est le but).
//  Fermeture : fichiers de l'import de V2LageVoll.jsx modifiés par un lot (les fichiers NEUFS des lots n'y sont plus importés une fois
//  leurs lignes d'import retirées).
import fs from "node:fs";
import path from "node:path";

const E = "src/modules/v2/anschluss/EchtAnsicht.jsx", Q = "src/modules/v2/anschluss/QuellenBand.jsx", Z = "src/modules/v2/anschluss/zusatz.js";
export const LOTS = [
  { lot: "K-DOSSIER-WARUM (concept:v2_dossier_warum_1219)", marker: "src/modules/v2/ansicht/dossierwarum/useDossierWarum.jsx", bloecke: [
    { datei: E, nachher: ' import { useDossierWarum } from "../ansicht/dossierwarum/useDossierWarum.jsx";', vorher: "" },
    { datei: E, nachher: "const D = useDossierWarum({ zeilen: d.zeilen || [], auf, setAuf, von: d.von, bis: d.bis }); ", vorher: "" },
    { datei: E, nachher: "{D ? D.knopf(z) : null}", vorher: "" },
    { datei: E, nachher: "{D ? D.ansicht : null}", vorher: "" },
  ] },
  { lot: "c3 mz01 (fix:v2_mz_rechte_ungelesen_1219)", marker: "src/modules/v2/ansicht/mzRechte/rechteUngelesen.js", bloecke: [
    { datei: E, nachher: ' import { mitRechten } from "../ansicht/mzRechte/rechteUngelesen.js";', vorher: "" },
    { datei: E, nachher: "(w2 && w2.daten != null ? mitRechten(w2, L) : w2)", vorher: "w2" },
  ] },
  { lot: "K-R48 stock commun (concept:v2_bestand_gemeinsam_1219)", marker: "src/modules/v2/anschluss/bestandHost.jsx", bloecke: [
    { datei: E, nachher: ' import { bestandDazu } from "./bestandHost.jsx";', vorher: "" },
    { datei: E, nachher: "{bestandDazu()}", vorher: "" },
  ] },
  { lot: "K-R3 C3 temps des sources voll (concept:v2_quellen_zeit_voll_1219)", marker: "src/modules/v2/anschluss/quellenZeitVoll.js", bloecke: [
    { datei: Q, nachher: ' import { quellenZeitVollAn, datumText } from "./quellenZeitVoll.js"; import { QuellenZeitVoll } from "./QuellenZeitVoll.jsx";', vorher: "" },
    { datei: Q, nachher: "(quellenZeitVollAn() && v2QuellenZeitAn() ? ` · ${datumText(q.von)} – ${datumText(q.bis)}` : datumDe(` · ${q.von} – ${q.bis}`))", vorher: "datumDe(` · ${q.von} – ${q.bis}`)" },
    { datei: Q, nachher: "(quellenZeitVollAn() ? <QuellenZeitVoll q={q} stand={stand} L={L} anstossen={zusatzAnstossen} /> : <QuellenZeit q={q} stand={stand} L={L} />)", vorher: "<QuellenZeit q={q} stand={stand} L={L} />" },
  ] },
  { lot: "K-R3 C3 heure de la lecture (concept:v2_quellen_lesung_1219)", marker: "src/modules/v2/anschluss/lesung.js", bloecke: [
    { datei: Z, nachher: ' import { lesungMelden } from "./lesung.js";', vorher: "" },
    { datei: Z, nachher: "lesungMelden(teil); return teil; }, () => { lesungMelden(null); return null; }", vorher: "return teil; }, () => null" },
  ] },
];

const nonProuve = (was) => new Error(`NON PROUVÉ : ${was}`);
const zaehlen = (text, teil) => (teil ? text.split(teil).length - 1 : 0);

/** Retire les blocs des lots dans la racine `dir` (une copie de l'arbre testé). Rend le journal [{ lot, da, bloecke }]. Lève « NON PROUVÉ ». */
export function ohneLots(dir, lots = LOTS) {
  const journal = [];
  const dateien = new Map();   // chemin → texte courant (écrit à la fin, seulement si tout est prouvé)
  const lesen = (rel) => {
    if (!dateien.has(rel)) {
      const p = path.join(dir, rel);
      if (!fs.existsSync(p)) throw nonProuve(`fichier de bloc absent : ${rel}`);
      dateien.set(rel, fs.readFileSync(p, "utf8"));
    }
    return dateien.get(rel);
  };
  for (const lot of lots) {
    const da = fs.existsSync(path.join(dir, lot.marker));
    let n = 0;
    for (const b of lot.bloecke) {
      const text = lesen(b.datei);
      const k = zaehlen(text, b.nachher);
      if (da && k !== 1) throw nonProuve(`${lot.lot} : bloc trouvé ${k} fois (attendu 1) dans ${b.datei} : « ${b.nachher.slice(0, 60)} »`);
      if (!da && k !== 0) throw nonProuve(`${lot.lot} : lot absent (${lot.marker}) mais bloc trouvé ${k} fois dans ${b.datei}`);
      if (da) { dateien.set(b.datei, text.replace(b.nachher, () => b.vorher)); n += 1; }
    }
    journal.push({ lot: lot.lot, da, bloecke: n });
  }
  for (const [rel, text] of dateien) fs.writeFileSync(path.join(dir, rel), text);
  return journal;
}
