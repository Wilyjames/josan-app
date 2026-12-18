# C2-MANIFESTE-V2 (lot interne I29, compte 2) — patchs pour le compte 1

Écrit le 19.12.2026 par la fenêtre C2-MANIFESTE-V2 du compte 2. Cette branche (`reprise/c2-manifeste-v2-1219`, depuis
`origin/reprise/pose-1218-m` @cea0b203ea ; vérifié aussi sur @d25b2dccd9, voir Preuves 6) ne contient **que ce dossier** : aucun fichier du compte 1 n'est modifié ici.
Les changements sont livrés en patchs, prouvés sur un arbre propre de `pose-1218-m`.

Ce que ça règle (écarts de `docs/plan-1217/audit/ALLUMAGE-ORDRE.md`, branche `reprise/c2-allumage-ordre-1219`) :
- **E13** — 21 clés absentes du manifeste : le collecteur ne voyait pas les constantes `V2_…` ;
- **E11** — 28 fiches sans « Empfehlung » ;
- **E12** — 7 fiches sans ligne `**Rückweg**`.

## Ordre d'application

| # | Patch | Contre | Fichiers | Effet |
|---|-------|--------|----------|-------|
| 1 | `01-collecteur-manifeste.patch` | `reprise/pose-1218-m` | `scripts/messung-schalter-manifest.mjs`, `src/modules/zwillingRegler/messung/schalterManifest.json` (régénéré par le script, livré tel quel) | +65 clés au manifeste (1178 → 1243), dont les 21 d'E13 |
| 2 | `02-fiches-empfehlung-rueckweg.patch` | `reprise/pose-1218-m` (+ patch 1 ou non : indépendants) | 26 fiches `docs/schalter/*.md` (lignes ajoutées seulement) | 21 « Empfehlung: an », 5 « Empfehlung: aus » avec leur raison, 7 lignes `**Rückweg**` |
| 3 | `03-c2-allumage-pruefen.patch` | `reprise/c2-allumage-ordre-1219` (outil du compte 2) | `scripts/c2-allumage/pruefen.mjs` | l'outil ALLUMAGE compte les clés comme le collecteur patché |

```
git apply docs/plan-1217/compte2/besoins/manifeste-v2/01-collecteur-manifeste.patch
git apply docs/plan-1217/compte2/besoins/manifeste-v2/02-fiches-empfehlung-rueckweg.patch
node scripts/messung-schalter-manifest.mjs --pruefen      # « schalterManifest.json aktuell »
node scripts/zwilling-fichen-index.mjs --pruefen          # fichenIndex.json inchangé (code 0)
```
Si le compte 1 préfère régénérer lui-même : appliquer seulement la partie `scripts/` du patch 1, puis
`node scripts/messung-schalter-manifest.mjs` ; le résultat est identique à l'octet au JSON du patch.
Le patch 3 va avec la branche `reprise/c2-allumage-ordre-1219` (outil de contrôle, pas l'app).

Si le compte 1 fusionne aussi `reprise/c2-recette-an-1219` : elle pose déjà « Empfehlung: an » sur
`concept-v2-ecran-krise-1217.md` et `concept-v2-krise-voll-1218.md`. **Le patch 2 ne touche pas ces deux fiches** : pas de doublon, pas de conflit.

## (a) Le collecteur — `scripts/messung-schalter-manifest.mjs`

Nouvelle fonction exportée `konstantenSchluessel(texte)`, appelée pour chaque fichier `src/**` (tests exclus, comme avant).
Deux formes de plus :
- **(A)** `const V2_… = "<clé>"` : les constantes des clés V2 (écrans, signale, quellen_zeit, assistent, modell…) ;
- **(B)** `const NOM = "<ns>:<nom>"` où `NOM` est **exactement** le nom de la clé en majuscules, **et** que le même fichier passe
  telle quelle à `schalterAn…(NOM)`. Exemple : `MA_ANLAGE_1218 = "stammdaten:ma_anlage_1218"` + `schalterAn(MA_ANLAGE_1218)`.

Pas de faux positif : (A) ne retient qu'une chaîne en forme de clé ; (B) exige les deux conditions ensemble. Une règle plus large
(« toute constante passée à `schalterAn` ») a été essayée puis écartée : elle ajoutait aussi des noms qui ne portent pas le nom de leur
clé, et ~100 clés d'un coup. Aucune clé n'est retirée (0 disparue). La méthode écrite dans le manifeste nomme les deux formes.

Résultat (`node scripts/messung-schalter-manifest.mjs`) : **1243 Schalter, 88 ohne Fiche, 2 ohne Rückweg** (avant : 1178, 84, 2).
- Les **21 clés d'E13** sont présentes, toutes avec fiche et retour. Contrôle ALLUMAGE (a) : 21 écarts → **0**.
- **44 autres clés** entrent pour la même raison (forme A ou B, lues par le code) : la liste complète est plus bas. Toutes ont une fiche,
  **sauf 4**, qui passent donc « ohne Fiche » à l'écran Admin. Ce sont de vraies clés lues par `schalterAn`, pas des erreurs du collecteur :

| Clé | Lue par | BESOIN COMPTE 1 |
|-----|---------|-----------------|
| `diagnose:nicht_gelesen_magazine` | `src/modules/diagnose/nichtGelesenMagazine.js` | écrire la fiche `docs/schalter/diagnose-nicht-gelesen-magazine.md` |
| `fehler:lesefehler_kanal` | `src/lib/lesefehlerKanal.js` | écrire la fiche `docs/schalter/fehler-lesefehler-kanal.md` |
| `planung:arbzg_ausnahme_gf` | `src/lib/arbzgSchreiben.js` | écrire la fiche `docs/schalter/planung-arbzg-ausnahme-gf.md` |
| `ui:ln_zentrale_premium` | `src/modules/ln/lnZentralePremium.js` | écrire la fiche `docs/schalter/ui-ln-zentrale-premium.md` |

Note paie : le collecteur du compte 1 parcourt tout `src/` depuis toujours, dossiers de paie compris. Une clé entre ainsi par la forme (B)
depuis un fichier de paie : `lohn:abrechnungen_gruppen` (fiche présente). Je n'ai pas ouvert ce fichier pour le citer. Le manifeste ne
garde qu'une empreinte sha1 (10 signes) : aucun montant, aucun nom de clé en clair.

## (b) Les fiches — décisions (patch 2)

Règle suivie : rien d'inventé. Chaque ligne reprend une phrase de la fiche, de l'en-tête « Clé / Retour » ou de la liste corrigée
de `ALLUMAGE-ORDRE.md` §2. Les lignes sont ajoutées à la fin de la fiche (« Empfehlung ») ou juste après la phrase de retour (`**Rückweg**`).
Format `**Empfehlung: an**` : lu par l'outil ALLUMAGE et par `scripts/c2-fichen` / `c2registre`.

| Fiche | Empfehlung | Source | `**Rückweg**` ajouté |
|-------|-----------|--------|----------------------|
| `stammdaten-ma-anlage-1218.md` | an | ALLUMAGE §2 n° 1 (après la recette MA au staging) | oui (l. « AUS : … octet pour octet ») |
| `concept-v2-ecran-lage-1217.md` | an | n° 2 | déjà là |
| `concept-v2-ecran-lage-voll-1218.md` | an | n° 3 | déjà là |
| `concept-v2-ecran-wochenplan-1217.md` | an | n° 4 | déjà là |
| `concept-v2-ecran-dossier-1217.md` | an | n° 5 | déjà là |
| `concept-v2-warum-1218.md` | an | n° 6 | déjà là |
| `concept-v2-ecran-vergleich-1217.md` | an | n° 7 | déjà là |
| `concept-v2-ecran-mz-1217.md` | an | n° 9 | déjà là |
| `concept-v2-ecran-selbst-1217.md` | an | n° 10 | déjà là |
| `concept-v2-selbst-faelle-1217.md` | an | n° 11 | déjà là |
| `concept-v2-ecran-stadt-1217.md` | an | n° 12 | déjà là |
| `concept-v2-ecran-terrain-1217.md` | an | n° 13 | déjà là |
| `concept-v2-libellen-1218.md` | an | n° 14 | déjà là |
| `concept-v2-echte-daten-1217.md` | an | n° 24 (après tous les écrans) | déjà là |
| `concept-v2-quellen-zeit-1218.md` | an | n° 25 | déjà là |
| `concept-v2-signale-1218.md` | an | n° 26 | déjà là |
| `concept-v2-assistent-1218.md` | an | n° 27 | déjà là |
| `planspiel-pupitre-1217.md` | an | n° 28 (Steuerpult en lecture) | oui (l. « Retour : … ») |
| `planspiel-pupitre-stopp-1217.md` | an | n° 29 (le Stopp ne fait que freiner) | oui (l. « Retour : … ») |
| `planspiel-jumeau-live-1218.md` | an | n° 30 | déjà là |
| `fix-abwesenheit-fremd-maid-1218.md` | an | déjà « an » en prod (FAIT, point (g)) | oui (l. « Retour en arrière : … ») |
| `concept-v2-modell-1218.md` | **aus** | fiche : « ⚠ Ne PAS allumer » (E4) | déjà là |
| `concept-v2-ergebnis-1218.md` | **aus** | fiche : « ⚠ Ne PAS allumer » (E5) | déjà là |
| `planspiel-pupitre-regeln-1217.md` | **aus** · à trancher | touche Projekte (E6) | oui (l. « Retour : … ») |
| `planspiel-pupitre-motor-1217.md` | **aus** · à trancher | touche Projekte (E6) | oui (l. « Retour : … ») |
| `vernetzung-pont-1218.md` | **aus** · à trancher | touche Projekte (E1–E3) | oui (section « Retour en arrière ») |
| `concept-v2-ecran-krise-1217.md` | — (non refait) | déjà « an » sur `reprise/c2-recette-an-1219` | — |
| `concept-v2-krise-voll-1218.md` | — (non refait) | déjà « an » sur `reprise/c2-recette-an-1219` | — |

Total : **28 fiches** sans Empfehlung → 21 an + 5 aus dans le patch, 2 déjà faites ailleurs. **7 fiches** sans `**Rückweg**` → 7 ajoutées.

### Cas que je ne peux pas trancher (décision du compte 1 ou du Chef)

| Clé | Ce qui bloque | Ce que le patch met | Pour passer à « an » |
|-----|---------------|---------------------|----------------------|
| `planspiel:pupitre_regeln_1217` | « Bereich auf Maximum » et « Alles auf Maximum (außer Lohn) » montent aussi **Projekte** à 4 (E6). Ordre du Chef : Projekte manuell. | `Empfehlung: aus` + « Lohn/Projekte : manuell, auf Wunsch des Chefs » | exclure Projekte de ces deux gestes (code du compte 1, zone PLANSPIEL), puis « an » |
| `planspiel:pupitre_motor_1217` | « Alle Ketten auf Maximum » monte aussi les chaînes de **Projekte** (E6). | idem | idem |
| `vernetzung:pont_1218` | le pont lance les suites **Projekte** ; `vernetzung:wirkung_projekte_1217` vaut « an » en prod (relevé 20:30Z) (E1–E3). | `Empfehlung: aus` + raison | éteindre `vernetzung:wirkung_projekte_1217`, puis « an » (la pose m le prévoit déjà, § 12) |
| `concept:v2_krise_voll_1218` ↔ `concept:v2_echte_daten_1217` | E8 : la crise complète ne s'affiche que sur la copie (B.1 AUS). Les deux « an » ensemble : la crise complète reste sans effet. | rien (fiche de `c2-recette-an`) | choix du compte 1 ; ALLUMAGE §2 garde les données réelles |

## Preuves

Toutes sur l'arbre `pose-1218-m` @cea0b203ea + patchs 1 et 2 (commandes relancées par cette fenêtre, 19.12.2026).

1. `git apply --check` des patchs 1 et 2 sur un arbre propre de `pose-1218-m` : OK. Patch 1 seul, puis patch 1 + 2 :
   `messung-schalter-manifest.mjs --pruefen` → « aktuell » ; `zwilling-fichen-index.mjs --pruefen` → code 0 ; `echtzeit-karte.mjs --check` → « aktuell ».
   Patch 3 : `git apply --check` sur `reprise/c2-allumage-ordre-1219` : OK.
2. `scripts/v2-registre/registre.mjs` : sortie **identique à l'octet** avec et sans les patchs (son `--check` est déjà rouge sur
   `pose-1218-m` sans les patchs : registre non régénéré depuis, hors de ce lot).
3. Outil ALLUMAGE patché (`node scripts/c2-allumage/pruefen.mjs`) :
   - `--check allumage-pose-l-reste.md --check allumage-pose-m.md` : (a) **21 → 0** ; (f) **37 → 9**. Les 9 qui restent sont voulus :
     krise ×2 (faites sur `c2-recette-an`), modell et ergebnis ×2 chacune (« Ne PAS allumer » + « aus »), regeln, motor, pont (« aus », à trancher) ;
   - `--check docs/plan-1217/audit/ALLUMAGE-ORDRE.md` (la liste corrigée) : reste 1 écart (f) `concept:v2_ecran_krise_1217`. Avec les deux
     fiches krise de `c2-recette-an-1219` : **code 0, aucun écart (a) à (g)**.
   - banc `scripts/c2-allumage/pruefen.test.mjs` (patch 3 appliqué) : 12/12, UTC et Europe/Berlin.
4. `scripts/c2-fichen/pruefen.mjs --check --konto1` (de `reprise/c2-integration-1219`) : code 0. Sur les 28 fiches, « Empfehlung: an » et
   `**Rückweg**` ne manquent plus que sur les 5 fiches « aus » (voulu) et les 2 fiches krise (faites ailleurs). Les autres manques listés
   (Profil, Standardwerte, « Lohn/Projekte : manuell », détail du Rückweg) sont hors E11–E12 : seulement listés pour le compte 1, comme
   le prévoit l'outil.
5. **Bancs** sur `pose-1218-m` + patchs 1 et 2 : chaque fichier seul, `--maxWorkers=1`, en `TZ=UTC` puis `TZ=Europe/Berlin`. Ce sont les bancs
   qui lisent le manifeste, l'index des fiches, le dossier `docs/schalter` ou une des 26 fiches touchées :
   22 fichiers × 2 fuseaux = 44 passages, **686 tests verts**. 42 passages à code 0 (dont 2 avec un `it.skip`) et 2 passages rouges.
   Les deux points ci-dessous sont **déjà présents sur `pose-1218-m` sans les patchs** (rejoués sur l'arbre propre, mêmes chiffres) :
   - `src/modules/v2/recette/__tests__/registre-recette-1218.test.js` : 2 rouges sur 8, en UTC et en Berlin, avec et sans les patchs.
     Cause : `docs/schalter/concept-v2-audit-terrain-1218.md` (commit 8439ff7f92) n'a pas de ligne `**Profil** :`. Je ne touche pas cette fiche.
     **BESOIN COMPTE 1** : ajouter sa ligne `**Profil** :`.
   - `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` : 13 verts, 1 `it.skip` écrit dans le banc lui-même
     (l. 2463, « connu-limité »). Identique sans les patchs.

   Fichiers : `messung-alles-1213`, `f2b-leitstand-1213`, `registre-1217` (anschluss), `registre-recette-1218`, `r30-relais-1218`,
   `chiffres-einsatz-1215` (relance `messung-schalter-manifest.mjs --pruefen`, `zwilling-fichen-index.mjs --pruefen`,
   `echtzeit-karte.mjs --check`), `einsatz-ruhig-1215`, `gewohnheit-ruhig-1215`, `hotfix-wochenplan-1215`, `lager-zuordnen-1215`,
   `uhrzeit-lesen-1215`, `perf-0511/diagnose-register-projektion-lecteurs`, `fremd-maid-1218`, `puls-1218`, `quellen-zeit-1218`,
   `ecrans-172-1217`, `krise-selbst-1217`, `vergleich-1217`, `mz-1218`, `selbst-faelle-1217`, `stadt-1217`, `warum-1218`.
   Le banc `c2-recette-an-1219-chromium` (branche `reprise/c2-recette-an-1219`) ne lit que les fiches `*-1219.md` : les patchs n'en
   touchent aucune, il n'est donc pas concerné.

6. **Rejeu sur la nouvelle tête** `reprise/pose-1218-m` @d25b2dccd9 (la pose a avancé pendant le lot ; 10 fiches et du code ont
   changé, dont la ligne Profil de `concept-v2-audit-terrain-1218.md`) :
   - `git apply --check` des patchs 1 et 2 : OK ; les deux appliqués : `messung-schalter-manifest.mjs --pruefen` → « aktuell » (**le JSON
     du patch 1 reste exact**), `zwilling-fichen-index.mjs --pruefen` → 0, `echtzeit-karte.mjs --check` → « aktuell » ;
   - ALLUMAGE patché : mêmes chiffres qu'au point 3 ((a) 0 ; (f) 9 voulus ; liste corrigée : seul `concept:v2_ecran_krise_1217`, fait sur `c2-recette-an`) ;
   - les 22 bancs, UTC puis Europe/Berlin, chacun seul, `--maxWorkers=1` : **44 passages sur 44 verts, 698 tests**.
     `registre-recette-1218` est vert sur cette tête : le BESOIN « ligne Profil » du point 5 est déjà réglé par la pose.
     `grep -E 'failed|skipped|:: *$'` ne renvoie que les 2 lignes du `it.skip` écrit dans `diagnose-register-projektion-lecteurs`
     (l. 2463, « connu-limité »), identique sans les patchs.

## Les 65 clés ajoutées au manifeste

Colonne « E13 » : fait partie des 21 clés de l'écart. Forme : (A) `V2_…`, (B) constante au nom de la clé, passée à `schalterAn`.

| Clé | E13 | Forme | Constante | Fichier | Au manifeste |
|-----|-----|-------|-----------|---------|--------------|
| `abschluss:monat_veraendert_hinweis` | non | B | `MONAT_VERAENDERT_HINWEIS` | `src/modules/abschluss/monatVeraendertSchalter.js` | fiche + retour |
| `bestaetigung:woche_ablehnung_kommend` | non | B | `WOCHE_ABLEHNUNG_KOMMEND` | `src/modules/bestaetigung/repository.js` | fiche + retour |
| `concept:konto_ohne_akte_1214` | non | B | `KONTO_OHNE_AKTE_1214` | `src/modules/verwaltung/kontoOhneAkte1214.js` | fiche + retour |
| `concept:v2_assistent_1218` | oui | A | `V2_ASSISTENT` | `src/modules/v2/anschluss/schalter.js` | fiche + retour |
| `concept:v2_audit16_1218` | non | A | `V2_AUDIT16` | `src/modules/v2/anschluss/audit16.js` | fiche + retour |
| `concept:v2_audit_terrain_1218` | non | A | `V2_AUDIT_TERRAIN` | `src/modules/v2/propagation/audit1218.js` | fiche + retour |
| `concept:v2_audit_zwilling_1218` | non | A | `V2_AUDIT_ZWILLING` | `src/modules/v2/ansicht/zwilling/schalter.js` | fiche + retour |
| `concept:v2_ecran_dossier_1217` | oui | A | `V2_ECRAN_DOSSIER` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_krise_1217` | oui | A | `V2_ECRAN_KRISE` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_lage_1217` | oui | A | `V2_ECRAN_LAGE` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_lage_voll_1218` | oui | A | `V2_LAGE_VOLL` | `src/modules/v2/ansicht/lage/schalter.js` | fiche + retour |
| `concept:v2_ecran_modi_1218` | non | A | `V2_ECRAN_MODI` | `src/modules/v2/ansicht/zwilling/schalter.js` | fiche + retour |
| `concept:v2_ecran_mz_1217` | oui | A | `V2_ECRAN_MZ` | `src/modules/v2/ansicht/mz/schalter.js` | fiche + retour |
| `concept:v2_ecran_selbst_1217` | oui | A | `V2_ECRAN_SELBST` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_stadt_1217` | oui | A | `V2_ECRAN_STADT` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_steuerung_1218` | non | A | `V2_ECRAN_STEUERUNG` | `src/modules/v2/ansicht/zwilling/schalter.js` | fiche + retour |
| `concept:v2_ecran_szenarien_1218` | non | A | `V2_ECRAN_SZENARIEN` | `src/modules/v2/ansicht/zwilling/schalter.js` | fiche + retour |
| `concept:v2_ecran_terrain_1217` | oui | A | `V2_ECRAN_TERRAIN` | `src/modules/v2/ansicht/terrain/schalter.js` | fiche + retour |
| `concept:v2_ecran_vergleich_1217` | oui | A | `V2_ECRAN_VERGLEICH` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ecran_wochenplan_1217` | oui | A | `V2_ECRAN_WOCHENPLAN` | `src/modules/v2/ansicht/schalter.js` | fiche + retour |
| `concept:v2_ergebnis_1218` | oui | A | `V2_ERGEBNIS` | `src/modules/v2/ansicht/ergebnis/schalter.js` | fiche + retour |
| `concept:v2_krise_finition_1218` | non | A | `V2_KRISE_FINITION` | `src/modules/v2/ansicht/zwilling/kriseFinition.js` | fiche + retour |
| `concept:v2_krise_voll_1218` | oui | A | `V2_KRISE_VOLL` | `src/modules/v2/ansicht/krise/schalter.js` | fiche + retour |
| `concept:v2_libellen_1218` | oui | A | `V2_LIBELLEN` | `src/modules/v2/ansicht/libellen/schalter.js` | fiche + retour |
| `concept:v2_modell_1218` | oui | A | `V2_MODELL` | `src/modules/v2/modell/schalter.js` | fiche + retour |
| `concept:v2_pilot_1218` | non | A | `V2_PILOT` | `src/modules/v2/pilot/pilot1218.js` | fiche + retour |
| `concept:v2_quellen_zeit_1218` | oui | A | `V2_QUELLEN_ZEIT` | `src/modules/v2/anschluss/quellenZeit.js` | fiche + retour |
| `concept:v2_selbst_faelle_1217` | oui | A | `V2_SELBST_FAELLE` | `src/modules/v2/ansicht/selbst/schalter.js` | fiche + retour |
| `concept:v2_signale_1218` | oui | A | `V2_SIGNALE` | `src/modules/v2/anschluss/schalter.js` | fiche + retour |
| `concept:v2_terrain_l1_1218` | non | A | `V2_TERRAIN_L1` | `src/modules/v2/anschluss/l1.js` | fiche + retour |
| `concept:v2_warum_1218` | oui | A | `V2_WARUM` | `src/modules/v2/ansicht/warum/schalter.js` | fiche + retour |
| `concept:v2_zwilling_suite_1218` | non | A | `V2_ZWILLING_SUITE` | `src/modules/v2/ansicht/zwilling/schalter.js` | fiche + retour |
| `diagnose:nicht_gelesen_magazine` | non | B | `NICHT_GELESEN_MAGAZINE` | `src/modules/diagnose/nichtGelesenMagazine.js` | **sans fiche** |
| `fehler:lesefehler_kanal` | non | B | `LESEFEHLER_KANAL` | `src/lib/lesefehlerKanal.js` | **sans fiche** |
| `fix:v2_geld_sicht_1218` | oui | A | `V2_GELD_SICHT` | `src/modules/v2/anschluss/sicht.js` | fiche + retour |
| `komm:anfragen_nur_mit_recht` | non | B | `ANFRAGEN_NUR_MIT_RECHT` | `src/modules/mitteilungen/schalter.js` | fiche + retour |
| `komm:nur_eigene_nachrichten` | non | B | `NUR_EIGENE_NACHRICHTEN` | `src/modules/mitteilungen/eigeneNachricht.js` | fiche + retour |
| `komm:tl_ohne_dispo_faden` | non | B | `TL_OHNE_DISPO_FADEN` | `src/modules/chat/schalter.js` | fiche + retour |
| `koordination:anhang_glocke_wie_bericht` | non | B | `ANHANG_GLOCKE_WIE_BERICHT` | `src/modules/koordination/repository.js` | fiche + retour |
| `koordination:loeschen_nur_poseur` | non | B | `LOESCHEN_NUR_POSEUR` | `src/modules/koordination/hooks.js` | fiche + retour |
| `kraftstoff:tage_vor_annehmen` | non | B | `TAGE_VOR_ANNEHMEN` | `src/modules/kraftstoff/tageVorAnnehmenSchalter.js` | fiche + retour |
| `ln:menage_panel` | non | B | `MENAGE_PANEL` | `src/modules/ln/menageSchalter.js` | fiche + retour |
| `lohn:abrechnungen_gruppen` | non | B | `—` | `fichier de paie (non ouvert, voir note)` | fiche + retour |
| `ma:audit_fix_1208` | non | B | `AUDIT_FIX_1208` | `src/modules/ma/auditFix1208.js` | fiche + retour |
| `ma:nur_ansicht_ohne_tuer` | non | B | `NUR_ANSICHT_OHNE_TUER` | `src/modules/audit/components/MaAbweichungMelden.jsx` | fiche + retour |
| `mae:fiche_mehrdeutig_streng` | non | B | `FICHE_MEHRDEUTIG_STRENG` | `src/modules/einsatzsteuerung/meineSchicht.js` | fiche + retour |
| `material:uebergabe_nur_empfaenger` | non | B | `UEBERGABE_NUR_EMPFAENGER` | `src/modules/material/repository.js` | fiche + retour |
| `perf:lauf_worker_1218` | non | B | `LAUF_WORKER_1218` | `src/modules/v2/anschluss/laufHintergrund.js` | fiche + retour |
| `perf:wochenplan_impakt_1216` | non | B | `WOCHENPLAN_IMPAKT_1216` | `src/modules/zwillingRegler/vorSpeichern/impaktSchnell1216.js` | fiche + retour |
| `perf:zwilling_schnell_1216` | non | B | `ZWILLING_SCHNELL_1216` | `src/modules/zwillingRegler/perfVitesse1216.js` | fiche + retour |
| `plan:nicht_gesendet_hinweis` | non | B | `NICHT_GESENDET_HINWEIS` | `src/modules/einsatzsteuerung/nichtGesendetSchalter.js` | fiche + retour |
| `plan:senden_hinweis` | non | B | `SENDEN_HINWEIS` | `src/modules/einsatzsteuerung/sendenHinweisSchalter.js` | fiche + retour |
| `planung:arbzg_ausnahme_gf` | non | B | `ARBZG_AUSNAHME_GF` | `src/lib/arbzgSchreiben.js` | **sans fiche** |
| `planung:audit_fix_1208` | non | B | `AUDIT_FIX_1208` | `src/modules/einsatzsteuerung/auditFix1208.js` | fiche + retour |
| `stammdaten:eintritt_fix_1211` | non | B | `EINTRITT_FIX_1211` | `src/modules/stammdaten/eintritt.js` | fiche + retour |
| `stammdaten:ma_anlage_1218` | oui | B | `MA_ANLAGE_1218` | `src/modules/stammdaten/maAnlage.js` | fiche + retour |
| `statistik:fix_nur_bezahlte_monate` | non | B | `FIX_NUR_BEZAHLTE_MONATE` | `src/modules/statistik/fixAbMonat.js` | fiche + retour |
| `statistik:nachtrag_periode` | non | B | `NACHTRAG_PERIODE` | `src/modules/statistik/nachtragPeriode.js` | fiche + retour |
| `ui:ln_zentrale_premium` | non | B | `LN_ZENTRALE_PREMIUM` | `src/modules/ln/lnZentralePremium.js` | **sans fiche** |
| `ui:qm_freigabe_sperre` | non | B | `QM_FREIGABE_SPERRE` | `src/modules/phasec/freigabeSperre.js` | fiche + retour |
| `ui:ze_team_desktop` | non | B | `ZE_TEAM_DESKTOP` | `src/modules/zeitbefund/zeTeamDesktop.js` | fiche + retour |
| `ui:zentrale_kopf_kompakt` | non | B | `ZENTRALE_KOPF_KOMPAKT` | `src/modules/gemeinsam/zentraleKopfKompakt.js` | fiche + retour |
| `verlauf:akteur_ma_id` | non | B | `AKTEUR_MA_ID` | `src/modules/verlauf/akteurMaIdSchalter.js` | fiche + retour |
| `verwaltung:konten_hotfix_1213` | non | B | `KONTEN_HOTFIX_1213` | `src/modules/stammdaten/kontenHotfix1213.js` | fiche + retour |
| `zeitbefund:zf06_restrisiken` | non | B | `ZF06_RESTRISIKEN` | `src/modules/zeitbefund/zf06Spiegel.js` | fiche + retour |
