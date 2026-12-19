# C2-FICHES-POSE-N (lot interne I42, compte 2) — qualité de TOUTES les fiches `docs/schalter/*.md` de la pose n

Écrit le 19.12.2026 par la fenêtre C2-FICHES-POSE-N du compte 2. Branche `reprise/c2-fiches-pose-n-1219`, créée depuis
`origin/reprise/pose-1218-n-essai` @de296ca9b4. Elle ne contient **que ce dossier** : aucun fichier du compte 1 n'est modifié ici.
Tout passe par des patchs, prouvés sur un arbre propre de la pose n.

**Paie** : les 105 fiches de paie du dossier tombent sous la règle « `lohn*` : jamais ouverts ». Elles ne sont ni contrôlées, ni
modifiées, ni citées : `pruefen.mjs --alle` ne fait que les compter. Aveu : mon tout premier sondage, avant que je repère ce point, les
a lues par script. Rien n'en est repris dans les patchs ni dans les annexes. Le collecteur du manifeste (`scripts/messung-schalter-manifest.mjs`, compte 1) parcourt tout `src/`, dossiers de paie compris,
depuis toujours : je l'ai lancé tel quel, comme l'exige la règle des générés, sans rien ouvrir à la main.

## Ordre d'application (contre `reprise/pose-1218-n-essai`)

| # | Patch | Fichiers | Effet |
|---|-------|----------|-------|
| 0 | `00-manifeste-v2-sur-pose-n.patch` | `scripts/messung-schalter-manifest.mjs`, 26 fiches | Les patchs 1 et 2 de C2-MANIFESTE-V2, reposés sur la pose n. Tels quels, ils ne s'appliquent plus : le JSON du manifeste a bougé (il est régénéré au patch 04), et `concept-v2-warum-1218.md` a grandi. Sa ligne « Empfehlung: an » est reposée au même endroit (après le banc `warum-fahrten-1218`), mot pour mot. |
| 1 | `01-fiches-neuves.patch` | 4 fiches neuves | Les 4 clés lues par le code sans fiche que C2-MANIFESTE-V2 avait signalées (voir (a)). |
| 2 | `02-fiches-c2-et-pruefen-alle.patch` | `scripts/c2-fichen/pruefen.mjs`, `scripts/c2-fichen/__tests__/alle.test.js` (neuf), 5 fiches `-1219` | Le mode `--alle`. 5 fiches du compte 2 complétées (Rückweg : app identique / ce qui reste en base). |
| 3 | `03-fiches-compte1.patch` | 814 fiches du compte 1 | 814 lignes `**Rückweg**`, chacune copiée mot pour mot d'une phrase de la même fiche. Que des ajouts. Ni Profil ni Empfehlung (consigne de la COORDINATION 2 : rien de tracé, tableau à trancher). |
| 4 | `04-generes.patch` | `fichenIndex.json`, `schalterManifest.json`, `scripts/c2-fichen/offen-pose-n.json` (neuf) | Sortie des scripts, livrée telle quelle (voir (c)). |

```
for p in docs/plan-1217/compte2/besoins/fiches-pose-n/0*.patch; do git apply "$p"; done
node scripts/c2-fichen/pruefen.mjs --alle --check --offen scripts/c2-fichen/offen-pose-n.json   # « offen außerhalb : 0 Mängel, 0 Schlüssel », code 0
node scripts/c2-fichen/pruefen.mjs --check                                                      # « Konto 2 : 39 Fichen geprüft, 0 mit Mängeln »
node scripts/messung-schalter-manifest.mjs --pruefen   # aktuell  (1292 Schalter, 83 ohne Fiche, 0 ohne Rückweg)
node scripts/zwilling-fichen-index.mjs --pruefen       # code 0
node scripts/echtzeit-karte.mjs --check                # aktuell
```
Si le compte 1 préfère régénérer lui-même, il applique 00 à 03 puis lance `node scripts/messung-schalter-manifest.mjs`,
`node scripts/zwilling-fichen-index.mjs` et `node scripts/c2-fichen/pruefen.mjs --alle --offen-schreiben scripts/c2-fichen/offen-pose-n.json`.
Le résultat est identique à l'octet au patch 04, sauf la ligne `"quelle"` du JSON si le chemin donné diffère.
`git apply` ne donne aucune alerte (fin de fichier de `netz-schutz-erweitert-1202.md` corrigée).

`docs/v2-1216/REGISTRE-LIVRAISON.md` (V2-RECETTE) n'est **pas** dans les patchs. Son `--check` est déjà rouge sur la pose n sans
mes patchs : il inscrit le sha de tête. Les patchs ne changent aucune de ses lignes (ni Profil ni Empfehlung touchés). Il se régénère à la pose, par `node scripts/v2-registre/registre.mjs`.

## (a) Les 4 fiches neuves

Elles reprennent les phrases de l'en-tête du code, du commit qui a créé la clé et des bancs. Rien d'autre.

| Fiche | Clé | Lue par | Commit d'origine | Empfehlung |
|-------|-----|---------|------------------|------------|
| `diagnose-nicht-gelesen-magazine.md` | `diagnose:nicht_gelesen_magazine` | `src/modules/diagnose/nichtGelesenMagazine.js` → DiagnoseView | c7c0b98a84 (T44 K2, 17.11) | **an** : affichage seul (« nicht gelesen » au lieu d'un toast qui s'efface) |
| `fehler-lesefehler-kanal.md` | `fehler:lesefehler_kanal` | `src/lib/lesefehlerKanal.js` ← `src/data/queryClient.js` | a068482c09, 9837c229dc (T44 I2, 17.11) | **an** : une lecture tombée est nommée dans « Quelle fehlt », rien d'écrit |
| `planung-arbzg-ausnahme-gf.md` | `planung:arbzg_ausnahme_gf` | `src/lib/arbzgSchreiben.js`, `src/modules/assistent/arbzgZelle.js` | fd3af4b46a (HOTFIX ArbZG GF, 13.11) | **an**, en même temps que `planung:arbzg_streng`, jamais avant lui (seule, elle ne change rien) |
| `ui-ln-zentrale-premium.md` | `ui:ln_zentrale_premium` | `src/modules/ln/lnZentralePremium.js` → LnZentrale, LnSec | 876b3e093d (HF9, 16.11) | **an** : présentation seule, voulue par le propriétaire |

Chacune porte : `**Profil**` en allemand (droit ou écran tiré du code : `rechteKatalog.js`, LN-Zentrale…), les valeurs par défaut avec
leur source, le signal (aucun type de `signalPlan.js` n'est créé : chacune le dit), `**Rückweg**` (app identique + ce qui reste en base),
et « Lohn/Projekte : manuell, auf Wunsch des Chefs » là où la fiche nomme la paie ou les projets. `pruefen.mjs` (règles du compte 2) : 0 manque sur les 4.
Le manifeste passe de 87 à **83** clés « ohne Fiche ».

## (b) Le contrôle de toutes les fiches — `pruefen.mjs --alle`

Ce qui est contrôlé, fiche par fiche (toutes sauf `lohn*`) :
- `Profil` : pas de ligne `**Profil** : …` ;
- `Profil nicht deutsch` : la ligne est en français (même détecteur que le mode compte 2 ; mots allemands ajoutés : mit, wer, wie, unter, Büro, Konto) ;
- `Empfehlung` : ni « Empfehlung: an » ni « Empfehlung: aus » ;
- `**Rückweg**` : pas de ligne `**Rückweg** : …` ;
- `Schlüssel nicht im Code` : la clé de la fiche (son nom de fichier, ou une clé citée dans ses 12 premières lignes) ne figure dans aucun fichier du code (src + migrations, hors tests, hors paie).

Et dans l'autre sens, `Schlüssel ohne Fiche` : une clé lue par le code (mêmes formes que le collecteur du manifeste, paie exclue) sans fiche.
`--offen <json>` porte les cas à trancher ; `--check` est rouge pour tout autre manque. Banc : `scripts/c2-fichen/__tests__/alle.test.js`
(forme, clé de tête, fiches `lohn*` jamais ouvertes, `--check` à 0 hors cas à trancher).

**Relevé** (pose n + MANIFESTE-V2, avant mes patchs) : 1274 fiches ouvertes (+ 105 `lohn*` non ouvertes) ; Profil absent 1166 · Empfehlung
absente 1185 · `**Rückweg**` absent 1138 · Profil non allemand 7 · clé absente du code 7 (+ 1 faux positif `storage.js:1150`, corrigé dans
l'outil) · clés du code sans fiche 86. Le mode compte 2 (fiches `-1219`) trouvait 5 fiches incomplètes.

**Complété, sans rien inventer** :

| Groupe | Fiches | Ce qui est ajouté | Source |
|--------|--------|-------------------|--------|
| neuves | 4 | fiches entières | code, commit, bancs (ci-dessus) |
| compte 2 | 5 (`audit-10-4`, `audit-18-20`, `maxalter`, `population`, `ressource-rueckkehr`, toutes `-1219`) | une phrase au paragraphe Rückweg : app identique / ce qui reste en base | phrases de la même fiche (« rien n'est écrit, envoyé ni affecté », « Aucune migration… », « exactement comme aujourd'hui ») |
| compte 1 · Rückweg | 814 | `**Rückweg** : <phrase de la fiche>` | copie mot pour mot ; règle et liste complète : `ANNEXE-2-rueckweg-repris.md` |

En tout, 814 fiches du compte 1 sont touchées par le patch 03. `ETAT-CIBLE.md` (document d'ensemble, pas la fiche d'une clé) est laissé tel quel.
Profil et Empfehlung des anciennes fiches : **rien n'est écrit**, tout est dans le tableau à trancher (annexe 1 : clé, fichier, champ manquant).
Le manifeste passe de « 2 ohne Rückweg » à **0**.

À relire par le compte 1 : les lignes Rückweg sont choisies par une règle, pas à la main. Une phrase « AUS : … » peut parfois décrire
un détail au lieu du retour entier. Chaque ligne est une copie : en cas de doute, il suffit de la retirer (la phrase d'origine reste dans la fiche).

## Cas à trancher

**BESOIN COMPTE 1** : trancher le tableau `ANNEXE-1-cas-a-trancher.md` (colonnes : clé, fichier, champ manquant). Même liste, lisible
par l'outil : `scripts/c2-fichen/offen-pose-n.json` (patch 04). Au total, **1193 fiches** (2689 champs manquants) et **82 clés sans fiche**.

| Manque | Nombre | Pourquoi je ne le tranche pas | Ce qu'il faut pour le fermer |
|--------|--------|-------------------------------|------------------------------|
| `Profil` absent | 1166 | Les fiches d'avant le 18.12 ne nomment pas, en une ligne, qui voit la fonction. L'écrire, c'est décider d'un profil : ce serait inventer. | l'auteur de la fiche (compte 1) ajoute `**Profil** : …` en allemand |
| `Profil nicht deutsch` | 7 | La ligne existe mais est en français (`concept-v2-ecran-modi`, `-ecran-steuerung`, `-ecran-szenarien`, `-ueberwachung`, `-zwilling-suite`, `fix-zeit-berlin-ma`, `v2audit-k1-zweiter`, toutes `-1218`). | la traduire (compte 1) |
| `Empfehlung` absente | 1185 | Recommander « an » ou « aus » est une décision sur l'état de la prod : le compte 2 ne la prend pas. Aide possible : une carte read_from de la prod du 15.12 existe dans les fixtures (`src/__tests__/chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json`). | le compte 1, avec l'état de la prod d'aujourd'hui ; paie et projets : « aus » + « Lohn/Projekte : manuell, auf Wunsch des Chefs » |
| `**Rückweg**` absent | 324 | La fiche n'a aucune phrase de retour que la règle reconnaît sans risque (« AUS : … », « Retour : … », « Inverse … »). | ajouter la ligne à la main, à partir de la fiche |
| `Schlüssel nicht im Code` | 7 | Clé lue par aucun fichier du code hors tests et hors paie : peut-être lue par la paie (non ouverte), peut-être retirée. 6 figurent dans les cartes de la prod (fixtures `carte-prod-1215.json`). | le compte 1 dit si la clé est lue par la paie (la fiche reste) ou retirée (la fiche le dit) |
| `Schlüssel ohne Fiche` | 82 | Clés lues par le code sans fiche (liste à la fin de l'annexe 1). Écrire 82 fiches dépasse ce lot : je n'ai écrit que les 4 demandées. | une fiche par clé, au format §2bis |

Les 7 clés « nicht im Code » :

| Fiche | Clé de tête | Où elle apparaît encore |
|-------|-------------|-------------------------|
| `buero-datev-vermerk-monat.md` | `buero:datev_vermerk_monat` | cartes de la prod (fixtures de bancs) seulement |
| `buero-monat-uebernehmen-sammel.md` | `buero:monat_uebernehmen_sammel` | idem |
| `ics-alt-uid-bereinigung-1122.md` | `ics:alt_uid_bereinigung_1122` | idem |
| `notify-id-stabil.md` | `notify:id_stabil` | idem + `src/__tests__/allumage-37-rendu/rendu-serveur.mjs` |
| `notify-ohne-recht-nur-eigene.md` | `notify.ohne_recht_nur_eigene` | idem |
| `statistik-quartal-sprung.md` | `statistik.quartal_sprung` | `fichenIndex.json` seulement (généré) |
| `verwaltung-loehne-nicht-purgen.md` | `verwaltung:loehne_nicht_purgen` | cartes de la prod seulement |

Restent aussi ouverts les cas déjà tranchés « aus · à trancher » par C2-MANIFESTE-V2 (`planspiel:pupitre_regeln_1217`,
`planspiel:pupitre_motor_1217`, `vernetzung:pont_1218`, krise_voll ↔ echte_daten) : non refaits ici.

## Preuves

Toutes sur un arbre jetable : `reprise/pose-1218-n-essai` @de296ca9b4 + patchs 00 à 04, appliqués dans l'ordre par `git apply`, sans
alerte. Cet arbre est identique à mon arbre de travail (`git diff` vide).
1. `pruefen.mjs --alle --check --offen scripts/c2-fichen/offen-pose-n.json` : « offen außerhalb : 0 Mängel, 0 Schlüssel », code 0.
   `pruefen.mjs --check` (règles du compte 2) : 39 fiches, 0 manque.
2. `messung-schalter-manifest.mjs --pruefen` : aktuell (1292 Schalter, 83 ohne Fiche, 0 ohne Rückweg) ; `zwilling-fichen-index.mjs --pruefen` : 0 ;
   `echtzeit-karte.mjs --check` : aktuell.
3. Bancs. Chaque fichier lancé seul (`npx vitest run <fichier> --maxWorkers=1`), en `TZ=UTC` puis `TZ=Europe/Berlin`.
   Choix : les 121 bancs qui lisent un fichier de `docs/schalter`, le manifeste, l'index des fiches ou lancent un des générateurs (et
   qui citent une fiche touchée ou le dossier entier), plus `c2registre`, `registre-1217`, `messung-alles-1213-pglite`, `f2b-leitstand-1213-pglite`.
   125 fichiers × 2 fuseaux = **250 passages : 222 verts, 28 rouges = 14 fichiers, les mêmes en UTC et en Berlin.**
   **Les 14 sont rouges à l'identique sur `pose-1218-n-essai` SANS mes patchs** (contre-épreuve sur un arbre propre de la pose, mêmes
   essais tombés, mêmes comptes) : ce ne sont pas des effets de ce lot.
   - gardes « App.jsx / fichiers épinglés identiques à la base » : `einsatz-ruhig-1215`, `gewohnheit-ruhig-1215`, `hotfix-wochenplan-1215`,
     `lager-zuordnen-1215`, `uhrzeit-lesen-1215`, `chiffres-einsatz-1215` (+ useC2Quellen.js 144 ≠ 143 lignes), `v2/ansicht/ecrans-172-1217`,
     `v2/ansicht/mz/mz-1218`, `v2/ansicht/warum/warum-1218` ;
   - `audit-schirm-rendu` (⑨ 207 écrans au lieu de 205) ; `sante-prod/s4-jour-de-berlin-sql-pglite` (une fonction compte par `current_date`) ;
     `m2-t12/t12-etat-cible-pglite` (ETAT-CIBLE.json : 434 gardes au lieu de 435) ;
   - `v2/pilot/pilot-173-174` (liste des fiches `concept-v2-*` : 49 contre 99 attendues ; signal `v2_pilot_anhalten`) ;
   - `v2/recette/registre-recette-1218` (`concept-v2-modell-1218.md` a DEUX lignes `**Profil**`, l. 3 et l. 16, déjà sur la pose ; je n'y touche pas).
     **BESOIN COMPTE 1** : n'en garder qu'une.
   Deux écarts de la série parallèle (`lager-zuordnen` « fichiers générés à jour », `gewohnheit-ruhig` côté pose) venaient d'un fichier
   temporaire qu'un autre banc créait dans le même arbre : rejoués seuls, ils tombent seulement sur la garde des épinglés, comme sur la pose.
   Le `grep -E 'failed|skipped|:: *$'` n'est donc PAS vide : il ne montre que ces 14 fichiers déjà rouges sur la pose, et le `it.skip`
   écrit dans `perf-0511/diagnose-register-projektion-lecteurs` (« connu-limité », déjà relevé par C2-MANIFESTE-V2).
   Ce passage complet a été fait sur une version du patch 03 qui ajoutait aussi des Empfehlung et 7 Profils. Retirés ensuite sur
   consigne de la COORDINATION 2, le patch 03 ne garde que les Rückweg (les mêmes 814 lignes, à l'identique). Sur l'état final, relancés
   seuls en série, UTC et Berlin : voir point 4.
4. **État final** (patch 03 = Rückweg seuls), arbre propre pose n + 00 à 04 : points 1 et 2 identiques (« offen außerhalb : 0 Mängel,
   0 Schlüssel » ; 2689 champs à trancher, 82 clés). Relancés seuls, en série, UTC puis Europe/Berlin : `c2-fichen/alle`, `c2-fichen/pruefen`,
   `c2registre`, `messung-alles-1213` (jsdom + pglite), `f2b-leitstand-1213` (jsdom + pglite), `registre-1217` : **16/16 verts**.
   `registre-recette-1218` (2 rouges sur 8) et `pilot-173-174` (2 rouges sur 17) : mêmes essais tombés que sur la pose n sans patchs.
