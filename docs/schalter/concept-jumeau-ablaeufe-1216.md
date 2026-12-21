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

**ADAPT-JUMEAU-2 (16.12) : ce que la clé fait en plus (client)** (rapport : `docs/adapt-jumeau-1216/RAPPORT-2.md`).
- **Das Netz** (`ablaufNetz.js · netzBauen` → `katalogTor.jumeauNetzErgaenzen`) : les Abläufe du catalogue entrent dans le
  réseau. Le porteur est « profil:<profil> ». La paie n'y entre jamais. Avec la clé SIGNALE en plus : les règles et les liens
  « startet » des nouveaux signaux. Le noyau `netzBasis.js` et le moteur serveur `verdrahtungKern.js` restent ceux d'hier.
- **Was wäre / Regler** : la borne d'un pas reste 8 pour un ancien id. Pour un Ablauf du catalogue, elle passe à 40.
  Lecteurs : `katalogTor.nrMax` (traegerUrteil, schrittSteuerung, eskalationKette) et `verlauf.nr_max` (reglerSimulation, via `jumeauVerlauf`).
- **App Mitarbeiter** (tiroir « Mein Zwilling », d'hier et Premium) : « In der App erledigst du » montre les pas « mitarbeiter »
  du catalogue ; « Darüber wirst du benachrichtigt » apparaît sous la clé SIGNALE aussi. Le catalogue n'est chargé qu'à la demande, clé AN.

**Côté serveur** : migrations écrites, NON appliquées. `20261216400000` (catalogue + lecteurs `jumeau_*`, générée par
`node scripts/adapt-jumeau-1216/katalog-sql.mjs`), `20261216400100` (borne nr), `20261216400200` (`zwilling_meine_ablaeufe`).
Clé AUS : `jumeau_nr_max` = 8, `jumeau_katalog_profile` = null, donc chaque fonction répond comme hier.
**Retour serveur** : `supabase/rollback/20261216400200…`, puis `…400100…`, puis `…400000…_inverse.sql`, dans cet ordre.

## C8 (17.12.2026) — les 8 ids de plus de 40 caractères

Le moteur serveur n'accepte que `^[a-z0-9_]{2,40}$` (32 fonctions, 23 contraintes, en prod). Plutôt qu'élargir le moteur, chaque
id du catalogue tiré du code de plus de 40 caractères reçoit un **id moteur** court et déterministe (`src/lib/zwilling/motorId1217.js` :
31 premiers caractères + « _ » + FNV-1a de l'id, 40 caractères), aux deux seules portes : `katalogTor.js` (client ; `code_id` garde
l'id du code, et `nrMax` / `jumeauKatalogSchritte` / `jumeauVerlauf` reconnaissent les deux) et `scripts/adapt-jumeau-1216/katalog-sql.mjs`
(serveur, migration 20261216400000 régénérée : 58 lignes). Les 327 autres ids ne changent pas. Clé AUS : rien n'est lu.
Banc : `src/lib/zwilling/__tests__/motor-id-1217.test.js`.
**En prod** (400000 appliquée le 17.12 ~01h, clé AN) : `20261217200800` fait passer les données serveur aux ids moteur — les
58 lignes de `jumeau_katalog_1216`, les 9 renvois de `signale_v2_plan.ablauf` (aufgabe_*, todo_*, bericht_gemeldet,
kraftstoff_nachricht, tankbeleg_doppelt) et les niveaux du moteur `netz_motor_stufen.element` (seul écrivain sans borne à 40 :
netz_motor_stufe_setzen) — LISTE EXPLICITE (lot 5b : la recherche générique faisait 57014 sur `sicherung_tabellen` en prod),
UPDATE par égalité / clé primaire, jamais de regex ; sauvegardes, journaux, app_state et paie jamais lus ni réécrits. Les autres
colonnes d'Ablauf refusent un id de plus de 40 caractères à l'écriture (zwilling_regler_soll, zwilling_frist, netz_schutz_klassen,
netz_eskalation_*, netz_motor_vorgaenge…). Idempotente, inverse fournie. Comptage lecture seule avant/après, MÊME liste :
`scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql`.
Banc : `src/lib/zwilling/__tests__/jumeau-motor-ids-1217-pglite.test.js` (part de l'état prod).
**Pose 1217-d** (17.12) : le catalogue du code compte 535 Abläufe (1 378 pas hors paie) et 18 ids longs ; la prod en porte
335 (943 lignes, posées vers 01h). `20261216400000` est régénérée (bases neuves) ; `20261217200800` et le comptage passent à
18 paires (les 10 neuves n'existent dans aucune base posée) ; `20261217201000_jumeau_katalog_angleich` (générée par
`scripts/adapt-jumeau-1216/katalog-angleich-sql.mjs` depuis le relevé figé `katalog-prod-1217.json`) insère les 661 lignes
manquantes (281 Abläufe) par UPSERT sur la clé, n'en change aucune, et GARDE les 226 lignes des 91 Abläufe absents du code
(aucun DELETE ; inertes). `20261217201100` : `jumeau_nr_filter_setzen` suit aussi `zwilling_ablauf_kontrolle_c14roh`, le corps
que C14 (`20261217410100`) a renommé. Ordre : 200800, 201000, 201100, puis le client ; comptage avant / après.
