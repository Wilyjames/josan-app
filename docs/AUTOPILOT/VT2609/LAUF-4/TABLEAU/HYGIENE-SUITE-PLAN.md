# HYGIÈNE BASE — SUITE : plan chiffré, sans code (06.11.2026)

Sources : audit 3-lenteur-serveur.md (§3.1, §3.3, mesures du §4), 8-analyse-sql-prod.md (§2.5 ligne 5, Q1.07), le dépôt à 0da52d588, et un monde PGlite migré (chaîne entière).
Les mesures à jouer (lecture seule, comptes seulement) sont dans `scripts/v10/hygiene-base/MESURES-SUITE.json` : 13 requêtes, toutes vérifiées sur PGlite.

## M8 · delta de la présence (à rejouer dans 24 h)
`M8D_praesenz_cles`, `M8D_praesenz_zeilen`, `M8D_signal_24h`. Base du 06.11 à 18:07 UTC : 11 clés, 11 829 versions, 9 vides ; 25 lignes kv_zeilen, dont 23 effacées, 1 042 versions.
Lecture : (versions J+1 − 11 829) = écritures de présence en 24 h. Le banc du point 8 borne le débit à 1 écriture par minute et par onglet avec un Kasten ouvert (2 en mode zeile quand une session échue est nettoyée). Donc écritures ÷ 60 ≈ heures-onglet de planification avec un Kasten ouvert. Un chiffre au-delà de ce que la Dispo a réellement planifié signalerait un écrivain que le banc ne voit pas.

## A · `state:msgs` (417 Ko, sans limite)
**Constat chiffré (audit 3)** : 416 729 octets, v129 ; 66 % de la vague d'état du démarrage ; GET 252 à 374 ms (64 Ko gzip). Relue au démarrage, à chaque passe complète (T+2 min puis toutes les 30 min) et à chaque écho : environ 0,42 Mo décodé par onglet et par passe. Chaque « Plan senden » AJOUTE un message complet par salarié (`planSenden.js:230`, `[...p, ...add]`). Il n'y a ni plafond ni purge. Le miroir `chat_kv_nachrichten` existe (477 lignes, lu en mode tables), mais la porte recompose la liste ENTIÈRE.
**À mesurer** : A1 (taille, nombre de messages), A2 (messages et octets par mois et par origine), A3 (doublons : même maId et même texte), A4 et A5 (miroir, mode de lecture).
**Hypothèse « 298 doublons ≈ 254 Ko »** : ce chiffre ne figure dans aucun rapport de coord/uebergabe. A3 le confirmera ou l'infirmera. Ce sont les envois répétés du même plan au même homme, par un « Plan senden » complet après un premier envoi.
**Corrections possibles, du moins cher au plus cher** :
| # | Geste | Gain attendu | Où | Risque |
|---|---|---|---|---|
| A-a | Ne plus réécrire un message identique au dernier envoyé à ce maId (même texte) dans `planSenden` | arrête la croissance par doublons, soit environ les octets de A3 par semaine de renvoi | `src/modules/einsatzsteuerung/planSenden.js` (hors App.jsx) | faible ; banc : un double envoi n'ajoute rien |
| A-b | Archiver (copie md5 vers `archiv.*`, comme 150310) les messages de plus de N semaines, puis les retirer de la valeur KV | taille ramenée aux N dernières semaines (A2 dira combien) | migration + fonction à blanc par défaut | retrait de la valeur = **décision** ; l'historique MA reste lisible depuis l'archive ou la table miroir |
| A-c | Lecture fenêtrée : le démarrage ne lit que les N derniers jours (depuis `chat_kv_nachrichten`), le reste à la demande | −0,3 à −0,4 Mo par passe et par onglet | `ladeplan.js:251`, `App.jsx:1772` (jeton), RPC de lecture | moyen ; c'est le lot « lenteur » (point 5), à coordonner |
Recommandation : A-a d'abord (petit, sans décision), puis A-b sur décision. A-c revient au lot lenteur.

## C · les 52 déclencheurs d'`app_state`
**Constat (PGlite = prod, 52)** : 43 ont une clause `WHEN` : PostgreSQL l'évalue sans appeler la fonction, donc quasi gratuit pour les autres clés (posé par le lot G le 03.11, `20261103176000`). Restent **9 sans WHEN** :
- 6 gardes au niveau ligne, dont 3 qui sortent d'emblée sans contexte de session (`ma_eigene`, `teilrecht`, `feldprojektion`). Leur filtre dépend du JWT, donc il ne peut pas monter en `WHEN` ;
- `trg_90_app_state_signal` : une ligne écrite par écriture, voulue ;
- `trg_96_kv_zeilen_form_weg` (DELETE seulement) ;
- **`trg_39_eventlog_stand_neu`, `_upd`, `_weg`** : déclencheurs D'INSTRUCTION avec **table de transition** (`referencing new table as neu`, `20261030390100:142-152`). À CHAQUE écriture de n'importe quelle clé, PostgreSQL matérialise les lignes écrites dans la table de transition, avant que la fonction regarde si la clé est `state:eventlog*`. Or `state:eventlog` est arrêtée depuis le 02-03.11 (journal v2).
**Hypothèse à vérifier (le point le plus prometteur du lot)** : ces transitions, sur des valeurs de 0,4 à 3,2 Mo (`state:msgs`, `state:dokumente`), sont une cause plausible des ≈ 13 Go de blocs temporaires du PATCH app_state (8-analyse §2.5 ; work_mem = 4 Mo). Ce n'est pas démontré : selon la façon dont PostgreSQL range les valeurs TOAST dans la transition, l'effet peut être faible.
**À mesurer** : C1 et C2 (inventaire réel, transitions), C3 (`track_functions` : à « none », C4 restera vide). Puis, sur STAGING seulement et sur décision, `explain (analyze, buffers)` d'une écriture identique de `state:msgs` dans `begin … rollback`, avant et après la correction : on y lit les tampons temporaires.
**Correction proposée** : remplacer les 3 déclencheurs d'instruction par 3 déclencheurs LIGNE avec `WHEN (new.key = 'state:eventlog' or starts_with(new.key, 'state:eventlog_tag_'))` (et `old.` pour DELETE), en gardant le compteur inchangé. Les écritures du journal v1 n'existent plus, donc la fonction ne tourne pratiquement jamais. Migration dans la réserve (150330 et suivants), banc pglite : le compteur `eventlog_stand` reste juste pour une écriture du journal v1, et l'écriture d'une autre clé ne déclenche plus rien (pg_trigger + compteur). Gain : 3 tables de transition de moins par écriture. Pour 93 265 PATCH en 15 jours, cela retire autant de matérialisations des lignes écrites.
**Ce que je ne propose pas** : fusionner les gardes de droits (elles portent chacune un jugement et des bancs), ou retirer `trg_90` (le signal sert au temps réel).

## Ordre conseillé
1. Jouer `MESURES-SUITE.json` (M8D dans 24 h, le reste maintenant).
2. C (migration des 3 déclencheurs, tant que la mesure staging ne la dément pas).
3. A-a.
4. A-b, sur décision.
5. A-c, au lot lenteur.
Aucun de ces gestes ne supprime une donnée sans décision.
