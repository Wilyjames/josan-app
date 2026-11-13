// ============================================================
//  TUTORIAL · LA PHASE 2, DERRIÈRE SON INTERRUPTEUR. (T46, 12.11.2026 ;
//  concept travail/concepts/T46.md.)
//
//  CE QUE LA PHASE 2 AJOUTE : un anneau d'avancement PAR MODULE (la page n'en
//  avait qu'un, global), et l'INVITATION de la première fois (la mécanique
//  dort dans `lib/tutorial/welt.js` depuis le début — `schonAngeboten`,
//  `angebotenMerken` — et aucun écran ne l'appelait).
//
//  CE QU'ELLE N'AJOUTE PAS, PARCE QUE C'EST DÉJÀ LÀ : la vue « Alle Profile »
//  existe depuis le Wortlaut 360 (`TutorialStart.jsx`, ancres
//  `tutorial.alle-profile` et `tutorial.profil-gruppe`). On ne la refait pas,
//  et on ne la met pas derrière un interrupteur : elle est en service.
//
//  L'INTERRUPTEUR, ET POURQUOI CE N'EST PAS CELUI QUE LE CONCEPT NOMME. Le
//  concept demande « tout derrière `josan:tutorial:integriert`, ÉTEINT ».
//  Or cette clé est PRISE, et elle est OUVERTE depuis le 05.11.2026 :
//  `lib/tutorial/sichtRegister.js` (`integriertAktiv`) rend `true` dès qu'un
//  stockage ne dit pas « 0 ». S'en servir ici allumerait la phase 2 le jour de
//  sa pose, chez tout le monde — exactement ce que le concept interdit.
//  La phase 2 prend donc SA clé, `josan:tutorial:phase2`, sous le même préfixe
//  béni (`josan:tutorial:`, modules/diagnose/sammler.js), et elle est ÉTEINTE :
//  seul un « 1 » écrit exprès l'ouvre. ÉTEINT = la page d'aujourd'hui à
//  l'identique — aucun anneau de module, aucune invitation. A l'allume après
//  preuve, et le commentaire d'App.jsx:615 (« drapeau FERMÉ ») est à corriger
//  chez son propriétaire : il décrit un état qui n'existe plus.
//
//  Ce fichier ne touche ni l'écran ni le stockage de lui-même : le stockage
//  lui est INJECTÉ, comme partout dans tutorial.
// ============================================================
import { kapitelStand } from "../../lib/tutorial/lauf.js";
import { schonAngeboten, angebotenMerken } from "../../lib/tutorial/welt.js";

export const PHASE2_KEY = "josan:tutorial:phase2";

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  L'interrupteur de la phase 2, sur CET appareil. ÉTEINT par défaut : un
 *  stockage absent, illisible, vide ou qui dit autre chose que « 1 » laisse la
 *  page telle qu'elle est aujourd'hui. C'est l'inverse de `integriertAktiv`,
 *  et c'est voulu : une aide qui s'allume toute seule le jour de sa pose n'est
 *  pas une aide, c'est une surprise.
 */
export function phase2Aktiv(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return false;
  try { return speicher.getItem(PHASE2_KEY) === "1"; } catch { return false; }
}

/**
 *  LES ANNEAUX PAR MODULE. Un anneau par `modul` des chapitres donnés, dans
 *  l'ordre où le module apparaît. `gemessen` est faux quand le progrès ne se
 *  lit pas sur cet appareil : l'anneau le DIT au lieu d'afficher 0 %.
 *  Éteint, la liste est vide : la page ne rend donc rien de plus.
 */
export function modulRinge(kapitel, fortschritt, { aktiv = false } = {}) {
  if (!aktiv) return [];
  const liste = Array.isArray(kapitel) ? kapitel.filter(Boolean) : [];
  if (!liste.length) return [];
  const gemessen = !!(fortschritt && fortschritt.gemessen !== false);
  const ordnung = [];
  const nach = new Map();
  for (const k of liste) {
    const m = txt(k.modul) || "(ohne Modul)";
    if (!nach.has(m)) { nach.set(m, { modul: m, von: 0, gesehen: 0 }); ordnung.push(m); }
    const r = nach.get(m);
    r.von += 1;
    if (gemessen && kapitelStand(fortschritt, k.id)) r.gesehen += 1;
  }
  return Object.freeze(ordnung.map((m) => {
    const r = nach.get(m);
    return Object.freeze({
      modul: m, von: r.von, gesehen: r.gesehen, gemessen,
      anteil: gemessen && r.von ? Math.round((r.gesehen / r.von) * 100) : 0,
    });
  }));
}

/**
 *  L'INVITATION DE LA PREMIÈRE FOIS (concept Tutorial, 2.2) : une seule fois
 *  par appareil. `null` quand la phase 2 est éteinte, quand le profil n'a
 *  aucun chapitre, quand l'invitation a déjà été faite, ET quand le stockage
 *  ne se lit pas — on n'invite pas à l'aveugle, sinon la feuille reviendrait à
 *  chaque ouverture.
 */
export function einladungStand(speicher, { aktiv = false, profil = "", kapitel = [] } = {}) {
  if (!aktiv) return null;
  const liste = Array.isArray(kapitel) ? kapitel.filter(Boolean) : [];
  if (!txt(profil) || !liste.length) return null;
  if (schonAngeboten(speicher) !== false) return null;
  return Object.freeze({
    profil: txt(profil),
    anzahl: liste.length,
    minuten: liste.reduce((n, k) => n + (Number(k.minuten) || 0), 0),
  });
}

/** L'invitation a été faite : on ne la refait plus sur cet appareil. */
export function einladungMerken(speicher) {
  return angebotenMerken(speicher);
}
