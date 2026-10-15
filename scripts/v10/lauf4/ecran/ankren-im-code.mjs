// ============================================================
//  LAUF 4 · K9 · LES ANCRES QUE L'APP PORTE VRAIMENT, LUES DU CODE.
//
//  POURQUOI CE MODULE EXISTE. Le juge d'écran savait dire « l'action est
//  absente pour ce profil » et en faisait un refus PROUVÉ. Mais une absence ne
//  prouve le refus que si l'ancre EXISTE : sur une ancre que l'app ne porte
//  nulle part, le même verdict est un faux vert, et la coordination l'a nommé
//  le 15.10 — « un vert obtenu sur un sélecteur qui ne trouve rien est un faux
//  vert ».
//
//  LA SOURCE N'EST PAS DE MOI, ET C'EST TOUT L'INTÉRÊT :
//  docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-PAR-VUE-LAUF-4.json, posé par
//  `liens.mjs --ancres` — 2 215 ancres du code AVEC leur fichier et leur ligne,
//  70 vues, et le dictionnaire des 754 ancres que le Drehbuch nomme sans que le
//  code les porte. Un relevé INDÉPENDANT du mien : j'avais d'abord mesuré la
//  même chose sur APP-STRUKTUR-LAUF-4.json (extraction statique des
//  `data-anker`), et cette table-ci m'a réfuté deux de mes sept candidats —
//  `lnb-rechnung-abgleich` existe, à src/modules/ln/components/
//  RechnungAbgleich.jsx:167, et mon extraction l'avait manquée. C'est la raison
//  pour laquelle le juge lit CETTE table et non la mienne.
//
//  CE QUE CE MODULE NE FAIT PAS : il ne dit pas si l'ancre est présente À
//  L'ÉCRAN au moment du jeu (une ancre peut exister dans le code et ne pas
//  être rendue — c'est justement l'état ABSENT, et c'est ce que l'écran
//  mesure). Il dit seulement si l'app la PORTE quelque part. Les deux
//  questions sont différentes et aucune ne remplace l'autre.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("../../../../", import.meta.url));
export const ANKREN_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANCRES-PAR-VUE-LAUF-4.json");

let CACHE = null;

/**
 * Rend { ancres: Set<nom>, stellen: Map<nom, {vue, datei, zeile}>, introuvables:
 * Set<nom>, da: bool, quelle }. `da: false` quand la table n'est pas là : le
 * juge ne devine alors RIEN (il rend `null`, pas un verdict).
 */
export function ankrenImCode(datei = ANKREN_DATEI) {
  if (CACHE && CACHE.datei === datei) return CACHE;
  const leer = { ancres: new Set(), stellen: new Map(), introuvables: new Set(), da: false, datei, quelle: "table absente" };
  if (!existsSync(datei)) { CACHE = leer; return CACHE; }
  try {
    const d = JSON.parse(readFileSync(datei, "utf8"));
    const ancres = new Set(), stellen = new Map();
    for (const [vue, liste] of Object.entries(d.parVue || {})) {
      for (const e of liste || []) {
        if (!e || !e.anker) continue;
        ancres.add(String(e.anker));
        if (!stellen.has(String(e.anker))) stellen.set(String(e.anker), { vue, datei: e.datei, zeile: e.zeile });
      }
    }
    CACHE = {
      ancres, stellen, introuvables: new Set(Object.keys(d.introuvables || {})), da: ancres.size > 0, datei,
      quelle: `${ancres.size} ancre(s) du code, ${Object.keys(d.introuvables || {}).length} introuvable(s) (liens.mjs --ancres)`,
    };
    return CACHE;
  } catch { CACHE = leer; return CACHE; }
}

/**
 * L'app porte-t-elle cette ancre ? `true`, `false`, ou `null` quand on ne peut
 * pas savoir — table absente, ou ce que le geste désigne n'est pas un nom
 * d'ancre (un chemin dans le DOM se juge ailleurs, par `ankerArt`).
 */
export function ankerImCode(anker, tabelle = ankrenImCode()) {
  const s = String(anker || "").trim();
  if (!s || !tabelle || !tabelle.da) return null;
  if (tabelle.ancres.has(s)) return true;
  // Une ancre bâtie « préfixe + variable » est posée dans le code sous son
  // préfixe seul : `df.zeile.m03` est portée par `df.zeile`. On ne déclare
  // absente que ce dont AUCUN préfixe connu ne rend compte.
  for (const a of tabelle.ancres) if (s.startsWith(`${a}.`) || s.startsWith(`${a}-`)) return true;
  if (tabelle.introuvables.has(s)) return false;
  return false;
}
