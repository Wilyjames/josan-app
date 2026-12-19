# C2-FICHES-POSE-N (lot interne I42, compte 2) — qualité de TOUTES les fiches `docs/schalter/*.md` de la pose n · PRÊT 2

Écrit le 19.12.2026 par la fenêtre C2-FICHES-POSE-N du compte 2. Branche `reprise/c2-fiches-pose-n-1219`, créée depuis
`origin/reprise/pose-1218-n-essai` @de296ca9b4. Elle ne contient **que ce dossier** : aucun fichier du compte 1 n'est modifié ici.
Tout passe par des patchs, prouvés sur un arbre propre de la pose n.

**PRÊT 2** : le PRÊT @ae060459aa n'est pas accepté par la COORDINATION 2. Ce qui a changé depuis :
1. **Paie et projets exclus.** Règle « Lohn/Projekte : manuell, auf Wunsch des Chefs » : aucune fiche qui touche la paie ou les projets
   n'est modifiée par 00 à 04. Il y en a 189 (tableau « Exclues » plus bas, noms seuls, aucun contenu cité). Le filtre porte sur le nom
   du fichier, la clé et le texte des patchs eux-mêmes, sans rouvrir aucune fiche.
2. **Contrôle de qualité des lignes Rückweg**, par script (`controle-patchs.py`, dans ce dossier). Pas de « ** » orphelin, pas de « Profil »
   en tête, au moins 15 lettres, pas de « | » remplacé ni de bloc de code, pas de ligne de tableau. 41 lignes échouent : elles sont sorties
   du patch et passent à trancher.
3. Profil et Empfehlung des anciennes fiches : **rien n'est écrit**, tout est dans le tableau à trancher (annexe 1).

**Paie** : les 105 fiches de paie du dossier ne sont ni ouvertes, ni contrôlées, ni modifiées, ni citées : `pruefen.mjs --alle` ne fait
que les compter. Aveu : mon tout premier sondage, avant que je repère ce point, les a lues par script. Rien n'en est repris.
Le collecteur du manifeste (`scripts/messung-schalter-manifest.mjs`, compte 1) parcourt tout `src/`, dossiers de paie compris,
depuis toujours : je l'ai lancé tel quel, comme l'exige la règle des générés, sans rien ouvrir à la main.

## Ordre d'application (contre `reprise/pose-1218-n-essai`)

| # | Patch | Fichiers | Effet |
|---|-------|----------|-------|
| 0 | `00-manifeste-v2-sur-pose-n.patch` | `scripts/messung-schalter-manifest.mjs`, 21 fiches | Les patchs 1 et 2 de C2-MANIFESTE-V2, reposés sur la pose n (tels quels, ils ne s'appliquent plus : JSON du manifeste régénéré au patch 04 ; la ligne de `concept-v2-warum-1218.md` reposée au même endroit, mot pour mot). **5 fiches de MANIFESTE-V2 en sont retirées** parce que leur ligne touche les projets ou la paie (voir « Exclues », colonne 00). |
| 1 | `01-fiches-neuves.patch` | 4 fiches neuves | Les 4 clés lues par le code sans fiche que C2-MANIFESTE-V2 avait signalées. Aucune ne touche la paie ni les projets par son nom ou sa clé. Les seuls mots « Lohn »/« Projekte » sont dans la ligne exigée « Lohn/Projekte : manuell, auf Wunsch des Chefs ». |
| 2 | `02-fiches-c2-et-pruefen-alle.patch` | `scripts/c2-fichen/pruefen.mjs`, `scripts/c2-fichen/__tests__/alle.test.js` (neuf), 5 fiches `-1219` | Le mode `--alle`. 5 fiches du compte 2 complétées (Rückweg : app identique / ce qui reste en base). |
| 3 | `03-fiches-compte1.patch` | 589 fiches du compte 1 | 589 lignes `**Rückweg**`, copiées mot pour mot d'une phrase de la même fiche (annexe 2). Que des ajouts. |
| 4 | `04-generes.patch` | `fichenIndex.json`, `schalterManifest.json`, `scripts/c2-fichen/offen-pose-n.json` (neuf) | Sortie des scripts, livrée telle quelle. |

```
for p in docs/plan-1217/compte2/besoins/fiches-pose-n/0*.patch; do git apply "$p"; done
python3 docs/plan-1217/compte2/besoins/fiches-pose-n/controle-patchs.py                     # « OK (589 lignes Rückweg contrôlées) »
node scripts/c2-fichen/pruefen.mjs --alle --check --offen scripts/c2-fichen/offen-pose-n.json   # « offen außerhalb : 0 Mängel, 0 Schlüssel », code 0
node scripts/c2-fichen/pruefen.mjs --check                                                      # « Konto 2 : 39 Fichen geprüft, 0 mit Mängeln »
node scripts/messung-schalter-manifest.mjs --pruefen   # aktuell  (1292 Schalter, 83 ohne Fiche, 0 ohne Rückweg)
node scripts/zwilling-fichen-index.mjs --pruefen       # code 0
node scripts/echtzeit-karte.mjs --check                # aktuell
```
Si le compte 1 préfère régénérer lui-même : appliquer 00 à 03, puis `node scripts/messung-schalter-manifest.mjs`,
`node scripts/zwilling-fichen-index.mjs` et `node scripts/c2-fichen/pruefen.mjs --alle --offen-schreiben scripts/c2-fichen/offen-pose-n.json`.
Le résultat est identique à l'octet au patch 04, sauf la ligne `"quelle"` du JSON si le chemin diffère.

`docs/v2-1216/REGISTRE-LIVRAISON.md` (V2-RECETTE) n'est **pas** dans les patchs : son `--check` est déjà rouge sur la pose n (il inscrit le
sha de tête) ; aucune ligne Profil ni Empfehlung n'est touchée. Il se régénère à la pose (`node scripts/v2-registre/registre.mjs`).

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

Contrôlé, fiche par fiche (toutes sauf les fiches de paie) : `Profil` absent · `Profil nicht deutsch` · `Empfehlung` (ni « an » ni « aus ») ·
`**Rückweg**` absent · `Schlüssel nicht im Code` (la clé de la fiche ne figure dans aucun fichier du code hors tests et hors paie). Dans l'autre
sens : `Schlüssel ohne Fiche`. `--offen <json>` porte les cas à trancher ; `--check` est rouge pour tout autre manque.
Banc : `scripts/c2-fichen/__tests__/alle.test.js`.

**Relevé** (pose n + MANIFESTE-V2, avant mes patchs) : 1274 fiches ouvertes ; Profil absent 1166 · Empfehlung absente 1185 · `**Rückweg**`
absent 1138 · Profil non allemand 7 · clé absente du code 7 · clés du code sans fiche 86. Le mode compte 2 trouvait 5 fiches incomplètes.

**Complété, sans rien inventer** : 4 fiches neuves ; 5 fiches du compte 2 (`audit-10-4`, `audit-18-20`, `maxalter`, `population`,
`ressource-rueckkehr`, toutes `-1219`, une phrase de la même fiche ajoutée au Rückweg) ; **589 fiches du compte 1** (ligne Rückweg copiée).
Le manifeste passe de 87 à 83 clés « ohne Fiche » et de « 2 ohne Rückweg » à 0.

À relire par le compte 1 : les lignes Rückweg sont choisies par une règle, puis filtrées par le contrôle. Chaque ligne est une copie :
en cas de doute, il suffit de la retirer (la phrase d'origine reste dans la fiche).

## Cas à trancher — BESOIN COMPTE 1

`ANNEXE-1-cas-a-trancher.md` : **clé · fichier · champ manquant**, pour **1005 fiches (2357 champs)** et **82 clés sans fiche**.
Même liste, lisible par l'outil : `scripts/c2-fichen/offen-pose-n.json` (patch 04 ; il porte aussi les fiches exclues).

| Champ manquant | Pourquoi je ne le tranche pas | Pour le fermer |
|----------------|-------------------------------|----------------|
| `Profil` | L'écrire, c'est décider qui voit la fonction : ce serait inventer. | l'auteur (compte 1) ajoute `**Profil** : …` en allemand |
| `Profil nicht deutsch` (7, toutes `-1218`) | Consigne : rien de tracé sur le Profil des anciennes fiches. | traduire la ligne existante |
| `Empfehlung` | C'est une décision sur l'état de la prod. Aide : la carte read_from de la prod du 15.12 est dans les fixtures (`src/__tests__/chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json`). | le compte 1, avec l'état de la prod d'aujourd'hui |
| `**Rückweg**` | Aucune phrase de retour reconnue sans risque, ou la copie a échoué au contrôle de qualité (41, ci-dessous). | ajouter la ligne à la main, à partir de la fiche |
| `Schlüssel nicht im Code` (7) | Clé lue par aucun fichier hors tests et hors paie : lue par la paie, ou retirée. | le compte 1 le dit dans la fiche |
| clé sans fiche (82) | Écrire 82 fiches dépasse ce lot. | une fiche par clé, format §2bis ; paie/projets : manuel |

Lignes Rückweg sorties du patch par le contrôle de qualité (41) :

| # | Fiche | Raison |
|---|-------|--------|
| 1 | `abschluss-erzwungen-mit-notiz.md` | copie altérée (| ou bloc de code) |
| 2 | `abschluss-laufender-monat-zu.md` | copie altérée (| ou bloc de code) |
| 3 | `anforderungen-antwort-vor-ort.md` | copie altérée (| ou bloc de code) |
| 4 | `anforderungen-austritt-filter.md` | copie altérée (| ou bloc de code) |
| 5 | `app-fix-tranche1-1208.md` | copie altérée (| ou bloc de code) |
| 6 | `audit-parcours-gefuehrt.md` | orphan ** |
| 7 | `durchfuehrung-abschluss-pruefung.md` | copie altérée (| ou bloc de code) |
| 8 | `durchfuehrung-befehl-ueberschreibungen.md` | copie altérée (| ou bloc de code) |
| 9 | `durchfuehrung-haken-mit-grund.md` | copie altérée (| ou bloc de code) |
| 10 | `durchfuehrung-masse-gesehen.md` | copie altérée (| ou bloc de code) |
| 11 | `durchfuehrung-wiederoeffnen-mit-grund.md` | copie altérée (| ou bloc de code) |
| 12 | `fahrzeug-notiz-eng.md` | copie altérée (| ou bloc de code) |
| 13 | `fuhrpark-audit-fix-1208.md` | ligne de tableau |
| 14 | `glocke-keine-auferstehung-1064.md` | copie altérée (| ou bloc de code) |
| 15 | `josan-voll-handeln-1213.md` | Profil en tête |
| 16 | `ketten-ja-an-ersatz.md` | copie altérée (| ou bloc de code) |
| 17 | `ketten-vorbereitet-nicht-laeuft.md` | copie altérée (| ou bloc de code) |
| 18 | `ma-psa-unterschrift-streng.md` | copie altérée (| ou bloc de code) |
| 19 | `mae-fiche-mehrdeutig-streng.md` | copie altérée (| ou bloc de code) |
| 20 | `material-rueckgabe-runbook.md` | copie altérée (| ou bloc de code) |
| 21 | `netz-app-config-wache.md` | copie altérée (| ou bloc de code) |
| 22 | `perf-ma-heute-wartet.md` | copie altérée (| ou bloc de code) |
| 23 | `perf-sicherung-nur-kopf-1119.md` | copie altérée (| ou bloc de code) |
| 24 | `perf-start-nach-laden.md` | copie altérée (| ou bloc de code) |
| 25 | `pflichten-medizin-unbewertet.md` | orphan ** |
| 26 | `pflichten-umfang0-ohne-plakette.md` | orphan ** |
| 27 | `plan-kopie-nur-eigene.md` | copie altérée (| ou bloc de code) |
| 28 | `plan-schreiben-eine-lesung.md` | copie altérée (| ou bloc de code) |
| 29 | `rechnung-register-v5.md` | copie altérée (| ou bloc de code) |
| 30 | `staging-pruefung-of2-of3.md` | début cassé |
| 31 | `statistik-aktion-wartet-relesen.md` | copie altérée (| ou bloc de code) |
| 32 | `statistik-befund-abschluss-besitzer-1130.md` | copie altérée (| ou bloc de code) |
| 33 | `statistik-entscheidung-frist-pflicht.md` | copie altérée (| ou bloc de code) |
| 34 | `statistik-ergebnis-gemerkt.md` | copie altérée (| ou bloc de code) |
| 35 | `statistik-korrektur-nur-geaendert.md` | copie altérée (| ou bloc de code) |
| 36 | `statistik-perioden-berlin-1122.md` | copie altérée (| ou bloc de code) |
| 37 | `statistik-perioden-berlin-tag.md` | copie altérée (| ou bloc de code) |
| 38 | `statistik-quartal-sprung.md` | copie altérée (| ou bloc de code) |
| 39 | `suche-antraege-recht.md` | ligne de tableau |
| 40 | `tagesbericht-aufbewahrung-loeschen.md` | orphan ** |
| 41 | `tagesbericht-zielgespraech.md` | orphan ** |

Encore ouverts, déjà décrits par C2-MANIFESTE-V2 (non refaits) : `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217`,
`vernetzung:pont_1218` (projets : ces fiches sont maintenant aussi dans « Exclues ») ; krise_voll ↔ echte_daten.
`concept-v2-modell-1218.md` a deux lignes `**Profil**` (l. 3 et l. 16), déjà sur la pose : `registre-recette-1218` est rouge pour cela. BESOIN COMPTE 1 : n'en garder qu'une.

## Exclues (paie/projets) — 189 fiches, aucun contenu cité

Retirées de 00 à 04 : le compte 1 les traite à la main, « Lohn/Projekte : manuell, auf Wunsch des Chefs ». Colonne « Patch » : d'où elles sont retirées.

| # | Fiche | Patch |
|---|-------|-------|
| 1 | `abschluss-durchfuehrung-pflicht.md` | 03 |
| 2 | `abschluss-lohnkosten-beim-abschluss.md` | 03 |
| 3 | `antraege-sonstige-tabelle-garde.md` | 03 |
| 4 | `antraege-vorschuss-storno-gleicher-monat.md` | 03 |
| 5 | `app-fix-tranche3-1208.md` | 03 |
| 6 | `app-fix-tranche4-1208.md` | 03 |
| 7 | `app-state-datei-waise-eng.md` | 03 |
| 8 | `assistent-verfuegbarkeit-antwort-glocke-1130.md` | 03 |
| 9 | `auth-ma-sitzung-id.md` | 03 |
| 10 | `autopilot-geld-1214.md` | 03 |
| 11 | `autopilot-komm-1214.md` | 03 |
| 12 | `autopilot-res-1214.md` | 03 |
| 13 | `autopilot-verw-1214.md` | 03 |
| 14 | `bestaetigung-gehalten-chatzeile-1121.md` | 03 |
| 15 | `bestaetigung-gehalten-glocke-erledigt-1121.md` | 03 |
| 16 | `bestaetigung-gehalten-verlauf-1121.md` | 03 |
| 17 | `bestaetigung-gehalten-woche-glocke-1121.md` | 03 |
| 18 | `bestaetigung-kollision-gehalten-1121.md` | 03 |
| 19 | `bestaetigung-woche-nur-gezeigt-1213.md` | 03 |
| 20 | `buero-datev-vermerk-monat.md` | 03 |
| 21 | `buero-monat-uebernehmen-sammel.md` | 03 |
| 22 | `business-ln-kw-fehlt-alle-modi-1213.md` | 03 |
| 23 | `business-lv-verbrauch-alarm-1213.md` | 03 |
| 24 | `business-nachweis-abgelaufen-sperre-1213.md` | 03 |
| 25 | `business-stunden-ohne-lv-position-1213.md` | 03 |
| 26 | `chantier-spiegel-lesen-wie-kv.md` | 03 |
| 27 | `chat-alle-entfernen-leitung.md` | 03 |
| 28 | `concept-lv-waechter-1214.md` | 03 |
| 29 | `concept-v2-ausfuehrung-1216.md` | 03 |
| 30 | `concept-v2-dossier-1216.md` | 03 |
| 31 | `concept-v2-modell-1218.md` | 00 |
| 32 | `dispo-g-projektnr-1211.md` | 03 |
| 33 | `f2-gruppe8-lohn-buero.md` | 03 |
| 34 | `f2.md` | 03 |
| 35 | `fix-glocke-prioritaet-zusage-au-1213.md` | 03 |
| 36 | `fix-ks-glocken-badge-1213.md` | 03 |
| 37 | `fix-ma-suche-ersatz-1218.md` | 03 |
| 38 | `fix-material-gsmr-1218.md` | 03 |
| 39 | `fix-planungspanel-1218.md` | 03 |
| 40 | `fix-rechnung-bezahlt-eine-quelle-1213.md` | 03 |
| 41 | `fix-refus-vorab-1218.md` | 03 |
| 42 | `fix-traeger-profil-1217.md` | 03 |
| 43 | `fuhrpark-bussgeld-abzug.md` | 03 |
| 44 | `fuhrpark-fiche-fassung.md` | 03 |
| 45 | `fuhrpark-fuehrerschein-tl-el.md` | 03 |
| 46 | `gf-abteilung-steuerung-unten-1122.md` | 03 |
| 47 | `glocke-union-nur-offen-1210.md` | 03 |
| 48 | `hotfix-lesbar-1215.md` | 03 |
| 49 | `hotfix-neue-baustelle-paar-1215.md` | 03 |
| 50 | `hotfix-projekte-lv-zuordnung-1214.md` | 03 |
| 51 | `josan-arbzg-tor.md` | 03 |
| 52 | `josan-eine-skala-1213.md` | 03 |
| 53 | `josan-handeln.md` | 03 |
| 54 | `josan-katalog-ziel-1214.md` | 03 |
| 55 | `josan-wissen-voll-1213.md` | 03 |
| 56 | `komm-tl-ohne-dispo-faden.md` | 03 |
| 57 | `koordination-frist-pflicht-auftrag.md` | 03 |
| 58 | `koordination-loeschen-nur-poseur.md` | 03 |
| 59 | `kraftstoff-beleg-stellvertretend.md` | 03 |
| 60 | `kraftstoff-design-1211.md` | 03 |
| 61 | `kraftstoff-lexoffice-schon-da-1208.md` | 03 |
| 62 | `kraftstoff-lexoffice-tab-1212.md` | 03 |
| 63 | `kraftstoff-start-abweichung-grund-1210.md` | 03 |
| 64 | `kv-still-ergaenzt-sagen.md` | 03 |
| 65 | `l2-fristen-glocken-server-1130.md` | 03 |
| 66 | `ln-audit-fix-1208.md` | 03 |
| 67 | `ln-design-1211.md` | 03 |
| 68 | `ln-mail-ms-1203.md` | 03 |
| 69 | `ln-postfach-design-1212.md` | 03 |
| 70 | `ln-projekt-buero-1203.md` | 03 |
| 71 | `ln-struktur-1203.md` | 03 |
| 72 | `ln-versand-vorschau-voll-1212.md` | 03 |
| 73 | `lo-setzen-nur-schreiber.md` | 03 |
| 74 | `ma-lohn-neu-marke-1121.md` | 03 |
| 75 | `ma-plan-nur-echter-storno.md` | 03 |
| 76 | `material-ausgabe-lot.md` | 03 |
| 77 | `material-fiche-fassung.md` | 03 |
| 78 | `material-teilannahme-fehlt.md` | 03 |
| 79 | `n3-q2-reste-1213.md` | 03 |
| 80 | `netz-cockpit-1202.md` | 03 |
| 81 | `netz-dossier-profil-aktuell-1208.md` | 03 |
| 82 | `netz-geld-stufe1-1204.md` | 03 |
| 83 | `netz-motor-1201.md` | 03 |
| 84 | `netz-paie-schritt-1204.md` | 03 |
| 85 | `netz-profil-teile-1206.md` | 03 |
| 86 | `netz-profil-verteilung-1207.md` | 03 |
| 87 | `netz-schritt-profil-1207.md` | 03 |
| 88 | `netz-signale-server-plan-1204.md` | 03 |
| 89 | `netz-steuerung-1201.md` | 03 |
| 90 | `netz-stufe3-vorschlag-1204.md` | 03 |
| 91 | `netz-urlaub-storno-ende-1204.md` | 03 |
| 92 | `netz-vorschlaege-folgen-1202.md` | 03 |
| 93 | `notation-dispo-zusammenfassung.md` | 03 |
| 94 | `notation-note-korrigieren-server.md` | 03 |
| 95 | `papierkorb-zeitbefund-monat-zu-1130.md` | 03 |
| 96 | `perf-lauf-worker-1218.md` | 03 |
| 97 | `plan-ersatzliste-ausblenden-1212.md` | 03 |
| 98 | `plan-kandidat_lohn_nur_recht.md` | 03 |
| 99 | `plan-sicht-pro-zelle.md` | 03 |
| 100 | `plan-storno-grund-pflicht.md` | 03 |
| 101 | `planspiel-pupitre-motor-1217.md` | 00 |
| 102 | `planspiel-pupitre-regeln-1217.md` | 00 |
| 103 | `planspiel-seit-blick-1218.md` | 03 |
| 104 | `postfach-lohn.md` | 03 |
| 105 | `postfach-unterkunft.md` | 03 |
| 106 | `projekte-dokumentation-1214.md` | 03 |
| 107 | `projekte-fix-gros3-1208.md` | 03 |
| 108 | `projekte-ln-stand-massgeblich-1211.md` | 03 |
| 109 | `projekte-lv-summe-tracker-1204.md` | 03 |
| 110 | `projekte-nachtrag-motiv-server-1203.md` | 03 |
| 111 | `projekte-nachtrag-premium-1213.md` | 03 |
| 112 | `projekte-nachtrag-terrain-1208.md` | 03 |
| 113 | `projekte-nachtrag-tracker.md` | 03 |
| 114 | `projekte-soll-lv-gruppen-1212.md` | 03 |
| 115 | `projektierung-abschnitt1-offen.md` | 03 |
| 116 | `projektierung-fa-abschnitt1.md` | 03 |
| 117 | `projektierung-km-dreistellig.md` | 03 |
| 118 | `projektierung-lf-abschnitt1.md` | 03 |
| 119 | `projektierung-pruefer-person-glocke-1130.md` | 03 |
| 120 | `projektierung-vier-augen-server-1130.md` | 03 |
| 121 | `rechte-menue-erst-nach-tabelle.md` | 03 |
| 122 | `rollen-loehne_nur_saetze_lesen.md` | 03 |
| 123 | `sakra-conf2-team-projektion-1122.md` | 03 |
| 124 | `sakra-ist-projektion-1122.md` | 03 |
| 125 | `smart-auftragsbuch-server.md` | 03 |
| 126 | `smart-kette-kompass.md` | 03 |
| 127 | `smart-radar-lage.md` | 03 |
| 128 | `smart-zwilling-woche.md` | 03 |
| 129 | `stamm-faul.md` | 03 |
| 130 | `stamm-fix_gros1_1208.md` | 03 |
| 131 | `stammdaten-eintritt-fix-1211.md` | 03 |
| 132 | `stammdaten-loehne-entfernen-lohn.md` | 03 |
| 133 | `stammdaten-ma-anlage-1218.md` | 00 |
| 134 | `statistik-fix-nur-bezahlte-monate.md` | 03 |
| 135 | `statistik-lohn-unbekannt-export.md` | 03 |
| 136 | `statistik-lohnkosten-server.md` | 03 |
| 137 | `statistik-monat-ist-1121.md` | 03 |
| 138 | `statistik-nachtrag-periode.md` | 03 |
| 139 | `statistik-teil-ablage-ehrlich-1122.md` | 03 |
| 140 | `suche-ma_privat_nur_stamm.md` | 03 |
| 141 | `tagesbericht-ablauf-sicht-1207.md` | 03 |
| 142 | `tagesbericht-auftrag.md` | 03 |
| 143 | `tagesbericht-diktat-online.md` | 03 |
| 144 | `team-antwort-im-thema-1130.md` | 03 |
| 145 | `ueberwachung-kosten-abteilung-1122.md` | 03 |
| 146 | `ui-fuenf-maengel-1201.md` | 03 |
| 147 | `ui-monat-zu-klartext-1119.md` | 03 |
| 148 | `ui-toast-ohne-doppel-1210.md` | 03 |
| 149 | `ui-zentrale-kopf.md` | 03 |
| 150 | `unterkunft-monat-garde.md` | 03 |
| 151 | `unterkunft-plan-kreis-1208.md` | 03 |
| 152 | `urlaub-op-gedaechtnis-1122.md` | 03 |
| 153 | `verlauf-antraege-wie-bildschirm.md` | 03 |
| 154 | `verlauf-lohn-verdeckt-kv-1122.md` | 03 |
| 155 | `verlauf-lohnsatz-maske.md` | 03 |
| 156 | `vernetzung-ereignis-1217.md` | 03 |
| 157 | `vernetzung-luecken-1217.md` | 03 |
| 158 | `vernetzung-pont-1218.md` | 00 |
| 159 | `vernetzung-wirkung-1217.md` | 03 |
| 160 | `verwaltung-loehne-nicht-purgen.md` | 03 |
| 161 | `ze-sakra-rolle-knoepfe.md` | 03 |
| 162 | `zeit-ist-hinweis-strikt.md` | 03 |
| 163 | `zeit-lnw-pause-deklariert-1122.md` | 03 |
| 164 | `zeit-lohn-pause-deklariert-1122.md` | 03 |
| 165 | `zeit-schicht-fahrt-nachtrag.md` | 03 |
| 166 | `zeit-zf-mineurs.md` | 03 |
| 167 | `zeitbefund-anwesen-folgt-person-1121.md` | 03 |
| 168 | `zeitbefund-ba03-abzb1.md` | 03 |
| 169 | `zeitbefund-ba03-l25.md` | 03 |
| 170 | `zeitbefund-durchfuehrung-erwartet-pflicht-1121.md` | 03 |
| 171 | `zwilling-admin-voll-1205.md` | 03 |
| 172 | `zwilling-alle-sinne-1213.md` | 03 |
| 173 | `zwilling-alt-rueckbau-1213.md` | 03 |
| 174 | `zwilling-autopilot-1214.md` | 03 |
| 175 | `zwilling-bilanz-gemessen-1213.md` | 03 |
| 176 | `zwilling-ein-zustand-1213.md` | 03 |
| 177 | `zwilling-freigabe-vorab-1216.md` | 03 |
| 178 | `zwilling-katalog-verteilung-1213.md` | 03 |
| 179 | `zwilling-leitstand-voll-1213.md` | 03 |
| 180 | `zwilling-mein-zwilling-1205.md` | 03 |
| 181 | `zwilling-messung-1203.md` | 03 |
| 182 | `zwilling-messung-alles-1213.md` | 03 |
| 183 | `zwilling-plan-wirkung-1213.md` | 03 |
| 184 | `zwilling-profil-regelkreis-1213.md` | 03 |
| 185 | `zwilling-raccord-36-1213.md` | 03 |
| 186 | `zwilling-regler-eine-seite-1213.md` | 03 |
| 187 | `zwilling-rejeu-global-1204.md` | 03 |
| 188 | `zwilling-schliessen-katalog-1213.md` | 03 |
| 189 | `zwilling-vorwoche-uebung-1213.md` | 03 |

## Preuves (PRÊT 2)

Arbre jetable : `reprise/pose-1218-n-essai` @de296ca9b4 + patchs 00 à 04, appliqués dans l'ordre (`git apply --check` puis `git apply`,
sans alerte).
1. `controle-patchs.py` : « OK (589 lignes Rückweg contrôlées) ».
2. `pruefen.mjs --alle --check --offen scripts/c2-fichen/offen-pose-n.json` : « offen außerhalb : 0 Mängel, 0 Schlüssel », code 0 ;
   `pruefen.mjs --check` : 39 fiches du compte 2, 0 manque.
3. `messung-schalter-manifest.mjs --pruefen` : aktuell (1292 Schalter, 83 ohne Fiche, 0 ohne Rückweg) ; `zwilling-fichen-index.mjs --pruefen` : 0 ;
   `echtzeit-karte.mjs --check` : aktuell.
4. Bancs, chaque fichier seul (`npx vitest run <fichier> --maxWorkers=1`), `TZ=UTC` puis `TZ=Europe/Berlin` : `c2-fichen/alle`,
   `c2-fichen/pruefen`, `c2registre`, `messung-alles-1213` (jsdom + pglite), `f2b-leitstand-1213` (jsdom + pglite), `registre-1217` :
   **16/16 verts**, `grep -E 'failed|skipped|:: *$'` vide.
5. Rappel du premier passage (PRÊT @ae060459aa, 125 fichiers × 2 fuseaux) : 14 fichiers rouges, identiques sur la pose n SANS patchs
   (gardes App.jsx/épinglés, `audit-schirm-rendu`, `s4-jour-de-berlin`, `t12-etat-cible`, `pilot-173-174`, `registre-recette-1218`).
   Le PRÊT 2 n'ajoute rien à ce que ces bancs lisent : il retire seulement des lignes.
