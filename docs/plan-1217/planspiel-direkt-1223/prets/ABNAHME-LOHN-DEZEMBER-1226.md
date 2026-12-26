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

## Suite : ce qui change au 1er janvier 2027 (branche `c4/z4-minijob-2027-1226`)

Monde d'essai : un Minijob à 40 heures et 16 € (640 €). Trois passages entiers, fermeture du mois comprise : écran, PDF, Excel, CSV et DATEV, aucun écart.

| Mois | Clé `lohn:minijob_grenze_2027_1226` | Minijob payé | Reste, sur le compte AZK | Somme Brutto / Auszahlung |
|---|---|---|---|---|
| Janvier 2027 | allumée | 632,96 | 7,04 | 18.583,46 / 19.639,46 |
| Janvier 2027 | éteinte | 602,88 | 37,12 | 18.553,38 / 19.609,38 |
| Décembre 2026 | allumée | 600,00, comme avant | 0 | 18.189,38 / 19.245,38 |

Le compte AZK se tient en centièmes d'heure : le montant payé reste donc quelques centimes sous 633 €, jamais au-dessus. Une limite de décembre dépassée (603 €) est couverte par un essai de calcul, pas par le monde entier.

| Nombre | 2026 | Dès le 01.01.2027 | Source | Où le changer |
|---|---|---|---|---|
| Minijob, par mois | 603 € | 633 € | Minijob-Zentrale (par la recherche : la page elle-même répondait 503 le 26.12.) ; se calcule aussi : 14,60 × 130 / 3 | Lohn (automatisch) › Einstellungen › « Minijob-Grenze (je Monat) » |
| Mindestlohn, par heure | 13,90 € | 14,60 € | § 1 MiLoV5, gesetze-im-internet.de | même écran, « Gesetzlicher Mindestlohn (je Stunde) » |

- **Le Mindestlohn ne se réglait pas** (« Anbindung folgt »). Avec la clé `lohn:mindestlohn_hinweis_1226`, il se règle avec une date, et le taux trop bas le dit dans « Stundenlöhne », un mois avant. Il ne change aucun salaire.
- **« Speichern » restait gris** quand on calculait la Vorschau avant de cocher la case. Réparé, sans clé.
- **Congés reportés** : la phrase dit que l'Übertrag reste, sauf avertissement avant le 01.04. Les nombres sont les mêmes (24 + 24 = 48 jours dans l'essai).
- Si quelqu'un a déjà mis à la main une Minijob-Grenze, elle passe devant et reste valable en janvier : à regarder avant la paie.

Images : `compte5/reprise-1226/bilder-Z4/`. Outils : `outils/Z4/lohn/` (`ml.mjs`, `mj.sh`, `pruef-mj.py`).
