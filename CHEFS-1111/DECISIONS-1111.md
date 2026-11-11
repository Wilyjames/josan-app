# DÉCISIONS TRANCHÉES PAR LE COORDINATEUR — 11.11 00:25Z
Ordre de Wilfrid (11.11 ~00:22Z) : « Sur chaque décision ouverte, tu dois trancher. Sur tout questionnement, tu dois trancher. »
Tout est donc tranché ci-dessous. RÈGLE GÉNÉRALE pour toute question future : la fenêtre applique sa propre recommandation la plus prudente et continue ; ce qui RÉDUIT ce qu'un profil voit ou peut faire, ou CHANGE un calcul de paie, se livre derrière un interrupteur AUS (code prêt, rien ne change en prod).
RESTENT DES GESTES DE WILFRID (règles permanentes, ce ne sont pas des décisions de conception) : poser une migration en PROD (sa phrase « pose <numéro> en prod »), basculer un interrupteur en PROD, supprimer ou réécrire des données existantes.

| n° | Sujet | Tranché |
|---|---|---|
| 1 | Wirtschaftsbuch = Kosten de l'écran Kosten & Erlöse (statistik W6+W7) | OUI, gardé (train 29). Décomposition à relire par la revue statistik. |
| 2 | Seuil de vraisemblance des heures Ist (P092-2) | 14 h : au-delà, l'app pose la question avant d'accepter. Constante nommée, même seuil Sakra/Mitarbeiter. Ne bloque pas, demande. |
| 3 | Notes ★ / taux des collègues dans la part serveur du Mitarbeiter (P009-03 = P010-2) | À FERMER. Lot L livre migration + interrupteur AUS ; staging d'abord. |
| 4 | e16_01 : le Mitarbeiter lit tout state:dokumente | À FERMER, même voie (AUS). |
| 5 | Statut LN « digital » (P002-4) | ADMIS : migration neuve, staging. |
| 6 | Teamleiter et Gespräche / « sonstige » (S30 contre ordre du 24.10) | L'ordre de Wilfrid du 24.10, le plus récent, prime. |
| 7 | Urlaub/Krank accordé posé par la Zeiterfassung sans urlaubkonto (P015-F4) | Posé « eingereicht », le geste reste (déjà livré ainsi). |
| 8 | Règle de paie « 15:75 » (P031-F2) | La règle de paie actuelle NE CHANGE PAS. Le calcul livré reste AUS. |
| 9 | Migrations material (P004-01/02) | Staging dès qu'elles sont dans un train ; numéros au coordinateur. |
| 10 | schreiben.verwaltung pour le Teamleiter (P019) | NON, pas d'élargissement. L'écran s'aligne sur le serveur. |
| 11 | abschluss : le dépôt refuse le mois courant | NON. La décision Q15 reste. |
| 12 | « Ganze Woche abgelehnt/bestätigt » sur des Schichten déjà travaillées | Le geste ne touche QUE les Schichten à venir ; les passées ne changent pas (heures de paie protégées). |
| 13 | datencenter R3 : « Pflicht offen / nicht gedeckt » visible de tous | INCHANGÉ (on ne cache rien). |
| 14 | fahrgemeinschaft F5 : nettoyer les adresses déjà enregistrées | NON (pas d'écriture de données). Corriger pour l'avenir seulement. |
| 15 | anforderungen D2 : fermeture automatique Tankbeleg/LN après dépôt | OUI, livré AUS. |
| 16 | einsatzsteuerung F12 : compter en prod les cellules aux clés parasites | REPORTÉ : la session du coordinateur ne lit pas la prod. La requête (lecture seule) s'écrit dans le rapport pour A/Wilfrid. Aucune correction n'en dépend. |
| 17 | chat D3 : fonction serveur 20261111208000-208300 | À ÉCRIRE, staging. |
| 18 | P082-1 : retirer à Material/Kraftstoff/Fuhrpark l'écriture de state:ist, conf, conf2, durchfuehrung, anwesen | À FERMER derrière AUS. state:wa RESTE écrivable par ln_manager (rien ne lui est retiré). |
| 19 | P082 : lecture de state:ln / state:wa par les profils Dispo | INCHANGÉ. |
| 20 | P082-3 : Anträge d'autrui dans la recherche | À FERMER derrière AUS. |
| 21 | todo D1 : borner « Meine Aufgaben » / Zuweisen par Abteilung | NON (cacherait à un profil). |
| 22 | verwaltung F1 « Bestandsschutz » (pièce d'avant le 04.08.2026 redevient « geprüft ») | INCHANGÉ pour l'instant (changerait qui est planifiable). Faute décrite au rapport, pas de migration. |
| 23 | papierkorb PK-7 : suppression définitive = DELETE | REMPLACER par un archivage (règle permanente « on archive, jamais de DELETE ») : migration neuve, staging. PK-10 : recommandation de la revue. |
| 24 | rechte D1 : retirer « Lesen » de « Mein Konto » Mitarbeiter | NON. |
| 25 | stammdaten D1 : fiches inactives dans « Umhängen » | Recommandation de la revue stammdaten, sans rien supprimer. |
| 26 | verlauf : taux horaires par personne lisibles par le Teamleiter | À FERMER derrière AUS (migrations H1/H2/H4, staging). `verlauf_seite` : même voie. |
| 27 | zeitbefund D3 (Sakra efface la qualification) / D1 (casse du nom d'équipe) | D3 : la qualification n'est plus effacée. D1 : comparaison sans casse. |
| 28 | statistik : interrupteur cloche Befund, position non datée du Sammler, H6 | Interrupteur reste AUS ; les deux autres : recommandation de la revue, aucun montant changé. |
| 29 | Mot « chefin » dans le message SQL de rechte_setzen | Texte corrigé par migration neuve, staging. |
| 30 | P069-02 : la Geschäftsführung sans sonder.fuehrerschein_pflegen | DROIT AJOUTÉ à la Geschäftsführung (le coordinateur peut ajouter un droit ; dit à Wilfrid). Migration neuve, staging. |
| 31 | « Link kopieren » (proposition `/?ort=<chemin>`) | INCHANGÉ : décision de Wilfrid du 05.11. Les bancs « link-kopieren » des parcours restent rouges voulus, hors train. |
| 32 | sante-prod : migration 20261108120000 l.60 `current_date` (UTC) | CORRIGER par migration neuve (jour de Berlin), lot H, staging. |
| 33 | Parcours 078 : un Vorschlag se propage à 25 Kästen de la même A-Nr | Recommandation du parcours ; à défaut INCHANGÉ. |
| 34 | Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung / montants au Personalbuch | NON aux deux (aucun montant montré à un profil de plus). |
| 35 | Fuites F1–F4 (lot J), bascule profil par profil | Code livré AUS ; ordre de bascule proposé par le lot J, staging d'abord. |
