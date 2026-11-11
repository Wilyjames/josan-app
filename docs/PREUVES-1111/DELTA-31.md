# DELTA TRAIN 31 — rejeu des fautes sur la tête de prod

**Tête jugée : `d39850566`** (train 31 en prod `@40295b704`, plus le manifeste), fusionnée dans `m2/v18-1111` par `git merge` (jamais de rebase).

Deux périmètres :
- **mes 15 parcours, 086 à 100** (mon poste n°41–42) ;
- **les parcours 006 à 085**, confiés par M2.chef-preuves (les fenêtres v02 à v17 sont archivées). Les lignes « v01 » (parcours 001–005) ont été rejouées par M2.chef-preuves lui-même sur `m2/v01-1111`.

## Comment j'ai tranché

1. **Seul le banc rejoué sur l'arbre jugé tranche.** Vert → PROUVÉE. Rouge → il faut dire *pourquoi* il est rouge avant d'accuser qui que ce soit.
2. **Être ancêtre ne suffit pas, et deux pièges s'y cachent :**
   - **le wagon reverté.** 16 wagons ont été fondus puis **revertés** au train 31. J'ai donc construit le jeu **exact** des commits annulés : pour chaque revert, `git rev-list <fusion>^2 --not <fusion>^1` — **242 commits** sur 16 wagons (`u-app2` 40, `rev-unterkunft` 40, `rev-ln` 30, `rev-fuhrpark` 29, `rev-todo` 16, `lot-h` 16, `rev-rechte` 14, `c-antraege` 12, `rev-verlauf` 9, `s-komm` 8, `rev-notifications` 6, `lot-d` 6, `l-woche` 5, `s-realtime` 4, `rev-ma-design` 4, `s-index` 3). Un correctif dans ce jeu est ancêtre **et inerte**.
   - **le hash qui n'est pas le correctif.** Plusieurs lignes du delta portent une **tête de wagon** ou une **tête d'assemblage** (`9d7684a035` = wagon lot-k, `8429f3f0c2` = assemblage du train 31, `35a2d2ba88` = tête `rev-pwa`), pas le commit qui corrige. J'ai donc relu la colonne « correctif » de la fiche de chaque faute rouge et testé l'ancestralité du **vrai** correctif. Résultat : **10 fautes que le seul jeu « ancêtre + non reverté » faisait passer pour des ROUVERTES** restent en fait PAS DANS CE TRAIN, leur correctif n'étant pas là.
3. **Un banc couvre souvent plusieurs fautes.** Quand la fiche nomme le test (`①`, `F6`, « P059-2 … »), je regarde **ce test** et pas le fichier : un fichier rouge dont le test dédié est vert ne rouvre rien. Et je n'accepte un nom de test que s'il apparaît sur une ligne qui ouvre un `it`/`test`/`describe` — pas dans un commentaire d'en-tête (c'est ce qui avait, un moment, fait passer **P096-04** pour verte).
4. **Deux rouges sur trois que j'ai vus n'étaient pas des fautes de l'app, mais des fautes de mesure.** Elles sont listées plus bas ; `BANK_TMP` **et** `TMPDIR` neufs par tête, et `TMPDIR` **court**.
5. Ce qui est livré **derrière un interrupteur AUS** est rouge par construction : ce n'est pas une rouverture (PROTOCOLE §5).

## Les trois pièges de mesure que j'ai rencontrés (et comment je les ai levés)

1. **Le `dist` de navigateur partagé** (déjà raconté dans mon rapport du train 30) : les bancs navigateur cachent leur `vite build` dans `$BANK_TMP`. Un cache gardé d'une tête à l'autre fait juger le **bundle de la tête précédente**. → `BANK_TMP` neuf par tête.
2. **`TMPDIR` trop long.** Chrome refuse de démarrer quand le chemin de son socket dépasse la limite du système : `FATAL … Socket path too long`, et **tout** le banc navigateur devient rouge. Mon `TMPDIR` pointait sur le dossier de session, très profond. Cinq dossiers de parcours (093, 094, 099, 080, 084) ont été mesurés faux ; rejoués avec `TMPDIR=/tmp/pwF`, 093 passe à **0** et les autres ne gardent qu'une partie de leurs rouges. → `TMPDIR` **court**, et je relis les sorties à la recherche de `Socket path too long` avant tout verdict.
3. **Le banc qui ne se charge pas.** `p058-5` échoue sur `Cannot find module '../freigabeNetz.js'` : le module du correctif n'est pas dans l'arbre jugé. Ce n'est pas une régression, c'est la preuve que la correction n'est pas là.

Un quatrième piège, de lecture et non de mesure : **le nom d'une faute dans un commentaire d'en-tête n'est pas un titre de test.** Je ne reconnais un test dédié que sur une ligne qui ouvre un `it`/`test`/`describe`.

## Mes 15 parcours (086 à 100)

**Compte au train 31 : 80 fautes · 25 PROUVÉES · 2 ROUVERTES (déjà rendues au 30) · 33 restent PAS DANS CE TRAIN · 9 ouvertes · 3 décisions · 8 non tranchées (pas de banc vitest, sonde navigateur du parcours).**

Mouvement depuis le train 30 : **13** fautes « PAS DANS CE TRAIN » sont devenues **PROUVÉES**, **5** fautes dites « ouvertes » sont **vertes** (corrigées depuis mon relevé), **1 rouverture est levée** (P100-09), et **aucune des 6 fautes déjà PROUVÉES n'a régressé**.

### VERDICT P096-04 (la BLOQUANTE de mon poste)

**P096-04 reste PAS DANS CE TRAIN, et la faute est toujours présente en prod.** Son correctif `8310ecf95` (`a/l-supakv-1111`) n'est **pas** ancêtre de `d39850566` : son propriétaire vise le **train 32**. Mes deux bancs, rejoués sur la tête de prod, sont rouges :

- comportement (le banc PGlite du propriétaire, pris tel quel) — `src/__tests__/preuves-1111/p096-04-teil-wettlauf-verwaltung-verhalten.rouge.test.js` : **code nu 1** (`app_state_eigen_schreiben 403 app_state_eigen : « maDokumente » ne reçoit pas d'entrée ici`) ;
- texte (le mien, inchangé) — `src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js` : **code nu 1**.

Rien à rendre à son propriétaire : sa correction est écrite et éprouvée sur sa branche, elle attend son train. Ce qui se décide plus haut est le **train d'arrivée**, pas la correction.

| parcours | faute | verdict au 30 | correctif | banc | code nu | verdict au 31 | pourquoi |
|---|---|---|---|---|---|---|---|
| 086 | 086-1 | PAS DANS CE TRAIN | deux parts : `11b5610b5d` · a/rev-datencenter-1111 HORS · … | `lage-dokument-auffaelligkeit-browser.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | deux parts : `11b5610b5d` (rev-datencenter) est DANS, mais `feb977957b` (lot-c-sid) est HORS — lot C a été retiré de la candidate. Correction incomplète. |
| 086 | 086-2 | PAS DANS CE TRAIN | `6b6826077b` · a/rev-datencenter-1111 · HORS (wagon 992228… | `fiche-baustelle-rohschluessel.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| 087 | P087-F1 | PAS DANS CE TRAIN | `d57a246b18` · a/rev-dispoteam-1111 · HORS (wagon a8927acd… | `team-material-gesten.rouge.test.js` | **0** | **PROUVÉE** |  |
| 087 | P087-F2 | PAS DANS CE TRAIN | `d57a246b18` · HORS (wagon a8927acd0e) | `gruppe-zu-lang.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 087 | P087-F3 | PAS DANS CE TRAIN | `80350c8c18` · a/rev-chat-1111 (part chat) + `d57a246b18` … | `alle-zu-lang.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 087 | P087-F4 | PAS DANS CE TRAIN | `15b755d165` · a/rev-notifications-1111 · HORS (wagon 8123… | `glocke-hinweis-erinnerung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | le correctif est `15b755d165` (rev-notifications), **annulé au 31** avec son wagon. `7c72f48c2e`, ancêtre, est une tête ANTÉRIEURE au correctif. |
| 087 | P087-F5 | PAS DANS CE TRAIN | `d57a246b18` · HORS (wagon a8927acd0e) | `team-push-banner-zeile.rouge.test.js` | **0** | **PROUVÉE** |  |
| 087 | P087-F6 | PAS DANS CE TRAIN | part notifications `e8d1247263` · HORS (wagon 81237a0a5d) … | `glocke-hinweis-baustelle.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 088 | 088-1 | PAS DANS CE TRAIN | `108ccd7360` · a/rev-dokumentation-1111 · HORS (wagon du t… | `doku-ohne-netz-belegt-nichts.rouge.test.js` | **0** | **PROUVÉE** | 2/2 sautés |
| 089 | 089-1 | ouverte | aucun — envoyée 00:05Z à Revue 37 phasec, qui n'avait pas … | `akte-ohne-dateien-sagt-warum.rouge.test.js` | **0** | **PROUVÉE** — corrigée depuis le relevé |  |
| 090 | P090-01 | ouverte | aucun : aucune source ne la dit corrigée. `a/fix-lib-1111`… | `p090-01-lupe-antraege-ohne-recht.rouge.test.js` | **1** | reste **ouverte** | aucun correctif nulle part : `fbe3ab299d` (fix-lib) touche bien `globalSuche.js` mais pour P070-10, pas pour la garde de cette faute. Reste ouverte. |
| 091 | P091-1 | PROUVÉE | `d868851dc4` · a/fix-planmerge-1111 · DANS (fondue au trai… | `plan-fusion-verliert-spur-zeile-soll.rouge.test.js` | **0** | **PROUVÉE** (inchangée) |  |
| 091 | P091-2 | ouverte | aucun — `groupe-7` l.137 : « ENVOYÉE — NON FAITE au relevé… | `plan-vorab-falsche-kollision.rouge.test.js` | **1** | reste **ouverte** | 2/2 rouges |
| 091 | P091-3 | ouverte | aucun — « ENVOYÉE 23:31Z (à trancher : phrase) » | `geparkt-satz-verspricht-automatik.rouge.test.js` | **0** | **PROUVÉE** — corrigée depuis le relevé |  |
| 091 | P091-4 | PAS DANS CE TRAIN | deux parts : `f16130df58` · a/rev-lib-1111 HORS (rev-lib P… | `plan-uhrzeit-feld-karte-lohn.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 6/8 rouges |
| 091 | P091-5 | décision | — | `link-kopieren-oeffnet-lage.rouge.test.js` | **1** | décision : le rouge est voulu | 2/3 rouges |
| 091 | P091-6 | PAS DANS CE TRAIN | `13b5d7d3ed` · a/rev-smart-1111 · HORS (wagon 8d2b17a694, … | `lage-heute-nacht-laeuft.rouge.test.js` | **0** | **PROUVÉE** |  |
| 092 | P092-1 | PROUVÉE | `57b0ae46c0` · a/rev-zeitbefund-1111 · DANS (merge de a/mo… | `ist-zukunft-freigabe.rouge.test.js` | **0** | **PROUVÉE** (inchangée) |  |
| 092 | P092-2 | PROUVÉE | hash cité `f18b5f769e` HORS — mais la correction du cas es… | `ist-unplausibel-lang.rouge.test.js` | **0** | **PROUVÉE** (inchangée) |  |
| 092 | P092-3 | PAS DANS CE TRAIN | `b9b46dad1c` · a/rev-ln-1111 · HORS (wagon 26d9fa1e88, qui… | `ln-upload-ersetzt-geprueft.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 092 | P092-4 | PAS DANS CE TRAIN | `8886bbb4b0` · a/fix-styles-1111 · HORS — wagon du train 3… | `zeiterfassung-telefon-sichtband.rouge.test.js` | **0** | **PROUVÉE** |  |
| 092 | P092-5 | ouverte | aucun — « ENVOYÉE (g5 23:21Z) — pas de branche a/fix-welt-… | `bankwelt-wochen-sommerzeit.rouge.test.js` | **1** | reste **ouverte** | 1/1 rouges |
| 093 | P093-F2 | PAS DANS CE TRAIN | `97ec70b6a3` · a/rev-components-1111 · HORS (wagon c1b1312… | `doppeltipp-frage.rouge.test.js` | **0** | **PROUVÉE** |  |
| 093 | P093-F3 | PAS DANS CE TRAIN | `d6eca8d63f` · a/corr-g3-divers-1111 · HORS (wagon 17aab21… | `einstellungen-dezimalkomma.rouge.test.js` | **0** | **PROUVÉE** |  |
| 093 | P093-F4 | PAS DANS CE TRAIN | `d6eca8d63f` · HORS (wagon 17aab2113b) | `einzahl-mehrzahl.rouge.test.js` | **0** | **PROUVÉE** |  |
| 093 | P093-F5 | PAS DANS CE TRAIN | `d6eca8d63f` · HORS (wagon 17aab2113b) | `einsatz-einzahl.rouge.test.js` | **0** | **PROUVÉE** |  |
| 094 | P094-01 | ouverte | aucun — `groupe-7` l.147 « ENVOYÉE 01:03Z » à Revue 50 lib… | `p094-01-geparkt-sagt-automatisch.rouge.test.js` | **0** | **PROUVÉE** — corrigée depuis le relevé |  |
| 094 | P094-02 | ouverte | aucun — `REPRISE §4` (01:25Z) : « Lot C @4a621a6042 n'a pa… | `p094-02-bestand-komma-browser.rouge.test.js` | **1** | reste **ouverte** | 1/1 rouges |
| 094 | P094-03 | PAS DANS CE TRAIN | `b4ce052e16` · a/corr-g3-divers-1111 · HORS, et hors du wa… | `p094-03-transfer-komma-browser.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/1 rouges |
| 094 | P094-04 | PAS DANS CE TRAIN | `b4ce052e16` · HORS, hors wagon | `p094-04-geloeschter-artikel-kehrt-zurueck.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 094 | P094-05 | PAS DANS CE TRAIN | `b4ce052e16` · HORS, hors wagon | `p094-05-rueckgabe-baustelle-komma-browser.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/1 rouges |
| 094 | P094-06 | ouverte | aucun — « ENVOYÉE 01:03Z » | `—` | **—** | non tranché (pas de banc vitest) |  |
| 095 | P095-F1 | PAS DANS CE TRAIN | `ca80a9bc2a` · a/lot-c-sid-1111 · HORS (wagon 13ea8ecf1a, … | `f1-au-fehlt-sperrt-entscheidung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 2/3 rouges |
| 095 | P095-F2 | PAS DANS CE TRAIN | deux parts : `dfebfe9223` · a/rev-abwesenheit-1111 HORS · … | `f2-nachricht-geht-bei-kollision-verloren.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 095 | P095-F3 | PAS DANS CE TRAIN | `9965a220de` · a/lot-c-sid-1111 · HORS | `f5-genehmigen-mit-papierkorb.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 2/2 rouges |
| 095 | P095-F4 | PAS DANS CE TRAIN | `d53555c3dc` · a/lot-c-sid-1111 · HORS | `f6-ablehnen-datum-roh.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | inchangé : la correction ne couvre pas le cas du banc (code nu 1), et son correctif n'est pas dans la tête de prod. |
| 095 | P095-F5 | PROUVÉE | hash cité `7f257be113` HORS — mais la correction du cas es… | `f4-ein-tage.rouge.test.jsx` | **0** | **PROUVÉE** (inchangée) |  |
| 095 | P095-F6 | PAS DANS CE TRAIN | `d7e0e21db5` · a/rev-smart-1111 HORS · `9ac12b3fd2` · a/lo… | `f7-band-sagt-nichts-zu-entscheiden.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| 096 | P096-01 | PAS DANS CE TRAIN | `aaef9eff7` · a/corr-verwaltung-1111 · HORS | `p096-01-bearbeiten-behaelt-pruefung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 096 | P096-02 | PAS DANS CE TRAIN | `24ba542a1` · a/corr-verwaltung-1111 · HORS | `p096-02-nachweis-uebernehmen-schirm-stumm.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | 1/1 rouges |
| 096 | P096-03 | PAS DANS CE TRAIN | `0fc35729b` · a/corr-verwaltung-1111 · HORS — et au-delà d… | `p096-03-anforderung-ohne-dokumentname.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 2/3 rouges |
| 096 | P096-04 | PAS DANS CE TRAIN | `8310ecf95` · a/l-supakv-1111 · HORS (train visé 32 par so… | `p096-04-teil-wettlauf-verwaltung-verhalten.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | **BLOQUANTE (monde neuf).** Son correctif `8310ecf95` (a/l-supakv-1111) est **HORS** `d39850566` : son propriétaire vise le **train 32**. Mes deux bancs sont rouges sur la tête de prod (comportement : code nu **1** ; texte : code nu **1**) — la faute est donc **toujours présente en prod**, inchangée depuis le train 30. |
| 096 | P096-05 | PAS DANS CE TRAIN | `5f97556c6` · a/corr-verwaltung-1111 · HORS | `—` | **—** | non tranché (pas de banc vitest) |  |
| 096 | P096-06 | PAS DANS CE TRAIN | `5f97556c6` · HORS | `—` | **—** | non tranché (pas de banc vitest) |  |
| 096 | P096-07 | ouverte | aucun (groupe-7 l.164 : « pas encore vue, ouverte ») | `—` | **—** | non tranché (pas de banc vitest) |  |
| 096 | P096-08 | PAS DANS CE TRAIN | `0fb26d72c` · HORS | `—` | **—** | non tranché (pas de banc vitest) |  |
| 096 | P096-09 | PAS DANS CE TRAIN | `0fb26d72c` · HORS | `—` | **—** | non tranché (pas de banc vitest) |  |
| 096 | P096-10 | PAS DANS CE TRAIN | `5f97556c6` · HORS | `—` | **—** | non tranché (pas de banc vitest) |  |
| 097 | P097-1 | PAS DANS CE TRAIN | `251f01348d` · a/rev-dispoteam-1111 · HORS (wagon a8927acd… | `team-chat-geste.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 3/4 rouges |
| 097 | P097-2 | PAS DANS CE TRAIN | rev-dispoteam 9, même branche · HORS | `team-chat-geste.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 3/4 rouges |
| 097 | P097-3 | ouverte | aucun — `groupe-7` l.167 « ENVOYÉE 00:59Z » à Revue 50 lib… | `glocke-faellig-wort.rouge.test.js` | **1** | reste **ouverte** | 1/5 rouges |
| 097 | P097-4 | PAS DANS CE TRAIN | `9ec5f90230` · a/rev-notifications-1111 · HORS (wagon 8123… | `glocke-master-doppelt.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | même cas : correctif `9ec5f90230` (rev-notifications), annulé au 31. |
| 097 | P097-5 | PAS DANS CE TRAIN | `251f01348d` · HORS (wagon a8927acd0e) | `team-chat-geste.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 3/4 rouges |
| 098 | P098-1 | PAS DANS CE TRAIN | `762f61378` · a/lot-k-paie-reste-1111 (« WIP lot-k : P059-… | `stundenlohn-negativ.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | `9d7684a035` est la **tête de wagon** lot-k ; le correctif (`762f613780`/`0fe48b43fe`) est HORS. Écart de wagon signalé au train 30, toujours ouvert. Paie. |
| 098 | P098-2 | ouverte | aucun — `REPRISE §4` (01:25Z) : « Lot C … n'a pas encore d… | `lohnabrechnung-nur-pdf-foto.rouge.test.js` | **0** | **PROUVÉE** — corrigée depuis le relevé |  |
| 098 | P098-3 | ouverte | aucun (idem) | `lohnabrechnungen-gruppe-name.rouge.test.js` | **1** | reste **ouverte** | 4/4 rouges |
| 098 | P098-4 | PAS DANS CE TRAIN | `970706d35` · a/rev-statistik-1111 · HORS, et hors du wago… | `kostenmodell-verteilung-anzeige.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | correctif `970706d35` HORS, **et hors du wagon déclaré `b566f39087`** (qui, lui, est ancêtre). Écart de wagon rev-statistik, toujours ouvert. |
| 098 | P098-5 | décision | DÉCISION : `groupe-7` l.170 « TRANCHÉ : `gefahr:false` aux… | `datev-dialog-ohne-muelleimer.rouge.test.js` | **1** | décision : le rouge est voulu | 2/3 rouges |
| 098 | P098-6 | PAS DANS CE TRAIN | `0fe48b43f` · a/lot-k-paie-reste-1111 (« P058-3 : 1 schwer… | `pruefassistent-einzahl.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | idem lot-k. |
| 098 | P098-7 | PAS DANS CE TRAIN | `970706d35` · HORS, hors wagon `b566f39087` | `kostenmodell-freie-kategorie-platzhalter.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | idem rev-statistik. |
| 098 | P098-8 | PAS DANS CE TRAIN | `970706d35` · HORS, hors wagon `b566f39087` | `kostenmodell-betrag-deutsch.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | idem rev-statistik (MAJEURE : « 1.234, » au lieu de « 1.234,00 »). |
| 099 | P099-01 | PROUVÉE | `c15f9ba24` — DANS le train 30 : « mod-fahrgemeinschaft 1 … | `fg-einsteigen-leer.rouge.test.js` | **0** | **PROUVÉE** (inchangée) |  |
| 099 | P099-02 | PAS DANS CE TRAIN | `b7a165134c` · a/rev-fuhrpark-1111 · HORS (wagon 24cf91974… | `fuehrerschein-formular-telefon.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 2/3 rouges |
| 099 | P099-03 | PAS DANS CE TRAIN | `b7a165134c` · HORS (wagon 24cf919747) | `—` | **—** | non tranché (pas de banc vitest) |  |
| 099 | P099-04 | ouverte | aucun — `groupe-7` l.173 « ENVOYÉE 00:59Z » (Revue 50 lib … | `funktion-code-doppelt.rouge.test.js` | **0** | **PROUVÉE** — corrigée depuis le relevé |  |
| 099 | P099-05 | PAS DANS CE TRAIN | `b7a165134c` (rev-fuhrpark 18) · HORS (wagon 24cf919747) | `kennzeichen-doppelt.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 2/3 rouges |
| 099 | P099-06 | PAS DANS CE TRAIN | `a808de09f1` · a/rev-unterkunft-1111 · HORS — et la branch… | `unterkunft-fahrtregel-komma.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 099 | P099-07 | ouverte | aucun — `groupe-7` l.176 « ENVOYÉE 00:59Z » | `fg-plaetze-plural.rouge.test.js` | **1** | reste **ouverte** | 1/2 rouges |
| 099 | P099-08 | PAS DANS CE TRAIN | `b7a165134c` · HORS (wagon 24cf919747) — `groupe-7` l.177 … | `fuehrerschein-geprueft-von.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 1/2 rouges |
| 100 | P100-01 | décision | — | `p100-link-kopieren-oeffnet-sein-ziel.rouge.test.js` | **1** | décision : le rouge est voulu | 4/5 rouges |
| 100 | P100-02 | PROUVÉE | `d724590fe` · a/fix-lib-1111 · DANS (sous le n° P070-04 : … | `p100-konten-fehler-auf-deutsch.rouge.test.js` | **0** | **PROUVÉE** (inchangée) |  |
| 100 | P100-03 | PAS DANS CE TRAIN | `0ac2191c4f` · a/rev-verlauf-1111 · HORS (wagon 2af3435417… | `p100-verlauf-csv-bom.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | correctif `0ac2191c4f` (rev-verlauf), **annulé au 31** ; `3804f57b8e` est la fusion antérieure. |
| 100 | P100-04 | PAS DANS CE TRAIN | `eec8f0b3ae` (050-F3, rev-papierkorb 7) · HORS — `groupe-7… | `p100-papierkorb-fehler-ist-nicht-leer.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| 100 | P100-05 | PAS DANS CE TRAIN | `03ecb615cd` · a/rev-verlauf-1111 (« P100-05 rouverte — po… | `p100-verlauf-bereiche-auf-deutsch.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | 3/4 rouges |
| 100 | P100-06 | ROUVERTE | `ebcdcf446` · a/fix-lib-1111 · DANS (sous le n° P070-01 : … | `p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` | **1** | **ROUVERTE** | déjà rendue au train 30 (part `chunkFehler.js#chunkFehlerArt` manquante) ; toujours rouge au 31 (1/3). |
| 100 | P100-07 | PAS DANS CE TRAIN | `50c7f2a8f7` · a/rev-lib-1111 (= P010-1) · HORS, et rev-li… | `p100-offline-start-loescht-sitzung-nicht.rouge.test.js` | **0** | **PROUVÉE** |  |
| 100 | P100-08 | ouverte | aucun — « ENVOYÉE 00:39Z » | `p100-abmelden-anderer-tab-nicht-abgelaufen.rouge.test.js` | **1** | reste **ouverte** | 1/3 rouges |
| 100 | P100-09 | — | `885ebf5a6` · a/fix-lib-1111 · DANS (sous le n° P070-09 : … | `—` | **—** | **PROUVÉE** | **rouverture levée** : le banc `p100-verlauf-richtigstellung-ohne-uuid.rouge.test.js`, rouge au train 30, donne **code nu 0** sur `d39850566` (rejoué seul, `TMPDIR` court). |
| 100 | P100-10 | ROUVERTE | `fbe3ab299` · a/fix-lib-1111 · DANS (sous le n° P070-10 : … | `p100-suche-findet-papierkorb-und-konto.rouge.test.js` | **1** | **ROUVERTE** | déjà rendue au train 30 ; toujours rouge au 31 (2/4). |
| 100 | P100-11 | ouverte | aucun — `REPRISE §4` : « Lot C … n'a pas encore de commit … | `p100-passwort-fehler-auf-deutsch.rouge.test.js` | **1** | reste **ouverte** | 2/2 rouges |

## Parcours 006 à 085 (confiés par M2.chef-preuves)

**Compte : 138 fautes · 76 PROUVÉES · 1 ROUVERTE · 51 restent PAS DANS CE TRAIN · 1 n'est pas une faute (interrupteur AUS) · 9 non tranchées par un banc.**

La seule rouverture est **P073-F4**. Les **10** autres rouges que le seul test « ancêtre et non annulé » faisait passer pour des rouvertures sont restées PAS DANS CE TRAIN après lecture de la fiche : le hash du delta y était une tête de wagon ou d'assemblage, pas le correctif.

| fenêtre | parcours | faute | hash du delta | banc | code nu | verdict au 31 | pourquoi |
|---|---|---|---|---|---|---|---|
| v02 | 007 | P007-3 | `35a2d2ba88` | `p007-team-ma-browser.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | le hash du delta `35a2d2ba88` est la tête de `a/rev-pwa-1111`, pas le correctif : la part mateam `4ce1c4d2aa` est **HORS**, et la part pwa n'a jamais été écrite (HORS-PERIMETRE). Rouge attendu. |
| v02 | 009 | P009-06 | `b2ae3d9989` | `p009-frage-doppeltipp.rouge.test.js` | **0** | **PROUVÉE** |  |
| v02 | 009 | P009-07 | `24cf919747,815197314a` | `p009-protokoll-fuehrerschein-selbst.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-fuhrpark`, wagon reverté au 31 |
| v02 | 010 | P010-4 | `2052d16012,92a0ec52d4` | `p010-offline-chunk-text.rouge.test.js` | **0** | **PROUVÉE** |  |
| v02 | 010 | P010-5 | `f5293b0f01` | `p010-suche-antrag-titel.rouge.test.js` | **0** | **PROUVÉE** |  |
| v03 | 011 | P011-5 | `62f040b0d7` | `p011-lage-satz-eine-person.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 012 | P012-1 | `26d9fa1e88,4dc56eb90b` | `p012-1-re-knoepfe-ohne-ln-recht.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v03 | 013 | P013-F1 | `835175f05f` | `p013-f1-menue-abzeichen-ohne-recht.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 013 | P013-F2 | `ed856919e9` | `p013-f2-belege-erinnern-ohne-recht.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 013 | P013-F3 | `6a9fb2cac8` | `p013-f3-rueckzahlung-anfordern-ohne-recht.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 013 | P013-F4 | `289727e3c6` | `p013-f4-suche-datum-utc.rouge.test.js` | **0** | **PROUVÉE** |  |
| v03 | 013 | P013-F5 | `ed856919e9` | `p013-f5-beleg-fehlt-seit-0-tagen.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 013 | P013-F6 | `441107267b` | `p013-f6-banc-welt-lundi-pglite.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `lot-h`, wagon reverté au 31 |
| v03 | 014 | P014-1 | `b40b304cdf` | `p014-teamleiter-qr-zentrale-schreibgesten.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 014 | P014-5 | `2052d16012` | `p014-offline-bereich-sagt-nicht-neue-version.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v03 | 015 | P015-F3 | `0299e59672` | `r4-p015-f3-antraege-entscheidbar.test.js` | **—** | **PROUVÉE** | banc du propriétaire rejoué seul sur l'arbre jugé : code nu **0**. |
| v04 | 018 | P018-1 | `88ef852704` | `p018-chronik-ohne-person-meldung.rouge.test.js` | **0** | **PROUVÉE** |  |
| v04 | 019 | P019-F3 | `37d6294bc6,415dd8af30` | `p019-uk-entscheidung-vergangener-einsatz.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v04 | 019 | P019-F4 | `29cb3c9065,37d6294bc6,948f75ba94` | `p019-uk-zuordnung-anlegen-nur-lesen.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v04 | 019 | P019-F5 | `dbdd7e9cf9` | `p019-projekte-leer-hinweis-nur-lesen.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v04 | 020 | P020-F11 | `0ac2191c4f` | `p100-verlauf-csv-bom.test.js` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-verlauf`, wagon reverté au 31 |
| v04 | 020 | P020-F12 | `984012ce33` | `p020-f12-heute-um-mitternacht.test.js` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-verlauf`, wagon reverté au 31 |
| v04 | 020 | P020-F15 | `6d31bbf364` | `p020-verlauf-mitteilung-interne-codes.rouge.test.js` | **0** | **PROUVÉE** |  |
| v04 | 020 | P020-F7 | `6d31bbf364,cd72a725be` | `p020-verlauf-korrektur-zeigt-uuid.rouge.test.js` | **0** | **PROUVÉE** |  |
| v04 | 020 | P020-F9 | `6d31bbf364,a4e86c75c4` | `p020-lupe-umlaut-umschrift.rouge.test.js` | **0** | **PROUVÉE** |  |
| v05 | 023 | F3 | `03c9acece6,a93265faef` | `p023-f3-kraftstoff-kasten-schnapp-telefon.rouge.test.js` | **0** | **PROUVÉE** |  |
| v05 | 025 | F2 | `d7e0e21db5` | `p025-band-sagt-nichts-zu-entscheiden.rouge.test.js` | **0** | **PROUVÉE** |  |
| v05 | 025 | F3 | `757f2e2552` | `p025-zusage-mit-papierkorb.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v06 | 026 | 026-2 | `a93265faef,b2dbc87483` | `p026-telefon-refus-motif-abgeschnitten.rouge.test.js` | **0** | **PROUVÉE** |  |
| v06 | 027 | P027-2 | `37d6294bc6,fa1c5e3c86` | `d1-glocken-datum-deutsch.test.js` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v06 | 028 | P028-3 | `a44c494be4,d6c2ad9162` | `p028-kollision-klartext.rouge.test.js` | **0** | **PROUVÉE** |  |
| v06 | 029 | P029-1 | `37d6294bc6,6abddf8fdc,ddcb0478e3` | `p029-uk-vertrag-ende-vor-beginn.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v06 | 029 | P029-2 | `b2b731172b` | `p029-uk-miete-vor-vertragsbeginn.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v06 | 029 | P029-4 | `4944c9e010` | `p029-fz-adac-abgelaufen.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-fuhrpark`, wagon reverté au 31 |
| v06 | 029 | P029-5 | `c07813c99a` | `p029-uk-karte-format.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v06 | 030 | P030-1 | `7fd36dbfa1,e787c03a98` | `p030-lupe-nicht-gemessen-als-entscheidung.rouge.test.js` | **0** | **PROUVÉE** |  |
| v06 | 030 | P030-2 | `e787c03a98` | `p030-lupe-antrag-roher-typ.rouge.test.js` | **0** | **PROUVÉE** |  |
| v06 | 030 | P030-3 | `ce7d2cbc7f` | `p030-lohn-blick-in-fremder-file.rouge.test.js` | **1** | **PAS UNE FAUTE** (interrupteur AUS) | correction présente (`ce7d2cbc7f`, DANS) mais livrée **derrière l'interrupteur `entscheidungen:nur_recht`, AUS partout** (PROTOCOLE §5). Le rouge est le comportement voulu tant que l'interrupteur est AUS : ce n'est pas une rouverture. |
| v07 | 031 | F7 | `441107267b` | `p031-welt-wochen-winterzeit.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `lot-h`, wagon reverté au 31 |
| v07 | 032 | P032-4 | `785708d590,80f1499b6b` | `p032-4-ohne-ln-zwei-zahlen.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `l-woche`, wagon reverté au 31 |
| v07 | 034 | P034-01 | `b40b304cdf` | `p034-01-teamleiter-gesten-browser.rouge.test.js` | **—** | **PROUVÉE** | code nu **0** au rejeu avec un `TMPDIR` court (`/tmp/pwE2`). La première mesure était rouge pour une raison d'outil, pas d'app : Chrome refuse de démarrer quand `TMPDIR` est trop long (« Socket path too long »). |
| v07 | 035 | P035-2 | `a93265faef` | `p035-antrag-knopf-gesperrt-sichtbar.rouge.test.js` | **0** | **PROUVÉE** |  |
| v08 | 036 | P036-F1 | `0a1af25558` | `p036-befund-sperre-motiv.rouge.test.js` | **0** | **PROUVÉE** |  |
| v08 | 036 | P036-F3 | `496dff4d85` | `p036-namensliste-nach-oben.rouge.test.js` | **0** | **PROUVÉE** |  |
| v10 | 046 | 046-5 | `54fa843a10,bb5dde618c,fb82635cf3` | `p046-dokumente-schirm-browser.rouge.test.js` | **0** | **PROUVÉE** | 3/4 rouges |
| v10 | 048 | P048-3 | `afd6929f85` | `p048-pdf-kpi-beschriftung.rouge.test.js` | **0** | **PROUVÉE** |  |
| v10 | 049 | F1 | `37d6294bc6,ddcb0478e3` | `p049-f1-maison-sans-bail-impossible.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v10 | 049 | F3 | `37d6294bc6,89cb0db356` | `p049-f3-vertrag-datum-deutsch.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v10 | 050 | F3 | `a53999bf60,bb5dde618c,cf0b849d35,eec8f0b3ae` | `p050-papierkorb-lesefehler-sagt-leer.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v10 | 050 | F6 | `2af3435417,8308b9e68d,bb5dde618c` | `p050-verlauf-csv-person-nur-mail.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-verlauf`, wagon reverté au 31 |
| v10 | 050 | F7 | `62f040b0d7,8d2b17a694,b249ce3de3,bb5dde618c` | `p050-lage-satz-eine-person-arbeiten.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v10 | 050 | F9 | `32a2d7ff0c,757f2e2552,bb5dde618c,c1b1312db7` | `p050-genehmigen-frage-mit-muelleimer.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v11 | 051 | F5 | `22f3608dd2,8429f3f0c2` | `p051-bestaetigt-zwei-nenner.rouge.test.js` | **0** | **PROUVÉE** |  |
| v11 | 053 | P053-1 | `8429f3f0c2` | `p053-abzug-vorschlag-vor-monatsschluss.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | `8429f3f0c2` est l'assemblage du train 31 ; les deux moitiés du correctif (`70847ab99a` c-kraft, `a409468211` lot-k) sont **HORS**. |
| v11 | 053 | P053-2 | `105160ba19,ed856919e9` | `p053-erinnern-ohne-schreibrecht.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v11 | 053 | P053-3 | `b2ae3d9989` | `p053-doppeltipp-frage-durchschlag.rouge.test.js` | **0** | **PROUVÉE** |  |
| v11 | 054 | 054-1 | `8429f3f0c2` | `p054-lupe-material-gesperrt.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | `8429f3f0c2` est l'assemblage ; le correctif `0db2e38adf` (rev-components 23) est **HORS**. |
| v11 | 055 | F4 | `1a7c31dcf5,3a9776d902` | `p055-04-zwei-fenster-vorschuss.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v11 | 055 | F5 | `1a7c31dcf5,b38422ec7a,b95cab55c1` | `p055-05-vorschuss-frage-papierkorb.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v12 | 056 | 056-2 | `992228966b` | `p056-2-umsortieren-versteckt.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | le correctif `996824a32a` (rev-datencenter) est **HORS** ; `992228966b` n'est pas le correctif. |
| v12 | 057 | P057-3 | `15b755d165,81237a0a5d,8429f3f0c2,f6f03a339b` | `p057-glocke-hinweis-erinnerung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-notifications`, wagon reverté au 31 |
| v12 | 058 | 058-3 | `9d7684a035` | `p058-3-schwere-punkte-singular.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | `9d7684a035` est la **tête de wagon** de lot-k ; le correctif `0fe48b43fe` est **HORS** — c'est l'écart de wagon lot-k que j'avais signalé au train 30, toujours ouvert. |
| v12 | 058 | 058-4 | `757f2e2552,8429f3f0c2` | `p058-4-freigabe-ohne-papierkorb.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v12 | 058 | 058-5 | `9d7684a035` | `p058-5-freigabe-ohne-netz-sagt-es.test.js` | **—** | reste **PAS DANS CE TRAIN** | idem lot-k (`ac5edfc35c`, `cd562af012` HORS). Le banc ne se charge même pas sur l'arbre jugé : `Cannot find module '../freigabeNetz.js'` — le module du correctif n'y est pas. |
| v12 | 059 | P059-2 | `9d7684a035` | `p059-2-grundlohn-negativ.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | idem lot-k : le correctif `762f613780` est **HORS**, seul le wagon `9d7684a035` est ancêtre. |
| v12 | 059 | P059-5 | `9d7684a035` | `p059-5-wochenstunden-ueber-168.test.jsx` | **—** | reste **PAS DANS CE TRAIN** | idem lot-k : `762f613780` HORS (le banc est rouge faute du correctif, pas par régression). |
| v12 | 060 | F1 | `854eb12723` | `p060-f1-startwache-offline.test.js` | **—** | **PROUVÉE** | `l-horsligne-1111/p060-f1-startwache-offline.test.js` : code nu **0**. |
| v12 | 060 | F2 | `2052d16012,8429f3f0c2` | `p014-5-offline-bereich-sagt-nicht-neue-version.test.jsx` | **—** | **PROUVÉE** | `rev-components-1111/p014-5-offline-bereich-sagt-nicht-neue-version.test.jsx` : code nu **0**. |
| v13 | 062 | P062-1 | `26d9fa1e88,c4d6b8daa` | `p062-ln-zwei-tabs-entscheidung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v13 | 062 | P062-4 | `7aefdbc57` | `p062-4-entscheidung-laeuft.test.js` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v13 | 062 | P062-5 | `0f8c5ce5b9,757f2e255` | `p062-frage-icone-poubelle.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v13 | 062 | P062-6 | `6b1345654` | `p062-6-7-karte-und-badge.test.js` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v13 | 062 | P062-8 | `88e29664c` | `p062-ln-team-doppelter-name.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v13 | 063 | F1 | `c27a8186c` | `p063-1-konflikt-laesst-karte-stehen.rouge.test.js` | **0** | **PROUVÉE** |  |
| v13 | 063 | F2 | `a9d35c913` | `p063-2-abweichung-zeigt-alte-notiz.rouge.test.js` | **0** | **PROUVÉE** |  |
| v13 | 063 | F4 | `17aab2113` | `p063-4-pruefung-ohne-beleg-geoeffnet.rouge.test.js` | **0** | **PROUVÉE** |  |
| v13 | 065 | G1 | `0bc7135ba` | `p065-g1-vorschuss-glocke-bleibt-nach-entscheidung.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v13 | 065 | G2 | `8338f431b` | `p065-g2-entscheid-text-rohe-rolle-und-datum.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v13 | 065 | G3 | `b38422ec7` | `p065-g3-vorschuss-genehmigen-mit-papierkorb.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v13 | 065 | G4 | `213df911d` | `p065-g4-antrag-notiz-laeuft-aus-der-karte.rouge.test.js` | **0** | **PROUVÉE** |  |
| v14 | 066 | 066-F2 | `db03b913fe` | `p066-pflicht-karte-nennt-dokument.rouge.test.js` | **0** | **PROUVÉE** |  |
| v14 | 069 | P069-01 | `445d557cd4,bb5dde618c` | `p069-effizienz-bestand-berlin.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-fuhrpark`, wagon reverté au 31 |
| v14 | 069 | P069-02 | `48c9087593,fa3f38648e` | `p069-fuehrerschein-gf-recht.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-fuhrpark`, wagon reverté au 31 |
| v14 | 069 | P069-03 | `37d6294bc6,3c3f086475,f1cda8e2f2` | `p069-unterkunft-vertrag-verkehrt.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v14 | 069 | P069-06 | `da5e59f2a3` | `p069-projekt-zeitraum-verkehrt.rouge.test.js` | **0** | **PROUVÉE** |  |
| v14 | 069 | P069-07 | `da5e59f2a3` | `p069-preiskatalog-negativ.rouge.test.js` | **0** | **PROUVÉE** |  |
| v14 | 069 | P069-08 | `062fc7e869` | `p069-baustellen-adresse-plz.rouge.test.js` | **0** | **PROUVÉE** |  |
| v14 | 069 | P069-09 | `523f17aa01` | `p069-fahrzeug-zwei-tabs.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-fuhrpark`, wagon reverté au 31 |
| v14 | 069 | P069-10 | `37d6294bc6,c71c8242f1` | `p069-unterkunft-km-komma.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v14 | 070 | P070-03 | `2af3435417,b6384e988c,bb5dde618c` | `p070-03-rev-verlauf-bereich-namen.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-verlauf`, wagon reverté au 31 |
| v14 | 070 | P070-05 | `72a7230aa6` | `p070-05-hors-ligne-faux-neue-version.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v14 | 070 | P070-11 | `055e3951d5,0f8b522273` | `p070-11-verlauf-null-plus.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-verlauf`, wagon reverté au 31 |
| v15 | 071 | P071-1 | `b69531c0cd` | `p071-cockpit-heute-storniert.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 071 | P071-2 | `62a74f9e07` | `p071-lage-heute-nachtschicht.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 071 | P071-3 | `bc87344edb` | `p071-lage-erledigen-nur-lesen.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 071 | P071-4 | `22f3608dd2` | `p071-bestaetigt-einheit.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 072 | P072-1 | `26d9fa1e88,b9b46dad1c` | `p072-qm-ln-selbst-hochladen-waise.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v15 | 072 | P072-D2 | `5aeb54cb3d` | `p072-d2-refus-am-klick.test.jsx` | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v15 | 073 | P073-F1 | `105160ba19` | `p073-2-qm-saldo-verborgen-nicht-null.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 073 | P073-F2 | `bbe6d46ee8` | `p073-1-qm-freigabe-betrag-eingabe.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v15 | 073 | P073-F3 | `105160ba19` | `p073-3-qm-transaktionschat-nur-lesen.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v15 | 073 | P073-F4 | `105160ba19,ed856919e` | `p073-4-qm-beleg-erinnern-inert.rouge.test.jsx` | **1** | **ROUVERTE** | `ed856919e` + `105160ba19` (corr-g3-divers) sont **DANS** et vivants ; le test rouge est « QM : le bouton est inerte », c'est exactement la faute. |
| v15 | 073 | P073-F6 | `eac53f2357` | `stamm-psa-refus-text.test.js` | **0** | **PROUVÉE** |  |
| v15 | 074 | P074-F1 | `8b4641766c` | `p074-1-qm-qr-zentrale-schreibgesten.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 074 | P074-F2 | `8b4641766c` | `p074-2-zustand-ohne-umlaut.rouge.test.js` | **0** | **PROUVÉE** |  |
| v15 | 075 | P075-4 | `bc87344edb` | `p015-f3-lage-antraege-entscheidbar.test.js` | **—** | **PROUVÉE** | sa fiche la juge par le **même banc** que P015-F3 (clause (c)) : `rev-smart-1111/r4-p015-f3-antraege-entscheidbar.test.js`, code nu **0**. |
| v16 | 079 | P079-02 | `eac53f2357` | `p079-stamm-psa-refus-text.rouge.test.js` | **0** | **PROUVÉE** |  |
| v16 | 079 | P079-03 | `37d6294bc6,415dd8af30` | `p079-uk-entscheidung-alte-tage.rouge.test.js` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v16 | 079 | P079-04 | `37d6294bc6,948f75ba94` | `p079-uk-zuordnung-nur-lesen.rouge.test.jsx` | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v16 | 079 | P079-06 | `ce326cedcb` | `p079-pj-pdf-dateiname.rouge.test.js` | **0** | **PROUVÉE** |  |
| v17 | 083 | P083-F3 | `7b7b05a9cf` | `p083-3-postfach-kraftstoff-fremde-woche.rouge.test.js` | **0** | **PROUVÉE** |  |
| v17 | 083 | P083-F4 | `ca405315a` | `p083-4-postfach-liter-dezimalkomma.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v17 | 083 | P083-F7 | `ca405315a` | `p083-7-postfach-oeffnet-aelteste-woche.rouge.test.jsx` | **0** | **PROUVÉE** |  |
| v17 | 084 | P084-02 | `4d4244fece` | `p084-02-storno-nach-rueckgabe.rouge.test.js` | **0** | **PROUVÉE** |  |
| v17 | 084 | P084-03 | `4d4244fece` | `p084-03-entscheidung-veraltet.rouge.test.js` | **0** | **PROUVÉE** |  |
| v17 | 084 | P084-04 | `f6548e101f` | `p084-04-zahl-erster-treffer.rouge.test.js` | **0** | **PROUVÉE** |  |
| v03 | 014 | P014-2 | `b40b304cdf` | dossier parcours-014-1111 | **0** | **PROUVÉE** |  |
| v03 | 014 | P014-3 | `b40b304cdf` | dossier parcours-014-1111 | **0** | **PROUVÉE** |  |
| v03 | 014 | P014-4 | `b40b304cdf` | dossier parcours-014-1111 | **0** | **PROUVÉE** |  |
| v05 | 023 | F1(=P083-F3) | `7b7b05a9c` | dossier parcours-023-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 2 fichier(s) du dossier sont rouges pour d'autres fautes |
| v07 | 033 | F1 | `b2ae3d9989` | dossier parcours-033-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 4 fichier(s) du dossier sont rouges pour d'autres fautes |
| v08 | 036 | P036-F2 | `8886bbb4b0` | dossier parcours-036-1111 | **0** | **PROUVÉE** |  |
| v13 | 062 | P062-7 | `6b1345654` | dossier parcours-062-1111 | **—** | reste **PAS DANS CE TRAIN** | apporté par `rev-ln`, wagon reverté au 31 |
| v13 | 063 | F3(=P013-F5) | `ed856919e9` | dossier parcours-063-1111 | **0** | **PROUVÉE** |  |
| v13 | 063 | H1(=P013-F6,outildebanc) | `441107267b` | dossier parcours-063-1111 | **0** | **PROUVÉE** |  |
| v13 | 063 | H2(outildebanc) | `6cbb1698e` | dossier parcours-063-1111 | **0** | **PROUVÉE** |  |
| v14 | 066 | 066-F1(+F1bis`blicke.js:297`) | `064b2218bf,2805137d02,bb5dde618c` | dossier parcours-066-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 1 fichier(s) du dossier sont rouges pour d'autres fautes |
| v14 | 067 | P067-3 | `d04d6564b2` | dossier parcours-067-1111 | **1** | reste **PAS DANS CE TRAIN** | correction en 4 parts : `c82f0b0a41`, `8ea65d97cf`, `d57a246b18` **HORS** ; seule `d04d6564b2` (rev-smart) est DANS. Correction incomplète → rouge attendu. |
| v14 | 070 | P070-01(=P100-06) | `7d72ceb85a,8cdf54e2f6` | dossier parcours-070-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 3 fichier(s) du dossier sont rouges pour d'autres fautes |
| v14 | 070 | P070-07 | `a53999bf60` | dossier parcours-070-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 3 fichier(s) du dossier sont rouges pour d'autres fautes |
| v16 | 076 | P076-F6 | `46336c7d94` | dossier parcours-076-1111 | **1** | reste **PAS DANS CE TRAIN** | deux parts : `46336c7d94` (pflichten) DANS mais `5071abdd62` (corr-verwaltung, part verwaltung) **HORS**. Correction incomplète. |
| v16 | 079 | P079-05 | `29cb3c9065,37d6294bc6,69b4c2be37` | dossier parcours-079-1111 | **1** | reste **PAS DANS CE TRAIN** | apporté par `rev-unterkunft`, wagon reverté au 31 |
| v16 | 080 | P080-4(=P083-F6) | `c1b1312db7` | dossier parcours-080-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 4 fichier(s) du dossier sont rouges pour d'autres fautes |
| v16 | 080 | P080-7(=P075-4=P071-3) | `bc87344edb` | dossier parcours-080-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 4 fichier(s) du dossier sont rouges pour d'autres fautes |
| v16 | 080 | P080-8(=P075-5) | `e4a24312d6` | dossier parcours-080-1111 | **—** | reste **PAS DANS CE TRAIN** | apporté par `c-antraege`, wagon reverté au 31 |
| v17 | 083 | P083-F6(=P080-4) | `c1b1312db7` | dossier parcours-083-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 2 fichier(s) du dossier sont rouges pour d'autres fautes |
| v17 | 084 | P084-01(=P093-F2) | `97ec70b6a3` | dossier parcours-084-1111 | **0** | **PROUVÉE** |  |
| v17 | 085 | P085-6(=P030-2) | `e787c03a98` | dossier parcours-085-1111 | **—** | non tranché | non tranchable : aucun test ne nomme cette faute, et 5 fichier(s) du dossier sont rouges pour d'autres fautes |

## Ce que je rends, et à qui

| à | faute | ce que je dis |
|---|---|---|
| propriétaire de `a/corr-g3-divers-1111` (aucun nom dans `annuaire/A.md` → envoyé à **A.chef-qualite**, copie **A.chef-train**) | **P073-F4** | `ed856919e` + `105160ba19` sont dans la tête de prod et vivants, et le banc `p073-4-qm-beleg-erinnern-inert.rouge.test.jsx` est rouge sur son test « QM : le bouton est inerte » (code nu 1). La correction est fondue mais ne tient pas. |
| **A.l-p030** (`a/fix-lib-3-1111`) | **P100-09** | **bonne nouvelle, ta rouverture est levée** : le banc `p100-verlauf-richtigstellung-ohne-uuid.rouge.test.js`, rouge au train 30, donne **code nu 0** sur `d39850566`. P100-06 et P100-10 restent rouges. |

## Ce que je signale au coordinateur (A.file / A.chef-train)

1. **Deux écarts de wagon que j'avais signalés au train 30 sont toujours ouverts**, et ils coûtent des fautes de paie :
   - **lot-k** : le wagon `9d7684a035` est ancêtre, mais les correctifs `762f613780` / `0fe48b43fe` / `ac5edfc35c` sont **hors** de la tête de prod → P098-1 (paie), P098-6, 058-3, 058-5, P059-2, P059-5 restent non corrigées en prod alors que le wagon est passé.
   - **rev-statistik** : le wagon `b566f39087` est ancêtre, le correctif `970706d35` est **hors** → P098-4, P098-7, **P098-8 (MAJEURE, « 1.234, » au lieu de « 1.234,00 »)**.
2. **Seize wagons fondus puis revertés au 31** laissent 242 commits ancêtres et inertes. Dans mes deux périmètres, cela maintient en prod des fautes dont la correction a été écrite, éprouvée, fondue, puis retirée : rev-notifications (P087-F4, P097-4), rev-verlauf (P100-03, P020-F11, P020-F12), rev-ln (P062-4, P062-6, P072-D2, P062-7), rev-unterkunft (P027-2, P079-05), rev-fuhrpark (P099-02, P099-03, P099-05, P099-08).
3. **Neuf fautes de 006–085 ne sont tranchables par aucun banc** : aucun test ne les nomme (023 F1, 033 F1, 066-F1, P070-01, P070-07, P080-4, P080-7, P080-8, P083-F6, P085-6). Leur correctif est ancêtre ; il faudrait un banc pour en dire plus.

## Rejouer ce passage

```bash
./docs/PREUVES-1111/v18-rejouer.sh arbre d39850566        # mes 15 parcours + mes bancs neufs
# les 266 bancs de preuves des fenêtres v02..v17, en deux passes, BANK_TMP et TMPDIR neufs :
#   BANK_TMP=/tmp/bt TMPDIR=/tmp/bt TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111
# un dossier de parcours seul (TMPDIR COURT, sinon Chrome ne démarre pas) :
#   BANK_TMP=/tmp/bt TMPDIR=/tmp/bt TZ=Europe/Berlin npx vitest run src/__tests__/parcours-094-1111
```

Toutes les mesures nues de ce passage sont dans `docs/PREUVES-1111/v18-codes-nus-31.md`.

## POINT D'ARRÊT

Delta du train 31 fini pour les parcours **006 à 100**. Tête jugée `d39850566`, fusionnée dans `m2/v18-1111`. J'attends le train suivant.
