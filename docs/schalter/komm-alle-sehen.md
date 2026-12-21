# Interrupteur `komm:alle_sehen` — Anträge et Postfach visibles par tous (hotfix du 17.11.2026)

17.11.2026, DIAG, sur ordre du propriétaire relayé par M6 : « Tous les profils doivent pouvoir VOIR les Anträge
et le Postfach, mais chacun ne doit pouvoir BEARBEITEN que ce qui lui revient. » Les types privés ont été
tranchés par M6 AVANT l'ouverture.

## Ce que fait l'interrupteur
- AUS (défaut, clé absente) : la règle d'avant, à l'identique.
- EIN (`"an"` dans la carte read_from) :
  1. **Anträge**, pour un profil SANS la vue « antr » :
     - `tausch` : la demande entière ;
     - `urlaub` : les dates seules (liste blanche `URLAUB_FELDER` : qui, quand, où en est la demande ;
       ni motif, ni pièce, ni commentaire) ;
     - `krank`, `vorschuss`, `gespraech`, `sonstige` et tout type inconnu : rien (profils d'aujourd'hui) ;
     - ses propres demandes : entières.
     Le panneau dit « Nur Ansicht » ; une ligne ne s'ouvre pas (aucun geste). Les profils qui ont « antr »
     voient comme avant.
  2. **Postfach** : ses Abteilungen, plus `einsatzleitung`, `kraftstoff`, `material`, `fuhrpark`, `ln`,
     `unterkunft`, `fahrgemeinschaft` (`POST_OFFEN`). `lohn`, `verwaltung`, `chefin` restent à leurs profils.
     Le fil d'une Abteilung qui n'est pas la sienne est en lecture seule : pas d'envoi, pas de marque « lu »,
     boutons « Nachricht an » et « Aktionen » désactivés, raison « Nur Ansicht — antworten kann <Abteilung> ».
     La pastille Postfach ne compte que SES Abteilungen (un fil seulement lu ne serait jamais marqué lu).
- Tous les gestes restent au décideur / à l'Abteilung d'aujourd'hui. **Serveur inchangé, aucune migration.**

## Code
- `src/modules/chat/abteilungLesen.js` : la règle de lecture par le profil (`chatAbteilungenLesen`).
- `src/modules/dispoteam/komm/alleSehen.js` : les règles pures (Anträge, Postfach, raison).
- Ajouts en fin de ligne dans `chat/repository.js`, `KommTeam.jsx`, `KommRubriken.jsx`, `postfachZahl.js`.
  Aucune ligne déplacée : des bancs citent ces fichiers par numéro de ligne.
- Banc : `src/__tests__/komm-alle-sehen-1117/alle-sehen-regeln.test.js`.

## Pourquoi aucune migration de lecture
- `state:antraege` est déjà lisible par tous les rôles Dispo (`antraege.daten_lesen`). Le serveur masque
  déjà les détails krank sans `personal.gesundheit_lesen` et les montants sans `lohn.betraege_lesen`.
  Le filtre ci-dessus est donc un filtre d'ÉCRAN.
- Postfach : la garde serveur `e19` est AUS en prod ; chaque rôle Dispo lit déjà chaque fil d'Abteilung.

## Constats (à trancher hors de ce lot)
- Les motifs Urlaub / Gespräch / Sonstige arrivent déjà en entier dans le navigateur de chaque profil Dispo :
  la clé ne les montre pas, mais le serveur ne les retient pas.
- L'écriture dans le Postfach n'est pas gardée par le serveur tant que `e19` est AUS.
- Sans la clé `komm:antraege_ansicht`, la vue « antr » n'est pas restreinte : tout profil voit déjà tous les
  Anträge (krank compris). À vérifier en prod par qui en a le droit.

## Allumer / éteindre
`"komm:alle_sehen": "an"` dans `app_config.read_from`, retrait de la valeur pour revenir. Effet à la
prochaine relecture de la carte (au plus 5 min).
