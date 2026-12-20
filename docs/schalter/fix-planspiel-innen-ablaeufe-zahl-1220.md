# fix:planspiel_innen_ablaeufe_zahl_1220

**Clé** : `read_from["fix:planspiel_innen_ablaeufe_zahl_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Profil mit Planspiel, das ein Inneres in der Liste öffnet (InnenAnsicht).
**Rückweg** : clé absente, illisible ou différente de "an" → `lib/fixPlanspielAblaeufeZahl1220.js#ablaeufeZahl1220` rend le nombre reçu → rendu identique à l'octet (banc `host/__tests__/innen-bau-lesen-1220.test.jsx` « C »). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_ablaeufe_zahl_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°99 (C). Sur la même Baustelle, l'en-tête « 0 Abläufe laufen » (Abläufe EN COURS, `InnenAnsicht.jsx:418`) et la ligne « Abläufe 2 » (Abläufe du CATALOGUE de l'intérieur, `lesen/innen/baustelle.js:243` `ablaeufeBauen`) disent deux choses sans le dire.

**Choix** : chacun dit ce qu'il compte (pas « les deux disent la même chose ») : la ligne « Abläufe » montre en dessous les deux familles (« Kein Ablauf läuft » + « Ruhend oder nicht gelesen ») ; la ramener à « 0 » cacherait le catalogue qu'elle déplie. L'en-tête est déjà juste et parlant (« Abläufe laufen ») : inchangé. La ligne porte « <n> laufen · <m> im Katalog » (n = exactement le nombre de l'en-tête ; en-tête non lu : « laufen: nicht gelesen · <m> im Katalog ») ; un catalogue vide garde « 0 ». Pour tous les intérieurs de la vue générique (le même écart y existe).

**Fichiers** : `src/lib/fixPlanspielAblaeufeZahl1220.js` (neuf) ; `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` : DEUX lignes existantes complétées (l.import ajouté sur la ligne 28 des imports ; la ligne 451 `anzahl=`, sans nouvel appel à `laufendNichtGelesen(` : le banc `fix-planspiel-null-1218` ① compte 10 appels dans la vue, `ablaeufeZahl1220` le fait lui-même), aucune ligne ajoutée : 488 lignes comme à 9d60604025 (banc `fix-planspiel-laufend-null-1219` ① vert sans toucher le banc). Écart : la mission préférait le lecteur ou `univers/` ; le nombre affiché est calculé dans la vue elle-même (le lecteur rend la liste, pas son compte), le changer dans le lecteur aurait changé les données de tous les intérieurs.
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-bau-lesen-1220.test.jsx` (C : AUS absente / « aus » / « AN » / illisible = octets ; AN : en-tête inchangé, « 0 laufen · 2 im Katalog », « 1 laufen · 2 im Katalog », catalogue vide « 0 »).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Aucune lecture.
