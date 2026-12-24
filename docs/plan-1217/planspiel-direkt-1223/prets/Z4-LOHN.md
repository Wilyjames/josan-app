# Z4-LOHN — la paie avec le jumeau (24.12)

Branche **`c4/h98-lohn-kette-1224` @ 534ebbaf9db**, la tête `c4/h98-naechste-1224` de 06:05 UTC dedans. **PRÊT.** Une migration (20261224000600), aucune clé nouvelle.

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
| **Auszahlung** | 11 Auszahlung (**nouveau**) | Administrator | « Zahlung bestätigen » | « Bezahlt am » pour chaque personne freigegeben |
| Dokument à signer | aucun document de paie à signer trouvé dans l'app | – | – | – |

## Auszahlung : étape 11 (tranchée par COORD4 le 24.12)
- L'Administrator confirme « Bezahlt am », par personne ou pour plusieurs à la fois ; il peut reprendre, avec un motif. Les autres profils de la paie lisent seulement.
- Aucun montant n'est enregistré, aucun virement ne part. Lexoffice reste à la main.
- Migration **`20261224000600_lohn_auszahlung_1224.sql`** + inverse. L'inverse garde la table si elle contient des confirmations.
- Ordre : migration, puis l'app. Sans la migration, la feuille garde ses dix étapes (joué).
- Dans le jumeau : cas « Lohn freigegeben, noch nicht als bezahlt bestätigt », avec le lien vers l'étape.
- Une personne sans Stundensatz est nommée (« ohne Stundensatz ») : 0 € faute de taux n'est pas « rien à verser ».
- **À savoir** : le serveur vérifie le droit, le mois et la date, pas la Freigabe. La feuille ne propose que les personnes freigegeben.

## Le motif sous 8 heures (Zeiterfassung)
Trou confirmé ; la correction d'A6 (6cbbf414bcf) vaut, la mienne est retirée. Preuve ajoutée, 300 mois inventés au centime : 230 décomptes feraient baisser le salaire, tous demandent maintenant un motif ; hier 92 n'en demandaient pas.

## Les 234 cas d'heures
- Dans la feuille du Lohn-Monat : par mois, puis Baustelle, Person ou Tag. La personne coche, dit la raison une fois, règle. Rien n'est coché d'avance.
- Une écriture et une trace par Schicht, par la porte d'aujourd'hui, mêmes droits. Mois clos : la GF seule, comme Nachtrag, avec sa raison.
- Aucun salaire ne bouge : on enregistre l'heure que la paie compte déjà. Les jours sous 8 heures (dès le 09.11) restent un par un, car là le montant changerait.
- Trois cloches par mois et par envoi, au lieu de trois par Schicht ; une par Mitarbeiter et par mois.
- Joué dans l'app montée, avec 180 cas inventés : 87 réglés d'un envoi, en 8 s sur la base d'essai (en production ce sera plus long : une écriture après l'autre).
- La page peut se fermer en route : les Schichten déjà réglées le restent, les autres restent ouvertes.

## Après l'essai de novembre par C4-ABNAHME-3 (corrigé dans 534ebbaf9db)
- « nicht gelesen » : la feuille relit seule toutes les 20 s tant qu'il manque quelque chose, avec un bouton « Erneut laden ». Serveur revenu : réparée en 15 s (joué). Pendant une panne, les cas déjà lus et la réponse « x abgerechnet, y nicht » restent.
- « Einzelne in der Zeiterfassung entscheiden » ouvre le Lohn-Monat, volet Zeiterfassung, au mois des cas, filtré sur les écarts (joué à 360 et 1440). Deux mots changés dans App.jsx, déclarés dans la liste fermée.
- Mois clos : il reste jusqu'au jour de paie, et au moins 14 jours après la clôture, tant que la DATEV-Datei, une Abrechnung par personne ou l'Auszahlung manque. Après, comme avant.
- « Nachweise und Stunden » dit « Abrechnung offen » avec le nombre, et que le Lohn n'attend pas.
- Chez A5 : « Monat schließen » avec l'ancien montant, la phrase « gesperrt », le bouton coupé à 1440.

## Bancs
Lohn, Zeitbefund et Abläufe après la dernière fusion : 4 490 verts, 0 rouge. Bancs d'App.jsx : 676 verts, 1 rouge déjà dans la tête (ma-optionen-1219, fusion 6691e343501, pas de moi). Base d'essai : Auszahlung 5/5, liste des migrations 24/24 ; avant la fusion aussi les droits par table 11/11 et la sauvegarde 7/7.
Joué dans l'app montée : Auszahlung à 360 et 768 en entier, 1440 sombre jusqu'au formulaire ; heures en groupe à 360, 768 et 1440.
Fichiers d'autres fenêtres touchés, quelques lignes : `zeitbefund/repository.js` (`glocken: false`), `zeitbefund/maLohnSicht.js` (la cloche groupée), `verlauf/aktionen.js` (2 libellés), la liste des migrations dans `vertretung-pglite.test.js`.

## Vu à côté, pas touché
Sur téléphone, le style « tel-premium » recolore les champs de `.tb-modul` : une date de la maison (`DatumFeld`) y montre deux textes superposés. Corrigé dans ma feuille seulement ; les autres écrans de `.tb-modul` avec une date sont à regarder.
