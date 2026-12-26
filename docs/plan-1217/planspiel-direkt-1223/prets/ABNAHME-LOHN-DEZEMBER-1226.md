# ABNAHME Lohn : décembre 2026 et changement d'année, rejouée sur le train 67 (Z4, 26.12.2026)

App construite sur `c4/zug67-stand-1355` @ 5066799f4a2, clés de production du 26.12. (11:05), horloge du banc au 02.01. et au 01.02.2027. Personnes et montants inventés. Les montants attendus sont ceux calculés à la main le 24.12.

**Résultat : juste au centime. Rien à réparer. Décembre peut être payé et fermé avec le train 67.**

| Mois et cas | Brutto | Auszahlung | Écran, PDF, Excel, CSV, DATEV, clôture |
|---|---|---|---|
| Décembre, 8 personnes (nuit du 31.12., départ, Urlaub, Krank, Minijob, jours fériés) | 18.189,38 | 19.245,38 | 8 sur 8 partout |
| Janvier, 8 personnes | 18.550,50 | 19.606,50 | 8 sur 8 partout |
| Janvier, 11 cas mêlés (entrée, départ, Vorschuss, paie négative …) | 19.441,25 | 18.256,50 | 11 sur 11 partout |
| Le même avec une Pfändung de 250,50 | 19.441,25 | 18.006,00 | juste ; sans argent ce mois-là, 0 € retenu |

| Autre contrôle | Résultat |
|---|---|
| Fermer décembre le 02.01. | fermé, « Unverändert seit dem Abschluss », 15 livres archivés |
| Une demi-heure de plus, saisie après la clôture | payée en janvier (2.512,50 et 2.680,50, VMA de 8 € comprise) ; décembre reste fermé, l'écran dit l'écart |
| Mitarbeiter-Verlauf, une personne, décembre et janvier | mêmes montants |
| « Jahreswechsel buchen », 12 comptes de congés | 12 justes ; un second passage ne change rien |
| Statistik, décembre et janvier | le coût suit la paie à 1 centime près (arrondi) |

## À savoir
- **La Statistik montre un coût, pas la paie versée.** Depuis le 25.12. elle ajoute 21,15 % de charges et compte aussi les heures gardées sur le compte AZK. Ses totaux sont donc plus hauts que le Lohn-Monat : c'est voulu.
- **À regarder en janvier** : 21,15 % est le taux de 2026, et il sert aussi pour les Minijobs, qui ont d'autres charges. Cela ne touche que la Statistik, jamais la paie.
- **Pas rejoué** : rouvrir un mois fermé, le Nachweis dans l'app du Mitarbeiter, le DATEV du bureau.
- Une vraie clôture n'a pas été touchée : tout s'est passé dans le banc.

Outils : `compte5/reprise-1226/outils/Z4/lohn/` (`jw3`, `mf3`, `pf3`, `nach`, `stat`, `pruef.py`).
