# BLOC 27b — TEST GLOBAL & AUDIT EN DÉTAIL DE TOUTE L'APPLICATION

> Autorité : Wortlaut 58/79/80/81 (docs/ANFORDERUNGEN-WORTLAUT.md).
> « pour optimiser chaque menu … tu dois optimiser et te rassurer que tout
> les modules fonctionnent normalement..s il ya pas de trous..ou si tout
> les donnees remontent dans le module..pour finir un module..u vas
> incventer 50 scenario par module qui vont simuler tout le concept et voir
> si tout repond normalement..si letest echoue tu corrige jusqua ce que ca
> marche.. » · « …tenir dans les conditions d utilisation reel..que
> l interconnection entre chaque profile et mitarbeiter fonctonne…en front
> end comme back end..qu il yai pas de trous.. » · « bref je veux que tu
> fasse un test global un audit en detail de toute l application »

## Méthode (par module, dans l'ordre du tableau)

1. Relire les Anforderungen du module (Wortlaut + MISSION-BLOECKE + docs).
2. Audit ciblé du code (frontend + backend/repository) : trous, données
   qui ne remontent pas, régressions.
3. Écrire `src/__tests__/szenario.27b-<nn>-<module>.test.js` : **50
   scénarios** qui simulent tout le concept — conditions réelles (volumes
   type 200 Mitarbeiter là où pertinent), interconnexion entre profils
   (une décision d'un profil se répercute chez les autres), cycle complet.
4. Échec → corriger le CODE (jamais affaiblir le test) jusqu'au vert.
   Règle n°82 : TOUTE erreur vue est corrigée AVANT de continuer —
   jamais de liste d'erreurs remise à plus tard.
5. Gates : complete-i18n → eslint → vitest (suite entière) → build →
   deploy → push. Mettre à jour ce tableau + la ligne 27b du suivi.

Optimisations transverses déjà livrées (05.08.2026) :
- Code-split : chunk principal 4 084 kB → 1 984 kB (gzip 1 300 → 560 kB) ;
  24 écrans de module en React.lazy ; xlsx chargé à la demande (excel.js).

## Tableau de campagne

Statuts : `À FAIRE` · `EN COURS` · `TERMINÉ (n tests)`

| # | Module | Fichier scénarios | Statut | Trous trouvés / corrigés |
|---|--------|-------------------|--------|--------------------------|
| 01 | koordination (Teamleiter/GF, Aufgaben, Ziele, Überwachung) | szenario.27b-01-koordination.test.js | TERMINÉ (50 tests, 05.08) | aucun trou code : cycle complet, notifications routées strictement, 13 champs préservés, 200 tâches + écritures simultanées OK |
| 02 | bestaetigung (porte de confirmation, WhatsApp-Rücklauf) | szenario.27b-02-bestaetigung.test.js | À FAIRE | |
| 03 | kraftstoff (Anfragen, Leitstand, Tankbelege, tableau dynamique) | szenario.27b-03-kraftstoff.test.js | À FAIRE | |
| 04 | ln (Sakra, LN-Management, Kanal, Rechnung-Abgleich) | szenario.27b-04-ln.test.js | À FAIRE | |
| 05 | lohn (auto, AZK, Nachweis, Büro, DATEV) | szenario.27b-05-lohn.test.js | À FAIRE | |
| 06 | verwaltung (Dokumente, planbar, Schulungen, Urlaub, Kosten, DSGVO) | szenario.27b-06-verwaltung.test.js | À FAIRE | |
| 07 | material (Bestand, Radar, Scan, Transfer, Annahme, Storno) | szenario.27b-07-material.test.js | À FAIRE | |
| 08 | fuhrpark (Fahrzeuge, Zuordnung, TÜV, Ereignisse, Kosten) | szenario.27b-08-fuhrpark.test.js | À FAIRE | |
| 09 | fahrgemeinschaft (Fahrten, Zusammenlegung, Mehrfahrzeug-Grund) | szenario.27b-09-fahrgemeinschaft.test.js | À FAIRE | |
| 10 | unterkunft (Buchungen, Kaskade Baustelle) | szenario.27b-10-unterkunft.test.js | À FAIRE | |
| 11 | chat (par Schicht, pièces jointes, temps réel) | szenario.27b-11-chat.test.js | À FAIRE | |
| 12 | notifications (routage strict par profil, actions dynamiques) | szenario.27b-12-notifications.test.js | À FAIRE | |
| 13 | antraege (Krank/Urlaub/Tausch/Vorschuss + sonstige) | szenario.27b-13-antraege.test.js | À FAIRE | |
| 14 | anschlaege (Schwarzes Brett) | szenario.27b-14-anschlaege.test.js | À FAIRE | |
| 15 | dateien (Baustellen-Postfach, cycle de vie fichier) | szenario.27b-15-dateien.test.js | À FAIRE | |
| 16 | datencenter (vitrine, catégories, overlay bearbeitet) | szenario.27b-16-datencenter.test.js | À FAIRE | |
| 17 | todo (coin todo par profil, Vorschläge auto, Organisation) | szenario.27b-17-todo.test.js | À FAIRE | |
| 18 | notation (note objective + Stellungnahme) | szenario.27b-18-notation.test.js | À FAIRE | |
| 19 | statistik (Rentabilität, Zuordnung, Kostenmodell, Defizit) | szenario.27b-19-statistik.test.js | À FAIRE | |
| 20 | durchfuehrung (Plan⇄Réalité, check-in, Klärung) | szenario.27b-20-durchfuehrung.test.js | À FAIRE | |
| 21 | einsatzplanung (legacy : woche, planspur, ladeplan, vortag, cascade) | szenario.27b-21-einsatzplanung.test.js | À FAIRE | |
| 22 | diagnose + demo + abschluss (System-Health, globale Demo, Abschluss) | szenario.27b-22-system.test.js | À FAIRE | |

## Journal

- 05.08.2026 : campagne ouverte (Wortlaut 79/80/81). Code-split livré,
  1865 tests verts avant campagne.
