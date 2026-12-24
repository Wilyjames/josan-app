# A6 · Relecture de Z4 (heures réglées en groupe) et motif sous 8 heures (24.12., 05:01Z)

**À poser : `c4/h98-stunden-boden-1224` @ 6cbbf414bcf** (deux commits par-dessus c3d2a8e18e6 de Z4). Aucune clé, aucune migration.
**Ne pas poser c3d2a8e18e6 sans b38eddb6cbc.** La tête commune `c4/h98-naechste-1224` @ cd722aa4e0a a les deux ; `c4/h98-paie-alles-1224` (016736827e5) seule, non.

## 1. Z4 seul : FAUX, des salaires bougent (corrigé, b38eddb6cbc)
La paie complète un jour court à 8 heures. Régler les heures ôte ce complément : ces cas doivent se décider un par un. Z4 comptait aussi les Schichten du même jour qui ne sont pas payées ; le jour court passait pour « 8 heures » et partait dans le groupe.

| 300 mois inventés | Mois qui bougent | Personnes | Exemple |
|---|---|---|---|
| Z4 seul | 88 | 101 | 1.152,81 → 1.041,25 € |
| avec la correction | **0** | **0** | pareil au centime |

Aussi 600 mois difficiles (refusé, annulé, Ausfall, deux lignes pour la même Schicht) : 0 écart, 0 refus. En échange, plus de cas se décident un par un : 4.289 sur 13.093 dans ces mois inventés. La raison est écrite sur chaque ligne.

## 2. Le même trou dans « Zeiterfassung » (corrigé, 6cbbf414bcf)
Sous 8 heures, un motif est obligatoire. L'écran ne le demandait pas quand une autre Schicht du même jour, refusée ou annulée, « remplissait » la journée.
App montée, clés de production, 2:45 faites et une 2e Schicht de 6 heures :

| 2e Schicht | Avant | Après |
|---|---|---|
| refusée | pas de motif demandé | motif demandé |
| payée | pas de motif | pas de motif |

Aucun montant n'est recalculé. Seuls les profils qui décomptent lisent une donnée de plus.

## Essais
- Lot 1 : 361 fichiers, 5.536 verts, 2 rouges (kontrollen ①, referenzen20), rouges aussi sur la base.
- Lot 2 : 298 fichiers, 3 rouges (css-has-eben, css-seitenweit, kontrollen ①), rouges aussi sur la base. Deux processus de test sont tombés en route ; 26 fichiers rejoués à part, verts.
- Pas joué : la grande série complète, un vrai téléphone. Le règlement en groupe n'a pas été cliqué à l'écran.

## A5, `c4/h98-paie-alles-1224` @ 016736827e5 : BONNE pour la Freigabe
Neuf cas sur neuf dans l'app montée : panne puis déconnexion, deux personnes à la fois, retrait pendant DATEV, montant changé (une et 20 personnes), mois fermé entre-temps, panne totale.

## `urlaub:vertrag_am_1224`, côté bureau : JUSTE
Teilzeit préparée pour le 01.01.2027, écran Urlaub, profils Verwaltung, Lohn et Administrator, 1440 et 360 :

| Personne | Éteinte | Allumée |
|---|---|---|
| change au 01.01.2027 | 12 (« unter 4 Wochen ») | **24** |
| ne change pas | 24 | 24 |
| 30 jours saisis | 30 | 30 |

« Mein Urlaub » du Mitarbeiter : JUSTE, jugé par MA-RECETTE.

**« Jahreswechsel buchen »** (horloge au 05.01.2027, personne qui change au 01.01.2027, aucun congé compté en 2026) :

| | Éteinte | Allumée |
|---|---|---|
| report de 2026 écrit | 12 | **24** |
| droit 2027 | 12 | 12 |

Les deux autres personnes : même report avec et sans la clé (24 et 30). **La clé doit être allumée avant le premier « Jahreswechsel buchen » de janvier** : un report écrit ne se recalcule pas.

## 300 mois au centime sur la tête commune cd722aa4e0a
Elle contient A5 et b38eddb6cbc. Contre 87c0118d07a (avant A5) : 0 mois différent. Puis 8.732 cas réglés en groupe : 0 salaire bouge, 0 refus.
