# BESOIN COMPTE 1 — I151 (C2-FICHES-PRUEFEN, 19.12.2026) : 14 fiches -1219 du compte 1 complétées au format §2bis

Tête de pose : `reprise/pose-1218-n-essai` @ 492ef8c0d9. Branche du compte 2 : `reprise/c2-seul-fiches-pruefen-1219`.
`node scripts/c2-fichen/pruefen.mjs --check` sur la tête : 16 fiches -1219 en défaut (les mêmes 16 sur
`reprise/c2-int-pilot-liste-1219-f5` @ 988456ad9d). Les auteurs viennent de `git log --format=%an -- <fiche>` :

| fiche | auteur | traitement |
|---|---|---|
| concept-v2-ecran-zeit-schnitt-1219 | COMPTE2 | corrigée sur la branche (commit be65b9ca1f) |
| concept-v2-zugang-c1-1219 | COMPTE2 | corrigée sur la branche (commit be65b9ca1f) |
| concept-v2-buero-listen, fix-exklusiv-ressource, fix-planspiel-namen-recht, fix-quellen-widerspruch, fix-rollen-recht, fix-schluss-veraltet, fix-v2-a53-rueckweg, fix-v2-dossier-garde, fix-v2-eskalation-katalog, fix-v2-leitung-kennung, fix-v2-quellen-zustaendig, fix-v2-signal-domaenen, fix-v2-signal-was-text, perf-planspiel-vorladen (toutes -1219) | REPRISE → compte 1 | ce patch `01-fiches-c1.patch` |

Les 10 fiches de I107 ③ sont dans ce patch, plus 4 autres fiches REPRISE : exklusiv-ressource, rollen-recht, a53-rueckweg et
quellen-zustaendig. Cette dernière vient d'un patch du compte 2, mais elle a été posée par REPRISE.
Aucune exemption : `pruefen.mjs` n'est pas modifié (ni liste, ni KONTO1, ni saut de fiche).

## Ce que fait le patch (docs/schalter seulement, 14 fichiers, aucune ligne de code)
Pour chaque fiche, seulement les lignes qui manquent. Le texte existant reste, sauf la phrase du Rückweg, complétée :
- **Profil** en allemand : ajouté (exklusiv, eskalation, leitung-kennung, signal-domaenen, signal-was-text, perf) ou traduit
  (rollen-recht, quellen-zustaendig), avec le même contenu ;
- **Empfehlung: an** :
  - buero-listen : « aus jusqu'à la relecture staging, puis an » devient « an — après la relecture… ; d'ici là AUS » ;
  - quellen-zustaendig : « **Empfehlung** : an » est mis au format lu par le contrôle ;
- **Rückweg** : il dit « App identique », ce que chaque fiche prouvait déjà par son banc AUS (« à l'octet », « d'hier »). Il dit
  aussi ce qui reste en base :
  - rien, pour les clés client ;
  - exklusiv : la migration (déclencheur et 4 fonctions) reste, sans effet clé AUS ;
  - rollen-recht : les 3 droits `sonder.v2_*` restent dans `role_permissions` et `rechte_katalog`, et l'inverse les supprime ;
  - a53 : le champ `fuer_mich` reste servi mais n'est pas lu, et l'inverse rend le corps d'hier ;
  - perf : la section « Retour (Rückweg) » prend le format `**Rückweg** :` ;
- **Lohn/Projekte : manuell, auf Wunsch des Chefs** : ajouté là où la fiche parle de paie, de projet ou d'Auftrag ;
- **Valeurs par défaut**, lues dans le code qui consulte la clé :

| fiche | valeurs (source) |
|---|---|
| buero-listen | aucune, interrupteur `bueroListenAn` (`bueroListen.js` l.12) |
| exklusiv-ressource | aucune, règle sans seuil (migration 20261219510000 l.39-70) |
| planspiel-namen-recht | `NAMEN_RECHT = "ansicht.plan"` (`namenRecht.js` l.13) |
| quellen-widerspruch | `toleranz = 0` (`widerspruch.js` l.44), 13 jours et `MAX = 5` (`widerspruchLage.js` l.21/34) |
| schluss-veraltet | aucune (`schlussFolge.js`, `JETZT = 1` fictif, l.19) |
| a53 | au plus 3 décisions (`rueckgabe.js` l.36) |
| eskalation | `KATALOG_TYP`, `KEIN_PROFIL` (`audit1219.js` l.32-34) |
| leitung-kennung | `EINE_PERSON` (`kennungNamen.js` l.21) |
| quellen-zustaendig | `VOREINSTELLUNG.zustaendig` « Einsatzleitung » (`voreinstellung.js` l.15) |
| signal-domaenen | domaines fahrzeug/bett/material, Büro si lu (`audit1219.js` l.79-91) |
| signal-was-text | `EREIGNISSE.titel`, « Weitere Meldung », « Meldung ohne Titel » (`audit1219.js` l.72-76) |
| perf | `WARTE_MS` 1000, idle 5000, `NOCHMAL_MS` 10000, `VORGEZOGEN_MS` 30000 (`codeVorladen1219.js`, `quellen.js` l.61) |

rollen-recht et dossier-garde avaient déjà leurs valeurs.

Aucune fiche `lohn-*` n'est en défaut. Aucun fichier de paie n'a été ouvert.

## Preuve
```
git apply --check docs/plan-1217/compte2/besoins/I151/01-fiches-c1.patch   # sur 492ef8c0d9 : 0 ; sur la branche : 0
git apply docs/plan-1217/compte2/besoins/I151/01-fiches-c1.patch
node scripts/c2-fichen/pruefen.mjs --check                # branche + patch : « 0 mit Mängeln », code 0
node scripts/zwilling-fichen-index.mjs --pruefen          # 0 : fichenIndex inchangé, rien à régénérer
node scripts/messung-schalter-manifest.mjs --pruefen      # 0 : schalterManifest inchangé
```
La tête seule plus le patch laisse 2 manques : les 2 fiches c2, corrigées par le commit de la branche. Il faut donc poser la
branche, puis le patch.

Les générés sont inchangés parce qu'aucune clé nouvelle n'entre dans les 8 premières lignes d'une fiche et que chaque fiche
avait déjà son Rückweg. Après la pose, relancer quand même les deux scripts sans `--pruefen` : leur sortie doit être nulle.
