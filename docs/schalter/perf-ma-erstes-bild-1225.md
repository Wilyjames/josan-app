# perf:ma_erstes_bild_1225 — l'écran du Mitarbeiter d'abord, le reste après

**Clé** : `read_from["perf:ma_erstes_bild_1225"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.
**Empfehlung: an.**

**Profil** : Mitarbeiter. Aucun droit changé, aucun bouton, aucun aspect changé.

**Pourquoi** : avant de peindre le premier écran, le téléphone calculait déjà ce qui est tout en bas (la bande « Wily denkt mit ») et tous les Leistungsnachweise à remettre, alors que la réponse du serveur n'était pas encore là.

**Ce que fait la clé**
- La bande du bas se calcule quand l'écran est peint (`src/lib/nachErstemBild1225.jsx`), une fois par ouverture de l'app.
- Les Leistungsnachweise à remettre se comptent quand le serveur a répondu (`src/modules/ln/hooks.js`). Avant, l'app comptait un instant « tout manque ». Sans réseau : comme hier.

**Mesuré** (banc, 390, processeur ÷ 4, 4G, app déjà installée, ouvertures alternées) : app entière 3,6 s → 2,8 s, avec la lecture anticipée réparée (`perf:ma_vorlesen_1223`).

**Rückweg** : « aus » ou absente → comme hier.
