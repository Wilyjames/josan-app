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
7. CORRECTION (après le premier rendu 7ccafc453d, qui faisait rougir `v2/zeit/__tests__/zeit.test.js` — hôtes de la V2) : le bloc V2 est déplacé dans `src/modules/v2/ansicht/planspiel1221/GedaechtnisV2.jsx`, SANS import de V2Zwilling.jsx (qui atteint la paie-1 : liste-cliquet du banc `v2/__tests__/keine-paie.test.js`, non touchée) ; c'est l'hôte `host/gedaechtnisOrtAnsicht1221.jsx` qui importe la Zwilling-Steuerung et la passe au bloc (même rendu, captures inchangées). L'hôte est nommé dans la liste V2_HOSTS de zeit.test avec ses deux cibles (même voie que les « CORRIGÉ-BANC inter-lots » de cette liste). Le banc des voisins est élargi à toute la V2 (src/modules/v2), au Planspiel et à lib/assistent.
8. Le test de liste des vues (`ANSICHTEN`) de ce banc n'est plus exclusif : le lot L10 ajoute son domaine ; chaque domaine d'hier et `gedaechtnis_ort` restent exigés.

Banc : `src/modules/planspiel1215/host/__tests__/gedaechtnis-ort-1221.test.jsx` 14/14 en UTC et en Europe/Berlin (avec zeit.test, lot6-konvergenz, ergebnis-1218, keine-paie, pilot-173-174 : 0 nouveau rouge ; les 5 rouges keine-paie sont ceux de la prod).
Voisins larges (toute la V2 `src/modules/v2`, le Planspiel `src/modules/planspiel1215`, `src/lib/assistent`, les deux manifestes), après correction : 174 rouges en UTC et 174 en Europe/Berlin, exactement la liste de la prod 5dbcd8167e (0 nouveau rouge, 0 disparu). Générés : --pruefen 0.
