# Suivi M8 josan-cockpit — état au 24.11.2026, 19:50Z

Version lisible de la page de suivi du propriétaire. La source HTML est à côté : `travail/M8/suivi-m8.html`.
**Nouveau M8 :** republie-la comme artifact depuis ton compte, sous le titre « Suivi M8 josan-cockpit ». Donne le lien au propriétaire, puis tiens-la à jour.
L'ancienne page (https://claude.ai/artifact/3zV5fwtgij1hMMJkUpSXn8) est privée au compte d'origine : vue de l'autre compte, elle paraît vide.

## Prod

| | |
|---|---|
| Code | **c613cf6ac1** (bundle index-DiMOJ0Xp.js) |
| Carte read_from | **1179 clés · md5 e7b50d192c1e** |
| PIN | **54**, intactes ; 0 passée de remplie à vide |
| cmp paie prod | 39 lignes, md5 304248e4… |
| Staging | c613cf6ac1, carte 1188 / 3b17c6bb1ba7 |
| Lignée de travail | m8/garde-pin-nit-1124 @128333d3bf |

## Passation (ordre du propriétaire, 24.11)

| Rôle | Où | État |
|---|---|---|
| M8 : coordonne et pose seul | autre compte, prompt `travail/M8/REPRISE-M8-1124.md` | annoncé 18:51Z |
| M8.ctrl : contrôleur, aucune pose | autre compte, prompt `travail/M8/REPRISE-M8CTRL-1124.md` | annoncé 18:40Z ; l'ancienne fenêtre s'est arrêtée à 19:15Z |
| M3 : relecture, OUI paie | bus | a redémarré à 19:12Z ; liaison avec le nouveau M8 à confirmer (ivuz) |

## Posé en prod le 24.11 (tout CONFORME selon M3 et CTRL)

| Sujet | Geste | Heure |
|---|---|---|
| Lot 2 Fuhrpark | 4 clés : wochenplan, unterkunft, cloche ohne Übergabe, journal | matin |
| Absage, eigene_zeile, lohn_verdeckt_kv | clés + T18 | matin |
| Crédit Impressum et page de téléchargement | 21ca406713 | 12:02Z |
| CSS Feiertage (Lohn → Konditionen) | abaaae5417 | 12:26Z |
| L'Einsatzleiter lit la Vertragsart (Planung nach Vertrag) | migration 20261124130000 | 12:58Z |
| Écrans de paie : tous les profils du compte | 2c3f9c24db | 13:42Z |
| DATEV-PNr d'une fiche à PIN (« anderes Gerät ») | migration 20261124150000 + client c613cf6ac1 | 14:56Z |
| Garde unique de la PIN + nit | migrations 20261124170000 et 20261124180000 | 16:24Z / 16:59Z |
| Staging aligné sur la prod | lesefehler → aus, kvs:lohnsaetze → aus | fait |

## Ouvert ou décidé

| Sujet | État |
|---|---|
| Le Lohnmanager réessaie la DATEV-PNr après rechargement | pas encore vu (0 saisie depuis 14:56Z) |
| Cloche Fuhrpark « ohne Übergabe » : premier envoi | 0 envoi ; rafale au-delà de 60/min → aus |
| **Décision du propriétaire : clé 8 `josan:ort_teilname_1121`** | AUS en attente ; M3.smart attend, rien n'est posé |
| **Décision du propriétaire : « du » ou « Sie » côté Mitarbeiter** | AUS en attente |
| Calendrier .ics : nettoyage des anciens UID | reste AUS (doublerait le fichier pour tous) |
| lesefehler_nicht_planbar, kvs:lohn | restent AUS (décision) |
| Finanzportal : GitHub Actions en panne | rien à faire (choix du propriétaire ; code sain) |
