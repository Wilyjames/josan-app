# fix:planspiel_innen_form_1219

**Clé** : `read_from["fix:planspiel_innen_form_1219"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements (allgemeine Ansicht, Profil mit Austausch-Gitter, Signale, Baustelle, Mitarbeiter). Le Mitarbeiter n'a pas de Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → `innenCss()` (lesen/innen/ansicht/stil.js) n'ajoute rien : la feuille des intérieurs est la même chaîne qu'avant, octet pour octet (banc `innen-form-1219`, ① AUS). Pour revenir en arrière : mettre la clé à AUS (ou la retirer), sans déploiement.

**Pourquoi** : mesure LIVRAISON-COMPLETE §B (PLANSPIEL-3, 19.12, `scripts/planspiel-1219/visuel-390.mjs --innen`), intérieurs AN, au téléphone :
- la grille « Austausch » (table.p3a-gitter, 4 colonnes) sortait de l'écran : 246 cellules / en-têtes hors écran (chefin 360/390) ;
- dans les lignes posées en bloc (pi-zeile en display:block), le titre et « nicht gelesen » se recouvraient : 112 chevauchements pi-t / pi-k.

**Ce que fait la clé** (règles `INNEN_FORM_CSS`, ajoutées à la fin de la feuille, forme seule) :
- `.pi-zeile > .pi-t / .pi-k` en inline-block (chacun d'un seul tenant), un espace de .5rem avant « nicht gelesen » ;
- jusqu'à 47.99em : la grille en `table-layout:fixed`, police ≥ .75rem, cellules qui coupent les mots (hyphens), 1re colonne 38 %.
Mesuré clé AN : hors écran 246 → 0, chevauchement 112 → 0 ; tournée complète (5 profils × 360/390/414/1280 × clair/sombre, 680 vues d'intérieurs) : 0 débordement, 0 chevauchement dans pi-* / p3a-*.

**Ce que la clé ne fait PAS** : aucun texte changé, aucune lecture, aucune écriture, aucun lecteur changé ; aucun fichier épinglé touché ; InnenAnsicht.jsx non touché.

**Fichiers** : `src/modules/planspiel1215/lesen/innen/ansicht/stil.js` (import de `src/lib/schalterKarte.js`, `INNEN_FORM_SCHALTER`, `INNEN_FORM_CSS`, fin de `innenCss()`).

**Bancs** : `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/innen-form-1219.test.js` (① AUS = feuille d'avant pour toute valeur non « an » et carte illisible ; ② AN = feuille d'avant + INNEN_FORM_CSS, rien d'autre ; ③ pas de px sauf 1px). Preuve navigateur : visuel-390, intérieurs AN + clé AUS = base 05c243159a (136/136 vues, constats identiques).

**Ordre d'allumage** : `planspiel:innen_ansicht_1218` et les `planspiel:innen_<domaine>_1218` d'abord, puis `fix:planspiel_null_1218`, puis `fix:planspiel_innen_form_1219`. Sans `planspiel:innen_ansicht_1218`, la clé n'a aucun effet (les intérieurs ne sont pas montés).
