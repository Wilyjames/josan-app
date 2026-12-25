# perf:ma_erstes_bild_1225 — l'écran du Mitarbeiter d'abord, le reste après

**Clé** : `read_from["perf:ma_erstes_bild_1225"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.
**Empfehlung: an.**

**Profil** : Mitarbeiter. Aucun droit changé, aucun bouton, aucun aspect changé.

**Pourquoi** : avant de peindre le premier écran, le téléphone calculait déjà ce qui est tout en bas (la bande « Wily denkt mit ») et tous les Leistungsnachweise à remettre, alors que la réponse du serveur n'était pas encore là.

**Ce que fait la clé**
- La bande du bas se calcule quand l'écran est peint (`src/lib/nachErstemBild1225.jsx`), une fois par ouverture de l'app.
- Les Leistungsnachweise à remettre se comptent quand le serveur a répondu (`src/modules/ln/hooks.js`). Avant, l'app comptait un instant « tout manque ». Sans réseau : comme hier.

- **Le premier écran montre la Schicht du jour** (`src/ma/MaSchlank.jsx`, `src/ma/BildSchale.jsx`). Après le logo, la vraie tête et la vraie barre de l'app, avec la Schicht d'aujourd'hui et la suivante, lues sur ce téléphone (`josan:ma:heute`, posée par l'app à chaque lecture du plan). La semaine entière se dessine derrière et prend la place. Pas de Schicht gardée pour CE compte et pour AUJOURD'HUI : le logo reste seul jusqu'à l'app. Demande `ma:heute_block_1219` (« an »). Aucun message, aucune écriture. Un onglet touché pendant ce temps ouvre le bon écran.
- La clé est retenue sur le téléphone : le premier écran suit donc un changement de clé à l'ouverture d'après.

**Sans clé** : le Plan s'ouvre de nouveau sur la Schicht d'aujourd'hui (`src/lib/maStartPlan.js`). La garde cherchait encore l'ancien Plan, un vendredi l'app s'ouvrait sur lundi.

**Mesuré (avec le premier écran, sept ouvertures alternées)** : la Schicht se lit à 1,7 s, la semaine entière à 3,1 s. Même construction, clé éteinte : 3,6 s. Train 45 : 3,9 s.

**Mesuré avant** (banc, 390, processeur ÷ 4, 4G, app déjà installée, ouvertures alternées) : app entière 3,6 s → 2,8 s, avec la lecture anticipée réparée (`perf:ma_vorlesen_1223`).

**Rückweg** : « aus » ou absente → comme hier.
