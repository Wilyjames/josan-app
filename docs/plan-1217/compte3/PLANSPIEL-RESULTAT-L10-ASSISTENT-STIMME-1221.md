# L10 P-V2-ASSISTENT-STIMME — résultat par partie (K-PS-QUARTIERE, compte 3, 21.12.2026, ordre n°138)

Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0). Branche du lot : `c3/planspiel-assistent-stimme-1221`, partie de la prod 173df27d63, prod 5dbcd8167e fusionnée en avant.
Clé : `planspiel:v2_assistent_stimme_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-assistent-stimme-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`). Profils : ceux qui ouvrent le lieu « Stimme » ; la réponse applique les droits du profil (vue « plan »).
Captures 390 : `docs/plan-1217/compte3/captures-planspiel-assistent-stimme-1221/` (banc `scripts/planspiel-lots-1221/lot-390.mjs --lot=assistent-stimme`, scène de la carte + état INVENTÉ des bancs V2 `?stand=echt` ; 0 « € »).

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Clés dont la partie dépend (les siennes, inchangées) | Captures |
|---|---|---|---|---|---|
| 15.3 | Questions à l'Assistent (six types) | **FAISABLE** | Planspiel › Karte › « Stimme » › bouton « Josan-Assistent ↓ » › un exemple (« Baustelle annehmen? », « Bestätigungen sinken », « Entscheidungen bis … », « Fahrer fällt aus », « Anschaffung », « Nach der Entscheidung ») ou une question tapée › « Fragen » : la réponse du Zwilling + « So wurde gerechnet » (Stand, Umfang, Herkunft, Rechnung, Fehlende Daten, Vorgeschlagene Aktion) | concept:v2_assistent_1218 (AN) ; réponses par type : clés moteur concept:v2_assistent_typen_1220, _option_gueltig_1220, _deckung_1220, _deckung_funktion_1220, _kontext_1220 (état en prod non lu) ; données : concept:v2_echte_daten_1217 | vorher-stimme, nachher-oben, nachher-sprung, nachher-15.3-annehmen, nachher-15.3-fahrer, nachher-15.3-getippt, nachher-15.3-motor-annehmen, nachher-15.3-motor-fahrer |
| 15.3 | « Personal einstellen? » | **FAISABLE** | même chemin › « Personal einstellen? » : « Drei Zahlen, die Verschiedenes messen » | concept:v2_assistent_1218 | nachher-15.3-einstellen |
| 15.3 | Demande d'action : jamais exécutée, contrôlée comme l'écran métier | **FAISABLE** | même chemin › « Aktion (nur geprüft) » : « Ausführen kann ich das nicht … » ; avec concept:v2_assistent_anwendung_1220 : « Prüfung wie im Fachbildschirm: nicht freigegeben » + les raisons | concept:v2_assistent_1218 ; concept:v2_assistent_anwendung_1220 (état en prod non lu) | nachher-15.3-aktion, nachher-15.3-motor-aktion |

Écarts déclarés :
1. AssistentFrage* (épinglé) n'est pas monté : le lieu appelle EN AMONT son lecteur, le domaine V2 de l'Assistent (`V2_DOMAENE.leser` de `v2/anschluss/assistent.js` = `v2Antworten` + son cadre), comme l'ordre le demande. Le bloc est dans `src/modules/v2/ansicht/planspiel1221/AssistentStimme.jsx` ; l'hôte `host/assistentStimmeAnsicht1221.jsx` n'importe de la V2 que ce fichier, nommé dans la liste V2_HOSTS du banc `v2/zeit/__tests__/zeit.test.js` (une ligne ajoutée).
2. Banc `v2/pilot/__tests__/pilot-173-174.test.js` : la liste exacte `HORS_V2` reçoit la fiche de la clé (même voie que L6 et L7). À la fusion des lots L6/L7/L10/L14, cette ligne est la même : prendre l'union des fiches.
3. Les réponses par type (Option, Übung, contrôle d'action) dépendent des clés moteur de l'Assistent (lot 1220), dont l'état en prod n'est pas lu ici : sans elles, la réponse est la même vue d'ensemble de la semaine (captures nachher-15.3-*) ; avec elles, la ligne par type s'ajoute (captures nachher-15.3-motor-*). Le lieu ne change rien à ces clés.
4. Le titre du lieu reste celui d'hier (« Kommunikation ») : l'intérieur d'hier est gardé tel quel, le bloc vient en dessous.
5. Données : l'état que l'app a déjà chargé (`appStand`) ; rien chargé → « Verdikte des Zwillings: der Wochenplan ist nicht gelesen. » (banc). Rien d'inventé montré comme réel ; les captures utilisent l'état inventé des bancs (codes MA-01, pas de nom).
6. AUS = octet : banc `assistent-stimme-1221.test.jsx` (was() identique sur les 1 412 éléments de la table et lesen("org.stimme") identique, clé absente / « aus » / « true » / illisible) ; capture vorher-stimme = la ville d'hier.
7. Le test de liste des vues (`ANSICHTEN`) du banc L6 est rendu non exclusif dans la correction L6 (les domaines de L6 et L10 coexistent après fusion).

Banc : `src/modules/planspiel1215/host/__tests__/assistent-stimme-1221.test.jsx` 15/15 en UTC et en Europe/Berlin (avec zeit.test, lot6-konvergenz, pilot-173-174 : 76/76).
Voisins larges (toute la V2 `src/modules/v2`, le Planspiel `src/modules/planspiel1215`, `src/lib/assistent`, les deux manifestes) : en UTC, 174 rouges de la prod 5dbcd8167e + 1 ; en Europe/Berlin, les mêmes + 3. Les rouges en plus sont des courses de la machine chargée, verts rejoués seuls sur cette branche : `v2/ansicht/__tests__/wochenplan-v2-unten-1220-browser.test.js` (mesure au navigateur) et `v2/__tests__/c2-cles-2bis-1219.test.js` (un autre banc crée un fichier temporaire pendant son parcours). 0 nouveau rouge dû au lot.
Générés : `scripts/zwilling-fichen-index.mjs --pruefen` et `scripts/messung-schalter-manifest.mjs --pruefen` : 0.

## Correctif K-PS-QUART2 (21.12.2026) — garde zeit V2_HOSTS, prod ebbec784f9 fusionnée en avant

La liste V2_HOSTS ne change pas (COORD2 n°146) : `git diff ebbec784f9 -- src/modules/v2/zeit/__tests__/zeit.test.js` est vide. `v2/ansicht/planspiel1221/AssistentStimme.jsx` est retiré ; le bloc vit dans `planspiel1215/host/assistentStimmeBlock1221.jsx`, sans aucun import de la V2.

| § | Partie | Résultat après correctif | Voie |
|---|---|---|---|
| 15.3 | Questions à l'Assistent (six types), « Personal einstellen? », demande d'action contrôlée | **FAISABLE** | `lib/assistent/wissen/stellen.js` (hôte inscrit → `anschluss/assistent.js`) : `wissenStellenFuerDomain("v2_verdikte")` = le même `V2_DOMAENE.leser` ; état : `MONTAGE_LESER.quartiere().stand` (innenMotor.jsx, cible `anschluss/appStand.js` inscrite) |

Écarts du correctif :
1. Droit : la porte des domaines applique en plus le menu du profil de la ville (vue « plan ») ; sans elle, son refus « … gehört nicht zu deinem Bereich. ».
2. « So wurde gerechnet » : les six lignes de cadre viennent de la réponse elle-même (`mitRahmen`, clé `concept:v2_audit_14_15_1219`) au lieu de `rahmenZeilen` (v2/gedaechtnis, pas de voie) ; clé aus → la ligne « So wurde gerechnet: hier nicht verfügbar. ». Captures après correctif : `captures-planspiel-assistent-stimme-1221/fix-*.jpg` (scène sans cette clé).
3. Liste exacte `ANSICHTEN` du banc L6 (prod) : + `assistent_stimme` (union, comme HORS_V2).
4. `host/innenMotor.jsx` : seul le câblage du lot (aucun import de la V2 ajouté ; ses cibles V2 d'hier inchangées).
