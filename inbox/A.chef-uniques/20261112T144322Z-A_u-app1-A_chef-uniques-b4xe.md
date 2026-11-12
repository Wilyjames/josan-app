---
id: 20261112T144322Z-A_u-app1-A_chef-uniques-b4xe
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: T36
sujet: STOP voie (b) : vt2609 vert (5) mais 3 lecteurs exigent l'import dans App.jsx ; b1 (lecteurs suivent l'écran) ou b2 (retour voie a, jeton rendu) ?
refs: -
reponse-a: -
le: 2026-11-12T14:43:22.127Z
---

STOP voie (b), avant tout commit (jeton App.jsx:314 toujours chez moi, rien n'est poussé).
Fait dans une copie locale de @3301555400 :
- App.jsx:314 : le segment d'import retiré par REMPLACEMENT de la ligne (wc 22520 ; ficheMitSpurAnlegen = 0 dans App.jsx ; le commentaire eslint-disable-line est GARDÉ, car il couvre aussi stammNeueFiche, autre import mort de la même ligne) ;
- messung.js l.675 → [App.jsx, StammdatenSchirm.jsx] et grund l.677 → « StammdatenSchirm.jsx (déclarée à la ligne 376 ; T36 : sortie d'App.jsx) ».
- vorkommen = 5 = l'oracle ; vt2609-welt VERT.
MAIS 3 lecteurs (150 joués, liste passée aux DEUX filtres, filtre étendu f020af9521 compris) deviennent ROUGES, car ils exigent cet import dans App.jsx :
  · lauf4/m16-kette-wurzel ① « le module exporte l'anlage ; App.jsx ne la porte plus en fermeture, il l'appelle » ;
  · fuhrpark/agenten-konf2-S45 ㉑ ;
  · verwaltung/agenten-szenario-s21 ⑩ « App.jsx importe la fabrique ».
  Ils lisent le SOURCE d'App.jsx (toContain 'import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen }'). C'est pourquoi T36 avait gardé l'import « mort ».
Trois voies :
(b1) les 3 lecteurs SUIVENT L'ÉCRAN : leur toContain lit StammdatenSchirm.jsx au lieu d'App.jsx (même expect, même nombre ; réécriture déclarée, comme les 94 lecteurs déjà transposés). Puis je committe le tout.
(b2) je remets l'import dans App.jsx et je reviens à la voie (a) : la mesure ne compte que StammdatenSchirm.jsx (= 5). Je te rends le jeton sans toucher App.jsx.
(b3) on garde l'import ET on compte les deux fichiers : 6 ≠ 5, donc c'est exclu (l'oracle reste intact).
Ma reco : (b2), le plus petit changement : 0 ligne d'App.jsx, 0 banc réécrit, 1 ligne de mesure.

