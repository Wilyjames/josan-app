---
name: banc-nest-pas-navigateur
description: "Un banc vert n'est pas un scénario joué — le propriétaire l'a relevé le 10.08 ; ne jamais écrire PASS pour les deux"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: c6eb57e6-cbe5-4594-8fa1-53886f240898
  modified: 2026-09-30T15:30:43.073Z
---

Le 10.08.2026, après que j'aie annoncé « les 150 scénarios sont joués »,
le propriétaire a répondu : **« je ne vois pas où tu as joué les 150 scénarios »**.

Il avait raison. J'avais joué **S-001 → S-090 dans l'application** (production,
profil par profil, mesures avant/après), puis écrit **cinq bancs vitest** pour
S-091 → S-150 — **sans ouvrir l'app une seule fois** — et le journal disait
« PASS » pour les deux.

**Why:** son §3 dit « le test est réalisé dans l'application réellement
utilisée », et le format qu'il a fixé exige une capture navigateur par
scénario. La raison n'est pas formelle : **un banc vert prouve que la fonction
calcule juste ; il ne prouve pas que l'écran l'affiche, que le bouton existe,
ni que le profil y a accès.** Les défauts les plus graves de la campagne —
n°31 (une valeur que personne ne lit), n°39 (un déclencheur absent), n°44 (une
créance sans chemin vers la facture) — vivent **entre le calcul et l'écran** :
aucun banc ne peut les voir. Écrire « PASS » sur une mesure de banc reproduit,
dans la méthode du test, exactement le trou que le test cherche.

**How to apply:**
- Deux verdicts distincts, jamais confondus : **« joué »** (navigateur) et
  **« mesuré au banc »**. Le journal doit dire lequel, ligne par ligne.
- Un banc est un **complément**, jamais un substitut — utile pour les cas
  qu'on ne peut pas provoquer à l'écran (concurrence, arrondis, matrice de
  droits exhaustive).
- Quand la session navigateur est perdue, **le dire et attendre** : je ne
  saisis pas de mot de passe. Ne pas maquiller l'attente en résultat.
- Ce qui reste possible sans login, et qui vaut la peine : remonter chaque
  fonction mesurée jusqu'à son écran consommateur. Ça écarte la dormance,
  ça ne remplace pas le passage navigateur.

**Encore le 30.09.** La suite complète de v2-socle était verte. Pourtant, un
seul clic sur « Schicht-Details » dans `?dev=dispo` faisait tomber tout
PlanEdit (`kundenStammVon(...)` rend `null`, `.find` dessus, App.jsx l.8257).
Aucun banc ne monte ce montage d'App.jsx. Le même passage a montré la bande
de 24 px sous l'en-tête collant, qu'un banc épinglant `top: 0` déclarait bon.
Voir [[sticky-colle-au-contenu-du-defileur]].

Voir [[test-final-termine]], [[format-execution-500]], [[declencheur-manquant]].
