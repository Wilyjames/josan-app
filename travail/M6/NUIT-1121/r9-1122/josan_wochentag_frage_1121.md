# R9 · josan:wochentag_frage_1121 — « Wer arbeitet am Montag? » reçoit une réponse datée — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (16:47Z). Condition `josan.handeln` = `"ein"` : remplie.
- Compte : r9-m6-1117 (Administrator), 1280 px, écran « Josan-Assistent » (Assistenz). Une seule connexion pour les cinq clés (session gardée le temps des essais puis effacée) ; aucun autre compte touché.
- Paquet servi : `index-CAgI4k_b.js` (staging, porte les cinq clés ; code fd93c08627). `josan.handeln` = `"ein"`.
- Garde réseau : toute requête `glocke_*`, notif ou push est coupée (au chargement, l'app elle-même tente `glocke_senden` : coupé, 0 cloche partie).
- Jour de l'essai : dimanche 22.11.2026. Pendant l'essai, `josan:zeit_wort_1121` était déjà à `an` (la pastille dit donc « Montag » dans les deux états).

## Ce qui a été joué (mêmes questions AUS puis AN)
| Question | AUS | AN |
|---|---|---|
| « Wer arbeitet am Montag? » | « **An welchem Tag?** » | « **Am Montag, 23. November** ist eine Person eingeplant und 143 sind frei. » |
| « Wer ist am Freitag frei? » | « An welchem Tag? » | « **Am Freitag, 27. November** … » |
| « Wer kann am Dienstag? » (WER_KANN) | « An welchem Tag? » | « **Am Dienstag, 24. November** können 143 Personen arbeiten … » |
| « Wer arbeitet am 23.11.2026? » (témoin date écrite) | « Am Montag, 23. November … » | identique |
| « Wer arbeitet morgen? » (témoin mot relatif) | « Am Montag, 23. November … » | identique |

Les dates calculées sont justes (prochaine occurrence après aujourd'hui) et dites en toutes lettres. La réponse à « am Montag » est la même que celle de la date écrite 23.11.2026 (même nombre d'eingeplant / frei, même ligne de plan, une fiche R9).

## Écritures
- `josan_gedaechtnis_schreiben` (mémoire de l'assistant du compte r9), une par question, en AUS comme en AN. Questions de lecture : aucune carte, aucun Ja.
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 erreur de page.

## Limites
- Non joués : « … nächste Woche » combiné à un jour, et « am Sonntag » dit un dimanche (règle « le jour suivant » de la décision du 22.11).
- Fichiers : `r9-1122/josan5/` du scratchpad (`lauf.cjs`, `lib5.cjs`, `einmal.cjs`), `out-wochentag_frage_1121.json`, captures `shots/wochentag_frage_1121-*.png` (les captures montrent des noms du staging : à ne pas diffuser).
