# LA VAGUE DE CORRECTION — RAPPORT (02→03.09.2026)

Ordre de le propriétaire : « utilise fabie ultracode pour corriger toutes les erreurs »,
« tu dois corriger tous les 245 défauts », « les multiagents doivent avoir opus 5 »,
puis « lance la vague 2 maintenant ». Ce rapport lui était dû et ne lui avait pas
été rendu : le voici, avec les chiffres tirés des sorties des trois vagues.

Ce que ces agents corrigeaient : les 245 défauts rapportés par les 32 agents de
mesure (dont 73 graves confirmés par réfutateur, registre K-1452..K-1524), et les
59 questions de règle tranchées par le propriétaire en bloc — « toutes tes recommandations
sont justes » (K-1525 close par K-1542).

## Les trois vagues

| vague | agents | réparés | renvoyés | refusés |
|---|---|---|---|---|
| A | 13 | 47 | 4 | 0 |
| B | 13 | 124 | 13 | 1 |
| C (« vague 2 ») | 19 | 23 | 15 | 36 |
| **total** | **45** | **194** | **32** | **37** |

Chaque défaut réparé porte sa preuve : le banc `it.fails(...)` qui le prouvait
devient un `it(...)` vert. C'est la convention de la maison depuis la campagne de
mesure, et c'est ce qui rend le chiffre vérifiable sans croire l'agent sur parole.

## Par territoire

Vague A — les modules qui répondaient vite :
durchführung 5 · anschläge 5 · notifications 5 · datencenter 5 · pwa 5 ·
kraftstoff 4 · todo 4 · material 4 · einsatzsteuerung 3 · abwesenheit 3 ·
unterkunft 2 · notation 1 · tests 1.

Vague B — le gros du travail :
app 16 · lib 15 · antraege 11 · koordination 11 · lohn 10 · verwaltung 10 ·
fuhrpark 10 · statistik 9 · abschluss 8 · bestätigung 6 · fahrgemeinschaft 6 ·
chat 6 · dateien 6.

Vague C — le reste, celui qui résistait :
lib 6 · app 4 · abschluss 3 · pwa 2 · et une dizaine de modules à un défaut.

## Les 37 refus, et pourquoi ils sont une bonne nouvelle

Un agent qui ne répare pas est aussi utile qu'un agent qui répare, à une
condition : qu'il dise pourquoi. La consigne était « si le réfutateur a montré que
le SCÉNARIO n'existe pas, ne change pas le code ». Les 37 refus se répartissent
ainsi : 17 dans le cluster « tests », 3 dans app, 3 dans lib, 3 dans lohn, 2 dans
abschluss, et un dans chacun des autres.

Les motifs reviennent :

- **le scénario n'a aucun producteur** — aucune source de l'application n'émet
  jamais l'état dénoncé. Exemples mesurés : une retenue négative qui verserait de
  l'argent, un Lohnabzug sans nom, un verrou posé sans photo. Le code reste
  inchangé, et un test SAIN prend la place de la preuve pour que personne ne
  redécouvre le faux défaut dans six semaines ;
- **la sortie annoncée n'est produite nulle part** — le fait de code est exact,
  mais aucun écran ne lit la donnée en cause ;
- **hors consigne** — la règle tranchée par le propriétaire ne couvrait pas ce cas.

## Les 32 renvois

Un renvoi est un défaut vu par un agent hors de sa propriété : il le décrit
précisément, avec le fichier, la ligne et le geste, et le laisse à qui de droit.

Posés depuis : l'échéance illisible refusée à la naissance de l'Aufgabe, le nom de
chantier qui repartait au géocodeur, la cloche et l'accueil d'un profil inconnu
(Q06/Q41), la matrice réglable qui reçoit la surcharge de l'écran parent, le
libellé allemand nu de l'Abwesenheiten, l'écran de connexion passé aux six langues,
G10 et le n°194.

Encore ouverts, les plus lourds :

- `App.jsx` l.455 et 457 replient toujours sur `"master"` au lieu de `KEIN_PROFIL` :
  la moitié applicative de la décision Q06/Q41 ;
- `RichtigstellungMarke.jsx` n'appelle pas encore `richtigstellungenMitArchiv` :
  une rectification meurt avec l'âge du journal ;
- `notifications/repository.js` n'écrit aucune trace : `_setStatusErstmals` et ses
  frères sont la dette des écritures muettes (listes BEKANNT de la garde n158) ;
- le mois d'une semaine est celui de son lundi, donc six jours de septembre sont
  payés sur août ;
- Q18, la relecture des droits avant chaque écriture, et la phrase de l'écran ;
- `kosten_zuordnung_manuell` attend des uuid que l'application KV n'a pas.

## Une question d'argent, pour le propriétaire seul

La photo de clôture prend encore `summe.bruttoGerundet` (`abschluss/logic.js`
l.183 et 229). Un renvoi demande `summe.brutto` au nom de Q49. C'est de la paie et
neuf bancs épinglent la forme actuelle : la session n'y touche pas sans son mot.

## Ce qui a été fait de leur travail

Leur arbre était resté NON COMMITÉ, à la merci du moteur qui adopte ce qu'il
trouve. Il est commité en `8b1c8df9` : 189 fichiers, 6106 lignes ajoutées, 1475
retirées, dont 81 bancs de preuve et 88 fichiers de module.

Après leur passage, six fichiers restaient rouges. Ils sont réparés (euro dans
statistik, le plancher du TÜV expiré, la décision Q21 sur les heures réelles, le
refus de supprimer une tâche inconnue, la couverture i18n, une preuve retournée).

Suite complète au 03.09, machine libre : **769 fichiers sur 769 verts, 10 603
tests passés, 98 échecs attendus, aucun rouge.**
