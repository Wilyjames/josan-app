# Planspiel · lot L1 P-V2-LAGE — résultat par partie (C3, 21.12.2026, ordre n°138)

Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0), lot L1.
Branche : c3/planspiel-v2-lage-1221, partie de la prod 173df27d63. Clé neuve **planspiel:v2_lage_1221**, livrée **AUS**
(fiche `docs/schalter/planspiel-v2-lage-1221.md`, 1 ligne dans `src/modules/v2/pilot/plan.js`).

**Où** : Mein Zwilling › onglet « Planspiel » › sous la ville (juste après le Steuerpult) › section **Lage** › « Lage öffnen »,
puis un des trois onglets « Lage », « Mein Regelkreis », « Abläufe je Dossier ». « Was finde ich hier? » liste les neuf parties.
Profils : Geschäftsführung, Administrator (les droits de la Lage). Montage : par le Steuerpult (`host/pupitre/Pupitre.jsx`,
4 lignes complétées, aucune ajoutée) ; l'onglet « Lage » monte l'écran **Leitstand** tel que Mein Zwilling › Lage le monte
(la Lage V2 en tête), en lecture. Aucun fichier épinglé ni aucun fichier de la V2 touché.

Choix déclaré : la carte proposait un onglet « Lage » à côté de « Überblick ». Cette barre est dans la ville générée
(`planspiel.gen.js`, depuis la maquette validée) et sa porte React est `PlanspielTor.jsx` (épinglé) : la section est posée
SOUS la ville, par le Steuerpult que `PlanspielTor` rend déjà. Premier essai par le relais V2 (`stadtHost.jsx`) : refusé par
les gardes V2 (chaîne vers la paie par le calcul de la semaine, nouvel importeur de la V2) → repli, le code revient au banc.
Conséquence : la section suit la porte du Steuerpult (`planspiel:pupitre_1217`, AN en prod, ordre n°71).

| § | Partie | Résultat | Chemin dans le Planspiel | Captures 390 (avant · après) |
|---|---|---|---|---|
| 1.1 | Ce que Josan doit décider | **FAISABLE** | Lage › onglet « Lage » › carte « Fünf Fragen » (sous « noch zu klären ») | [avant](captures-planspiel-v2-lage-1221/1-1-fuenf-fragen-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/1-1-fuenf-fragen-nachher.jpg) |
| 2.1 | Même jour, plusieurs questions | **FAISABLE** (dossier des Abläufe) · **BLOQUÉ** (« Mit Lage abgleichen ») | Lage › onglet « Abläufe je Dossier » (AblaeufeDossierKarte). « Mit Lage abgleichen » : `zieleLageAbgleich1220.js` est un moteur SANS écran (l'hôte Steuerung reste OFF par décision) ; le monter = écrire un écran neuf, hors du cadre « monter l'existant » | [avant](captures-planspiel-v2-lage-1221/2-1-ablaeufe-dossier-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/2-1-ablaeufe-dossier-nachher.jpg) |
| 2.2 | Les 69 h du lundi | **FAISABLE** | Lage › onglet « Lage » › « Offene Schichten » · « Überfällige filtern » · « Stornos finden ». Au banc : boutons gris « nicht gelesen » (aucune Schicht lue) ; avec la lecture réelle du Leitstand, ils s'ouvrent | [avant](captures-planspiel-v2-lage-1221/2-2-drei-gesten-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/2-2-drei-gesten-nachher.jpg) |
| 5.2 | Schéma « Pourquoi ? » | **FAISABLE** | Lage › onglet « Lage » › un Einsatz › « Ausgewählte Entscheidung » › « Warum? » | [avant](captures-planspiel-v2-lage-1221/5-2-warum-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/5-2-warum-nachher.jpg) |
| 6.5 | Échéance et couleur | **FAISABLE** | Lage › onglet « Mein Regelkreis » (Reihenfolge, Frist) ; onglet « Lage » › « Überfällig » daté | [avant](captures-planspiel-v2-lage-1221/6-5-regelkreis-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/6-5-regelkreis-nachher.jpg) |
| 7.4 | Éviter les faux favorables | **FAISABLE** (chemin monté) — écran Antwort non vu au banc | Lage › onglet « Lage » › un Einsatz › « Varianten öffnen » › Dossier (Antworten offen). L'écran Antwort se pose sous le Dossier RÉEL seulement : au banc (aucune lecture), le Dossier de la copie s'ouvre, sans Antwort. À vérifier sur données réelles | [avant](captures-planspiel-v2-lage-1221/7-4-antwort-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/7-4-antwort-nachher.jpg) |
| 10.2 | Poste de direction | **FAISABLE** | Lage › onglet « Lage » › tête : Stand, Quellen, Umfang (Unternehmen / Baustelle), Festgestellt · Prognose (Simulation seulement sur la copie, comme dans Mein Zwilling) | [avant](captures-planspiel-v2-lage-1221/10-2-leitstand-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/10-2-leitstand-nachher.jpg) |
| 16.2 | Où construire | **FAISABLE** | Lage › onglet « Lage » › « Kennzahlen » (Rückkehr) et « Experte » (Felder des Bedarfs) | [avant](captures-planspiel-v2-lage-1221/16-2-vertrag-felder-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/16-2-vertrag-felder-nachher.jpg) |
| 19.1 | Arbitrages à trancher | **FAISABLE** | Lage › onglet « Lage » › « Kennzahlen » › ligne « Basis » (abgeleitet) | [avant](captures-planspiel-v2-lage-1221/19-1-basis-vorher.jpg) · [après](captures-planspiel-v2-lage-1221/19-1-basis-nachher.jpg) |

Ce que chaque écran montre dépend de SES clés (inchangées) : une partie dont la clé est AUS en prod ne s'y montre pas
plus que dans Mein Zwilling (carte : v2_warum_1218, v2_rot_datum_1220, v2_vertrag_felder_1220, v2_rueckkehr_ecran_1220,
v2_basis_auftrag_1220 « non lu »). Les lectures sont celles de la Lage ; absentes, l'écran dit « nicht gelesen ».

## Captures
`node scripts/planspiel-v2-lage-1221/lage-390.mjs` (banc de la carte, `scripts/planspiel-carte-1221/` repris tel quel ;
même scène + FaulerBildschirm, comme le morceau d'entrée de l'app). AVANT = clé AUS, mêmes autres clés : le bas de la page,
sous le Steuerpult, sans section Lage. APRÈS = clé AN.
Clés des écrans montés simulées AN des deux côtés. Données inventées ; 2.2, 5.2, 7.4 sur la COPIE (marquée « Kopie ·
keine echte Quelle gelesen ») pour montrer un Einsatz ; les autres : « nicht gelesen » (aucune requête hors 127.0.0.1).
Texte visible et relevé de chaque vue : `captures-planspiel-v2-lage-1221/texte.json` (`pruef.da` : la partie est là).

## Écarts
- Les Fälle du Kompass ne sont pas lus dans le Planspiel (`faelle` = null), comme le Leitstand avant leur lecture.
- Pas de lien vers un module depuis le Planspiel (« Schichten prüfen » absent, onGehZu = null).
- « Lage » en lecture (`darf` = false) : les réglages du Leitstand (Soll) restent dans Mein Zwilling.
- Ouvrir « Lage » ou « Mein Regelkreis » fait la même lecture que la Lage de Mein Zwilling, avec son entretien habituel
  (Vorwoche / Prognose, idempotents, profils Leitung) par les portes existantes : aucune porte neuve.
- `pilot-173-174.test.js` : la liste exacte HORS_V2 reçoit la fiche `planspiel-v2-lage-1221.md` (comme n°116 pour
  concept-planspiel-innen-univers-1220.md) : sans elle, la ligne de plan.js demandée ne passe pas ce banc. Aucune assertion affaiblie.

## Banc et voisins
- Banc `src/modules/planspiel1215/host/lage1221/__tests__/lage-ort-1221.test.jsx` : 10/10 en UTC et en Europe/Berlin
  (AUS : porte null, Pupitre.jsx 191 lignes, aucun import de la V2 ; AN : section, neuf parties, trois onglets montés).
- Suite complète en UTC (10 123 fichiers) : aucun rouge ne cite un fichier du lot ; par rapport au premier essai, les 6 rouges
  des gardes V2 sont partis ; 1 rouge Chromium sous charge (telPremium t4-fachbereiche) vert seul, sur la branche et sur la prod.
  Les autres rouges de la suite sont ceux de l'environnement (identiques d'un essai à l'autre).
- Europe/Berlin, voisins (planspiel1215, v2, zwillingRegler, design) : branche 399 rouges, prod 173df27d63 401 rouges ;
  **0 nouveau rouge** (aucun rouge de la branche absent de la prod). UTC, gardes V2 + planspiel1215 + pilot : même jeu que la prod.

## Après fusion en avant de la prod a51a2db41e
- Conflits résolus par union : HORS_V2 (L6, L11, L1) et plan.js (L6 + L1) ; Pupitre.jsx garde la ligne L11 (PilotPultPlatz),
  la porte Lage reste sur lignes complétées (193 lignes = la prod) ; carte-390.mjs = la prod. Générés régénérés par leurs
  scripts (schalterManifest, fichenIndex ; --pruefen 0 ; liste PGlite à jour).
- zeit.test.js et recette.test.js identiques à la prod. R33 vert. Treffer de zeit « V2_HOSTS » : **aucune ligne du lot**
  (restent seulement les lignes de la prod : ficheVertrag1221.js, gedaechtnisOrtAnsicht1221.jsx, PilotPult.jsx), UTC et Berlin.
- Banc du lot 10/10 UTC et Berlin. Voisins (planspiel1215, v2, zwillingRegler, design), branche contre prod a51a2db41e :
  UTC 2 rouges en plus sous charge (bildschirme-1219 vert seul ; wochenplan-v2-unten-1220-browser rouge aussi sur la prod seul,
  mesure de temps) ; Berlin 1 rouge en plus sous charge (audit06-1219, vert seul en UTC et Berlin). **0 nouveau rouge.**
