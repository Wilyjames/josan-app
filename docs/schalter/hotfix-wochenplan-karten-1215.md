# hotfix:wochenplan_karten_1215

**Clé** : `read_from["hotfix:wochenplan_karten_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx
de 8483d8f83e, 6 mondes, 2 cartes de clés, 4 valeurs éteintes : 48 rendus identiques). Aucune donnée, aucun stockage,
aucune migration.

**Pourquoi** (propriétaire, 15.12, captures téléphone du Wochenplan KW 51) : « le css est affreux même sur le desktop » ;
« l'info est essentielle, mais on ne doit pas trop souffrir pour arriver au planning ». Au-dessus du Wochenplan,
4 cartes empilées (Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit), chacune avec le point seul sur sa ligne, un gros
paragraphe en gras et deux pilules pleine largeur : un mur. Causes (CSS de hotfix:einsatz_ruhig_1215) : `.zer-t` en
`flex:1 1 20rem` (au téléphone il reste moins de 20rem : la phrase passe sous le point), `.zer-gesten` à 100 % de
largeur, boutons de 2.5 à 2.6rem, `.zer-satz` en poids 650.

**Ce que fait la clé** (habit seul, au même endroit) :
- UNE carte calme (`.zwk`, ancre `zwilling.plan-karten`) regroupe les lignes du Zwilling, séparées d'un filet 1px ;
- chaque ligne : le point et la phrase sur la même ligne (grille point | phrase | gestes), phrase en poids normal ;
  le sur-titre en petit gris ; le contexte en gris dessous — aussi au téléphone (avant : il s'y taisait) ;
- un seul bouton d'action par ligne, à droite (2rem, 2.4rem au toucher) ; « Details » devient un lien texte souligné ;
- seuls les gestes passent à la ligne (`flex-wrap`) ; au téléphone ils se rangent sous la phrase, alignés à droite,
  le point reste avec la phrase ;
- le détail d'aujourd'hui (tuiles, ligne KW, « Warum? », les 4 étapes) reste dessous, replié, entier ;
- TOUTE l'information reste : banc ④, le HTML AN moins l'habit (la section et sa feuille) = le HTML AUS, à l'octet ;
- les Ausfälle (panneaux « Ersatz nach Wirkung ») restent des panneaux entiers, juste sous la carte (avant : entre
  Abdeckung et Ablauf). Décision : ils ne sont pas des lignes du Zwilling (pas de forme courte) ; les mettre dans la
  carte la referait grosse.
- Carte vide (aucune ligne) : cachée (`:has`).

Fichiers : `src/lib/hotfixWochenplanKarten1215.js` (la clé) ; `src/modules/zwillingRegler/verhalten/WochenplanKarten1215.jsx`
(la carte et sa feuille, préfixée `.zwk`, jetons de l'app, rem et filets 1px) ; `AppZwilling.jsx` l.38 (import) et
l.123 (le rendu) complétées, aucune ligne ajoutée (202). `EinsatzRuhig1215.jsx`, `ZwillingBefund.jsx`, App.jsx,
styles.js, la paie : intouchés.
Banc : `src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx` (UTC et Europe/Berlin).
Captures : `docs/captures/hotfix-wochenplan-1215/` (données inventées).
