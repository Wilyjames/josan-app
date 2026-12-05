# Schalter `verwaltung:nicht_planbar_rueckzug_1204` — la cloche « Nicht planbar — Nachweis fehlt » se retire quand le Nachweis est déposé et contrôlé

M10-B4, 04.12.2026 (grand chantier, équipe B, lot personal-rechte). Décision de la propriétaire, déléguée à M10 : `travail/M10/DECISIONS-M10-1204.md` point 11 (« retirée dès que le Nachweis manquant est déposé ET contrôlé : oui, clé AUS »).

## Befund (sur la prod ecb654f141)
- `src/modules/verwaltung/repository.js`, `dokumentRegelSetzen` : au passage au régime « auch_fehlend », chaque personne nouvellement bloquée reçoit la cloche `nicht-planbar:<regel>:<maId>` (« Nicht planbar — Nachweis fehlt », wichtig).
- `nichtPlanbarGlockenRaeumen` (seul appelant : le changement de régime) est le SEUL chemin qui la reprend. La personne dépose la pièce manquante, la Verwaltung la contrôle (« geprüft ») : elle n'est plus bloquée, la cloche reste jusqu'au prochain changement de régime. Prouvé par banc (rouge sur ecb654f141).

## Diff
- `src/modules/verwaltung/nichtPlanbarRueckzug.js` (neuf) : `NICHT_PLANBAR_RUECKZUG_SCHALTER`, `nichtPlanbarRueckzugAn()` (`schalterAn`, try/catch → false), `nichtPlanbarNachPruefung(maId, S, notif)`.
- `src/modules/verwaltung/repository.js` : un import en fin de la l.220 et un appel en fin de la l.1311 (`dokumentPruefen`, après la cloche `pruefungGlocke`) — **aucune ligne insérée** (4121 lignes, le fichier est cité par numéro).
- Règle de la Plansperre inchangée (le jugement est `nichtPlanbar` de logic.js, tel quel). Aucun droit, aucune migration, aucun texte.

## Deux positions
`app_config.read_from["verwaltung:nicht_planbar_rueckzug_1204"] = "an"` — seulement `"an"`. Absent, `"aus"`, `"ein"`, carte illisible → AUS.

| État | Comportement |
|---|---|
| **AUS (défaut)** | comme hier : aucun appel, la cloche reste jusqu'au prochain changement de régime |
| `"an"` | après un contrôle « geprüft » : la personne est rejugée sous le régime en vigueur ; plus bloquée → ses cloches « nicht planbar » sont retirées ; encore bloquée → rien ; « unklar » / « ungültig » → rien ; Stammdaten illisibles, personne absente de l'effectif, catalogue vide → rien (jamais de balayage sur une source non lue) |

## Contrôle après allumage
Régime « auch_fehlend », un Mitarbeiter fictif sans pièce Pflicht reçoit la cloche ; déposer la pièce, la contrôler « geprüft » : la cloche disparaît de sa boîte ; un second Mitarbeiter toujours sans pièce garde la sienne.

## Allumer / revenir
Allumer : `update public.app_config set value = value || '{"verwaltung:nicht_planbar_rueckzug_1204": "an"}'::jsonb where key = 'read_from';`
Revenir : `update public.app_config set value = value - 'verwaltung:nicht_planbar_rueckzug_1204' where key = 'read_from';`

## Banc
`src/modules/verwaltung/__tests__/b4-nicht-planbar-rueckzug.test.js` (5 cas) : AUS = cloche gardée ; AN = retirée pour la personne contrôlée, gardée pour l'autre ; « unklar » = gardée ; Stammdaten non lues = gardée ; « ein » = AUS. Rouge avant (AN : cloche encore là), vert après, TZ=UTC et TZ=Europe/Berlin.
