# L3 P-V2-ZEIT-ORT — résultat par partie (compte 3, 21.12.2026, ordre n°138)

Branche `c3/planspiel-v2-zeit-ort-1221` (depuis la prod 173df27d63). Clé `planspiel:v2_zeit_ort_1221`, livrée AUS. Fiche : `docs/schalter/planspiel-v2-zeit-ort-1221.md`.
Chemin commun : **Planspiel › Karte › lieu « Zeit »** (profil Leitung : chefin, master) → l'intérieur « Zeit » (Zurück, fil « Stadt › Zeit », Einstellen, « Alle Objekte des Orts „Zeit“ » = l'intérieur d'hier, gardé).
Dépend de `planspiel:innen_ansicht_1218` AN (le moteur des intérieurs).

| § | Partie | Résultat | Chemin dans le Planspiel / cause | Capture |
|---|---|---|---|---|
| 2.3 | −53 et « machbar » ensemble | **FAISABLE** (chiffres : « nicht gemessen ») | Zeit › « Fehlende Personentage und offene Stellen » : les deux libellés (Deckung, Machbarkeit), ce que chacun mesure et ce qui lui manque, l'explication du moteur. Le Planspiel ne lit pas la prévision de couverture ni le contrôle de la semaine : les deux chiffres restent « nicht gemessen » (jamais 0). | [apres-2-3](captures-planspiel-v2-zeit-ort-1221/apres-2-3.jpg) |
| 13.2 | Quatre dates d'un fait | **FAISABLE** | Zeit › « Bezugszeit, vier Daten je Fakt, Prognose gegen Ist » : bloc « Vier Daten je Fakt (Berliner Zeit) » ; cartes réelles « Vier Daten je Fakt » (concept:v2_vier_daten_basis_1220) et « Damals gewusst, heute bekannt » (concept:v2_wissen_am_1220). Sans lecture : « nicht gelesen ». | [apres-13-2-13-4-13-5](captures-planspiel-v2-zeit-ort-1221/apres-13-2-13-4-13-5.jpg) |
| 13.4 | Prévisions vérifiables | **FAISABLE** | Même bloc : « Prognosefehler je Horizont » (24 Std., 7, 30, 90 Tage, über 90) ; carte réelle « Prognose gegen Ist » (concept:v2_prognose_echt_1219, non lue en prod → « nicht gelesen · Lesung aus »). | [apres-13-2-13-4-13-5](captures-planspiel-v2-zeit-ort-1221/apres-13-2-13-4-13-5.jpg) |
| 13.5 | Prévision juste | **FAISABLE** | Même bloc : « Prognose gegen Ist · jedes Ziel zu seinem Stichtag, nie addiert » ; sans mesure : « nicht gemessen ». | [apres-13-2-13-4-13-5](captures-planspiel-v2-zeit-ort-1221/apres-13-2-13-4-13-5.jpg) |
| 13.6 | Semaine suivante illisible | **FAISABLE** | Zeit › « Folgewoche: ursprüngliche und neu berechnete Variante » : cartes « Folgewoche · Lesung und Variante » (concept:v2_vergleich_folgewoche_1220, non lue → « nicht gelesen · Lesung aus ») et « Variante · ursprünglich und neu berechnet » (concept:v2_variante_neu_1220). Écart : la flèche « KW › » de l'en-tête n'est pas touchée (la carte la proposait) ; la partie est dans le lieu. | [apres-13-6](captures-planspiel-v2-zeit-ort-1221/apres-13-6.jpg) |
| 16.8 | Recalculer / nouvel accord | **FAISABLE** | Zeit › « Neu rechnen oder neue Zustimmung » : le tableau unique (Änderung, neu geprüft, Entscheidung) ; avec fix:v2_neubewerten_einheit_1220 AN, « Entscheidung des Motors » (neu rechnen / neue Zustimmung einholen / bleibt, wie es ist). | [apres-16-8](captures-planspiel-v2-zeit-ort-1221/apres-16-8.jpg) |

Avant : [avant-19-zeit](captures-planspiel-v2-zeit-ort-1221/avant-19-zeit.jpg) (clé AUS : l'intérieur d'hier du lieu « Zeit ») ; haut de la vue : [apres-zeit-oben](captures-planspiel-v2-zeit-ort-1221/apres-zeit-oben.jpg) ; intérieur d'hier gardé : [apres-objekte](captures-planspiel-v2-zeit-ort-1221/apres-objekte.jpg) ; profil hors Leitung, clé AN : [apres-andere-profil](captures-planspiel-v2-zeit-ort-1221/apres-andere-profil.jpg) (= avant).
Texte visible de chaque capture : `captures-planspiel-v2-zeit-ort-1221/texte.json`. Refaire : `node scripts/planspiel-carte-1221/carte-390.mjs --vues=vues-zeit-ort-1221.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-v2-zeit-ort-1221`.

## Banc

- `src/modules/planspiel1215/host/__tests__/zeit-ort-1221.test.jsx` : 12/12 en UTC et en Europe/Berlin.
- AUS = octet : aucun élément détourné (zeitOrtWas null pour toute la table, clé absente / « aus » / illisible) ; capture « avant » de la branche = capture « avant » de la prod 173df27d63 (texte identique) ; profil hors Leitung avec clé AN = prod (texte identique).
- Voisins (src/modules/planspiel1215, v2/pilot, v2/ansicht/zeit, v2/ansicht/zeitluecken1220, src/__tests__/schalter), UTC et Europe/Berlin : 15 rouges, les mêmes dans les deux fuseaux, tous déjà rouges sur la prod (baustellen-1218 ×5, gleich-leitstand-1216 ×6, ablaeufe-v2-1216 ×2, garde-ecran — ligne innenQuellen1220.js:132, pas mes fichiers —, fichiers garde-lecteurs, d2-leser-paritaet, f2-gruppe8-runbook). 0 nouveau rouge.
- Générés : fichenIndex.json et schalterManifest.json régénérés par leurs scripts ; `--pruefen` 0 (zwilling-fichen-index, messung-schalter-manifest, pglite-ausschluss-1219).

## Écarts déclarés

0. Fusion en avant de la prod c4640bbdd1 (L6 Gedächtnis) : le banc gedaechtnis-ort-1221 fige la liste exacte du registre `ANSICHTEN` ; règle repli : `zeitort` n'y est plus, la vue est chargée par le moteur (`innenMotor.jsx#ansichtMit`).

1. **Pas de ligne dans `src/modules/v2/pilot/plan.js`** : son banc `pilot-173-174` (« liste exacte ») n'y admet que les fiches concept-v2-* et une liste d'exceptions écrite dans le banc ; ajouter la ligne le rendait rouge. Règle repli : le banc n'est pas modifié, la ligne est retirée.
2. §2.3 : les deux chiffres ne sont pas lus dans le Planspiel (« nicht gemessen ») ; la forme, l'explication et ce qui manque sont là.
3. La vue remplace, pour la Leitung et clé AN, l'intérieur générique du lieu « Zeit » ; celui-ci reste à un clic (« Alle Objekte des Orts „Zeit“ »).
4. Banc de capture : `carte-390.mjs` reçoit `--vues` et `--sortie` (défaut inchangé) ; mes vues attendent la couche des intérieurs (≈ 6 s dans la scène) avant de cliquer — la capture 19-zeit de la carte a été prise avant (elle montre la fiche).
