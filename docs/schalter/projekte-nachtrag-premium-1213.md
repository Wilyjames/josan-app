# projekte:nachtrag_premium_1213

**Clé** : `read_from["projekte:nachtrag_premium_1213"] = "an"` (AUS par défaut). Ne vaut que là où le Nachtrag-Modell est
peint (`projekte:nachtrag_modell_1203` allumée et projet du modèle).

**Pourquoi** (Z1, 14.12 ; captures de la propriétaire, module Projekte › Nachtrag-Modell) : onglet Los — l'en-tête collant
du tableau des positions chevauchait la 1re ligne, ascenseur vertical interne collé au tableau, barre de couleur sur toute
la hauteur de la carte, tuiles KPI hautes et vides, ligne de chiffres tassée ; formulaire « Leistungsnachweis erfassen » —
bouton en pastille isolée, champs de largeurs inégales, lignes sans en-têtes, quantité flottante, unité perdue à droite.

**AN** (mise en page seule, aucun calcul touché) :
- `NachtragModellPanel` pose la classe `nm-p13` sur la section et passe `premium` à `TrackerLos` et `LnErfassen`.
- `TrackerLos` : la barre latérale de la teinte du Los devient une pastille devant le nom du Los ; tuiles et méta
  restylées (6 tuiles sur une ligne, 3 puis 2 selon la place ; méta en pastilles).
- Tableaux du modèle : plus d'ascenseur vertical interne (donc plus de chevauchement de l'en-tête), cadre, en-têtes en
  casse normale, Kurztext lisible ; le défilement horizontal reste DANS le tableau.
- `LnErfassen` : carte repliable, trois champs de même largeur, tableau Position · Kurztext · Menge (l'unité collée à la
  quantité), bouton « LN speichern » en pied de carte avec la raison quand il est grisé. Même état, même enregistrement.
- Feuille : fin de `src/modules/projekte/components/tracker.css`, tout sous `.nm-p13` / `.lnp13` / `.trl-p13`.

**AUS** : à l'octet comme avant (classe absente, props `premium` à false, ancien balisage).

**Relevés** : `docs/releves/nachtrag-premium-1213/` (clé AN et AUS, 390 / 768 / 1440 / 2560, profils).

**Retour** : `read_from` sans la clé. Aucune migration.
