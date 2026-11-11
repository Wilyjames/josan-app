# DELTA 32c — prod 145305cc56 (train 32b EN PROD @59df7dbdb8 + 32c migration 423230)

Fait par M2.chef-preuves, 11.11, fini 19:43Z. Depuis ce9a01c266 : 506 commits, 581 fichiers.

## Méthode
- 331 bancs uniques (toutes les fautes du compte qui ont un banc localisé : PROUVÉES, pas dans ce train, ouvertes, rouvertes), joués sur un worktree détaché @145305cc56. Les bancs absents de l'arbre ont été copiés depuis la branche de la fenêtre (m2/vNN-1111) ou du parcours (a/parcours-NNN-1111), avec leurs fichiers d'aide.
- 2 voies, BANK_TMP/TMPDIR court et neuf par banc, TZ=Europe/Berlin. Puis les 16 bancs navigateur rouges ont été rejoués un par un : tous restent rouges (ce ne sont pas des pannes de parallélisme).
- Un banc rouge à plusieurs fautes est lu test par test pour les PROUVÉES (046-5 = ③, P075-5 = (d)).
- 38 fautes ont un correctif devenu ancêtre au 32b. Leur liste est dans le scratchpad (new32b.tsv). 12 n'ont pas de banc localisé chez le chef ; elles restent aux fenêtres ouv.

## Résultat : 331 bancs → 244 verts, 87 rouges (1 ne charge pas : parcours-098/lohnabrechnungen-gruppe-name, module src/modules/lohn/lohnabrechnungen.js absent au 32b)

### Non-régression des PROUVÉES
164 vertes. 3 bancs rouges, aucune régression :
- P073-F4 : rouge sur l'ancien banc .rouge (contrat « grisé »). Le banc au contrat décidé (M2 18:28Z, bouton absent) est sur m1/zero-p073-f4-1111 @90a23f7eef, vert 2/2 ; il n'est pas encore en prod.
- 046-5 : son test ③ est VERT. Rouges : ① ② (autres fautes, déjà rouges à la preuve).
- P075-5 : sa clause (d) est VERTE. Rouges : (a)(b)(c) (autres fautes).

### Nouvelles PROUVÉES (bancs verts sur la prod)
- Depuis « pas dans ce train » (58) : 046-1 (046), 046-7 (046), 054-1 (054), 054-2 (054), 056-2 (056), F2 (033), F2 (055), F5 (021), F5 (050), F6 (050), P006-F1, P007-1, P007-2, P007-4, P007-5, P010-1, P015-F1, P016-F1, P016-F3, P017-1, P017-2, P017-3, P017-4, P019-F7, P020-F2, P020-F5, P027-1, P027-4, P027-7, P030-4, P030-5, P032-6, P042-1, P044-2, P053-5, P061-2, P067-4, P069-11, P070-03, P070-11, P072-2, P075-1, P076-F2, P079-01, P081-2, P083-F5, P084-05, P085-5, P087-F2, P087-F3, P087-F5, P091-2, P097-3, P098-4, P098-7, P098-8, P100-03, P100-05.
- Depuis « ouvertes » (16) : 026-3 (026), 052-2 (052), 052-3 (052), 058-1 (058), 068-F5 (068), F1 (051), F1 (055), F2 (051), F3 (033), F3 (051), F4 (051), F6 (033), P032-2, P048-2, P053-4, P072-3.
- P097-3 : PROUVÉE à la main (fiche 097 l.13, sens « échéance en jours » ; banc de prod rev-lib-1111/glocke-gruppe-titel 5/5 fige « heute / morgen fällig / fällig in 2 Tagen » ; banc du parcours 4/5, seul rouge = ordre des mots à 2 jours).

### PRÊTE-AUS (règle M2 19:17Z : correctif en prod derrière un interrupteur AUS = ouverte)
P082-1, P085-3, P080-1, P090-01, P087-F1 (pas dans ce train → ouvertes) ; P082-3, P085-2 (déjà ouvertes). Bancs joués : P080-1, P082-1, P082-3, P085-2, P087-F1 rouges, comme attendu.

### Restent rouges (pas dans ce train ou ouvertes, banc rouge sur la prod)
046-2 (046), 046-3 (046), 056-1 (056), 058-2 (058), 086-1 (086), F1 (047), F1 (050), F2 (021), F2 (031), F2 (047), F2 (050), F3 (055), F6 (055), F8 (050), P006-F2, P006-F3, P006-F4, P006-F5, P006-F6, P008-1, P008-2, P009-01, P009-02, P009-03, P009-04, P009-05, P010-2, P010-3, P011-1, P016-F5, P019-F1, P019-F1b, P028-1, P028-2, P029-3, P030-3, P057-1, P057-4, P064-01, P064-02, P064-03, P064-07, P067-1, P067-5, P070-10, P073-F5, P076-F1, P077-1, P078-F1, P078-F5, P081-1, P082-2, P083-F1, P083-F2, P085-1, P085-4, P091-5, P094-03, P094-04, P094-05, P095-F1, P095-F3, P097-1, P097-2, P097-5, P098-3, P098-5, P099-07, P100-01.

## Compte (par delta depuis 217/2/193/17/108/16)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions |
|---|---|---|---|---|---|
| 291 (+74) | 2 (P100-10, part chunkFehler P100-06) | 130 (−58 −5) | 17 | 97 (−16 +5) | 16 |
