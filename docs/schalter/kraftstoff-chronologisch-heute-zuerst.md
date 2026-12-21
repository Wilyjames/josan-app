# kraftstoff:chronologisch_heute_zuerst

- **Clé** : `kraftstoff:chronologisch_heute_zuerst` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteur** : `src/modules/kraftstoff/zeitOrdnung.js` (`anfragenNachZeit`, `chronoAn`) ; écran `LeitstandAnfragen.jsx` (« Anfragen — Freigabe »).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, hotfix ordre du propriétaire).

## Constat
Capture du Leitstand Kraftstoff KW47 : Mi 18.11 (offen) s'affichait AVANT Di 17.11 (entschieden). La liste avait deux
sections : les offenes du plus ancien au plus récent, puis les décidées du plus récent au plus ancien.
Ordre du propriétaire : « par ordre chronologique, du jour d'aujourd'hui aux jours futurs, pas l'inverse ».

## Ce qu'elle change
- **Éteinte** : les deux sections d'hier, à l'identique.
- **Allumée** : des groupes par période de la Schicht (`anfrageZeitpunkt`) — la période d'AUJOURD'HUI d'abord, puis
  les futures en ordre croissant, puis les passées (la plus récente d'abord), « Ohne Datum » en dernier. Dans chaque
  période, les offenes avant les décidées ; les décidées gardent leur sous-titre « · entschieden ». Même règle pour
  Tag, KW (semaine courante, futures, passées) et Monat. L'ordre reçu reste dans chaque sous-groupe. La note sous la
  liste dit la nouvelle règle.

## Preuve
`src/__tests__/kraftstoff-chrono-1117/chronologisch-heute-zuerst.test.js`.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fuel“ (Standard: Administrator, Geschäftsführung, Teamleiter, Kraftstoff, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5734` (`view==="fuel"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
