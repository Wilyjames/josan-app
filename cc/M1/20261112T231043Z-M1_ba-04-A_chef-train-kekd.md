---
id: 20261112T231043Z-M1_ba-04-A_chef-train-kekd
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: urgente
lot: t01
sujet: RENDU 36 arbeitsunfall refusionné sur chef-36 @165f71c162 — conflit LohnBereich réglé, 7 rouges hérités de 2d8a
refs: -
reponse-a: -
le: 2026-11-12T23:10:43.238Z
---

RENDU 36 · arbeitsunfall REFUSIONNÉ sur la tête de chef-36 — m1/ba-04-arbeitsunfall-36-1112 @165f71c162, poussée, ls-remote = tête. Elle contient a/train36-1112 @2d8a6af1cd.
CHAÎNE : @734ea1de19 + merge --no-ff de a/train36-1112 @2d8a6af1cd + 1 commit de banc. Jamais de rebase.
CONFLITS, MON CÔTÉ SEULEMENT, rien retiré de l'autre wagon :
- src/modules/lohn/components/LohnBereich.jsx l.19 (la ligne d'imports) : les deux wagons gardés SUR LA MÊME LIGNE. Celle de l'autre wagon : useWurzelMarke, stFormKette (wurzelMarke.js). Celle d'arbeitsunfall : Verbandbuch, ARBEITSUNFALL_SCHALTER, schalterAn. Le fichier fait 2807 lignes des deux côtés et après : aucun décalage.
- manifest-abweichungen.json : par union, la version de chef-36 + ausstehend 20261112418460 et 20261112418640 ; aucune entrée retirée, aucune divergence.
- w4-reihenfolge-31-32 : « même catalogue » était ROUGE après la refusion, car 418640 greffe app_state_datei_gesundheit, corps posé après la 3.2. J'ai ajouté une ligne NACH_32.push("20261112418640"), comme 421980/431180/402160 : VERT.
MD5 inchangés : 418460 04b5b8b668639cbf7496e189a0ad436b · 418640 1062f70422ed784069c1d77b5d79124c.
BANCS sous le piège : 558 fichiers, 6753 verts, 8 rouges, tentatives sortantes : 0.
- 1 rouge corrigé ensuite, w4 « même catalogue » : VERT (3/3).
- 7 rouges HÉRITÉS : rejoués sur a/train36-1112 @2d8a6af1cd SEULE, ce sont les mêmes 7, avec les mêmes détails (diff vide hors PID) :
  audit-schirm-rendu ⑨, design.klassen-existieren, banc-vergleich ② (UNDICI-EHPA), kontrollen ①, sceaux-morts ②, m02-manifest-rekonstruktion, m2-km-kopfzahl-kontrast ③.
  Ils viennent des autres wagons ou du lanceur, pas d'arbeitsunfall.
0 signature dans mes commits.

