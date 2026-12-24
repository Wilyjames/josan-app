# Z4-LOHN — la paie avec le jumeau (24.12)

Branche **`c4/h98-lohn-kette-1224` @ c3d2a8e18e6**, base `c4/h98-naechste-1224`, avec 23e5743e235 dedans. **PRÊT.** Aucune migration, aucune clé nouvelle.

## Clés (COORD2 seul allume)
1. `zwilling:lohn_kette_1223` : la feuille du Lohn-Monat. Éteinte : tout comme hier.
2. `vernetzung:wirkung_lohn_1217` : le Zwilling prépare les ordres. Ordre d'allumage et niveaux : `Z4-NIVEAUX.md`.

## Les faits de la paie
« Ja » = un ordre préparé par le Zwilling, exécuté après le Ja. « Écran » = la feuille ouvre le bon endroit, la personne y agit. Frist commune : le 15 du mois suivant ; après, l'étape « hängt ».

| Fait | Étape qui s'ouvre | Chez qui | Bouton | Ce qui la ferme |
|---|---|---|---|---|
| Freigabe | 7 Freigabe je Person | Lohn | Ja, pour toutes les personnes prêtes | chaque personne freigegeben |
| Rücknahme | 7 se rouvre, avec la raison (**nouveau**) | Lohn | Écran ; jamais dans un Ja groupé (**nouveau**) | nouvelle Freigabe |
| Korrektur après Freigabe | 7 se rouvre : « Lohn seit der Freigabe geändert » (**nouveau**) | Lohn | Ja | nouvelle Freigabe |
| Heures autres que le plan | « Stunden anders als geplant », tous les mois (**nouveau**) | Lohn, GF, Administrator | « n Schichten abrechnen » | l'Abrechnung de chaque Schicht |
| … puis à regarder | « Abgerechnete Stunden zum Ansehen » (**nouveau**) | GF, Administrator ; Teamleiter dans la Zeiterfassung | « Alle gesehen » | les trois regards |
| Vorschuss demandé | 4 Vorschuss | Lohn | Écran (Anträge) | accordé ou refusé |
| Vorschuss accordé | 4 Vorschuss | Lohn | Ja, à l'échéance | retenu dans le mois |
| Abzug (Kraftstoff, Fuhrpark) | 3 Abzüge | Lohn | Ja | confirmé ou refusé |
| Zuschlag ou Zulage douteux | 6 Prüfung | Lohn | Écran | l'Auffälligkeit disparaît |
| AZK | 5 Arbeitszeitkonto | Lohn | aucun : la règle réglée s'applique | la règle, ou la décision du Lohn |
| Stundensatz geändert | 7 se rouvre si le montant change ; mois clos : « seit dem Abschluss verändert » | Lohn | Ja ; mois clos : Écran | nouvelle Freigabe ; nouvelle Datei |
| Mois clos | 8 Monatsabschluss, puis 9 et 10 | Lohn | Écran | la clôture |
| DATEV-Export | 9 Export für DATEV | Lohn | Écran | le fichier créé |
| Abrechnung au Mitarbeiter | 10 Abrechnung an die Mitarbeiter | Lohn | Écran (téléverser) | une Abrechnung par personne |
| **Auszahlung** | **case vide dans la feuille** | Administrator | « Erledigt » dans l'Ablauf « Monatsabschluss Stunden und Lohn », étape 6, s'il a été démarré | cette étape |
| Dokument à signer | aucun document de paie à signer trouvé dans l'app | – | – | – |

## Reste à décider : l'Auszahlung
L'app ne garde nulle part « le salaire du mois est payé ». Il faut une place au serveur et un nom. Proposition : étape 11 « Auszahlung », l'Administrator confirme la date, comme dans l'Ablauf d'aujourd'hui. Je la programme dès que c'est dit ; elle demande une migration.

## Les 234 cas d'heures
- Dans la feuille du Lohn-Monat : par mois, puis Baustelle, Person ou Tag. La personne coche, dit la raison une fois, règle. Rien n'est coché d'avance.
- Une écriture et une trace par Schicht, par la porte d'aujourd'hui, mêmes droits. Mois clos : la GF seule, comme Nachtrag, avec sa raison.
- Aucun salaire ne bouge : on enregistre l'heure que la paie compte déjà. Les jours sous 8 heures (dès le 09.11) restent un par un, car là le montant changerait.
- Trois cloches par mois et par envoi, au lieu de trois par Schicht ; une par Mitarbeiter et par mois.
- Joué dans l'app montée, avec 180 cas inventés : 87 réglés d'un envoi, en 8 s sur la base d'essai (en production ce sera plus long : une écriture après l'autre).
- La page peut se fermer en route : les Schichten déjà réglées le restent, les autres restent ouvertes.

## Bancs
Lohn, Abschluss, Zeitbefund, planspielFassung/direkt : 6 088 verts, 0 rouge. Zwilling et Vernetzung : 3 rouges déjà connus (kette-v4, schutz-v3, zeigen sans navigateur). Joué à 360 clair et sombre et à 1440 ; 768 pas joué.
Fichiers d'autres fenêtres touchés, quelques lignes : `zeitbefund/repository.js` (`glocken: false`), `zeitbefund/maLohnSicht.js` (la cloche groupée).
