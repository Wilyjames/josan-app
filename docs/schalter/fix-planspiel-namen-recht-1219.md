# fix:planspiel_namen_recht_1219

**Clé** : `read_from["fix:planspiel_namen_recht_1219"]` = "an". Livrée AUS.
**Profil** : jedes Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“ (Innere der Elemente, Baustellen der Stadt). Namen sieht, wer das Recht `ansicht.plan` (Menü: Wochenplan) in role_permissions hat.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/namenRecht.js#namenNachRecht` rend null et l'appelant garde son expression d'avant (`PLANSPIEL_PROFILE.includes(profil)`), à l'octet (banc ①).
**Valeurs par défaut posées** : le droit `ansicht.plan` (source : `lib/rechte.js`, table role_permissions vivante, sinon le standard du catalogue = les 15 profils du bureau).

**Pourquoi** : CORRECTIONS-AUDIT A39 — `host/innen.js` (et `host/appDaten.jsx`, les noms des Baustellen) ouvraient les noms des Mitarbeiter par une liste écrite à la main (`schalter.js#PLANSPIEL_PROFILE`) : une ouverture de données personnelles hors de role_permissions.

**Ce que fait la clé** : le droit aux noms = `hatRecht("ansicht.plan", profil)` (lib/rechte.js : table role_permissions vivante, sinon le standard du catalogue). `ansicht.plan` : le Wochenplan montre déjà le nom de chaque Mitarbeiter ; son standard est exactement les 15 profils du bureau, pas le Mitarbeiter. Résultat inchangé avec la table standard : les 15 voient tous les noms, le Mitarbeiter voit « Du » (règle des lecteurs) ; un profil à qui la table retire `ansicht.plan`, ou un rôle qui ne l'a pas, ne voit aucun nom. Aucune migration (la ligne existe).

**Fichiers** : `src/modules/planspiel1215/host/namenRecht.js` (nouveau) ; lignes complétées, aucune ajoutée : `host/innen.js` (import, `opt.namen`), `host/appDaten.jsx` (import, `namen` des Baustellen).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun droit ajouté ; aucun fichier épinglé touché.

**Banc** : `src/modules/planspiel1215/host/__tests__/namen-recht-a39-1219.test.js` (① AUS = l'expression d'avant pour 15 + MA + rôle fictif ; ② AN standard ; ③ AN table vivante : droit retiré → plus de noms, 16e rôle fictif sans droit → aucun nom ; ④ AN = AUS avec la table standard).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — ferme une ouverture de noms par liste écrite à la main (A39) : le droit aux noms devient `ansicht.plan` de role_permissions. Avec la table standard, même résultat qu'AUS ; un droit retiré retire les noms. Rien d'inventé, aucune écriture, hors R3.
**À allumer avec** : AVANT ou EN MÊME TEMPS que `planspiel:ablauf_innen_1218`, `planspiel:baustellen_1218` et le paquet des intérieurs (`planspiel:innen_*`), qui montrent des noms. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_namen_recht_1219' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.
