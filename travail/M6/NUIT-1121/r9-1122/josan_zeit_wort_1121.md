# R9 · josan:zeit_wort_1121 — « la pastille ZEIT montre le mot, plus [object Object] » — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (16:47Z).
- Compte : r9-m6-1117 (Administrator), 1280 px, écran « Josan-Assistent » (Assistenz). Une seule connexion pour les cinq clés (session gardée le temps des essais puis effacée) ; aucun autre compte touché.
- Paquet servi : `index-CAgI4k_b.js` (staging, porte les cinq clés ; code fd93c08627). `josan.handeln` = `"ein"`.
- Garde réseau : toute requête `glocke_*`, notif ou push est coupée (au chargement, l'app elle-même tente `glocke_senden` : coupé, 0 cloche partie).
- Pendant cet essai, `josan:frage_lesbar_1121` était déjà à `an` (sans lien avec la pastille).

## Ce qui a été joué (mêmes phrases AUS puis AN)
| Phrase | AUS : ligne « Verstanden » | AN : ligne « Verstanden » | Réponse (AUS = AN) |
|---|---|---|---|
| « Wer arbeitet am Montag? » | ZEIT : **[object Object]** | ZEIT : **Montag** | « An welchem Tag? » (la date du jour de semaine relève de wochentag_frage) |
| « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » | ZEIT : [object Object] | ZEIT : **Freitag** | « Welche Baustelle, welches Jahr? » (pas de carte, pas de Ja) |
| « Wer arbeitet nächste Woche? » | ZEIT : [object Object] | ZEIT : **nächste Woche** | « An welchem Tag? » |
| « Wer arbeitet morgen in der Nachtschicht? » | ZEIT : 23.11.2026, THEMA : nachtschicht | **identique** | « Am Montag, 23. November … » |

Seul le texte de la pastille change ; les autres pastilles et les réponses sont les mêmes dans les deux états.

## Écritures
- `josan_gedaechtnis_schreiben` (mémoire de l'assistant du compte r9), une par question, en AUS comme en AN. Aucun ordre, aucune carte, donc aucun Ja/Nein.
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 erreur de page.

## Limites
- Le clic sur la pastille pour corriger le mot (dit par la fiche) n'a pas été joué.
- Fichiers : `r9-1122/josan5/` du scratchpad (`lauf.cjs`, `lib5.cjs`, `einmal.cjs`), `out-zeit_wort_1121.json`, captures `shots/zeit_wort_1121-*.png`.
