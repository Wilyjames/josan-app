# `fix:planspiel_texte_1219` — Planspiel: Texte der Stadt ohne Wiederholung, ohne interne Namen, „nicht gelesen“ statt „keins“ (PLANSPIEL-3, audit visuel 390, 19.12.2026)

**Clé** : `read_from["fix:planspiel_texte_1219"]` = "an". Livrée AUS (absente). **Empfehlung: an**.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“ (Stadt, Fiche, Einstellen) und das Inneres eines Elements. Der Mitarbeiter hat kein Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → les textes d'hier, octet pour octet : côté ville, le plan (PLANSPIEL-3, `docs/planspiel-1215/plan/*.js`) garde ses anciens textes ; côté intérieurs, `src/lib/fixPlanspielInnenTexte1219.js` rend le texte reçu tel quel et `InnenAnsicht.jsx` le nom d'hier (bancs `innen-texte-1219` ② AUS, `innen-ansicht` 42/42). Rien ne reste en base : la clé ne fait aucune lecture ni écriture, aucune donnée, aucun stockage, aucune migration. Pour revenir en arrière : mettre la clé à AUS (ou la retirer), sans déploiement.

**Pourquoi** : relevés visuels du 19.12 (PLANSPIEL-3, VISUEL 1219 et LIVRAISON §B, `scripts/planspiel-1219/visuel-390.mjs --fix --innen`) : des textes de chantier et des noms internes étaient visibles. Règle : un écran dit un vrai nom lu, sinon il se tait.

**Ce que fait la clé** :
- Ville / Fiche / Einstellen (PLANSPIEL-3, VISUEL 1219) : titre répété, doublons, « keins/keine » → « nicht gelesen », noms internes d'Einstellen → nom LU sinon masqués, deux lieux du même nom portent leur famille. Détail : `docs/plan-1217/pose-m/PLANSPIEL-VISUEL-390-CORRECTIFS.md`.
- Intérieurs (PLANSPIEL-2, TEXTE 1219) : l'état d'une maison du Zwilling « läuft im Code » → « in Betrieb », « noch nicht programmiert » → « geplant » (étiquette seulement ; une phrase de la fiche qui le dit reste du contenu lu) ; un lien vers un intérieur « Kraftstoff (Innen) » → « Kraftstoff » (le nom du domaine) ; domaine sans nom → pas de lien. Une source non lue sans mot allemand (« zzz: nicht gelesen. ») → « Eine weitere Quelle: nicht gelesen. » (jamais une clé de machine à l'écran).

**Valeurs par défaut** : aucune valeur à poser (la clé seule ; source : ces lots).

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun texte de paie n'est montré ni changé).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun lecteur changé (les modèles sont les mêmes), aucun fichier épinglé touché ; InnenAnsicht.jsx : 5 lignes complétées, aucune ajoutée.

**Fichiers** : intérieurs — `src/lib/fixPlanspielInnenTexte1219.js` (nouveau), `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` (import, Zustand, zielName « innen », LinkKnopf, sources non lues) ; ville — voir le rapport de PLANSPIEL-3 ci-dessus.

**Bancs** : `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/innen-texte-1219.test.jsx` (① la clé ; ② AUS = textes d'hier ; ③ AN = aucun texte de chantier dans les intérieurs du Zwilling, nom du domaine sinon rien) ; ville : `src/modules/planspiel1215/host/__tests__/visuel-1219-browser.test.js` (PLANSPIEL-3). ; navigateur : `node scripts/planspiel-1219/innen-ids-1219.mjs` (6 domaines, chefin + einsatzleiter, 390 + 1280, clé AN : 0 id technique visible ; non lancé clé AUS).

**Ordre d'allumage** : après `planspiel:innen_ansicht_1218` et les clés des intérieurs pour la partie intérieurs ; la partie ville n'en dépend pas.
