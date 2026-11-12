# Le journal du Verlauf, ce qu'il écrit, et les deux décisions qui reviennent à le propriétaire

Écrit le 08.10.2026, lauf 3, clause 480. Mesures en lecture seule sur les deux mondes, par l'API Supabase (`pg_stat_user_tables`, `pg_database_size`, `length(value::text)`, et le contenu des entrées par `jsonb_array_elements`). Aucune écriture, aucune suppression, aucune purge.

le propriétaire, 08.10 : « je ne veux plus que tu surcharges l'app de nouvelles données, Supabase me dit que l'app running out du disque, donc soit on erase complètement le staging pour resemer à zéro, soit tu fais le concept en utilisant tous les semis qui sont déjà là et tu ne resèmes que les updates ».

## 1. Ce que l'alerte de Supabase ne pouvait pas vouloir dire

Les deux bases réunies pèsent moins de 130 Mo. Effacer le staging entier rapporterait 85 Mo et ne changerait rien à ce qui déclenche l'alerte. La cause n'est pas le volume stocké, c'est le volume écrit.

| Mesure, le 08.10 | Production | Staging |
|---|---|---|
| Base entière | 40 Mo | 85 Mo |
| Table `app_state` | 6,3 Mo | 34 Mo |
| `state:eventlog_archiv`, texte | 1 494 867 o | 3 543 896 o |
| `state:eventlog_archiv`, entrées | 4 139 | 7 266 |
| `state:eventlog`, texte et entrées | 190 701 o, 500 | 252 427 o, 500 |
| `app_state`, mises à jour de lignes cumulées | 5 486 | 4 952 |

## 2. Le mécanisme, et pourquoi il s'emballait tout seul

`app_state` est une table clef valeur. Écrire une clef, c'est réécrire sa valeur entière ; il n'existe pas d'ajout partiel. Le journal se tenait dans deux clefs seulement, et la fenêtre vive est bornée à 500 entrées.

Or les deux fenêtres vives sont mesurées à 500 pile, c'est à dire saturées. Le débordement se recalcule à chaque écriture : la liste passe à 501, la fenêtre en garde 500, il reste toujours une entrée à archiver. Donc, depuis que la fenêtre est pleine, et elle l'est sur les deux mondes, chaque acte de l'application relisait et réécrivait l'archive entière pour y ajouter une seule ligne.

Le coût d'un acte en production, avant le correctif : 1 494 867 octets pour l'archive, plus 190 701 octets pour la fenêtre vive, soit 1,68 Mo. Pour une entrée de journal qui pèse 361 octets.

Le pire n'est pas le chiffre, c'est sa pente. Ce coût est proportionnel à l'histoire déjà accumulée, donc il grandit sans plafond. Les 4 139 entrées de la production ont toutes été écrites entre le 02.10 et le 08.10, soit 591 par jour en moyenne (2 576 le 05.10 à lui seul). À ce rythme :

| Volume écrit par jour, production | Avant le correctif | Après le correctif |
|---|---|---|
| Aujourd'hui, 4 139 entrées en archive | environ 996 Mo | environ 176 Mo |
| Dans un an, environ 215 000 entrées | environ 46 Go | environ 176 Mo |

Le banc `src/lib/__tests__/clause-480-schreiblast.test.js` mesure cela sur cent actes, et il le mesure deux fois. Le chiffre d'avant n'est pas repris de ce document : les mêmes cent actes sont joués à travers l'ancien `lib/verlauf.js`, copié mot pour mot depuis le commit `10f39ff0421c325e5c25192fb83cbe59466d425d` et gelé dans `src/lib/__tests__/vorbilder/verlauf-vor-480.js`. Le compteur d'octets est posé là où tout passe, sur la valeur déjà sérialisée que la base recevrait. Semence identique de part et d'autre, soit l'état réel de la production : fenêtre vive à 500, archive à 4 139 entrées.

| Cent actes, octets réellement écrits | Avant | Après |
|---|---|---|
| Total | 186 172 995 | 21 004 995 |
| Dont l'archive seule | 167 199 665 | 2 026 665 |
| Écritures sur `state:eventlog_archiv` | 100 | 0 |

Soit 8,9 fois moins au total, et 82 fois moins sur l'archive elle même.

La colonne de droite du tableau précédent ne bouge pas, et c'est tout l'objet du correctif. Le reste des 176 Mo n'est plus l'archive : ce sont les 500 entrées de la fenêtre vive, réécrites à chaque acte parce que tous les écrans la lisent d'un bloc. Ce territoire là n'est pas touché par ce correctif, et il est nommé au point 6.

## 3. Ce qui a été corrigé, et ce qui ne change pas pour vous

L'archive ne vit plus dans une seule valeur. Elle s'écrit par tranches d'un jour, une clef par journée, dont le nom se déduit de la date de l'entrée elle même. Une entrée qui déborde fait écrire la journée dont elle date, et rien d'autre.

1. Rien n'est supprimé, et rien ne sera supprimé. L'archive garde tout, exactement comme avant.
2. Aucune donnée n'est migrée au déploiement. L'ancienne clef conserve ses 4 139 entrées en production et ses 7 266 au staging, elle continue d'être lue, et elle ne sera simplement plus jamais réécrite.
3. L'écran du Verlauf, la marque de rectification, le dossier d'expérience et la Dokumentation reçoivent exactement ce qu'ils recevaient : la liste complète, le plus récent d'abord.
4. La sauvegarde emporte les nouvelles clefs, la restauration les remet, et la sortie d'usine les vide comme elle vidait l'ancienne. Une sauvegarde qui ne pourrait pas les lire toutes est refusée plutôt que rendue incomplète.

## 4. La première décision qui vous revient : le seuil d'alerte

Le seuil de 4 000 entrées est la décision que vous avez prise le 02.09 : un seuil d'alerte, et non une guillotine. Au delà, l'archive continue de tout garder et le journal s'écrit à lui même une ligne pour le dire.

Le fait du jour, et il corrige l'estimation de l'audit de la coordination : le seuil n'est pas imminent, il est franchi. La production porte 4 139 entrées au 08.10, contre 4 000 au seuil. Le franchissement a eu lieu entre le 07.10 et le 08.10.

Ce que le correctif change à ce seuil : il lui retire son urgence technique. Jusqu'ici, une archive qui grossissait coûtait de plus en plus cher à chaque acte, et le seuil était donc, sans le dire, un avertissement sur le débit d'écriture. Désormais le débit ne dépend plus de la taille de l'archive. Une archive de quarante mille entrées ne coûtera pas plus à écrire qu'une de quatre mille.

Il reste donc à trancher ce que le seuil doit signifier maintenant. Trois voies, et ma recommandation.

1. Le laisser à 4 000. L'alerte est déjà franchie et se réécrira à chaque remise à zéro de l'archive, sans plus rien mesurer d'utile.
2. Le relever à un chiffre qui redevienne rare, par exemple 100 000 entrées, soit environ six mois au rythme actuel.
3. Le changer de nature et le dire en entrées par jour, par exemple une alerte au delà de 2 000 entrées dans une journée, ce qui aurait signalé le 05.10 et ses 2 576 entrées.

Ma recommandation est la troisième, et le motif est que le seuil retrouve ainsi ce qu'il cherchait vraiment à dire. Un total qui grandit est normal pour un journal qui garde tout ; une journée anormalement bavarde, elle, est un fait qui mérite un regard, et c'est exactement ce qui s'est passé le 05.10. Je ne l'ai pas mise en oeuvre : le seuil est votre décision du 02.09, et je ne la renverse pas seul.

## 5. La seconde décision qui vous revient : la conservation

Je n'ai supprimé aucune entrée, je n'en propose aucune suppression, et la forme livrée n'en permet pas davantage qu'avant. La question de la durée de conservation du journal reste entière, et elle n'est pas technique.

Ce qui est de mon ressort est fait : garder tout ne coûte désormais plus rien en débit d'écriture, et environ 213 Ko par jour en stockage, soit de l'ordre de 6,4 Mo par an en production. Dix ans de journal tiennent dans 64 Mo. Il n'y a donc, du point de vue de la machine, aucune raison d'effacer quoi que ce soit.

Ce qui vous revient, et ce que je ne décide pas : combien de temps le journal doit être conservé au regard de vos obligations, et qui a le droit de l'effacer. Le geste d'effacement existe déjà dans l'app, il est réservé à un administrateur, il exige un motif, il fait une sauvegarde d'abord et il laisse sa propre trace. Il n'a pas changé. Si une durée de conservation doit être écrite, elle doit l'être avec votre conseil, et pas par moi.

## 6. Ce qui reste, et que je n'ai pas fait

1. La fenêtre vive de 500 entrées est maintenant la part principale de ce qui s'écrit, soit 113 des 176 Mo par jour. La réduire veut dire changer ce que tous les écrans du Verlauf lisent, ce qui sort du cadre de ce lauf et demande une décision de dessin.
2. `state:notifv2` pèse 761 Ko au staging et 78 Ko en production. Je ne l'ai pas touché : les notifications sont auditées par ailleurs sous la clause 477, et deux fenêtres qui corrigent la même clef se marchent dessus.
3. `state:baustelle_delete_audit` pèse 608 Ko au staging. Il n'est pas réécrit à chaque geste, seulement lors d'une suppression en cascade, donc il ne pèse pas sur le débit et sort du cadre de cette mission.
4. Le texte exact de l'alerte de Supabase, et le projet qu'elle nomme, restent à lire chez vous. Tout ce qui précède est déduit de la mesure, pas de l'alerte.
