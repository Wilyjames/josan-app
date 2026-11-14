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

## 10:57Z — ORGANISATION PARALLÈLE (ordre du propriétaire)
Lire travail/M4/plan/ORGANISATION-PARALLELE.md. Départ MAINTENANT sur e0744362ca ; « pas de code avant le gel » levé.
À RÉPARTIR AUX FENÊTRES M4 (CTRL) :
- Les 11 fenêtres à couloir → branches en escalier m4/t40-<couloir>-1114 → t41 → t42, RENDU par item ; lignes des fichiers à jeton déposées dans travail/M4/lignes/T4x/<item>.txt (fini la file des jetons) → PROCHAINE ÉTAPE : démarrer l'item 40 tout de suite.
- A.mig → préparer l'ordre SQL 40 + 41 + 42 ensemble ; dry-run cumulé 39 → 40 → 41 → 42 ; + cron horaire app_state_datei_waisen_berechnen (40) ; + manifeste m02 (6 écarts) → PROCHAINE ÉTAPE : ORDRE-SQL-40-41-42.md.
- nav37 → captures en continu sur les candidats, dès qu'un item à écran est fusionné.
- ASM-40 / ASM-41-42 (nouvelles) → accusé, puis fusion au fil de l'eau. Les RENDUS des fenêtres vont à elles par CTRL.
- Fenêtres de bancs (quarts 1, 2, 3A, 3B) → finir les quarts du gel 39 d'abord, puis leurs items.

## 10:58Z
DÉCISIONS M4 : P59 → ma:offline_verfall (AUS), sauf si G5 (SOCLE, offline:ausstand_verfall) a le même comportement dans le même fichier src/lib/storage.js → alors une seule clé et un seul écrivain (SOCLE). P18 → plan-b porte ses 11 lignes de src/lib (befehle.js, bugs947/umbenennen.js, sitzung-tot.js), relecture tierce par a2-droits.
À RÉPARTIR AUX FENÊTRES M4 (CTRL) :
- CTRL lui-même → vérifier P59 contre G5 (storage.js : même comportement ?) et que personne d'autre n'écrit les 3 fichiers de P18 aux trains 40–42 ; verdict dans ton rapport de 11:06Z.
- SOCLE → dire s'il écrit src/lib/storage.js et ce que fait exactement G5 → PROCHAINE ÉTAPE : réponse à CTRL à la passe.
- a2-droits → relecture tierce de P18 (src/lib) à la fusion → PROCHAINE ÉTAPE : quand ASM-40 fusionne m3/t40-p18-1114.
