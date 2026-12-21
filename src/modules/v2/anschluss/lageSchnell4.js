// ============================================================
//  fix:v2_lage_schnell4_1221 (AUS par défaut) — n°130, 4e lot : la Lage calme en moins de 3 s, MÊMES TEXTES.
//  Profil K-LAGE-4 (Chromium, vrai écran Lage, profil chefin avec ses droits, carte prod du 20.12, semaine dense inventée) :
//  presque tout le temps est dans des calculs REFAITS à l'identique pour les mêmes entrées :
//   · namenSicht.js `namenErsetzen` : 435 000 appels pour 933 textes distincts (tri et recherche de toutes les Kennungen
//     à chaque appel) → AN : gardé par table (namenSicht.js, bas du fichier) ;
//   · kennungNamen.js `kennungErsetzen` : les mêmes raisons pour des centaines de verdicts → AN : une fois par appel ;
//   · ziel/rbPruefer.js : le même jugement R-B refait 17 fois pour un état (Tafel : rahmenTafel, gewinnTafel) → AN : le juge
//     rapide (concept:v2_perf_1219) et le jugement gardé pour les mêmes entrées ;
//   · parallel.js `offenePosten` : un filtre de toutes les zuteilungen pour CHAQUE poste → AN : un index (ici).
//  AUS (clé absente, illisible ou autre chose que « an ») : les quatre chemins d'hier, à l'octet.
//  Ce fichier : la clé, la porte des clés de rbPruefer et `offenePostenSchnell`. PUR : lecture de la carte des clés seulement
//  (aucun React, aucun moteur).
//  Fiche : docs/schalter/fix-v2-lage-schnell4-1221.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { rbTorSetzen } from "../ziel/rbPruefer.js";
import { v2PerfAn } from "../personal/perfSchalter.js";

export const LAGE_SCHNELL4_SCHALTER = "fix:v2_lage_schnell4_1221";
export const lageSchnell4An = (an = schalterAn) => { try { return an(LAGE_SCHNELL4_SCHALTER) === true; } catch { return false; } };
// la porte de ziel/rbPruefer.js (ziel n'importe que kern, ziel et motor.js) : les deux clés, lues à chaque appel
rbTorSetzen(() => ({ an: lageSchnell4An(), schnell: v2PerfAn() }));

/** ② Les postes ouverts du plan sur la semaine montrée — même résultat que `offenePosten` d'hier (parallel.js). */
export function offenePostenSchnell(l) {
  const a = l && l.a;
  if (!a || !a.eingabe || !Array.isArray(a.eingabe.bedarfe)) return null;
  const inWoche = (id) => !(l.woche instanceof Set) || l.woche.has(id);
  const z = Array.isArray(a.eingabe.zuteilungen) ? a.eingabe.zuteilungen : [];
  let index = null;   // construit au premier poste lu (hier : le premier filtre) — une entrée nulle lève au même moment
  const besetztZahl = (engagementId, rolle) => {
    if (!index) {
      index = new Map();
      z.forEach((x) => {   // forEach saute les trous, comme filter
        if (x.engagementId !== x.engagementId || x.rolle !== x.rolle || x.zweitfunktion) return;   // NaN n'est jamais === : hier, jamais compté
        let m = index.get(x.engagementId); if (!m) index.set(x.engagementId, (m = new Map()));
        m.set(x.rolle, (m.get(x.rolle) || 0) + 1);
      });
    }
    const m = index.get(engagementId);
    return m ? m.get(rolle) || 0 : 0;
  };
  const jeFunktion = {};
  let summe = 0;
  for (const b of a.eingabe.bedarfe) {
    if (!inWoche(b.engagementId)) continue;
    for (const p of Array.isArray(b.posten) ? b.posten : []) {
      const besetzt = besetztZahl(b.engagementId, p.funktion);
      const offen = Math.max(0, (Number(p.anzahl) || 0) - besetzt);
      if (!offen) continue;
      jeFunktion[p.funktion] = (jeFunktion[p.funktion] || 0) + offen;   // garde:null-ok compteur de postes ouverts réels
      summe += offen;
    }
  }
  return { summe, jeFunktion: Object.fromEntries(Object.entries(jeFunktion).sort(([x], [y]) => (x < y ? -1 : 1))) };
}
