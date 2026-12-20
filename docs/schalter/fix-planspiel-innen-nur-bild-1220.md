# fix:planspiel_innen_nur_bild_1220

**Clé** : `read_from["fix:planspiel_innen_nur_bild_1220"]` = "an". Livrée AUS. N'agit qu'avec `concept:planspiel_innen_univers_1220` = "an" (le dessin n'existe que sous cette clé).
**Profil** : tout profil avec Planspiel — « Mein Zwilling », Reiter « Planspiel », ouverture d'un intérieur dessiné (Stadt › Kraftstoff, Mitarbeiter, Signale …), téléphone (390) et bureau (1440).
**Rückweg** : clé absente, illisible ou différente de "an" → rendu de ca35a877e5 à l'octet : onglets « Bild | Liste », Liste d'hier (banc `univers/__tests__/univers-nur-bild-aus-1220.test.jsx` : empreintes sha256 de 191 rendus, référence écrite SUR ca35a877e5 avant tout changement).

**Pourquoi** : ordre COORD n°95, demande du Chef : « L'intérieur dessiné doit REMPLACER les listes ».

**Ce que fait la clé** (lesen/innen/ansicht/univers/UniversAnsicht.jsx, nurBild.jsx, UniversBild.jsx) :
1. L'intérieur des 17 domaines dessinés s'ouvre TOUJOURS sur le dessin : plus de barre « Bild | Liste », plus d'onglet Liste, plus de bouton « In der Liste zeigen ».
2. Le détail passe par le dessin : clic (ou Entrée/Espace) sur le nom d'un quartier ou sur son sol → le panneau de ce quartier : TOUTES ses maisons, dessinées, par pages de 24 (« Vorherige / Seite n von m / Nächste », « Alle Quartiere » pour revenir) ; clic sur une maison → sa fiche (la carte de la Liste, à l'octet, en panneau « Ausgewählt »), dont les liens ouvrent l'intérieur dessiné suivant. Le fil « Stadt › … » et « Zurück » sont ceux d'hier.
3. « +N weitere » (Signale : 117 Signalarten, « +105 weitere ») ouvre ce même panneau dessiné et paginé, plus la Liste.
4. Un domaine sans dessin (Ablauf, Zentrale, Quartiere, Projekte clé AUS…) ou un intérieur sans modèle lisible (refus) garde sa page actuelle : jamais d'écran vide.

**Projekte (ordre n°96)** : le dessin de Projekte existe mais ne s'active que si `planspiel:innen_projekte_1218` ET `concept:planspiel_innen_univers_1220` sont AN. La clé projekte reste AUS (décision du Chef) : en prod, Projekte rend exactement la vue de ca35a877e5 (même banc exact). Ses maisons viennent des seules sources que lit déjà `lesen/innen/projekte.js` (projekte, nachtraege).

**Ce que la clé ne fait PAS** : aucune donnée lue ou écrite, aucune source nouvelle, aucune migration ; aucun montant de paie, aucun nom de salarié, aucun motif d'absence (Baustelle : « mit Abwesenheit » seulement) ; InnenAnsicht.jsx, lib/fixPlanspielInnenQuellen1220.js, fichiers épinglés et styles.js intacts.

**Empfehlung: an** — forme seulement, sans donnée ; à allumer après regard du Chef sur les captures.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_nur_bild_1220' where key = 'read_from';`

**Fichiers** : `univers/universSchalter.js` (NUR_BILD_SCHALTER, nurBildAn, PROJEKTE_SCHALTER, universFuer) ; `univers/universModell.js` (option `alle`, PROJEKTE_BILD_QUELLEN) ; `univers/UniversBild.jsx` (prop `nurBild`) ; `univers/UniversAnsicht.jsx` (branche nur Bild) ; `univers/nurBild.jsx` (nouveau : panneau d'un quartier) ; cette fiche ; bancs `univers/__tests__/univers-nur-bild-aus-1220.test.jsx`, `univers-nur-bild-an-1220.test.jsx`, `univers-nur-bild-capture-1220.test.jsx`.

**Captures** : `docs/plan-1217/compte3/captures-innen-nur-bild/` (clé AN, 390 et 1440 : Kraftstoff, Mitarbeiter, Signale et son panneau +N, Ablauf sans dessin, une fiche ouverte).
