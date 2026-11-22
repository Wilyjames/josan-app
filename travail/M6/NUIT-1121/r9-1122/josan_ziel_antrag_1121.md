# R9 · josan:ziel_antrag_1121 — « Zeig mir die offenen Anträge » ouvre les Anträge — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (16:47Z).
- Compte : r9-m6-1117 (Administrator), 1280 px, écran « Josan-Assistent » (Assistenz). Une seule connexion pour les cinq clés (session gardée le temps des essais puis effacée) ; aucun autre compte touché.
- Paquet servi : `index-CAgI4k_b.js` (staging, porte les cinq clés ; code fd93c08627). `josan.handeln` = `"ein"`.
- Garde réseau : toute requête `glocke_*`, notif ou push est coupée (au chargement, l'app elle-même tente `glocke_senden` : coupé, 0 cloche partie).

## Ce qui a été joué
La cible ne se voit qu'après le Ja (la carte dit dans les deux états « Den Schirm öffnen, der das zeigt / Den Vorgang im Verlauf eintragen »). Ordre de niveau « zeigen » : le Ja ouvre un écran et n'écrit aucune donnée métier, j'ai donc cliqué « Ja, ausführen ».

## AUS vs AN
| Phrase | AUS : écran ouvert après Ja | AN : écran ouvert après Ja |
|---|---|---|
| « Zeig mir die offenen Anträge » | **`/plan/kw47-2026`** (Disposition › Wochenplan) — le défaut décrit | **`/antr`** (Kommunikation › **Anträge**) |
| « Zeig mir den Urlaub » (témoin, objet lu) | `/abwesenheiten` | `/abwesenheiten` (inchangé) |

Carte avant le Ja : « Öffnen und zeigen », même texte en AUS et en AN.

## Écritures
- Après chaque Ja : 1 `smart_konto_schreiben` (« Den Vorgang im Verlauf eintragen » : le journal de l'assistant du compte r9). Rien d'autre.
- Avant le Ja : 0 écriture. Aucun DELETE, 0 erreur HTTP ≥ 400, 0 erreur de page.

## Limites
- Profil sans la vue `antr` (refus de navigation attendu) : non joué (un seul compte admin utilisé).
- Fichiers : `r9-1122/josan5/` du scratchpad (`lauf.cjs`, `lib5.cjs`, `einmal.cjs`), `out-ziel_antrag_1121.json`, captures `shots/ziel_antrag_1121-*-nach.png`.
