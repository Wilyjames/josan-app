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

**MA-2 · S2 et F3 (24.12, 15:20)** — les douze fonctions Edge, branche `c4/edge-audit-1224` @ 45b1f569c03, sur zug17-stand-1440. Migration 20261224005000 et son inverse.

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
