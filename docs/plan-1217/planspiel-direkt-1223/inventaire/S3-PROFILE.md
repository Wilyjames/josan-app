# S3-PROFILE : les seize profils, matin et soir (V5 §4.3, §5). État lu dans le code le 23.12.2026

Base : `c8df5beecde`. Lots 1 à 6 : `c4/smart-josan-profile-1223` @ 804b52e078b, clé `josan:zwilling_eins_1223` (éteinte).
**FAIT** = la ligne est à l'écran avec la clé AN, prouvée par `src/modules/smart/profil/__tests__/` (composants montés, données inventées). Depuis le lot 3, vu aussi dans l'app montée avec les clés de production (base inventée). MANQUE = n'y est pas.

## Avant ce lot (la base)
- La Lage de bureau montrait UNE tâche (« Heute zuerst », `smart/morgenAbend.js`), et le soir trois comptes d'ordres. Rien sur le métier.
- `lib/assistent/morgen.js` déclare Fuhrpark, Statistiker et Projektmanager « ohne Quelle » : c'était devenu faux, les règles existent depuis (TÜV, Führerschein, Fahrzeug-Bedarf, LV-Alarm, Stunden ohne LV).
- Mitarbeiter : le matin existait dans Heute (`LageMitarbeiter.jsx`), pas le soir.

## Par profil
| Profil | FAIT (matin) | FAIT (soir) | MANQUE encore du §5 |
|---|---|---|---|
| Mitarbeiter | Existait : Schicht, à confirmer, à signer | Demain : heure, lieu, Treffpunkt ou son absence, ce qui reste à faire ; matin et soir : ce qui a changé, avant et maintenant | rien |
| Einsatzleitung | Posten 72 h, non confirmés 24 h, repos trop court, Schicht sans heure, problème, Tausch, absences, Material/lit/trajet, chaînes, leçon du chantier | Non confirmés, Posten, demain | rien |
| Teamleiter | À décider, Aufgaben sans responsable, en retard, Durchführung ouverte, écarts, Audit-Probe, leçons | Durchführung, Posten, demain | Ordres « Audit-Probe » et « Lektion » : leur écran `qmcockpit` ne lui est pas ouvert (droit d'aujourd'hui) ; deux autres ordres à la place |
| Geschäftsführung | À trancher, équipes du jour, Posten, factures manquantes et en retard, LN, Lose au bord, variantes | Posten, demain | La marge des Aufträge. « Ce que Josan a évité » est plus bas dans la même Lage (Bilanz) |
| Lohnbuchhaltung | Ce qui bloque le mois, écarts et décomptes (compte seul), Durchführung, Belege, absences | Durchführung, Belege | Les deux paies côte à côte : pas fait exprès, le mandat interdit de lire ou de montrer la paie d'une personne |
| Verwaltung | Non planifiables, Nachweise, Anträge, Unfallanzeige, nouvelles personnes, documents | Anträge, non planifiables | Échéances : passé ou aujourd'hui, 7 jours, plus tard sont séparés, avec le nombre de Schichten touchées. Elles ne sont pas nommées une par une |
| Materialwirtschaft | Sorties du jour, pas prêt / nicht erhalten, retours, stock bas, besoin de la semaine suivante lu dans le Wochenplan | Sorties de demain, retours | Un Auftrag qui n'est pas encore dans le Wochenplan |
| Fuhrpark | Bedarf, double affectation, TÜV, permis, protocoles, véhicules libres | Bedarf, protocoles, libres demain | rien |
| Kraftstoff | Demandes urgentes, demandes, Belege, comptes en négatif (nom, jamais le montant) | Urgentes, Belege | « Une Schicht, un Tankgeld » et Belege en double : FAIT. Les écarts de consommation manquent |
| Unterkunft | Lit manquant, entrées et sorties, lits libres | Les mêmes pour demain | Candidats sans décision et cas non jugeables : FAIT |
| Fahrgemeinschaft | Trajets à revoir, sans trajet inscrit, départs | Sans trajet et départs de demain | rien |
| Statistiker | Coûts sans Baustelle, heures sans LV, équipes | Coûts, demain | Befunde ouverts : FAIT. Manquent l'écart Plan/Ist et les comparaisons prêtes ; ordre « Tabelle » : `berichte` ne lui est pas ouvert |
| LN-Management | Manquants, refusés, Rücklauf, scans, signature, factures | Manquants, demain | Leçons du client : FAIT. Vorlagen par client manquent |
| Projektmanager | LV-Alarm, Lose, Nachträge à déposer et chez le client, heures sans LV, variantes, chaînes, Audit-Probe | Nachträge, demain | Soll/Ist par Los : FAIT (le calcul de la tuile LV du GF ; la page du projet compte en plus les LN envoyés, les deux chiffres peuvent différer) |
| Qualitätsmanagement | Mesures en retard, efficacité, à évaluer, contrôles, Nachweise, Audit-Probe | Mesures, demain | DB-Erklärung : je n'ai trouvé aucun registre de cette déclaration dans l'app, donc pas de ligne |
| Administrator | Droits manquants, blocages, erreurs de CET appareil, fiches doubles, documents, Posten | Erreurs, Posten, demain | Changements depuis hier : FAIT. Manquent les invitations et la santé du serveur |

## Commun
- FAIT : trois ordres par profil, pris dans le catalogue, l'assistant s'ouvre avec la phrase (rien ne part). « nicht gelesen » nommé quand un magasin est tombé. Une règle dont la clé est éteinte n'a pas de ligne.
- FAIT (lot 2) : la liste commune de Z0, sa première chose en tête, jamais répétée.
- Langues : l'app est en allemand seulement (`src/i18n.js`, décision WP4). Rien à traduire.
- « Heute erledigt » : les Aufgaben et les ordres à Josan ; en plus, pour Material, Fuhrpark et Kraftstoff, les gestes du jour de leur écran. Les autres métiers : pas encore.
