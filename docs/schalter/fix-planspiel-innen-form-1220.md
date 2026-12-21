# fix:planspiel_innen_form_1220

**Clé** : `read_from["fix:planspiel_innen_form_1220"]` = "an". Livrée AUS.
**Profil** : tout profil avec Planspiel — « Mein Zwilling », Reiter « Planspiel », ouverture d'un intérieur (Stadt › Kraftstoff …), surtout sur téléphone (390).
**Rückweg** : clé absente, illisible ou différente de "an" → `innenCss()` et tous les textes sont ceux d'hier, à l'octet (banc `innen-form-1220.test.js`, référence calculée dans le même processus).

**Pourquoi** : photo du Chef, prod, 06:19 (docs/plan-1217/compte3/capture-chef-kraftstoff-0619.jpg) — la barre « Zurück / Stadt › … / Einstellen / KW » recouvrait l'en-tête du tableau (« bekommt » coupé) ; une ligne « system » en minuscules ; ordre COORD2 n°86/n°87.

**Ce que fait la clé** :
1. La barre du chemin n'est plus collante (`position:static`) : elle défile avec la page et ne recouvre plus l'en-tête du tableau ; la marge de défilement des blocs est ramenée à .5rem.
2. « system » s'écrit « Automatisch (System) » (tableau Austausch du profil).
3. Aucun mot de code : un id brut (snake_case, « a:b », camelCase) affiché en secours à la place d'un titre (objet, signal, geste, Ablauf) passe par une mise en mots (« ersatz_schichten_suchen » → « Ersatz schichten suchen »). Les titres lisibles ne changent pas.

**Ce que la clé ne fait PAS** : aucune donnée lue ou écrite, aucune migration, aucune nouvelle source ; aucun montant de paie, aucun nom de salarié, aucun motif d'absence ; Projekte non touché ; fichiers épinglés et styles.js intacts (la CSS est dans `innenForm1220.js`).

**Empfehlung: an** — hotfix de forme, sans donnée.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_form_1220' where key = 'read_from';`

**Fichiers** : `src/modules/planspiel1215/lesen/innen/ansicht/innenForm1220.js` (nouveau) ; `stil.js` (+1 import, +1 terme) ; `InnenAnsicht.jsx`, `profil.jsx`, `AblaufAnsicht.jsx` (appel `form1220(...)` sur 6 textes) ; cette fiche ; banc `__tests__/innen-form-1220.test.jsx`.

**À capturer (COORD2, staging, clé AN puis AUS)** : Mein Zwilling › Planspiel › Stadt › Kraftstoff, à 390 et 1440 : (a) défiler : la barre ne recouvre plus l'en-tête « Mit / Gibt / Bekommt / Meldet » ; (b) la ligne « Automatisch (System) » ; (c) Intérieurs Kraftstoff, Signale, Profil, Ablauf : aucun mot de code ; (d) clé AUS : identique à la photo de 06:19.
