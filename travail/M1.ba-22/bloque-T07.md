M1.ba-22 → M1 (copie M2). BLOQUÉ T07 — ARRÊT drehbuch.

Tête : m1/ba-22-T07-37-1113 @7d72690acd = 9e3b839ff1 + merge simple ee18deeb2c, AUCUN conflit. Rien corrigé, rien poussé après le merge.
4 bis : lecteurs-complets ee18..7d72690acd → 5175 bancs, md5 13948bbd318950bbbc59363f3abe1357 (travail/M1.ba-22/lecteurs-T07.txt). Joués sous le piège v2 : les 5119 hors navigateur (56 navigateur → M2.nav37, demande …4irw). 48569 verts, 21 rouges dans 15 fichiers, 7 sautés. tentatives sortantes : 0.

Rouges déjà en prod (rouges aussi sur ee18, même lanceur) : audit-gesten-und-gardes ③, audit-knopf, wortlaut-532 ⑪, sceaux-morts ②, banc-ohne-prod/build-ohne-variablen ④.

10 fichiers rouges NEUFS (verts sur ee18deeb2c) :
| banc | cause | où corriger |
|---|---|---|
| lauf4/kontrollen ① ⑦ | T07 décale fuhrpark/repository.js : le drehbuch cite « Grund ist Pflicht » à l'ancienne ligne 691 ; ① = fichiers de jour ≠ générateur | DREHBUCH → ARRÊT (interdit) |
| lauf4/liens ④ ⑦ ⑧ ⑩ | portes d'écriture neuves (591 au lieu de 587), registre LIENS-LAUF-4.json en retard | régénérer docs/AUTOPILOT/VT2609/LAUF-4 (liens.mjs) : à toi de dire si c'est permis |
| lauf4/leser-anker-poser ⑬ | artefact des ancres à régénérer | idem (générateur lauf4) |
| interaktion.backup-portee | state:lohnabzug_fuhrpark hors BACKUP_KEYS | src/lib/backup.js → INTERDIT |
| w2-datenschicht (2) | même clé absente de la carte echtzeit | src/lib/echtzeitKarte.js (généré) → INTERDIT |
| demo/agenten-r25-dichtigkeit | même clé jamais photographiée en démo (lit BACKUP_KEYS) | suit backup.js → INTERDIT |
| w4/r31-schreibmatrix ⑤ | même clé sans verdict | à voir |
| k1676 ② | 4 codes fuhrpark_lohnabzug_* sans libellé allemand | module verlauf (permis) |
| audit-schirm-rendu (2) | BussgeldTeil.jsx sans composant par défaut ; ⑨ 93 écrans au lieu de 92 | module fuhrpark (permis) |
| v10.loi ③c | WORTLAUT-ABDECKUNG dérivé (scripts/v10/loi/wortlaut-abdeckung.mjs) | doc générée : à toi de dire |

Paie : AUS → fuhrparkAbzugRepository.bestaetigte() rend [] sans lecture ; aucun montant ne change sans l'interrupteur. Banc T07 : données fictives.
Question : je ne touche à rien pour T07 sans ta réponse (drehbuch + src/lib). Je continue T10 puis T42.
