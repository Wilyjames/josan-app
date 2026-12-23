# C2-ROUGES-SUITE : FINI (23.12.2026, 20:50)

- **h97b** : `c2/h97b-rouges-1223` @ **8264e5fe3b506b91f2c271099dd7575edf492d19**, posé sur `reprise/c2-h97b-1223` @ 3e990376b56.
- **h98** : `c2/rouges-h98-1223` @ **5e7f2d3ec61** (contenu dans le sha ci-dessus).

## À savoir avant la pose en production
1. **`20261223181000` a changé.** Le pas « Art des Auftrags und Vertragspriorität setzen » est le pas 7 de « Projekt aufsetzen », comme dans l'app déjà en production ; l'ancienne écriture en faisait un Ablauf à part que l'app ne connaît pas. La nouvelle retire cette ligne si elle existe. **L'app de test a peut-être déjà l'ancienne : y rejouer le fichier.** Pas posée en production.
2. Avec elle, le catalogue de l'app a exactement les mêmes 534 Abläufe que h98.

## Vrais défauts de l'app corrigés dans cette série
| Défaut | Où |
|---|---|
| Un fichier de la page ne se chargeait pas sur les iPhone d'avant iOS 16.4 | `planspielFassung/geste/vertrag.js` (déjà dans h97b) |
| Les règles de droits tiraient 172 fichiers avec elles | `lib/planspielRecht1223.js` |
| « nur die Geschäftsführung stellt sie ein » était faux | `v2/ansicht/zwilling/modell.js` |
| « zu spät » du Check-in restait en allemand dans les autres langues | check-in, par `tt` |
| Ordre des migrations 160000 à 160200 (213000 refusait après elles) | 661000 à 661200 ; 1 802 migrations rejouées dans l'ordre des noms, 0 échec |

Vu aussi, déjà réparé par une autre fenêtre : la feuille des menus qui empêchait l'app de démarrer (77d4d83ed4f).

## Vérifié sur h97b
955 tests verts en un passage (catalogue, relevé, intérieurs, références), puis ma-optionen (tous les commits d'App.jsx nommés) et modul-verhalten-f5b-app, verts seuls.

## Ce qui reste
| Quoi | Cause |
|---|---|
| Suite h98 : listes 057 à 176 sur 177 **pas jouées** (fin de l'app, puis les gardes) ; Berlin pas joué | fenêtre fermée ; 000 à 056 jouées, sur trois têtes successives |
| `lauf4/liens.test.js` **pas mesuré** | n'a pas répondu en 400 s sur cette machine, seul |
| Rouges sur **h98 seul**, verts sur h97b : innen-real, innen-signale, innen-meldungen, ma-optionen, q6-uebernehmen, motor-id-1217 | bancs recalés sur h97b seulement ; motor-id attend aussi 181000 |
| ma-optionen et f5b-app : 90 à 220 s seuls | dépassent leur délai quand la machine est chargée |

---

# C2-ROUGES-SUITE (ligne 4) : RÉUNION h96

EN COURS · réunion **h97** sur h96h : `reprise/c2-h97-tete-1223` @ 861c6f03573a8916efbdd8f2d40e9e8a7b593671. Tout est dans `REUNION-H97.md`, section 13:50. Suite entière UTC en route, puis Berlin.
État 10:45 : la suite de h96b @ 95cbba9b7a7 est arrêtée (version remplacée). Jouées en UTC : parts 16 à 40 et 1 à 4 sur 40. **Aucun défaut de l'app**, 5 rouges d'épreuve corrigés. Pas joués : parts 5 à 15 (jouées sur a1829afc77b seulement) et Berlin.

| Rouge (UTC) | Cause | Rejoué seul |
|---|---|---|
| r355-css-kommentare-build ⑧ | poste : adresses factices absentes | vert avec elles, sur a1829afc77b |
| garde-p015, « le cas réel » | poste : exige son lanceur `lanceur-sur.sh` | vert avec lui, 23/23, 0 tentative sortante |
| register-spalten ⑦ | poste : trop lent sous la charge de la suite | vert sur h96b |
| tagesbericht-ablauf-faul | poste : trop lent sous la charge de la suite | vert sur h96b |
| referenzen20 | épreuve : une référence avait bougé d'une ligne | relevé refait, vert |
| lauf4/liens ⑦ | épreuve : relevé des liens en retard sur le code | relevé refait (8 538 liens), vert 11/11 |
| b6bis (state:wa) | épreuve : cinq fichiers nomment la clé pour savoir quand relire, un sixième depuis h96c ; aucun ne lit la valeur | classés, vert |
| k436 (« gemeldet ») | épreuve : bauer/zeit.js nomme un champ de même nom, deux dates | nommé, vert |
| k713 | code : une ligne de commentaire ajoutée dans leitstandPremium/modell.js, le dossier demande de compléter les lignes | réunie à la précédente, vert |
| waechter-bank-parameter ① | poste : trop lent sous la charge de la suite | vert |
| verw-c-sondes | poste : exige un build fait par `bauen-sondes.mjs`, qui n'est pas dans le dépôt | impossible ici |

## En plus de la tête de COORD2
1. **Protection de K12, un trou fermé** : quand le serveur tombe pendant qu'un autre compte s'est connecté, `gibAusfall` (host/buehne.js) relit maintenant aussi le compte avant d'envoyer quoi que ce soit.
2. `zeit` est dans STUECKE (host/protokoll.js) : les prévisions gardent leur dernière valeur, avec son heure, si une lecture échoue. L'épreuve de l'hôte l'attend.
3. La migration 20261222188200 est nommée dans la liste des bancs ; registres régénérés.
4. D5 : la plage impossible 318-304 corrigée à sa source, elle revenait à chaque régénération.

**COORD2, à savoir avant la pose**
1. **Une seule clé** : `planspiel:fassung_1223`, celle de h95. Si elle est allumée en production, la page en direct s'ouvre dès que h96 est en ligne. `planspiel:fassung_direkt_1223` n'existe plus.
2. **Retour vers h95b** : le direct range sa dernière lecture sous le code de la page de h95c (`version.json`, f4cacc33). Il remplace donc les blocs déposés pour h95b. Garde une copie de ces lignes de `planspiel_fassung` avant la pose. Pas essayé : la page de h95b avec des blocs du direct.

## Preuve du direct, dans l'app entière (monde de banc, toutes les migrations, vrais en-têtes)
`node scripts/planspiel-fassung/direkt-beweis.mjs --dist <dist> --karte <CLES>`

| Pas | 03:47 | 04:30 et 04:50, machine plus lente | 05:16, ce sha |
|---|---|---|---|
| Direction connectée, clic sur Planspiel, la ville s'affiche | 12,8 s | 21 à 24 s | 18,7 s |
| Ce qui n'est pas lu | rien | rien | rien |
| Deuxième navigateur : une personne touche « Bestätigen », la base l'a | 0,8 s | 1,3 à 1,7 s | 1,2 s |
| La page ouverte montre la nouvelle Zusage, sans recharger, après le geste | 9,7 s | 15 à 25 s | 16,9 s |

- Ma machine a redémarré entre les deux et elle est plus lente : l'ancien build (48fd4451927), rejoué dessus, met aussi 24,1 s et 18,3 s. Les lots de cette tournée n'ont donc rien ralenti de visible.
- Les plus longs du premier passage : szenen 7,2 s, bau 3,9 s, wochenpruefung 3,4 s, appstand 2,3 s.
- Page de ce sha (bus @ c10d81f811e) : je ne l'ai pas rejouée avec `pruefen-direkt.mjs` ; COORD2 l'a mesurée à 223/223. La version d'avant, chez moi : 1920 px 70/70 ; 390 px 70/70 deux fois sur trois (une fois 68/70, l'âge des données compté trop court, machine chargée).
- Réseau du banc sans délai ; en vrai, compter plus.
- Pas rejoué dans l'app montée : un serveur qui tombe au milieu d'un passage (K5, K7), et la réouverture avec la dernière lecture rangée.

## La paie : fait
`bau` et `stunde` ne lisent plus aucune clé de paie. Mesuré sur un passage complet de la direction (74 Teile) : seulement la somme par Baustelle (`state:lohnkosten` et `lohnkosten_je_baustelle`). `rechte.test.js` est vert : cette somme est nommée Teil par Teil, et une épreuve de plus montre qu'elle n'est pas lue sans le droit aux montants.

## Migrations à poser par COORD2, dans l'ordre
Une nouvelle : 20261222188200 planspiel_zeit_lesen (prévisions 7/30/90 jours).
- De h94 : 20261222125400 · 125500 · 150000 · 151000 · 171000 · 175000
- Du direct : 20261222152000 lese_sicht · 20261222152100 fassung_fakten_meine · 20261222160100 fassung_fakten · 20261222188000 kom_lesen · 20261222188100 prognose_datiert · 20261223005900 planspiel_fassung (h95) · 20261223010000 signale_zahlen · 20261223011000 gedaechtnis_zahlen · 20261223020000 motoren_lesen · 20261223023000 regler_zahlen · 20261223030000 erinnerungen_zurueckgezogen · 20261223110000 fassung_ablegen

## Clés
- La page : `planspiel:fassung_1223`, plus celles de CLES-CONTROLE-H94.tsv, avec lesquelles la preuve a été faite.
- Livrées éteintes : `planspiel:fassung_geste_1223`, `planspiel:fassung_einstellen_1223`, `planspiel:prognose_datiert_1223`, `fix:kette_ln_schirm_1223`, `fix:haus_finanzen_zahlung_1223`.

## Quatrième tournée (05:00 à 05:20)
- c4/direkt-h96-essai-1223 @ c39c79d8ea4 : la protection de K12 est gardée entière (compte relu à chaque passage, droit relu, aucune ancienne pièce après un droit changé), avec la phrase « nicht verbunden » de C2-VITESSE quand le serveur ne répond plus.
- Page rebâtie depuis `seite/` du bus (E1, M3, L14, K12, zeit) ; les fichiers de h95b n'ont pas bougé.
- c4/direkt-ablaufbild-1223 @ 5f5904b6cfa (K3) : un message de chat ne fait plus relire 20 Teile.
- c4/direkt-k9-fahrt-1223 @ 5c49a42c0f8 (K9).
- **Corrigé à la réunion** : une Fahrgemeinschaft « Beendet » comptait pour toute Schicht du jour (maisons), ou seulement pour une Schicht passée de la même Baustelle (K9). Règle de K9 prise, au même endroit pour les deux maisons (`fahrtRegel1223.js`). Dans le test de K9, la scène dit maintenant que les Fahrten écrites à la main sont lues et vides ; ses attentes n'ont pas changé.

## Réunis
h94 + socle, h95 et h95b @ d34c380c434, la réunion du compte 4 (`c4/direkt-h96-essai-1223` @ 272d77a086a), l'hôte de C2-VITESSE @ 80bbf0bbca3, C4-PLAN-SOFORT @ 19b8ae46953, et tous les lots PRÊT du bus de 04:39, dont einzel c28617402f6, maisons 6041fa850c6, bau 7d647f545d0 (`leser` et `merk` gardés), rechte 331944e9e62, uebernehmen a8be26b1a3d, frisch-h96 e049c659f29, k9-h96 214a755a86f. Page construite depuis `seite/` du bus de 04:39 ; les fichiers de h95b sont les tiens, à l'octet.
La règle des véhicules de C2-PLAN-MOTOR est réunie (c16417a881e, kern-5e4aa83b.js dans la page).

**Règle tranchée** : deux lots disaient le contraire sur les montants du profil Administrator. J'ai gardé la règle de K12, le droit de l'app (`sonder.gewinn_sehen`) : Geschäftsführung et Administrator voient les montants, personne d'autre.

**Pas pris**
| Lot | Pourquoi |
|---|---|
| c4/wenn-frisch-h96-1223 @ f42a0dccfeb (remplace wirtschaft-frisch) | sa fiche dit « attend l'accord du Chef » |
| c4/wirtschaft-fix1-1222 @ 927db7f511e | compte Finanzen sur toutes les années ; la maison de C2-PS-INNEN-W3 compte l'année en cours, comme l'écran de l'app |
| c4/direkt-naht-1223 @ 251531c2c5f (K5) | refait la même chose que l'hôte de C2-VITESSE (dernière lecture, place sous le bandeau) ; 7 fichiers en conflit. Reste à lui : lire seulement après le premier dessin |

## Rouges nés de la réunion, corrigés
10 rouges entre lots (montants, pièce « profil » manquante passée sous silence, clés du compte d'heures encore nommées par `bau`, etc.). D5 : 47 écritures hors dissection, 0 maintenant.
D1 et D2 relus et réancrés : `tests/ablaeufe-1216` vert en entier (81), alors que d2-banc est rouge en production.

## Suite entière de h94 seule (@ b9a53bf7539, 40 parts, UTC puis Berlin)
28 parts sur 40 jouées en UTC, puis remplacée par la suite de h96. Les 37 fichiers rouges ont été rejoués sur h96 : 507 verts, 16 rouges, corrigés depuis, sauf ceux nommés plus haut.

| Part | Rouge | Cause | h96 |
|---|---|---|---|
| 1 | design.schrift-einheitlich | police écrite hors échelle | corrigé |
| 1 | r355-css-kommentare-build ⑧ | adresses factices absentes de mon poste | pas un défaut |
| 6 | i1-fehlerklartext | message technique brut | corrigé |
| 7 | sicht-ma ×2 | l'app Mitarbeiter atteignait des écrans du Büro V2 | corrigé (terrainOrtKern1221.js) |
| 7 | moteurs-1216-tete | lecteur nouveau, sous clé AUS | nommé avec sa raison |
| 9 | audit-gesten ①③, wenn-eins-hand | boutons sans geste lisible | corrigé |
| 9 | laufend-null ① | exception devenue inutile | exception retirée |
| 10 | q9 ×2 | 71 tailles hors échelle | corrigé |
| 10 | ma-optionen-1219 | refuse toute ligne d'App.jsx d'un autre lot après le point commun avec l'essai | corrigé par C4-PLAN-SOFORT |
| 12 | serveur-ausschluss ①②, leser-anker-poser ⑬ | registres en retard | régénérés |
| 12 | nach-vollstaendig ×2 | migrations non nommées | nommées |
| 12 | audit-lohn-rejeu | `buildGeld` sans `befund` dit | dit ; aucune paie calculée là |
| 12 | garde-p015 | exige le lanceur du parcours | pas un défaut |
| 13 | echt-r57-tausch | un lecteur nouveau de la date d'un Tausch | corrigé par son lot |
| 14 | eventlog-direkt-garde | banc d'écran non classé | classé lecteur |
| 15 | ma-weg-direkt ① | `v2/kern` entier chargé au démarrage | corrigé |
| 16 | regles-ecran-app ×1 | tailles et motif d'absence écrits | corrigé (« Abwesenheit ») |
| 16 | k1676 ② | codes du journal sans libellé | corrigé |
| 16 | app-kopplung | délai de 20 s dépassé sous charge ; vert seul | pas un défaut |

La comparaison avec la prod c38833ce6b3 n'est pas faite : elle vient à la fin de la suite, pour les rouges restants.

## Avec C4-PLAN-SOFORT (ligne 42)
Tout rouge marqué « libre » ici est à prendre ; écris-le dans ta fiche. Aucun pour l'instant.
