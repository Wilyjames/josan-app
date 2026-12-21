# fix:planspiel_innen_objektquellen_1220

**Clé** : `read_from["fix:planspiel_innen_objektquellen_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Büro-Profil mit Planspiel, das das Innere „Mitarbeiter“ oder „Baustelle“ öffnet (Liste und Zeichnung). Wirkt nur zusammen mit `fix:planspiel_innen_quellen_1220` (schon AN in Prod) ; allein ändert sie nichts.
**Rückweg** : clé absente, illisible ou différente de "an" → `lib/fixPlanspielInnenQuellen1220.js#keineEintraege1220` suit le même chemin que ca35a877e5 : `OBJEKT_QUELLEN` (4 domaines : kraftstoff, fuhrpark, unterkunft, fahrgemeinschaft) seul, Mitarbeiter et Baustelle → null, rendu identique à l'octet (Liste et Zeichnung ; banc `src/lib/__tests__/fix-planspiel-innen-objektquellen-1220.test.jsx`). Rückweg SQL : `update public.app_config set value = value - 'fix:planspiel_innen_objektquellen_1220' where key = 'read_from';`

**Pourquoi** : ordre n°97 (BESOIN) — pour Mitarbeiter et Baustelle l'intérieur ne pouvait jamais dire « Keine Einträge. » même quand toutes les sources de leurs objets étaient lues et vides.

**Ce que fait la clé** : `keineEintraege1220` consulte en plus `OBJEKT_QUELLEN_1220B` (les 2 entrées ajoutées ; `OBJEKT_QUELLEN_ALLE` = les 6 domaines). Sources retenues (lecture des lecteurs `lesen/innen/*`) :

| domaine | sources | lecteur : ligne |
|---|---|---|
| mitarbeiter | `mitarbeiter` (Stammdaten) | `mitarbeiter.js:105-106` : les objets sont les fiches des Stammdaten (sans elles, les ids vus ailleurs → la source « mitarbeiter » n'est pas « gelesen » → « nicht gelesen ») ; tankanfragen, antraege … ne sont que des faits portés par chaque MA, pas des objets (`mitarbeiter.js:123-176`) |
| baustelle · Übersicht (sans ziel) | `schichten` | `baustelle.js:78-79` : une Baustelle n'existe dans la liste que par une Schicht de la KW ; `baustellen` ne donne que le nom (`:77`). KW inconnue → « nicht gelesen » |
| baustelle · ziel | `schichten`, `unterkunft`, `tagesberichte`, `ln` | `baustelle.js:269` : `objekte = { adresse, schichten, unterkunft, tagesberichte, ln }` ; vide seulement si les quatre listes sont vides. En Prod `tagesberichte` et `ln` ne sont pas lus → « nicht gelesen » (BESOIN : une lecture pure, sans paie) |

Un objet présent (même quand la Zeichnung passe `[]`) → jamais « Keine Einträge. » : la règle relit `I.objekte` elle-même. Une source absente → « nicht gelesen ». Aucune source de paie : aucun montant, aucun nom de salarié, aucun motif d'absence (« Abwesend » seulement) n'est lu ni écrit par cette clé.

**Ce que la clé ne fait PAS** : aucune lecture ajoutée, aucune écriture, aucune minuterie, aucune paie, aucun droit ; `InnenAnsicht.jsx`, `univers/`, fichiers épinglés et `styles.js` inchangés. `fichenIndex.json` et `schalterManifest.json` : à régénérer au train.

**Bancs** : `src/lib/__tests__/fix-planspiel-innen-objektquellen-1220.test.jsx` (AUS = règle de ca35a877e5 recopiée + rendu ; AN (a) lue et vide, (b) source absente, (c) objet présent, par domaine ; `Object.keys` exacts en `toEqual`) ; `fix-planspiel-innen-quellen-1220.test.jsx` (assertion 4 domaines inchangée + assertion 6 domaines).

**Valeurs par défaut posées** : aucune. **Empfehlung: an**, après Relecture.
