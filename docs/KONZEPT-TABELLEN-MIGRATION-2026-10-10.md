# Concept 532 : les gros objets passent aux tables métier, domaine par domaine

Reçu le 10.10.2026. Constat d'audit collé par le propriétaire, puis quatre décisions prises par lui le même matin, chacune sur la recommandation.

## 1. Le constat

Beaucoup de gestes lisent un objet entier dans `app_state` (une semaine `plan:week:<tag>`, `app:stammdaten`, `state:notifv2`), le modifient et le réécrivent. Le compare-and-swap empêche l'écrasement silencieux, mais deux personnes qui touchent deux choses différentes du même objet se disputent quand même la même ligne : la seconde est refusée et rejoue.

Le miroir du planning (`writeWeekTables`, `src/data/repositories/planung.js` l. 393) écrit en une dizaine de requêtes séparées : upsert des Baustellen, upsert des Schichten, purge des Schichten disparues, recherche et création de fiches, purge puis réinsertion des Zuweisungen, purge puis réinsertion du matériel. Une coupure au milieu laisse les tables à moitié copiées. Par défaut la production lit et écrit le KV (`planungBackend()` rend « kv » sans drapeau) : ce miroir est donc un risque dormant plus qu'un défaut actif, et l'état réel de la production n'est pas lisible par les agents.

Ce qui existe déjà, et sur quoi on bâtit : la migration M1 (`20260912140000`) a créé `plan_wochen`, `plan_bloecke`, les colonnes nommées de `schichten`, `schicht_zeilen`, les tables de Bestätigung, le déversement depuis les sept clefs (`uebernahme_*`) et l'interrupteur de lecture `planung_lesequelle`. Elle ne bascule rien. Le registre la donne « staging seulement » ; LU LE 10.10.2026 (marche 1, `m1-zustand.mjs`, staging par la fenêtre, production par le propriétaire) : dans les DEUX mondes les quatre tables, les quatre colonnes et les deux fonctions de M1 sont là, et tous les interrupteurs `read_from` valent « kv ». Production : 0 semaine, 0 ligne d'Einsatz, 0 Schicht de planning dans les tables, donc le miroir non transactionnel n'y a jamais tourné. Staging : 4 semaines et 18 lignes, un vieux déversement. Le défaut actif est la concurrence sur la semaine entière du KV ; c'est lui que le domaine 1 traite, et aucune migration de schéma n'est à rejouer pour M1.

## 2. Les décisions de le propriétaire

1. Ordre : le planning, puis la cloche (`state:notifv2`), puis les Stammdaten ; le reste ensuite, un lot par domaine.
2. Vérité pendant la transition : la table fait foi (mode « zeilen »). La ligne s'écrit d'abord, dans une fonction serveur transactionnelle ; l'objet KV est réécrit ensuite pour les écrans qui le lisent encore. Un échec de ligne arrête le geste et le dit (doctrine B).
3. Bascule et retour : un interrupteur par domaine (`app_config.read_from.<domaine>`), le staging d'abord avec ses bancs et une semaine de mesure, puis la production par le propriétaire commande par commande. Le retour arrière est l'interrupteur remis à « kv », le KV restant à jour.
4. Exécution : la fenêtre « LN-Manager réception et notifications », un domaine à la fois ; la migration en production et le déploiement restent à le propriétaire.

## 3. Domaine 1, le planning

### 3.1 Ce qui manque à M1

1. Une écriture transactionnelle. Une fonction `plan_woche_schreiben(p_tag, p_woche jsonb, p_basis int)` : dans UNE transaction, elle pose la semaine, ses Kästen, ses Schichten (colonnes nommées), ses lignes d'Einsatz et son matériel, par identifiants stables (le `sid` de chaque jour, la clef de chaque ligne), et ne supprime que ce qui a disparu de la semaine envoyée. Elle refuse si la semaine a changé depuis la base lue (`p_basis`, la version), avec le motif. Elle rend la nouvelle version.
2. Une lecture depuis les tables. `rowsToWeek` relit encore le sidecar JSON `notiz` ; il faut une lecture des colonnes nommées et de `schicht_zeilen`, qui rende exactement la forme que les écrans attendent.
3. Le chemin client. En mode « zeilen », `planung.js` appelle la fonction serveur d'abord ; si elle répond, il réécrit `plan:week:<tag>` dans le KV avec la même semaine. Si elle refuse, le geste échoue avec son motif et rien n'est écrit au KV.

### 3.1 bis Trois choix d'exécution, tranchés par la fenêtre (motif écrit)

1. Le grain de la concurrence est le Kasten, pas la semaine. Une comparaison de version de la semaine entière déplacerait la collision sans la retirer : deux personnes sur deux Kästen différents se refuseraient encore. Chaque Kasten porte l'empreinte de son contenu (`inhalt_hash`) ; le client envoie, pour chaque Kasten, l'empreinte qu'il a lue ; le serveur n'écrit que les Kästen dont le contenu change et refuse seulement si l'empreinte stockée d'un Kasten changé n'est plus celle lue (« Kasten inzwischen geändert »). La structure (nombre et ordre des Kästen, ordre manuel des lignes) a son empreinte de semaine, jugée de la même façon.
2. Aucune perte à l'aller-retour. Chaque ligne garde, à côté de ses colonnes nommées, sa forme compacte d'origine (`roh`, la case de `packWeek`) ; la lecture rend exactement la forme que `unpackWeek` attend. Les champs nés depuis M1 (Zusatz, marques, Stand, sid, Nachweis, Eigentum, ligne, Spur, Soll, ordre manuel, Zweitfunktion, lettre du gabarit, Boxen, unité) passent donc sans colonne nouvelle, chacun sur SA ligne. Le matériel du Kasten reste une liste du Kasten (grain : le Kasten).
3. La copie KV est l'état du serveur. Après l'écriture, la fonction rend la semaine entière relue ; le client écrit CELLE-LÀ au KV. Si le compare-and-swap du KV refuse (un autre a écrit entre-temps), le client relit la semaine au serveur et la réécrit : elle contient les deux gestes, il n'y a rien à fusionner à la main. Droit : `plan.write`, avec motif au refus ; il dépend du crochet de jeton (rôle dans le JWT), et la semaine de mesure du staging le vérifie avant toute bascule.

### 3.2 La contrainte du temps réel

Les autres onglets et appareils sont réveillés par le canal `app_state_rt`, qui écoute le KV (signalé par la fenêtre du lot 531). Tant que des écrans lisent le KV, l'écriture KV doit suivre l'écriture des lignes dans le même geste, sinon les autres navigateurs ne voient plus rien venir. La copie KV n'est retirée qu'au dernier lecteur migré, et ce n'est pas l'objet du domaine 1.

### 3.3 Les marches

1. Lire l'état de la production (le propriétaire, en lecture) : M1 est-elle appliquée, l'interrupteur vaut-il « kv » ?
2. Migration neuve (fonction d'écriture, droits, bancs SQL) sur le staging.
3. Lecture depuis les tables et chemin « zeilen » dans `planung.js`, avec leurs bancs : aller-retour semaine → tables → semaine identique au champ près sur le monde semé (VT10F), refus de version, purge limitée à la semaine envoyée, geste qui échoue sans toucher le KV.
4. Staging en « zeilen » pendant une semaine de mesure (collisions, temps, écarts KV contre tables).
5. Production : le propriétaire applique la migration et lève l'interrupteur ; retour par `planung_lesequelle('kv')`.

### 3.4 Ce que le domaine 1 ne fait pas

Il ne retire pas le KV, ne touche pas la cloche (lot 531, puis domaine 2) ni les Stammdaten, et ne change rien à l'écran.

## 4. Domaine 2, la cloche (10.10.2026)

Ce qui est construit (migration `20261010110000_w532_glocke_tabellen.sql`, code dans `src/modules/notifications/repository.js`) :

1. Une ligne par destinataire dans `notifications`, comme avant ; trois colonnes ajoutées : `daten` (les champs propres à chaque émetteur, rendus à plat à l'écran), `abgelehnt_am` et `ablehnung_grund`.
2. `glocke_senden(liste)` : le routage `an:` vers les comptes se fait au serveur (`glocke_empfaenger`, service_role seul), dans une transaction. Une réémission identique ne change rien ; une réémission changée remet la cloche à neuf (heure, lu, accusé, refus, push). `ma:*` reste réservé à la disposition.
3. `glocke_zurueckziehen(ids)` : le retrait vaut chez tous les destinataires.
4. Le statut (lu, accusé, refusé, rappel, retours avec motif) s'écrit sur la ligne de la personne, sous la garde `notification_update_schutz`, qui laisse passer les seules fonctions internes (`josan.intern`).
5. Les cloches dérivées du Planning (`hinweis:`) ne sont pas des lignes : leur statut reste au magasin.
6. Ordre de chaque émission et de chaque retrait : la table d'abord, puis la copie `state:notifv2`. La copie reste nécessaire tant que le canal temps réel des autres navigateurs écoute le magasin ; un canal propre à la table, s'il vient, prendra son propre nom, jamais un second `app_state_rt`.
7. Interrupteur : `scripts/v10/balayage/glocke-lesequelle.mjs <monde> tables|kv`, même garde que celui du planning (rien sans `--anwenden`, la production vers la table seulement avec `--produktion-bestaetigt`, le retour « kv » jamais bloqué).

8. La reprise (migration `20261010120000_w532_glocke_uebernahme.sql`). Mesure du staging avant la bascule : 2 307 avis au magasin, 99 avec une ligne, 22 lignes ouvertes que le magasin avait retirées, aucun « lu » en table. Basculer sans reprise cachait 2 208 avis et rendait le reste non lu. `glocke_uebernehmen` recopie le magasin dans la table en une transaction : même routage, date d'origine, statut du profil (`dispo:<profil>`, `ma:<id>`) porté sur chaque compte, avis marqués « poussés » (`uebernommen`) pour qu'aucun push ancien ne parte, un « lu » de la table jamais effacé. L'interrupteur la joue lui-même vers « tables » : reprise avec retrait de ce que le magasin ne porte plus, bascule, reprise sans retrait pour ce qui est né entre les deux.
9. Le retour « kv » après une bascule perd les « lu » posés en table (le magasin ne reçoit que la copie des avis, pas le statut). C'est un retour d'urgence, pas un aller-retour de routine.

Marches : bancs (PGlite pour le serveur, `wortlaut-532-glocke-tabellen` pour l'écran), migrations au staging par le propriétaire, bascule du staging (la reprise comprise), mesure, puis production.

## 5. Domaine 3, les fiches des salariés (10.10.2026)

Décisions de le propriétaire, sur la recommandation : les fiches d'abord, les Stundenlöhne (`state:lohnsaetze`) ensuite et à part ; le Teamleiter garde le droit d'écrire une fiche que l'écran Stammdaten lui donnait déjà (le serveur ne le lui donnait pas).

Mesure du staging avant tout (lecture seule) : 120 fiches au bloc `app:stammdaten`, 89 lignes `mitarbeiter`, 104 fiches sans ligne, 15 noms différents sur les 16 qui se retrouvent ; la reprise du 29.09 n'avait tourné qu'une fois.

Ce qui est construit (migration `20261010130000_w532_stammdaten_fiche.sql`, `lib/lohnsaetze.js`, `data/repositories/stammdatenTabellen.js`) :

1. `mitarbeiter.fiche_version`, montée par déclencheur à chaque mise à jour de la ligne, quel que soit l'écrivain.
2. La règle « fiche → ligne » de la reprise du 29.09 sortie en deux aides (`sd_fiche_ablegen`, `sd_austritt_ablegen`) ; la reprise et l'écriture d'une fiche passent par elles. Une seule règle.
3. `stammdaten_fiche_schreiben(liste)` : les fiches d'un geste en une transaction, chacune sur la version lue de sa ligne ; une ligne qui a bougé refuse tout le geste. Droit `mitarbeiter.write` (Administrator, GF, Verwaltung, Teamleiter).
4. Écriture côté application, en mode `tables` : ce que le geste change par rapport à ce que la page a lu part d'abord à la fonction ; avant, chaque ligne touchée est relue, et si elle ne dit plus ce que la page avait lu, le geste est refusé comme une collision du bloc (la file relit et rejoue la mutation sur le frais). Le bloc suit ensuite, comme avant.
5. Lecture : l'écran lit le bloc. Un bloc qui diffère de ses lignes a été écrit hors de ce chemin (un outil d'import, une page d'avant la bascule, une restauration) : il gagne et retourne aux lignes (acte `stammdaten_tabellen_nachgezogen`). Même règle, sans horloge, que le planning. La surcouche du 29.09 (« la colonne fait foi ») est retirée : elle montrait une ligne en retard par-dessus un bloc à jour.
6. Interrupteur : `scripts/v10/balayage/stammdaten-lesequelle.mjs <monde> tables|kv`, même garde que les deux autres ; vers « tables », reprise, bascule, reprise. `read_from.lohn` n'est pas touché.

7. Relevé de le propriétaire juste après la bascule du staging : « mitarbeiter permission denied ». `mitarbeiter` est lisible colonne par colonne depuis le 18.07 ; la PIN, la paie et `fiche_version` n'y sont pas, et l'application ne pouvait pas relire une fiche entière. Le staging est revenu à « kv » le temps de la réparation. On n'élargit pas les droits de colonne : `stammdaten_fichen_lesen` (migration `20261010140000`) rend la fiche entière à qui peut l'écrire, et l'application la lit par elle, pour comparer avant d'écrire comme pour rattraper. Les bancs le tiennent sous un vrai Postgres (lecture directe refusée, fonction acceptée pour la Verwaltung, refusée pour l'Einsatzleiter) ; le faux serveur du banc client refuse lui aussi la lecture directe.

Ce que le domaine 3 ne fait pas : les taux restent au bloc `state:lohnsaetze` ; les clés du bloc qui ne sont pas des fiches (clients, adresses de chantier, règles, rôles) restent au bloc.

## 6. Les Stundenlöhne (10.10.2026, l'étape mise à part)

Mesure avant tout (lecture seule) : `lohn_stundensaetze` et `lohn_funktionszusaetze` vides dans les deux mondes. Staging : 18 taux (15 personnes) et 13 Funktionszusätze ; production : 31 taux (9 personnes, dont 22 suppléments individuels), aucun Funktionszusatz. La reprise du 12.09 (`on conflict do nothing`) n'insère que ce qui manque et ne pouvait pas se rejouer.

Ce qui est construit (migration `20261010150000_w532_lohnsaetze.sql`) :

1. `lohnsaetze_uebernehmen()` : le bloc fait foi ; chaque taux « depuis toujours » est posé, mis à jour ou retiré. Un taux est un NOMBRE (règle de `lohnsaetzeTeilen`) ; une chaîne reste au bloc.
2. `lohnsatz_schreiben(liste)` : les taux d'un geste en une transaction, chacun sur la valeur lue par la page ; un taux qui a bougé refuse le geste. Droit `lohn.write` et `lohnsatz.select` (Administrator, GF, Lohn), comme les politiques des tables.
3. Un déclencheur du 12.09 ne pouvait pas tourner : `trg_90_updated_at` sur `lohn_stundensaetze`, qui n'a pas de colonne `updated_at`. Toute mise à jour d'un taux aurait échoué ; il est remplacé par la date que la table porte (`geaendert_am`).
4. Application : le geste envoie d'abord les taux changés avec leur valeur lue, puis le bloc ; à la lecture le bloc fait foi et une ligne en retard est rattrapée (acte `lohn_tabellen_nachgezogen`). L'ancienne surcouche (« la ligne fait foi », garde de la table jamais remplie) est retirée.
5. Interrupteur : `scripts/v10/balayage/lohn-lesequelle.mjs`, même garde ; reprise, bascule, reprise.

Point de droit signalé à le propriétaire : l'écran « Stundenlöhne » s'ouvre aussi au profil QM ; le serveur lui donne la lecture des barèmes, pas l'écriture. En mode `tables`, une saisie de taux par le QM est refusée.

Ce que l'étape ne fait pas : les Zuschläge et la VMA restent au bloc `state:lohnsaetze` ; les lignes datées (`gueltig_ab` autre que 1970-01-01) ne sont pas touchées.
