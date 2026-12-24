# Z5 — pendant une panne : le mois pas lu, l'Urlaub pas décompté (24.12.2026)

| Lot | Branche @ sha | Clé (éteinte) | Avant | Après |
|---|---|---|---|---|
| Monatsabschluss pas lu (R30) | c4/h98-monat-gelesen-1224 @ 938faa74c93, déjà dans naechste | fix:monat_ungelesen_1224 | « Monat abgeschlossen — Korrektur mit Grund » | « Monatsabschluss nicht gelesen · Erneut laden » ; le geste reste bloqué |
| Urlaub accordé pendant une panne | c4/h98-urlaub-nachholen-1224 @ babe9bae7a1 (sur e95490ce4d8) | fix:urlaub_nachholen_1224 | « Urlaubstage konnten NICHT vom Konto abgezogen werden », rien ensuite | « … Das wird von allein nachgeholt. », puis 2 jours décomptés, une ligne au Verlauf |
| Stufe du Nachtrag (essai de LOTS-RESTES) | c4/h98-nachtrag-stufe-bank-1224 @ 836a27bec7e | — | jamais joué | joué, vert |

Joué dans l'app montée, monde inventé, réponses 503.
- Urlaub : le serveur tombe juste après la porte du mois ; app rechargée ; au retour l'accord part, puis les jours, une fois ; rechargée encore : toujours une fois.
- Serveur entièrement tombé dès le « Ja » : la porte du mois arrête avant, rien n'est accordé.

Limites : la reprise se fait sur l'appareil qui a accordé, avec le même compte. Un congé ANNULÉ dont les jours n'ont pas pu être rendus garde le chemin d'hier.
Non essayé : la vraie base, un vrai téléphone sans réseau, deux postes en même temps à l'écran (au banc seulement : pas de doublon).
