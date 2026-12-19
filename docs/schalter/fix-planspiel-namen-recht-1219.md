# fix:planspiel_namen_recht_1219

**Clé** : `read_from["fix:planspiel_namen_recht_1219"]` = "an". Livrée AUS. **Empfehlung: an** (clé AUS, banc, aucun effet sur la paie ni sur les projets : seul le droit aux noms passe par role_permissions).
**Profil** : jedes Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“ (Innere der Elemente, Baustellen der Stadt). Namen sieht, wer das Recht `ansicht.plan` (Menü: Wochenplan) in role_permissions hat.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/namenRecht.js#namenNachRecht` rend null et l'appelant garde son expression d'avant (`PLANSPIEL_PROFILE.includes(profil)`), à l'octet (banc ①) : app identique. En base : rien n'est écrit, aucune migration (`namenRecht.js` lit seulement `hatRecht`) — rien ne reste.

**Pourquoi** : CORRECTIONS-AUDIT A39 — `host/innen.js` (et `host/appDaten.jsx`, les noms des Baustellen) ouvraient les noms des Mitarbeiter par une liste écrite à la main (`schalter.js#PLANSPIEL_PROFILE`) : une ouverture de données personnelles hors de role_permissions.

**Ce que fait la clé** : le droit aux noms = `hatRecht("ansicht.plan", profil)` (lib/rechte.js : table role_permissions vivante, sinon le standard du catalogue). `ansicht.plan` : le Wochenplan montre déjà le nom de chaque Mitarbeiter ; son standard est exactement les 15 profils du bureau, pas le Mitarbeiter. Résultat inchangé avec la table standard : les 15 voient tous les noms, le Mitarbeiter voit « Du » (règle des lecteurs) ; un profil à qui la table retire `ansicht.plan`, ou un rôle qui ne l'a pas, ne voit aucun nom. Aucune migration (la ligne existe).

**Valeurs par défaut posées** : le droit `ansicht.plan` (source : `lib/rechte.js`, table role_permissions vivante, sinon le standard du catalogue = les 15 profils du bureau).

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot ne lit ni la paie ni les projets).

**Fichiers** : `src/modules/planspiel1215/host/namenRecht.js` (nouveau) ; lignes complétées, aucune ajoutée : `host/innen.js` (import, `opt.namen`), `host/appDaten.jsx` (import, `namen` des Baustellen).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun droit ajouté ; aucun fichier épinglé touché.

**Banc** : `src/modules/planspiel1215/host/__tests__/namen-recht-a39-1219.test.js` (① AUS = l'expression d'avant pour 15 + MA + rôle fictif ; ② AN standard ; ③ AN table vivante : droit retiré → plus de noms, 16e rôle fictif sans droit → aucun nom ; ④ AN = AUS avec la table standard).
