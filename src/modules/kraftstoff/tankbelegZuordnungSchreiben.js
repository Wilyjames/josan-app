// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 8) — UNE SEULE FILE POUR LA CARTE
//  DES ATTRIBUTIONS `state:tankbelegzuordnung`.
//
//  Deux repositories l'écrivent : le Kraftstoff (dans la file
//  `state:fuelreq` : Auto-Zuordnung de la Prüfung, dépôt avec Baustellen,
//  réouverture de la Prüfung, retour du Papierkorb) et le LN-Management
//  (dans la file `state:ln` : poser, multi-poser, libérer, écarter,
//  retirer). Deux files pour une clé : chacun lisait toute la carte, rendait
//  la main au réseau et la réécrivait ENTIÈRE — l'autre écriture
//  disparaissait (le lost update que `sSeriell` existe pour empêcher, et le
//  même défaut que le n°436 sur `state:fuelreq`).
//
//  `zuordnungAendern(belegId, fn)` fait la lecture-modification-écriture
//  DANS la file de la clé, et RELIT la carte à l'intérieur : `fn` reçoit
//  l'attribution ACTUELLE du Beleg (ou `null`) et rend la nouvelle, `null`
//  pour la retirer, `undefined` pour ne rien écrire (la condition se juge
//  sur l'état frais, jamais sur une lecture d'avant l'attente). Seul CE
//  Beleg change ; les autres entrées sont celles qu'on vient de relire.
//
//  PAS D'INTERBLOCAGE : la file de cette clé n'attend aucune autre file
//  (`fn` est pure, aucun appel de repository ici). Les files qui
//  l'attendent — `state:fuelreq` (Kraftstoff) et `state:ln` (LN) — ne sont
//  jamais attendues depuis elle ; `state:ln` attend déjà `state:fuelreq`
//  (n°436), et `state:fuelreq` n'attend jamais `state:ln`. Le graphe des
//  attentes reste sans cycle.
//
//  Module à part, et sans dépendance : le Kraftstoff ne peut pas importer
//  le LN (cycle), le LN importe déjà le Kraftstoff.
// ============================================================
import { sGet, sSet, sSeriell } from "../../lib/storage.js";

export const TANKBELEG_ZUORDNUNG_KEY = "state:tankbelegzuordnung";

export function zuordnungAendern(belegId, fn) {
  return sSeriell(TANKBELEG_ZUORDNUNG_KEY, async () => {
    const roh = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    const z = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
    const alt = z[belegId] === undefined ? null : z[belegId];
    const neu = fn(alt);
    if (neu === undefined) return { geschrieben: false, zuordnung: z, rec: alt };
    const naechste = { ...z };
    if (neu === null) delete naechste[belegId];
    else naechste[belegId] = neu;
    await sSet(TANKBELEG_ZUORDNUNG_KEY, naechste);
    return { geschrieben: true, zuordnung: naechste, rec: neu };
  });
}
