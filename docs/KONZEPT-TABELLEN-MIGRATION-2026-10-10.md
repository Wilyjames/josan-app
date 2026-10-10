# Concept 532 : les gros objets passent aux tables métier, domaine par domaine

Reçu le 10.10.2026. Constat d'audit collé par Wilfrid, puis quatre décisions prises par lui le même matin, chacune sur la recommandation.

## 1. Le constat

Beaucoup de gestes lisent un objet entier dans `app_state` (une semaine `plan:week:<tag>`, `app:stammdaten`, `state:notifv2`), le modifient et le réécrivent. Le compare-and-swap empêche l'écrasement silencieux, mais deux personnes qui touchent deux choses différentes du même objet se disputent quand même la même ligne : la seconde est refusée et rejoue.

Le miroir du planning (`writeWeekTables`, `src/data/repositories/planung.js` l. 393) écrit en une dizaine de requêtes séparées : upsert des Baustellen, upsert des Schichten, purge des Schichten disparues, recherche et création de fiches, purge puis réinsertion des Zuweisungen, purge puis réinsertion du matériel. Une coupure au milieu laisse les tables à moitié copiées. Par défaut la production lit et écrit le KV (`planungBackend()` rend « kv » sans drapeau) : ce miroir est donc un risque dormant plus qu'un défaut actif, et l'état réel de la production n'est pas lisible par les agents.

Ce qui existe déjà, et sur quoi on bâtit : la migration M1 (`20260912140000`) a créé `plan_wochen`, `plan_bloecke`, les colonnes nommées de `schichten`, `schicht_zeilen`, les tables de Bestätigung, le déversement depuis les sept clefs (`uebernahme_*`) et l'interrupteur de lecture `planung_lesequelle`. Elle ne bascule rien. Le registre la donne « staging seulement » ; LU LE 10.10.2026 (marche 1, `m1-zustand.mjs`, staging par la fenêtre, production par Wilfrid) : dans les DEUX mondes les quatre tables, les quatre colonnes et les deux fonctions de M1 sont là, et tous les interrupteurs `read_from` valent « kv ». Production : 0 semaine, 0 ligne d'Einsatz, 0 Schicht de planning dans les tables, donc le miroir non transactionnel n'y a jamais tourné. Staging : 4 semaines et 18 lignes, un vieux déversement. Le défaut actif est la concurrence sur la semaine entière du KV ; c'est lui que le domaine 1 traite, et aucune migration de schéma n'est à rejouer pour M1.

## 2. Les décisions de Wilfrid

1. Ordre : le planning, puis la cloche (`state:notifv2`), puis les Stammdaten ; le reste ensuite, un lot par domaine.
2. Vérité pendant la transition : la table fait foi (mode « zeilen »). La ligne s'écrit d'abord, dans une fonction serveur transactionnelle ; l'objet KV est réécrit ensuite pour les écrans qui le lisent encore. Un échec de ligne arrête le geste et le dit (doctrine B).
3. Bascule et retour : un interrupteur par domaine (`app_config.read_from.<domaine>`), le staging d'abord avec ses bancs et une semaine de mesure, puis la production par Wilfrid commande par commande. Le retour arrière est l'interrupteur remis à « kv », le KV restant à jour.
4. Exécution : la fenêtre « LN-Manager réception et notifications », un domaine à la fois ; la migration en production et le déploiement restent à Wilfrid.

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

1. Lire l'état de la production (Wilfrid, en lecture) : M1 est-elle appliquée, l'interrupteur vaut-il « kv » ?
2. Migration neuve (fonction d'écriture, droits, bancs SQL) sur le staging.
3. Lecture depuis les tables et chemin « zeilen » dans `planung.js`, avec leurs bancs : aller-retour semaine → tables → semaine identique au champ près sur le monde semé (VT10F), refus de version, purge limitée à la semaine envoyée, geste qui échoue sans toucher le KV.
4. Staging en « zeilen » pendant une semaine de mesure (collisions, temps, écarts KV contre tables).
5. Production : Wilfrid applique la migration et lève l'interrupteur ; retour par `planung_lesequelle('kv')`.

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

Marches : bancs (PGlite pour le serveur, `wortlaut-532-glocke-tabellen` pour l'écran), migrations au staging par Wilfrid, bascule du staging (la reprise comprise), mesure, puis production.

## 5. Domaine 3, en tête de file

Les Stammdaten : une fiche par ligne (`mitarbeiter` existe), les listes du catalogue en tables, `app:stammdaten` en copie pour les lecteurs restants.
