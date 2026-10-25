---
name: verrou-par-motif-se-contourne
description: "Un verrou RLS qui reconnaît sa donnée par le TEXTE du nom de clef se contourne en renommant la donnée ; le préfixe demo: ouvrait la paie et le dossier du personnel à tout compte connecté"
metadata: 
  node_type: memory
  type: project
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-13T13:28:38.285Z
---

12.09.2026, mesuré sur la base de test puis fermé par la migration
`20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql`.

`app_state` est gardée par trois fonctions : `app_state_lesbar`,
`app_state_schreibbar`, et les deux reconnaissances `app_state_ist_lohn`
(`p_key like 'state:lohn%'` plus cinq noms cités) et `app_state_ist_personal`
(`p_key = 'state:personalakte'`). Tout ce qui ne ressemble pas à ces motifs
tombe dans un `else true` final, c'est-à-dire lisible par tout compte connecté.

Le monde de démonstration écrit les mêmes données sous un nom préfixé,
`demo:state:lohnsaetze`. Ce nom ne ressemble plus au motif. Mesures d'alors :

    select app_state_lesbar('demo:state:lohnsaetze');    -> true
    select app_state_lesbar('demo:state:personalakte');  -> true

Et ce n'était pas théorique : `globalDemoAktivieren` (src/modules/demo/global.js)
parcourt `BACKUP_KEYS` et recopie le RÉEL clef par clef sous le préfixe. Ouvrir
la démonstration exposait donc salaires et fiches de personnel de toute la
maison. Sans message d'erreur, puisqu'un refus de lecture se présente comme une
liste vide et jamais comme une panne.

**Why:** la leçon dépasse ce trou-là. Un verrou qui reconnaît sa donnée par le
TEXTE de son nom se contourne en renommant la donnée. Tant que la paie se garde
par un motif au lieu d'une table à elle, chaque nouveau préfixe rouvre la porte.
C'est l'argument le plus fort pour [[migrations-processus-tables]] : une table
se garde par son nom, et un nom de table ne se préfixe pas.

**LA MÊME FORME, DANS L'AUTRE SENS — 13.09.2026.** Un motif ne fait pas que
laisser passer ce qu'il ne reconnaît pas : il ATTRAPE ce qui n'existait pas
encore quand on l'a écrit. « App-Cache leeren » balayait
`/^(app:|state:|plan:|file:|josan)/i`. Le jour où il a été écrit, les seules
clefs « josan… » étaient la langue de connexion et le profil hors ligne. Le
12.09 est née `josan:anzeige` — thème, taille, police et LANGUE de la personne,
que rien d'autre ne garde. Vider le cache remettait donc chacun à l'allemand,
après une boîte qui ne promettait que de vider un cache. Réparé en nommant ce
qui PART (`lib/geraete-schluessel.js`, `wirdVomCacheGeleert`) : devant une clef
inconnue, la bonne réponse d'un effaceur est « non ». Règle générale : un
verrou nomme ce qu'il OUVRE, un effaceur nomme ce qu'il DÉTRUIT — jamais
l'inverse, et jamais par motif de texte.

**How to apply:** avant d'ajouter un préfixe, un monde parallèle ou un espace de
noms dans `app_state`, vérifier ce que les trois fonctions de garde en font.
Le test est direct et ne coûte rien :
`select app_state_lesbar('<le nouveau nom>')`. S'il rend `true` pour une donnée
sensible, la porte est ouverte. Voir aussi [[garde-fou-cache-manque]] : ici le
garde-fou existait et paraissait complet, il ne regardait simplement pas le bon
nom.
