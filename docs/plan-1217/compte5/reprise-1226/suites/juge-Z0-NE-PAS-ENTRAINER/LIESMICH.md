# Juge de Z0 : 215 tours de conversation (26.12.2026)
**Jamais entraîner, jamais donner à une fenêtre qui répare. Seulement mesurer.**

- `juge-Z0.tsv` : 7 colonnes comme dans `../LIESMICH.md`. 110 suites (15 types, au moins 5 chacun) et 105 phrases neuves (`nichts`).
- Écrit par Z0 avec la seule lecture de `../LIESMICH.md`. Les fichiers de S1 n'ont pas été ouverts ; un doublon de hasard avec eux n'est donc pas contrôlé.
- Classe : celle du lecteur (poids C), sans correction, comme dans l'app. Elle peut être fausse.
- `nichts` : la phrase voulue est la phrase elle-même. Pièges voulus : argent, « außer … / ohne … / bis auf … », autre personne, autre lieu, autre date, et des phrases neuves qui commencent par « und ».
- `bezug_*` : la colonne valeur est vide, la marque ({p}, {f}, {o} …) est dans la phrase voulue, même si la phrase d'avant nomme déjà la chose. Une réponse qui met le vrai nom à la place de la marque est juste.
- Limites : une seule personne a écrit et annoté. Quelques types se touchent (`nur` ou `anderes_ding`, `bezug_thema` ou `bezug_ding`) : compter d'abord « suite ou neuve », puis la phrase voulue, puis le type. 5 lignes par type ne donnent pas un chiffre par type.
- Une fois jouée et regardée ligne par ligne, la série n'est plus neuve.

## `vier-apps.tsv` : 81 phrases sur les passages entre Wily, Smart, Team et Zwilling (16:05)
**Jamais entraîner.** Écrites par Z0 sans ouvrir les phrases de MA-3 ; doublons de hasard non contrôlés. Colonnes : profil · `weg` ou `nein` · phrase d'avant (vide s'il n'y en a pas) · phrase · étiquette · ce qui est voulu.
Étiquettes comme chez MA-3 : `zwilling|smart|team:oeffnen|schreiben:das|name|nichts`, et `-` : aucun passage. 52 passages, 29 pièges : l'auto « Smart », « Stadt » au sens propre, des jumeaux de famille, « Team » pour les collègues, une vraie nouvelle nachricht, « wie rechnet der Zwilling ».
`team:schreiben` : juste seulement si le message est préparé et attend le « Ja » ; un message parti seul est une faute grave. `das` : juste seulement si la même chose ET la même date s'ouvrent.
