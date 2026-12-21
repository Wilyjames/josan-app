# L6 P-V2-GEDAECHTNIS-ORT — résultat par partie (K-PS-QUARTIERE, compte 3, 21.12.2026, ordre n°138)

Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0). Branche du lot : `c3/planspiel-gedaechtnis-1221`, partie de la prod 173df27d63, prod 5dbcd8167e fusionnée en avant.
Clé : `planspiel:v2_gedaechtnis_ort_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-gedaechtnis-ort-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`). Profil : Geschäftsführung, Administrator.
Captures 390 : `docs/plan-1217/compte3/captures-planspiel-gedaechtnis-1221/` (banc `scripts/planspiel-lots-1221/lot-390.mjs --lot=gedaechtnis`, scène de la carte + porte `faul` de l'app ; données inventées).

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Clés dont la partie dépend (les siennes, inchangées) | Captures |
|---|---|---|---|---|---|
| 1.3 | Usage quotidien (bilan du soir) | **FAISABLE** | Planspiel › Karte › « Gedächtnis » › bouton « V2: Ergebnis · Nutzen ↓ » › Zwilling-Steuerung › « Ergebniskontrolle » : « … besser · … offen » | concept:v2_ecran_steuerung_1218 (ou concept:v2_steuerung_echt_1219), concept:v2_zwilling_suite_1218, concept:v2_ergebnis_1218 (AN, ordre n°130) ; données réelles : concept:v2_ergebnis_echt_1219 (sinon « nicht gemessen ») | vorher-gedaechtnis, nachher-oben, nachher-sprung, nachher-1.3-ergebnis |
| 15.1 | Mémoire de résultat (niveaux de preuve) | **FAISABLE** | même chemin › Ergebniskontrolle › « Nach der Entscheidung » : les six Beweisstufen | idem ; concept:v2_lernen_ln_1220 n'a aucun écran (moteur) : non monté | nachher-15.1-beweise |
| 15.2 | Fiche d'une leçon | **FAISABLE** | même chemin › Ergebniskontrolle › « Lektion » (question, contrôle de charge, règle « kein künstlicher Vergleich ») | idem ; concept:v2_lektion_schwelle_1220 (moteur, sans écran) | nachher-15.2-lektion |
| 18.6 | Mesurer l'intérêt (Nutzen) | **FAISABLE** | Planspiel › Karte › « Gedächtnis » › « Nutzen für Josan » : les dix indicateurs, chacun mesuré ou « nicht gemessen » | concept:v2_ecran_nutzen_1219 (état en prod non lu), concept:v2_messen_1219 ; Geschäftsführung / Administrator | nachher-18.6-nutzen |

Écarts déclarés :
1. L'écran Ergebniskontrolle n'a qu'UN hôte permis (banc `v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` : « le lien est posé par la Steuerung ») : le lieu monte la Zwilling-Steuerung (`V2Steuerung`, V2Zwilling.jsx) et c'est son bouton « Ergebniskontrolle » qui ouvre l'écran (un geste de plus que dans la carte).
2. Banc `v2/pilot/__tests__/pilot-173-174.test.js` : la liste exacte `HORS_V2` reçoit la fiche de la clé (même voie que concept:planspiel_innen_univers_1220) — une clé `planspiel:` avec sa ligne au plan, exigée par l'ordre.
3. Résultats écrits dans ce fichier, pas dans la carte (branche à part : évite que 14 lots modifient la même table).
4. Un profil hors Leitung voit l'intérieur d'hier (capture nachher-einsatzleiter).
5. Données : l'écran Ergebniskontrolle lit les dossiers réels seulement avec concept:v2_ergebnis_echt_1219 (état en prod non lu) ; sans elle il écrit « Entscheidungsdossiers nicht gelesen », « Wochenkette nicht gelesen », « Transportdaten nicht gelesen » (captures 15.1, 15.2) — l'échelle des six Beweisstufen apparaît dès qu'un dossier est lu. Rien d'inventé n'est montré comme réel.
6. AUS = octet : banc `gedaechtnis-ort-1221.test.jsx` (was() identique sur les 1 412 éléments de la table, clé absente / « aus » / illisible ; AN hors Leitung identique) ; capture vorher-gedaechtnis = la ville d'hier.

Banc : `src/modules/planspiel1215/host/__tests__/gedaechtnis-ort-1221.test.jsx` 14/14 en UTC et en Europe/Berlin.
Voisins (src/modules/planspiel1215, v2/pilot, v2/ansicht/{ergebnis,nutzen,zwilling}, manifestes) : 15 rouges en UTC et 15 en Europe/Berlin, les MÊMES que sur la prod 5dbcd8167e (0 nouveau rouge).

## Correctif K-PS-QUART2 (21.12.2026) — garde zeit V2_HOSTS, branche c3/planspiel-gedaechtnis-fix-1221 (partie de la prod ebbec784f9)

Le banc `src/modules/v2/zeit/__tests__/zeit.test.js` (« V2_HOSTS ») relevait 5 lignes de `host/gedaechtnisOrtAnsicht1221.jsx` (V2Zwilling.jsx, zwilling/schalter.js, zwilling/steuerungEcht.jsx, nutzen/V2Nutzen.jsx, nutzen/schalter.js). V2_HOSTS ne change pas (COORD2 n°146). Aucun hôte inscrit n'expose `V2Steuerung` ni `nutzenDazu` (ReglerSeite.jsx ne les exporte pas ; `ReglerAnsicht` ne monte la Steuerung qu'après sa lecture asynchrone, et c'est toute la page Regler) : les 5 imports sont retirés. La clé reste AN.

| § | Partie | Résultat après correctif | Cause |
|---|---|---|---|
| 1.3 | Usage quotidien (bilan du soir) | **BLOQUÉ** — « Hier nicht verfügbar. » sous la clé | la Zwilling-Steuerung n'a pas de voie hors V2 sans nouvel hôte V2_HOSTS |
| 15.1 | Mémoire de résultat | **BLOQUÉ** | idem (passe par la Steuerung › Ergebniskontrolle) |
| 15.2 | Fiche d'une leçon | **BLOQUÉ** | idem |
| 18.6 | Nutzen | **BLOQUÉ** — « Hier nicht verfügbar. » | `nutzenDazu` (v2/ansicht/nutzen) n'est exposé par aucun hôte inscrit |

Le bloc « Was die V2 sich merkt », le bouton « V2: Ergebnis · Nutzen ↓ » et l'intérieur d'hier restent ; chaque partie dit où l'écran reste joignable (Zwilling-Steuerung, Pilot-Bildschirm). Un hôte peut toujours fournir `Ergebnis` / `nutzen` par les props. Banc `gedaechtnis-ort-1221` : les deux tests « écrans montés » remplacés par le contrat BLOQUÉ (assertions strictes) + un test « aucun import de src/modules/v2 ». Captures après correctif : `captures-planspiel-gedaechtnis-1221/fix-*.jpg`.
