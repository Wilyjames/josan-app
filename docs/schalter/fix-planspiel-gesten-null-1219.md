# fix:planspiel_gesten_null_1219

**Clé** : `read_from["fix:planspiel_gesten_null_1219"]` = "an". Livrée AUS (absente). **Empfehlung: an**.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Ablaufs und Inneres des Zwillings. Der Mitarbeiter hat kein Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → `lesen/innen/ablauf.js` et `lesen/innen/zwilling.js` rendent `gesten: []` comme avant : modèle et HTML identiques, octet pour octet (banc `gesten-null-1219`, ② AUS). Rien ne reste en base : la clé ne fait aucune lecture ni écriture, aucune donnée, aucun stockage, aucune migration. Pour revenir en arrière : mettre la clé à AUS (ou la retirer), sans déploiement.

**Pourquoi** : question de PLANSPIEL (vérif CSS de `planspiel:ablauf_innen_1218`) : l'intérieur d'un Ablauf affichait « 0 Gesten ». Le lecteur écrivait `gesten: []` en dur ; zwilling.js aussi. Un 0 écrit en dur n'est pas une lecture (règle du Chef : « nicht gelesen » au lieu de 0). Décision COORD 19.12 (P-48) : sous clé neuve, AUS.

**Ce que fait la clé** (lue dans `quellen.karte`, la carte read_from que l'hôte passe déjà à chaque lecteur ; `_innen.js#gestenNullAn`) :
- intérieur d'un Ablauf : les gestes de SES pas, une par geste (catalogue, paie exclue, absence tue), lien « nicht gelesen » (aucune table d'écrans pour un Ablauf transversal) ; aucune geste montrable (paie, absence, aucun pas) → « nicht gelesen » ;
- intérieur du Zwilling : aucune geste lue → « nicht gelesen ».
Mesuré (banc ③, 5 profils chefin, master, teamleiter, einsatzleiter, verwaltung) : 0 « 0 Gesten ».

**Valeurs par défaut** : aucune valeur à poser (la clé seule ; source : ce lot).

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucune geste de paie n'est montrée).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun hôte changé, aucun fichier épinglé touché ; InnenAnsicht.jsx non touché (la vue montre déjà une chaîne telle quelle).

**Fichiers** : `src/modules/planspiel1215/lesen/innen/_innen.js` (GESTEN_NULL_SCHALTER, gestenNullAn), `lesen/innen/ablauf.js`, `lesen/innen/zwilling.js`.

**Banc** : `src/modules/planspiel1215/lesen/innen/__tests__/gesten-null-1219.test.jsx` (① la clé : seulement « an » ; ② AUS = gesten [] et HTML identique, Abläufe et Zwilling, 5 profils ; ③ AN = aucun « 0 Gesten », 5 profils). Branche reprise/planspiel2-ablauf-gesten-1219 @ 278f189417.

**Ordre d'allumage** : `planspiel:innen_ansicht_1218`, puis `planspiel:ablauf_innen_1218` / `planspiel:innen_zwilling_1218`, puis cette clé. Sans les intérieurs montés, elle n'a aucun effet.
