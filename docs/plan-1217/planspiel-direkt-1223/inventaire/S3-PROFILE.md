# S3-PROFILE : les seize profils, matin et soir (V5 §4.3, §5). État lu dans le code le 23.12.2026

Base : `c8df5beecde`. Lot 1 : `c4/smart-josan-profile-1223` @ 019aaa49c8c, clé `josan:zwilling_eins_1223` (éteinte).
**FAIT** = la ligne est à l'écran avec la clé AN, prouvée par `src/modules/smart/profil/__tests__/` (composants montés, données inventées). **Pas encore essayé dans l'app montée avec les clés de production.** MANQUE = n'y est pas.

## Avant ce lot (la base)
- La Lage de bureau montrait UNE tâche (« Heute zuerst », `smart/morgenAbend.js`), et le soir trois comptes d'ordres. Rien sur le métier.
- `lib/assistent/morgen.js` déclare Fuhrpark, Statistiker et Projektmanager « ohne Quelle » : c'était devenu faux, les règles existent depuis (TÜV, Führerschein, Fahrzeug-Bedarf, LV-Alarm, Stunden ohne LV).
- Mitarbeiter : le matin existait dans Heute (`LageMitarbeiter.jsx`), pas le soir.

## Par profil
| Profil | FAIT (matin) | FAIT (soir) | MANQUE encore du §5 |
|---|---|---|---|
| Mitarbeiter | Existait : Schicht, à confirmer, à signer | Demain : heure, lieu, Treffpunkt ou son absence, ce qui reste à faire | « Ce qui a changé » nommé (aujourd'hui un compte) |
| Einsatzleitung | Posten 72 h, non confirmés 24 h, repos trop court, Schicht sans heure, problème, Tausch, absences, Material/lit/trajet, chaînes | Non confirmés, Posten, demain | Leçon du chantier |
| Teamleiter | À décider, Aufgaben sans responsable, en retard, Durchführung ouverte, écarts, Audit-Probe | Durchführung, Posten, demain | Ordres « Audit-Probe » et « Lektion » : leur écran `qmcockpit` ne lui est pas ouvert (droit d'aujourd'hui) ; deux autres ordres à la place |
| Geschäftsführung | À trancher, équipes du jour, Posten, factures manquantes et en retard, LN, Lose au bord, variantes | Posten, demain | La marge des Aufträge. « Ce que Josan a évité » est plus bas dans la même Lage (Bilanz) |
| Lohnbuchhaltung | Ce qui bloque le mois, écarts et décomptes (compte seul), Durchführung, Belege, absences | Durchführung, Belege | Les deux paies côte à côte |
| Verwaltung | Non planifiables, Nachweise, Anträge, Unfallanzeige, nouvelles personnes, documents | Anträge, non planifiables | Échéances séparées à 30, 7 et 0 jours |
| Materialwirtschaft | Sorties du jour, pas prêt / nicht erhalten, retours, stock bas | Sorties de demain, retours | Besoins des nouveaux Aufträge |
| Fuhrpark | Bedarf, double affectation, TÜV, permis, protocoles, véhicules libres | Bedarf, protocoles, libres demain | rien |
| Kraftstoff | Demandes urgentes, demandes, Belege, comptes en négatif (nom, jamais le montant) | Urgentes, Belege | Règle du Tankgeld, anomalies |
| Unterkunft | Lit manquant, entrées et sorties, lits libres | Les mêmes pour demain | Décisions préparées, cas non jugeables |
| Fahrgemeinschaft | Trajets à revoir, sans trajet inscrit, départs | Sans trajet et départs de demain | rien |
| Statistiker | Coûts sans Baustelle, heures sans LV, équipes | Coûts, demain | Écart Plan/Ist, anomalies, comparaisons ; ordre « Tabelle » : `berichte` ne lui est pas ouvert |
| LN-Management | Manquants, refusés, Rücklauf, scans, signature, factures | Manquants, demain | Vorlagen et leçons par client |
| Projektmanager | LV-Alarm, Lose, Nachträge à déposer et chez le client, heures sans LV, variantes, chaînes, Audit-Probe | Nachträge, demain | Soll/Ist par chantier |
| Qualitätsmanagement | Mesures en retard, efficacité, à évaluer, contrôles, Nachweise, Audit-Probe | Mesures, demain | DB-Erklärung |
| Administrator | Droits manquants, blocages, erreurs de CET appareil, fiches doubles, documents, Posten | Erreurs, Posten, demain | Changements depuis hier, invitations, santé du serveur |

## Commun
- FAIT : trois ordres par profil, pris dans le catalogue, l'assistant s'ouvre avec la phrase (rien ne part). « nicht gelesen » nommé quand un magasin est tombé. Une règle dont la clé est éteinte n'a pas de ligne.
- MANQUE : la liste commune de Z0. La place est prête (`profilTag(…, { liste })`, essayée avec un exemple) ; `kern/liste.js` n'est pas encore poussé.
- MANQUE : les phrases nouvelles sont en allemand seulement (six langues : surtout pour le Mitarbeiter).
- « Heute erledigt » lit les Aufgaben et les ordres à Josan ; un geste fait ailleurs (un LN classé) n'y est pas encore.
