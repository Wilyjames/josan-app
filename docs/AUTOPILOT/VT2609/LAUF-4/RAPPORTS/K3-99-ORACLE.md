# Les 99 non tranchées, passées au jalon quotidien de l'oracle

K3, 13.10.2026. Ordre de la deuxième adjointe : la forme la plus fréquente des 99 est un état du monde que le sol n'avait pas prévu, et l'oracle des 21 jours sait ce que le monde porte à chaque jour. Données ligne par ligne dans `K3-99-ORACLE.json`, recalculables par `node src/__tests__/vt2609/welt/_99-mit-orakel.mjs <classement.json> <sortie.json>`.

## La seule règle que l'oracle peut prouver

Si le compteur que la porte touche est à **zéro** le jour où le geste est joué, l'objet que le geste veut reprendre, corriger ou retirer **ne peut pas exister**, et la ligne rejoint la famille « le refus juge l'entrée ». C'est tranché, pas deviné. Si le compteur n'est pas à zéro, l'oracle sait qu'il y a des objets mais pas **lequel** est dans **quel** état : la ligne reste non tranchée, avec sa raison.

La table qui rattache chaque porte à son compteur est écrite en tête du script, parce que c'est un jugement et qu'un jugement se lit. Une porte sans compteur ne se tranche pas, et elle le dit.

## Le résultat : 4 tranchées, et la vraie valeur est ailleurs

**4 lignes sur 99** sont tranchées par l'oracle, et toutes de la même façon : deux `kraftstoffRepository.lohnabzugVorschlagen` au 28.11 alors que l'oracle dit zéro retenue ce jour là, un `checkinKorrigieren` au 29.11 et un `abzugStornieren` au 30.11 alors que l'oracle dit zéro avance demandée ces jours là. La première avance n'arrive qu'au 09.12 et la première retenue au 29.11 : les gestes reprennent un objet qui n'existe pas encore.

Quatre sur quatre vingt dix neuf est maigre, et le dire est plus utile que de gonfler le chiffre. **Ce que ces 99 m'ont appris vaut mieux qu'un rangement : elles disent quel instrument les trancherait, et pour la plupart ce n'est pas le mien.**

| Instrument qui trancherait | Lignes | Pourquoi pas l'oracle |
|---|---|---|
| Le jalon quotidien (le mien) | **4** | tranchées |
| La matrice des droits et l'**acteur** du geste | **60** | le fait qui tranche est QUI joue le geste, et il est dans le Drehbuch, pas dans le monde |
| L'**ordre de la chaîne** | **16** | l'objet est l'artefact d'un geste antérieur de la même chaîne, qu'aucun compteur du monde ne suit |
| À nommer à la main | **19** | dont 13 où la porte plante au lieu de refuser |

## Les 60 lignes de droits ne sont pas, et ne seront jamais, de l'oracle

Leur attendu dit « Keine Berechtigung: Rolle „Einsatzleitung“ darf… », « Nur die Administration darf… ». Le fait qui tranche une telle ligne est l'**acteur** sous lequel le geste est joué, comparé à la matrice des droits de l'app. Cet acteur est écrit dans le Drehbuch, pas dans le monde, et un oracle du monde n'a aucun moyen de le connaître. Ce n'est pas une limite de mon instrument, c'est le mauvais instrument : ces 60 se tranchent en confrontant le `akteur` du geste à `lib/roles.js`, et cela demande une passe de droits, pas une passe de monde.

## Les 16 lignes de chaîne demandent un ordre, pas une mesure

Leur attendu suppose un objet qu'un geste **antérieur de la même chaîne** devait créer : une marque de lecture à reprendre, une position dans la corbeille à restaurer, un pas de chaîne à rejouer. Aucun des dix-neuf compteurs du monde ne les suit, et c'est juste : ce ne sont pas des faits du monde, ce sont des artefacts de la chaîne. Elles se tranchent en jouant la chaîne dans son ordre, ce qui est le travail du lot qui tient le jour.

## Les 13 plantages sont une trouvaille, pas un reste

Treize des 19 « à nommer à la main » ont pour `obtenu` une erreur JavaScript et non un refus : « Cannot destructure property 'monat' of 'undefined' », « (paare || []).filter is not a function ». La porte a été appelée sans son argument, ou avec une forme qu'elle n'attend pas. Elles corrigent mon propre titre sur les 407, et la correction est inscrite dans `K3-404-REFUS.md` : pour ces lignes, **aucune garde n'a parlé**, donc je ne peux pas affirmer qu'une garde est présente. La cause est un appel mal monté et non une garde manquante, mais la nuance compte, et je préfère la dire que la laisser passer pour une preuve.

## Fait le 13.10 au soir : la Freigabe est entrée au jalon, et les tranchées passent de 4 à 12

Sur l'accord de la coordination, et avec sa condition, qui était la bonne : **tous les lecteurs du « dix-neuf compteurs » reprises dans le même geste**. Les compteurs passent de dix-neuf à **vingt-trois** : l'état de la Freigabe, libérée et reprise, et les dossiers de clarification, en tout et ouverts.

**Les huit lignes de paie sont tranchées, mais pas dans la famille que j'avais prévue, et la nuance est tout l'intérêt de la mesure.** L'oracle dit que ces quatre compteurs valent zéro **tous les jours de la fenêtre** : le calendrier ne libère aucune paie et n'ouvre aucun dossier de clarification. Un geste qui attend « Der Lohn ist bereits freigegeben » ne demande donc pas un objet absent, il demande un état que **seul un geste antérieur de sa propre chaîne** peut créer. Les huit vont à **l'ordre de la chaîne**, pas à l'entrée. Les ranger avec les 238 aurait envoyé les lots chercher un champ manquant là où il manque un geste.

**Nouveau compte : 12 tranchées, 87 ouvertes** — 55 par la matrice des droits, 15 par l'ordre de la chaîne, 17 à nommer à la main.

**Et un lecteur du nombre que je n'avais pas listé, trouvé par ma propre garde.** J'avais compté cinq lecteurs ; il y en avait six. Mon assertion « chaque compteur bouge au moins une fois dans la fenêtre » est tombée rouge dès l'ajout, parce que les quatre compteurs neufs ne bougent jamais. Elle nomme maintenant ces quatre et exige que les dix-neuf autres bougent. C'est exactement le scénario que la coordination redoutait, un correctif juste qui casse par un lecteur oublié, et il a été attrapé par le banc avant d'être poussé.

## Ce que mon oracle pourrait porter de plus, et ce que cela trancherait

L'exemple que la coordination citait, « Der Lohn ist bereits freigegeben » attendu contre « Lohn-Freigabe wartet auf Klärung: K-2026-11-001 » obtenu, est exactement une ligne que mon oracle **devrait** savoir trancher et ne sait pas : le jalon quotidien porte les montants de la paie, pas l'état de sa **Freigabe** ni ses dossiers de clarification. Ajouter ces deux états aux compteurs du jalon trancherait les cinq lignes de `lohnRepository` et les trois de `lohnKlaerungRepository`, soit huit. C'est dans mon lot, c'est de l'argent, et cela se dérive. Je ne l'ai pas fait dans ce rendu pour ne pas changer la forme des dix-neuf compteurs au milieu d'une instruction ; c'est ma proposition suivante, et elle attend un mot.

## La décision paie du 13.10, appliquée, et l'arithmétique corrigée

La coordination tranche que **le monde ne change pas** : la Freigabe au 06.01 sur un monde jetable est un dessein du sol, parce que libérer la paie en pleine fenêtre verrouillerait des mois et changerait les écritures de tout le test, et parce que changer le monde invaliderait tout ce qui a été mesuré dessus. Donc une ligne qui attend un état que le monde ne fournira **jamais** n'attend pas un ordre : elle attend le mauvais résultat. Les huit lignes de paie passent de « l'ordre de la chaîne » à **« attendu à corriger vers l'état réel du monde »**, et le refus ou l'absence est le bon résultat. L'exception reste au lot : s'il montre, règle métier citée, que l'entreprise réelle libérerait la paie dans la fenêtre, le Drehbuch gagne le geste créateur à son jour naturel.

**Et l'arithmétique annoncée est à corriger, vérifié dans mes données.** On m'annonçait un passage de 12 à 20 tranchées, les huit lignes de paie étant supposées parmi les 15 « ordre de la chaîne » encore ouvertes. **Elles n'y sont pas** : elles étaient déjà dans mes 12 tranchées depuis l'entrée de la Freigabe au jalon. Les comptes ne bougent donc pas, **12 tranchées et 87 ouvertes**, et les 15 ouvertes d'ordre de chaîne ne contiennent aucune ligne de paie : ce sont des marques de lecture, des restaurations de corbeille, des pas de chaîne, des coûts de véhicule.

Ce qui change est le **routage**, et c'est ce qui importe : les huit ne vont pas à K4 avec les questions d'ordre des gardes, elles vont aux lots pour une correction d'attendu. Les faire entrer dans la file d'ordre aurait occupé le seul décideur d'ordre sur huit lignes déjà tranchées.

## 59 attendus portent un trou de patron, et 43 demandent DEUX correctifs

Trouvé en vérifiant la décision paie. Cinquante-neuf attendus des 407 portent un **trou de patron non interpolé** : `{monat}` 27 fois, `{was}` 23, `{m}` 21, `{Rolle}` 4, et `{status}`, `{wort}`, `{lohnMonat}`, `{nurLesen}`, `{false}`, `{k}`. Ils ont été écrits en recopiant le **patron** du message de l'app au lieu de son texte rendu, donc **ils ne peuvent jamais correspondre, quoi que fasse la garde**. C'est un défaut d'attendu certain, mécaniquement détectable, et le drapeau est maintenant posé sur chaque ligne du classement (`trouDePatron`).

**La nuance qui compte : 43 de ces 59 sont dans la famille « le refus juge l'entrée ».** Ces quarante-trois demandent donc **deux** correctifs, le montage du geste et l'interpolation de l'attendu. Qui n'en fait qu'un verra la ligne rester rouge et croira son correctif faux. Les seize autres se répartissent en 11 non tranchées, 4 « autre garde » et 1 « mot ». Cinquante-sept des 59 sont `#kontrolle`.

## La clé de propriétaire, confirmée par un quatrième chemin

Mon classement compte, par le suffixe après le `#` : `kontrolle` 332, `deckung` 35, `v3` 22, `stoerung` 10, `woche3` 7, `regression` 1. Le total tombe juste à 407 et les six chiffres sont identiques à ceux de la coordination, établis par trois chemins indépendants. C'en est un quatrième, et la colonne est désormais dans le JSON de chaque ligne.
