FINI · **c2/rattrapage-1223 @ f7a83dfb2cd43fcfd28c04daf893ef00d1ddab41** · h97b, posée sur h98 (d585120c16f) · 19:35

# h97b : la réunion du compte 2, prête à poser

Les lots pris et les conflits : `REUNION-H97.md`, section « 19:15, C2-REGISTRE ». La page `public/planspiel-fassung` est celle de h98 : à refaire depuis cet arbre.

**Migrations, dans l'ordre** (toutes ont leur inverse). D'abord celles de h98, 200000 à 213000 comprises.
1. 20261222180700 : attend le mot de COORD4.
2. 140000, 141000, 142000, 143000, 143100, 143200, 144000, 144100, 144200, 145000 (145000 rend 631000 sans effet : sans danger).
3. 147000, 147100, 147200, 147300, 147400, 147500, 147600, 147700, 147800, 147900. **147600 a changé après la préproduction** (un nom de plus) : la rejouer là-bas.
4. 150000, 150100, 150200, 150400, 150500, 150600, 150700, 150800. 150300 après l'app. 150100 se rejoue après 147900 là où elle est entrée avant.
5. 152000, 152100, 154000, 156000, 158000, 158100, 158200, 158300, 158400.
6. 181000, 654000, 655000, 656000, 657000.
7. 149100 puis 659100 (après 621000) : leur code est déjà en production avec h98, mais elles n'y sont pas posées (état lu à 18:55).
8. **661000, 661100, 661200** (hier 160000, 160100, 160200 : même contenu, textes « Leitwerk »), toujours après 213000, puis **662000 en dernier**. En préproduction, 160000 à 160200 sont déjà là : rejouer 661000 et 661100 pour les nouveaux textes, et inscrire les trois numéros.
Edge : `ln-mail` change aussi, à poser après 150200.

**Rouges qui restent :**
| Banc | De qui | Cause |
|---|---|---|
| `start-ma-leicht-1223` | vieux (h98 aussi) | la réserve hors ligne du Mitarbeiter contient un gros morceau du bureau ; compte 4 |
| `entlasten-1215` | vieux (h98a aussi) | MaKopfTor.jsx a 7 lignes de plus que sa base |
| `ma-optionen-1219` ④ | vieux (h98 aussi) | sa liste de commits d'App.jsx ne connaît pas les réunions |
| `hint-err-warn-paie-chromium` ⑥, 2 épreuves | vieux (h98 aussi) | AbwesenheitenView a changé depuis sa base ; aucun calcul de paie relu ici |
| `ma-karten-1222` ④, `titel-normal-ma-1222` ③ | vieux (h98a aussi) | même cause : MaKopfTor.jsx |
| `ma-telefon-netz-zurueck-1223` ② | vieux (h98a aussi) | le banc lui-même tombe (`useRef` de null) ; pas cherché plus loin |
| `wochen-vorrat` ⑤ | de nous, durée seulement | dépasse son délai de 20 s ; vert avec un délai plus long ; h98 tient encore dans les 20 s |

**Clés, après la pose :** oui pour `fix:aufgabe_wer_kann_1223`, `zuordnung:suchen_server_1223`, `zwilling:auftrag_klartext_1223`, `fix:profilziel_wirkt_1223`, `fix:hausregeln_wirken_1223`, `fix:stufe_loesen_1223` (après 150800). Attendre : `zwilling:meldungen_ablegen_1223` (après 147800 et une nouvelle lecture), `zwilling:ja_nur_zustaendige_1223` (après avoir compté en production), `verlauf:personendaten_ohne_wert_1223` (mot de COORD4). À décider par COORD2 : `nav:mitte_je_profil_1223`.

**Registre :** plus rien sans décision, sauf les migrations 149100 et 659100, à poser. Cinq oubliés sont chez le compte 4, écrits dans `COORD4.md`.

---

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
