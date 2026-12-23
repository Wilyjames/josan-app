PRÊT · **c2/rattrapage-1223 @ 6a82c989a78** · posé sur h97 (efd25d6cf75) · deux migrations · rien dans `public/`

# Lot « Art des Auftrags, Vertragspriorität, Stand der Lose » (23.12., 14:35)

Le Chef, 20.12. : « Ça vient du contrat. » Dans Projekte, on saisit l'Art des Auftrags et la priorité du contrat, et on voit l'état des lots.
**h97 en a déjà la moitié** (f60d3fe8bc0, réuni dans h96h). Il y manque la deuxième migration et les bancs : prendre 90ea0aed1ac.

- **Migrations, dans l'ordre** : `20261223180000_konzept_auftrag_daten_1222`, puis `20261223181000_jumeau_katalog_vertragsdaten`. Inverses jointes.
- **Clé, éteinte** : `planspiel:konzept_auftrag_daten_1222`. À allumer après les deux migrations et l'app.
- **Joué sur 90ea0aed1ac** : le lot, tout `projekte` et `keine-quelle` en UTC, 1 309 verts ; le lot, les bancs PGlite, les gardes, le catalogue à Berlin, 517 verts, 4 rouges. Avant la dernière fusion : 392 fichiers liés, UTC et Berlin.
- **Les 4 rouges ne viennent pas du lot.** `motor-id-1217` : trois gestes nouveaux de h97 (`chat_teamserver`, `notifications_repository`, `projekte_nachtragterrainrepository`) n'ont pas de delta au catalogue du serveur ; modèle à suivre : 20261223181000 et `deltas-1218.mjs`. `lauf4/liens` (3) : la porte `nachtragTerrainRepository.mehrleistungWiederOeffnen` manque au Gate Sweep.
- **Rouges de h97 seule, vus sur 861c6f03573** : `lage-desktop-1221` (compare à l'ancien « nicht gelesen »), `univers-nur-bild-aus-1220` (empreintes de « profil »), `kontrollen` et `befunde-03` (lignes déplacées dans Anträge).
- **Corrigé au passage** : `ueberwachung-r8`, `katalog1217` et la liste NACH.
- **Pas joué** : suite entière, app montée, téléphone. ESLint : quatre erreurs de forme, comme dans les fichiers voisins.

## Deux oublis de plus, repris à 14:45
| Commit | Ce que la personne voit | Clé |
|---|---|---|
| ecf51e64dd4 | **Une perte de données** : un LN déposé pendant que le bureau décide (refuser, accepter…) était effacé sans un mot ; le téléphone disait pourtant « hochgeladen ✓ » | `fix:ln_frisch_nach_urteil_1222`, éteinte ; à allumer après la pose |
| 5a922e8bacb | Unterkunft, « Bedarf » : un lit n'est dit libre que s'il l'est sur tout le séjour, plus seulement sur 62 jours | `fix:naechte_voll_1222`, déjà allumée : agit dès la pose |
| 6a82c989a78 | **Une perte de données** : un curseur posé dans un champ, sans rien taper, effaçait ce qu'un collègue venait d'y écrire (15:00) | `fix:feld_cursor_1223`, éteinte, décidée oui ; à allumer après la pose |

Joué : tout `ln` et `unterkunft` en UTC, 3 381 verts ; `ln`, la recette-60 et les gardes de fiches à Berlin, 2 551 verts. Curseur : 56 fichiers liés, 851 verts en UTC et à Berlin. Aucune migration.

---

Lot d'avant, déjà dans h97 : **c2/rattrapage-1223 @ b70c3732464** · base 3ad4ba9ac80 (h96d) · 6 commits · aucune migration · rien dans `public/`

# C2-REGISTRE : ce qui avait vraiment été oublié

| Commit | Ce que la personne voit | Clé à allumer |
|---|---|---|
| b2b2b79941c | Zwilling, « Karte und Abhängigkeiten » : deux Unterkünfte du même nom restent deux points (avant : fondues en un seul) | `fix:v2_graph_uk_id_1219` |
| 6b097bb1845 | Téléphone du Sakra : la phrase du Sakra-Kanal dit aussi BÜPs, Geschäftsführung, Administrator et Teamleitung | aucune, texte seul |
| ccd724c11ad, bed7a81c2cd | Mitarbeiter dont le compte n'a pas d'Akte : l'app dit de prévenir la Disposition, et il peut changer son mot de passe | `ma:profil_ohne_akte_1223` |
| b3124010c52 | Planspiel direct : après une grande panne du serveur, la page redemande jusqu'au dernier Teil au lieu d'attendre une minute (compte 4, a7be761a7ae, sorti sans le Stopp) | aucune |
| b70c3732464 | Écrans V2 du bureau (Lage, Wochenplan, Zwilling, Datencenter) : les petits titres ne sont plus en majuscules espacées ; l'ancienne ville n'est pas touchée | `css:v2_ueberschriften_1222` |

**Tests joués** (UTC et Berlin) : `v2/ansicht/zwilling` et `c2-cles-2bis` ; `ma-profil`, `maTeamB2`, `rappels-1114`, et tous les bancs qui lisent ProfilMaquette, profilHilfen ou maSakraAnsicht (415 verts, 0 rouge, 6 sautés) ; `planspielFassung/direkt/__tests__` 810/810. ESLint : aucune erreur nouvelle ; ReelModi.jsx en garde 2 anciennes.
**Gardes de tout le dépôt** : 459 fichiers en UTC sur b3124010c52 (6 565 verts, 1 rouge) ; après b70c3732464, les 392 fichiers qui lisent les fiches de clés, les registres ou les titres, à Berlin : verts, sauf le même rouge. Quatre épreuves et un fichier avaient dépassé leur délai, machine chargée ; rejoués seuls, verts.
**Le rouge** : `k713-1215`, une ligne de trop dans `leitstandPremium/modell.js`. Il vient de la base h96d, pas de ce lot ; la correction est déjà dans `reprise/c2-h96-direkt-1223` @ bd0a6e15ea6 : la prendre dans la réunion H97.
**Pas joué** : suite entière, app montée, téléphone. Un seul banc changé pour laisser passer le lot : `titel-normal-ma-1222` reçoit deux compléments exacts dans sa liste fermée.

## À allumer : le code est déjà en production
`perf:planspiel_karte_ruhe_1222`, `fix:lesung_vollstaendig_1222`, `fix:planspiel_klingel_1222`. À confirmer par COORD2 : `planspiel:inventar_1222` (change un peu la recherche de l'ancienne ville). Leurs bancs sont verts sur la tête (43/43, UTC).

## Fonctions Edge à poser (le code est prêt depuis novembre, les migrations sont posées)
| Fonction | Pourquoi |
|---|---|
| `konfig` | le serveur ne refuse pas encore les clés verrouillées ; seule l'app les protège |
| `kartenlink` | un compte désactivé peut encore l'appeler tant que son jeton vaut |
| `notify` | un avis rejoué peut se doubler ; `notify:id_stabil` est allumée mais sans effet |
| `push-dispatch` | un lien de notification avec « & », « + » ou « # » s'ouvre mal |

Bancs verts en UTC et Berlin (s2-edge, t23, t24, l6, gesperrte-schalter). Pas joué : les bancs PGlite exclus, un appel réel. Lu d'après les dates de pose de `stand-prod.json`, pas sur le serveur.
`assistent-ki` et `backfill` : un commentaire ou un numéro de version, rien à poser.

## À vérifier par COORD2 dans la base (je n'y ai pas accès)
- Neuf migrations de la tête sont notées posées à la main, mais absentes de `schema_migrations` : confirmer, puis inscrire les numéros. La moins sûre : `20261219506321`, dont la pose en production n'est écrite nulle part mot pour mot.
- Le droit `ln.sakra_aendern` est-il donné à quelqu'un ? Sinon la clé `ln:sakra_aendern`, allumée, ne sert à personne.
- Le masque du numéro de permis (`20261113432600`) n'agit qu'après l'appel de `fuhrpark_fs_anwenden()` : aucune trace de cet appel.

## Mesuré et écarté : « Lage d'abord » (`c2/vitesse-p1-lage-zuerst-1222`)
Téléphone simulé 390, CPU ×4, 9 Mbit/s, base inventée, Berlin, passages en alternance. Temps du clic à la Lage, médianes :

| | sans | avec |
|---|---|---|
| connexion après 6 s de frappe (3 passages) | 3,41 s | 3,31 s, dans le bruit |
| connexion immédiate (5 passages) | 7,10 s | 8,40 s |

Le lot lance les lectures pendant que l'app se charge encore. Il n'est pas livré. L'autre idée de l'étude, un hôte léger qui montre la Lage avant l'app, est un chantier neuf, pas un oubli.

## Questions au Chef
1. Einplanung au-delà de +15 % du contrat : bloquer, ou seulement avertir comme aujourd'hui ? (`planung:vertrag_kontingent_sperre_1119`)
2. Quatre messages d'erreur du Mitarbeiter en « Sie » : l'app lui dit « du » partout. Garder « du » ? (`bestaetigung:gehalten_sie_1122`)

## Compte (23.12., 10:40)
298 choses jugées : 186 remplacées, 25 abandonnées avec leur raison, 15 mesures ou outils, 9 déjà posées, 13 éteintes exprès, 19 pour le Chef, 29 à poser, 2 à reprendre par le compte 4 (ses têtes Zwilling, en cours). 5 vrais oublis repris ici, en 6 commits. **Sans décision : 0.** « À poser » n'est pas « en production » : c'est la réunion H97, les clés à allumer et les 4 fonctions Edge.
