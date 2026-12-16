# concept:jumeau_ablaeufe_1216

**Clé** : `read_from["concept:jumeau_ablaeufe_1216"]` = "an". Livrée **AUS**. Seul « an » allume.
**Retour (Rückweg)** : clé absente ou différente de "an" → chaque lecteur du jumeau reçoit de la porte l'ancien catalogue
(`profilVerteilungV2.json`, le même objet) et aucun signal de plus : l'app est identique à l'octet (banc « fonctions »
`src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js`, partie AUS). Côté serveur : migrations écrites seulement,
inertes clé AUS, chacune avec son inverse (voir `docs/adapt-jumeau-1216/RAPPORT.md`).

**Pourquoi** : ordre de la Chefin (16.12.2026) : tout le jumeau numérique prend en compte les nouveaux Abläufe et les
nouveaux signaux, sans perte de fonction. Le responsable d'un pas est un PROFIL ; chaque profil voit ses pas et ses
signaux dans SON « Mein Zwilling », quel que soit le compte qui le tient (un compte à plusieurs profils les voit tous).

**La porte** : `src/lib/zwilling/katalogTor.js` (`katalogFuer`, `katalogTabelle`, `signaleFuer`, `kontoProfile`).
AN : le catalogue tiré du code (`src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json`, session ABL) ; avec
`concept:signale_v2_1216` = « an » en plus, les signaux de la source unique (`src/modules/signale1216/signalPlan.js`,
session SIGNALE). Rien n'est recopié : les deux fichiers restent ceux de leurs sessions.

**Ce que fait la clé (client)** — inventaire complet : `docs/adapt-jumeau-1216/INVENTAIRE.md`.
- Mein Zwilling « Deine Schritte nach Profil » : les pas de chacun des profils du compte, depuis le nouveau catalogue ;
  « Meine Signale » : les signaux SIGNALE de ces profils (les deux clés « an »).
- Leitstand des Netzes : « Profile » et « Schritte je Profil » comptés depuis le nouveau catalogue.
- Correspondance ancien pas → nouveau : `src/lib/zwilling/entsprechung1216.gen.json`
  (`node scripts/adapt-jumeau-1216/entsprechung.mjs`).

**Ce que la clé ne fait PAS** : aucune lecture de plus (fichiers statiques), aucune écriture au serveur depuis le client,
aucun pas de paie joué ni lu (titres seuls), `jedes` distribué à personne.
