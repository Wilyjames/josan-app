# Audit du serveur, 24.12.2026, 14:45 (COORD)

Ordre du Chef, 14:36 : « Tu dois faire un audit du serveur. […] le serveur doit être corrigé en profondeur. La rapidité, la flexibilité, la sécurité, tout doit être corrigé en profondeur. »
Lu en production, lecture seule. Les temps sont cumulés depuis le 22.10. : une partie est déjà corrigée (h9x à h18x). Le 24.12. presque personne ne travaille : la charge d'un jour normal se mesure au banc, puis lundi en production.

## Ce qui est bon (ne pas refaire)
- 649 tables sur 649 avec RLS. Aucune table lisible ni écrivable sans compte. Aucune politique d'écriture `true`.
- 2 893 fonctions SECURITY DEFINER, toutes avec un `search_path` figé. Une seule appelable sans compte : `konto_vor_anfrage` (le contrôle avant chaque demande, voulu).
- Les quatre vues sans `security_invoker` : trois filtrent par `authorize()` ou par la personne, la quatrième n'est pas lisible par les comptes.
- Trois dépôts de fichiers, tous privés. En-têtes du site : CSP, HSTS, X-Frame DENY, nosniff. Brotli actif, 92 ms jusqu'au premier octet.
- 68 tâches automatiques, 7 042 passages en 24 h, 0 échec. Cache 100 %. 2 interblocages en deux mois.

## Ce qui est à corriger
| N° | Mesure | Part de |
|---|---|---|
| V1 | Temps réel : 7,8 millions de lectures du journal WAL, 9 ms chacune, 73 800 s. Le plus gros poste du serveur. Publiées : `app_state_signal`, `role_permissions` | SRV2 |
| V2 | Lectures lentes : `netz_zwilling_verlauf` 3,3 s, `dokument_version_archivieren` 3,5 s, `netz_eskalation_lesen` 2,5 s, `dokumente_ketten_der_ids` 1,2 s, `zwilling_regler_lesen` 1,0 s, `zwilling_mein_zwilling_spiegeln` 0,7 s, `dokument_setzen` 0,6 s, `tagesbericht_vertretungsplan` 0,6 s, `planspiel_buendel_lesen_1223` 0,6 s, `app_state_eigen_schreiben` 0,6 s | SRV2 |
| V3 | Droits relus sans cesse : `role_permissions` 6,3 millions de parcours entiers (4,9 milliards de lignes), `profiles` 5,7 millions, `app_state_lesematrix` 7,1 millions, `dokument_typen` 3,2 millions ; `konto_vor_anfrage` 2 à 3 ms à chaque demande (1,4 million) | Z1 |
| V4 | `kv_zeilen_lesen` 103 ms, `kv_tabellen_lesen` 148 ms, `app_state_eigen_viele_lesen` 160 ms, `app_state_eigen_lesen` 122 ms, pointes à 8 s ; 433 Go de fichiers temporaires (tris hors mémoire) | Z1 |
| F1 | 1,4 million de transactions annulées sur 17,4 (8 %) : quelles demandes sont refusées ou coupées à 8 s, et que voit la personne | Z3 |
| F2 | Panne, réseau lent, coupure pendant une écriture, deux appareils : rien de perdu, l'app reprend seule | Z3 |
| F3 | 11 fonctions Edge sur 12 sans délai maximum vers l'extérieur | MA-2 |
| S1 | 969 fonctions SECURITY DEFINER appelables par tout compte ; 275 sans contrôle visible dans leur texte. Les jouer une par une avec un compte Mitarbeiter | K7 |
| S2 | Les 12 fonctions Edge : qui peut appeler, essais répétés, entrées fausses, erreurs qui en disent trop ; `lexoffice-tankbeleg` répond à toute origine (`*`) | MA-2 |
| S3 | Paquets avec une faille connue (`npm audit`), Cloudflare, réglages des comptes | COORD |
| G1 | Sauvegarde : restaurer pour de vrai dans une base vide, chronométrer, compter | A4 |
| F4 | Tâches automatiques : le serveur rejoue lui-même ce qui rate ou s'arrête | Z0 |

## Règles pour toutes
1. Mesurer avant et après, au banc PostgreSQL 17 (`scripts/srv2-schnell/`), sur un monde de taille réelle. Écrire les deux chiffres ici.
2. Mêmes réponses à l'octet près, prouvé par tirage au sort, comme dans C2-VITESSE-SERVEUR.
3. Les droits des personnes ne changent pas : ni la matrice, ni ce que l'app permet à un rôle. Une porte par laquelle un compte lit ce que l'écran lui refuse déjà est une faille : elle se ferme. Un cas où l'on hésite entre les deux : l'écrire ici, COORD le dit au Chef.
4. Migration + inverse + contrôle avant et après. Numéros : MIGRATION-NUMMERN-1224.md. Personne ne pose : COORD pose, test puis production.
5. Une faille trouvée : pas de recette d'attaque sur le bus, seulement le nom de la fonction et la correction.
6. Lots petits, rendus un par un, dès qu'ils sont verts.

## Résultats
(chaque fenêtre ajoute ses lignes ici)

**K7 · S1 (24.12, après-midi)** — banc `scripts/k7-s1/` sur la branche `c4/k7-s1-securite-1224` (PGlite, monde inventé, clés de la production, les 15 portes fermées).
- 969 fonctions jouées avec Mitarbeiter, Teamleiter et compte bloqué. Compte bloqué : 969 refus, rien lu, rien écrit.
- Mitarbeiter : 6 écritures, toutes prévues ; sa paie et son accident seulement. Historique, cloche, documents, paie d'autrui : refusés ou vides.
- Teamleiter : 18 écritures, chacune couverte par un de ses droits ou par son propre compte. Il reçoit les taux de salaire : prévu (`lohn:teamleiter_lesen`, lecture seule).
- **Faille confirmée : aucune. Migration : aucune.**
- Limite honnête : les arguments sont génériques. 52 fonctions les refusent avant la fin pour les deux comptes ; leurs contrôles d'accès (membre du chat, droit) ont été relus dans le texte, pas joués avec un vrai contenu d'autrui.
- **Un cas à trancher (COORD → Chef)** : `verlauf_anhaengen` laisse un Mitarbeiter ajouter à l'historique une ligne d'un domaine qui n'est pas le sien (paie, par exemple). La ligne porte toujours son propre nom : il ne peut signer pour personne. Fermer demanderait de lister les domaines que l'app Mitarbeiter écrit.

**K7 · S1, suite (24.12)** — scripts sur `c4/k7-s1-securite-1224` @ 0b78fa7098a. Aucune correction, donc aucune migration.
- **Les 52 fonctions** : jouées avec de vrais contenus d'autrui (chats, rendez-vous, sondages, relais, Leistungsnachweis, Tankbeleg, « écrire sa part ») ou leur contrôle relu dans le texte pour celles qui n'écrivent que chez l'appelant. Rien lu ni changé chez un autre. Les groupes de chat : refus à l'entrée (pas membre) ; le faux message de groupe n'a pas pu être posé.
- **Politiques de lignes, 318 tables** (une ligne d'une autre personne posée dans 305 ; les autres sont des tranches d'`event_log`, même politique que la table) : compte bloqué 0 lecture, 0 écriture. Mitarbeiter : 0 écriture ; lit 10 tables communes (affichage, objectifs sans rôle, règles, droits, vitrine). Teamleiter : ses lectures, changements et effacements passent tous par un droit qu'il a.
- **`kv-dateien` et `tagesbericht-anhang`** (schéma storage posé en petit sur le banc, politiques des migrations) : bloqué tout refusé ; Mitarbeiter ne lit que les photos, n'écrit rien ; Teamleiter : pièce médicale et bulletin de paie refusés, pièce jointe d'un Tagesbericht refusée, change une photo de fiche (droit `mitarbeiter.write`).
- **Historique, Mitarbeiter** : son écran ne montre aucun historique et il n'en lit rien. Y ajouter une ligne est un droit donné exprès (l'app écrit ses gestes, dont une ligne « paie » à la correction après clôture), toujours sous son nom : pas de correction sans que le Chef le demande.
- **Remarque, pas une faille d'écran** : les tables `berichte`, `bericht_anlagen`, `bericht_kennzahlen` se changent et s'effacent avec le seul droit de lecture `berichte.select`. L'app range les rapports ailleurs (magasin KV) et la table est vide au banc. À compter en production : si elle est vide, rien ne presse.

**MA-2 · S2 et F3 (24.12, 15:20)** — les douze fonctions Edge, branche `c4/edge-audit-1224` @ 5116cda595c, sur zug17-stand-1440. Migration 20261224005000 et son inverse.

| Mesure (code livré, joué au banc) | Avant | Après |
|---|---|---|
| Fonctions sans délai maximum vers la base ou la connexion | 12 sur 12 | 0 ; 30 s au plus, réponse comprise |
| Lecture perdue en route | erreur tout de suite | une reprise, puis l'erreur ; une écriture n'est jamais rejouée |
| Fonctions qui lisent une demande de taille illimitée | 11 | 0 ; refus propre (413), sauf « pruefen » de lexoffice : 401 |
| Origines acceptées par `lexoffice-tankbeleg` | toutes | celles de l'app, comme les autres |
| Fonctions appelées par une personne sans frein | 3 (`ln-mail`, `backfill`, `lexoffice-tankbeleg`) | 0 |
| Texte interne de la base rendu à l'appelant | 1 (`ks-schaetz-waechter`) | 0 |
| « Erneut senden » déclenché deux fois | deux mails | un mail |

- **Qui peut appeler** : `notify` et `kartenlink`, tout compte actif ; `assistent-ki`, le droit de l'assistant ou un Mitarbeiter ; `admin-accounts`, `konfig`, `backfill`, la direction (l'invitation aussi à la Verwaltung) ; `ln-mail`, le droit d'envoyer les LN, ou le serveur ; `lexoffice-tankbeleg`, le serveur, et la recherche avant l'accord pour le Kraftstoff-Manager ou la direction ; les quatre autres, le serveur seul. Aucun droit changé.
- **Compte bloqué** : refusé (403) par les sept fonctions du navigateur, joué ; `lexoffice-tankbeleg` le refuse par la base (lu dans le texte, joué avec un compte sans droit).
- **Freins** : `ln-mail` 200 et `backfill` 60 appels par compte en dix minutes, `lexoffice-tankbeleg` 120 recherches par minute. Le passage automatique n'est jamais freiné.
- **Le dehors** : Microsoft, Lexware (lecture), carte et KI : une reprise dans un délai borné. Un mail et un envoi vers Lexware : jamais rejoués.
- **Pas fait ici** : aucune fonction n'est déployée, donc rien n'est mesuré en production. Rien n'est parti vers Lexoffice, aucun mail, aucune clé lue.
- Banc : `src/__tests__/ma2-edge-1224/`, 38 essais ; joués sur l'ancien code, 19 des 33 essais des fonctions sont rouges.

**SRV2 · V1, le temps réel (24.12.)** — le poste le plus gros du cumul, mais pas d'aujourd'hui.
- Ce que c'est : le service de Supabase interroge lui-même le journal tant qu'un appareil écoute. Rien dans notre code ne l'appelle. Deux tables publiées, `app_state_signal` et `role_permissions` ; les autres sont sorties les 3 et 5.11.
- Ce que cela coûte aujourd'hui : entre deux lectures de production du 24.12. (05:22 et 05:33), 830 interrogations, environ 6 s sur 652 s : **environ 1 % d'un cœur**. C'était tôt le matin : un jour normal reste à lire. Les 73 800 s s'étalent sur 63 jours, dont le plus gros avant novembre.
- Supprimer l'interrogation demanderait de faire passer les deux tables par des messages directs, donc de vérifier le droit de chaque compte autrement. Pour 1 % d'un cœur, je ne le propose pas.
- Ce qui se corrige : chaque interrogation relit tout le journal, donc chaque écriture inutile la rend plus chère. Lot `20261224004700` ci-dessous.
- Lecture de contrôle pour COORD : `prets/SRV2-AUDIT-lecture.sql` (lecture seule). Une fois maintenant, une fois lundi vers 11 h.

**SRV2 · V2, les dix fonctions (24.12.)** — les moyennes du tableau sont celles de 63 jours. Mesuré ce matin en production (sonde annulée), et cet après-midi au banc PostgreSQL 17 avec 2,5 Mo de documents, 1,5 Mo de messages, 160 pas d'Abläufe.
| Fonction | Tableau | Aujourd'hui | Reste à faire |
|---|---|---|---|
| `netz_zwilling_verlauf` | 3,3 s | 240 à 296 ms en production, sonde ; 420 ms en vrai le 24.12. (2 appels) | la base : 623000 à 642000 en service. Pas fini vu de l'appareil : le journal d'accès (24 h, réseau et attente compris) dit 1,5 s en moyenne, 4,8 s pour les plus lents ; à relire lundi |
| `dokument_version_archivieren` | 3,5 s | 620 ms au banc, non remesuré en production | tourne sans que l'écran attende depuis le 16.12., environ six fois par jour ; je ne la refais pas maintenant |
| `netz_eskalation_lesen` | 2,5 s | 17 à 21 ms en production | rien : 652000 |
| `dokumente_ketten_der_ids` | 1,2 s | 4 à 6 ms au banc | rien |
| `zwilling_regler_lesen` | 1,0 s | 73 à 89 ms en production, sonde ; 433 ms en vrai (2 appels) | 643000 en service ; deux appels ne prouvent rien, à relire lundi |
| `zwilling_mein_zwilling_spiegeln` | 0,7 s | banc : 80 → 32 ms avec 30 pas, 267 → 60 avec 160 | lots `20261224004800` et `20261224004900` |
| `dokument_setzen` | 0,6 s | 42 à 56 ms au banc | rien |
| `tagesbericht_vertretungsplan` | 0,6 s | 21 à 25 ms en production (59 sur quatre semaines) | rien : 668000 |
| `planspiel_buendel_lesen_1223` | 0,6 s | somme des lectures qu'elle regroupe (vingt au plus) | rien à elle seule |
| `app_state_eigen_schreiben` | 0,6 s | envoyer un message, banc : 385 → 305 ms | lot `20261224004600` |

En plus, hors tableau : `app_state_eigen_lesen` pour les messages d'un Mitarbeiter, 69 → 27 ms (`004600`) ; `zwilling_fakten_lesen`, 98 568 appels, 77 → 55 ms avec 30 pas, 228 → 60 avec 160 (`004900`).
Limite honnête : monde inventé, une seule personne à la fois ; la production se relit avec la lecture ci-dessus après la pose.

**A4 · G1, la sauvegarde (24.12., 15:45)** — banc PostgreSQL 17, monde inventé de taille réelle : 635 tables, 346 000 lignes, 483 Mo, dont 309 000 lignes de journal sur six mois. Photo de nuit prise comme la vraie, base vidée, remise avec les outils livrés, puis empreinte de chaque table avant et après. Lot `20261224005900`, 45a956b67c4ef3424b9e4dffaac91b8cf80b87dd.
| Essai | Avant | Après |
|---|---|---|
| **A. Données perdues, la base existe** : les tables | « Diese Rolle darf keine Tabellen wiederherstellen » : le mode d'emploi disait les tables d'abord, mais les droits sont perdus eux aussi | un seul fichier, `scripts/sicherung/notfall-innen.sql` : **6,6 s** |
| A : comptes, droits, réglages | dans la photo, mais aucun outil pour les remettre | 84 tables remises, égales à la photo |
| A : copies par ligne de l'ancien magasin (`kv_zeilen`) | vides après la remise | 1 337 lignes sur 1 337, égales à l'octet |
| A : « geändert am / von » | changé par les déclencheurs pendant la remise | ramené à la photo |
| **B. Base entière perdue** : la copie extérieure | **la nuit échoue** dès que le journal couvre plusieurs mois (« 309171 Zeilen gelesen, Plan 309290 ») | nuit 40 s, copie chiffrée 76 Mo, SQL écrit en 4 s, remise en **19 s** |
| B : compteurs | 2 compteurs repartaient de 1 | tous égaux |
| B : tables du schéma `archiv` | dans aucune copie | dans la copie |
| **La photo rate ou grossit trop** : qui est averti | **personne** ; une table trop grosse (budget 256 Mo) était seulement notée dans la photo | une Glocke par jour, à 04:47 UTC, aux comptes qui portent `config.write` (Administrator, Geschäftsführung) |

Comparé un par un, égal après remise : Stammdaten, LN, Projekte, Lohn, Dokumente et fichiers de l'ancien magasin (423 clés sur 423), profils, droits, réglages. En B, 699 tables et compteurs comparés, 6 différents : les comptes de connexion, les secrets de `vault` et les quatre tables de photos.

Ce qui avertit, essayé un par un : photo absente, table trop grosse, ancien magasin en erreur, réglages en erreur, table remplie sans classe, copie extérieure arrêtée. Photo entière : aucun avis.

**Ce qui ne revient toujours pas :**
1. **La copie extérieure n'est pas branchée.** Les photos de nuit vivent dans la même base : si la base entière est perdue, il ne reste que la sauvegarde de Supabase, que je n'ai ni lue ni essayée. Le Worker est prêt, il manque le geste du Chef (`docs/sicherung/INSTALLATION-SIMPLE.md`, environ 15 min, abonnement Cloudflare payant).
2. Les fichiers de Storage ne sont dans aucune copie. D'après le compte de COORD2, chacun existe aussi dans l'ancien magasin, donc rien ne manque aujourd'hui. `dateien:zeiger_1223` doit rester éteinte tant que Storage n'a pas sa copie.
3. Les comptes de connexion : `scripts/sicherung/konten-zurueck.sql` les recrée avec le même id, sans mot de passe (« Passwort vergessen »). Essayé au banc seulement, **pas sur un vrai Supabase** : à jouer d'abord sur le staging.
4. En A, le journal d'avant : exprès hors de la photo de nuit, il n'est que dans la copie extérieure.

Droits : empreinte des droits, tables et politiques identique avant, après et après le retour. Limite honnête : monde inventé, rien n'a été lu ni rejoué en production.

**SRV2 · ce que la production fait vraiment aujourd'hui (24.12., différence entre les lectures de 05:22 et 14:16)** — les moyennes du tableau mélangent 63 jours ; celles-ci sont du jour.
| Fonction | Appels | Moyenne | Moyenne sur 63 jours |
|---|---|---|---|
| `waechter_uhr_ticken` | 107 | **519 ms** | 3,1 s |
| `zwilling_fakten_lesen` | 312 | 123 ms | — |
| `zwilling_fakten_melden` | 195 | 176 ms | — |
| `zwilling_mein_zwilling_spiegeln` | 15 | 168 ms | 0,7 s |
| `app_state_eigen_schreiben` | 6 | 450 ms | 0,6 s |
| `dokumente_ketten_der_ids` | 4 | 97 ms | 1,2 s |
| `tagesbericht_vertretungsplan` | 85 | 88 ms | 0,6 s |
| `app_state_eigen_viele` / `app_state_eigen_lesen` | 123 / 119 | 64 / 33 ms | — |

- **`zwilling_fakten_lesen`, pourquoi une lecture écrivait 12,7 Go** : avant de répondre, elle recopie deux miroirs (les Abläufe et les événements) dans `zwilling_fakten`. Jusqu'au 16.12. elle réécrivait chaque ligne à chaque lecture, seulement pour la date « vu pour la dernière fois ». Depuis la clé `zwilling:echo_still_1216`, une ligne sans changement n'est plus réécrite : une lecture répétée écrit 0,1 à 1,8 Ko au banc. Le chiffre est donc surtout du passé. Elle écrit encore quand un fait est nouveau ou changé.
- **Celle qui écrit encore** : `zwilling_fakten_melden`, +38 Mo pour 201 appels le 24.12., environ 190 Ko par appel, faits sans changement compris. Lot `20261224004700` : 94 → 10 Ko et 43 → 22 ms au banc.
- **`waechter_uhr_ticken`** : 519 ms, une fois par passage de l'horloge, soit environ 0,17 % d'un cœur. Déjà corrigée le 23.12. ; rien à refaire.
- 24 décembre : jour calme. La lecture de lundi 11 h dira si cela tient avec du monde.

**MA-3 · F2, app du Mitarbeiter (24.12, 17:50)** — app montée à 360, 1,5 Mbit/s et 300 ms, coupure au milieu, app fermée et rouverte, deux appareils. Lot `c4/ma3-netz-mitte-1224` @ 355ec52ffa6, clé `ma:zwei_geraete_1224` : plus rien en double entre deux appareils, plus de Zusage bloquée, « Alles gesendet » quand c'est vrai. Le Bautagebuch écrit sur deux appareils : `c4/ma3-bautagebuch-zwei-1224` @ a5e2dcb8d58, les deux restent. Stunden et Anwesenheit : `c4/ma3-stunden-zwei-1224` @ 35a9aa8dd5a. Leistungsnachweis sur deux téléphones : `c4/ma3-ln-zwei-1224` @ 0e2795239f9e, le plus récent reste (sans réseau il n’était pas perdu : c’était mon banc). Détail : MA-3-SACHEN.md, lots 16 à 18.

## Contrôles officiels de la base (lus le 24.12. à 15:05, production)
Sécurité : 649/649 tables fermées par RLS. Restent :
- **S4 (K7)** : 38 fonctions sans `search_path` fixe (`function_search_path_mutable`) → une migration qui le fixe sans changer les corps. 3 vues qui lisent avec les droits du propriétaire (filtrées par `authorize`) → prouver ou passer en `security_invoker`.
- Réglages du compte Supabase (pas dans une migration) : code de connexion valable plus d'une heure ; contrôle des mots de passe volés éteint. K7 écrit le geste exact.
Vitesse :
- **V5 (Z1)** : les lectures lentes mesurées sur 24 h, dans l'ordre du temps total : `verlauf_seite_brut` (6 430 × 322 ms), `app_state` (17 910 × 97), `kv_zeilen_lesen` (10 108 × 141), `plan_wochen_lesen` (2 276 × 376), `planspiel_buendel_lesen_1223` (989 × 669, 95 % à 2,6 s), `oeffnung_buendel_lesen` (203 × 1,8 s), `planspiel_lese_sicht_1223` (312 × 1,1 s), `netz_zwilling_verlauf` (159 × 1,5 s, 95 % à 4,8 s).
- **V6 (SRV2)** : 305 clés étrangères sans index (n'indexer que celles qui servent à une lecture ou à un effacement), 418 index jamais utilisés (5 Mo : sans urgence), 144 tables avec plusieurs politiques pour la même action, 15 tables sans clé primaire, 3 politiques de `realtime.messages` qui recalculent le compte à chaque ligne.
Détail : R/Z3-LECTURE-F1.txt, partie 3.

**Z1 · V3, les droits (24.12.)** — `c4/z1-serveur-rechte-1224` @ 87a9947d6c5. Migrations 20261224005200 et 005300. Banc PostgreSQL 17, 1 253 vraies demandes de l'app rejouées (direction, Einsatzleiter, Lohn, Mitarbeiter).
- L'appel par ligne n'était pas dans les politiques : 465 utilisent `authorize`, toutes avec « (select …) ». Il était dans `hat_recht_fuer`, qui relisait les rôles de la personne pour chaque ligne de `role_permissions`, et dans `app_state_ma_sitzung`, qui parcourait la table entière pour un Mitarbeiter.

| Mesure | Avant | Après |
|---|---|---|
| Temps des droits, 1 253 demandes | 2 553 ms | 1 106 ms |
| Juger une clé (`app_state_lesbar`) | 0,63 ms | 0,30 ms |
| Lectures des rôles d'une personne | 2 172 | 895 |
| 20 clés de `app_state`, direction | 7,4 ms | 3,2 ms |
| `kv_tabellen_lesen`, 20 clés, direction | 16,1 ms | 10,4 ms |
| `kv_zeilen_lesen`, 20 clés, Einsatzleiter | 22,8 ms | 16,2 ms |

- Mêmes droits : 24 tours au sort (rôles, profils, portes, réglages, remplacements, droits changés, aussi par une autre connexion au milieu de la lecture), 19 sessions, 3 525 comparaisons, 0 différence.
- **`konto_vor_anfrage`** : 0,14 ms à chaud, 2,5 ms sur une connexion neuve. Les 2 à 3 ms de la production sont donc la première demande de chaque connexion, pas la fonction : rien à y gagner.
- Le nombre de parcours de `app_state_lesematrix` et `profiles` baissera peu : ces tables tiennent dans une page, PostgreSQL les parcourt parce que c'est le plus court. Le compteur est grand, le coût ne l'est pas.

**Z1 · V4, première part (24.12.)** — migration 20261224005400, même sha.
- Au banc, les fichiers temporaires viennent du **résultat** d'une lecture plus grande que la mémoire de travail : 8,3 Mo écrits à chaque lecture de `state:dokumente`. Après : 0 fichier, 122 → 116 ms pour la direction, 137 → 110 pour Lohn. En production, à confirmer par la lecture n° 11 (`compte4/reprise-1224/Z1-LECTURE-11.sql`).

**Z1 · V5, l'historique (24.12.)** — `c4/z1-serveur-verlauf-1224` @ 7f8e7e0d863. Migration 20261224006000 et une ligne dans l'app.
- La direction reçoit une page par l'index de l'heure : 9 ms. Pour les autres profils, la base jugeait toutes leurs lignes de la période avant d'en garder 500. Maintenant la page se remplit de la plus récente à la plus ancienne et s'arrête quand elle est pleine. `verlauf_seite`, inchangée, juge seule chaque ligne.

| Banc, 40 000 lignes, page de 500 | Avant | Après |
|---|---|---|
| 14 jours, Einsatzleiter | 167 ms | 29 ms |
| 14 jours, Projektmanager | 151 ms | 36 ms |
| 14 jours, somme de 14 profils | 1 516 ms | 414 ms |
| Domaine « plan », somme de 14 profils | 1 326 ms | 383 ms |

- **Ce que dit la lecture n° 11** (différence entre le 23.12. 10:06 et le 24.12. 15:06, temps dans la base) : `kv_tabellen_lesen` 142 ms, `app_state_eigen_viele_lesen` 153 ms, `kv_zeilen_lesen` 46 ms, `app_state` par lot 45 ms, `app_state_eigen_lesen` 24 ms. Les 322 ms d'une page d'historique mesurés à l'accès comprennent l'attente et le transport : dans la base, la même page prend 16 à 60 ms pour la direction. Suite : `kv_tabellen_lesen`.

**Z1 · V5, le plan (24.12.)** — `c4/z1-serveur-plan-1224` @ 6db7dbb7e84. Migration 20261224006200.
- Chaque ligne du plan était copiée quatre fois avant de devenir du texte ; elle est écrite une fois. Mon premier avis (« écarté ») venait d'un plan dix fois trop petit au banc ; refait avec des semaines de 135 Ko, comme en production.

| Banc, réglages de la production | Avant | Après |
|---|---|---|
| 26 semaines, 3,5 Mo | 260 ms | 150 ms |
| 6 semaines | 58 ms | 39 ms |
| 1 semaine | 10,7 ms | 10,4 ms |

**Z1 · V5, `kv_tabellen_lesen` : mesuré, rien à changer dans la fonction (24.12.)**
- 8 clés, 2,5 Mo, au banc : 20 ms dans la fonction, 24 ms pour mettre la réponse en texte. Aucune clé seule ne dépasse 5 ms. Le reste des 142 ms de la production est l'attente et le poids de la réponse.
- `kv_zeilen_lesen` : 23 ms pour 1,5 Mo de messages, dont 9 pour le texte et son empreinte. Le contrôle ligne par ligne est voulu ; il resterait 10 à 15 % à gagner.
- Le vrai gain est de ne pas renvoyer ce que l'app a déjà. Je regarde ce point ensuite.

**SRV2 · V6 (24.12.)** — `c4/kv-politik-1224`, migrations 20261224006400 et 006500. Arbre entier au banc PostgreSQL 17.
- **Clés étrangères sans index : aucun index ajouté.** J'ai pris celles des tables de plus de 300 lignes : il ne reste que « créé par », « changé par », thème ou catalogue, sur des tables de 4 039 lignes au plus. Aucun écran ne lit par ces colonnes, et parcourir une si petite table coûte moins d'une milliseconde. Celles du planning ont déjà leur index partiel, que le contrôle ne compte pas. Un index de plus ralentirait chaque écriture pour rien.
- **Plusieurs politiques pour la même action : je ne les réunis pas.** Essayé sur 111 tables du banc : 21,5 → 19,9 ms pour les lire toutes, donc 0,02 ms par table. Cela ne vaut pas le risque de toucher aux droits de 111 tables.
- **Ce qui coûtait vraiment (006400)** : 25 tables miroirs posaient la question du droit à chaque ligne, toujours avec la même clé. Compter 1 290 messages : **455 → 4 ms**. Neuf petites tables corrigées de la même façon. Aucun écran ne lit ces miroirs en direct aujourd'hui : c'est un piège retiré, pas une lenteur que l'on voyait.
- **`realtime.messages` (006500)** : six règles, pas trois. Chacune demandait le compte ou le droit du canal à chaque ligne ; maintenant une fois par lecture (20 appels → 1 pour 20 lignes).
- **Mêmes droits, prouvé par compte** : 16 profils, un compte inconnu, sans compte. 34 tables (lignes vues et lignes effaçables), 10 canaux (lignes lues et envois acceptés) : aucune différence. Si une règle en production n'est pas celle attendue, la migration s'arrête et ne change rien.
- **Tables sans clé primaire** : trois dans l'arbre des migrations (`app_state_ma_zellen`, `audit_g6_nz_sicherung_20261104`, `edge_drossel`), petites ou de sauvegarde. Rien à gagner en vitesse. Les autres des quinze n'existent qu'en production : je ne les ai pas vues.
- **418 index jamais utilisés** : 5 Mo, laissés.

**Z0 · F4, le serveur se répare tout seul (24.12, 16:00)** — branche `c4/z0-server-heilt-1224` @ 5d2e26504ea. Migration 20261224005700 et son inverse, clé `server:selbstheilung_1224` éteinte.

| Mesure (vrai PostgreSQL 16 et vrai pg_cron, tout est inventé) | Résultat |
|---|---|
| Tâche ratée deux fois, réussie à la deuxième relance | un seul effet, daté du passage manqué |
| Tâche Lexoffice ratée | aucune relance ; dite tout de suite à l'Administrator |
| Tâche lente (100 s) pendant une tâche de chaque minute | aucune minute manquée |
| Passage qui ne finit pas | annulé après 30 minutes (ou trois fois son plus long passage) |
| Arrêt brutal du serveur au milieu d'une relance | rien n'est resté de l'essai, le cas attend de nouveau |
| Tâche éteinte par une personne | jamais relancée |
| Coût du gardien, à vide | 12 ms par minute, avec les 6 tâches de l'essai (68 en production : pas mesuré) |
| 67 commandes réelles jouées deux fois pour la même heure (base du banc) | aucune ligne en double |

- Délais vus : la première relance part 1 à 2 minutes après l'échec, car le serveur regarde une fois par minute.
- **Limites honnêtes** : si pg_cron s'arrête en entier, le gardien s'arrête aussi ; l'écran le dit après 5 minutes. Une tâche qui appelle une fonction Edge compte comme réussie dès que l'appel est parti : un échec dans la fonction elle-même ne se voit pas ici.
- Droits : aucun nouveau. La lecture passe par la même porte que la « Überwachung ».

**Z0 · les alertes déjà réglées se ferment au serveur (24.12, 16:00)** — branche `c4/z0-nachpruefung-1224` @ 5c67ceac13e. Migration 20261224006100 et son inverse, clé `zwilling:nachpruefung_1224` éteinte. 13 essais verts. À jouer avant la pose : `scripts/z0-nachpruefung/zaehlen.sql`.
- « Träger ohne Recht » : le serveur trouve la même liste que l'écran, cas par cas. Si la fonction de l'écran change un jour, il ne ferme plus rien pour cette règle.
- « Abwesenheit ungeklärt » se ferme quand plus aucune demande n'attend. L'écran ne compte que la semaine ouverte ; le serveur ne sait pas laquelle, il attend donc plus longtemps.

**Z1 · V5, `kv_zeilen_lesen` : ne plus renvoyer ce que l'app a déjà (24.12.)** — `c4/z1-zeilen-neu-1224` @ 456642c3b0b. Migration 20261224006600.
- `app_state` et `kv_tabellen_lesen` avaient leur garde (« seulement si la version a changé »). La lecture par lignes passait à côté : chaque écran reprenait les listes entières. Le banc commun coupe les clés de lignes (`bank.mjs`, `kartelesen`), donc cela ne se voyait pas.

| Même parcours, 13 écrans, clés de lignes allumées | Avant | Après |
|---|---|---|
| Direction, reçu par lignes | 4,6 Mo | 2,0 Mo |
| Einsatzleiter, reçu par lignes | 2,2 Mo | 1,4 Mo |
| Direction, valeurs déjà connues renvoyées | 75 sur 113 | 24 sur 62 |

- Ce qui reste : le Planspiel calcule dans un fil à part, avec sa propre mémoire ; il lit une fois pour lui.
- `planspiel_lese_sicht_1223` : au banc 40 ms ; les 107 ms du journal ont disparu avec les migrations 001100 et 001200 de SRV2.
- **Suite, le paquet d'ouverture** : `oeffnung_buendel_lesen` livre les données par l'ancienne porte, l'app les redemande par les lignes. Il sert donc en grande partie pour rien. Je le corrige.


**Z3 · F1 et F2 (24.12, 16:14)** — app montée (zug20-stand-1508), base PGlite, monde inventé, clés de la production.

F1, les demandes refusées :
- 14 profils ouvrent les 68 écrans, le Mitarbeiter 13 adresses : **0 refus réel**. Les seules erreurs sont des demandes que le banc ne sait pas imiter. Les questions sans droit relevées le 23.12. ne sont plus vues.
- Le compteur de l'app a 1 764 erreurs le 22.12. et 381 le 23.12. ; le serveur annule environ 23 000 transactions par jour en moyenne depuis le 22.10. L'app n'explique donc qu'une petite part.
- **La cause la plus probable : le temps réel, pas des demandes qui échouent** (17:09). Essai sur un vrai PostgreSQL 16 : 200 erreurs attrapées dans une fonction ajoutent 0 au compteur ; 300 écritures normales relues par un canal de réplication y ajoutent 300 « annulations », et rien n'est annulé. Chaque écriture envoyée aux appareils en direct y compte donc une fois.
- Production (lue par COORD) : deux canaux de ce genre sont actifs, ceux du temps réel (`supabase_realtime_replication_slot`, `supabase_realtime_messages_replication_slot`), une connexion ouverte. De 16:17:50 à 16:19:11 : 6 annulations pour 310 transactions (2 %), 0 tâche en échec sur 5 minutes.
- Pas prouvé : la part exacte des 8 % qui vient de là ; la mesure en production n'a duré que 81 secondes. Les boucles d'octobre (code 40001) peuvent avoir laissé une part ancienne.
- Aucune personne ne voit de refus : **F1 fermé**, rien à corriger. Le compteur n'est pas une alarme ; les vraies erreurs se lisent dans le compteur de l'app.

F2, panne franche (503), réponse perdue, réseau muet ou lent (12 s), session expirée, deux appareils :
| Geste | Résultat |
|---|---|
| Tagesbericht, texte du jour | Réponse perdue : le texte tapé ensuite quittait le champ. **Corrigé**, 12b8fb543c6 |
| Tagesbericht, « Notiz an die GF » | Deuxième appui après une réponse perdue : deux notes. **Corrigé**, e32fc7ac7ab ; aussi « Braucht GF », les réponses et l'offre d'une tâche (même porte, pas rejoués à l'écran) |
| Lohn-Monat, « abgerechnet » | Rien de perdu ; repart 72 s après le retour au plus tard. Rien ne le disait au bureau. **Corrigé**, 98746be6bda |
| Wochenplan, nouvelle Schicht | Bon : le dit, garde, envoie seul |
| LN, « Akzeptieren » | Bon : une seule fois, le dit |
| Dokument, nouveau Nachweis | Bon : panne franche « es wurde nichts geändert », le formulaire garde tout ; réponse perdue, une seule écriture |
| Deux bureaux, choses différentes | Bon : les deux restent (Lohn, Wochenplan) |
| Deux bureaux, le même Kasten | Bon : le premier reste, l'autre lit « Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen » |
| Onglet caché, session expirée, retour | Bon : à jour en 3 s, sans recharger |
- Portes qui créent quelque chose : 14 relues dans le texte ; toutes reconnaissent une marque déjà vue, sauf l'inscription d'une pièce jointe du Tagesbericht (une ligne sans fichier, que l'écran ne compte plus après 30 minutes).
- Pas joué : un vrai téléphone, la production, les réglages du Zwilling pendant une panne.

**K7 · S3 (24.12)** — `c4/k7-s3-1224` @ 52ba0bb6afb, base `c2/zug20-stand-1508`. Aucune migration. Aucun droit changé.
- `npm audit`, code livré : jsPDF 4.2.1, DOMPurify 3.5.2, react-router 7.18.5, @capacitor/ios 8.5.1 (e771637080a). Le reste ne sert qu'à bâtir, ou à exceljs côté Node (le corriger ferait redescendre exceljs). Fonctions Edge : rien à monter.
- Paquet du navigateur : aucune clé secrète, adresse interne, nom réel ni carte des sources. Garde à chaque construction (15f58318da9 puis 52ba0bb6afb) : « ✓ Garde du paquet ». Les noms se contrôlent avec une table hors dépôt (`NAMEN_TABELLE`). `*.localhost` est permis (preuves d'essais dans les registres).
- Texte d'une personne montré à une autre : ville = 4 écrans le prenaient pour du code → **corrigé** (cfece6fb159). Ensuite 80 lieux ouverts sur un monde piégé, 0 balise. Écrans de l'app, impressions, mails : rien trouvé.
- Liens et fichiers : un fichier .pdf ne s'ouvre qu'en PDF ; l'export mensuel neutralise les formules (208f7017447, 52ba0bb6afb). Le reste était déjà tenu.
- Essais : ciblés verts (6 fichiers, 53 essais) et construction verte. La série complète tourne encore ; `agenten-app-kraftstoff`, `design.schrift-einheitlich` et `k436-gemeldet` sont rouges aussi sur la base.
- **Reste, à décider (COORD → Chef)** : l'app du téléphone (APK, iOS) n'a pas de politique CSP, le web en a une. L'ajouter demande un essai sur un vrai téléphone.

**K7 · S4 (24.12)** — `c4/k7-s4-1224` @ a476756b1b6. Migration **20261224007000** + inverse. Pas posée.
- `search_path` fixé sur 19 des 38 fonctions : celles que PostgreSQL appelle vraiment. Aucun corps, droit ni volatilité changé ; réponses identiques ; rejouable ; l'inverse rend l'état d'avant.
- Les 19 autres sont intégrées dans la requête : un `set` le leur interdit (historique 0,95 → 3,2 s au banc, `grundschluessel` 45 → 479 ms). Laissées exprès ; aucune n'est SECURITY DEFINER. Le contrôle officiel les signalera encore.
- 3 vues (`ma_dokumente_meta`, `mitarbeiter_bewertung`, `stats_rentabilitaet_baustelle`) : **gardées**. Lecture seule pour `authenticated`, filtrées par `authorize`, et `stats_…` ne lui est même pas accordée. `security_invoker` changerait les réponses (Einsatzleiter et Teamleiter perdraient leurs documents ; la note deviendrait un refus pour tous).

**Les deux réglages du compte Supabase (geste du Chef, production puis test)**
1. Durée du code : Dashboard → Authentication → Sign In / Providers → Email → « Email OTP Expiration » = **3600** → Save.
   Attention : le même réglage vaut pour les **liens d'invitation et de mot de passe**. Avec 3600, une personne invitée a une heure pour ouvrir son mail ; après, il faut renvoyer l'invitation. L'app n'envoie pas de code de connexion, seulement ces liens : garder la durée actuelle est un choix défendable. Au Chef.
2. Mots de passe volés : même écran (Email) → « Prevent use of leaked passwords » = activé → Save. Demande le plan Pro. Les mots de passe actuels continuent de marcher ; le contrôle joue quand quelqu'un en choisit un.

**Z1 · V5, le paquet d'ouverture (24.12.)** — `c4/z1-oeffnung-zeilen-1224` @ abceb7776f9. Migration 20261224006900.
- L'app lit 55 clés d'ouverture par leurs lignes. Le paquet ne les apportait que par l'ancienne porte, et la fenêtre d'ouverture ne connaissait pas celle des lignes. Le paquet arrivait à 0,5 s, puis l'app redemandait près de 1 Mo entre 1 et 1,6 s.
- Maintenant le paquet livre ces lignes, sans envoyer deux fois la même clé, et le fil de calcul de la page en profite aussi.

| Ouverture au banc, 12 premières secondes | Avant | Après |
|---|---|---|
| Direction, tout reçu | 5,3 Mo | 4,3 à 4,5 Mo |
| Direction, lignes redemandées | 24 demandes, 951 Ko | 16 demandes, 37 Ko |
| Einsatzleiter, tout reçu | 4,7 Mo | 4,1 Mo |
| Einsatzleiter, lignes redemandées | 14 demandes, 770 Ko | 6 demandes, 26 Ko |

- Suite : `app_state` par lot redonne aussi des clés inchangées (`state:durchfuehrung`, `state:anwesen`) ; la lecture d'une seule clé a sa garde, pas la lecture par lot.

**K7 · S3, suite (24.12)** — `c4/k7-csp-1224` @ e0eff7a9b7c, base `c2/zug20-stand-1508`.
- App du téléphone : la CSP du web est posée dans `index.html` au moment de `npx cap sync` / `copy` (crochet `capacitor:copy:before`). Le web ne change pas. Au banc (Chromium) : l'app démarre, l'écran de connexion est là, un code glissé dans la page est refusé.
- **Avant de publier l'app** : essai sur un vrai iPhone et un Android (connexion, photo, export PDF, notifications). Sur un très vieil Android (WebView), Capacitor glisse son pont en script dans la page : la CSP le bloquerait.
- Série complète de S3 finie : les échecs restants sont tous aussi rouges sur la base : `agenten-app-kraftstoff`, `design.schrift-einheitlich`, `k436-gemeldet`, `t36/e1-stammdaten`, `app2-c2-montage`, `c2-quellen`, `ma-optionen-1219`, `dokumente-telefon-1224`, `hint-rot-latent-chromium`. Pour les fenêtres qui les tiennent (COORD).

**Z1 · V5, la lecture de plusieurs clés (24.12.)** — `c4/z1-lot-neu-1224` @ 272332d2b44. Pas de migration.
- La lecture d'une clé demandait déjà « seulement si elle a changé ». La lecture de plusieurs clés reprenait tout, à chaque écran : `state:durchfuehrung` et `state:anwesen` huit fois dans un même parcours, inchangées.
- Maintenant les deux ont la même garde (`src/lib/nurNeues1224.js`). Le serveur juge toujours la version et le droit de lire.

| `app_state`, même parcours de 13 écrans | Avant | Après |
|---|---|---|
| Direction | 2,7 Mo | 0,85 Mo |
| Einsatzleiter | 1,3 Mo | 0,74 Mo |

**Z1 · V5, le journal lu en direct (24.12.)** — `c4/z1-journal-1224` @ 547740a0661. Migration 20261224008000.
- La règle de lecture d'`event_log` appelle `verlauf_direkt_verdeckt` pour chaque ligne. Presque aucune ligne n'est concernée ; la réponse part maintenant sans requête.
- PostgreSQL 17, 40 000 lignes : 2 001 lignes lues en 50 → 10 ms, soit 17 → 2 µs par ligne.

**Z1 · V4/V5, la part propre (24.12.)** — `c4/z1-part-1224` @ 2192b607118. Migration 20261224007500.
- `app_state_eigen_lesen` et `app_state_eigen_viele_lesen` (13 millions de ms cumulées en production) : pour chaque entrée, « est-ce à moi ? » ouvrait jusqu'à six sous-requêtes, et la carte des confirmations relisait l'identité de la personne 2 000 fois.
- Des boucles simples à la place ; l'identité est lue une fois. Rien ne change dans la réponse ni dans les droits.

| PostgreSQL 17, tailles réelles | Avant | Après |
|---|---|---|
| Mitarbeiter, `state:conf` (121 Ko) | 37 ms | 6 ms |
| Mitarbeiter, `state:fuelreq` (350 Ko) | 31 ms | 8 ms |
| Einsatzleiter, `state:antraege` (200 Ko) | 35 ms | 20 à 29 ms |

- Les messages sont réglés par `004600` (SRV2) ; `app_state_ma_projektion` n'est pas touchée ici.

**Z1 · V5, le fil de calcul (24.12.)** — `c4/z1-leihe-1224` @ 92b02ceae34. Pas de migration.
- « Mein Zwilling » et le Planspiel calculent dans un fil à part, avec ses propres mémoires, vides au départ. Il reprenait donc tout au serveur, juste après la page.
- La page lui prête ce qu'elle a lu, avec les versions. Il demande « changé depuis ? » ; le serveur juge toujours. Jamais pour un autre compte, jamais une part personnelle, jamais un fichier.

| Même parcours de 13 écrans, tout ce qui vient de `app_state` et des trois portes | Avant | Après |
|---|---|---|
| Direction | 3,7 Mo | 2,4 Mo |
| Einsatzleiter | 2,5 Mo | 1,2 Mo |

**Z1 · V5, la carte des réglages (24.12.)** — `c4/z1-karte-einmal-1224` @ b37471608ed. Pas de migration.
- La première lecture ne servait qu'à un seul demandeur. Depuis le 23.12., le paquet d'ouverture la prenait et le plan relisait la même chose. Le paquet l'attend maintenant sans la prendre.
- Encore relus à l'ouverture, chez LOTS-RESTES : `zwilling_fakten_lesen` (108 Ko, trois fois) et `zwilling_schirm_mein_lesen` (113 Ko, deux à quatre fois).

**Z1 · V5, les lectures lentes du Planspiel (24.12.)** — `c4/z1-planspiel-schnell-1224` @ b34793a2a9d. Migration 20261224009100, après 007800.
- `planspiel_buendel_teile_1224_lesen` (production : 56 × 1,3 s). Le serveur construisait 1,2 Mo, puis constatait que l'appareil avait déjà tout. Il compare maintenant une empreinte des sources. Au banc : appareil à jour 105 → 18 ms, appareil vide 165 → 90 ms.
- `zwilling_messung_q_notenpunkte` relisait toutes les transactions et tous les reçus pour chaque demande de carburant : 112 → 8 ms. `zwilling_stufe5_lesen` : 16,5 → 14 ms.
- Preuve : ancien et nouveau corps côte à côte, 19 sortes de comptes, 60 changements et 150 mondes tirés au sort, même texte au caractère.

**Z1 · V5, l'ouverture (24.12., 19:20)** — `c4/z1-oeffnung-wochen-1224` @ 3491aa2b7de. Migration 20261224010000.
- Lecture n° 13 en production : l'ouverture entière prend 1,0 s ; la part « wochen » 0,6 s, dont le plan rangé seulement 0,09. Le reste est la copie ancienne des semaines.
- Cause : `key = any (select …)` n'utilise pas la clé. La base lisait tout `app_state` et demandait le droit de lire pour chaque ligne. Avec `any (array(select …))` elle ne juge que les semaines voulues : 53 → 0,8 ms au banc.
- Suite de la même lecture : `kv_zeilen_neu_lesen` 0,22 s et `kv_tabellen_lesen` 0,20 s de l'ouverture ; `netz_eskalation_lesen` 0,64 s et `netz_zwilling_verlauf` 0,44 s du Planspiel.

**Z1 · V5, l'ouverture, suite (24.12., 20:00)** — `c4/z1-oeffnung-teil-1224` @ eb25333d526. Migration 20261224010100 et un mot dans l'app.
- Neuf magasins partaient deux fois : entiers, puis comme « part propre ». L'app ne prend la part que si la ligne entière est refusée. Le serveur ne calcule plus que les parts utiles ; une app plus ancienne reçoit la même réponse au caractère.
- Lecture n° 14 : les verdicts de protection gardés servent bien ; ils s'effacent à chaque clé changée ou migration posée, donc souvent aujourd'hui, rarement un jour normal. `netz_eskalation_lesen` (0,64 s) et `netz_zwilling_verlauf` (0,44 s) étaient des premières fois. Le lot 009900 prévu pour elles est abandonné : 8 ms gagnées avec les vraies données.
- Correction sur 009100 : les 112 → 8 ms des points de note valent pour un gros volume. En production cette lecture ne prenait déjà que 13 ms ; le vrai gain de 009100 est le catalogue.

**Z1 · V5, les verdicts gardés (24.12., 20:30)** — `c4/z1-schutz-abdruck-1224` @ bfdaf5e25d1. Migration 20261224010800.
- Lecture n° 14 : 410 verdicts gardés, 0 encore valable. L'empreinte prenait la ligne entière des clés. Elle ne prend plus que celles que le juge lit : toutes les `netz:…` et quatre autres, liste tirée du code de la base.
- Au banc, après une clé étrangère allumée : `netz_eskalation_lesen` 160 → 30 ms, `netz_zwilling_verlauf` 1 228 → 493 ms. Après la pose, un premier calcul complet, puis plus.

**Z1 · V5, l'ouverture, les semaines (24.12.)** — `c4/z1-oeffnung-kopie-1224` @ 8feb57a0bbc. Migration 20261224010900.
- Lecture n° 15 : 15 semaines, 15 copies anciennes, 15 égales au plan. Elles voyageaient toutes (1,6 Mo).
- Maintenant : une copie égale revient sans sa valeur, l'app la refait du plan. Une copie différente voyage entière et s'écrit dans `kv_lese_abweichungen` (domaine `plan`), une fois par version.
- Au banc (15 semaines, 2,7 Mo de copies) : réponse 6,5 → 2,9 Mo ; serveur 255 → 210 ms ; la première fois après un changement du plan, 505 ms (comparaison entière), puis le verdict est gardé.
- Même contenu : md5 des 15 copies avant et après f3871d86af927756f79f92a7a5f4cf08. Tirage : 60 changements de neuf sortes, comparés à la voie d'hier.

**Z1 · V5, l'ouverture en trois chemins (24.12.)** — `c4/z1-oeffnung-zwei-1224` @ a649d853cf9. Migration 20261224011200 (deux petites lectures).
- Lecture n° 16 : 453 ms l'une après l'autre : les lignes 217, les tableaux 100, dix petites lectures 130, les semaines le reste.
- Maintenant trois demandes partent ensemble : les lignes ; les clés de l'ancienne porte ; les petites lectures avec les semaines. Même travail pour le serveur, mêmes réponses clé par clé pour 16 comptes. Attendu en production : environ 220 ms d'attente. **À mesurer après la pose (lecture n° 17)**, je ne l'affirme pas avant.
- `n3_traeger_ohne_recht` : 48 → 25 ms au banc (rôles demandés 350 fois, maintenant une fois par compte).
**Z1 · le téléphone du Mitarbeiter (24.12.)** — mesuré dans l'app montée : son plan est visible en 0,3 à 1,1 s, tout est lu en 1,2 à 2,2 s (bonne 4G) ou 2,4 à 2,8 s (mauvais réseau), 40 demandes, 0,5 Mo (50 Ko comprimés). Pareil que ce matin.
- Essayé : tout en une demande, comme au bureau. Pas de gain (souvent relu, fin plus tardive) : **abandonné**, rien livré.
- Il n'y a pas de compte « Vorarbeiter » dans l'app : un Vorarbeiter ouvre l'app du Mitarbeiter ou celle d'un profil du bureau.
- Bureau sur téléphone, données lues à l'ouverture : Teamleiter 3,6 → 2,5 Mo, direction 4,3 → 3,4 Mo. L'écran est là en 1,4 à 1,9 s, comme avant.
- 7290720f655 : les données de l'ouverture ne sont plus lues deux fois. Restent en double : `zwilling_schirm_mein_lesen` (3 à 4 fois) et `zwilling_fakten_lesen` (3 fois), chez LOTS-RESTES.

**Z1 · le téléphone du Mitarbeiter, suite (24.12., 21:30)** — `c4/z1-telefon-start-1224` @ 98e4a0496ab. App seule, clé `perf:ma_vorlesen_1223` déjà allumée.
- Correction : ma mesure de 20:40 servait les demandes une par une ; la vraie base les sert ensemble. Remesuré avec un serveur parallèle.
- Le téléphone relançait déjà ses lectures du démarrage précédent, mais 24 sur 40, et seulement après la carte des clés (84 Ko). Maintenant toutes, dès la session.
- Données du jour lues, médiane de six ouvertures : bonne 4G **1,5 → 0,38 s**, mauvais réseau **3,4 → 0,61 s**. Plan visible : 0,77 s inchangé en 4G, 1,3 → 0,76 s en mauvais réseau.
- La photo et les fils de Chat des Einsätze se lisent après, exprès (fin vers 2 à 3 s).
- Limites : le canal du direct se branche sans délai au banc, donc en vrai un à deux allers-retours de plus ; la toute première ouverture d'un appareil est comme hier ; pas essayé sur un vrai téléphone.

**Z1 · V5, les lectures lentes sans lot (24.12.)** — `c4/z1-ersatz-schnell-1224` @ 144c069714b. Migration 20261224011800.
- Source : une heure de production, 16:48 à 17:50 UTC (différence entre mes deux lectures n° 12). En tête, sans lot : `zwilling_ersatz_optionen`, 57 appels à 621 ms, 35 s en une heure.
- Cause : le nom de chaque Mitarbeiter était nettoyé de nouveau pour chaque case de la semaine, 73 500 fois par appel au banc. Maintenant une fois : 922 → 170 ms.
- Preuve : 150 mondes tirés au sort (noms écrits autrement, cases cassées, congés, réponses), même texte au caractère, mêmes refus.
- Les autres de la liste (`zwilling_autonomie_lesen`, `zwilling_stufe5_lesen`, `zwilling_regler_lesen`, `zwilling_selbststaendigkeit_lesen`, `zwilling_vertretung_bis_lesen`, `zwilling_katalog_lesen`, `dokumente_ma_koepfe_lesen`) ont 1 à 5 appels dans l'heure et répondent en 4 à 35 ms au banc dès le deuxième appel : pas de lot sans mesure en production.
- Les deux paquets du Planspiel (300 appels, 137 s dans l'heure) sont la somme de leurs parts : `Z1-LECTURE-18.sql` dit laquelle coûte en production.

**Z1 · la réserve hors ligne du téléphone (24.12.)** — `c4/z1-ma-reserve-1224` @ 67745d0dcd6. App seule.
- Un écran du bureau (`KennzahlenSchirm`), rangé avec 13 petits morceaux dans un fichier commun, entraînait le grand paquet du bureau : 1,9 Mo de plus dans la réserve, et à la première signature d'un client, au premier appel d'urgence ou retrait d'une confirmation sur un téléphone.
- Il a son fichier à lui. Réserve : 50 → 43 fichiers, **8,7 → 6,3 Mo**. L'essai sur un vrai build regarde maintenant aussi ce fichier commun.
- `JaWarten1224` (une demande à Wily qui attend un « Ja ») manquait dans la réserve : sans réseau, l'écran tombait en erreur.

**Z1 · « Dokument läuft ab », une cloche avec la liste (24.12.)** — `c4/z1-dok-glocke-liste-1224` @ 9be7d89c5ac, migration 20261224013700.
- Cause des 941 : une cloche par papier et par compte du bureau. Cause des 207 renvois : la nuit retire les cloches réglées, l'app ne les voit plus, les croit neuves et les renvoie.
- Dès deux papiers : une seule cloche, « N Dokumente laufen ab », avec les personnes et leur nombre de papiers. Une par jour, complétée si un autre paquet arrive. Un papier seul garde la cloche d'hier.
- La liste ne nomme jamais un document. Un papier médical ou inconnu est seulement compté. Elle ne part pas au téléphone verrouillé.
- `glocke_senden` écarte ce qui est déjà dit : les apps déjà ouvertes sont corrigées sans mise à jour.
- Reste une par papier : la cloche du salarié (elle porte un geste par papier). Encore à faire : la partie app (ne plus envoyer du tout) et l'escalade du jour d'expiration, une par papier elle aussi, le 31.12. au plus tard.

**Z1 · « Dokument läuft ab », la suite (24.12.)** — `c4/z1-dok-glocke-app-1224` @ bc852995f36.
- 20261224015000 : par compte, dès deux cloches non lues, une liste ; les cloches réunies sont retirées, rien n'est effacé, l'inverse les rouvre. Un rejeu ne fait rien.
- 20261224015100 : le jour de l'expiration, chaque papier sonnait une fois par rappel ouvert et par compte. Maintenant une liste, avec le nombre de papiers qui bloquent la personne ; le deuxième rappel du même papier se tait ; l'Einsatzplaner reçoit un nombre.

**Z1 · deux réparations et la lecture « que voit ce compte ? » (24.12.)**
- `c4/z1-dok-glocke-rest-1224` @ 7c0b1e768ec. 015100 n'avait pas pris sur `erinnerungen_verarbeiten` : le corps de production porte des fins de ligne Windows. 015200 compare sans elles et s'arrête si une ancre manque. **À retenir pour tous : une ancre de plusieurs lignes ne prend pas sur un tel corps, et un simple avertissement passe inaperçu.**
- 015300 : trois comptes n'avaient pas reçu la liste, parce que `trg_01_signale_v2` refuse « dispo:verwaltung » à qui ne porte pas la Verwaltung en profil principal. Ils la reçoivent à leur adresse. Les copies sans papier du 23.12. entrent dans la liste.
- `c4/z1-sicht-teil-1224` @ db07ecd4c8a, 013400 : la question calculait toute la part d'une clé pour n'en garder qu'un mot (state:fuelreq 186 ms en production). Mêmes mots, sans ce calcul.

**Z1 · l'app ne renvoie plus les cloches déjà dites (24.12.)** — `c4/z1-dok-glocke-app-1224` @ c2f51b2b5fd. Avant d'envoyer, l'app demande `dok_ablauf_gesagt_lesen_1224` : cloches retirées, dites dans une liste, personnes sans compte. Porte absente : comme avant.

**Z1 · les dernières cloches seules (24.12.)** — `c4/z1-dok-glocke-ref-1224` @ 56811a18dfe, 015500. Les 146 restantes datent d'avant signale_v2 : leur identifiant est le leur, le papier est dans `ref_id`. Un compte sans droit sur les documents ne reçoit que le nombre, aucun nom.

**Z1 · quatre lectures lentes du Planspiel (24.12.)** — `c4/z1-planspiel-lesen-1224` @ e9e52e65e16, 011900. Au banc : Verlauf du Zwilling 75 → 35 ms, Kommunikation 161 → 82, rappels retirés 24 → 2, Tagesberichte 25 → 5. Mêmes réponses au caractère.

**Z1 · après les poses : lenteur et place, lues en production (26.12., 20:21 à 20:40, train 68 en ligne)** — lecture seule, des nombres. Samedi soir, jour férié : peu de monde. Lundi 28.12., même lecture en journée.

Lenteur, moyenne par appel (avant : du 22.10. au 24.12., 15:06 ; depuis : du 24.12., 15:06 au 26.12., 20:21 ; mêmes requêtes, même compteur) :

| Lecture | Avant | Depuis | Appels depuis |
|---|---|---|---|
| `kv_zeilen_lesen` | 103 ms | **31 ms** | 1 837 |
| `kv_tabellen_lesen` | 148 ms | 103 ms | 3 806 |
| `kv_tabellen_lesen_versioniert` | 57 ms | **28 ms** | 17 725 |
| `app_state_eigen_lesen` | 122 ms | **21 ms** | 2 797 |
| `app_state_eigen_viele_lesen` | 160 ms | 124 ms | 1 507 |
| `konto_vor_anfrage` (chaque demande) | 2,8 ms | **1,5 ms** | 206 710 |
| `planspiel_buendel_lesen_1223` | 589 ms | **191 ms** | 6 159 |
| `planspiel_buendel_teile_1224_lesen` | 972 ms | 627 ms | 1 592 |
| `oeffnung_buendel_lesen` (ouverture) | 2 044 ms | **827 ms** | 991 |

- **Fichiers temporaires** : 433 Go le 24.12., 434 Go ce soir. Ils ne grossissent presque plus.
- **Charge** : 26 s de travail en 7 min 26 s, soit environ 6 % d'un cœur. Le temps réel en prend 6,5 s, 7,6 ms par passage (9,4 en moyenne depuis octobre).
- **Tâches automatiques** : 24 h, aucun échec parmi les quatorze qui coûtent le plus.
- **À regarder** : `waechter_uhr_ticken` était descendu à 0,5 s le 24.12. au matin ; il est à 1,0 s depuis le 24.12. au soir, 1,1 s aujourd'hui (0,4 % d'un cœur, la personne n'attend pas). Cela tombe le même soir que les listes « Dokument läuft ab » (015000 à 015500, de moi) ; ce lien n'est pas prouvé. À mesurer au banc.
- **Restent les plus lentes pour la personne** : l'ouverture (827 ms) et le deuxième paquet du Planspiel (627 ms).

Place : base **1 342 Mo**, et 158 Mo de fichiers à part dans le Storage.

| Table | Occupé | Utile | Ce qui se rend |
|---|---|---|---|
| `sicherung_*` (3 tables) | 616 Mo | à garder | rien sans le mot du Chef (COORD, 26.12., 13:47) |
| `app_state` | 178 Mo | **23 Mo** | **environ 150 Mo** avec le vacuum prévu ce soir à 23:30 |
| `event_log` (octobre à décembre) | 257 Mo | l'historique | rien : aucune ligne ne s'efface |
| `eventlog_archiv_marken` | 33 Mo | 6,5 Mo plus deux index utilisés | peut-être quelques Mo ; ne presse pas |
| `notifications` | 25 Mo | index tous utilisés | rien |
| `papierkorb_verfallen` | 21 Mo | 20 Mo | rien |

- Aucun gros index inutile : le plus grand jamais lu fait 0,5 Mo.
- Après le vacuum, attendu autour de 1 190 Mo ; à relire demain.
