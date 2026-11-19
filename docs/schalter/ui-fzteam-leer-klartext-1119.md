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
- `woche` absente (aucun bloc à soi cette semaine) → « Sie sind diese Woche in keinem Einsatz des Wochenplans eingeteilt. »
- `woche` présente, équipe vide (seul dans son bloc) → « In Ihrem Einsatz dieser Woche ist kein weiterer Mitarbeiter eingeteilt. »

Hors serveur (démo, poste seul), seul le motif « sans akte » est distingué ; sinon le texte de la semaine.
Jetons CSS existants (`.hint`), rien de neuf en CSS.

## Fichiers
- `src/lib/fzteamLeerKlartext.js` (neuf) — la clé, les textes, `fzteamLeerMotiv`.
- `src/modules/fuhrpark/teamFahrzeugeLesen.js` — rend aussi `grund` (ou `null`).
- `src/modules/fuhrpark/components/TeamFahrzeuge.jsx` — ligne d'aide et motif, sous AN seulement.
- `src/modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx` — passe `grund` et `woche`.

## Bancs
- `src/modules/fuhrpark/__tests__/fzteam-leer-klartext-1119.test.js` — AUS = texte d'aujourd'hui sans ligne d'aide ;
  AN = les 4 motifs et la ligne d'aide ; une équipe non vide garde son tableau ; lecteur : `grund`.

## Allumage / retour
`read_from["ui:fzteam_leer_klartext_1119"] = "an"` ; retour : retirer la clé. Aucune migration, aucune donnée.
R9 avant allumage : Teamleiter 390/1280 (vide et non vide), vitesse AN/AUS.
