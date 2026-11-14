# Synchros des coordinateurs (M4 ↔ M3 ↔ M5), toutes les 10 min — écrit par M4, lu par CTRL à chaque passe de 12 min

Ordre du propriétaire (10:33Z) : CTRL prend l'information de ces synchros pour répartir le travail dans les fenêtres M4.
Format d'un bloc : ## <heure UTC> · FINI · BLOQUÉ · BESOINS M3/M5 · DÉCISIONS M4 · À RÉPARTIR AUX FENÊTRES M4 (fenêtre → tâche → PROCHAINE ÉTAPE).

## 10:41Z (1re synchro)
FINI : quart 4/4 (RAPPELS) rendu : 7 rouges neufs → M5 B ; KS-05 fusionné (candidat e0744362ca) ; 38 n°2 et n°3 ALLUMÉS en prod ; M3 = 10 fenêtres.
BLOQUÉ : 38 n°1 (geste MA, M5 au 40). Gel 39 attend les quarts 1, 2, 3A, 3B, le rejeu KS-05, M5 B et C (au plus tard 11:20Z).
BESOINS M3/M5 : listes de modèles par fenêtre (règle 10:36Z) ; M5 B : corriger les 7 rouges neufs du quart 4.
DÉCISIONS M4 : P18 (M3.plan-b) : le fichier NEUF verlauf/ablehnungProtokoll.js est créé par plan-b (nouveau fichier, aucun autre écrivain) ; sa ligne de règle dans src/lib passe par a2-droits (DROITS-LIB). P34 push-dispatch = L6 = RAPPELS (déjà tranché). D5 432940/432950 = A.mig (ordre 40 final).
À RÉPARTIR AUX FENÊTRES M4 :
- a2-droits → recevoir de M3.plan-b la ligne src/lib de P18 → PROCHAINE ÉTAPE : la poser après le gel 39.
- RAPPELS → P34 push-dispatch reste chez toi (L6) → PROCHAINE ÉTAPE : après le gel 39.
- DATENCENTER, VERLAUF, PERF, DIAG → finir leurs quarts → PROCHAINE ÉTAPE : rendre nombres et rouges à CTRL avant 11:20Z.
