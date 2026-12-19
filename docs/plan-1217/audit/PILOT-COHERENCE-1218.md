# Relecture de cohérence — pilot1218.js (B, AUDIT §17 P1–P4) ↔ pilot du compte 2 (C2-PILOT, C2-PILOT-PROFIL, C2-POPULATION)

Ordre COORD 22:31 (18.12.2026). Branche `reprise/b-pilot-coherence-1218`, partie de `reprise/c2-population-1219` @ `5dc7987ade`
avec la fusion de `reprise/audit-17-1218` @ `2731ac02db`.

Questions posées :
- y a-t-il des doublons ?
- y a-t-il des contradictions ?
- une population ne doit JAMAIS élargir un droit ;
- un compte Mitarbeiter ne doit jamais voir un écran Leitung.

Je n'ai touché **aucun fichier du compte 2**. Les fichiers lus, et non touchés, sont :
- `src/modules/v2/pilot/plan.js` ;
- `src/modules/v2/pilot/profilSchalter.js` ;
- `src/modules/v2/pilot/profilTor.js` ;
- `src/modules/v2/pilot/population.js` ;
- `src/modules/v2/pilot/populationTor.js` ;
- `src/modules/v2/pilot/schalter.js` ;
- leurs bancs dans `src/modules/v2/pilot/__tests__/` (`pilot-173-174`, `pilot-profil-1219`, `population-1219`).

Fichiers modifiés, tous à moi :
- `src/modules/v2/pilot/pilot1218.js` ;
- `src/modules/v2/pilot/__tests__/pilot-1218.test.js` (16/16 en UTC et en Berlin) ;
- ce rapport.

## 1. Droits : la population n'élargit jamais un droit, un Mitarbeiter n'est jamais Leitung — tenu

| Règle | Preuve (lu, puis sondé) | Où |
|---|---|---|
| Un profil listé dans la population mais hors `sieht` de l'écran n'ouvre pas l'écran | Sonde : écran `concept:v2_ecran_lage_1217` (`sieht` = chefin et master), `profile=einsatzleiter` → `sichtbarFuerKontext` = false ; `populationStand` le dit dans `rechtFehlt: ["einsatzleiter"]`. | `population.js` `sichtbarFuerKontext` (`eintrag(key).sieht.includes(profil)`), `populationStand` |
| Un Mitarbeiter (hors des 15 profils) n'entre dans aucune population, même s'il est listé par son compte, son site ou son équipe | `populationTrifft` exige un profil de `PROFILE` (« Kein Büro-Profil »). `bildschirmFuer` exige `PROFILE` et `sieht`. Sonde : contexte sans profil sur la Baustelle listée → false. | `population.js` `populationTrifft`, `bildschirmFuer` |
| La clé par profil (« pilot ») n'élargit rien | `sichtbarFuer` exige `imPilot`, c'est-à-dire un profil de `PROFILE`, **et** `sieht`. | `profilSchalter.js` `sichtbarFuer` |
| Ni paie ni projets par population | `pilotierbar` refuse `/lohn\|projekt\|auftrag\|nachtrag\|angebot/` et les moteurs (`sieht` vide). | `profilSchalter.js` `pilotierbar` |
| Avec la clé maître AUS, rien ne change | `sichtbarFuerKontext` → `sichtbarFuer` → `karte[clé] === "an"`. | `population.js` règle (2) |

Remarque : `karte[clé] === "an"` reste global pour tout appelant, comme avant. C'est l'hôte qui applique le droit ; `bildschirmFuer` le fait. Pas d'écart.

## 2. Écarts trouvés

| # | Constat | Classe | Fichier (compte 2, NON touché) | Correctif proposé |
|---|---|---|---|---|
| **E1** | `populationLesen` **retire en silence** un profil inconnu (`unbekannteProfile`), mais laisse la population **valide**. Sonde : `profile=mitarbeiter;baustellen=B1;von=…;bis=…` → `gueltig: true`, `profile: []`. La Geschäftsführung (chefin) sur B1 **voit** alors l'écran, alors que la définition ne visait qu'un profil (inexistant). La population devient **plus large** que ce qui est écrit, ce qui contredit la règle (3) « rien n'est complété ». Ce n'est pas un droit élargi, puisque chefin a le droit de l'écran, mais c'est un périmètre élargi. | ERREUR | `population.js` `populationLesen` (bloc `alleProfile` / `unbekannteProfile`) | Si `unbekannteProfile.length > 0`, ajouter `gruende.push("Unbekanntes Profil: …")`, ce qui rend la population invalide : personne ne la voit. Banc à ajouter dans `population-1219.test.js`. |
| **E2** | `abweichungAnlegen` accepte une fiche de **correction** sans rejeu (`fall` facultatif, `nachspielen: null`). Le concept dit, l. 1344 : « Rejouer chaque correction avec le cas qui l'a révélée ». `pilot1218.js` `abweichungPruefen` l'exige, si bien que les deux fiches se contredisent. Le banc de cohérence le montre (dernier test). | OUBLI | `plan.js` `abweichungAnlegen` | Pour les motifs `daten_fehlen`, `regel_falsch`, `loesung_verpasst` et `erklaerung_ungenuegend`, exiger `fall` (`fehlt.push("fall")`), ou lire le rejeu dans la fiche P1 de `pilot1218.js`. |
| **E5** | Le banc du compte 2 `pilot-173-174` ① (« liste exacte : chaque fiche concept-v2-* est une clé du plan ») est **déjà rouge sur `5dc7987ade` seul** : 16 fiches `concept-v2-*-1219` du compte 2 manquent à `plan.js` `SCHLUESSEL`. Ma fiche `concept-v2-pilot-1218.md` s'y ajoute (17e). | rouge préexistant | `plan.js` `SCHLUESSEL` | Le compte 2 ajoute ses 16 clés et la mienne (`concept:v2_pilot_1218`, phase « referenz », `sieht: MOTOR` : moteur pur, aucun écran). Je n'y touche pas. |
| E3 | Suspension : `pilot1218.js` P3 n'avait que les 4 motifs du 17.3. `plan.js` `ANHALTEN` en a 5 : il ajoute « le pilote crée un acte », que le concept dit au 17.4, l. 1342. Le même relevé pouvait donner « weiter » chez moi et « anhalten » chez lui. | contradiction | — | **Corrigé chez moi** : 5e motif `pilotErzeugtAkt`. Le banc vérifie que mon verdict est le même que `anhaltenPruefen`. |
| E4 | Passage : `pilot1218.js` P4 menait à « vorbereitung » sans les validations par rôle du 17.4 l. 1346 (Disposition, ressources, métier, direction). `plan.js` `uebergangPruefen` les exige. | contradiction | — | **Corrigé chez moi** : `passageEntscheiden` prend un paramètre `rollen` et rend la décision de `uebergangPruefen` (une seule règle). Un rôle non dit est « nicht gemessen », jamais oui. |

## 3. Doublons — même concept, deux textes

| Liste ou règle | `pilot1218.js` (B) | Compte 2 | Résolution |
|---|---|---|---|
| Les cinq phases 17.3 | `PHASEN` (`lesepilot`, `ausweitung`) | `plan.js` `PHASEN` (`pilot`, `erweiterung`) | Table `PHASE_ZU_PLAN` ; banc : même ordre. |
| Les six motifs 17.4 | `GRUENDE` (`daten`, `regel`…) | `plan.js` `MOTIVE` (`daten_fehlen`, `regel_falsch`…) | Table `GRUND_ZU_MOTIV`. Ma fiche accepte les deux vocabulaires et rend aussi `motiv` (clé de plan.js). |
| Les motifs de suspension | `AUSSETZ_GRUENDE` + `aussetzenPruefen` | `ANHALTEN` + `anhaltenPruefen` | Table `AUSSETZ_ZU_ANHALTEN` ; banc : même verdict sur 6 relevés. |
| La fiche d'une différence | `abweichungPruefen` | `abweichungAnlegen` | Voir E2 : la règle du rejeu doit être la même des deux côtés. |
| La décision de passage | `passageEntscheiden` | `uebergangPruefen` | Je délègue à `uebergangPruefen` (E4). |
| La date de Berlin du jour | — | `plan.js` `heuteBerlin` et `populationTor.js` `berlinHeute` (deux fonctions pour la même chose) | Doublon **interne au compte 2**, à réunir (une seule horloge). |
| Le « lundi suivant » | — | `population.js` `naechsterMontag` et `plan.js` `tagesplan` (même calcul, deux codes) | Doublon interne au compte 2, à réunir. Aujourd'hui les deux codes donnent le même résultat, dimanche et lundi compris. |

Ce que je garde sans équivalent chez le compte 2 : **P2 `abweichungenFinden`**, les différences V1 / V2 Schicht par Schicht (17.3 « Comparaison »). Le compte 2 compte les différences par motif (`abweichungenZaehlen`), mais ne les trouve pas.

Recommandation : **`plan.js` est la source unique** des listes du concept 17.3 et 17.4. `pilot1218.js` garde son API (nommée pour PILOT-BRANCHE F36, consigne « réutiliser `concept:v2_pilot_1218` ») ; il y est relié par trois tables de correspondance et par un banc qui rougit au premier écart. Il délègue le passage.

**Noms de clé** : trois clés « pilot » coexistent. Le risque de confusion est à noter dans les fiches.

| Clé | Rôle |
|---|---|
| `concept:v2_pilot_1218` | Moteur B : la fiche, les différences, la suspension, le passage |
| `concept:v2_pilot_1219` | L'écran du plan du pilote (compte 2) |
| `concept:v2_pilot_profil_1219` | La clé par profil (compte 2) |

## 4. Ce qui change dans `pilot1218.js` (clé `concept:v2_pilot_1218`, toujours AUS, toujours non importé par l'app)

- `import { uebergangPruefen } from "./plan.js"`. `plan.js` est pur, sans import.
- Nouvelles exportations : `PHASE_ZU_PLAN`, `GRUND_ZU_MOTIV`, `AUSSETZ_ZU_ANHALTEN`, `ROLLEN_PASSAGE`.
- `abweichungPruefen` : accepte aussi les clés de `MOTIVE` ; rend `motiv`.
- `AUSSETZ_GRUENDE` : un 5e motif, `pilotErzeugtAkt`.
- `passageEntscheiden` et `pilotStand` : paramètre `rollen` ; rendent `uebergang`.

Avec la clé AUS, `pilotStand` rend `null`, comme avant, et aucun fichier de l'app n'importe le module (banc).

## 5. Pour le compte 2 (à lui de corriger, ses fichiers)

1. **E1** dans `population.js` : un profil inconnu doit invalider la population, et non disparaître.
2. **E2** dans `plan.js` : une correction exige un rejeu avec le cas révélateur.
3. **E5** : `plan.js` `SCHLUESSEL` doit lister ses 16 clés `-1219` et `concept:v2_pilot_1218` (moteur), pour que son banc `pilot-173-174` ① repasse au vert.
4. Réunir `heuteBerlin` / `berlinHeute` et `naechsterMontag` / `tagesplan`.
5. **F36 PILOT-BRANCHE** : appeler `passageEntscheiden` avec `rollen`. Sans `rollen`, le pilote reste en lecture et chaque rôle est dit « nicht gemessen ».
