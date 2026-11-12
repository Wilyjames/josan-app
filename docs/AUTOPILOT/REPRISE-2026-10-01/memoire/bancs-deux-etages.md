---
name: bancs-deux-etages
description: Exigence le propriétaire 15.08 — tout banc n<NNN> a DEUX étages (UNIT + KETTE) ; la transversalité prime ; campagne v4 avec chaînes K1..K12 et matrice de couverture
metadata: 
  node_type: memory
  type: feedback
  originSessionId: b4fe6c23-610b-4630-b8dd-2cdd863d0d60
  modified: 2026-08-16T09:42:46.373Z
---

Le 15.08.2026, pendant la campagne TEST-ULTIME, le propriétaire a rejeté un banc
qui ne jouait que son module : « le test doit en même temps tester le module
et en même temps tester son interaction avec les autres modules », puis
« tout les modules, tout les fonctions doivent être testés, surtout la
transversalité — l'impact d'un module, un profil, une fonction sur les
autres fonctions ».

**Why:** les trois familles de défauts du projet (porte de trop, valeur que
personne ne lit, déclencheur manquant) vivent ENTRE les modules — n155 en
est la preuve : la valeur `import.meta.env.DEV` existait, seul le voisin ne
la lisait pas. Un banc unitaire est aveugle exactement là.

**How to apply:** tout banc `n<NNN>-*.test.js` porte deux `describe` dans le
même fichier : UNIT (la règle seule, surface exportée) et KETTE (les VRAIS
voisins importés, au moins une assertion qui traverse la frontière dans
chaque sens ; mock = I/O seulement, jamais la logique du voisin ; les
commentaires sont retirés avant toute assertion sur source). La matrice
ABDECKUNG interdit DONE tant qu'une fonction exportée n'est ni jouée ni en
RESERVE écrite. Premier banc conforme, toujours en place :
src/lib/__tests__/n155-keine-rolle-ohne-sitzung.test.js.

**Où vivent les documents, après la désinstallation du 16.08.2026.** Ce
jour-là, le propriétaire a fait retirer le paquet AUTOPILOT v5.4 et, dans la foulée,
toute la documentation de campagne. `docs/TEST-ULTIME/` a été **restauré**
aussitôt (`git checkout 99ae5a4 -- docs/TEST-ULTIME/`) et le propriétaire a demandé
qu'on l'y laisse : SZENARIEN.md (ledger des verdicts TESTS 1..100),
LECONS-ET-OUTILS.md, ABDECKUNG.md et les autres registres sont en place.

Restent absents de l'arbre de travail, eux : `docs/PROMPT-TEST-ULTIME-V4.md`
(le contrat v4), `docs/TEST-ULTIME-KETTEN.md` (chaînes K1..K12),
`docs/TEST-ULTIME-COMPLET.md`, `docs/PROMPT-AUTOPILOT.md` et
`docs/AUTOPILOT/` (dont la capsule RESUME.md). Même commande pour les
ressortir, en changeant le chemin. La leçon de fond : ce qui a été désinstallé
est la **machinerie** d'exécution, pas le travail de test — la campagne a
continué le jour même dans une autre session (défaut n°184, TEST 17).
Voir [[format-execution-500]] pour l'ancien format.
