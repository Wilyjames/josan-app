# Les 26 décisions du 05.09.2026 (matin, ~05 h 40)

Questions laissées à Wilfrid par les correcteurs des deux vagues de scénarios terrain (04→05.09 et remesure du 05.09), posées en QCM avec les chiffres, tranchées en bloc. « (reco) » = la recommandation de la session a été suivie ; « ≠ reco » = Wilfrid a tranché autrement — c'est sa règle qui vaut.

## A. Argent

| # | Sujet | Décision |
|---|---|---|
| 1 | DATEV et Freigabe (S24/S30) | **Filtrer sur la Freigabe** : une ligne non freigegeben ne sort pas, et le fichier le dit. (reco) |
| 2 | Lohnart 2000 unique au DATEV (S30) | **Une ligne**, doctrine n°113 tient ; le cahier se corrige. (reco) |
| 3 | Règle de Zuschlag sans date (S13) | **Champ « gültig ab » par règle** — chantier ; un mois clos garde ses valeurs. (reco) |
| 4 | Arrondi Statistik ≠ paie (S09) | **La Statistik agrège comme la paie** (par ligne de Lohnart, par mois — n°230). (reco) |
| 5 | Position de la pause (S09) | **La durée seule**, prorata ; le cahier se corrige. (reco) |
| 6 | Retenue pour matériel perdu (S43) | **Non** — pas de retenue automatique ; un Verlust se constate, la retenue exige un accord écrit hors app. (reco) |
| 7 | Écart de 12,57 € sur un Beleg (S51) | **Garder le Kraftstoff-Konto, l'afficher aussi dans Rückzahlungen.** (reco) |
| 8 | Départs d'avant le registre (S15) | **Non**, le registre des Austritte vaut à partir du 04.09 ; on ne rejoue pas les DATEV passés. (reco) |
| 9 | Fenêtre anti-doublon des Vorschüsse (S10) | **Un par jour** (VORSCHUSS_WIEDERHOLUNG_MS → 24 h). (reco) |
| 10 | Cloche à l'export de paie (S14) | **Chefin + Lohn, à la clôture du mois seulement** : « September : 2 Dateien, 7 Personen ». (reco) |
| 11 | Kraftstoff-Anfrage sur véhicule sans TÜV (S44/S50) | **REFUSER la demande à la porte, avec motif.** ≠ reco — Q27 (« signaler sans refuser ») reste vraie pour les surfaces comptables, mais une Anfrage de carburant sur un véhicule sans TÜV est rejetée. |
| 12 | Trajet annoncé d'une Fahrgemeinschaft (S47) | **Depuis le départ réel du conducteur** (95,6 km), détour compté et affiché. (reco) |

## B. Règles de fond et droits

| # | Sujet | Décision |
|---|---|---|
| 13 | Régime documentaire `auch_fehlend` | **GARDER `auch_fehlend`.** ≠ reco — un dossier incomplet bloque planification et paie ; les documents des 66 vont être chargés. Conséquence pour l'instrument : les sondes Lohn qui supposent `nur_abgelaufen` (lohn-a1, absenzen, buerolohn) doivent donner à leurs témoins les documents Pflicht, ou se déclarer SANS MESURE avec le motif. |
| 14 | Qui décide un Urlaub (S25/S36) | **n°96 tient** : GF ou Teamleiter (master en secours) ; l'Einsatzleitung ne décide que la Krankmeldung. (reco) |
| 15 | Antrag qui chevauche un congé approuvé (S36) | **Rückfrage** : décision suspendue, l'homme est interrogé. (reco) |
| 16 | Réouverture d'un mois clos (S13) | **La matrice** (master, chefin, lohn), réglable par la GF. (reco) |
| 17 | S83 — droit « colonne Material du plan » | **Non**, un seul droit `material` ; le cahier se corrige. (reco) |
| 18 | Pièce d'un Aushang retiré par material/unterkunft/projektmanager (S72) | **Non** — seul « Dateien & Postfach » archive ; le retrait est tracé. (reco) |
| 19 | Gruppenschulung « à venir » (S23) | **Elle compte pour toute l'équipe nommée** ; le banc r07-a12 s'adapte. (reco) |
| 20 | Ponctualité (S65) | **Proposition puis décision humaine.** ≠ reco — `puenktlichkeit` quitte AUTO_QUELLEN : le retard mesuré au check-in devient une proposition d'événement, la note ne bouge qu'après un OK humain, comme la Schuldfrage. |
| 21 | Richtigstellung (S18) | **Garder les deux** : « Was ist richtig ? » facultatif, journal corrigeable à tout âge. (reco) |
| 22 | Deux Fristen (S64) | **L'acceptée** est opposable aux compteurs et au tri. (reco) |
| 23 | Cloches dans la langue de l'homme (S45/S47) | **Oui, mais après cette phase** — chantier de maison (titre + texte par clefs, traduits à la lecture). (reco) |
| 24 | Backup et droit à l'effacement (S39) | **L'accepter et l'écrire** : une restauration est un retour dans le temps, la purge se rejoue après. (reco) |
| 25 | Semaine courante absente du plan (S99/S100) | **Créer la semaine courante et y sauter.** (reco) |

## C. Vocabulaire du cahier ≠ maison

| # | Sujet | Décision |
|---|---|---|
| 26a | Statuts `beantragt → genehmigt → abgezogen`, `beantragt` après la Zusage (S10, S28/S29) | **La maison** ; le cahier se corrige, aucun code ne bouge. (reco) |
| 26b | Numéro de cas lisible « K-2026-09-014 » (S12) | **Oui, construire** : compteur par mois, champ neuf, reprise des cas existants. (reco) |
| 26c | « abgelaufen seit 30.06.2026 » (S45), « vorläufig » (S12), alias `lohnklaerung_freigegeben` (S24), « Rest 15 → 10 » (S25) | **La maison partout, sauf la date en clair** : `fuehrerscheinSperrText` dit « abgelaufen seit 30.06.2026 » (quatre portes) ; le reste se corrige dans le cahier. (reco) |

## D. Gestes de Wilfrid (le classifieur les refuse à la session)

27. `node scripts/v10/balayage/zeugen-wiederherstellen.mjs --sol --anwenden` — taux canoniques des témoins R01, salissure « 150 SA » retirée de P-R01-GERING36.
28. `npx supabase functions deploy admin-accounts` — la fonction répond 401 au master (S32).
29. Une soirée où la base d'exploitation est libérée pour les gestes globaux jamais joués : Demo globale, Werksreset, restauration de photo (S15, S39, S90–S96, S100).

## Ce qui en découle pour la session

Câblage à faire (par territoires disjoints, après le déploiement de la nuit) : 1, 3, 4, 7, 9, 10, 11, 15, 19, 20, 22, 25, 26b, 26c-date ; corrections du cahier SZENARIEN-100-TERRAIN.md : 2, 5, 14, 16, 17, 26a, 26c ; doctrine à écrire : 24 ; instrument : 13 (sondes Lohn et documents Pflicht des témoins) ; plus tard : 23.

## Les quatre décisions du 05.09 (16 h), suite de la phase 2

| # | Sujet | Décision |
|---|---|---|
| 27 | Les quatre autres portes d'export de la paie (CSV du mois, PDF, Excel, Verlauf-MA) — S24 | **Filtrer sur la Freigabe ET recalculer la ligne « Summe »** sur les seuls hommes retenus ; le fichier porte la mention « teilweise — N von M freigegeben ». Le DATEV (décision 1) reste filtré de la même façon. |
| 28 | Aucun dépôt des fichiers de paie sortis — S14 | **Construire le dépôt** : chaque export s'enregistre comme pièce (mois, type, auteur, horodatage, empreinte) dans le Datencenter ; un second export du même mois **remplace** le premier et le dit. La cloche compte alors ce que la maison garde, plus ce que le journal a vu partir. |
| 29 | La cloche de clôture compte 7 personnes, le Büro a sa propre clôture — S14 / décision 10 | **Deux cloches séparées** : une à la clôture chantier, une à la clôture Büro, chacune avec son compte. Aucune fusion, aucun geste lié. |
| 30 | `lohnartKollisionen` crie « Nummer doppelt vergeben » sur deux versions datées d'une même règle — décision 3 | **Ne comparer que les règles qui se chevauchent dans le temps** : deux versions datées ne sont pas un doublon ; le jeton ambre ne paraît que si deux règles actives le même jour portent le même numéro. |

Restent quatre chantiers, sans décision à prendre : S77 (les pièces d'un chantier supprimé passent `archiviert` au Datencenter), la cloche `material` de la cascade (aujourd'hui purgée dans la même passe), l'atomicité de la cascade en cas de coupure réseau, et S62 (« Erinnern » vers le bureau — une signature de bureau se range sous `d:<slug>`, pas `ma:<id>`).

## Décision 31 du 05.09 (23 h 20) — le VMA

| # | Sujet | Décision |
|---|---|---|
| 31 | VMA (Verpflegungsmehraufwand, 14 € par jour à partir de 8 h nettes en déplacement) — Befund LNS-005 du test allégé : imprimé sur six Nachweise dans « Lohnkosten-Gesamt », versé par aucune porte | **B — Josan ne paie pas le VMA.** Le Nachweis ne l'affiche plus comme un montant versé : il reste une ligne d'information (« VMA — Hinweis, nicht ausgezahlt »), exclue de « Lohnkosten-Gesamt ». Un **réglage** `vma.modus` existe dans les Konditionen de la paie (défaut `hinweis` = B ; `auszahlung` = A : Lohnart steuerfrei, DATEV, Auszahlung, Statistik), avec « gültig ab », trace et cloche — un mois clos garde son régime ; rien ne change sans un geste humain de la GF ou du Lohn. |
