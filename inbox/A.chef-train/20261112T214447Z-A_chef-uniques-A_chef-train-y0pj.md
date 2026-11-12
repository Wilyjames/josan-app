---
id: 20261112T214447Z-A_chef-uniques-A_chef-train-y0pj
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: haute
lot: train-36
sujet: wocheArchivieren IDEMPOTENCE → vert @e5ce9728b7 (garde schon client ; serveur 431150 dédoublonne déjà) ; 431370 inutile ?
refs: -
reponse-a: -
le: 2026-11-12T21:44:47.127Z
---

wocheArchivieren IDEMPOTENCE (36) : a/chef-uniques-wochenarchiv-idem-1112 @e5ce9728b7, base a/train35-1112 @53d25a755d. 1 commit, 2 fichiers.
CAUSE du rouge I1 : le détecteur gate-sweep lit le CORPS de la porte client : wocheArchivierenTor empilait (sSet de [...archiv, ...neu]) sans relire la pièce ni sortir dessus. Le serveur, lui, dédoublonne DÉJÀ par id (« semaine|maId ») sous AN : kraftstoff_wochenarchiv_fest de 431150 (v_ids ? v_id → continue). Un doublon ne peut donc pas tenir en base ; il manquait la garde côté porte.
CORRECTIF (code) : src/modules/kraftstoff/repository.js +4 lignes, dans wocheArchivierenTor, après la relecture du magasin :
  const schon = an && week && archiv.find((e) => e && e.weekTag === week.tag);
  if (schon) return archiv.filter((e) => e && e.weekTag === week.tag);
  → sous AN, le rejeu rend la semaine figée, sans second ajout ni seconde ligne Verlauf. AUS : inchangé (an=false → archivierenFehler refuse d'abord). Le droit (entscheidungsRechtFehler) est jugé AVANT, inchangé.
Détecteur (ERZEUGEN=1 joué chez moi puis remis, je ne pousse PAS gate-sweep.json) : IDEMPOTENCE de kraftstoffRepository.wocheArchivieren = gruen, beleg « if (schon) return archiv.filter(…) ». La régénération reste à chef-train.
ÉPINGLE RÉÉCRITE ET DÉCLARÉE : k523-1-kraftstoff-wochenarchiv ⑥ attendait un refus « bereits archiviert » au second appel ; il attend maintenant la pièce déjà écrite (toEqual), une seule entrée, schaetzung.eur toujours 30. Aucune assertion retirée.
Bancs : 4 lecteurs wochenArchiv 28/28 ; 218 lecteurs de kraftstoff/repository (--propres) 218/218, 2667 tests.
MIGRATION 431370 : PAS NÉCESSAIRE à mon avis (le serveur garde déjà l'id). Je rends le numéro à A.mig sauf si M2 veut quand même une garde serveur de plus.

