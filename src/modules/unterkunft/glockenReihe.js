// ============================================================
//  NUIT 21.11.2026 (M8, n°158 et n°212) — LA FILE DES CLOCHES DE L'UNTERKUNFT.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. Poses ET
//  retraits de cloches partent EN TÂCHE DE FOND, l'un après l'autre dans
//  l'ordre où les gestes les ont demandés (comme avant, quand chaque geste les
//  attendait), sans qu'aucun geste ne les attende.
//
//  UNE SEULE FILE POUR TOUT LE MODULE. Née dans repository.js (n°158), elle
//  vit ici pour que aufenthaltEntfernen.js, elPrime.js et kautionSchluessel.js
//  y passent aussi (n°212) : deux files perdraient l'ordre entre elles —
//  mesuré : « Aufenthalt beendet », lent, finissait APRÈS « Aufenthalt
//  entfernt » sur le même identifiant.
//
//  Un appel MUET ne retient le suivant que UK_GLOCKE_FRIST_MS ; un refus est
//  avalé (console.warn, sous l'étiquette donnée), comme avant.
//  Banc : src/__tests__/m8-nuit-1121/uk-glocke-hintergrund*.test.js
// ============================================================
export const UK_GLOCKE_FRIST_MS = 4000;

let glockenReihe = Promise.resolve();

/** Met `fn` à sa place dans la file. Ne rend rien, ne lève jamais. */
export function imHintergrund(fn, wo) {
  const lauf = () => {
    let uhr = null;
    return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, UK_GLOCKE_FRIST_MS); })])
      .catch((e) => console.warn(wo, e))
      .finally(() => { if (uhr) clearTimeout(uhr); });
  };
  glockenReihe = glockenReihe.then(lauf, lauf);
}

/** Pour les bancs : rend la main quand la file est vide. */
export async function _ukGlockenRuhe() {
  let p;
  do { p = glockenReihe; await p; } while (p !== glockenReihe);
}

// suite n°15 → n°212 (M8 nuit 21.11) : sous glocke:retrait_attend_envoi_1121 (AUS), le retrait d'un id attend l'envoi encore en route du même id (src/lib/glockeUnterwegs.js) — une seule mémoire pour la file unique du module.
import { glockenUnterwegs } from "../../lib/glockeUnterwegs.js";
export const { unterwegsMerken, nachUnterwegs, nachlaufZurueckziehen } = glockenUnterwegs("[unterkunft]");
