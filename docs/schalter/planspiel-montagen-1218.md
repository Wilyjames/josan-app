# Planspiel · MONTAGES 1218 — Zentrale, Quartiere, tampon des sources, catalogue 1217 (côté hôte)

**Profil** : Zentrale nur Leitung (Geschäftsführung `chefin`, Administrator `master`); Knopf „Quartiere“ und Quellen-Stempel für die Büro-Profile mit Planspiel. Nur lesend, Rechte unverändert.

**Clés** (toutes AUS par défaut, lues comme les autres `read_from[…] = "an"`) : `planspiel:quartier_autopilot_1218` (Zentrale E6),
`planspiel:quartiere_echt_1218` avec `concept:v2_echte_daten_1217` (Quartiere E5), `concept:v2_quellen_1218` (tampon des sources),
`planspiel:katalog_1217_1218` (catalogue 1217, D1 / D1b). Toutes n'agissent que dans la ville (`concept:planspiel_1215`, profils du
bureau) et derrière le moteur des intérieurs (`planspiel:innen_ansicht_1218`) pour la Zentrale, les Quartiere et le tampon.
Lot MONTAGES de PLANSPIEL (ordre de la coordination 18.12. 21:41Z), vues livrées par PLANSPIEL-2 (E5, E6, D1) et QUELLEN.

**Ce que fait l'hôte** (`src/modules/planspiel1215/host/**`) :
- **Zentrale (E6)** — `host/montagen.js#zentraleWas` : les éléments de la ville listés par PLANSPIEL-2 (21:47Z) ouvrent la vue
  `ZentraleAnsicht` dans la couche des intérieurs, au lieu de leur intérieur générique : les huit Bereiche de l'Autopilot
  (`ap.geld` … `ap.verw`, côté « Eingestellt », le Bereich mis en évidence), les niveaux et la main (`auto.1–5`, `as.Z21`,
  `as.T14`, `regler.autonomie`, `hand` → « Eingestellt »), la trace et le Verlauf (`hand.spur`, `auto.verlauf` → « Getan »).
  Leitung seulement (chefin, master) ; hors Leitung, l'élément garde son intérieur. Lectures faites à l'OUVERTURE, par les
  portes du Steuerpult (`pupitre/pupitreDaten.js#pultRohLesen`) et `schutzRegler()` — aucune porte neuve, hors de `app.lesen`.
- **Quartiere (E5)** — un bouton « Quartiere » dans l'en-tête de la ville (profils du bureau, les deux clés) ouvre
  `QuartiereAnsicht` : le calcul de la semaine que l'app a déjà fait (`v2/anschluss/echt.js#lauf` sur l'état du relais
  `appStand()`), puis `lesenQuartiere`. Relais vide : « Daten fehlen », jamais une valeur. Au téléphone le bouton va au bout de
  la rangée du titre (la rangée des onglets est pleine).
- **Tampon des sources (QUELLEN)** — sous la ligne « Stand » d'un intérieur, un tampon par source (`stempelAusInnen`) : le MOT
  ALLEMAND de la source (`host/innenMotor.jsx#QUELLE_WORT` ; une clé de code sans mot n'est jamais montrée), « nicht gelesen »
  sans heure, l'heure = la minute de la vraie lecture (à l'ouverture pour la Zentrale et les Quartiere, sinon celle de l'hôte).
  Les lecteurs `baustelle`, `mitarbeiter`, `kw` et les profils ne déclarent pas encore leurs sources : pas de tampon chez eux.
- **Catalogue 1217 (D1, D1b)** — `host/schalter.js#katalog1217An` ; la ville lit le 1217 (`quellenLeser.js` :
  `verteilungFuer`, AUS = la même référence qu'hier) ; les intérieurs reçoivent `katalog1217: true` (`innen.js#innenQuellen`),
  champ absent clé AUS.

**Jamais** : aucune écriture, aucune fonction serveur neuve, aucune migration ; la paie n'est ni lue ni montrée ; aucun nom hors
de la règle des noms (bureau = noms, Mitarbeiter = « Du »).

**AUS** (clés absentes, illisibles ou ≠ « an ») : aucun bouton « Quartiere », les éléments de l'Autopilot ouvrent leur intérieur
d'hier, aucun tampon, aucun lecteur de montage chargé, la ville lit le catalogue d'hier : l'app d'hier, à l'octet.

**Bancs** : `src/modules/planspiel1215/host/__tests__/montagen-1218.test.jsx` (20) et
`src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js` (5, Chromium ; captures avec `RELEVES=`) ;
captures : `docs/plan-1217/planspiel-montagen/` (Zentrale et Quartiere, 390 / 768 / 1440 / 1920, clair et sombre).

**Retour** (Rückweg) : remettre les clés à AUS (aucun état serveur ; rien à défaire).

**Au téléphone** (correction du 19.12., voir `planspiel-design-premium-1218.md`) : le titre prend au moins la hauteur du bouton
« Quartiere » ; rien de ce qui suit le titre (Zeitleiste, journal E3) ne passe sous le bouton.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung (`planspiel:quartier_autopilot_1218`, Zentrale E6) : an** — lecture seule, Leitung seule ; lectures par les portes du Steuerpult. Ce qui n'est pas lu dit « nicht gelesen », aucune écriture, hors R3.
**À allumer avec** : `planspiel:innen_ansicht_1218` (la couche des intérieurs, paquet PLANSPIEL intérieurs, après le HOTFIX keine_fakezahlen). Les Quartiere (`planspiel:quartiere_echt_1218`) et le tampon demandent `concept:v2_echte_daten_1217` et `concept:v2_quellen_1218` ; ce ne sont pas des prérequis de la Zentrale. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:quartier_autopilot_1218' where key = 'read_from';` (les éléments de l'Autopilot rouvrent leur intérieur d'hier).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Le Bereich Geld de l'Autopilot est montré, pas réglé ; la paie n'est ni lue ni montrée.
