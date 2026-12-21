# `ui:fzteam_leer_klartext_1119` — « Fahrzeuge meines Teams » dit à quoi il sert et pourquoi il est vide

**État livré : AUS.** Hotfix du 19.11 (propriétaire, capture 08:14 Berlin : « FAHRZEUGE MEINES TEAMS (0) —
Kein Mitarbeiter im Team. », sans explication). Client seulement : la RPC `team_fahrzeuge_lesen` ne change pas,
aucune migration, aucune donnée de plus.

| | Ligne d'aide sous le titre | Écran vide |
|---|---|---|
| **AUS** | aucune | « Kein Mitarbeiter im Team. » (mot pour mot comme aujourd'hui) |
| **AN** | « Welches Fahrzeug die Kollegen aus Ihrem Einsatz dieser Woche fahren – mit TÜV, Führerschein und letzter Kontrolle. » | le motif en clair (ci-dessous) |

Motifs sous AN (`fzteamLeerMotiv`, depuis ce que la RPC rend déjà : `grund`, `woche`) :
- `grund = "aus"` → « Diese Ansicht ist ausgeschaltet. »
- `grund = "keine_akte"` (compte sans akte ; hors serveur : `eigeneAkte` ne trouve rien) → « Ihr Konto ist mit keiner Mitarbeiter-Akte verbunden. Diese Ansicht braucht Ihren Eintrag im Wochenplan. »
- `woche` absente → « Diese Woche ist mit Ihnen kein weiterer Mitarbeiter in einem Einsatz eingeteilt. » (`kein_kollege`)
- `woche` présente, équipe vide → « In Ihrem Einsatz dieser Woche ist kein weiterer Mitarbeiter eingeteilt. » (`allein` ; la RPC
  actuelle ne le rend jamais, voir ci-dessous)

**Correctif 2 (verdict CTRL 19.11, branche `m6/hf-fzteam-leer-2-1119`).** Équipe vide ⇒ la RPC rend `woche = null` aussi
pour un Teamleiter planifié mais SEUL dans son bloc (`min(z2.tag)` sur `aufgeloest cross join z2`, vide). Le client ne
peut donc pas séparer « seul » de « hors plan ». L'ancien texte « Sie sind diese Woche in keinem Einsatz des Wochenplans
eingeteilt. » était faux pour le Teamleiter seul : il est retiré. Le texte `kein_kollege` est vrai dans les deux cas.
Option (a) : client seul, la RPC ne change pas, aucune migration.

Hors serveur (VorOrt : démo, poste seul ; `woche` jamais passé), seul le motif « sans akte » est distingué ; sinon `kein_kollege`.
Jetons CSS existants (`.hint`), rien de neuf en CSS.

## Fichiers
- `src/lib/fzteamLeerKlartext.js` (neuf) — la clé, les textes, `fzteamLeerMotiv`.
- `src/modules/fuhrpark/teamFahrzeugeLesen.js` — rend aussi `grund` (ou `null`).
- `src/modules/fuhrpark/components/TeamFahrzeuge.jsx` — ligne d'aide et motif, sous AN seulement.
- `src/modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx` — passe `grund` et `woche`.

## Bancs
- `src/modules/fuhrpark/__tests__/fzteam-leer-klartext-1119.test.js` — AUS = texte d'aujourd'hui sans ligne d'aide ;
  AN = les 4 motifs et la ligne d'aide ; une équipe non vide garde son tableau ; lecteur : `grund`.
- `src/modules/fuhrpark/__tests__/fzteam-leer-klartext-2-1119-pglite.test.js` — sur la VRAIE RPC (pglite, décor du banc
  u-app3-fzteam-1112) : TL seul dans son bloc et TL hors plan rendent la même réponse (`woche` null, `team` []) ;
  écran monté (chemin serveur et VorOrt) : AUS = rendu de la prod 90f504f2bb mot pour mot, AN = `kein_kollege`, jamais
  « in keinem Einsatz ». Rouge sur c3159293f0 (2/5), vert avec le correctif.

## Allumage / retour
`read_from["ui:fzteam_leer_klartext_1119"] = "an"` ; retour : retirer la clé. Aucune migration, aucune donnée.
R9 avant allumage : Teamleiter 390/1280 (vide et non vide), vitesse AN/AUS.
