# Planspiel : carte du concept V2 (K-PLANSPIEL-CARTE, compte 3, 21.12.2026)

Ordre n°138 (Chef) : « Je veux tout le concept en production avec le Planspiel fonctionnel où on peut faire tout le concept. »
Demande de COORD2 : chaque partie du concept, l'endroit du Planspiel où le Chef peut la faire, une capture 390 px ; ce qui manque devient un lot.

Base : prod 46d67593ac (code lu sur cette base). Aucun montant, aucun nom de salarié, aucun motif d'absence dans ce document ni dans les captures.

## Comment lire

- **Parties** : les 106 sections numérotées du concept V2 (§1.1 à §20.7), liste et clés reprises de `docs/plan-1217/controle/CONCEPT-COMPLET-INVENTAIRE-1220.md` (bus reprise/plan-1217), qui lit le concept `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`.
- **Planspiel** = l'onglet « Planspiel » de « Mein Zwilling » (src/modules/planspiel1215 : la ville, ses onglets Überblick / Läuft / Mein Platz / Wenn? / Einstellen, la bascule Karte / Liste, « Quartiere », les lieux et leurs intérieurs, le Steuerpult et la couche V2 posés sous la ville). Les écrans V2 du Leitstand, de la Zwilling-Steuerung ou de « Mein Zwilling » ne sont PAS dans le Planspiel : ils sont notés « hors Planspiel ».
- **État d'une clé** : lu seulement dans `docs/plan-1217/CLES-AN-PROD.txt` (19.12 09:10Z, noté « CLES-AN-PROD ») ou dans une ligne « FAIT » des ordres de COORD2 (`compte3/ORDRES-C3.md`, noté « ordre n°… »). « non lu » = la clé n'est dans aucune de ces deux sources : je n'affirme rien. « AUS (liste « restent OFF ») » = interdit R3 / « restent OFF » rappelé par n°63 et n°65.
- **Captures** : 390 × 844, thème clair, profil Geschäftsführung, banc `scripts/planspiel-carte-1221/carte-390.mjs` (serveur vite local, toute requête hors 127.0.0.1 coupée, paie servie par son nom seulement). Données INVENTÉES (l'Übungswelt de la ville, Baustellen A · B · C « erfunden ») ; carte read_from de prod relevée (`ist-prod-1219-0050.json`) + toutes les clés lues par le Planspiel simulées AN (sauf planspiel:innen_projekte_1218 : Projekte refusé). Jamais le site prod. Dans le banc, les lectures rendent « nicht gelesen » : c'est la forme de l'écran qui est montrée, pas des données.
- **Classes** :
  - **FAISABLE** : le lieu du Planspiel porte la fonction de la partie (au moins son cœur ; le reste est dit dans la colonne « chemin »), capture faite.
  - **CLÉ ÉTEINTE** : l'écran existe dans le Planspiel, mais sa clé n'est pas AN en prod (capture prise clé simulée AN).
  - **MANQUE** : aucun écran du Planspiel ne porte la fonction (même si un écran existe ailleurs dans l'app, noté « hors Planspiel »). Le lot à créer est décrit en 3 lignes au § Lots.
  - **REFUSÉ (Projekte)** : Projekte est géré à la main (décision du Chef) ; pas capturé.

## Totaux

| Classe | Nombre |
|---|---|
| FAISABLE | 24 |
| CLÉ ÉTEINTE | 9 |
| MANQUE | 72 |
| REFUSÉ (Projekte) | 1 |
| **Total** | **106** |

Choix déclarés :
1. Une partie dont l'écran V2 existe seulement hors du Planspiel est classée MANQUE : l'ordre du Chef est de la faire DANS le Planspiel. Le lot proposé ne recode rien : il monte l'écran existant dans un lieu du Planspiel, sous une clé neuve AUS.
2. Les MANQUE sont regroupés par lieu du Planspiel : 14 lots couvrent les 72 parties.
3. La couche V2 sous la ville (§7.5, 7.7, 7.9, 9.1–9.4, 9.6, 17.2) est CLÉ ÉTEINTE à double titre : concept:v2_ecran_stadt_1217 est dans la liste « restent OFF », ET la couche se retire d'elle-même tant que concept:v2_echte_daten_1217 est AN (CLES-AN-PROD) : elle n'existe que sur copie, Baustellen inventées ; planspiel:ohne_maquette_1218 la retire aussi (état non lu). La rallumer ne suffit donc pas : pour le Chef sur données réelles, il faut le lot L5 (écrans R3 réels).
4. Captures 06, 07, 08 : la couche V2 ne se rend pas dans l'hôte de la scène (même clés simulées) ; elle est capturée par **montage du composant** (`scripts/planspiel-carte-1221/szene/stadt.jsx`, V2StadtSchicht seul).
5. Le Steuerpult (capture 09) : sa porte planspiel:pupitre_1217 est AN en prod (ordre n°71 : « le Steuerpult est visible ; probe + stopp agissent »).

## Tableau

| § | Partie | Clé(s) et état en prod | Chemin dans le Planspiel (ce qui manque) | Capture 390 | Classe |
|---|---|---|---|---|---|
| 1.1 | Ce que Josan doit décider | v2_fuenf_fragen_1220 : AN (ordre n°93)<br>v2_versprechen_1219 : non lu | Les cinq questions du jour ne sont pas dans le Planspiel · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Fünf Fragen | — | **MANQUE** → lot L1 P-V2-LAGE |
| 1.2 | Les 4 décisions | v2_szenarien_echt_1219 : AN (ordre n°118)<br>v2_inverse_1219 : non lu<br>v2_inverse_reel_1219 : non lu<br>v2_fristen_echt_1219 : non lu<br>v2_fristen_fragil_1219 : AUS (liste « restent OFF », n°63/n°65) | « Wenn? » montre les leviers, gris ; Szenarien, Inverse et Fristen réelles absentes · hors Planspiel : Zwilling-Steuerung (ReglerSeite) (écrans R3) | [04-wenn](captures-planspiel-carte-1221/04-wenn.jpg) | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 1.3 | Usage quotidien | v2_ergebnis_1218 : AN (ordre n°130)<br>v2_ergebnis_echt_1219 : non lu | Le lieu « Gedächtnis » explique seulement ; le bilan du soir (Ergebnis) n'y est pas · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Ergebnis | [16-gedaechtnis](captures-planspiel-carte-1221/16-gedaechtnis.jpg) | **MANQUE** → lot L6 P-V2-GEDAECHTNIS-ORT |
| 1.4 | Critère directeur | v2_entlastung_belegt_1219 : non lu<br>v2_ecran_krise_1217 : AUS (liste « restent OFF », n°63/n°65)<br>v2_krise_voll_1218 : AUS (liste « restent OFF », n°63/n°65) | Heures libérées et parcours inaugural : seulement dans Krise (hors Planspiel) · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Krise | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 2.1 | Même jour, plusieurs questions | v2_ablaeufe_dossier_1220 : AN (ordre n°93)<br>v2_ziele_lage_abgleich_1220 : AN (ordre n°112) | « Wenn? » ne propose pas « Mit Lage abgleichen » ni le dossier des Abläufe · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Ziele / AblaeufeDossier | [04-wenn](captures-planspiel-carte-1221/04-wenn.jpg) | **MANQUE** → lot L1 P-V2-LAGE |
| 2.2 | Les 69 h du lundi | fix:v2_lage_drei_gesten_1220 : AN (ordre n°93) | Les trois gestes du lundi (DreiGesten) ne sont pas dans le Planspiel · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Drei Gesten | — | **MANQUE** → lot L1 P-V2-LAGE |
| 2.3 | −53 et « machbar » ensemble | v2_zeit_1216 : AN (CLES-AN-PROD) | Le lieu « Zeit » explique les vitesses ; le manque −53 et « machbar » n'y sont pas · hors Planspiel : Leitstand › Zeit | [19-zeit](captures-planspiel-carte-1221/19-zeit.jpg) | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 2.4 | Trois usages de la simulation | v2_prognose_ist_1220 : AN (ordre n°93)<br>v2_ecran_vergleich_1217 : AUS (liste « restent OFF », n°63/n°65)<br>v2_szenarien_echt_1219 : AN (ordre n°118)<br>v2_buero_listen_1219 : non lu | « Probe » et « Wenn? » expliquent la simulation ; Vergleich et Szenarien du bureau absents · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Vergleich | [17-probe](captures-planspiel-carte-1221/17-probe.jpg) | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 2.5 | Limites de la photographie | v2_kataloge_vergleich_1220 : non lu | Comparaison des catalogues (KatalogVergleich) : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Selbst | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 3.1 | Douze capacités | v2_modell_1218 : AN (CLES-AN-PROD) | Karte : « Der Zwilling » et ses capacités (Sinne, Hände, Stimme, Gedächtnis, Vorausschau, Probe) ; fiche « Was ist das? » | [12-zwilling](captures-planspiel-carte-1221/12-zwilling.jpg) | **FAISABLE** |
| 3.2 | Cinq raisons | v2_gewinn_marginal_1220 : AN (ordre n°93)<br>v2_ergebnis_1218 : AN (ordre n°130)<br>v2_team_unterkunft_1219 : AN (ordre n°109) | « Quartiere » donne la semaine ; essais 2 et 3 (équipe simultanée, nuitées) absents · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Team/Unterkunft | [21-quartiere](captures-planspiel-carte-1221/21-quartiere.jpg) | **MANQUE** → lot L7 P-V2-QUARTIERE-TEAM |
| 3.3 | Six essais de recette | (sans clé) | Les six essais de recette ne se jouent pas dans le Planspiel · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 3.4 | Deux essais historiques | (sans clé) | R04 et R07 rejoués : bancs seulement · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 4.1 | Intégré / à vérifier | v2_tausch_verlauf_1220 : AN (ordre n°93) | Le lieu « Kommunikation » explique les canaux ; historique des échanges et rappels annulés absents · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Tausch | [14-kanal](captures-planspiel-carte-1221/14-kanal.jpg) | **MANQUE** → lot L8 P-V2-KANAL-ORT |
| 4.2 | Parcours à prolonger | v2_beleg_stand_1220 : AN (ordre n°93)<br>v2_lv_ursache_1220 : AN (ordre n°139)<br>v2_team_unterkunft_1219 : AN (ordre n°109) | Les gares (Bahnhof 4, 5) montrent l'état ; preuves LV et alertes d'une même cause absentes · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Ressourcen / Nachweis | [18-gare-g4](captures-planspiel-carte-1221/18-gare-g4.jpg) | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 4.3 | Correctif de couverture | v2_personal_1216 : AN (CLES-AN-PROD) | En-tête › « Quartiere » : la semaine calculée par le relais V2, quartier par quartier | [21-quartiere](captures-planspiel-carte-1221/21-quartiere.jpg) | **FAISABLE** |
| 4.4 | Registre de livraison | (sans clé) | Chaque fiche dit « Stand : Gebaut und in der App » (registre par élément) | [12-zwilling](captures-planspiel-carte-1221/12-zwilling.jpg) | **FAISABLE** |
| 5.1 | Niveaux du modèle | v2_modell_1218 : AN (CLES-AN-PROD)<br>v2_dossier_1216 : AN (CLES-AN-PROD) | Karte › « Netz der Abläufe » : niveaux Abl, Auf, Blk, Dossier, Fn, Netz, Quartier | [11-netz](captures-planspiel-carte-1221/11-netz.jpg) | **FAISABLE** |
| 5.2 | Schéma « Pourquoi ? » | v2_warum_1218 : non lu | Le schéma « Warum? » est dans la Lage, pas dans le Planspiel · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Warum | — | **MANQUE** → lot L1 P-V2-LAGE |
| 5.3 | Relations et validité | fix:v2_beziehung_wort_1220 : non lu | Karte › « Netz der Abläufe » › « Wechselwirkungen » (relations entre éléments) | [11-netz](captures-planspiel-carte-1221/11-netz.jpg) | **FAISABLE** |
| 5.4 | Identité et continuité | (sans clé) | Copie distincte avec origine (dossier) : hors Planspiel · hors Planspiel : Mein Zwilling (MeinZwillingD1) › Dossier | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 5.5 | Trois états de travail | v2_ecran_lage_1217 : non lu | En-tête du Planspiel : « ● Echt · Echte Daten » (état de travail) ; Kopie et Entwurf : couche V2 éteinte | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **FAISABLE** |
| 6.1 | Sept maillons | v2_l0_1216 : AN (CLES-AN-PROD) | Überblick › « Der Kreislauf » : les 7 gares (Beauftragt → Bilanz), Bahnhof par Bahnhof | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **FAISABLE** |
| 6.2 | Deux axes de qualification | v2_messwert_art_1220 : non lu | Les gares disent « nicht gelesen / nicht gemessen » ; mesuré, estimé ≈, prévu, simulé : absent · hors Planspiel : Leitstand › Tafel | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 6.3 | Trois calculs | v2_gewinn_marginal_1220 : AN (ordre n°93) | Les trois calculs (gewinnTafel) : Tafel seulement · hors Planspiel : Leitstand › Tafel | — | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 6.4 | Tableau de bord et dénominateurs | v2_verlust_korrektur_1220 : AN (ordre n°119) | Perte établie et corrections : Tafel seulement · hors Planspiel : Leitstand › Tafel | — | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 6.5 | Échéance et couleur | fix:v2_rot_datum_1220 : non lu<br>v2_ordnung_regel_1220 : AN (ordre n°113) | La règle d'ordre des urgences : Lage seulement · hors Planspiel : Mein Zwilling › Leitstand (Lage) | — | **MANQUE** → lot L1 P-V2-LAGE |
| 6.6 | Rapprocher deux indicateurs | hotfix:wirkung_datum_1215 : AN (CLES-AN-PROD) | Rapprocher deux indicateurs : Tafel seulement · hors Planspiel : Leitstand › Tafel | — | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 6.7 | Heures distinctes | v2_distinkt_klick_1220 : AN (ordre n°93) | Heures distinctes au clic : Tafel seulement · hors Planspiel : Leitstand › Tafel | — | **MANQUE** → lot L2 P-V2-TAFEL-BAHNHOF |
| 7.1 | Calcul attendu | v2_szenario_1216 : AN (CLES-AN-PROD) | En-tête › « Quartiere » : Wochenrechnung par quartier (calcul attendu de la semaine) | [21-quartiere](captures-planspiel-carte-1221/21-quartiere.jpg) | **FAISABLE** |
| 7.2 | Construction d'une solution | v2_szenario_1216 : AN (CLES-AN-PROD)<br>v2_personal_1216 : AN (CLES-AN-PROD) | « Quartiere » montre le résultat, pas la construction d'une équipe · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Szenario | [21-quartiere](captures-planspiel-carte-1221/21-quartiere.jpg) | **MANQUE** → lot L7 P-V2-QUARTIERE-TEAM |
| 7.3 | Contraintes et préférences | v2_praeferenzen_1220 : non lu | Préférences véhicule, matériel, bureau : aucune donnée, décision du Chef · hors Planspiel : aucun | — | **MANQUE** → lot L14 P-V2-PRAEFERENZEN |
| 7.4 | Éviter les faux favorables | v2_antwort_ecran_1220 : AN (ordre n°93) | Écran de réponse (faux favorables) : Lage seulement · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Antwort | — | **MANQUE** → lot L1 P-V2-LAGE |
| 7.5 | Degré de certitude | v2_szenario_1216 : AN (CLES-AN-PROD) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › couche V2 « Verdikte dieser Woche » : verdict + « Grund und Quellen » | [06-v2-stadt](captures-planspiel-carte-1221/06-v2-stadt.jpg) | **CLÉ ÉTEINTE** |
| 7.6 | Preuve qu'une équipe existe | v2_vertrag_prioritaet_1220 : AN (ordre n°135) | Besoin par poste avec priorité contractuelle : pas dans le Planspiel · hors Planspiel : aucun écran (moteur) | — | **MANQUE** → lot L7 P-V2-QUARTIERE-TEAM |
| 7.7 | Nouveau chantier, A/B | v2_team_unterkunft_1219 : AN (ordre n°109) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Was wäre, wenn? » › « Zwei Baustellen, ein Mitarbeiter » | [07-v2-zwei-baustellen](captures-planspiel-carte-1221/07-v2-zwei-baustellen.jpg) | **CLÉ ÉTEINTE** |
| 7.8 | Logement, matériel, mobilité | v2_ressourcen_1216 : AN (CLES-AN-PROD) | Karte › « Unterkunft » › intérieur : seulement « Profil · 3 » ; lit, matériel, véhicule et double retrait absents · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Ressourcen | [25-unterkunft](captures-planspiel-carte-1221/25-unterkunft.jpg) | **MANQUE** → lot L7 P-V2-QUARTIERE-TEAM |
| 7.9 | Justificatif de faisabilité | v2_ecran_krise_1217 : AUS (liste « restent OFF », n°63/n°65) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Was wäre, wenn? » › « Krise A · B · C » | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 8.1 | Jumeau inversé | v2_inverse_1219 : non lu<br>v2_inverse_reel_1219 : non lu | Jumeau inversé : hors Planspiel, écran éteint · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Inverse | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 8.2 | Ordre d'arbitrage | v2_reserve_soll_1220 : AN (ordre n°93)<br>v2_ecran_choix_1219 : non lu<br>v2_abwaegung_rang_1219 : non lu | Choix et Rang : hors Planspiel, écrans éteints · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Vergleich › Choix | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 8.3 | Mesurer la fragilité | v2_resilienz_1216 : AN (CLES-AN-PROD)<br>v2_szenarien_echt_1219 : AN (ordre n°118) | « Probe » explique ; la fragilité (Resilienz) n'y est pas · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Szenarien | [17-probe](captures-planspiel-carte-1221/17-probe.jpg) | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 8.4 | Options qui expirent | v2_fristen_echt_1219 : non lu<br>v2_fristen_fragil_1219 : AUS (liste « restent OFF », n°63/n°65) | Überblick › « Fristen » montre les délais réglés ; options qui expirent (Fristen réelles) absentes · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Fristen | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 8.5 | Niveau stratégique | v2_ecran_krise_1217 : AUS (liste « restent OFF », n°63/n°65)<br>v2_krise_echt_1219 : AUS (liste « restent OFF », n°63/n°65)<br>v2_inverse_1219 : non lu<br>fix:v2_wochen_montag_1218 : non lu | Niveau stratégique (Krise réelle) : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Krise | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 9.1 | État de départ | v2_szenario_1216 : AN (CLES-AN-PROD)<br>v2_ressourcen_1216 : AN (CLES-AN-PROD) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Krise A · B · C » (état de départ) | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 9.2 | Ce que comprend le moteur | v2_ecran_krise_1217 : AUS (liste « restent OFF », n°63/n°65) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Krise A · B · C » (ce que comprend le moteur) | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 9.3 | Trois plans | v2_krise_finition_1218 : AUS (liste « restent OFF », n°63/n°65)<br>v2_zwilling_suite_1218 : AUS (liste « restent OFF », n°63/n°65) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Krise A · B · C » (trois plans) | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 9.4 | Épreuve de résistance | v2_krise_finition_1218 : AUS (liste « restent OFF », n°63/n°65) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Krise A · B · C » (épreuve de résistance) | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 9.5 | Chronologie d'une décision | v2_bestaetigung_verantwortlich_1219 : non lu<br>v2_inverse_1219 : non lu | Chronologie d'une décision avec responsable : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Verantwortlich | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 9.6 | Écran de 16 h 40 | v2_krise_voll_1218 : AUS (liste « restent OFF », n°63/n°65) ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Krise A · B · C » (l'écran de 16 h 40) | [08-v2-krise-abc](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | **CLÉ ÉTEINTE** |
| 10.1 | Navigation | v2_ecran_lage_1217 : non lu | Karte / Liste, « Alles finden », fil « Stadt › … » et « ← Zurück » | [22-liste](captures-planspiel-carte-1221/22-liste.jpg) | **FAISABLE** |
| 10.2 | Poste de direction | v2_sicht_kanal_1220 : AN (ordre n°140) | Poste de direction (périmètre par chantier, grand écran) : Lage seulement · hors Planspiel : Mein Zwilling › Leitstand (Lage) | — | **MANQUE** → lot L1 P-V2-LAGE |
| 10.3 | Digitaler Zwilling, 4 modes | v2_zwilling_reel_1219 : non lu<br>v2_szenarien_echt_1219 : AN (ordre n°118)<br>v2_ecran_szenarien_1218 : AUS (liste « restent OFF », n°63/n°65)<br>v2_ecran_modi_1218 : AUS (liste « restent OFF », n°63/n°65) | Les 4 modes du Zwilling : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Modi | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 10.4 | Mein Zwilling (bureau) | fix:v2_mz_pflicht_alarm_1220 : non lu | Onglet « Mein Zwilling » à côté ; Planspiel › « Mein Platz » : « Deine offenen Schritte » | [03-mein-platz](captures-planspiel-carte-1221/03-mein-platz.jpg) | **FAISABLE** |
| 10.5 | Terrain et téléphone | v2_ecran_terrain_1217 : AN (ordre n°128) | « Der Mitarbeiter macht die Stunde » explique ; l'écran Terrain (téléphone) n'y est pas · hors Planspiel : MA › Heute | [20-mitarbeiter](captures-planspiel-carte-1221/20-mitarbeiter.jpg) | **MANQUE** → lot L9 P-V2-TERRAIN-ORT |
| 10.6 | Zwilling-Steuerung | v2_ecran_steuerung_1218 : AUS (liste « restent OFF », n°63/n°65)<br>v2_steuerung_echt_1219 : AUS (liste « restent OFF », n°63/n°65)<br>v2_pilot_1218 : AN (ordre n°137)<br>v2_pilot_1219 : non lu ; hôte : planspiel:pupitre_1217 : AN (ordre n°71) | Sous la ville › « Steuerpult des Zwillings » : Stufe par Ablauf, Stopp je Bereich | [09-steuerpult](captures-planspiel-carte-1221/09-steuerpult.jpg) | **FAISABLE** |
| 10.7 | États à tester | v2_profile15_ecran_1220 : AN (ordre n°93)<br>v2_bestaetigung_verantwortlich_1219 : non lu | États à tester (échec partiel) : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Organisation | — | **MANQUE** → lot L5 P-V2-WENN-R3 |
| 11.1 | Une responsabilité par résultat | v2_bestaetigung_verantwortlich_1219 : non lu | Une responsabilité par résultat : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Verantwortlich | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 11.2 | Jumeau des fonctions de bureau | v2_profile15_ecran_1220 : AN (ordre n°93)<br>v2_buero_listen_1219 : non lu<br>v2_zwilling_echt_1218 : non lu | Karte › maisons des profils (Verwaltung, QM, Material…) › intérieur ; les 4 listes du bureau V2 n'y sont pas | [26-verwaltung](captures-planspiel-carte-1221/26-verwaltung.jpg) | **FAISABLE** |
| 11.3 | Passation et retour | v2_ecran_mz_1217 : non lu | « Mein Platz » : offene Schritte, « Du bist dran » (passation) | [03-mein-platz](captures-planspiel-carte-1221/03-mein-platz.jpg) | **FAISABLE** |
| 12.1 | Événements entre modules | v2_abschluss_ln_1220 : AN (ordre n°93)<br>v2_abschluss_nachweis_1220 : non lu<br>v2_erste_schicht_bedingungen_1220 : non lu<br>v2_baustelle_abschluss_1220 : non lu<br>v2_events_factures_1219 : AUS (liste « restent OFF », n°63/n°65)<br>v2_unterkunft_storno_1220 : non lu | « Netz der Abläufe » › « Wechselwirkungen » ; coûts d'un logement annulé : absent (décision) | [11-netz](captures-planspiel-carte-1221/11-netz.jpg) | **FAISABLE** |
| 12.2 | Un dossier par incident | v2_dossier_vier_sichten_1220 : non lu<br>v2_dossier_akte_1220 : AN (ordre n°110)<br>v2_zuordnung_bestaetigen_1220 : AN (ordre n°119) | Un dossier par incident, « Zuordnung bestätigen » : Meine Signale, hors Planspiel · hors Planspiel : Mein Zwilling › Leitstand (Lage) › Meine Signale | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 12.3 | Règles de notification | v2_signale_buendeln_1220 : AN (ordre n°93)<br>v2_erinnerung_sofort_1218 : non lu | Überblick › « Signale an dich » + lieu « Kommunikation » (chacun reçoit ce qui le concerne) | [14-kanal](captures-planspiel-carte-1221/14-kanal.jpg) | **FAISABLE** |
| 13.1 | Plusieurs horizons | v2_gesamt_frisch_1220 : AN (ordre n°93)<br>v2_wissen_am_1220 : AN (ordre n°93)<br>v2_naechste_24_std_1220 : non lu<br>v2_plan_staende_1220 : non lu<br>v2_horizont_90_1220 : non lu<br>v2_ausfuehrung_basis_1220 : non lu | Karte › « Zeit » (Stunde, Tag, Woche, Monat) et « Vorausschau » | [19-zeit](captures-planspiel-carte-1221/19-zeit.jpg) | **FAISABLE** |
| 13.2 | Quatre dates d'un fait | v2_wissen_am_1220 : AN (ordre n°93)<br>v2_vier_daten_basis_1220 : AN (ordre n°133) | Les quatre dates d'un fait : hors Planspiel · hors Planspiel : Leitstand › Zeit | — | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 13.3 | Fiabilité d'une source | fix:v2_signal_doppel_1220 : non lu | Tampons « Stand hh:mm » et « nicht gelesen » partout ; doublons de signaux : non visibles ici | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **FAISABLE** |
| 13.4 | Prévisions vérifiables | v2_zeit_1216 : AN (CLES-AN-PROD) | En-tête › « ‹ KW » lit une autre semaine ; prévision contre réel : absent · hors Planspiel : Leitstand › Zeit | [24-kw-zurueck](captures-planspiel-carte-1221/24-kw-zurueck.jpg) | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 13.5 | Prévision juste | v2_zeit_1216 : AN (CLES-AN-PROD)<br>v2_gedaechtnis_1216 : AN (CLES-AN-PROD) | Prévision juste : hors Planspiel · hors Planspiel : Leitstand › Zeit | — | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 13.6 | Semaine suivante illisible | v2_vergleich_folgewoche_1220 : non lu<br>v2_variante_neu_1220 : AN (ordre n°119)<br>fix:v2_antwort_woche_1220 : non lu | « KW › » : pas de variante d'origine / recalculée · hors Planspiel : Leitstand › Zeit | [24-kw-zurueck](captures-planspiel-carte-1221/24-kw-zurueck.jpg) | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 14.1 | Dossier de décision | v2_dossier_folge_1220 : AN (ordre n°93)<br>v2_dossier_wirkung_felder_1220 : AN (ordre n°93)<br>v2_gesten_natur_1220 : non lu<br>v2_dossier_mehrere_auftraege_1220 : non lu | Dossier de décision : hors Planspiel · hors Planspiel : Mein Zwilling (MeinZwillingD1) › Entscheidung | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 14.2 | Cycle de vie | v2_dossier_phasen_1220 : non lu | Cycle de vie (13 états) : hors Planspiel · hors Planspiel : Mein Zwilling (MeinZwillingD1) › Dossier | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 14.3 | Validation avant application | v2_vorpruefung_abweichung_1220 : AN (ordre n°93) | Planspiel › « Einstellen » : « Erst als Probe, dann mit Ja » | [05-einstellen](captures-planspiel-carte-1221/05-einstellen.jpg) | **FAISABLE** |
| 14.4 | Reprise d'une opération partielle | v2_ausfuehrung_bleibt_1220 : AN (ordre n°93)<br>v2_wiederaufnahme_1220 : non lu<br>v2_storno_bedingungen_1220 : non lu ; hôte : planspiel:pupitre_1217 : AN (ordre n°71) | Steuerpult : « Wieder starten » ; reprise d'une opération partielle absente · hors Planspiel : Mein Zwilling (MeinZwillingD1) › Ausführung | [09-steuerpult](captures-planspiel-carte-1221/09-steuerpult.jpg) | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 14.5 | Niveau 4 observé | v2_geste_nachweis_1220 : AN (ordre n°93)<br>v2_empfaenger_pruefung_1220 : non lu<br>autopilot:geld_1214 : non lu ; hôte : planspiel:pupitre_1217 : AN (ordre n°71) | Steuerpult : « selbst ausgeführt », « Einspruchsfrist läuft », « Rückgängig möglich » | [09-steuerpult](captures-planspiel-carte-1221/09-steuerpult.jpg) | **FAISABLE** |
| 14.6 | Autorisation par geste | v2_stufe5_messung_1220 : non lu<br>fix:v2_ja_veraltet_1220 : AN (ordre n°140) | Karte › un lieu › « Einstellen » : Probe puis « Ja », par élément | [27-netz-einstellen](captures-planspiel-carte-1221/27-netz-einstellen.jpg) | **FAISABLE** |
| 14.7 | Action ≠ résultat | v2_geste_nachweis_1220 : AN (ordre n°93)<br>v2_selbst_faelle_liste_1220 : AN (ordre n°135) | « Läuft » liste les Abläufe ; liste des cas par domaine (Selbst-Fälle) absente · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Selbst-Fälle | [02-laeuft](captures-planspiel-carte-1221/02-laeuft.jpg) | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 15.1 | Mémoire de résultat | v2_lernen_ln_1220 : non lu<br>v2_ergebnis_1218 : AN (ordre n°130) | Lieu « Gedächtnis » : explication seulement · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Ergebnis | [16-gedaechtnis](captures-planspiel-carte-1221/16-gedaechtnis.jpg) | **MANQUE** → lot L6 P-V2-GEDAECHTNIS-ORT |
| 15.2 | Fiche d'une leçon | v2_lektion_schwelle_1220 : AN (ordre n°93) | Fiche d'une leçon : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Gedächtnis | [16-gedaechtnis](captures-planspiel-carte-1221/16-gedaechtnis.jpg) | **MANQUE** → lot L6 P-V2-GEDAECHTNIS-ORT |
| 15.3 | Josan-Assistent | v2_assistent_deckung : non lu<br>v2_assistent_typen_1220 : non lu<br>v2_assistent_anwendung_1220 : non lu | Josan-Assistent : pas de porte dans le Planspiel · hors Planspiel : Assistent (bulle) | — | **MANQUE** → lot L10 P-V2-ASSISTENT-STIMME |
| 16.1 | Architecture fonctionnelle | (sans clé) | La ville : Fundament, Zwilling, Sinne, Hände, Stimme, Bahnhöfe | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **FAISABLE** |
| 16.2 | Où construire | v2_vertrag_felder_1220 : non lu<br>v2_rueckkehr_ecran_1220 : non lu<br>v2_dossier_statistik_1220 : AN (ordre n°135) | Lien décision → opération → preuve : Lage seulement · hors Planspiel : Mein Zwilling › Leitstand (Lage) › VertragFelder | — | **MANQUE** → lot L1 P-V2-LAGE |
| 16.3 | Contrats de données | v2_vertrag_alle_1220 : AN (ordre n°112) | Contrôle des contrats de données : moteur, aucun écran · hors Planspiel : aucun écran (moteur) | — | **MANQUE** → lot L13 P-FICHE-VERTRAG |
| 16.4 | Calcul et performance | v2_teil_neuberechnung_1220 : non lu | En-tête « Live : nicht gemessen » ; temps de calcul : non mesuré · hors Planspiel : aucun écran (moteur) | [01-ueberblick](captures-planspiel-carte-1221/01-ueberblick.jpg) | **MANQUE** → lot L13 P-FICHE-VERTRAG |
| 16.5 | Droits, confidentialité, audit | v2_sicht_audit_1220 : AN (ordre n°140)<br>v2_sicht_baustelle_1220 : AN (ordre n°140)<br>v2_sicht_kanal_1220 : AN (ordre n°140)<br>v2_zuordnung_bestaetigen_1220 : AN (ordre n°119) | Intérieurs : « Ohne Personennamen… », « für dein Profil nicht freigegeben » ; journal des lectures : sans écran | [10-baustelle](captures-planspiel-carte-1221/10-baustelle.jpg) | **FAISABLE** |
| 16.6 | Compatibilité, réversibilité | (sans clé) ; hôte : planspiel:pupitre_1217 : AN (ordre n°71) | Steuerpult › « Stopp je Bereich » : « Wieder starten gibt genau den Stand von vorher zurück » | [09-steuerpult](captures-planspiel-carte-1221/09-steuerpult.jpg) | **FAISABLE** |
| 16.7 | Raccordements précis | v2_lage_verbraucher_1220 : AN (ordre n°93) | Chantier hypothétique → étude de projet : Projekte, refusé | — | **REFUSÉ (Projekte)** |
| 16.8 | Recalculer / nouvel accord | fix:v2_neubewerten_einheit_1220 : AN (ordre n°139) | Un seul moteur « recalculer / nouvel accord » : Zeit seulement · hors Planspiel : Leitstand › Zeit | — | **MANQUE** → lot L3 P-V2-ZEIT-ORT |
| 17.1 | Ordre de réalisation | v2_verdikt_rolle_1220 : non lu<br>v2_dossier_mehrere_auftraege_1220 : non lu | Ordre de réalisation du pilote : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Pilot | — | **MANQUE** → lot L11 P-V2-PILOT-PULT |
| 17.2 | Première tranche | v2_ecran_lage_1217 : non lu<br>v2_ecran_tafel_1219 : non lu ; hôte : concept:v2_ecran_stadt_1217 : AUS (liste « restent OFF », n°63/n°65), et la couche se retire sous concept:v2_echte_daten_1217 AN (CLES-AN-PROD) ; planspiel:ohne_maquette_1218 (la retire aussi) : non lu | Sous la ville › « Zwei Baustellen, ein Mitarbeiter » (première tranche) | [07-v2-zwei-baustellen](captures-planspiel-carte-1221/07-v2-zwei-baustellen.jpg) | **CLÉ ÉTEINTE** |
| 17.3 | Déploiement aux équipes | v2_pilot_profil_1219 : non lu<br>v2_pilot_1219 : non lu<br>v2_vergleich_1219 : AN (ordre n°109)<br>v2_pilot_befunde_1220 : AN (ordre n°113) | Déploiement aux équipes : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Pilot | — | **MANQUE** → lot L11 P-V2-PILOT-PULT |
| 17.4 | Déroulé du pilote | fix:v2_pilot_abweichung_1220 : AN (ordre n°113)<br>v2_pilot_passage_1220 : AN (ordre n°137)<br>v2_pilot_1219 : non lu | Déroulé du pilote : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Pilot | — | **MANQUE** → lot L11 P-V2-PILOT-PULT |
| 18.1 | Recette calculs et ressources | (sans clé) | Recette calculs et ressources : bancs seulement · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 18.2 | Décisions et concurrence | (sans clé) | Recette décisions et concurrence : bancs seulement · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 18.3 | Expérience, performance, droits | (sans clé) | Recette expérience, performance, droits : bancs seulement · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 18.4 | Cas du 15 décembre | (sans clé) | Cas du 15 décembre : bancs seulement · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 18.5 | Preuves par livraison | (sans clé) | Preuves par livraison : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 18.6 | Mesurer l'intérêt | v2_messen_1219 : non lu<br>v2_ecran_nutzen_1219 : non lu | Mesurer l'intérêt (Nutzen) : hors Planspiel · hors Planspiel : Zwilling-Steuerung (ReglerSeite) › Nutzen | — | **MANQUE** → lot L6 P-V2-GEDAECHTNIS-ORT |
| 19.1 | Arbitrages à trancher | v2_basis_auftrag_1220 : non lu | Arbitrages à trancher (Basis-Auftrag) : Lage seulement · hors Planspiel : Mein Zwilling › Leitstand (Lage) | — | **MANQUE** → lot L1 P-V2-LAGE |
| 19.2 | Glossaire | fix:v2_messwert_luecken_1220 : AN (ordre n°93)<br>fix:v2_personentag_uhrzeit_1220 : non lu | Chaque fiche : « Was ist das? » (le mot expliqué) ; Projektierung : refusé | [12-zwilling](captures-planspiel-carte-1221/12-zwilling.jpg) | **FAISABLE** |
| 19.3 | Décision de lancement | v2_l0_1216 : AN (CLES-AN-PROD) | Décision de lancement (L0, exécution) : hors Planspiel · hors Planspiel : Mein Zwilling (MeinZwillingD1) › Ausführung | — | **MANQUE** → lot L4 P-V2-DOSSIER-INNEN |
| 20.1 | Photographie de travail | (sans clé) | Références : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.2 | État, chaîne, pilotage | (sans clé) | Références : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.3 | Simulation, ressources, autonomie | (sans clé) | Références : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.4 | Raccordements entre métiers | (sans clé) | Références : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.5 | Travaux du 14.12 | (sans clé) | Références : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.6 | Références des six essais | (sans clé) | Références des six essais : document · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |
| 20.7 | Portée et limites | (sans clé) | Portée et limites (rejouer E1–E6, H1–H2) : recette · hors Planspiel : aucun écran (recette / document) | — | **MANQUE** → lot L12 P-RUNDGANG-RECETTE |

## Les MANQUE, par lot

- **L1 P-V2-LAGE** (9) : §1.1, §2.1, §2.2, §5.2, §6.5, §7.4, §10.2, §16.2, §19.1
- **L5 P-V2-WENN-R3** (11) : §1.2, §1.4, §2.4, §2.5, §8.1, §8.2, §8.3, §8.4, §8.5, §10.3, §10.7
- **L6 P-V2-GEDAECHTNIS-ORT** (4) : §1.3, §15.1, §15.2, §18.6
- **L3 P-V2-ZEIT-ORT** (6) : §2.3, §13.2, §13.4, §13.5, §13.6, §16.8
- **L7 P-V2-QUARTIERE-TEAM** (4) : §3.2, §7.2, §7.6, §7.8
- **L12 P-RUNDGANG-RECETTE** (14) : §3.3, §3.4, §18.1, §18.2, §18.3, §18.4, §18.5, §20.1, §20.2, §20.3, §20.4, §20.5, §20.6, §20.7
- **L8 P-V2-KANAL-ORT** (1) : §4.1
- **L2 P-V2-TAFEL-BAHNHOF** (6) : §4.2, §6.2, §6.3, §6.4, §6.6, §6.7
- **L4 P-V2-DOSSIER-INNEN** (9) : §5.4, §9.5, §11.1, §12.2, §14.1, §14.2, §14.4, §14.7, §19.3
- **L14 P-V2-PRAEFERENZEN** (1) : §7.3
- **L9 P-V2-TERRAIN-ORT** (1) : §10.5
- **L10 P-V2-ASSISTENT-STIMME** (1) : §15.3
- **L13 P-FICHE-VERTRAG** (2) : §16.3, §16.4
- **L11 P-V2-PILOT-PULT** (3) : §17.1, §17.3, §17.4

## Lots à créer (3 lignes chacun : quoi, où, clé proposée)

Règles communes : branche depuis la prod, clé livrée AUS, AUS = Planspiel à l'octet (banc exact), AN = banc de montage + capture 390 ; aucun écran de paie, Projekte exclu ; chargement à la demande (import()) pour ne pas grossir l'ouverture du Planspiel.

### L1 — P-V2-LAGE (9 parties)
- Quoi : monter les morceaux de la Lage V2 déjà en prod (Fünf Fragen, Drei Gesten, Warum, Überfällig-Marke, Antwort, VertragFelder, Basis-Auftrag, Ziele « Mit Lage abgleichen », poste de direction) dans le Planspiel.
- Où : nouvel onglet « Lage » à côté de « Überblick » (src/modules/planspiel1215/host/, import à la demande des composants de src/modules/v2/ansicht/lage/), mêmes droits que la Lage (Leitung).
- Clé : planspiel:v2_lage_1221, livrée AUS ; AUS = Planspiel à l'octet ; banc AN : l'onglet monte les mêmes composants que le Leitstand, aucune lecture nouvelle.

### L2 — P-V2-TAFEL-BAHNHOF (6 parties)
- Quoi : ouvrir la Tafel V2 du maillon (mesuré / estimé / prévu, trois calculs, perte et corrections, heures distinctes, preuves LV) au clic sur une gare 1–7.
- Où : intérieur des gares g1…g7 (host/innen.js, lesen/innen) + composants de src/modules/v2/ansicht/tafel et tafelZusatz.
- Clé : planspiel:v2_tafel_bahnhof_1221, AUS ; Lohn (gare 6) reste « nur sichtbar », jamais lu.

### L3 — P-V2-ZEIT-ORT (6 parties)
- Quoi : l'écran Zeit V2 (manque −53 / machbar, quatre dates, prévision contre réel, semaine suivante d'origine et recalculée, moteur « neu bewerten ») dans le lieu « Zeit ».
- Où : intérieur du lieu ort.zeit et la flèche « KW › » de l'en-tête (host/ZeitLeiste.jsx) ; composants de src/modules/v2/ansicht/zeit et zeitluecken1220.
- Clé : planspiel:v2_zeit_ort_1221, AUS.

### L4 — P-V2-DOSSIER-INNEN (9 parties)
- Quoi : le dossier V2 (identité et copie, responsable, cycle de vie, plusieurs ordres, Zuordnung bestätigen, reprise partielle, Selbst-Fälle, lancement L0) ouvrable depuis le Planspiel.
- Où : « Netz der Abläufe » › niveau « Dossier » (lesen/innen/ansicht/AblaufAnsicht.jsx) et « Läuft » ; composants de src/modules/v2/ansicht/dossierwarum, entscheidung, ausfuehrung, selbst.
- Clé : planspiel:v2_dossier_innen_1221, AUS ; gestes réels seulement par les portes existantes (aucune écriture nouvelle).

### L5 — P-V2-WENN-R3 (11 parties)
- Quoi : brancher « Wenn? » et « Probe » sur les écrans R3 réels (Szenarien, Inverse, Fristen, Choix/Rang, Vergleich, Modi, Krise réelle, Organisation).
- Où : onglet « Wenn? » (data-frage=wenn) et intérieur du lieu « Probe » ; composants de src/modules/v2/ansicht/zwilling, inverse, fristen, rang, choix, kriseEcht.
- Clé : planspiel:v2_wenn_r3_1221, AUS ; ATTEND la décision écrite du Chef qui lève la règle R3 « restent OFF ».

### L6 — P-V2-GEDAECHTNIS-ORT (4 parties)
- Quoi : bilan du soir (Ergebnis), niveaux de preuve, fiche de leçon, mesure de l'intérêt (Nutzen) dans le lieu « Gedächtnis ».
- Où : intérieur du lieu org.gedaechtnis ; composants de src/modules/v2/ansicht/ergebnis, nutzen et src/modules/v2/gedaechtnis.
- Clé : planspiel:v2_gedaechtnis_ort_1221, AUS.

### L7 — P-V2-QUARTIERE-TEAM (4 parties)
- Quoi : dans « Quartiere », la construction d’une équipe (essais 2 et 3 : équipe simultanée, nuitées), le besoin par poste avec sa priorité contractuelle, et lit / matériel / véhicule avec le contrôle du double retrait (ressourcen).
- Où : lesen/innen/ansicht/QuartiereAnsicht.jsx (montage E5) ; moteurs src/modules/v2/teamUnterkunft1219 et kern (vertrag_prioritaet).
- Clé : planspiel:v2_quartiere_team_1221, AUS ; sans nom de salarié (« Personen werden gezählt, nie genannt »).

### L8 — P-V2-KANAL-ORT (1 parties)
- Quoi : historique des échanges (TauschVerlauf) et rappels annulés par la réponse dans le lieu « Kommunikation ».
- Où : intérieur ort.kanal (host/kommunikationQuelle.js) ; composant src/modules/v2/ansicht/tausch/TauschVerlauf.jsx.
- Clé : planspiel:v2_kanal_ort_1221, AUS ; les rappels annulés dépendent de concept:v2_erinnerung_sofort_1218.

### L9 — P-V2-TERRAIN-ORT (1 parties)
- Quoi : voir l'écran Terrain V2 (ce que voit le téléphone d'un salarié) depuis le Planspiel, en lecture, sans nom.
- Où : intérieur prof.mitarbeiter ; composant src/modules/v2/ansicht/terrain (monté par MaHeute.jsx).
- Clé : planspiel:v2_terrain_ort_1221, AUS.

### L10 — P-V2-ASSISTENT-STIMME (1 parties)
- Quoi : ouvrir le Josan-Assistent (5 types de question, contrôle avant geste) depuis le lieu « Stimme ».
- Où : intérieur org.stimme ; src/modules/v2/anschluss/assistent.js.
- Clé : planspiel:v2_assistent_stimme_1221, AUS.

### L11 — P-V2-PILOT-PULT (3 parties)
- Quoi : le plan du pilote (phases, déroulé, passage par rôle, compteurs) sous le Steuerpult.
- Où : host/pupitre/ (nouvelle section en bas du Steuerpult) ; src/modules/v2/pilot/plan.js (pur) et ansicht/pilot.
- Clé : planspiel:v2_pilot_pult_1221, AUS ; aucune clé de paie ni de projet dans le plan (MANUELL).

### L12 — P-RUNDGANG-RECETTE (14 parties)
- Quoi : un « Rundgang » qui rejoue sur la copie les essais E1–E6, H1–H2, le cas du 15.12 et les références 20.x, avec la valeur obtenue et la date simulée.
- Où : bouton « Rundgang » existant de la ville (PlanspielTor.jsx) ; données de src/modules/v2/recette et referenzen.
- Clé : planspiel:rundgang_recette_1221, AUS ; rien n'est écrit, tout sur copie.

### L13 — P-FICHE-VERTRAG (2 parties)
- Quoi : sous « Stand » de chaque fiche, le résultat du contrôle de contrat (relation, créneau, scénario, décision, mesure) et le temps de calcul mesuré.
- Où : fiche O7 (lesen/fiche) ; src/modules/v2/anschluss/vertragEcht.js.
- Clé : planspiel:fiche_vertrag_1221, AUS ; « nicht gemessen » tant qu'aucune mesure.

### L14 — P-V2-PRAEFERENZEN (1 parties)
- Quoi : préférences véhicule, matériel, bureau dans la proposition d'équipe.
- Où : saisie au bureau (à créer) + affichage dans « Quartiere » (L7).
- Clé : concept:v2_praeferenzen_1220 (déjà proposée) ; ATTEND la réponse du Chef à la question 7.3 (CONCEPT-LOTS-1220 §2).

## Captures

| Fichier | Endroit |
|---|---|
| [01-ueberblick.jpg](captures-planspiel-carte-1221/01-ueberblick.jpg) | Planspiel › Überblick (la ville) |
| [02-laeuft.jpg](captures-planspiel-carte-1221/02-laeuft.jpg) | Planspiel › Läuft |
| [03-mein-platz.jpg](captures-planspiel-carte-1221/03-mein-platz.jpg) | Planspiel › Mein Platz |
| [04-wenn.jpg](captures-planspiel-carte-1221/04-wenn.jpg) | Planspiel › Wenn? |
| [05-einstellen.jpg](captures-planspiel-carte-1221/05-einstellen.jpg) | Planspiel › Einstellen |
| [06-v2-stadt.jpg](captures-planspiel-carte-1221/06-v2-stadt.jpg) | Planspiel › sous la ville (montage du composant) : couche V2 « Verdikte auf den Baustellen » |
| [07-v2-zwei-baustellen.jpg](captures-planspiel-carte-1221/07-v2-zwei-baustellen.jpg) | Planspiel › sous la ville › « Zwei Baustellen, ein Mitarbeiter » |
| [08-v2-krise-abc.jpg](captures-planspiel-carte-1221/08-v2-krise-abc.jpg) | Planspiel › sous la ville › « Krise A · B · C » |
| [09-steuerpult.jpg](captures-planspiel-carte-1221/09-steuerpult.jpg) | Planspiel › sous la ville : Steuerpult |
| [10-baustelle.jpg](captures-planspiel-carte-1221/10-baustelle.jpg) | Planspiel › Karte › maison Baustelle A › intérieur |
| [11-netz.jpg](captures-planspiel-carte-1221/11-netz.jpg) | Planspiel › Karte › « Netz der Abläufe » |
| [12-zwilling.jpg](captures-planspiel-carte-1221/12-zwilling.jpg) | Planspiel › Karte › « Der Zwilling » |
| [13-stoerungen.jpg](captures-planspiel-carte-1221/13-stoerungen.jpg) | Planspiel › Karte › « Störungen » |
| [14-kanal.jpg](captures-planspiel-carte-1221/14-kanal.jpg) | Planspiel › Karte › « Kommunikation » (Signal) |
| [15-vorausschau.jpg](captures-planspiel-carte-1221/15-vorausschau.jpg) | Planspiel › Karte › « Vorausschau » |
| [16-gedaechtnis.jpg](captures-planspiel-carte-1221/16-gedaechtnis.jpg) | Planspiel › Karte › « Gedächtnis » |
| [17-probe.jpg](captures-planspiel-carte-1221/17-probe.jpg) | Planspiel › Karte › « Probe » |
| [18-gare-g4.jpg](captures-planspiel-carte-1221/18-gare-g4.jpg) | Planspiel › Karte › gare 4 « Durchgeführt » |
| [19-zeit.jpg](captures-planspiel-carte-1221/19-zeit.jpg) | Planspiel › Karte › « Zeit » |
| [20-mitarbeiter.jpg](captures-planspiel-carte-1221/20-mitarbeiter.jpg) | Planspiel › Karte › « Der Mitarbeiter macht die Stunde » |
| [21-quartiere.jpg](captures-planspiel-carte-1221/21-quartiere.jpg) | Planspiel › en-tête › bouton « Quartiere » |
| [22-liste.jpg](captures-planspiel-carte-1221/22-liste.jpg) | Planspiel › bascule « Liste » |
| [24-kw-zurueck.jpg](captures-planspiel-carte-1221/24-kw-zurueck.jpg) | Planspiel › en-tête › KW ‹ (une autre semaine, Zeitregler) |
| [25-unterkunft.jpg](captures-planspiel-carte-1221/25-unterkunft.jpg) | Planspiel › Karte › maison « Unterkunft » › intérieur |
| [26-verwaltung.jpg](captures-planspiel-carte-1221/26-verwaltung.jpg) | Planspiel › Karte › maison « Verwaltung » › intérieur (jumeau d'un bureau) |
| [27-netz-einstellen.jpg](captures-planspiel-carte-1221/27-netz-einstellen.jpg) | Planspiel › Karte › « Der Zwilling » › Einstellen |

Le texte visible de chaque vue est dans `captures-planspiel-carte-1221/texte.json` (preuve de ce que montre l'écran).
Refaire : `node scripts/planspiel-carte-1221/carte-390.mjs` (toutes) ou `--nur=06-v2-stadt,…`.
